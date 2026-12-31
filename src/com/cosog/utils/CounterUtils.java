package com.cosog.utils;

import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.LongAdder;

import org.apache.log4j.Logger;

import com.cosog.common.lifecycle.AppTimers;
import com.cosog.common.lifecycle.TimerHandle;

import com.cosog.task.MemoryDataManagerTask;
import com.cosog.task.MemoryDataManagerTask.RedisInfo;

public class CounterUtils {
	public static LongAdder count = new LongAdder();
	public static LongAdder exceptionCalCount = new LongAdder();
	public static CountDownLatch countDownLatch;
	private static final Logger logger = Logger.getLogger(CounterUtils.class.getName());
	private static volatile TimerHandle timer=null;
    public static void incr() {
        count.increment();
    }
    public static void decr() {
        count.decrement();
    }
    public static void reset() {
    	count.reset();
    }
    public static long sum(){
    	return count.sum();
    }
    
    public static void exceptionCalCountIncr() {
    	exceptionCalCount.increment();
    }
    public static void exceptionCalCountReset() {
    	exceptionCalCount.reset();
    }
    public static long exceptionCalCountSum(){
    	return exceptionCalCount.sum();
    }
    
    public static void initCountDownLatch(int count){
    	countDownLatch=new CountDownLatch(count);
    }
    
    public static void countDown(){
    	countDownLatch.countDown();
    }
    
    public static void await() throws InterruptedException{
    	while(countDownLatch != null && countDownLatch.getCount() > 0){
    		if(!com.cosog.common.lifecycle.AppLifecycle.isRunning()){
    			throw new InterruptedException("application is stopping");
    		}
    		if(countDownLatch.await(1, java.util.concurrent.TimeUnit.SECONDS)){
    			break;
    		}
    	}
    }
    
    public static void timer(){
    	if(timer!=null){
    		timer.cancel();
    	}
    	timer = AppTimers.scheduleWithFixedDelay("counter-acq-log", 2000L, 60000L, java.util.concurrent.TimeUnit.MILLISECONDS, new Runnable() {
            @Override
            public void run() {
            	String log=StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+":正在处理的采集组数据记录-"+CounterUtils.sum();
            	RedisInfo redisInfo=MemoryDataManagerTask.getJedisInfo();
            	if(redisInfo.getStatus()==1){
            		log+=",redis连接数-"+RedisUtil.jedisPool.getNumActive()+",最大内存:"+redisInfo.getMaxmemory_human()+",已用内存:"+redisInfo.getUsed_memory_human();
            	}
            	StringManagerUtils.printLog(log,0);
            }
        });
    }
}
