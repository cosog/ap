package com.cosog.common.lifecycle;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.RejectedExecutionHandler;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * 托管线程池工厂：线程名 ap-&lt;name&gt;、daemon，创建即登记到 EXECUTORS 阶段，
 * 停机时按 shutdown → await → shutdownNow → await 有界关闭。
 */
public final class AppExecutors {

    private AppExecutors() {
    }

    public static ExecutorService newFixed(String name, int nThreads) {
        return newThreadPoolExecutor(name, nThreads, nThreads, 0L, TimeUnit.MILLISECONDS, new LinkedBlockingQueue<Runnable>());
    }

    public static ExecutorService newSingle(String name) {
        return newFixed(name, 1);
    }

    public static ExecutorService newCached(String name) {
        return newThreadPoolExecutor(name, 0, Integer.MAX_VALUE, 60L, TimeUnit.SECONDS, new SynchronousQueue<Runnable>());
    }

    public static ThreadPoolExecutor newThreadPoolExecutor(String name, int corePoolSize, int maximumPoolSize,
                                                           long keepAliveTime, TimeUnit unit, java.util.concurrent.BlockingQueue<Runnable> workQueue) {
        ThreadPoolExecutor executor = new ThreadPoolExecutor(corePoolSize, maximumPoolSize, keepAliveTime, unit,
                workQueue, new AppThreadFactory(name));
        registerExecutor(name, executor);
        return executor;
    }

    public static ThreadPoolExecutor newThreadPoolExecutor(String name, int corePoolSize, int maximumPoolSize,
                                                           long keepAliveTime, TimeUnit unit, java.util.concurrent.BlockingQueue<Runnable> workQueue,
                                                           RejectedExecutionHandler handler) {
        ThreadPoolExecutor executor = new ThreadPoolExecutor(corePoolSize, maximumPoolSize, keepAliveTime, unit,
                workQueue, new AppThreadFactory(name), handler);
        registerExecutor(name, executor);
        return executor;
    }

    /** 托管定时调度器：daemon、取消即移除、停机后不保留周期任务。 */
    public static ScheduledExecutorService newScheduled(String name, int corePoolSize) {
        ScheduledThreadPoolExecutor executor = new ScheduledThreadPoolExecutor(Math.max(1, corePoolSize), new AppThreadFactory(name));
        executor.setRemoveOnCancelPolicy(true);
        executor.setExecuteExistingDelayedTasksAfterShutdownPolicy(false);
        executor.setContinueExistingPeriodicTasksAfterShutdownPolicy(false);
        registerExecutor(name, executor);
        return executor;
    }

    public static ScheduledExecutorService newSingleScheduled(String name) {
        return newScheduled(name, 1);
    }

    private static void registerExecutor(final String name, final ExecutorService executor) {
        AppLifecycle.register("executor:" + name, AppLifecycle.Phase.EXECUTORS, new AppLifecycle.CloseAction() {
            public void close() {
                shutdownBounded(executor, 3000L, 2000L);
            }
        });
    }

    /** 有界关闭执行器：shutdown → await(awaitMs) → shutdownNow → await(nowAwaitMs)。 */
    public static void shutdownBounded(ExecutorService executor, long awaitMs, long nowAwaitMs) {
        if (executor == null) {
            return;
        }
        try {
            if (executor.isShutdown()) {
                return;
            }
            executor.shutdown();
            if (executor.awaitTermination(awaitMs, TimeUnit.MILLISECONDS)) {
                return;
            }
            executor.shutdownNow();
            executor.awaitTermination(nowAwaitMs, TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            try {
                executor.shutdownNow();
            } catch (Throwable ignore) {
            }
            Thread.currentThread().interrupt();
        } catch (Throwable t) {
            System.out.println("[Lifecycle] WARN shutdown executor failed: " + t);
        }
    }
}
