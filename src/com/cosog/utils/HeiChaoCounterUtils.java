package com.cosog.utils;

import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.LongAdder;

import org.apache.log4j.Logger;

import com.cosog.common.lifecycle.AppTimers;
import com.cosog.common.lifecycle.TimerHandle;

public class HeiChaoCounterUtils {
	private static volatile TimerHandle speedTimer = null;
	public static LongAdder count = new LongAdder();
	public static LongAdder exceptionCalCount = new LongAdder();
	public static CountDownLatch countDownLatch;
	private static final Logger logger = Logger.getLogger(HeiChaoCounterUtils.class.getName());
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
    
    public static void calculateSpeedTimer(){
        if(speedTimer != null){
            speedTimer.cancel();
        }
        speedTimer = AppTimers.scheduleWithFixedDelay("heichao-sync-speed", 2000L, 60000L, java.util.concurrent.TimeUnit.MILLISECONDS, new Runnable() {
            @Override
            public void run() {
            	long lastCount=0;
            	long currentCount=sum();
            	
            	long expLastCount=0;
            	long expCurrentCount=exceptionCalCountSum();
            	
            	Map<String, Object> map = DataModelMap.getMapObject();
            	if(map.containsKey("CounterExecuteCount")){
            		lastCount=(long) map.get("CounterExecuteCount");
            		long tpm=currentCount-lastCount;
            		
            		expLastCount=(long) map.get("CounterExecuteExpCount");
            		long exptpm=expCurrentCount-expLastCount;
            		
            		StringManagerUtils.printLog("黑潮历史数据同步速度 TPM:"+tpm,0);
            	}
            	map.put("CounterExecuteCount", currentCount);
            	map.put("CounterExecuteExpCount", expCurrentCount);
            }
        });
    }
}
