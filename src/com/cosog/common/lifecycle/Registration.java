package com.cosog.common.lifecycle;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 资源注册句柄。由 {@link AppLifecycle#register(String, AppLifecycle.Phase, AppLifecycle.CloseAction)} 返回。
 */
public final class Registration {

    private final String key;
    private final String displayName;
    private final AppLifecycle.Phase phase;
    private final AppLifecycle.CloseAction action;
    private final long seq;
    private final boolean active;

    private final AtomicBoolean closed = new AtomicBoolean(false);
    private volatile long costMs;
    private volatile Throwable error;
    private volatile boolean finished;

    Registration(String key, String displayName, AppLifecycle.Phase phase, AppLifecycle.CloseAction action, long seq) {
        this.key = key;
        this.displayName = displayName;
        this.phase = phase;
        this.action = action;
        this.seq = seq;
        this.active = true;
    }

    private Registration(String key, String displayName, AppLifecycle.Phase phase) {
        this.key = key;
        this.displayName = displayName;
        this.phase = phase;
        this.action = null;
        this.seq = -1L;
        this.active = false;
        this.finished = true;
    }

    static Registration inactive(String name, AppLifecycle.Phase phase) {
        return new Registration(name, name, phase);
    }

    public String getKey() {
        return key;
    }

    public String getDisplayName() {
        return displayName;
    }

    public AppLifecycle.Phase getPhase() {
        return phase;
    }

    long getSeq() {
        return seq;
    }

    public boolean isActive() {
        return active;
    }

    /** 注销：仅从注册表移除，不执行关闭动作。 */
    public void unregister() {
        if (active) {
            AppLifecycle.removeRegistration(this);
        }
    }

    /** 注册表当前是否仍包含本句柄。 */
    public boolean isRegistered() {
        return active && AppLifecycle.registryContains(this);
    }

    /** 由 AppLifecycle 在停机阶段调用；幂等。 */
    void runClose() {
        if (!active) {
            finished = true;
            return;
        }
        if (!closed.compareAndSet(false, true)) {
            return;
        }
        long t0 = System.currentTimeMillis();
        try {
            action.close();
        } catch (Throwable t) {
            this.error = t;
        } finally {
            this.costMs = System.currentTimeMillis() - t0;
            this.finished = true;
        }
    }

    public long getCostMs() {
        return costMs;
    }

    public Throwable getError() {
        return error;
    }

    boolean isFinished() {
        return finished;
    }
}
