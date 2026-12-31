package com.cosog.common.lifecycle;

/**
 * 循环被要求停止时由 {@link LoopContext#sleep(long)} 抛出。
 * 与 InterruptedException 不同，它是运行时异常，用于让嵌套在业务 try/catch 中的代码也能直接退出。
 */
public class LoopStoppedException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public LoopStoppedException() {
        super("loop stopped");
    }
}
