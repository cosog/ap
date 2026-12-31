package com.cosog.common.lifecycle;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionHandler;
import java.util.concurrent.ThreadFactory;

import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;

/**
 * daemon 版 ThreadPoolTaskScheduler。
 *
 * <p>Spring 5.3 的 ThreadPoolTaskScheduler 没有 daemon 属性，这里覆写 initializeExecutor
 * 包一层线程工厂把所有调度线程设为 daemon；这样以后新增任何 @Scheduled 方法都自动享受
 * "daemon + 停机有界等待"，即使方法内有遗留阻塞也不会阻止 JVM 退出。</p>
 */
public class DaemonThreadPoolTaskScheduler extends ThreadPoolTaskScheduler {

    private static final long serialVersionUID = 1L;

    @Override
    protected ExecutorService initializeExecutor(final ThreadFactory threadFactory, RejectedExecutionHandler rejectedExecutionHandler) {
        ThreadFactory daemonFactory = new ThreadFactory() {
            public Thread newThread(Runnable r) {
                Thread t = threadFactory.newThread(r);
                t.setDaemon(true);
                return t;
            }
        };
        return super.initializeExecutor(daemonFactory, rejectedExecutionHandler);
    }
}
