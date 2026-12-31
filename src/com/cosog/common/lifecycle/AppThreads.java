package com.cosog.common.lifecycle;

/**
 * 托管线程启动入口。
 */
public final class AppThreads {

    private AppThreads() {
    }

    /**
     * 启动一个托管常驻/一次性线程：自动命名 ap-&lt;name&gt;、daemon、登记到 LOOPS 阶段，
     * 停机时 interrupt + join，线程结束自动注销。
     *
     * @return 启动的线程；应用已停止时返回 null
     */
    public static Thread start(final String name, final Runnable runnable) {
        if (!AppLifecycle.isRunning()) {
            AppLifecycle.log("AppThreads.start('" + name + "') ignored, state=" + AppLifecycle.getState());
            return null;
        }
        final String threadName = name.startsWith("ap-") ? name : "ap-" + name;
        final Registration[] holder = new Registration[1];
        final Thread thread = new Thread(new Runnable() {
            public void run() {
                try {
                    runnable.run();
                } catch (Throwable t) {
                    System.out.println("[Lifecycle] thread " + threadName + " terminated by " + t);
                    t.printStackTrace();
                } finally {
                    if (holder[0] != null) {
                        holder[0].unregister();
                    }
                }
            }
        }, threadName);
        thread.setDaemon(true);
        thread.setContextClassLoader(AppThreads.class.getClassLoader());
        holder[0] = AppLifecycle.register("thread:" + threadName, AppLifecycle.Phase.LOOPS, new AppLifecycle.CloseAction() {
            public void close() {
                thread.interrupt();
                try {
                    thread.join(2000L);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        });
        thread.start();
        return thread;
    }
}
