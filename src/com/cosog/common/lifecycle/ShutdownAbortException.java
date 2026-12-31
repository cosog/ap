package com.cosog.common.lifecycle;

/**
 * 应用正在停止、当前计算/等待应当中止时抛出的运行时异常。
 * 调用方无须捕获即可让本次业务整体放弃（不落库、不更新状态），避免把"未完成"误当作"已完成"。
 */
public class ShutdownAbortException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public ShutdownAbortException() {
        super("application is shutting down, operation aborted");
    }

    public ShutdownAbortException(String message) {
        super(message);
    }
}
