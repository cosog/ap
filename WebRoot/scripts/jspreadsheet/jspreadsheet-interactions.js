/* ============================================================
 * Jspreadsheet CE v5 交互增强（ExtJS / miniui 双端共用）
 * 1) 表头右侧提供可见的列宽拖动把手与 col-resize 光标；
 * 2) 下拉列点击右侧小三角即可展开下拉编辑器，双击单元格仍走原生逻辑。
 * 说明：官方 org-chart 示例使用 PRO 版，PRO 的下拉单元格支持单击小三角展开；
 *       本地 CE 5.0.0 的 jss_dropdown 仅绘制小三角背景，只有 dblclick 才打开编辑器，
 *       本补丁复用原生选区与双击入口，使两种操作与官方示例表现一致。
 * 依赖：jspreadsheet.js 之后加载。全部为事件代理，不侵入具体业务表。
 * ============================================================ */
(function () {
    if (typeof document === 'undefined' || window.__jspInteractionsReady) return;
    window.__jspInteractionsReady = true;

    var RESIZE_HANDLE = 10;   // 与 jspreadsheet.js 列宽拖动热区一致
    var DROPDOWN_ARROW = 30;  // 原生 CSS: background-position right 5px + 24px SVG

    function injectCss() {
        if (document.getElementById('jspInteractionsCss')) return;
        var st = document.createElement('style');
        st.id = 'jspInteractionsCss';
        st.type = 'text/css';
        st.textContent =
            '.jss_worksheet > thead > tr > td[data-x]{position:relative;}' +
            '.jss_worksheet > thead > tr > td[data-x]::after{' +
            'content:"";position:absolute;right:0;top:0;bottom:0;width:' + RESIZE_HANDLE + 'px;' +
            'cursor:col-resize;z-index:6;pointer-events:none;}' +
            '.jss_worksheet > tbody > tr > td.jss_dropdown{position:relative;}' +
            '.jss_worksheet > tbody > tr > td.jss_dropdown:not(.readonly)::after{' +
            'content:"";position:absolute;right:0;top:0;bottom:0;width:' + DROPDOWN_ARROW + 'px;' +
            'cursor:pointer;z-index:1;pointer-events:none;}';
        (document.head || document.getElementsByTagName('head')[0]).appendChild(st);
    }

    function getWorksheet(td) {
        var container = td.closest ? td.closest('.jss_container') : null;
        if (container && container.jssWorksheet) return container.jssWorksheet;
        if (typeof jspreadsheet !== 'undefined' && jspreadsheet.current) return jspreadsheet.current;
        return null;
    }

    // 单击下拉小三角：沿原生选区 + 双击入口打开编辑器（不手工改写 highlighted 结构）
    document.addEventListener('click', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        var target = e.target;
        if (!target || !target.closest) return;
        var td = target.closest('td.jss_dropdown[data-x][data-y]');
        if (!td || !td.closest('.jss_worksheet')) return;
        if (td.classList.contains('readonly') || td.classList.contains('editor')) return;

        var rect = td.getBoundingClientRect();
        var arrowWidth = Math.min(DROPDOWN_ARROW, Math.max(14, rect.width * 0.4));
        if (e.clientX < rect.right - arrowWidth) return;

        var ws = getWorksheet(td);
        if (!ws || !ws.options || ws.options.editable === false || ws.edition) return;
        var x = parseInt(td.getAttribute('data-x'), 10);
        var y = parseInt(td.getAttribute('data-y'), 10);
        var colCfg = (ws.options.columns || [])[x] || {};
        if (colCfg.readOnly === true || colCfg.readOnly === 1) return;

        // 原生 mousedown 已通过 updateSelectionFromCoords 设置 highlight 与 highlighted 记录对象；
        // 仅在未高亮（如程序化触发）时补齐选区，避免破坏 highlighted 内部 { element } 结构。
        if (!td.classList.contains('highlight')) {
            if (typeof ws.updateSelectionFromCoords !== 'function') return;
            ws.updateSelectionFromCoords(x, y, x, y);
        }
        if (!td.classList.contains('highlight')) return;

        try {
            if (typeof jspreadsheet !== 'undefined' && jspreadsheet.current !== ws) {
                jspreadsheet.current = ws;
            }
        } catch (err) {}

        var ev = document.createEvent('MouseEvents');
        ev.initMouseEvent('dblclick', true, true, window, 1,
            e.screenX, e.screenY, e.clientX, e.clientY,
            false, false, false, false, 0, null);
        td.dispatchEvent(ev);
    }, false);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectCss);
    } else {
        injectCss();
    }
})();
