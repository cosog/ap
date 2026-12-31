package com.cosog.common.lifecycle;

import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * 共享定时调度器：取代 {@code new Timer()} 与"每个报警一个线程池"。
 *
 * <p>内部是一个 core=2、daemon、removeOnCancelPolicy=true 的共享 ScheduledThreadPoolExecutor，
 * 首次使用时创建并登记到 EXECUTORS 阶段；停机时被关闭，所有未到期任务自动取消。</p>
 *
 * <p>约定：回调必须轻量（只做投递/标记/清理），重任务交给线程池，避免阻塞共享调度线程。</p>
 */
public final class AppTimers {

    private static volatile ScheduledThreadPoolExecutor shared;

    private AppTimers() {
    }

    private static ScheduledThreadPoolExecutor shared() {
        ScheduledThreadPoolExecutor s = shared;
        if (s == null) {
            synchronized (AppTimers.class) {
                if (shared == null) {
                    shared = (ScheduledThreadPoolExecutor) AppExecutors.newScheduled("timers", 2);
                }
                s = shared;
            }
        }
        return s;
    }

    /** 一次性延时任务。 */
    public static TimerHandle schedule(String name, long delay, TimeUnit unit, final Runnable task) {
        final TimerHandle handle = new TimerHandle(name);
        final Registration reg = register(name, handle);
        if (handle.isCancelled()) {
            // 已经在停机：注册时被立即关闭
            return handle;
        }
        Runnable wrapped = new Runnable() {
            public void run() {
                try {
                    task.run();
                } catch (Throwable t) {
                    System.out.println("[Lifecycle] timer '" + name + "' error: " + t);
                    t.printStackTrace();
                } finally {
                    handle.complete();
                }
            }
        };
        try {
            ScheduledFuture<?> future = shared().schedule(wrapped, delay, unit);
            handle.attach(future, reg);
        } catch (RejectedExecutionException e) {
            handle.cancel();
            if (!AppLifecycle.isStopping()) {
                System.out.println("[Lifecycle] timer '" + name + "' rejected (executor unavailable)");
            }
        } catch (Throwable t) {
            handle.cancel();
            System.out.println("[Lifecycle] timer '" + name + "' schedule failed: " + t);
        }
        return handle;
    }

    /** 固定延迟的周期任务（上一次执行完成后间隔 delay 再执行）。 */
    public static TimerHandle scheduleWithFixedDelay(String name, long initialDelay, long delay, TimeUnit unit, final Runnable task) {
        return schedulePeriodic(name, initialDelay, delay, unit, task, true);
    }

    /** 固定速率的周期任务。 */
    public static TimerHandle scheduleAtFixedRate(String name, long initialDelay, long period, TimeUnit unit, final Runnable task) {
        return schedulePeriodic(name, initialDelay, period, unit, task, false);
    }

    private static TimerHandle schedulePeriodic(final String name, long initialDelay, long interval, TimeUnit unit,
                                                final Runnable task, final boolean fixedDelay) {
        final TimerHandle handle = new TimerHandle(name);
        final Registration reg = register(name, handle);
        if (handle.isCancelled()) {
            return handle;
        }
        Runnable wrapped = new Runnable() {
            public void run() {
                if (handle.isCancelled()) {
                    return;
                }
                try {
                    task.run();
                } catch (Throwable t) {
                    // 周期任务单次异常只记日志，不影响后续执行
                    System.out.println("[Lifecycle] periodic timer '" + name + "' error: " + t);
                    t.printStackTrace();
                }
            }
        };
        try {
            ScheduledFuture<?> future;
            if (fixedDelay) {
                future = shared().scheduleWithFixedDelay(wrapped, initialDelay, interval, unit);
            } else {
                future = shared().scheduleAtFixedRate(wrapped, initialDelay, interval, unit);
            }
            handle.attach(future, reg);
        } catch (RejectedExecutionException e) {
            handle.cancel();
            if (!AppLifecycle.isStopping()) {
                System.out.println("[Lifecycle] timer '" + name + "' rejected (executor unavailable)");
            }
        } catch (Throwable t) {
            handle.cancel();
            System.out.println("[Lifecycle] timer '" + name + "' schedule failed: " + t);
        }
        return handle;
    }

    private static Registration register(String name, final TimerHandle handle) {
        return AppLifecycle.register("timer:" + name, AppLifecycle.Phase.EXECUTORS, new AppLifecycle.CloseAction() {
            public void close() {
                handle.cancel();
            }
        });
    }
}
