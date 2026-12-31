package com.cosog.common.listener;

import javax.servlet.ServletContextEvent;
import javax.servlet.ServletContextListener;

import org.logicalcobwebs.proxool.ProxoolFacade;

import com.cosog.common.lifecycle.AppLifecycle;

/**
 * 生命周期接线监听器：必须声明在 web.xml 所有监听器的最前面。
 *
 * <p>contextInitialized 最先执行：在 Spring 刷新之前重置 AppLifecycle 状态并登记需要在
 * Spring 关闭之后清理的基础设施（Proxool）；contextDestroyed 最后执行：调用 finishShutdown
 * 关闭连接池、审计残留线程。</p>
 *
 * <p>以后新增资源不需要再修改本监听器：在创建处 AppLifecycle.register(...) 或使用托管原语即可。</p>
 */
public class AppResourceCleanupListener implements ServletContextListener {

    public void contextInitialized(ServletContextEvent event) {
        AppLifecycle.reset();
        // Proxool 没有 close 方法，必须显式关闭；放在 POOLS 阶段（Spring 关闭之后）
        AppLifecycle.register("proxool", AppLifecycle.Phase.POOLS, new AppLifecycle.CloseAction() {
            public void close() {
                ProxoolFacade.shutdown();
            }
        });
    }

    public void contextDestroyed(ServletContextEvent event) {
        AppLifecycle.finishShutdown();
    }
}
