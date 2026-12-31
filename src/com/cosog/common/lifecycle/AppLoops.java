package com.cosog.common.lifecycle;

/**
 * 托管常驻循环的启动入口。
 *
 * <p>替代 {@code do { ... } while (true);} 与把死循环塞进 @Scheduled 的写法：
 * 循环线程自动命名 ap-loop-&lt;name&gt;、daemon、登记到 LOOPS 阶段；停机时置停止标志 + 中断 + join。</p>
 */
public final class AppLoops {

    public interface LoopBody {
        void run(LoopContext ctx) throws Exception;
    }

    private AppLoops() {
    }

    /**
     * 启动一个常驻循环。LoopBody 内部应使用 {@code while (ctx.running()) { ... ctx.sleep(ms); }}。
     *
     * @return 循环上下文；应用已停止时返回不可运行的上下文
     */
    public static LoopContext start(final String name, final LoopBody body) {
        final LoopContext ctx = new LoopContext(name);
        if (!AppLifecycle.isRunning()) {
            AppLifecycle.log("AppLoops.start('" + name + "') ignored, state=" + AppLifecycle.getState());
            ctx.stop();
            return ctx;
        }
        final String threadName = "ap-loop-" + name;
        final Registration[] regHolder = new Registration[1];
        final Thread thread = new Thread(new Runnable() {
            public void run() {
                try {
                    while (ctx.running()) {
                        try {
                            body.run(ctx);
                        } catch (LoopStoppedException e) {
                            break;
                        } catch (InterruptedException e) {
                            Thread.currentThread().interrupt();
                            break;
                        } catch (Throwable t) {
                            System.out.println("[Lifecycle] loop '" + name + "' error: " + t);
                            t.printStackTrace();
                            if (!ctx.running()) {
                                break;
                            }
                            // 避免异常后热循环空转
                            try {
                                ctx.sleep(1000L);
                            } catch (LoopStoppedException stop) {
                                break;
                            }
                        }
                        // LoopBody 返回但未要求停止：稍作让步后继续下一轮，避免热循环
                        if (ctx.running()) {
                            try {
                                ctx.sleep(200L);
                            } catch (LoopStoppedException stop) {
                                break;
                            }
                        }
                    }
                } finally {
                    Registration r = regHolder[0];
                    if (r != null) {
                        r.unregister();
                    }
                }
            }
        }, threadName);
        thread.setDaemon(true);
        thread.setContextClassLoader(AppLoops.class.getClassLoader());
        ctx.setThread(thread);

        final Registration registration = AppLifecycle.register("loop:" + name, AppLifecycle.Phase.LOOPS, new AppLifecycle.CloseAction() {
            public void close() {
                ctx.stop();
                try {
                    thread.join(2000L);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        });
        regHolder[0] = registration;
        if (!AppLifecycle.isRunning()) {
            registration.unregister();
            return ctx;
        }
        try {
            thread.start();
        } catch (Throwable t) {
            registration.unregister();
            AppLifecycle.log("AppLoops.start('" + name + "') failed: " + t);
        }
        return ctx;
    }

    /**
     * 启动固定延迟的周期任务（内部使用循环线程而非定时器，便于停机时立刻退出）。
     */
    public static LoopContext startFixedDelay(final String name, final long initialDelayMs, final long delayMs, final Runnable task) {
        return start(name, new LoopBody() {
            public void run(LoopContext ctx) throws Exception {
                if (initialDelayMs > 0) {
                    ctx.sleep(initialDelayMs);
                }
                while (ctx.running()) {
                    task.run();
                    ctx.sleep(delayMs);
                }
            }
        });
    }
}
