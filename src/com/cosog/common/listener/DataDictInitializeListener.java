package com.cosog.common.listener;

import javax.servlet.ServletContext;
import javax.servlet.ServletContextEvent;
import javax.servlet.ServletContextListener;

import org.springframework.context.ApplicationContext;
import org.springframework.web.context.support.WebApplicationContextUtils;

import com.cosog.common.lifecycle.AppLifecycle;
import com.cosog.controller.base.BaseController;
import com.cosog.utils.Config;
import com.cosog.utils.StringManagerUtils;

/**
 * <p>描述：程序一开始启动，就会启动该监听，执行数据字典缓存操作</p>
 * 
 * @author gao 2014-05-09
 *@version 1.0
 */
public class DataDictInitializeListener implements ServletContextListener {
	 private boolean cache=true;
	public void contextDestroyed(ServletContextEvent event) { 
		ServletContext context = event.getServletContext();
		StringManagerUtils.printLog("context game over, begin lifecycle shutdown",0);
		context.log("context game over ", new Throwable());
		// 统一由生命周期框架分级、有界关闭（幂等）；AppResourceCleanupListener.contextDestroyed 再执行 finishShutdown
		AppLifecycle.beginShutdown();
	}

	public void contextInitialized(ServletContextEvent event) {
		cache=Config.getInstance().configFile.getAp().getOthers().getCache();
		if(cache){
			StringManagerUtils.printLog("数据字典缓存启动中...",0);
			ServletContext context = event.getServletContext();
			ApplicationContext ctx = WebApplicationContextUtils.getRequiredWebApplicationContext(context);
			BaseController base = (BaseController) ctx.getBean("baseAction");
//			base.initDataDictionaryPutInCache();
		}else{
			StringManagerUtils.printLog("数据字典缓存已经被禁用！",0);
		}
	}
}