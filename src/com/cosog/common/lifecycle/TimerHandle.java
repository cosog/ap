package com.cosog.common.lifecycle;

import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 定时任务句柄。{@link #cancel()} 幂等，取消后自动从 AppLifecycle 注册表注销。
 */
public final class TimerHandle {

    private final String name;
    private final AtomicBoolean cancelled = new AtomicBoolean(false);
    private final AtomicBoolean completed = new AtomicBoolean(false);
    private volatile ScheduledFuture<?> future;
    private volatile Registration registration;

    TimerHandle(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }

    void attach(ScheduledFuture<?> future, Registration registration) {
        this.future = future;
        this.registration = registration;
        if (cancelled.get() || completed.get()) {
            if (future != null) {
                future.cancel(false);
            }
            unregister();
        }
    }

    /** 取消任务并注销注册（幂等）。 */
    public boolean cancel() {
        boolean first = cancelled.compareAndSet(false, true);
        ScheduledFuture<?> f = future;
        if (f != null) {
            f.cancel(false);
        }
        unregister();
        return first;
    }

    /** 一次性任务执行完毕时调用。 */
    void complete() {
        completed.set(true);
        unregister();
    }

    private void unregister() {
        Registration r = registration;
        if (r != null) {
            r.unregister();
        }
    }

    public boolean isCancelled() {
        return cancelled.get();
    }

    /** 是否已结束（已取消或一次性任务已执行完毕）。 */
    public boolean isDone() {
        return cancelled.get() || completed.get();
    }

    // ---- 兼容旧代码（原先 map 中存放的是 ScheduledExecutorService） ----

    /** 兼容旧调用：等价于 {@link #isDone()}。 */
    public boolean isShutdown() {
        return isDone();
    }

    /** 兼容旧调用：等价于 {@link #cancel()}。 */
    public void shutdownNow() {
        cancel();
    }
}
