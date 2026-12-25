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
    function axisTooltipFormatter(timeFormat) {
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
                    var timeText = (x === null || x === undefined || x === '')
                        ? (p.axisValueLabel !== undefined ? p.axisValueLabel : (p.name || ''))
                        : dateFormat(timeFormat || '%Y-%m-%d %H:%M:%S', x);
                    res += timeText + '<br/>';
                }
                var dot = '<span style="display:inline-block;margin-right:5px;border-radius:10px;'
                    + 'width:10px;height:10px;background-color:' + (p.color || '#5070dd') + ';"></span>';
                res += dot + (p.seriesName || '') + '：' + formatTooltipValue(y) + '<br/>';
            }
            return res;
        };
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

    function toggleFullscreen(dom) {
        if (!dom) return;
        if (document.fullscreenElement) {
            if (document.exitFullscreen) document.exitFullscreen();
        } else if (dom.requestFullscreen) {
            dom.requestFullscreen();
        } else if (dom.webkitRequestFullscreen) {
            dom.webkitRequestFullscreen();
        }
    }

    function createToolbar(divId, inst, cfg) {
        var dom = document.getElementById(divId);
        if (!dom) return null;
        var bar = document.createElement('div');
        bar.className = 'apchart-toolbar';
        bar.style.cssText = 'position:absolute;top:4px;right:6px;z-index:20;display:flex;gap:2px;align-items:center;';
        bar.setAttribute('data-apchart-toolbar', divId);

        var dateLabel = getText('all', 'All');
        var hourLabel = getText('hour', 'h');
        var buttons = [];
        if (cfg.rangeButtons) {
            buttons = [
                { text: '1' + hourLabel, hours: 1 },
                { text: '6' + hourLabel, hours: 6 },
                { text: '12' + hourLabel, hours: 12 },
                { text: '24' + hourLabel, hours: 24 },
                { text: dateLabel, hours: 0 }
            ];
        }
        var labels = {
            fullscreen: getText('viewFullscreen', 'Fullscreen'),
            print: getText('printChart', 'Print'),
            png: 'PNG', jpeg: 'JPEG', svg: 'SVG', csv: 'CSV', xls: 'XLS'
        };
        buttons.push({ text: labels.fullscreen, action: 'fullscreen', title: labels.fullscreen });
        buttons.push({ text: labels.print, action: 'print', title: labels.print });
        buttons.push({ text: labels.png, action: 'png', title: labels.png });
        buttons.push({ text: labels.jpeg, action: 'jpeg', title: labels.jpeg });
        buttons.push({ text: labels.svg, action: 'svg', title: labels.svg });
        buttons.push({ text: labels.csv, action: 'csv', title: labels.csv });
        buttons.push({ text: labels.xls, action: 'xls', title: labels.xls });
        if (cfg.customButtons) {
            for (var c = 0; c < cfg.customButtons.length; c++) {
                buttons.push(cfg.customButtons[c]);
            }
        }

        if (dom.style.position !== 'relative' && dom.style.position !== 'absolute') {
            dom.style.position = 'relative';
        }

        var rangeEls = [];
        for (var i = 0; i < buttons.length; i++) {
            (function (btn) {
                var el = document.createElement('button');
                el.type = 'button';
                el.textContent = btn.text;
                el.title = btn.title || btn.text;
                el.style.cssText = 'border:1px solid #d0d7de;background:#fafbfc;color:#333;'
                    + 'font-size:11px;line-height:16px;padding:1px 5px;cursor:pointer;border-radius:2px;';
                el.onclick = function (ev) {
                    ev.stopPropagation();
                    if (btn.hours !== undefined) {
                        applyRange(inst, btn.hours);
                        for (var r = 0; r < rangeEls.length; r++) {
                            rangeEls[r].style.background = rangeEls[r] === el ? '#5070dd' : '#fafbfc';
                            rangeEls[r].style.color = rangeEls[r] === el ? '#fff' : '#333';
                        }
                    } else if (btn.action === 'fullscreen') {
                        toggleFullscreen(dom);
                    } else if (btn.action === 'print') {
                        var img = document.createElement('img');
                        img.src = inst.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#ffffff' });
                        var win = window.open('', '_blank');
                        if (win) {
                            win.document.write('<html><head><title>' + safeFilename(cfg.filename) + '</title></head><body style="margin:0;text-align:center;"><img src="' + img.src + '"/></body></html>');
                            win.document.close();
                            win.focus();
                            setTimeout(function () { win.print(); }, 300);
                        }
                    } else if (btn.action === 'png' || btn.action === 'jpeg') {
                        exportImage(inst, btn.action, cfg.filename);
                    } else if (btn.action === 'svg') {
                        exportSvg(inst, cfg.filename);
                    } else if (btn.action === 'csv' || btn.action === 'xls') {
                        exportData(inst, cfg.filename, btn.action === 'xls');
                    } else if (typeof btn.onclick === 'function') {
                        btn.onclick(inst, divId);
                    }
                };
                bar.appendChild(el);
                if (btn.hours !== undefined) rangeEls.push(el);
                if (btn.hours === 1 && rangeEls.length === 1) {
                    el.style.background = '#5070dd';
                    el.style.color = '#fff';
                }
            })(buttons[i]);
        }
        dom.appendChild(bar);
        return bar;
    }

    function applyRange(inst, hours) {
        var opt = inst.getOption();
        var series = opt && opt.series && opt.series[0];
        var data = series && series.data;
        if (!data || data.length === 0) return;
        var end = data[data.length - 1][0];
        var start = hours > 0 ? end - hours * 3600 * 1000 : data[0][0];
        inst.dispatchAction({ type: 'dataZoom', dataZoomIndex: 0, startValue: start, endValue: end });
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

    function normalizeSeries(seriesList) {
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
                showSymbol: normalized.length <= 500,
                symbolSize: 5,
                lineStyle: {
                    width: s.lineWidth || 1,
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

    function buildBaseOption(cfg) {
        var title = cfg.title || '';
        var opt = {
            animation: false,
            color: (cfg.colors && cfg.colors.length) ? cfg.colors : undefined,
            title: {
                text: title,
                subtext: cfg.subtitle || '',
                left: 'center',
                top: 2,
                textStyle: { fontSize: cfg.chartTitleFontSize || 13, fontWeight: 'normal' },
                subtextStyle: { fontSize: 11 }
            },
            grid: {
                left: 56, right: 24, top: cfg.subtitle ? 54 : 40, bottom: 56, containLabel: true
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'cross', lineStyle: { type: 'dashed' } },
                backgroundColor: 'rgba(255,255,255,0.96)',
                borderColor: '#d0d7de',
                textStyle: { color: '#333333', fontSize: 12 },
                formatter: axisTooltipFormatter(cfg.timeFormat)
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
                min: cfg.minValue === undefined ? null : cfg.minValue,
                max: cfg.maxValue === undefined ? null : cfg.maxValue,
                position: cfg.yAxisOpposite ? 'right' : 'left',
                axisLine: { lineWidth: 1 },
                axisTick: { lineWidth: 1, length: 5 },
                splitLine: { lineStyle: { type: 'dashed', color: '#e8e8e8' } }
            },
            series: normalizeSeries(cfg.series)
        };
        if (cfg.navigator) {
            opt.dataZoom = [
                { type: 'inside', xAxisIndex: 0, filterMode: 'none', zoomOnMouseWheel: false, moveOnMouseWheel: false },
                { type: 'slider', xAxisIndex: 0, height: 22, bottom: cfg.legend ? 26 : 6,
                  filterMode: 'none', start: 0, end: 100,
                  fillerColor: 'rgba(167,183,204,0.2)',
                  borderColor: '#d2dbee80',
                  handleStyle: { color: '#5070dd' },
                  dataBackground: {
                      lineStyle: { color: '#8ea9db' },
                      areaStyle: { color: 'rgba(80,112,221,0.12)' }
                  },
                  selectedDataBackground: {
                      lineStyle: { color: '#5070dd' },
                      areaStyle: { color: 'rgba(80,112,221,0.22)' }
                  }
                }
            ];
            opt.grid.bottom = cfg.legend ? 62 : 42;
        }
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
        return {
            animation: false,
            color: (cfg.colors && cfg.colors.length) ? cfg.colors : undefined,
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
                radius: ['20%', '66%'],
                center: ['50%', '48%'],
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
                            y: item && item.value !== undefined ? item.value : (item ? item.y : undefined),
                            color: item && item.itemStyle ? item.itemStyle.color : undefined,
                            selected: !!(item && item.selected),
                            options: item,
                            update: function (props) {
                                var cur = inst.getOption();
                                var cs = cur && cur.series && cur.series[index];
                                var data = (cs && cs.data || []).slice();
                                if (!data[idx]) return;
                                var entry = Array.isArray(data[idx])
                                    ? { value: data[idx] }
                                    : Object.assign({}, data[idx]);
                                if (props && props.color !== undefined) {
                                    entry.itemStyle = Object.assign({}, entry.itemStyle, {
                                        color: toEchartsColor(props.color)
                                    });
                                }
                                var patch = {};
                                patch.series = [];
                                patch.series[index] = { data: data };
                                patch.series[index].data[idx] = entry;
                                inst.setOption(patch);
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
            var arr = s && s.data ? s.data.slice() : [];
            if (shift && arr.length > 100) arr.shift();
            arr.push(point);
            var patch = {};
            patch.series = [];
            patch.series[index] = { data: arr };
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
            var patch = {};
            patch.series = [];
            patch.series[index] = { data: list };
            inst.setOption(patch);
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
                    if (!id || !REGISTRY[id]) continue;
                    if (RESIZE_TIMERS[id]) clearTimeout(RESIZE_TIMERS[id]);
                    RESIZE_TIMERS[id] = setTimeout(function (key) {
                        return function () {
                            var rec = REGISTRY[key];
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
            if (REGISTRY[divId] && REGISTRY[divId].inst) REGISTRY[divId].inst.resize();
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
        if (rec.inst) {
            try { rec.inst.dispose(); } catch (e) {}
        }
        delete REGISTRY[divId];
    }

    function get(divId) {
        var rec = REGISTRY[divId];
        return rec ? rec.wrapper : undefined;
    }

    function render(divId, option, cfg) {
        cfg = cfg || {};
        var dom = document.getElementById(divId);
        if (!dom) return undefined;
        dispose(divId);
        var inst = global.echarts.init(dom, null, { locale: getLocale(), renderer: 'canvas' });
        inst.setOption(option, true);
        var wrapper = createWrapper(divId, inst, cfg);
        var bar = createToolbar(divId, inst, cfg);
        REGISTRY[divId] = { inst: inst, wrapper: wrapper, dom: dom, bar: bar, cfg: cfg };
        bindResize(divId, inst);
        return wrapper;
    }

    function resize(divId) {
        var rec = REGISTRY[divId];
        if (rec && rec.inst) rec.inst.resize();
    }

    function resizeAll() {
        for (var id in REGISTRY) {
            if (Object.prototype.hasOwnProperty.call(REGISTRY, id)) resize(id);
        }
    }

    function appendPoint(divId, seriesIndex, point, maxPoints) {
        var rec = REGISTRY[divId];
        if (!rec || !rec.inst) return;
        var opt = rec.inst.getOption();
        var list = opt.series || [];
        if (!list[seriesIndex]) return;
        var arr = (list[seriesIndex].data || []).slice();
        var limit = maxPoints || 101;
        if (arr.length >= limit) arr = arr.slice(arr.length - limit + 1);
        arr.push(point);
        var patch = {};
        patch.series = [];
        patch.series[seriesIndex] = { data: arr };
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

    function adaptAxis(axis, isCategory) {
        axis = axis || {};
        var title = axis.title || {};
        var res = {
            type: isCategory ? 'category' : (axis.type === 'datetime' ? 'time' : 'value'),
            name: title.enabled === false ? '' : stripHtml(title.text),
            nameLocation: 'middle',
            nameGap: 30,
            nameTextStyle: { fontSize: 11 },
            min: axis.min !== undefined ? axis.min : null,
            max: axis.max !== undefined ? axis.max : null,
            precision: axis.allowDecimals === false ? 0 : undefined,
            axisLine: { show: axis.lineWidth !== 0, lineStyle: { width: axis.lineWidth || 1 } },
            axisTick: {
                show: axis.tickWidth !== 0, length: axis.tickLength || 5,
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
            res.nameTextStyle = { fontSize: 11, color: title.style.color };
        }
        if (isCategory) res.data = axis.categories || [];
        if (res.type === 'value' && axis.startOnTick === false) res.boundaryGap = ['0%', '0%'];
        return res;
    }

    function collectPlotLines(axes, axisKey) {
        var out = [];
        for (var a = 0; a < axes.length; a++) {
            var lines = axes[a].plotLines || [];
            for (var i = 0; i < lines.length; i++) {
                var pl = lines[i];
                var item = {};
                item[axisKey] = pl.value;
                if (pl.color || pl.width) {
                    item.lineStyle = { color: pl.color || '#808080', width: pl.width || 1, type: 'solid' };
                }
                out.push(item);
            }
        }
        return out;
    }

    function adaptTooltip(cfg, pointFormat) {
        var t = cfg.tooltip || {};
        if (t.enabled === false) return { show: false };
        var res = {
            trigger: 'axis',
            axisPointer: { type: 'cross', lineStyle: { type: 'dashed', color: '#999999' } },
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
                var safeY = isValidTooltipValue(y) ? y : '--';
                try {
                    return fn.call({
                        x: x, y: safeY,
                        series: { name: p.seriesName },
                        point: { x: x, y: safeY, name: p.name },
                        color: p.color
                    });
                } catch (e) { return String(safeY); }
            };
        } else if (pointFormat && pointFormat !== '{point.x}, {point.y}') {
            res.trigger = 'item';
            var fmtMatch = /\{point\.y:\.(\d+)f\}/.exec(String(pointFormat));
            var fixedDecimals = fmtMatch ? parseInt(fmtMatch[1], 10) : undefined;
            res.formatter = function (p) {
                var val = p.value;
                var x = Array.isArray(val) ? val[0] : (p.name !== undefined ? p.name : '');
                var y = Array.isArray(val) ? val[1] : val;
                var yText = formatTooltipValue(y, fixedDecimals);
                return String(pointFormat)
                    .replace(/\{point\.y:\.\d+f\}/g, yText)
                    .replace(/\{point\.x\}/g, x)
                    .replace(/\{point\.y\}/g, yText)
                    .replace(/\{point\.name\}/g, p.name || '')
                    .replace(/\{series\.name\}/g, p.seriesName || '');
            };
        } else {
            res.formatter = axisTooltipFormatter();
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
            position: dl.align === 'center' ? 'inside' : 'top',
            distance: 4
        };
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
        var pointFormat = (plot.scatter && plot.scatter.tooltip && plot.scatter.tooltip.pointFormat)
            || (plot.series && plot.series.tooltip && plot.series.tooltip.pointFormat);
        var opt = {
            animation: false,
            color: (cfg.colors && cfg.colors.length) ? cfg.colors : undefined,
            title: {
                text: titleText,
                subtext: subText,
                left: 'center', top: 2,
                textStyle: { fontSize: titleFontSize, fontWeight: 'normal' },
                subtextStyle: { fontSize: 11 }
            },
            grid: { left: 62, right: 30, top: subText ? 56 : 38, bottom: 56, containLabel: true },
            tooltip: adaptTooltip(cfg, pointFormat),
            legend: {
                show: cfg.legend ? cfg.legend.enabled !== false : false,
                type: 'scroll', bottom: 2, left: 'center', itemGap: 10
            },
            xAxis: [],
            yAxis: [],
            series: []
        };
        for (var xi = 0; xi < xAxisList.length; xi++) {
            opt.xAxis.push(adaptAxis(xAxisList[xi], isCategory && xi === 0));
        }
        var leftAxisCount = 0, rightAxisCount = 0;
        for (var yi = 0; yi < yAxisList.length; yi++) {
            var yOpt = adaptAxis(yAxisList[yi], false);
            if (yOpt.position === 'right') {
                if (rightAxisCount > 0) yOpt.offset = rightAxisCount * 42;
                rightAxisCount++;
            } else {
                if (leftAxisCount > 0) yOpt.offset = leftAxisCount * 42;
                leftAxisCount++;
            }
            opt.yAxis.push(yOpt);
        }
        // 多轴时 ECharts 的 containLabel 不会把外层轴的 offset 计入边距，需显式扩展
        if (leftAxisCount > 1) opt.grid.left += (leftAxisCount - 1) * 56;
        if (rightAxisCount > 1) opt.grid.right += (rightAxisCount - 1) * 56;
        if (xAxisList[0].type === 'datetime') opt.xAxis[0].axisLabel.hideOverlap = true;
        var markData = collectPlotLines(yAxisList, 'yAxis').concat(collectPlotLines(xAxisList, 'xAxis'));
        var list = cfg.series || [];
        for (var si = 0; si < list.length; si++) {
            var s = list[si] || {};
            var type = mapSeriesType(s.type, defaultType);
            var po = plot[type] || plot.spline || plot.line || {};
            var ser = {
                name: s.name || '',
                type: type,
                data: adaptSeriesData(s.data, type, isCategory),
                animation: false
            };
            if (type === 'line') {
                ser.smooth = s.type === 'spline' || s.type === 'areaspline'
                    || (s.type === undefined && (defaultType === 'spline' || defaultType === 'areaspline'));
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
        if (chart.zoomType) {
            opt.dataZoom = [{
                type: 'inside', xAxisIndex: 0, filterMode: 'none',
                zoomOnMouseWheel: false, moveOnMouseWheel: false
            }];
        }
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
        if (meta.rangeButtons) renderCfg.rangeButtons = meta.rangeButtons;
        var wrapper = render(divId, option, renderCfg);
        if (typeof callback === 'function' && wrapper) {
            try { callback(wrapper); } catch (e) {}
        }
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
        get: get,
        resize: resize,
        resizeAll: resizeAll,
        dispose: dispose,
        appendPoint: appendPoint,
        buildBaseOption: buildBaseOption,
        buildPieOption: buildPieOption,
        applyRange: applyRange
    };
})(window);
