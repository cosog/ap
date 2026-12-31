package com.cosog.common.filter;

import java.io.IOException;

import javax.servlet.Filter;
import javax.servlet.FilterChain;
import javax.servlet.FilterConfig;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import com.cosog.common.lifecycle.AppLifecycle;

/**
 * 启动就绪门闩：应用未完成初始化（内存数据加载）前，非静态请求返回 503 维护页，
 * 避免冷启动窗口内用户重连请求打到未就绪的实例（回源 Oracle / 空缓存）。
 *
 * <p>可通过 -Dap.startup.gate=false 关闭；超过 ap.startup.gateMaxWaitSec（默认 180 秒）仍未就绪时
 * 自动放行并记录 WARN，避免启动异常导致永久 503。</p>
 */
public class AppReadyFilter implements Filter {

    private static final String[] STATIC_SUFFIXES = {
            ".js", ".css", ".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".woff", ".woff2",
            ".ttf", ".eot", ".map", ".mp3", ".wav", ".html", ".htm", ".gzjs", ".txt"
    };

    private static final String[] STATIC_PATHS = {
            "/images/", "/scripts/", "/styles/", "/fonts/", "/oem/", "/app/", "/download/", "/static/"
    };

    private volatile boolean gateDisabled = false;
    private volatile long maxWaitMs = 180000L;
    private volatile boolean overrunLogged = false;

    public void init(FilterConfig filterConfig) throws ServletException {
        gateDisabled = "false".equalsIgnoreCase(System.getProperty("ap.startup.gate", "true"));
        try {
            String v = System.getProperty("ap.startup.gateMaxWaitSec");
            if (v != null && v.trim().length() > 0) {
                long sec = Long.parseLong(v.trim());
                if (sec > 0) {
                    maxWaitMs = sec * 1000L;
                }
            }
        } catch (Throwable ignore) {
        }
    }

    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest request = (HttpServletRequest) req;
        HttpServletResponse response = (HttpServletResponse) res;

        if (gateDisabled || AppLifecycle.isReady()) {
            chain.doFilter(req, res);
            return;
        }
        // 已进入停机阶段：不再返回 503 维护页，交给容器/后续过滤器处理（连接器通常已停止接收）
        if (AppLifecycle.isStopping()) {
            chain.doFilter(req, res);
            return;
        }
        String uri = request.getRequestURI();
        if (isStatic(uri)) {
            chain.doFilter(req, res);
            return;
        }
        if (System.currentTimeMillis() - AppLifecycle.getResetAtMillis() > maxWaitMs) {
            if (!overrunLogged) {
                overrunLogged = true;
                AppLifecycle.log("WARN startup gate waited more than " + maxWaitMs + "ms, letting requests through for degradation");
            }
            chain.doFilter(req, res);
            return;
        }

        response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
        response.setHeader("Retry-After", "5");
        response.setHeader("Cache-Control", "no-store");
        response.setContentType("text/html;charset=UTF-8");
        response.getWriter().write(buildLoadingPage());
        response.getWriter().flush();
    }

    /**
     * 启动等待页：纯图形加载动画，不含任何文字（无需国际化），5 秒后自动刷新。
     */
    private String buildLoadingPage() {
        StringBuilder sb = new StringBuilder(1024);
        sb.append("<!DOCTYPE html><html><head><meta charset=\"UTF-8\">");
        sb.append("<meta http-equiv=\"refresh\" content=\"5\">");
        sb.append("<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">");
        sb.append("<title></title><style>");
        sb.append("html,body{height:100%;margin:0;padding:0;}");
        sb.append("body{display:flex;align-items:center;justify-content:center;background:#f5f6f8;}");
        sb.append(".ap-spinner{position:relative;width:56px;height:56px;}");
        sb.append(".ap-spinner:before,.ap-spinner:after{content:\"\";position:absolute;left:0;top:0;width:100%;height:100%;");
        sb.append("border-radius:50%;box-sizing:border-box;}");
        sb.append(".ap-spinner:before{border:4px solid rgba(43,108,176,0.15);}");
        sb.append(".ap-spinner:after{border:4px solid transparent;border-top-color:#2b6cb0;border-right-color:#2b6cb0;");
        sb.append("animation:ap-spin 0.9s linear infinite;}");
        sb.append("@keyframes ap-spin{to{transform:rotate(360deg);}}");
        sb.append("@media (prefers-color-scheme:dark){body{background:#1f2329;}");
        sb.append(".ap-spinner:before{border-color:rgba(144,180,220,0.2);}");
        sb.append(".ap-spinner:after{border-top-color:#7fb3e6;border-right-color:#7fb3e6;}}");
        sb.append("</style></head><body>");
        sb.append("<div class=\"ap-spinner\" role=\"progressbar\" aria-hidden=\"true\"></div>");
        sb.append("</body></html>");
        return sb.toString();
    }

    private boolean isStatic(String uri) {
        if (uri == null || uri.length() == 0) {
            return false;
        }
        String lower = uri.toLowerCase();
        for (String p : STATIC_PATHS) {
            if (lower.startsWith(p) || lower.contains(p)) {
                return true;
            }
        }
        for (String s : STATIC_SUFFIXES) {
            if (lower.endsWith(s)) {
                return true;
            }
        }
        return false;
    }

    public void destroy() {
    }
}
