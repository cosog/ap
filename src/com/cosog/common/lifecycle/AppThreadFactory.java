package com.cosog.common.lifecycle;

import java.lang.Thread.UncaughtExceptionHandler;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 统一线程工厂：命名规范 ap-&lt;用途&gt;-&lt;序号&gt;、daemon、未捕获异常打印完整栈。
 */
public class AppThreadFactory implements ThreadFactory {

    private final String prefix;
    private final boolean daemon;
    private final AtomicInteger counter = new AtomicInteger(1);

    public AppThreadFactory(String name) {
        this(name, true);
    }

    public AppThreadFactory(String name, boolean daemon) {
        this.prefix = name.startsWith("ap-") ? name : ("ap-" + name);
        this.daemon = daemon;
    }

    public Thread newThread(final Runnable r) {
        Thread t = new Thread(r, prefix + "-" + counter.getAndIncrement());
        t.setDaemon(daemon);
        t.setUncaughtExceptionHandler(new UncaughtExceptionHandler() {
            public void uncaughtException(Thread thread, Throwable e) {
                System.out.println("[Lifecycle] uncaught exception in thread " + thread.getName() + ": " + e);
                e.printStackTrace();
            }
        });
        return t;
    }
}
