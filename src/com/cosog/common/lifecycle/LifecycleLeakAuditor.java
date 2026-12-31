package com.cosog.common.lifecycle;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * 停机残留线程审计（防线 4）：尝试中断残留的非 daemon 应用线程，打印其线程名与栈，返回仍存活的个数。
 */
public final class LifecycleLeakAuditor {

    private LifecycleLeakAuditor() {
    }

    public static int auditAndReport() {
        List<Thread> candidates = new ArrayList<Thread>();
        Map<Thread, StackTraceElement[]> all = Thread.getAllStackTraces();
        Thread self = Thread.currentThread();
        for (Map.Entry<Thread, StackTraceElement[]> e : all.entrySet()) {
            Thread t = e.getKey();
            if (t == null || t == self || t.isDaemon()) {
                continue;
            }
            String name = t.getName();
            if (UnmanagedThreadAuditor.isWhitelisted(name)) {
                continue;
            }
            boolean candidate = name.startsWith("ap-")
                    || UnmanagedThreadAuditor.hasBusinessFrame(e.getValue())
                    || looksLikeJdkDefault(name);
            if (candidate) {
                candidates.add(t);
            }
        }
        if (candidates.isEmpty()) {
            return 0;
        }
        for (Thread t : candidates) {
            t.interrupt();
        }
        for (Thread t : candidates) {
            try {
                t.join(500L);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
        }
        int alive = 0;
        for (Thread t : candidates) {
            if (t.isAlive()) {
                alive++;
                StringBuilder sb = new StringBuilder();
                sb.append("[Lifecycle] WARN leftover non-daemon thread after shutdown: name=").append(t.getName())
                        .append(", daemon=").append(t.isDaemon()).append(", state=").append(t.getState());
                System.out.println(sb.toString());
                StackTraceElement[] stack = t.getStackTrace();
                int limit = Math.min(stack.length, 12);
                for (int i = 0; i < limit; i++) {
                    System.out.println("[Lifecycle]     at " + stack[i]);
                }
            }
        }
        return alive;
    }

    private static boolean looksLikeJdkDefault(String name) {
        if (name == null) {
            return false;
        }
        return name.startsWith("Thread-") || name.startsWith("pool-") || name.startsWith("Timer-");
    }

    /** 打印当前全部线程到日志（看门狗触发时使用）。 */
    public static void dumpAllThreads(String reason) {
        System.out.println("[Lifecycle] ===== dumpAllThreads: " + reason + " =====");
        Map<Thread, StackTraceElement[]> all = Thread.getAllStackTraces();
        for (Map.Entry<Thread, StackTraceElement[]> e : all.entrySet()) {
            Thread t = e.getKey();
            if (t == null) {
                continue;
            }
            System.out.println("[Lifecycle] thread \"" + t.getName() + "\" daemon=" + t.isDaemon() + " state=" + t.getState());
            StackTraceElement[] stack = e.getValue();
            int limit = Math.min(stack.length, 8);
            for (int i = 0; i < limit; i++) {
                System.out.println("[Lifecycle]     at " + stack[i]);
            }
        }
        System.out.println("[Lifecycle] ===== end dumpAllThreads =====");
    }
}
