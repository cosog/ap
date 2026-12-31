package com.cosog.common.lifecycle;

/**
 * 托管线程基类。
 *
 * <p>旧代码里的 {@code new XxxThread(...).start()} 只需改为继承本类并实现 {@link #runTask()}：
 * 线程会被自动设为 daemon、启动时登记到 LOOPS 阶段、停机时被中断并等待退出、结束时自动注销。</p>
 */
public abstract class ManagedThread extends Thread {

    private volatile Registration registration;
    private volatile boolean stopRequested;

    public ManagedThread(String name) {
        super(name);
        setDaemon(true);
        setUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
            public void uncaughtException(Thread thread, Throwable e) {
                System.out.println("[Lifecycle] uncaught exception in thread " + thread.getName() + ": " + e);
                e.printStackTrace();
            }
        });
    }

    public boolean isStopRequested() {
        return stopRequested || !AppLifecycle.isRunning();
    }

    /** 请求停止：置停止标志并中断，使 sleep/wait 立刻抛出 InterruptedException。 */
    public void requestStop() {
        stopRequested = true;
        interrupt();
    }

    @Override
    public synchronized void start() {
        if (!AppLifecycle.isRunning()) {
            AppLifecycle.log("ManagedThread '" + getName() + "' start ignored, state=" + AppLifecycle.getState());
            return;
        }
        registration = AppLifecycle.register("thread:" + getName(), AppLifecycle.Phase.LOOPS, new AppLifecycle.CloseAction() {
            public void close() {
                requestStop();
                try {
                    ManagedThread.this.join(2000L);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        });
        super.start();
    }

    /** 子类实现业务逻辑；响应中断/停止即可自然退出。 */
    protected abstract void runTask() throws Exception;

    @Override
    public final void run() {
        try {
            runTask();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (Throwable t) {
            System.out.println("[Lifecycle] thread " + getName() + " terminated by " + t);
            t.printStackTrace();
        } finally {
            Registration r = registration;
            if (r != null) {
                r.unregister();
            }
        }
    }
}
