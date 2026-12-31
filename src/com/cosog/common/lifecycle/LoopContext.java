package com.cosog.common.lifecycle;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 托管循环的上下文：停止标志 + 可中断睡眠。
 * 业务循环统一写 {@code while (ctx.running()) { ... ctx.sleep(ms); }}。
 */
public final class LoopContext {

    private final String name;
    private final AtomicBoolean stopFlag = new AtomicBoolean(false);
    private volatile Thread thread;

    LoopContext(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }

    void setThread(Thread thread) {
        this.thread = thread;
    }

    /** 循环是否应继续：未要求停止且应用仍处于运行状态。 */
    public boolean running() {
        return !stopFlag.get() && AppLifecycle.isRunning();
    }

    /** 主动结束循环（业务侧使用）。 */
    public void stop() {
        stopFlag.set(true);
        Thread t = thread;
        if (t != null) {
            t.interrupt();
        }
    }

    /**
     * 可被停止/中断的睡眠；收到停止信号或中断时抛 {@link LoopStoppedException}。
     */
    public void sleep(long millis) {
        if (millis <= 0) {
            if (!running()) {
                throw new LoopStoppedException();
            }
            return;
        }
        long deadline = System.currentTimeMillis() + millis;
        while (true) {
            if (!running()) {
                throw new LoopStoppedException();
            }
            long remain = deadline - System.currentTimeMillis();
            if (remain <= 0) {
                return;
            }
            try {
                Thread.sleep(Math.min(remain, 200L));
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new LoopStoppedException();
            }
        }
    }
}
