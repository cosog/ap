package com.cosog.common.lifecycle;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

/**
 * 运行期未托管线程巡检（防线 3）：只告警、不杀线程。
 *
 * <p>两条互补规则：</p>
 * <ol>
 *   <li>JDK 默认线程名（Thread-N / pool-N-thread-M / Timer-N）且不在白名单 → 疑似裸 new Thread/Executors/Timer；</li>
 *   <li>栈中含 com.cosog. 但线程名不是 ap- 开头（且不是 qbScheduler-）→ 业务自建未托管线程。</li>
 * </ol>
 *
 * 可通过 -Dap.lifecycle.audit=false 关闭；首次 60s，之后每 10 分钟一次。
 */
public final class UnmanagedThreadAuditor {

    private static final Pattern JDK_DEFAULT_NAME = Pattern.compile("^(Thread-\\d+|pool-\\d+-thread-\\d+|Timer-\\d+)$");

    private static final String[] WHITELIST_PREFIXES = {
            "ap-", "qbScheduler-",
            // Tomcat 容器线程
            "http-nio-", "http-nio2-", "ajp-", "ajp-nio-", "Catalina", "localhost-startStop",
            "ContainerBackgroundProcessor", "AsyncFileHandler", "NioBlockingSelector", "AsyncTimeout",
            // JVM 系统线程
            "Reference Handler", "Finalizer", "Signal Dispatcher", "Attach Listener", "Common-Cleaner",
            "Service Thread", "C1 CompilerThread", "C2 CompilerThread", "GC task thread", "DestroyJavaVM",
            "process reaper", "Notification Thread", "RMI TCP", "RMI RenewClean", "JMX", "Monitor Ctrl-Break",
            "JNA Cleaner", "Sweeper thread", "Java2D Disposer"
    };

    private static final Set<String> REPORTED = CollectionsCompat.newConcurrentSet();
    private static volatile TimerHandle handle;

    private UnmanagedThreadAuditor() {
    }

    public static synchronized void startIfEnabled() {
        if ("false".equalsIgnoreCase(System.getProperty("ap.lifecycle.audit", "true"))) {
            AppLifecycle.log("unmanaged thread auditor disabled by -Dap.lifecycle.audit=false");
            return;
        }
        if (handle != null && !handle.isDone()) {
            return;
        }
        handle = AppTimers.scheduleWithFixedDelay("unmanaged-thread-audit", 60000L, 600000L, TimeUnit.MILLISECONDS, new Runnable() {
            public void run() {
                auditOnce();
            }
        });
        AppLifecycle.log("unmanaged thread auditor started: first check in 60s, then every 10min");
    }

    /** 执行一次巡检，返回疑似未托管线程数量。 */
    public static int auditOnce() {
        Map<Thread, StackTraceElement[]> all = Thread.getAllStackTraces();
        Map<String, Integer> suspects = new HashMap<String, Integer>();
        for (Map.Entry<Thread, StackTraceElement[]> e : all.entrySet()) {
            Thread t = e.getKey();
            StackTraceElement[] stack = e.getValue();
            if (t == null || t == Thread.currentThread()) {
                continue;
            }
            String name = t.getName();
            if (isWhitelisted(name)) {
                continue;
            }
            boolean jdkDefault = JDK_DEFAULT_NAME.matcher(name).matches();
            boolean hasCosogFrame = hasBusinessFrame(stack);
            if (!jdkDefault && !hasCosogFrame) {
                continue;
            }
            // 第三方库自建的 daemon 线程（JDK 默认名、栈中无业务帧，如 Oracle JDBC 的 Timer-0、Proxool StatsRoller）
            // 不会阻塞 JVM 退出，不属于应用未托管线程，跳过避免误报
            if (jdkDefault && t.isDaemon() && !hasCosogFrame) {
                continue;
            }
            suspects.put(name, 1);
            if (REPORTED.size() < 5000 && REPORTED.add(name)) {
                System.out.println("[Lifecycle] WARN unmanaged thread detected: name=" + name + ", daemon=" + t.isDaemon()
                        + ", top=" + topFrame(stack) + " (use AppThreads/AppExecutors/AppLoops/AppTimers or register it)");
            }
        }
        return suspects.size();
    }

    static boolean isWhitelisted(String name) {
        if (name == null) {
            return true;
        }
        for (String p : WHITELIST_PREFIXES) {
            if (name.startsWith(p)) {
                return true;
            }
        }
        return false;
    }

    static boolean hasBusinessFrame(StackTraceElement[] stack) {
        if (stack == null) {
            return false;
        }
        for (StackTraceElement el : stack) {
            String cn = el.getClassName();
            if (cn != null && cn.startsWith("com.cosog.")) {
                return true;
            }
        }
        return false;
    }

    static String topFrame(StackTraceElement[] stack) {
        if (stack == null || stack.length == 0) {
            return "<no stack>";
        }
        for (StackTraceElement el : stack) {
            String cn = el.getClassName();
            // 跳过反射/线程池框架帧，输出第一个业务帧
            if (cn != null && !cn.startsWith("java.") && !cn.startsWith("sun.") && !cn.startsWith("jdk.")) {
                return cn + "." + el.getMethodName() + ":" + el.getLineNumber();
            }
        }
        return stack[0].toString();
    }

    private static final class CollectionsCompat {
        static Set<String> newConcurrentSet() {
            return ConcurrentHashMap.newKeySet();
        }
    }
}
