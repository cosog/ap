package com.cosog.common.lifecycle;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

/**
 * 应用启停生命周期统一门面。
 *
 * <p>职责：</p>
 * <ol>
 *   <li>维护应用状态机：STARTING → READY → STOPPING → STOPPED；</li>
 *   <li>维护所有需要停机清理的资源注册表（线程、线程池、循环、定时器、连接池等）；</li>
 *   <li>分两阶段执行有界停机：beginShutdown（Spring 关闭前）与 finishShutdown（Spring 关闭后）；</li>
 *   <li>输出统一的 [Lifecycle] 日志，并在 finishShutdown 末尾审计残留线程；</li>
 *   <li>可选的硬退出看门狗（-Dap.lifecycle.hardExit=true，仅独立 Tomcat 使用）。</li>
 * </ol>
 *
 * <p>设计约定：新增资源只需在创建处调用 {@link #register(String, Phase, CloseAction)}
 * 或使用托管原语（AppThreads/AppExecutors/AppLoops/AppTimers），以后无需修改监听器。</p>
 */
public final class AppLifecycle {

    /** 资源阶段：决定关闭时机（Spring 关闭前或关闭后）与顺序。 */
    public enum Phase {
        /** 置停止标志、拒绝新任务（内部使用）。 */
        TASK_CONTROL(10),
        /** 常驻循环、托管线程。 */
        LOOPS(20),
        /** 线程池、调度器、定时任务。 */
        EXECUTORS(30),
        /** 连接池（Hikari / Jedis / Proxool 等），Spring 关闭之后执行。 */
        POOLS(50),
        /** 其它第三方客户端/资源。 */
        INFRA(60),
        /** 审计（保留阶段，审计逻辑在 finishShutdown 末尾直接调用）。 */
        AUDIT(90);

        final int order;

        Phase(int order) {
            this.order = order;
        }

        boolean beforeSpringClose() {
            return order < 40;
        }
    }

    /** 状态。 */
    public enum State {
        STARTING, READY, STOPPING, STOPPED
    }

    /** 关闭动作：必须幂等，并且自身尽量有界。 */
    public interface CloseAction {
        void close() throws Exception;
    }

    private static final String LOG = "[Lifecycle] ";
    private static final AtomicReference<State> STATE = new AtomicReference<State>(State.STARTING);
    private static final ConcurrentHashMap<String, Registration> REGISTRY = new ConcurrentHashMap<String, Registration>();
    private static final AtomicLong SEQ = new AtomicLong();
    private static final AtomicInteger CLOSE_THREAD_SEQ = new AtomicInteger();
    private static final Object PHASE_LOCK = new Object();
    private static volatile long resetAtMillis = System.currentTimeMillis();
    private static volatile boolean readyLogged = false;

    private AppLifecycle() {
    }

    // ------------------------------------------------------------------ 状态

    /** 每次 webapp 上下文初始化时调用（必须早于 Spring 容器刷新）。 */
    public static void reset() {
        STATE.set(State.STARTING);
        REGISTRY.clear();
        resetAtMillis = System.currentTimeMillis();
        readyLogged = false;
        watchdogStarted = false;
        STAT_TOTAL.set(0);
        STAT_OK.set(0);
        STAT_FAILED.set(0);
        STAT_TIMEOUT.set(0);
        log("lifecycle reset (state=STARTING)");
    }

    public static State getState() {
        return STATE.get();
    }

    /** STARTING 或 READY：应用仍可创建/运行托管资源。 */
    public static boolean isRunning() {
        State s = STATE.get();
        return s == State.STARTING || s == State.READY;
    }

    /** 仅 READY：内存数据已加载完成，可以对外提供服务。 */
    public static boolean isReady() {
        return STATE.get() == State.READY;
    }

    /** STOPPING 或 STOPPED：正在停机或已停机。 */
    public static boolean isStopping() {
        State s = STATE.get();
        return s == State.STOPPING || s == State.STOPPED;
    }

    public static long getResetAtMillis() {
        return resetAtMillis;
    }

    /** 标记启动完成：打开对外服务门闩，并启动未托管线程巡检。 */
    public static void markReady() {
        if (STATE.compareAndSet(State.STARTING, State.READY)) {
            readyLogged = true;
            log("application ready, startup cost=" + (System.currentTimeMillis() - resetAtMillis) + "ms");
            try {
                UnmanagedThreadAuditor.startIfEnabled();
            } catch (Throwable t) {
                log("start unmanaged thread auditor failed: " + t);
            }
        } else {
            log("markReady ignored, current state=" + STATE.get());
        }
    }

    // ------------------------------------------------------------------ 注册表

    /**
     * 登记一个需要停机清理的资源。
     *
     * @param name   资源名（如 "pool:dataSynchronization"、"loop:ad-probe"、"hikari:main"）
     * @param phase  关闭阶段
     * @param action 关闭动作
     * @return 注册句柄，可调用 {@link Registration#unregister()} 动态释放
     */
    public static Registration register(String name, Phase phase, CloseAction action) {
        if (name == null || name.trim().length() == 0) {
            name = "unnamed";
        }
        if (phase == null) {
            phase = Phase.INFRA;
        }
        final String baseName = name;
        if (isStopping()) {
            // 停机过程中新登记的可关闭资源：立即关闭，避免泄漏
            runImmediate(baseName, phase, action);
            return Registration.inactive(baseName, phase);
        }
        String key = baseName;
        Registration reg = new Registration(key, baseName, phase, action, SEQ.incrementAndGet());
        int suffix = 1;
        while (REGISTRY.putIfAbsent(key, reg) != null) {
            suffix++;
            key = baseName + "#" + suffix;
            reg = new Registration(key, baseName, phase, action, SEQ.incrementAndGet());
        }
        if (suffix > 1) {
            log("WARN duplicate resource name '" + baseName + "' registered as '" + key + "'");
        }
        return reg;
    }

    /** 登记一个 Closeable 资源。 */
    public static Registration registerCloseable(String name, Phase phase, final java.io.Closeable closeable) {
        if (closeable == null) {
            return null;
        }
        return register(name, phase, new CloseAction() {
            public void close() throws Exception {
                closeable.close();
            }
        });
    }

    /** 按注册 key 注销（不执行关闭动作）。 */
    public static boolean unregister(String key) {
        if (key == null) {
            return false;
        }
        return REGISTRY.remove(key) != null;
    }

    static void removeRegistration(Registration reg) {
        if (reg != null) {
            REGISTRY.remove(reg.getKey(), reg);
        }
    }

    static boolean registryContains(Registration reg) {
        return reg != null && REGISTRY.get(reg.getKey()) == reg;
    }

    static int registeredCount() {
        return REGISTRY.size();
    }

    private static void runImmediate(String name, Phase phase, final CloseAction action) {
        if (action == null) {
            return;
        }
        try {
            action.close();
            log("resource '" + name + "' registered during shutdown, closed immediately");
        } catch (Throwable t) {
            log("ERROR resource '" + name + "' closed immediately failed: " + t);
        }
    }

    // ------------------------------------------------------------------ 停机

    /**
     * 阶段 A（Spring 关闭之前）：切换为 STOPPING，关闭 LOOPS / EXECUTORS 阶段资源。
     * 幂等，重复调用直接返回。
     */
    public static void beginShutdown() {
        synchronized (PHASE_LOCK) {
            State s = STATE.get();
            if (s == State.STOPPING || s == State.STOPPED) {
                return;
            }
            STATE.set(State.STOPPING);
        }
        long t0 = System.currentTimeMillis();
        log("beginShutdown: state=STOPPING");
        startWatchdogIfEnabled();
        runPhase(Phase.TASK_CONTROL, 1000L);
        runPhase(Phase.LOOPS, getPhaseTimeout("ap.lifecycle.timeout.loopsMs", 4000L));
        runPhase(Phase.EXECUTORS, getPhaseTimeout("ap.lifecycle.timeout.executorsMs", 5000L));
        log("beginShutdown finished in " + (System.currentTimeMillis() - t0) + "ms");
    }

    /**
     * 阶段 B（Spring 关闭之后）：关闭连接池 / 基础设施，执行残留线程审计，输出汇总。
     * 幂等；即使未曾调用 beginShutdown 也可直接调用。
     */
    public static void finishShutdown() {
        boolean first;
        synchronized (PHASE_LOCK) {
            first = STATE.get() != State.STOPPED;
            if (first) {
                STATE.set(State.STOPPING);
            }
        }
        if (!first) {
            return;
        }
        long t0 = System.currentTimeMillis();
        log("finishShutdown: closing pools / infra");
        runPhase(Phase.POOLS, getPhaseTimeout("ap.lifecycle.timeout.poolsMs", 5000L));
        runPhase(Phase.INFRA, getPhaseTimeout("ap.lifecycle.timeout.infraMs", 5000L));

        long finishStart = System.currentTimeMillis();
        int leftover = 0;
        try {
            leftover = LifecycleLeakAuditor.auditAndReport();
        } catch (Throwable t) {
            log("leftover thread audit failed: " + t);
        }
        STATE.set(State.STOPPED);
        int total = STAT_TOTAL.get();
        int ok = STAT_OK.get();
        int failed = STAT_FAILED.get();
        int timedOut = STAT_TIMEOUT.get();
        log("shutdown finished: total=" + total + " resources, ok=" + ok + ", failed=" + failed
                + ", timedOut=" + timedOut + ", leftoverThreads=" + leftover
                + ", auditCost=" + (System.currentTimeMillis() - finishStart) + "ms"
                + ", totalStopCost=" + (System.currentTimeMillis() - t0) + "ms");
        REGISTRY.clear();
    }

    private static final AtomicInteger STAT_TOTAL = new AtomicInteger();
    private static final AtomicInteger STAT_OK = new AtomicInteger();
    private static final AtomicInteger STAT_FAILED = new AtomicInteger();
    private static final AtomicInteger STAT_TIMEOUT = new AtomicInteger();

    private static final class PhaseWorker extends Thread {
        final Registration reg;

        PhaseWorker(Registration reg) {
            super("ap-stop-" + reg.getDisplayName() + "-" + CLOSE_THREAD_SEQ.incrementAndGet());
            this.reg = reg;
            setDaemon(true);
            setContextClassLoader(AppLifecycle.class.getClassLoader());
        }

        @Override
        public void run() {
            reg.runClose();
        }
    }

    private static List<Registration> snapshot(Phase phase) {
        List<Registration> list = new ArrayList<Registration>();
        for (Map.Entry<String, Registration> e : REGISTRY.entrySet()) {
            Registration r = e.getValue();
            if (r != null && r.getPhase() == phase) {
                list.add(r);
            }
        }
        Collections.sort(list, new Comparator<Registration>() {
            public int compare(Registration a, Registration b) {
                return a.getSeq() < b.getSeq() ? -1 : (a.getSeq() == b.getSeq() ? 0 : 1);
            }
        });
        return list;
    }

    private static void runPhase(Phase phase, long timeoutMs) {
        List<Registration> regs = snapshot(phase);
        if (regs.isEmpty()) {
            return;
        }
        // 同一阶段内并发执行关闭动作，阶段总耗时受 timeoutMs 约束，避免逐个等待累积超时
        List<PhaseWorker> workers = new ArrayList<PhaseWorker>(regs.size());
        for (Registration r : regs) {
            // 关闭前从注册表移除，避免并发更新；仍保留本地引用用于汇总
            REGISTRY.remove(r.getKey(), r);
            PhaseWorker w = new PhaseWorker(r);
            workers.add(w);
            try {
                w.start();
            } catch (Throwable t) {
                log("ERROR cannot start close thread for '" + r.getDisplayName() + "': " + t);
            }
        }
        long deadline = System.currentTimeMillis() + timeoutMs;
        for (PhaseWorker w : workers) {
            long remain = deadline - System.currentTimeMillis();
            if (remain > 0) {
                try {
                    w.join(remain);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
            if (w.isAlive()) {
                // 超时：中断关闭线程并继续
                w.interrupt();
            }
        }
        for (PhaseWorker w : workers) {
            Registration r = w.reg;
            STAT_TOTAL.incrementAndGet();
            if (r.isFinished()) {
                if (r.getError() == null) {
                    STAT_OK.incrementAndGet();
                    log("stop resource=" + r.getDisplayName() + " phase=" + phase + " cost=" + r.getCostMs() + "ms status=OK");
                } else {
                    STAT_FAILED.incrementAndGet();
                    log("WARN stop resource=" + r.getDisplayName() + " phase=" + phase + " status=FAILED error=" + r.getError());
                }
            } else {
                STAT_TIMEOUT.incrementAndGet();
                log("WARN stop resource=" + r.getDisplayName() + " phase=" + phase + " status=TIMEOUT after " + timeoutMs + "ms, interrupted");
            }
        }
    }

    private static long getPhaseTimeout(String prop, long defaultMs) {
        try {
            String v = System.getProperty(prop);
            if (v != null && v.trim().length() > 0) {
                long parsed = Long.parseLong(v.trim());
                if (parsed > 0) {
                    return parsed;
                }
            }
        } catch (Throwable ignore) {
        }
        return defaultMs;
    }

    // ------------------------------------------------------------------ 看门狗

    private static volatile boolean watchdogStarted = false;

    /**
     * 可选硬退出：仅当 -Dap.lifecycle.hardExit=true 时启用（独立 Tomcat 的 setenv.sh 配置）。
     * 禁止在 Eclipse 内启用：halt 会连同同一 JVM 的调试进程一起结束。
     */
    private static void startWatchdogIfEnabled() {
        if (watchdogStarted) {
            return;
        }
        watchdogStarted = true;
        if (!"true".equalsIgnoreCase(System.getProperty("ap.lifecycle.hardExit", "false"))) {
            return;
        }
        final long delayMs = getPhaseTimeout("ap.lifecycle.hardExitAfterMs", 60000L);
        Thread watchdog = new Thread(new Runnable() {
            public void run() {
                try {
                    Thread.sleep(delayMs);
                } catch (InterruptedException e) {
                    return;
                }
                log("ERROR hardExit watchdog fired: JVM still alive " + delayMs + "ms after shutdown began, halting");
                try {
                    LifecycleLeakAuditor.dumpAllThreads("hardExit watchdog");
                } catch (Throwable ignore) {
                }
                Runtime.getRuntime().halt(1);
            }
        }, "ap-lifecycle-watchdog");
        watchdog.setDaemon(true);
        watchdog.setContextClassLoader(AppLifecycle.class.getClassLoader());
        watchdog.start();
        log("hardExit watchdog armed, delay=" + delayMs + "ms");
    }

    // ------------------------------------------------------------------ 日志

    public static void log(String msg) {
        System.out.println(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date()) + " " + LOG + msg);
    }
}
