package com.cosog.thread.calculate;

import java.util.ArrayList;
import java.util.Hashtable;
import java.util.List;
import java.util.Map;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

import com.cosog.common.lifecycle.AppExecutors;
import com.cosog.common.lifecycle.AppLifecycle;
import com.cosog.common.lifecycle.AppThreadFactory;
import com.cosog.common.lifecycle.Registration;

/**
 * 业务线程池（兼容旧 API）。
 *
 * <p>改造点：底层 ThreadPoolExecutor 使用 AppThreadFactory（线程名 ap-pool-&lt;name&gt;-N、daemon），
 * 创建即登记到 AppLifecycle 的 EXECUTORS 阶段，停机时自动有界关闭；停机过程中再创建/提交任务
 * 直接忽略，等待循环（isCompletedByTaskCount/checkQueneSize）立刻退出。</p>
 */
public class ThreadPool {
	private static final Map<String, ThreadPoolExecutor> map = new Hashtable<String, ThreadPoolExecutor>();
	private static final Map<String, Registration> registrations = new Hashtable<String, Registration>();

	private ThreadPoolExecutor executor;
	/**
	* 阻塞任务队列数
	*/
	private int wattingCount;
	/**
	* 线程池的名字，e.g:子系统的包名(com.tool.me)
	*/
	private String name;

	@SuppressWarnings("rawtypes")
	public ThreadPool(String name, int corePoolSize, int maximumPoolSize, long keepAliveTime, TimeUnit unit, BlockingQueue workQueue) {
		synchronized (map) {
			this.name = name;
			this.wattingCount = workQueue != null ? workQueue.size() : 0;
			if (this.wattingCount <= 0) {
				this.wattingCount = Integer.MAX_VALUE;
			}
			String key = this.name;
			if (!AppLifecycle.isRunning()) {
				this.executor = null;
				return;
			}
			ThreadPoolExecutor existing = map.get(key);
			if (existing != null && !existing.isShutdown()) {
				executor = existing;
			} else {
				ThreadPoolExecutor created = createExecutor(key, corePoolSize, maximumPoolSize, keepAliveTime, unit, workQueue);
				map.put(key, created);
				executor = created;
			}
		}
	}

	@SuppressWarnings({ "rawtypes", "unchecked" })
	public ThreadPool(String name, int corePoolSize, int maximumPoolSize, long keepAliveTime, TimeUnit unit, int wattingCount) {
		synchronized (map) {
			this.name = name;
			this.wattingCount = (int) (wattingCount * 1.5);
			if (this.wattingCount <= 0) {
				this.wattingCount = Integer.MAX_VALUE;
			}
			String key = this.name;
			if (!AppLifecycle.isRunning()) {
				this.executor = null;
				return;
			}
			ThreadPoolExecutor existing = map.get(key);
			if (existing != null && !existing.isShutdown()) {
				executor = existing;
			} else {
				LinkedBlockingQueue linkedBlockingQueue = new LinkedBlockingQueue<>(this.wattingCount);
				ThreadPoolExecutor created = createExecutor(key, corePoolSize, maximumPoolSize, keepAliveTime, unit, linkedBlockingQueue);
				map.put(key, created);
				executor = created;
			}
		}
	}

	private static ThreadPoolExecutor createExecutor(final String key, int corePoolSize, int maximumPoolSize,
			long keepAliveTime, TimeUnit unit, BlockingQueue<Runnable> workQueue) {
		final ThreadPoolExecutor created = new ThreadPoolExecutor(corePoolSize, maximumPoolSize, keepAliveTime, unit,
				workQueue, new AppThreadFactory("pool-" + key));
		Registration reg = AppLifecycle.register("pool:" + key, AppLifecycle.Phase.EXECUTORS, new AppLifecycle.CloseAction() {
			public void close() {
				AppExecutors.shutdownBounded(created, 3000L, 2000L);
			}
		});
		registrations.put(key, reg);
		return created;
	}

	public void removeThreadPoolExecutor(String key) {
		synchronized (map) {
			if (map.containsKey(key)) {
				ThreadPoolExecutor old = map.remove(key);
				Registration reg = registrations.remove(key);
				if (reg != null) {
					reg.unregister();
				}
				if (old != null && !old.isShutdown()) {
					old.shutdownNow();
				}
				this.executor = null;
			}
		}
	}

	/**
	* 添加任务到线程池(execute)中
	* @param runnable the task to execute
	*/
	public void execute(Runnable runnable) {
		if (runnable == null || executor == null || AppLifecycle.isStopping() || executor.isShutdown()) {
			return;
		}
		checkQueneSize();
		if (executor == null || AppLifecycle.isStopping() || executor.isShutdown()) {
			return;
		}
		try {
			executor.execute(runnable);
		} catch (RejectedExecutionException e) {
			if (!AppLifecycle.isStopping()) {
				throw e;
			}
		}
	}

	private void checkQueneSize() {
		while (executor != null && getTaskSzie() >= wattingCount) {
			if (!AppLifecycle.isRunning() || executor.isShutdown()) {
				return;
			}
			try {
				Thread.sleep(100);
			} catch (InterruptedException e) {
				Thread.currentThread().interrupt();
				return;
			}
		}
	}

	/**
	 * 判断线程池的所有任务是否执行完。
	 * 停机阶段直接返回 true，让等待循环尽快退出（调用方不应把此结果当作"业务计算完成"落库）。
	 */
	public boolean isCompletedByTaskCount() {
		if (executor == null) {
			return true;
		}
		if (AppLifecycle.isStopping()) {
			return true;
		}
		return executor.getTaskCount() == executor.getCompletedTaskCount();
	}

	public int getTaskSzie() {
		return executor == null ? 0 : executor.getQueue().size();
	}

	public ThreadPoolExecutor getExecutor() {
		return executor;
	}

	public void setExecutor(ThreadPoolExecutor executor) {
		this.executor = executor;
	}

	public List<Runnable> shutdown() {
		if (this.executor == null) {
			return new ArrayList<Runnable>();
		}
		return this.executor.shutdownNow();
	}
}
