/**
 * 统一图表适配层（ExtJS / MiniUI 共用）
 * 依赖：echarts 6.1.0（echarts.min.js 及对应语言包）
 * 职责：实例注册与复用、统一布局、离线导出工具栏、区间快捷按钮、
 *       时间序列与饼图 option 构建、增量数据更新、resize 与兼容包装对象
 */
(function (global) {
    'use strict';

    if (!global.echarts) {
        throw new Error('echarts is required before chart-adapter.js');
    }

    var REGISTRY = {};
    var RESIZE_OBSERVER = null;
    var RESIZE_TIMERS = {};
    // 供 pointFormat 系列 tooltip 选取「距离鼠标最近的系列」（Highcharts shared:false 语义）
    var TOOLTIP_MOUSE_Y = null;
    var TOOLTIP_CHART = null;

    // ECharts 6.1.0 默认色板（业务未显式指定颜色时直接使用）
    var DEFAULT_COLORS = [
        '#5070dd', '#b6d634', '#505372', '#ff994d', '#0ca8df',
        '#ffd10a', '#fb628b', '#785db0', '#3fbe95'
    ];

    function getLocale() {
        var lang = global.loginUserLanguage || '';
        var upper = String(lang).toUpperCase();
        if (upper.indexOf('RU') >= 0) return 'RU';
        if (upper.indexOf('EN') >= 0) return 'EN';
        return 'ZH';
    }

    function getText(key, fallback) {
        var res = global.loginUserLanguageResource || global._loginUserLanguageResource || {};
        return res[key] !== undefined && res[key] !== null ? res[key] : (fallback || '');
    }

    function pad2(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function dateFormat(pattern, value) {
        if (value === null || value === undefined || value === '') return '';
        var d = value instanceof Date ? value : new Date(value);
        if (isNaN(d.getTime())) return String(value);
        var map = {
            Y: String(d.getFullYear()),
            y: String(d.getFullYear()).slice(-2),
            m: pad2(d.getMonth() + 1),
            d: pad2(d.getDate()),
            H: pad2(d.getHours()),
            M: pad2(d.getMinutes()),
            S: pad2(d.getSeconds()),
            L: pad2(Math.floor(d.getMilliseconds() / 10))
        };
        return String(pattern || '%Y-%m-%d %H:%M').replace(/%([YymdHMSL])/g, function (all, k) {
            return map[k] !== undefined ? map[k] : all;
        });
    }

    function numberFormat(value, decimals) {
        if (value === null || value === undefined || isNaN(value)) return '';
        var digits = decimals === undefined || decimals === null ? 2 : Number(decimals);
        var fixed = Number(value).toFixed(digits);
        var parts = fixed.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    }

    /** 判断 tooltip 数值是否为有效值（空值、--、-、NaN 均视为无效） */
    function isValidTooltipValue(v) {
        if (v === null || v === undefined || v === '') return false;
        var s = String(v).trim();
        if (s === '' || s === '--' || s === '-' || s.toUpperCase() === 'NAN') return false;
        return !isNaN(Number(s));
    }

    /** 统一 tooltip 数值显示：无效显示 --，有效数值保留原精度并加千分位 */
    function formatTooltipValue(v, fixedDecimals) {
        if (!isValidTooltipValue(v)) return '--';
        var s = String(v).trim();
        if (s.indexOf('e') >= 0 || s.indexOf('E') >= 0) return s;
        var decimals = fixedDecimals;
        if (decimals === undefined || decimals === null) {
            var dot = s.indexOf('.');
            decimals = dot < 0 ? 0 : Math.min(3, s.length - dot - 1);
        }
        return numberFormat(s, decimals);
    }

    /** 坐标轴 tooltip 格式化：时间 + 颜色圆点 + 系列名 + 千分位数值 */
    function axisTooltipFormatter(timeFormat, categoryMode) {
        return function (params) {
            var list = Array.isArray(params) ? params : [params];
            var res = '';
            for (var i = 0; i < list.length; i++) {
                var p = list[i] || {};
                var val = p.value;
                var y = Array.isArray(val) ? val[1] : val;
                var x = Array.isArray(val) ? val[0]
                    : (p.axisValue !== undefined ? p.axisValue : p.name);
                if (i === 0) {
                    if (categoryMode && p.seriesName) {
                        // Highcharts 类目柱图（如杆柱应力图）：首行显示杆级别等类目名
                        var cat = p.axisValueLabel !== undefined ? p.axisValueLabel
                            : (p.name || (p.axisValue !== undefined ? p.axisValue : ''));
                        if (cat !== '' && cat !== null && cat !== undefined) res += cat + '<br/>';
                    } else if (timeFormat || (typeof x === 'number' && x >= 1e11)) {
                        var timeText = (x === null || x === undefined || x === '')
                            ? (p.axisValueLabel !== undefined ? p.axisValueLabel : (p.name || ''))
                            : dateFormat(timeFormat || '%Y-%m-%d %H:%M:%S', x);
                        res += timeText + '<br/>';
                    }
                }
                if (p.seriesName) {
                    var dot = '<span style="display:inline-block;margin-right:5px;border-radius:10px;'
                        + 'width:10px;height:10px;background-color:' + (p.color || '#5070dd') + ';"></span>';
                    var isTimeRow = !!(timeFormat || (typeof x === 'number' && x >= 1e11));
                    res += dot + p.seriesName + (categoryMode && !isTimeRow ? ': ' : '：')
                        + formatTooltipValue(y) + '<br/>';
                } else {
                    // 单系列无名称柱图（如泵效组成图）：直接显示「类目：数值」
                    res += (x !== null && x !== undefined && x !== '' ? x + '：' : '')
                        + formatTooltipValue(y) + '<br/>';
                }
            }
            return res;
        };
    }

    /** Highcharts max:null 自适应上界：按 1/2/2.5/5/10 刻度向上取整并留出一格余量 */
    function highchartsAutoMax() {
        return function (ext) {
            if (!ext || !isFinite(ext.max)) return null;
            var lo = Math.min(0, isFinite(ext.min) ? ext.min : 0);
            var span = ext.max - lo;
            if (!(span > 0)) return null;
            var step = niceStepForAutoMax(span / 5);
            var max = (Math.floor(ext.max / step) + 1) * step;
            if (max <= ext.max) max += step;
            return max;
        };
    }

    function niceStepForAutoMax(range) {
        if (!(range > 0)) return 1;
        var exp = Math.floor(Math.log(range) / Math.LN10);
        var pow = Math.pow(10, exp);
        var frac = range / pow;
        var nice;
        if (frac <= 1) nice = 1;
        else if (frac <= 2.5) nice = 2.5;
        else if (frac <= 5) nice = 5;
        else nice = 10;
        return nice * pow;
    }

    function rgba(hex, alpha) {
        if (!hex) return hex;
        var c = String(hex).replace('#', '');
        if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
        if (!/^[0-9a-fA-F]{6}$/.test(c)) return hex;
        var r = parseInt(c.slice(0, 2), 16);
        var g = parseInt(c.slice(2, 4), 16);
        var b = parseInt(c.slice(4, 6), 16);
        return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
    }

    function gradient(hex, alphaTop, alphaBottom) {
        var a1 = alphaTop === undefined ? 0.3 : alphaTop;
        var a2 = alphaBottom === undefined ? 0.02 : alphaBottom;
        return {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
                { offset: 0, color: rgba(hex, a1) },
                { offset: 1, color: rgba(hex, a2) }
            ]
        };
    }

    function toEchartsColor(color) {
        if (!color || typeof color !== 'object') return color;
        if (color.linearGradient) {
            var g = color.linearGradient;
            var stops = [];
            var list = color.stops || [];
            for (var i = 0; i < list.length; i++) {
                stops.push({ offset: Number(list[i][0]), color: list[i][1] });
            }
            return {
                type: 'linear',
                x: g.x1 === undefined ? 0 : g.x1,
                y: g.y1 === undefined ? 0 : g.y1,
                x2: g.x2 === undefined ? 1 : g.x2,
                y2: g.y2 === undefined ? 0 : g.y2,
                colorStops: stops
            };
        }
        return color;
    }

    function stripHtml(text) {
        if (text === null || text === undefined) return '';
        var s = String(text);
        if (s.indexOf('<') < 0) return s;
        return s.replace(/<br\s*\/?>/gi, '\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&')
            .trim();
    }

    // ===== 轴标题折行（按轴宽自动换行） =====
    var measureCtx;
    function getMeasureCtx() {
        if (measureCtx !== undefined) return measureCtx;
        measureCtx = null;
        try {
            if (typeof document !== 'undefined' && document.createElement) {
                var cv = document.createElement('canvas');
                if (cv && cv.getContext) {
                    var ctx = cv.getContext('2d');
                    if (ctx && typeof ctx.measureText === 'function') measureCtx = ctx;
                }
            }
        } catch (e) { measureCtx = null; }
        return measureCtx;
    }

    function measureTextWidth(text, fontSize) {
        var ctx = getMeasureCtx();
        if (ctx) {
            try {
                ctx.font = 'normal ' + fontSize + 'px "Microsoft YaHei", sans-serif';
                return ctx.measureText(String(text)).width;
            } catch (e) { /* 回退到按字符估算 */ }
        }
        var w = 0;
        var s = String(text);
        for (var i = 0; i < s.length; i++) {
            w += s.charCodeAt(i) > 255 ? fontSize : fontSize * 0.58;
        }
        return w;
    }

    function wrapTextByWidth(text, maxWidth, fontSize) {
        if (!text || !maxWidth || maxWidth <= 0) return text;
        var paragraphs = String(text).split('\n');
        var out = [];
        for (var p = 0; p < paragraphs.length; p++) {
            var para = paragraphs[p];
            if (!para) { out.push(''); continue; }
            if (measureTextWidth(para, fontSize) <= maxWidth) { out.push(para); continue; }
            var words = para.split(' ');
            var line = '';
            for (var wi = 0; wi < words.length; wi++) {
                var word = words[wi];
                if (!word) continue;
                var candidate = line ? line + ' ' + word : word;
                if (measureTextWidth(candidate, fontSize) <= maxWidth) {
                    line = candidate;
                    continue;
                }
                if (line) { out.push(line); line = ''; }
                if (measureTextWidth(word, fontSize) <= maxWidth) {
                    line = word;
                    continue;
                }
                // 单个词超过整行宽度时按字符拆分，保证内容完整显示不被裁切
                var chunk = '';
                for (var ci = 0; ci < word.length; ci++) {
                    var ch = word.charAt(ci);
                    if (chunk && measureTextWidth(chunk + ch, fontSize) > maxWidth) {
                        out.push(chunk);
                        chunk = ch;
                    } else {
                        chunk += ch;
                    }
                }
                line = chunk;
            }
            if (line) out.push(line);
        }
        return out.join('\n');
    }

    function getContainerWidth(divId) {
        try {
            var el = document.getElementById(divId);
            if (el) return el.offsetWidth || el.clientWidth || 0;
        } catch (e) { /* ignore */ }
        return 0;
    }

    function download(href, filename) {
        var a = document.createElement('a');
        a.href = href;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    function blobDownload(content, filename, mime) {
        var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        download(url, filename);
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    }

    function safeFilename(name) {
        return String(name || 'chart').replace(/[\\/:*?"<>|]+/g, '_');
    }

    function getVisibleRange(inst) {
        var opt = inst.getOption();
        var dz = opt && opt.dataZoom && opt.dataZoom[0];
        if (dz && dz.startValue !== undefined && dz.endValue !== undefined) {
            return { start: dz.startValue, end: dz.endValue };
        }
        var series = opt && opt.series && opt.series[0];
        var data = series && series.data;
        if (data && data.length > 0) {
            var first = data[0][0] !== undefined ? data[0][0] : 0;
            var last = data[data.length - 1][0] !== undefined ? data[data.length - 1][0] : data.length - 1;
            return { start: first, end: last };
        }
        return null;
    }

    function exportImage(inst, type, filename) {
        var url = inst.getDataURL({
            type: type,
            pixelRatio: 2,
            backgroundColor: '#ffffff',
            excludeComponents: ['toolbox']
        });
        download(url, safeFilename(filename) + '.' + (type === 'jpeg' ? 'jpg' : type));
    }

    function exportSvg(inst, filename) {
        var dom = inst.getDom();
        var width = dom.offsetWidth || 600;
        var height = dom.offsetHeight || 300;
        var holder = document.createElement('div');
        holder.style.cssText = 'position:fixed;left:-99999px;top:0;width:' + width + 'px;height:' + height + 'px;';
        document.body.appendChild(holder);
        var svgInst = null;
        try {
            svgInst = global.echarts.init(holder, null, { renderer: 'svg', locale: getLocale() });
            svgInst.setOption(inst.getOption(), true);
            var url = svgInst.getSvgDataURL();
            download(url, safeFilename(filename) + '.svg');
        } finally {
            if (svgInst) svgInst.dispose();
            document.body.removeChild(holder);
        }
    }

    function buildTabularText(inst, sep) {
        var opt = inst.getOption();
        var seriesList = (opt && opt.series) || [];
        var range = getVisibleRange(inst);
        var headers = [getText('time', 'Time')];
        var rowsMap = {};
        for (var s = 0; s < seriesList.length; s++) {
            var ser = seriesList[s];
            if (ser.type === 'pie') {
                headers = [getText('name', 'Name'), getText('deviceCount', 'Count')];
                for (var p = 0; p < (ser.data || []).length; p++) {
                    var item = ser.data[p];
                    rowsMap[p] = [item.name, item.value !== undefined ? item.value : item.y];
                }
                continue;
            }
            headers.push(ser.name || ('Series ' + (s + 1)));
            var data = ser.data || [];
            for (var i = 0; i < data.length; i++) {
                var pt = data[i];
                var x = pt[0];
                var y = pt[1];
                if (range && (x < range.start || x > range.end)) continue;
                if (!rowsMap[x]) {
                    rowsMap[x] = [dateFormat('%Y-%m-%d %H:%M:%S', x)];
                    for (var k = 0; k < seriesList.length; k++) rowsMap[x].push('');
                }
                rowsMap[x][s + 1] = y === null || y === undefined ? '' : y;
            }
        }
        var keys = Object.keys(rowsMap).sort(function (a, b) {
            var na = Number(a), nb = Number(b);
            return isNaN(na) || isNaN(nb) ? String(a).localeCompare(String(b)) : na - nb;
        });
        var lines = [headers.join(sep)];
        for (var r = 0; r < keys.length; r++) lines.push(rowsMap[keys[r]].join(sep));
        return '\ufeff' + lines.join('\r\n');
    }

    function exportData(inst, filename, isExcel) {
        var text = buildTabularText(inst, isExcel ? '\t' : ',');
        blobDownload(text, safeFilename(filename) + (isExcel ? '.xls' : '.csv'),
            isExcel ? 'application/vnd.ms-excel;charset=utf-8' : 'text/csv;charset=utf-8');
    }

    function getFullscreenElement() {
        return document.fullscreenElement || document.webkitFullscreenElement
            || document.mozFullScreenElement || document.msFullscreenElement || null;
    }

    function toggleFullscreen(dom) {
        if (!dom) return;
        if (getFullscreenElement()) {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
        } else if (dom.requestFullscreen) {
            dom.requestFullscreen();
        } else if (dom.webkitRequestFullscreen) {
            dom.webkitRequestFullscreen();
        } else if (dom.mozRequestFullScreen) {
            dom.mozRequestFullScreen();
        }
    }

    var FS_DOC_BOUND = false;

    // 全屏状态同步：切换菜单文案（全屏/退出全屏），并让全屏容器保持白色背景
    // （浏览器全屏元素默认背景为黑色，透明 canvas 容器会整屏变黑）
    function syncFullscreenState() {
        if (!document.querySelectorAll) return;
        var fsEl = getFullscreenElement();
        var bars = document.querySelectorAll('[data-apchart-toolbar]');
        for (var i = 0; i < bars.length; i++) {
            var bar = bars[i];
            var chartDom = document.getElementById(bar.getAttribute('data-apchart-toolbar'));
            var isFs = !!(fsEl && chartDom && (fsEl === chartDom || chartDom.contains(fsEl)));
            var btn = bar.querySelector ? bar.querySelector('.apchart-fs-item') : null;
            if (btn) {
                var enterText = btn.getAttribute('data-apchart-fs-enter') || '';
                var exitText = btn.getAttribute('data-apchart-fs-exit') || enterText;
                btn.textContent = isFs ? exitText : enterText;
            }
            if (chartDom) {
                if (isFs) {
                    if (!chartDom.__apchartFsBgSaved) {
                        chartDom.__apchartFsBgSaved = true;
                        chartDom.__apchartFsPrevBg = chartDom.style.backgroundColor;
                    }
                    chartDom.style.backgroundColor = '#ffffff';
                } else if (chartDom.__apchartFsBgSaved) {
                    chartDom.style.backgroundColor = chartDom.__apchartFsPrevBg || '';
                    chartDom.__apchartFsBgSaved = false;
                }
            }
        }
    }

    function bindFullscreenDoc() {
        if (FS_DOC_BOUND) return;
        FS_DOC_BOUND = true;
        var events = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'];
        for (var i = 0; i < events.length; i++) {
            document.addEventListener(events[i], syncFullscreenState);
        }
    }

    var MENU_DOC_BOUND = false;

    function closeToolbarMenus() {
        var menus = document.querySelectorAll('.apchart-menu');
        for (var i = 0; i < menus.length; i++) menus[i].style.display = 'none';
    }

    function bindMenuDocClick() {
        if (MENU_DOC_BOUND) return;
        MENU_DOC_BOUND = true;
        document.addEventListener('click', closeToolbarMenus);
    }

    function createToolbar(divId, inst, cfg) {
        var dom = document.getElementById(divId);
        if (!dom) return null;
        bindMenuDocClick();
        bindFullscreenDoc();

        var bar = document.createElement('div');
        bar.className = 'apchart-toolbar';
        bar.style.cssText = 'position:absolute;top:4px;right:6px;z-index:20;display:flex;gap:6px;align-items:center;';
        bar.setAttribute('data-apchart-toolbar', divId);

        if (dom.style.position !== 'relative' && dom.style.position !== 'absolute') {
            dom.style.position = 'relative';
        }

        // 上下文菜单：右上角只显示一个菜单图标，所有功能收进下拉菜单
        var menuBtn = document.createElement('button');
        menuBtn.type = 'button';
        var loc = getLocale();
        var menuLabel = loc === 'EN' ? 'Menu' : (loc === 'RU' ? 'Меню' : '菜单');
        menuBtn.title = menuLabel;
        var iconUri = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M1 2.5h10M1 6h10M1 9.5h10' stroke='%23555' stroke-width='1.4' stroke-linecap='round'/%3E%3C/svg%3E";
        menuBtn.style.cssText = 'width:22px;height:22px;padding:0;cursor:pointer;border-radius:3px;'
            + 'border:none;background-color:transparent;'
            + 'background-repeat:no-repeat;background-position:center;background-size:12px 12px;';
        menuBtn.style.backgroundImage = 'url("' + iconUri + '")';
        menuBtn.onmouseenter = function () { menuBtn.style.backgroundColor = 'rgba(0,0,0,0.06)'; };
        menuBtn.onmouseleave = function () { menuBtn.style.backgroundColor = 'transparent'; };

        var menu = document.createElement('div');
        menu.className = 'apchart-menu';
        menu.style.cssText = 'display:none;position:absolute;top:100%;right:0;margin-top:4px;'
            + 'background:#fff;border:none;border-radius:4px;'
            + 'box-shadow:0 2px 8px rgba(0,0,0,0.15);min-width:96px;padding:4px 0;z-index:1000;text-align:left;';

        // ECharts 自带 locale（langZH/EN/RU）的 toolbox.saveAsImage.title 即“保存为图片/Save as Image/Сохранить картинку”；
        // 但 ECharts 未暴露读取 locale 的公共 API（只有 registerLocale），
        // 自定义菜单沿用同样的三语文案作为回退，优先取语言资源
        var locText = function (key, zh, en, ru) {
            return getText(key, loc === 'ZH' ? zh : (loc === 'RU' ? ru : en));
        };
        var enterFullscreenText = locText('viewFullscreen', '全屏查看', 'Fullscreen', 'Полный экран');
        var exitFullscreenText = locText('exitFullscreen', '退出全屏', 'Exit Fullscreen', 'Выйти из полноэкранного режима');
        var items = [
            { text: enterFullscreenText, action: 'fullscreen' },
            { text: locText('saveAsImage', '保存为图片', 'Save as Image', 'Сохранить картинку'), action: 'png' }
        ];
        var customButtons = cfg.customButtons || [];
        if (customButtons.length) {
            items.push({ sep: true });
            for (var c = 0; c < customButtons.length; c++) {
                items.push({ text: customButtons[c].text, custom: customButtons[c] });
            }
        }
        for (var m = 0; m < items.length; m++) {
            if (items[m].sep) {
                var sepEl = document.createElement('div');
                sepEl.style.cssText = 'height:1px;background:#e5e7eb;margin:4px 0;';
                menu.appendChild(sepEl);
                continue;
            }
            (function (item) {
                var itemEl = document.createElement('button');
                itemEl.type = 'button';
                itemEl.textContent = item.text;
                itemEl.style.cssText = 'display:block;width:100%;border:none;background:transparent;'
                    + 'color:#333;font-size:12px;line-height:22px;padding:0 12px;text-align:left;cursor:pointer;white-space:nowrap;';
                itemEl.onmouseenter = function () { itemEl.style.background = '#f0f4fa'; };
                itemEl.onmouseleave = function () { itemEl.style.background = 'transparent'; };
                if (item.action === 'fullscreen') {
                    itemEl.className = 'apchart-fs-item';
                    itemEl.setAttribute('data-apchart-fs-enter', enterFullscreenText);
                    itemEl.setAttribute('data-apchart-fs-exit', exitFullscreenText);
                }
                itemEl.onclick = function (ev) {
                    ev.stopPropagation();
                    closeToolbarMenus();
                    if (item.custom) {
                        if (typeof item.custom.onclick === 'function') item.custom.onclick(inst, divId);
                    } else if (item.action === 'fullscreen') {
                        toggleFullscreen(dom);
                    } else if (item.action === 'print') {
                        var img = document.createElement('img');
                        img.src = inst.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#ffffff' });
                        var win = window.open('', '_blank');
                        if (win) {
                            win.document.write('<html><head><title>' + safeFilename(cfg.filename) + '</title></head><body style="margin:0;text-align:center;"><img src="' + img.src + '"/></body></html>');
                            win.document.close();
                            win.focus();
                            setTimeout(function () { win.print(); }, 300);
                        }
                    } else if (item.action === 'png' || item.action === 'jpeg') {
                        exportImage(inst, item.action, cfg.filename);
                    } else if (item.action === 'svg') {
                        exportSvg(inst, cfg.filename);
                    } else if (item.action === 'csv' || item.action === 'xls') {
                        exportData(inst, cfg.filename, item.action === 'xls');
                    }
                };
                menu.appendChild(itemEl);
            })(items[m]);
        }

        menuBtn.onclick = function (ev) {
            ev.stopPropagation();
            var visible = menu.style.display === 'block';
            closeToolbarMenus();
            menu.style.display = visible ? 'none' : 'block';
        };
        var menuWrap = document.createElement('span');
        menuWrap.style.cssText = 'position:relative;display:inline-block;line-height:0;';
        menuWrap.appendChild(menuBtn);
        menuWrap.appendChild(menu);
        bar.appendChild(menuWrap);

        dom.appendChild(bar);
        return bar;
    }

    // 对比分析曲线配置窗口提供的 11 种线型，逐项映射为 ECharts lineStyle.type
    var DASH_STYLE_MAP = {
        'Solid': 'solid',
        'Dash': 'dashed', 'ShortDash': [6, 4], 'LongDash': [14, 5],
        'Dot': 'dotted', 'ShortDot': [2, 4],
        'DashDot': [8, 4, 2, 4], 'ShortDashDot': [4, 3, 2, 3],
        'ShortDashDotDot': [4, 3, 2, 3, 2, 3],
        'LongDashDot': [14, 4, 2, 4], 'LongDashDotDot': [14, 4, 2, 4, 2, 4]
    };

    function normalizeSeries(seriesList, defaultWidth) {
        var out = [];
        for (var i = 0; i < (seriesList || []).length; i++) {
            var s = seriesList[i];
            var data = s.data || [];
            var normalized = [];
            for (var j = 0; j < data.length; j++) {
                var pt = data[j];
                if (Array.isArray(pt)) normalized.push([pt[0], pt[1]]);
                else if (pt && typeof pt === 'object' && pt.y !== undefined) normalized.push([pt.name, pt.y]);
                else normalized.push([j, pt]);
            }
            var ser = {
                name: s.name || '',
                type: 'line',
                smooth: 0.2,
                showSymbol: false,
                symbolSize: 5,
                lineStyle: {
                    width: s.lineWidth || defaultWidth || 1,
                    type: DASH_STYLE_MAP[s.dashStyle] || 'solid',
                    color: s.color || undefined
                },
                itemStyle: s.color ? { color: s.color } : undefined,
                data: normalized,
                animation: false
            };
            if (normalized.length > 500) ser.sampling = 'lttb';
            out.push(ser);
        }
        return out;
    }

    // 按 1/2/5 × 10^n 序列取向上整刻度步长（支持 0.2 等小数刻度）
    function niceAxisStep(range) {
        if (!(range > 0)) return 1;
        var exp = Math.floor(Math.log(range) / Math.LN10);
        var pow = Math.pow(10, exp);
        var frac = range / pow;
        var nice = frac <= 1 ? 1 : (frac <= 2 ? 2 : (frac <= 5 ? 5 : 10));
        return nice * pow;
    }

    function buildBaseOption(cfg) {
        var title = cfg.title || '';
        var opt = {
            animation: false,
            title: {
                text: title,
                subtext: cfg.subtitle || '',
                left: 'center',
                top: 2,
                textStyle: { fontSize: cfg.chartTitleFontSize || 13, fontWeight: 'normal' },
                subtextStyle: { fontSize: 11 }
            },
            grid: {
                left: 40, right: 30, top: cfg.subtitle ? 54 : 40, bottom: 56, containLabel: true
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'cross', lineStyle: { type: 'dashed' } },
                backgroundColor: 'rgba(255,255,255,0.96)',
                borderColor: '#d0d7de',
                textStyle: { color: '#333333', fontSize: 12 },
                // X 轴刻度用 cfg.timeFormat（如 %H:%M）保持简洁，提示框固定显示完整日期+时间
                formatter: axisTooltipFormatter('%Y-%m-%d %H:%M:%S')
            },
            legend: {
                show: !!cfg.legend,
                bottom: 2,
                left: 'center',
                type: 'scroll',
                itemGap: 12
            },
            xAxis: {
                type: 'time',
                // ECharts time 轴默认 splitNumber=10，1 小时窗口会切成 5 分钟一格（13 个刻度）过密；
                // 设为 5 后 1 小时窗口为 10 分钟一格（约 7 个），拉宽到 8 小时为 1 小时一格（约 9 个），密度均衡。
                splitNumber: 5,
                name: cfg.xtitle || '',
                nameLocation: 'middle',
                nameGap: 28,
                axisLine: { lineWidth: 1 },
                axisTick: { lineWidth: 1, length: 5 },
                axisLabel: {
                    hideOverlap: true,
                    rotate: 30,
                    formatter: function (val) {
                        var arr = (cfg.series && cfg.series[0] && cfg.series[0].data) || [];
                        var crossDay = false;
                        if (arr.length > 0) {
                            var d1 = new Date(arr[0][0]), d2 = new Date(arr[arr.length - 1][0]);
                            crossDay = d1.getFullYear() !== d2.getFullYear()
                                || d1.getMonth() !== d2.getMonth() || d1.getDate() !== d2.getDate();
                        }
                        return dateFormat(cfg.timeFormat || (crossDay ? '%m-%d %H:%M' : '%H:%M'), val);
                    }
                }
            },
            yAxis: {
                type: 'value',
                name: cfg.yTitle || '',
            nameLocation: 'middle',
            nameGap: 34,
            nameRotate: 90,
            nameTextStyle: { fontSize: 11 },
                min: cfg.minValue === undefined ? null : cfg.minValue,
                // 业务未固定上限时，ECharts 默认 nice 只会刚好包住数据最大值（如 38→40、76→80、0.98→1），
                // 曲线会紧贴图表顶部。这里按 Highcharts 的顶部留白语义增加约 15% 余量并向上对齐整刻度，
                // 使平稳曲线落在绘图区约 3/4 高度处，既不顶格也保留原有刻度可读性。
                max: (cfg.maxValue === undefined || cfg.maxValue === null)
                    ? function (ext) {
                        var dataMax = ext && ext.max;
                        if (!isFinite(dataMax) || dataMax <= 0) return null;
                        var baseMin = (cfg.minValue !== undefined && cfg.minValue !== null) ? cfg.minValue : 0;
                        var span = Math.abs(dataMax - baseMin);
                        if (!(span > 0)) return null;
                        var padded = dataMax + span * 0.15;
                        var step = Number(niceAxisStep(padded / 7).toPrecision(12));
                        var bound = Number((Math.ceil(padded / step - 1e-9) * step).toPrecision(12));
                        return bound > dataMax ? bound : null;
                    }
                    : cfg.maxValue,
                position: cfg.yAxisOpposite ? 'right' : 'left',
                axisLine: { show: true, lineStyle: { width: 1 } },
                axisTick: { show: true, length: 5, lineStyle: { width: 1 } },
                splitLine: { lineStyle: { type: 'dashed', color: '#e8e8e8' } }
            },
            series: normalizeSeries(cfg.series, cfg.lineWidth)
        };
        if (cfg.navigator) {
            // 原 Highcharts rangeSelector.selected=0（1小时），默认只展示最新 1 小时数据；
            // 缩略图仍保留全量曲线供拖动查看，蓝色选中区与主图对齐到最右侧 1 小时。
            var firstT = null, lastT = null;
            var navData = (opt.series[0] && opt.series[0].data) || [];
            for (var ni = 0; ni < navData.length; ni++) {
                var nt = navData[ni] && navData[ni][0];
                if (typeof nt === 'number' && isFinite(nt)) {
                    if (firstT === null) firstT = nt;
                    lastT = nt;
                }
            }
            // inside 与 slider 必须同时设置默认窗口，否则 inside 的默认 0~100 会覆盖 slider
            var navRange = {};
            if (firstT !== null && lastT > firstT) {
                navRange.startValue = Math.max(firstT, lastT - NAV_WINDOW_MS);
                navRange.endValue = lastT;
            }
            var insideCfg = {
                type: 'inside', xAxisIndex: 0, filterMode: 'none',
                zoomOnMouseWheel: false, moveOnMouseWheel: false
            };
            var sliderCfg = {
                type: 'slider', xAxisIndex: 0, height: 28, bottom: cfg.legend ? 30 : 6,
                filterMode: 'none',
                fillerColor: 'rgba(167,183,204,0.2)',
                borderColor: '#d2dbee80',
                handleStyle: { color: '#5070dd' },
                dataBackground: {
                    lineStyle: { color: '#8ea9db', width: 1 },
                    areaStyle: { color: 'rgba(80,112,221,0.12)' }
                },
                selectedDataBackground: {
                    lineStyle: { color: '#5070dd', width: 1 },
                    areaStyle: { color: 'rgba(80,112,221,0.22)' }
                }
            };
            if (navRange.startValue !== undefined) {
                insideCfg.startValue = sliderCfg.startValue = navRange.startValue;
                insideCfg.endValue = sliderCfg.endValue = navRange.endValue;
            }
            opt.dataZoom = [insideCfg, sliderCfg];
            opt.grid.bottom = cfg.legend ? 70 : 48;
        }
        if (cfg.colors && cfg.colors.length) opt.color = cfg.colors;
        return opt;
    }

    function buildPieOption(cfg) {
        var data = [];
        var list = cfg.data || [];
        for (var i = 0; i < list.length; i++) {
            var d = list[i];
            var item = Array.isArray(d)
                ? { name: d[0], value: d[1] }
                : { name: d.name, value: d.y !== undefined ? d.y : d.value, selected: !!d.selected };
            if (d.color) item.itemStyle = { color: d.color };
            if (d.level !== undefined) item.level = d.level;
            data.push(item);
        }
        var opt = {
            animation: false,
            title: {
                text: cfg.title || '',
                left: 'center', top: 2,
                textStyle: { fontSize: cfg.chartTitleFontSize || 13, fontWeight: 'normal' }
            },
            tooltip: {
                trigger: 'item',
                formatter: function (p) {
                    return p.name + '<br/>' + getText('deviceCount', 'Count') + ': <b>' + p.value + '</b> '
                        + getText('proportion', 'Percent') + ': <b>' + p.percent + '%</b>';
                }
            },
            legend: {
                bottom: 2, left: 'center', type: 'scroll', show: true
            },
            series: [{
                type: 'pie',
                radius: '66%',
                center: ['50%', '48%'],
                itemStyle: { borderWidth: 0 },
                selectedMode: 'single',
                label: {
                    show: true,
                    color: '#000000',
                    formatter: '{b}: {c}'
                },
                labelLine: { lineStyle: { color: '#000000' } },
                data: data
            }]
        };
        if (cfg.colors && cfg.colors.length) opt.color = cfg.colors;
        return opt;
    }

    // 按系列索引生成 setOption 补丁：前面的系列必须用 {} 占位，
    // 否则稀疏数组会让 ECharts 把补丁错误合并到 series[0]
    function seriesPatch(index, props) {
        var list = [];
        for (var i = 0; i <= index; i++) list.push(i === index ? props : {});
        return { series: list };
    }

    // navigator 默认时间窗口跨度：1 小时（对应原 Highcharts rangeSelector.selected = 0）
    var NAV_WINDOW_MS = 3600000;

    function itemTime(item) {
        if (item === null || item === undefined) return null;
        if (Array.isArray(item)) {
            return typeof item[0] === 'number' && isFinite(item[0]) ? item[0] : null;
        }
        if (typeof item === 'number') return isFinite(item) ? item : null;
        if (typeof item === 'object') {
            if (typeof item.x === 'number' && isFinite(item.x)) return item.x;
            if (Array.isArray(item.value) && typeof item.value[0] === 'number' && isFinite(item.value[0])) {
                return item.value[0];
            }
        }
        return null;
    }

    function dataTimeBounds(data) {
        var first = null, last = null;
        var arr = data || [];
        for (var i = 0; i < arr.length; i++) {
            var t = itemTime(arr[i]);
            if (t !== null) {
                if (first === null) first = t;
                last = t;
            }
        }
        return { first: first, last: last };
    }

    // 追加数据时同步移动 navigator 窗口：
    // 仅当窗口原本贴在最新数据右端时跟随右移（保留当前窗口跨度，默认 1 小时）；
    // 用户拖到历史区间查看时不抢回视野，拖回最右端后自动恢复跟随。
    function navigatorFollowPatch(dzList, oldData, newData) {
        if (!dzList || !dzList.length) return null;
        var newBounds = dataTimeBounds(newData);
        if (newBounds.last === null) return null;
        var oldBounds = dataTimeBounds(oldData);
        // 时间倒序/重复到达时不让窗口回退
        if (oldBounds.last !== null && newBounds.last <= oldBounds.last) return null;
        var dz = dzList[0] || {};
        var hasEnd = typeof dz.endValue === 'number' && isFinite(dz.endValue);
        var hasStart = typeof dz.startValue === 'number' && isFinite(dz.startValue);
        var span = NAV_WINDOW_MS;
        if (oldBounds.last !== null && hasEnd && hasStart) {
            var curSpan = dz.endValue - dz.startValue;
            if (!(curSpan > 0)) curSpan = NAV_WINDOW_MS;
            // 允许少量像素/取整误差，仍视作贴住最右端
            var tol = Math.max(1000, curSpan * 0.02);
            if (dz.endValue < oldBounds.last - tol) return null;
            // 初始数据不足 1 小时时窗口跨度等于数据时长，继续按 1 小时目标跨度计算，
            // 保证数据增长未满 1 小时前始终从首点显示到最新点
            span = (dz.startValue <= oldBounds.first + tol && curSpan < NAV_WINDOW_MS)
                ? NAV_WINDOW_MS : curSpan;
        }
        var newEnd = newBounds.last;
        var newStart = (newBounds.first !== null && newBounds.first < newEnd)
            ? Math.max(newBounds.first, newEnd - span)
            : newEnd - span;
        if (hasStart && hasEnd && newStart === dz.startValue && newEnd === dz.endValue) return null;
        var patchDz = [];
        for (var i = 0; i < dzList.length; i++) {
            patchDz.push({ startValue: newStart, endValue: newEnd });
        }
        return patchDz;
    }

    function createSeriesWrapper(inst, index) {
        var wrapper = {
            name: '',
            data: [],
            points: []
        };
        Object.defineProperty(wrapper, 'name', {
            get: function () {
                var opt = inst.getOption();
                var s = opt && opt.series && opt.series[index];
                return s ? (s.name || '') : '';
            },
            set: function (v) {
                inst.setOption({ series: [{ name: v }] });
            }
        });
        Object.defineProperty(wrapper, 'data', {
            get: function () {
                var opt = inst.getOption();
                var s = opt && opt.series && opt.series[index];
                var arr = (s && s.data) || [];
                var res = [];
                for (var i = 0; i < arr.length; i++) {
                    res.push(Array.isArray(arr[i]) ? arr[i] : [arr[i].name, arr[i].value]);
                }
                return res;
            }
        });
        Object.defineProperty(wrapper, 'points', {
            get: function () {
                var opt = inst.getOption();
                var s = opt && opt.series && opt.series[index];
                var arr = (s && s.data) || [];
                var pts = [];
                for (var i = 0; i < arr.length; i++) {
                    (function (idx) {
                        var item = arr[idx];
                        pts.push({
                            name: item && item.name,
                            y: (typeof item === 'number' || typeof item === 'string') ? item
                                : (Array.isArray(item) ? item[1]
                                    : (item && item.value !== undefined
                                        ? (Array.isArray(item.value) ? item.value[1] : item.value)
                                        : (item ? item.y : undefined))),
                            color: item && item.itemStyle ? item.itemStyle.color : undefined,
                            selected: !!(item && item.selected),
                            options: item,
                            update: function (props) {
                                var cur = inst.getOption();
                                var cs = cur && cur.series && cur.series[index];
                                var data = (cs && cs.data || []).slice();
                                if (data[idx] === undefined || data[idx] === null) return;
                                var raw = data[idx];
                                var entry;
                                if (Array.isArray(raw)) entry = { value: raw };
                                else if (raw !== null && typeof raw === 'object') entry = Object.assign({}, raw);
                                else entry = { value: raw };
                                if (props && props.color !== undefined) {
                                    entry.itemStyle = Object.assign({}, entry.itemStyle, {
                                        color: toEchartsColor(props.color)
                                    });
                                }
                                data[idx] = entry;
                                inst.setOption(seriesPatch(index, { data: data }));
                            }
                        });
                    })(i);
                }
                return pts;
            }
        });
        wrapper.addPoint = function (point, redraw, shift) {
            var opt = inst.getOption();
            var s = opt && opt.series && opt.series[index];
            var oldArr = s && s.data ? s.data.slice() : [];
            var arr = oldArr.slice();
            if (shift && arr.length > 100) arr.shift();
            arr.push(point);
            var patch = seriesPatch(index, { data: arr });
            var dzPatch = navigatorFollowPatch(opt && opt.dataZoom, oldArr, arr);
            if (dzPatch) patch.dataZoom = dzPatch;
            inst.setOption(patch, { lazyUpdate: redraw === false });
        };
        wrapper.setData = function (data) {
            var list = [];
            for (var i = 0; i < (data || []).length; i++) {
                var d = data[i];
                var item = Array.isArray(d)
                    ? { name: d[0], value: d[1] }
                    : { name: d.name, value: d.y !== undefined ? d.y : d.value, selected: !!d.selected };
                if (d.color) item.itemStyle = { color: d.color };
                if (d.level !== undefined) item.level = d.level;
                list.push(item);
            }
            inst.setOption(seriesPatch(index, { data: list }));
        };
        return wrapper;
    }

    function createWrapper(divId, inst, cfg) {
        var wrapper = {
            domId: divId,
            echarts: inst,
            series: [],
            options: { colors: (inst.getOption().color || DEFAULT_COLORS).slice() },
            title: {
                textStr: cfg.title || ''
            },
            setSize: function (w, h) {
                inst.resize({ width: w, height: h });
            },
            setOption: function (opt, notMerge) {
                inst.setOption(opt, !!notMerge);
            },
            getOption: function () {
                return inst.getOption();
            },
            resize: function () {
                inst.resize();
            },
            on: function (evt, handler) {
                inst.on(evt, handler);
            },
            dispatchAction: function (action) {
                inst.dispatchAction(action);
            },
            togglePieSelected: function (dataIndex) {
                var opt = inst.getOption();
                var s = opt && opt.series && opt.series[0];
                var arr = s && s.data ? s.data.slice() : [];
                if (!arr[dataIndex]) return false;
                var wasSelected = !!arr[dataIndex].selected;
                for (var i = 0; i < arr.length; i++) {
                    var item = Object.assign({}, arr[i]);
                    item.selected = (!wasSelected && i === dataIndex);
                    arr[i] = item;
                }
                inst.setOption({ series: [{ data: arr }] });
                return wasSelected;
            },
            destroy: function () {
                dispose(divId);
            }
        };
        var opt = inst.getOption();
        var len = (opt && opt.series && opt.series.length) || 0;
        for (var i = 0; i < len; i++) wrapper.series.push(createSeriesWrapper(inst, i));
        return wrapper;
    }

    function bindResize(divId, inst) {
        var dom = document.getElementById(divId);
        if (!dom) return;
        if (global.ResizeObserver && !RESIZE_OBSERVER) {
            RESIZE_OBSERVER = new global.ResizeObserver(function (entries) {
                for (var i = 0; i < entries.length; i++) {
                    var id = entries[i].target.id;
                    if (!id || !validRecord(id)) continue;
                    if (RESIZE_TIMERS[id]) clearTimeout(RESIZE_TIMERS[id]);
                    RESIZE_TIMERS[id] = setTimeout(function (key) {
                        return function () {
                            var rec = validRecord(key);
                            if (rec && rec.inst && rec.inst.getDom()) rec.inst.resize();
                            delete RESIZE_TIMERS[key];
                        };
                    }(id), 120);
                }
            });
        }
        if (RESIZE_OBSERVER) {
            RESIZE_OBSERVER.observe(dom);
        }
        var onWinResize = function () {
            var rec = validRecord(divId);
            if (rec) rec.inst.resize();
        };
        global.addEventListener('resize', onWinResize);
        var rec = REGISTRY[divId];
        if (rec) rec.onWinResize = onWinResize;
    }

    function dispose(divId) {
        var rec = REGISTRY[divId];
        if (!rec) return;
        if (RESIZE_OBSERVER && rec.dom) {
            try { RESIZE_OBSERVER.unobserve(rec.dom); } catch (e) {}
        }
        if (rec.onWinResize) global.removeEventListener('resize', rec.onWinResize);
        if (RESIZE_TIMERS[divId]) {
            clearTimeout(RESIZE_TIMERS[divId]);
            delete RESIZE_TIMERS[divId];
        }
        if (rec.bar && rec.bar.parentNode) rec.bar.parentNode.removeChild(rec.bar);
        if (rec.breadcrumb && rec.breadcrumb.parentNode) rec.breadcrumb.parentNode.removeChild(rec.breadcrumb);
        if (rec.inst) {
            try { rec.inst.dispose(); } catch (e) {}
        }
        delete REGISTRY[divId];
    }

    function setSeriesVisible(divId, index, visible) {
        var rec = validRecord(divId);
        if (!rec || !rec.inst) return false;
        var opt = rec.inst.getOption();
        var series = opt && opt.series;
        if (!series || index < 0 || !series[index]) return false;
        var name = series[index].name;
        // option 中始终包含 legend 组件（无图例时为 show:false），
        // legendSelect/legendUnSelect 可按名称切换系列并自动重算坐标轴范围
        rec.inst.dispatchAction({
            type: visible ? 'legendSelect' : 'legendUnSelect',
            name: name
        });
        return true;
    }

    // 动态修改指定 y 轴的 min/max
    // 注意：setOption 的 yAxis 数组补丁必须为每个轴保留占位对象，不能留稀疏空洞，
    // 否则 ECharts 会把补丁前移应用到错误的下标；max/min 传 null 表示恢复自动计算
    function setYAxisRange(divId, index, max, min) {
        var rec = validRecord(divId);
        if (!rec || !rec.inst) return false;
        var opt = rec.inst.getOption();
        var axes = opt && opt.yAxis;
        if (!axes || index < 0 || index >= axes.length) return false;
        var patch = [];
        for (var i = 0; i < axes.length; i++) patch.push({});
        patch[index] = {
            max: (max === undefined || max === null || (typeof max === 'number' && isNaN(max))) ? null : max,
            min: (min === undefined || min === null || (typeof min === 'number' && isNaN(min))) ? null : min
        };
        try {
            rec.inst.setOption({ yAxis: patch });
        } catch (e) {
            return false;
        }
        return true;
    }

    // 校验 REGISTRY 中的实例是否仍绑定在当前 DOM 上。
    // 弹窗关闭再打开时，ExtJS 会销毁旧容器并重建同 id 的 div，REGISTRY 中残留的旧实例
    // 绑定的已是脱离文档的旧 DOM；若业务侧 APChart.get() 仍返回旧 wrapper，就会误判为
    // “图表已存在”而只做 resize、跳过重新加载数据与渲染，导致新窗口空白。
    function validRecord(divId) {
        var rec = REGISTRY[divId];
        if (!rec || !rec.inst) return undefined;
        var dom = document.getElementById(divId);
        if (!dom || dom !== rec.dom) {
            dispose(divId);
            return undefined;
        }
        return rec;
    }

    function get(divId) {
        var rec = validRecord(divId);
        return rec ? rec.wrapper : undefined;
    }

    function render(divId, option, cfg) {
        cfg = cfg || {};
        var dom = document.getElementById(divId);
        if (!dom) return undefined;
        dispose(divId);
        // 清理可能残留在 DOM 上但未登记在 REGISTRY 的实例，避免上次渲染异常后
        // 复用半损坏实例，setOption 内部清理时报 __ec_inner_* 错误
        if (global.echarts.getInstanceByDom) {
            var stale = null;
            try { stale = global.echarts.getInstanceByDom(dom); } catch (e) {}
            if (stale) {
                try { if (!stale.isDisposed()) stale.dispose(); } catch (e2) {}
            }
            // 若旧实例仍无法彻底销毁（例如 ECharts 内部 dispose 抛错），
            // 移除 DOM 上的实例注册标记并清空容器，强制 init 创建全新的实例
            var residual = null;
            try { residual = global.echarts.getInstanceByDom(dom); } catch (e3) {}
            if (residual) {
                try { dom.removeAttribute('_echarts_instance_'); } catch (e4) {}
                try { dom.innerHTML = ''; } catch (e5) {}
            }
        }
        var inst = global.echarts.init(dom, null, { locale: getLocale(), renderer: 'canvas' });
        try {
            inst.setOption(option, true);
            // 记录鼠标纵坐标，供多系列 pointFormat tooltip 选取离光标最近的系列
            TOOLTIP_CHART = inst;
            TOOLTIP_MOUSE_Y = null;
            try {
                inst.getZr().on('mousemove', function (e) {
                    TOOLTIP_MOUSE_Y = e.offsetY;
                    TOOLTIP_CHART = inst;
                });
                inst.getZr().on('globalout', function () {
                    TOOLTIP_MOUSE_Y = null;
                });
            } catch (e) {}
        } catch (e) {
            try { inst.dispose(); } catch (e2) {}
            throw e;
        }
        var wrapper = createWrapper(divId, inst, cfg);
        var bar = createToolbar(divId, inst, cfg);
        REGISTRY[divId] = { inst: inst, wrapper: wrapper, dom: dom, bar: bar, cfg: cfg };
        bindResize(divId, inst);
        return wrapper;
    }

    function resize(divId) {
        var rec = validRecord(divId);
        if (rec && rec.inst) rec.inst.resize();
    }

    function resizeAll() {
        for (var id in REGISTRY) {
            if (Object.prototype.hasOwnProperty.call(REGISTRY, id)) resize(id);
        }
    }

    // 按容器实际尺寸重绘，保留浏览器全屏状态下的抑制判断
    function resizeContainer(divId) {
        var dom = document.getElementById(divId);
        var rec = validRecord(divId);
        if (!dom || !rec || !rec.inst) return false;
        var isFullScreen = global.isBrowserFullScreen ? global.isBrowserFullScreen() : false;
        var browserType = global.getBrowserType ? global.getBrowserType() : 0;
        if (browserType == 5 || !isFullScreen) {
            rec.inst.resize({ width: dom.offsetWidth, height: dom.offsetHeight });
        }
        return true;
    }

    function appendPoint(divId, seriesIndex, point, maxPoints) {
        var rec = validRecord(divId);
        if (!rec || !rec.inst) return;
        var opt = rec.inst.getOption();
        var list = opt.series || [];
        if (!list[seriesIndex]) return;
        var oldArr = (list[seriesIndex].data || []).slice();
        var arr = oldArr.slice();
        var limit = maxPoints || 101;
        if (arr.length >= limit) arr = arr.slice(arr.length - limit + 1);
        arr.push(point);
        var patch = seriesPatch(seriesIndex, { data: arr });
        var dzPatch = navigatorFollowPatch(opt.dataZoom, oldArr, arr);
        if (dzPatch) patch.dataZoom = dzPatch;
        rec.inst.setOption(patch, { lazyUpdate: true });
    }

    function adaptAxisLabel(axis, isCategory) {
        var lbl = axis.labels || {};
        var formatter = lbl.formatter;
        var interval = axis.tickInterval !== undefined
            ? axis.tickInterval : (lbl.step ? lbl.step - 1 : undefined);
        return {
            show: lbl.enabled !== false,
            rotate: lbl.rotation || 0,
            interval: isCategory && interval !== undefined
                ? Math.max(0, Math.floor(interval)) : 'auto',
            fontSize: lbl.style && lbl.style.fontSize ? parseInt(lbl.style.fontSize, 10) : 11,
            formatter: formatter ? function (val) {
                try { return formatter.call({ value: val }); } catch (e) { return String(val); }
            } : undefined
        };
    }

    /** 粗略估算文本宽度：中文按字号，西文按 0.58 倍字号 */
    function approxTextWidth(text, fontSize) {
        var str = String(text === undefined || text === null ? '' : text);
        var w = 0;
        for (var i = 0; i < str.length; i++) {
            w += str.charCodeAt(i) > 255 ? fontSize : fontSize * 0.58;
        }
        return w;
    }

    /** 估算 x 轴刻度标签（含旋转）所占的垂直高度，用于给轴名称和图例留出空间 */
    function estimateXLabelHeight(axisOpt, axisRaw, isCategory) {
        var lbl = axisOpt.axisLabel || {};
        var fs = lbl.fontSize || 11;
        var rot = Math.abs(Number(lbl.rotate) || 0);
        if (!rot) return fs + 4;
        var maxW = fs * 4;
        if (isCategory && axisRaw.categories && axisRaw.categories.length) {
            var cats = axisRaw.categories;
            var step = Math.max(1, Math.ceil(cats.length / 30));
            for (var i = 0; i < cats.length; i += step) {
                maxW = Math.max(maxW, approxTextWidth(cats[i], fs));
            }
        } else if (typeof lbl.formatter === 'function') {
            try {
                var sample = lbl.formatter(Date.now());
                if (sample) maxW = Math.max(maxW, approxTextWidth(sample, fs));
            } catch (e) { /* 忽略自定义格式化器异常 */ }
        }
        var rad = rot * Math.PI / 180;
        return Math.ceil(maxW * Math.sin(rad) + fs * Math.cos(rad) + 4);
    }

    function adaptAxis(axis, isCategory) {
        axis = axis || {};
        var title = axis.title || {};
        var res = {
            type: isCategory ? 'category' : (axis.type === 'datetime' ? 'time' : 'value'),
            name: title.enabled === false ? '' : stripHtml(title.text),
            nameLocation: 'middle',
            nameGap: 34,
            nameTextStyle: { fontSize: 11 },
            min: axis.min !== undefined ? axis.min : null,
            // Highcharts 中显式 max:null 表示「不固定上限、按数据自适应并留出刻度余量」，
            // 而 ECharts 数值轴在 min:0、scale:false 下还会停在 100 顶格，需按 Highcharts 规则补足上界
            max: axis.max === null ? highchartsAutoMax()
                : (axis.max !== undefined ? axis.max : null),
            scale: axis.scale,
            precision: axis.allowDecimals === false ? 0 : undefined,
            // Highcharts 的坐标轴始终固定在绘图区边缘；ECharts 默认 onZero=true 会在
            // 另一数值轴含 0（如泵功图位移出现负值）时把 y 轴挪到 x=0 处，导致轴刻度缩进图内
            axisLine: { show: axis.lineWidth !== 0, onZero: false, lineStyle: { width: axis.lineWidth || 1 } },
            axisTick: {
                show: axis.tickWidth !== 0, length: axis.tickLength || 5,
                inside: axis.tickPosition === 'inside',
                lineStyle: { width: axis.tickWidth || 1 }
            },
            splitLine: { show: axis.gridLineWidth !== 0, lineStyle: { color: '#e8e8e8', type: 'dashed' } },
            axisLabel: adaptAxisLabel(axis, isCategory)
        };
        res.position = axis.opposite ? 'right' : 'left';
        if (axis.labels && axis.labels.style && axis.labels.style.color) {
            res.axisLabel.color = axis.labels.style.color;
        }
        if (title.style && title.style.color) {
            res.nameTextStyle = { fontSize: 11, color: title.style.color, lineHeight: 15 };
        } else {
            res.nameTextStyle.lineHeight = 15;
        }
        if (isCategory) res.data = axis.categories || [];
        if (res.type === 'value' && axis.tickInterval !== undefined && axis.tickInterval !== null) {
            res.interval = Number(axis.tickInterval);
        }
        if (res.type === 'value' && axis.startOnTick === false) {
            // Highcharts 的 startOnTick:false/endOnTick:false 表示轴范围贴合数据、不强制对齐整刻度；
            // ECharts 默认 scale:false 会强制包含 0 并向外 nice 出整格空白（如泵功图位移 -1 ~ 0 空档），
            // 使固定左边缘的 y 轴与曲线起点隔开一格。这里按数据范围贴合并留 2% 余量。
            res.scale = true;
            if (axis.min === undefined) {
                res.min = function (ext) {
                    var pad = (ext.max - ext.min) * 0.02;
                    return ext.min - pad;
                };
            }
            if (axis.endOnTick === false && axis.max === undefined) {
                res.max = function (ext) {
                    var pad = (ext.max - ext.min) * 0.02;
                    return ext.max + pad;
                };
            }
            res.boundaryGap = ['0%', '0%'];
        }
        return res;
    }

    function collectPlotLines(axes, axisKey) {
        var out = [];
        for (var a = 0; a < axes.length; a++) {
            var lines = axes[a].plotLines || [];
            for (var i = 0; i < lines.length; i++) {
                var pl = lines[i] || {};
                // 忽略未设置/非法的标线值（如 upperLoadLine 为空时传入 undefined），
                // 否则 ECharts markLine 在计算坐标时会抛 "reading 'coord'" 异常导致整图不渲染
                var plVal = pl.value;
                if (plVal === undefined || plVal === null || plVal === '') continue;
                if (typeof plVal === 'number' && !isFinite(plVal)) continue;
                var item = {};
                item[axisKey] = plVal;
                item.lineStyle = {
                    color: pl.color || '#808080',
                    width: pl.width || 1,
                    type: DASH_STYLE_MAP[pl.dashStyle] || 'solid'
                };
                // 透传 plotLines.label（如泵功图上下理论载荷线数值），并用 IIFE 捕获当次文本
                if (pl.label && pl.label.text !== undefined && pl.label.text !== null && pl.label.text !== '') {
                    (function (text, plLabel, lineColor) {
                        item.label = {
                            show: true,
                            formatter: function () { return String(text); },
                            position: plLabel.align === 'right' ? 'insideEndTop' : 'insideStartTop',
                            color: lineColor || '#808080',
                            fontSize: 11,
                            distance: 4
                        };
                    })(pl.label.text, pl.label, pl.color);
                }
                out.push(item);
            }
        }
        return out;
    }

    function adaptTooltip(cfg, pointFormat, headerFormat, categoryMode) {
        var t = cfg.tooltip || {};
        if (t.enabled === false) return { show: false };
        var res = {
            trigger: 'axis',
            axisPointer: { type: 'cross', snap: true, lineStyle: { type: 'dashed', color: '#999999' } },
            backgroundColor: 'rgba(255,255,255,0.96)',
            borderColor: '#d0d7de',
            textStyle: { color: t.style && t.style.color ? t.style.color : '#333333', fontSize: 12 }
        };
        if (t.formatter) {
            var fn = t.formatter;
            res.formatter = function (params) {
                var p = Array.isArray(params) ? params[0] : params;
                if (!p) return '';
                var val = p.value;
                var y = Array.isArray(val) ? val[1] : val;
                var x = Array.isArray(val) ? val[0]
                    : (p.axisValue !== undefined ? p.axisValue : p.name);
                var safeX = isValidTooltipValue(x) ? x : (p.axisValueLabel !== undefined ? p.axisValueLabel : (p.name || ''));
                var safeY = isValidTooltipValue(y) ? y : '--';
                try {
                    return fn.call({
                        x: safeX, y: safeY,
                        series: { name: p.seriesName },
                        // 兼容原 Highcharts formatter 中的 this.point.category（如扭矩图曲柄转角）
                        point: { x: safeX, y: safeY, name: p.name, category: safeX },
                        color: p.color
                    });
                } catch (e) { return String(safeY); }
            };
        } else if (pointFormat && pointFormat !== '{point.x}, {point.y}' && pointFormat !== '{point.x},{point.y}') {
            // 功图类散点配置 marker.radius:0（点不可见），item 触发永远命不中；
            // 改用 axis + snap 按最近点显示，并复刻 Highcharts shared:false（多系列取离鼠标最近者）
            var fmtMatch = /\{point\.y:\.(\d+)f\}/.exec(String(pointFormat));
            var fixedDecimals = fmtMatch ? parseInt(fmtMatch[1], 10) : undefined;
            res.formatter = function (params) {
                var list = Array.isArray(params) ? params : [params];
                if (!list.length || !list[0]) return '';
                var p = list[0];
                if (list.length > 1 && TOOLTIP_MOUSE_Y !== null && TOOLTIP_CHART) {
                    var best = null, bestDist = Infinity;
                    for (var i = 0; i < list.length; i++) {
                        var item = list[i];
                        var v = item.value;
                        var yv = Array.isArray(v) ? v[1] : v;
                        try {
                            var py = TOOLTIP_CHART.convertToPixel({ yAxisIndex: item.yAxisIndex || 0 }, yv);
                            var dist = Math.abs(py - TOOLTIP_MOUSE_Y);
                            if (dist < bestDist) { bestDist = dist; best = item; }
                        } catch (e) {}
                    }
                    if (best) p = best;
                }
                var val = p.value;
                var x = Array.isArray(val) ? val[0]
                    : (p.name !== undefined ? p.name : (p.axisValue !== undefined ? p.axisValue : ''));
                var y = Array.isArray(val) ? val[1] : val;
                var xText = isValidTooltipValue(x) ? formatTooltipValue(x) : String(x === null || x === undefined ? '' : x);
                var yText = formatTooltipValue(y, fixedDecimals);
                function applyTokens(str) {
                    return String(str)
                        .replace(/\{point\.y:\.\d+f\}/g, yText)
                        .replace(/\{point\.x\}/g, xText)
                        .replace(/\{point\.y\}/g, yText)
                        .replace(/\{point\.name\}/g, p.name || '')
                        .replace(/\{series\.name\}/g, p.seriesName || '');
                }
                var out = headerFormat ? applyTokens(headerFormat) : '';
                return out + applyTokens(pointFormat);
            };
        } else {
            // t.timeFormat（如 %m-%d / %H:%M）只用于 xAxis 刻度标签，不能被 tooltip 首行复用，
            // 否则提示框会只显示月日或时分而缺少完整日期时间；与 buildBaseOption 保持一致
            res.formatter = axisTooltipFormatter(null, categoryMode);
        }
        return res;
    }

    function mapSeriesType(rawType, chartType) {
        var t = String(rawType || chartType || 'line').toLowerCase();
        if (t === 'spline' || t === 'areaspline' || t === 'area') return 'line';
        if (t === 'column' || t === 'bar') return 'bar';
        if (t === 'scatter') return 'scatter';
        if (t === 'pie') return 'pie';
        return t;
    }

    function adaptSeriesData(data, type, isCategory) {
        var out = [];
        for (var i = 0; i < (data || []).length; i++) {
            var d = data[i];
            if (type === 'pie') {
                if (Array.isArray(d)) out.push({ name: d[0], value: d[1] });
                else if (d && typeof d === 'object') {
                    var item = {
                        name: d.name,
                        value: d.y !== undefined ? d.y : d.value,
                        selected: !!d.selected
                    };
                    if (d.color) item.itemStyle = { color: d.color };
                    out.push(item);
                } else out.push({ name: String(i), value: d });
                continue;
            }
            if (Array.isArray(d)) {
                out.push(d);
            } else if (d && typeof d === 'object') {
                var x = d.x !== undefined ? d.x : i;
                var y = d.y !== undefined ? d.y : d.value;
                var entry = [x, y];
                if (d.color || (d.marker && d.marker.fillColor)) {
                    out.push({ value: entry, itemStyle: { color: d.color || d.marker.fillColor } });
                } else {
                    out.push(entry);
                }
            } else if (isCategory) {
                out.push(d);
            } else {
                out.push([i, d]);
            }
        }
        return out;
    }

    function adaptLabel(dl) {
        if (!dl || dl.enabled === false) return { show: false };
        return {
            show: true,
            color: dl.color || '#333333',
            fontSize: dl.style && dl.style.fontSize ? parseInt(dl.style.fontSize, 10) : 12,
            fontFamily: dl.style && dl.style.fontFamily ? dl.style.fontFamily : undefined,
            // Highcharts 中 dataLabels.align:'center' 仅表示水平居中，柱图标签默认仍在柱顶外部上方，
            // 不能等同于 ECharts 的 position:'inside'（杆柱应力图/泵效组成图数值应显示在柱子上方）
            position: 'top',
            distance: 6
        };
    }

    // 兼容传统图例定位：
    // 仅 floating + top/middle 的图例按原配置放到图内对应位置（如电功图/电流图右上角竖排），
    // 其余仍沿用统一的底部居中图例。
    function adaptLegacyLegend(legend, grid) {
        if (!legend) return { show: false };
        if (legend.enabled === false) return { show: false };
        var res = {
            show: true,
            type: 'scroll',
            itemGap: legend.itemDistance !== undefined ? legend.itemDistance : 10
        };
        var va = legend.verticalAlign;
        if (legend.floating && (va === 'top' || va === 'middle')) {
            res.orient = legend.layout === 'vertical' ? 'vertical' : 'horizontal';
            if (legend.y !== undefined || va === 'top') {
                // 浮动顶部图例（电功图/电流图等）置于绘图区右上内侧、略低于绘图区顶边，
                // 既避开顶部标题/菜单，又避免压到中部峰值曲线
                res.top = grid.top + 10;
            } else {
                res.top = 'middle';
            }
            if (legend.align === 'right') {
                res.right = 8 + (legend.x || 0);
            } else if (legend.align === 'left') {
                res.left = grid.left + 4 + (legend.x || 0);
            } else {
                res.left = 'center';
            }
            return res;
        }
        res.bottom = 2;
        res.left = 'center';
        return res;
    }

    function fromLegacyConfig(cfg, divId) {
        cfg = cfg || {};
        var chart = cfg.chart || {};
        var defaultType = chart.type || 'line';
        var xAxisList = cfg.xAxis ? (Array.isArray(cfg.xAxis) ? cfg.xAxis : [cfg.xAxis]) : [{}];
        var yAxisList = cfg.yAxis ? (Array.isArray(cfg.yAxis) ? cfg.yAxis : [cfg.yAxis]) : [{}];
        var isCategory = !!(xAxisList[0].categories && xAxisList[0].categories.length);
        var plot = cfg.plotOptions || {};
        var titleText = stripHtml(cfg.title && cfg.title.text);
        var subText = stripHtml(cfg.subtitle && cfg.subtitle.text);
        var titleFontSize = (cfg.title && cfg.title.style && parseInt(cfg.title.style.fontSize, 10))
            || global.chartTitleFontSize || 13;
        var legacyTooltip = (plot.scatter && plot.scatter.tooltip)
            || (plot.series && plot.series.tooltip)
            || (plot.line && plot.line.tooltip)
            || (plot.spline && plot.spline.tooltip) || {};
        var pointFormat = legacyTooltip.pointFormat;
        var headerFormat = legacyTooltip.headerFormat;
        // 左侧留白按「轴标题 + 刻度标签 + 轴线」紧凑预留：containLabel:true 会在 left 之外
        // 再叠加刻度标签宽度，故 left 取 40 即可让 Y 轴线落在约 60~70px（原 62 会推到 ~85px）
        var gridCfg = { left: 40, right: 30, top: subText ? 56 : 38, bottom: 56, containLabel: true };
        var legendOpt = adaptLegacyLegend(cfg.legend, gridCfg);
        var opt = {
            animation: false,
            title: {
                text: titleText,
                subtext: subText,
                left: 'center', top: 2,
                textStyle: { fontSize: titleFontSize, fontWeight: 'normal' },
                subtextStyle: { fontSize: 11 }
            },
            grid: gridCfg,
            tooltip: adaptTooltip(cfg, pointFormat, headerFormat,
                isCategory && mapSeriesType(defaultType) === 'bar'),
            legend: legendOpt,
            xAxis: [],
            yAxis: [],
            series: []
        };
        for (var xi = 0; xi < xAxisList.length; xi++) {
            opt.xAxis.push(adaptAxis(xAxisList[xi], isCategory && xi === 0));
        }
        // 轴标题需按轴宽在空格处自动折行，ECharts 轴 name 不支持自动换行，
        // 这里按容器可用宽度预先插入换行符，避免长标题（如光杆功图 X 轴下的载荷/冲程等统计信息）被裁切
        var containerWidth = getContainerWidth(divId);
        if (containerWidth > 0) {
            var nameMaxWidth = containerWidth - gridCfg.left - gridCfg.right;
            if (nameMaxWidth > 60) {
                for (var nxi = 0; nxi < opt.xAxis.length; nxi++) {
                    var xa = opt.xAxis[nxi];
                    if (xa && xa.name) {
                        var nameFs = (xa.nameTextStyle && xa.nameTextStyle.fontSize) || 11;
                        xa.name = wrapTextByWidth(xa.name, nameMaxWidth, nameFs);
                    }
                }
            }
        }
        var leftAxisCount = 0, rightAxisCount = 0;
        var leftMaxOffset = 0, rightMaxOffset = 0;
        for (var yi = 0; yi < yAxisList.length; yi++) {
            var yOpt = adaptAxis(yAxisList[yi], false);
            if (yOpt.position === 'right') {
                if (rightAxisCount > 0) yOpt.offset = rightAxisCount * 60;
                rightMaxOffset = Math.max(rightMaxOffset, yOpt.offset || 0);
                rightAxisCount++;
            } else {
                if (leftAxisCount > 0) yOpt.offset = leftAxisCount * 60;
                leftMaxOffset = Math.max(leftMaxOffset, yOpt.offset || 0);
                leftAxisCount++;
            }
            opt.yAxis.push(yOpt);
        }
        // 空轴兜底：无曲线配置（如采集报表单井曲线接口返回 curveCount:0 / list:[]）时
        // yAxis 为空数组，ECharts 渲染会抛 "Cannot read properties of undefined (reading 'group')"
        if (!opt.xAxis.length) opt.xAxis.push(adaptAxis({}, isCategory));
        if (!opt.yAxis.length) opt.yAxis.push(adaptAxis({}, false));
        // ECharts 原生支持多 Y 轴（yAxis 数组 + offset），但同侧多轴不会自动错开。
        // 更关键的是 containLabel:true 会按「当前刻度标签宽度」动态推挤轴线和轴标题：
        // 无数据时标签为空、标题贴边，有数据时标签变宽、标题被整体右推几十像素，
        // 导致同一套配置在不同报表（有无数据）里左边距看起来不一致。
        // 同侧多轴时改为固定边距 + containLabel:false：适配层一次性预留
        // 「轴标题(nameGap 30) + 刻度标签宽度 + 最小留白 + 该侧最大 offset」，
        // 左右完全对称，轴标题位置只取决于刻度数字位数，不再受有/无数据影响。
        if (leftAxisCount > 1 || rightAxisCount > 1) {
            gridCfg.containLabel = false;
            var sideBase = 80;
            if (leftAxisCount > 0) opt.grid.left = Math.max(opt.grid.left, sideBase + leftMaxOffset);
            if (rightAxisCount > 0) opt.grid.right = Math.max(opt.grid.right, sideBase + rightMaxOffset);
        }
        // 底部留白精确分配：旋转刻度标签 -> x 轴名称 -> 底部图例。
        // ECharts 中轴名称块顶边位于 axisLine + nameGap，行高已固定为 15(nameTextStyle.lineHeight)；
        // containLabel:true 时刻度标签由 ECharts 自行在 grid.bottom 之外叠加，无需重复预留。
        var xa0 = opt.xAxis[0];
        var labelH = estimateXLabelHeight(xa0, xAxisList[0], isCategory);
        var nameH = 0;
        if (xa0 && xa0.name) {
            var nameLh = (xa0.nameTextStyle && xa0.nameTextStyle.lineHeight) || 15;
            nameH = String(xa0.name).split('\n').length * nameLh;
            xa0.nameGap = Math.ceil(labelH + 8);
        }
        var legendAtBottom = legendOpt.show && legendOpt.bottom !== undefined;
        var bottomNeed = (gridCfg.containLabel ? 0 : labelH)
            + (nameH ? 8 + nameH : 0)
            + 6 + (legendAtBottom ? 24 : 4);
        gridCfg.bottom = Math.max(12, Math.ceil(bottomNeed));
        if (xAxisList[0].type === 'datetime') opt.xAxis[0].axisLabel.hideOverlap = true;
        var markData = collectPlotLines(yAxisList, 'yAxis').concat(collectPlotLines(xAxisList, 'xAxis'));
        var list = cfg.series || [];
        var hiddenSeriesNames = [];
        for (var si = 0; si < list.length; si++) {
            var s = list[si] || {};
            // 配置中的 series.visible:false：统一通过 legend.selected 初始隐藏，
            // 即使图例本身不显示（show:false）也保留系列，后续可按索引用 legendSelect/legendUnSelect
            // 动态显示/隐藏
            if (s.visible === false) {
                hiddenSeriesNames.push(s.name || '');
            }
            var rawType = String(s.type || defaultType || 'line').toLowerCase();
            var type = mapSeriesType(rawType);
            // legacy 的 column 会映射为 ECharts 的 bar，这里需回退读取 plotOptions.column
            var po = plot[type] || plot[rawType] || plot.spline || plot.line || {};
            var ser = {
                name: s.name || '',
                type: type,
                data: adaptSeriesData(s.data, type, isCategory),
                animation: false
            };
            if (type === 'line') {
                ser.smooth = s.type === 'spline' || s.type === 'areaspline'
                    || (s.type === undefined && (defaultType === 'spline' || defaultType === 'areaspline'));
                ser.showSymbol = false;
            }
            if (type === 'pie') {
                ser.radius = ['0%', '72%'];
                ser.center = ['50%', '55%'];
                ser.label = { show: true, formatter: '{b}: {c}' };
                ser.selectedMode = 'single';
                if (s.dataLabels) ser.label = adaptLabel(s.dataLabels);
            }
            var lineWidth = s.lineWidth !== undefined ? s.lineWidth
                : (po.lineWidth !== undefined ? po.lineWidth : 2);
            var dash = DASH_STYLE_MAP[s.dashStyle || po.dashStyle];
            if (type === 'line' || type === 'bar' || type === 'scatter') {
                if (type === 'scatter') {
                    ser.type = 'line';
                    ser.smooth = false;
                    var radius = s.marker && s.marker.radius !== undefined ? s.marker.radius
                        : (po.marker && po.marker.radius !== undefined ? po.marker.radius : 3);
                    ser.symbolSize = radius > 0 ? radius * 2 : 0;
                    ser.showSymbol = radius > 0 && !(s.marker && s.marker.enabled === false);
                }
                ser.lineStyle = { width: lineWidth, type: dash || 'solid', color: s.color };
                if (s.color) ser.itemStyle = { color: s.color };
            }
            if (s.marker && s.marker.enabled === false) ser.showSymbol = false;
            else if (po.marker && po.marker.enabled === false && s.marker === undefined) ser.showSymbol = false;
            if (s.marker && s.marker.radius !== undefined && type !== 'scatter') {
                ser.symbolSize = s.marker.radius * 2;
            }
            if (po.stacking === 'normal') ser.stack = 'total';
            if (type === 'bar' && po.maxPointWidth) ser.barMaxWidth = po.maxPointWidth;
            if (s.dataLabels && type !== 'pie') ser.label = adaptLabel(s.dataLabels);
            if (s.yAxis !== undefined) ser.yAxisIndex = s.yAxis;
            if (si === 0 && markData.length) {
                ser.markLine = { silent: true, symbol: 'none', data: markData };
            }
            if (type === 'line' && ser.showSymbol !== true && (s.data || []).length > 500) {
                ser.sampling = 'lttb';
            }
            opt.series.push(ser);
        }
        if (hiddenSeriesNames.length) {
            var legendSelected = legendOpt.selected || {};
            for (var hn = 0; hn < hiddenSeriesNames.length; hn++) {
                legendSelected[hiddenSeriesNames[hn]] = false;
            }
            legendOpt.selected = legendSelected;
        }
        // 注：legacy 的 chart.zoomType 不再转换为 ECharts dataZoom.inside。
        // 原配置仅用于拖拽缩放，转换后的 inside dataZoom（禁用滚轮）功能有限，
        // 且 ECharts 6 在反复渲染/销毁该组件时存在内部状态异常（__ec_inner_*），故移除。
        if (cfg.colors && cfg.colors.length) opt.color = cfg.colors;
        return opt;
    }

    function renderFromConfig(cfg, divId, meta, callback) {
        cfg = cfg || {};
        meta = meta || {};
        var option = fromLegacyConfig(cfg, divId);
        var title = stripHtml(cfg.title && cfg.title.text);
        var filename = '';
        try { filename = (cfg.exporting && cfg.exporting.filename) || ''; } catch (e) {}
        filename = filename || meta.filename || title || divId;
        var renderCfg = { filename: filename, title: title };
        if (meta.customButtons) renderCfg.customButtons = meta.customButtons;
        var wrapper = render(divId, option, renderCfg);
        if (typeof callback === 'function' && wrapper) {
            try { callback(wrapper); } catch (e) {}
        }
        return wrapper;
    }

    // ===== 两层可下钻柱状图（drilldown + breadcrumbs + point.select） =====
    // 统计数据由业务层一次拉取后传入，层级切换/返回/选中均在本地 setOption/dispatchAction 完成，
    // 不重新请求统计接口；筛选字段与概览表格刷新由 onDrilldown/onDrillup/onSelect 回调交回业务层。
    function renderDrilldownBar(cfg) {
        cfg = cfg || {};
        var divId = cfg.divId;
        var dom = document.getElementById(divId);
        if (!dom) return undefined;
        var raw = cfg.rawSeriesData || [];
        var drillList = cfg.drilldownSeriesData || [];
        var drillMap = {};
        for (var di = 0; di < drillList.length; di++) {
            var ds = drillList[di];
            if (ds && ds.id !== undefined) drillMap[ds.id] = ds;
        }
        var state = { level: 0, parentId: null, selectedIndex: -1 };
        var title = cfg.title || '';
        var subtitle = cfg.subtitle || '';
        var yAxisTitle = cfg.yAxisTitle || '';
        var titleFontSize = cfg.chartTitleFontSize || global.chartTitleFontSize || 13;

        function currentSeries() {
            return state.level === 0 ? raw : ((drillMap[state.parentId] && drillMap[state.parentId].data) || []);
        }
        function currentTitle() {
            return state.level === 0 ? title : ((drillMap[state.parentId] && drillMap[state.parentId].name) || title);
        }
        // 按 1/2/5 整刻度序列出上界，保证最高柱上方至少留一个刻度间隔（避免柱顶与数据标签贴到图表顶部）
        function niceTickStep(range) {
            if (!(range > 0)) return 1;
            var exp = Math.floor(Math.log(range) / Math.LN10);
            var pow = Math.pow(10, exp);
            var frac = range / pow;
            var nice;
            if (frac <= 1) nice = 1;
            else if (frac <= 2) nice = 2;
            else if (frac <= 5) nice = 5;
            else nice = 10;
            return Math.max(1, nice * pow);
        }
        function calcBarYBound(list) {
            var maxVal = 0;
            for (var i = 0; i < list.length; i++) {
                var d = list[i] || {};
                var v = parseFloat(d.y !== undefined ? d.y : d.value);
                if (isFinite(v) && v > maxVal) maxVal = v;
            }
            if (maxVal <= 0) return null;
            var step = niceTickStep(maxVal / 5);
            var max = (Math.floor(maxVal / step) + 1) * step;
            if (max <= maxVal) max += step;
            return { max: max, step: step };
        }
        function buildYAxisOption(list) {
            var opt = {
                type: 'value', name: yAxisTitle,
                nameLocation: 'middle', nameGap: 34, nameRotate: 90,
                nameTextStyle: { fontSize: 11 },
                minInterval: 1,
                axisLine: { show: true, lineStyle: { width: 1 } },
                axisTick: { show: true, length: 5, lineStyle: { width: 1 } },
                splitLine: { lineStyle: { type: 'dashed', color: '#e8e8e8' } }
            };
            var bound = calcBarYBound(list);
            if (bound) {
                opt.max = bound.max;
                opt.interval = bound.step;
            }
            return opt;
        }
        function buildOption() {
            var list = currentSeries();
            var names = [];
            var data = [];
            for (var i = 0; i < list.length; i++) {
                var d = list[i] || {};
                names.push(d.name || '');
                data.push({
                    name: d.name || '',
                    value: d.y !== undefined ? d.y : d.value,
                    code: d.code,
                    alarmType: d.alarmType,
                    alarmLevel: d.alarmLevel,
                    drilldown: d.drilldown,
                    itemStyle: { color: DEFAULT_COLORS[i % DEFAULT_COLORS.length] }
                });
            }
            return {
                animation: false,
                title: {
                    text: currentTitle(),
                    subtext: subtitle,
                    left: 'center', top: 2,
                    textStyle: { fontSize: titleFontSize, fontWeight: 'normal' },
                    subtextStyle: { fontSize: 11 }
                },
                grid: {
                    left: 40, right: 30, top: subtitle ? 54 : 40, bottom: 42, containLabel: true
                },
                tooltip: {
                    trigger: 'item',
                    backgroundColor: 'rgba(255,255,255,0.96)',
                    borderColor: '#d0d7de',
                    textStyle: { color: '#333333', fontSize: 12 },
                    formatter: function (p) {
                        var c = p.color;
                        if (c && typeof c === 'object' && c.colorStops) c = c.colorStops[0].color;
                        var nameHtml = '<b><span style="color:' + (c || '#333333') + '">' + (p.name || '') + '</span></b>';
                        // 根级（报警级别 / 报警类型统计）：名称换行 + 设备数（国际化词条由业务通过 yAxisTitle 传入）
                        // 下钻层保持原有「系列名 换行 名称: 数值」格式
                        if (state.level === 0) {
                            var label = yAxisTitle || getText('deviceCount', '设备数');
                            var sep = getLocale() === 'ZH' ? '：' : ': ';
                            return nameHtml + '<br/>' + label + sep + p.value;
                        }
                        return '<b><span style="font-size:11px">' + (p.seriesName || '') + '</span></b><br/>'
                            + nameHtml + ': ' + p.value;
                    }
                },
                xAxis: {
                    type: 'category', data: names,
                    axisLine: { lineWidth: 1 },
                    axisTick: { lineWidth: 1, length: 5 },
                    axisLabel: { interval: 0, hideOverlap: true }
                },
                yAxis: buildYAxisOption(list),
                series: [{
                    name: currentTitle(),
                    type: 'bar',
                    barMaxWidth: 70,
                    selectedMode: 'single',
                    data: data,
                    label: { show: true, position: 'top', formatter: '{c}', color: '#333333' },
                    emphasis: { focus: 'self', blurScope: 'series' },
                    blur: { itemStyle: { opacity: 0.4 } },
                    select: {
                        itemStyle: {
                            color: {
                                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                                colorStops: [
                                    { offset: 0, color: '#f59e0b' },
                                    { offset: 1, color: '#b45309' }
                                ]
                            },
                            borderColor: '#ffffff', borderWidth: 2,
                            shadowBlur: 8, shadowColor: 'rgba(0,0,0,0.3)', shadowOffsetY: 4
                        }
                    }
                }]
            };
        }

        var renderCfg = { filename: cfg.filename || title || divId, title: title };
        if (cfg.customButtons) renderCfg.customButtons = cfg.customButtons;
        var wrapper = render(divId, buildOption(), renderCfg);
        if (!wrapper) return undefined;
        var rec = validRecord(divId);
        var inst = rec && rec.inst;
        if (!inst) return wrapper;

        // 面包屑：右上角避开统一菜单按钮（right:40px），全屏时随容器一起显示
        var bc = document.createElement('div');
        bc.className = 'apchart-breadcrumb';
        bc.style.cssText = 'position:absolute;top:6px;right:40px;z-index:19;font-size:12px;line-height:20px;color:#555;';
        dom.appendChild(bc);
        rec.breadcrumb = bc;
        function renderBreadcrumb() {
            bc.innerHTML = '';
            if (state.level === 0) return;
            var loc = getLocale();
            // 根级显示当前统计类型（如「报警级别」「报警类型」），而非笼统的「全部」
            var rootText = title || getText('all', loc === 'EN' ? 'All' : (loc === 'RU' ? 'Все' : '全部'));
            var back = document.createElement('a');
            back.href = 'javascript:void(0);';
            back.textContent = rootText;
            back.style.cssText = 'color:#5070dd;text-decoration:none;cursor:pointer;';
            back.onclick = function (ev) {
                ev.stopPropagation();
                if (state.level === 0) return;
                state.level = 0; state.parentId = null; state.selectedIndex = -1;
                inst.setOption(buildOption(), true);
                renderBreadcrumb();
                if (typeof cfg.onDrillup === 'function') cfg.onDrillup();
            };
            var sep = document.createElement('span');
            sep.textContent = ' \u203A ';
            var cur = document.createElement('span');
            cur.textContent = currentTitle();
            bc.appendChild(back);
            bc.appendChild(sep);
            bc.appendChild(cur);
        }
        renderBreadcrumb();

        inst.on('click', function (params) {
            if (params.componentType !== 'series') return;
            var d = params.data || {};
            var point = {
                name: d.name, y: d.value, code: d.code,
                alarmType: d.alarmType, alarmLevel: d.alarmLevel,
                drilldown: d.drilldown, dataIndex: params.dataIndex
            };
            if (state.level === 0) {
                if (!d.drilldown || !drillMap[d.drilldown]) return;
                state.level = 1;
                state.parentId = d.drilldown;
                state.selectedIndex = -1;
                inst.setOption(buildOption(), true);
                renderBreadcrumb();
                if (typeof cfg.onDrilldown === 'function') cfg.onDrilldown(point);
            } else {
                var idx = params.dataIndex;
                var selected;
                if (state.selectedIndex === idx) {
                    inst.dispatchAction({ type: 'unselect', seriesIndex: 0, dataIndex: idx });
                    state.selectedIndex = -1;
                    selected = false;
                } else {
                    if (state.selectedIndex >= 0) {
                        inst.dispatchAction({ type: 'unselect', seriesIndex: 0, dataIndex: state.selectedIndex });
                    }
                    inst.dispatchAction({ type: 'select', seriesIndex: 0, dataIndex: idx });
                    state.selectedIndex = idx;
                    selected = true;
                }
                if (typeof cfg.onSelect === 'function') cfg.onSelect(point, selected);
            }
        });
        return wrapper;
    }

    global.APChart = {
        DEFAULT_COLORS: DEFAULT_COLORS,
        locale: getLocale,
        text: getText,
        dateFormat: dateFormat,
        numberFormat: numberFormat,
        rgba: rgba,
        gradient: gradient,
        toEchartsColor: toEchartsColor,
        stripHtml: stripHtml,
        render: render,
        renderFromConfig: renderFromConfig,
        renderDrilldownBar: renderDrilldownBar,
        get: get,
        resize: resize,
        resizeAll: resizeAll,
        resizeContainer: resizeContainer,
        dispose: dispose,
        appendPoint: appendPoint,
        setSeriesVisible: setSeriesVisible,
        setYAxisRange: setYAxisRange,
        buildBaseOption: buildBaseOption,
        buildPieOption: buildPieOption
    };
})(window);
