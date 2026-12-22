<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
String otherStaticResourceTimestamp = (String)session.getAttribute("otherStaticResourceTimestamp");
if(otherStaticResourceTimestamp == null) otherStaticResourceTimestamp = "";
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title></title>
    <jsp:include page="../../layout/tags-miniui.jsp?timestamp=<%=otherStaticResourceTimestamp%>" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#fff; }
        /* 让 mini-panel 的 body 撑满，表格容器占满剩余空间 */
        .mini-panel-body { padding:0 !important; overflow:hidden; }
        /* Jspreadsheet CE v5：表格自然撑开，由容器提供滚动条 */
        .driver-jsp-content {
            width:100%; height:100%;
            overflow:auto;
            box-sizing:border-box;
        }
        #BatchAddAuxiliaryDeviceTableDiv_Id .jss_worksheet > tbody > tr > td.readonly { color:#000000 !important; }
    </style>
</head>
<body>

<!-- 全局变量接收参数 -->
<script>
    var orgId = '';
    var orgName = '';
    var deviceType = '';
    var dictDeviceType = '';
</script>

<!-- 单 panel + 工具条 -->
<div id="batchAddAuxiliaryDevicePanel" class="mini-panel" style="width:100%;height:100%;"
     showHeader="false" showToolbar="true" showCloseButton="false" showCollapseButton="false"
     bodyStyle="padding:0;overflow:hidden;">

    <div property="toolbar" style="padding:4px 8px;background:#fafafa;border-bottom:1px solid #e8e8e8;">
        <table style="width:100%;border-collapse:collapse;">
            <tr>
                <td style="padding:0;vertical-align:middle;white-space:nowrap;">
                    <span id="batchAddAuxiliaryDeviceWinOgLabel_Id"></span>
                </td>
                <td style="padding:0;vertical-align:middle;text-align:right;white-space:nowrap;">
                    <button id="btnBatchSave" class="mini-button" iconCls="save" onclick="onBatchSave()" plain="true"></button>
                </td>
            </tr>
        </table>
    </div>

    <div id="BatchAddAuxiliaryDeviceTableDiv_Id" class="driver-jsp-content"></div>
</div>

<script>
    var context = '<%=context%>';
    var batchAddAuxiliaryDeviceJspreadsheetHelper = null;
    var batchAddAuxiliaryDeviceLoadSeq = 0;

    // 列宽自适应：对齐 ExtJS fitAuxiliaryJspColumns（行号列宽从 td.jss_row 实测，默认 50px，
    // 按列基准宽等比铺满，每列最小宽按列头文字计算 Math.max(70, px+28)）。
    // 修正点：
    // 1) 可用宽度以最外层容器为基准，扣除 .jtabs-content / 工作表容器 / .jss_content 的 padding
    //    与表格左右 1px 边框（与公共 jspFitColumns 一致），避免表格比 .jss_content 宽 1~2px 产生横向滚动条；
    // 2) 基准列宽建表后只记录一次，不被 setWidth 后的列宽覆盖，避免自适应累积漂移；
    // 3) 最小宽总和超出可用宽度时在保底宽之上一比压缩，空间足够时绝不溢出；
    // 4) 宽度未变化时不调用 setWidth，避免重排反过来触发 ResizeObserver，杜绝闪烁循环。
    function resolveBatchAuxFitUsableWidth(container) {
        if (!container) return 0;
        var usable = container.clientWidth;
        if (usable <= 0) return 0;
        var tabContent = container.querySelector('.jtabs-content');
        if (tabContent) {
            var ts = window.getComputedStyle(tabContent);
            usable = tabContent.clientWidth - (parseFloat(ts.paddingLeft) || 0) - (parseFloat(ts.paddingRight) || 0);
        }
        var selectedEl = container.querySelector('.jtabs-content > .jtabs-selected')
            || container.querySelector('.jss_container');
        if (selectedEl) {
            var ss = window.getComputedStyle(selectedEl);
            usable -= (parseFloat(ss.paddingLeft) || 0) + (parseFloat(ss.paddingRight) || 0);
        }
        var contentEl = selectedEl ? selectedEl.querySelector('.jss_content') : container.querySelector('.jss_content');
        if (contentEl && contentEl !== selectedEl) {
            var cs = window.getComputedStyle(contentEl);
            usable -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
        }
        usable -= 2; // .jss_worksheet 左右 1px 边框
        return Math.floor(usable);
    }

    function fitBatchAuxJspColumns(helper, instance, containerWidth) {
        if (!helper || !instance) return;
        var container = document.getElementById(helper.divid);
        if (!container) return;
        bindBatchAuxFitResize(helper);
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        helper._resizeTimer = setTimeout(function () {
            if (!helper.sheet || helper.sheet !== instance) return;
            var cols = instance.options.columns || [];
            if (!cols.length) return;
            if (!helper._adFitBase || helper._adFitBase.length !== cols.length) {
                helper._adFitBase = [];
                for (var b = 0; b < cols.length; b++) {
                    var bw0 = parseInt(cols[b] && cols[b].width, 10);
                    helper._adFitBase[b] = bw0 > 0 ? bw0 : 100;
                }
            }
            var visible = [];
            var totalBase = 0;
            for (var i = 0; i < cols.length; i++) {
                if (!cols[i] || cols[i].type === 'hidden' || cols[i].hidden === true) continue;
                var baseW = helper._adFitBase[i] || 100;
                var title = String(cols[i].title || '');
                var px = 0;
                for (var k = 0; k < title.length; k++) {
                    px += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(title.charAt(k)) ? 14 : 8;
                }
                visible.push({
                    index: i,
                    baseWidth: baseW,
                    minWidth: Math.max(70, px + 28)
                });
                totalBase += baseW;
            }
            if (visible.length === 0 || totalBase <= 0) return;
            var rowHeadW = 50;
            try {
                var rh = instance.table.querySelector('td.jss_row');
                if (rh && rh.offsetWidth) rowHeadW = rh.offsetWidth;
            } catch (e) {}
            var usable = resolveBatchAuxFitUsableWidth(container);
            var avail = usable - rowHeadW;
            if (avail <= 0) return;
            var widths = [];
            var total = 0;
            for (var j = 0; j < visible.length; j++) {
                var it = visible[j];
                var nw = Math.floor(avail * (it.baseWidth / totalBase));
                if (nw < it.minWidth) nw = it.minWidth;
                widths.push(nw);
                total += nw;
            }
            var hardMin = 40;
            if (total > avail) {
                var floorTotal = hardMin * visible.length;
                if (avail > floorTotal) {
                    var ratio = (avail - floorTotal) / (total - floorTotal);
                    total = 0;
                    for (var m = 0; m < widths.length; m++) {
                        widths[m] = Math.max(hardMin, Math.floor(hardMin + (widths[m] - hardMin) * ratio));
                        total += widths[m];
                    }
                }
            }
            if (total < avail) {
                widths[widths.length - 1] += (avail - total);
            }
            var changed = false;
            for (var n = 0; n < visible.length; n++) {
                if ((parseInt(cols[visible[n].index].width, 10) || 0) !== widths[n]) {
                    changed = true;
                    break;
                }
            }
            if (!changed) return;
            for (var k2 = 0; k2 < visible.length; k2++) {
                try { instance.setWidth(visible[k2].index, widths[k2]); } catch (e2) {}
            }
        }, 40);
    }

    function bindBatchAuxFitResize(helper) {
        if (!helper || helper._adFitBound) return;
        var container = document.getElementById(helper.divid);
        if (!container) return;
        helper._adFitBound = true;
        helper._adFitLastWidth = container.clientWidth;
        helper._adFitWinHandler = function () {
            if (helper.fitColumns) helper.fitColumns();
        };
        window.addEventListener('resize', helper._adFitWinHandler);
        if (typeof ResizeObserver !== 'undefined') {
            helper._adFitObserver = new ResizeObserver(function () {
                var w = container.clientWidth;
                if (w === helper._adFitLastWidth) return;
                helper._adFitLastWidth = w;
                if (helper.fitColumns) helper.fitColumns();
            });
            try { helper._adFitObserver.observe(container); } catch (e) {}
        }
    }

    function unbindBatchAuxFitResize(helper) {
        if (!helper) return;
        if (helper._resizeTimer) { clearTimeout(helper._resizeTimer); helper._resizeTimer = null; }
        if (helper._adFitObserver) { try { helper._adFitObserver.disconnect(); } catch (e) {} helper._adFitObserver = null; }
        if (helper._adFitWinHandler) { window.removeEventListener('resize', helper._adFitWinHandler); helper._adFitWinHandler = null; }
        helper._adFitBound = false;
    }

    // ================================================================
    // 初始化
    // ================================================================
    function initI18n() {
        var R = _loginUserLanguageResource;
        document.title = R.batchAdd;
        mini.get('btnBatchSave').setText(R.save);
    }

    // ================================================================
    // 父窗口调用
    // ================================================================
    function setData(data) {
        if (!data) data = {};
        orgId = data.orgId || '';
        orgName = data.orgName || '';
        deviceType = data.deviceType || '';
        dictDeviceType = data.dictDeviceType || deviceType;

        document.getElementById('batchAddAuxiliaryDeviceWinOgLabel_Id').innerHTML =
            _loginUserLanguageResource.owningOrg + "【<font color=red>" + orgName + "</font>】," + _loginUserLanguageResource.pleaseConfirm;

        mini.layout();
        setTimeout(function () {
            CreateAndLoadBatchAddAuxiliaryDeviceTable();
        }, 100);
    }

    // ================================================================
    // 加载表格（对齐 ExtJS BatchAddAuxiliaryDeviceWindow）
    // ================================================================
    function CreateAndLoadBatchAddAuxiliaryDeviceTable(isNew) {
        if (isNew && batchAddAuxiliaryDeviceJspreadsheetHelper != null) {
            batchAddAuxiliaryDeviceJspreadsheetHelper.destroy();
            batchAddAuxiliaryDeviceJspreadsheetHelper = null;
        }
        if (!document.getElementById('BatchAddAuxiliaryDeviceTableDiv_Id')) return;

        var seq = ++batchAddAuxiliaryDeviceLoadSeq;
        var maskEl = 'BatchAddAuxiliaryDeviceTableDiv_Id';
        mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: _loginUserLanguageResource.loadingData });

        $.ajax({
            url: context + '/wellInformationManagerController/getBatchAddAuxiliaryDeviceTableInfo',
            type: 'POST',
            data: { recordCount: 50 },
            dataType: 'json',
            success: function (result) {
                if (seq !== batchAddAuxiliaryDeviceLoadSeq) return;
                mini.unmask(maskEl);
                if (!document.getElementById('BatchAddAuxiliaryDeviceTableDiv_Id')) return;

                result = result || {};
                var rows = result.totalRoot || [];
                var rawColumns = result.columns || [];
                if (batchAddAuxiliaryDeviceJspreadsheetHelper == null
                        || batchAddAuxiliaryDeviceJspreadsheetHelper.sheet == null) {
                    if (batchAddAuxiliaryDeviceJspreadsheetHelper != null) {
                        batchAddAuxiliaryDeviceJspreadsheetHelper.destroy();
                        batchAddAuxiliaryDeviceJspreadsheetHelper = null;
                    }
                    batchAddAuxiliaryDeviceJspreadsheetHelper = BatchAddAuxiliaryDeviceJspreadsheetHelper.createNew("BatchAddAuxiliaryDeviceTableDiv_Id");
                    batchAddAuxiliaryDeviceJspreadsheetHelper.setColumns(rawColumns);
                    batchAddAuxiliaryDeviceJspreadsheetHelper.loadData(rows);
                } else {
                    batchAddAuxiliaryDeviceJspreadsheetHelper.loadData(rows);
                }
            },
            error: function () {
                if (seq !== batchAddAuxiliaryDeviceLoadSeq) return;
                mini.unmask(maskEl);
                mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
            }
        });
    }

    // ================================================================
    // 保存
    // ================================================================
    function onBatchSave() {
        if (batchAddAuxiliaryDeviceJspreadsheetHelper == null
            || batchAddAuxiliaryDeviceJspreadsheetHelper.sheet == null) {
            mini.alert(_loginUserLanguageResource.noDataChange, _loginUserLanguageResource.tip);
            return;
        }
        batchAddAuxiliaryDeviceJspreadsheetHelper.saveData();
    }

    // ================================================================
    // 右键菜单：复制 / 粘贴 + 上方/下方插入行、删除行
    // ================================================================
    function createBatchAddContextMenuHandler(helper) {
        return function (worksheet, x, y, e, items, section) {
            if (section !== 'cell' || !worksheet) return items;
            var R = _loginUserLanguageResource;
            var normalizeText = function (v) {
                return String(v == null ? '' : v).replace(/\s+/g, '').toLowerCase();
            };
            var findNative = function (key) {
                if (!items) return null;
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    var shortcutText = normalizeText(item.shortcut);
                    var titleText = normalizeText(item.title);
                    if (key === 'copy' && (shortcutText.indexOf('ctrl+c') > -1 || shortcutText.indexOf('cmd+c') > -1 || titleText.indexOf('copy') > -1)) return item;
                    if (key === 'paste' && (shortcutText.indexOf('ctrl+v') > -1 || shortcutText.indexOf('cmd+v') > -1 || titleText.indexOf('paste') > -1)) return item;
                }
                return null;
            };
            var custom = [];
            var copyItem = findNative('copy');
            custom.push({
                title: (R.contextMenu_copy || (copyItem ? copyItem.title : '复制')),
                shortcut: copyItem ? copyItem.shortcut : 'Ctrl+C',
                onclick: function () { helper.copyFromCell(worksheet, x, y); }
            });
            var pasteItem = findNative('paste');
            custom.push({
                title: (R.contextMenu_paste || (pasteItem ? pasteItem.title : '粘贴')),
                shortcut: pasteItem ? pasteItem.shortcut : 'Ctrl+V',
                onclick: function () { helper.pasteToCell(worksheet, x, y); }
            });
            var rowIndex = parseInt(y, 10);
            if (!isNaN(rowIndex) && rowIndex >= 0) {
                custom.push({
                    title: (R.contextMenu_insertRowAbove || '上方插入行'),
                    onclick: function () {
                        try { worksheet.insertRow(1, rowIndex, true); } catch (err) {}
                        helper.applyStyles();
                    }
                });
                custom.push({
                    title: (R.contextMenu_insertRowBelow || '下方插入行'),
                    onclick: function () {
                        try { worksheet.insertRow(1, rowIndex, false); } catch (err) {}
                        helper.applyStyles();
                    }
                });
                custom.push({
                    title: (R.contextMenu_removeRow || '删除行'),
                    onclick: function () {
                        var selectedRows = worksheet.getSelectedRows ? worksheet.getSelectedRows() : [];
                        try {
                            if (selectedRows && selectedRows.length > 0) worksheet.deleteRow();
                            else worksheet.deleteRow(rowIndex);
                        } catch (err) {}
                        helper.applyStyles();
                    }
                });
            }
            return custom;
        };
    }

    // ================================================================
    // Jspreadsheet CE v5 辅助类
    // ================================================================
    var BatchAddAuxiliaryDeviceJspreadsheetHelper = {
        createNew: function (divid) {
            var helper = {};
            helper.divid = divid;
            helper.sheet = null;
            helper.validresult = true;
            helper.colHeaders = [];
            helper.columns = [];
            helper.fields = [];
            helper.fieldToIndex = {};
            helper.items = [];
            helper.colMeta = [];
            helper.rows = [];
            helper.dataLength = 0;
            helper._loading = false;
            helper._styleTimer = null;
            helper._resizeTimer = null;
            helper._saving = false;
            helper._savingAt = 0;

            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];

            helper.normalize = function (v) {
                if (v === '\u00A0') return '';
                return (v === null || v === undefined) ? '' : v;
            };
            helper.getBaseWidth = function (dataIndex, hidden) {
                if (hidden) return 0;
                var key = String(dataIndex).toLowerCase();
                if (key === 'name') return 150;
                if (key === 'model') return 120;
                if (key === 'remark') return 180;
                if (key === 'sort') return 80;
                return 120;
            };

            // 列定义来自后端字典 result.columns（dataIndex/header）；
            // 第一列（id）隐藏；TYPE 列剔除（对齐 ExtJS BatchAddAuxiliaryDeviceWindow.isSkippedField）
            helper.setColumns = function (rawColumns) {
                var list = rawColumns || [];
                helper.colHeaders = [];
                helper.items = [];
                helper.fields = [];
                helper.fieldToIndex = {};
                for (var i = 0; i < list.length; i++) {
                    var col = list[i] || {};
                    var dataIndex = col.dataIndex;
                    if (!isNotVal(dataIndex)) continue;
                    dataIndex = String(dataIndex);
                    // 与 ExtJS 版一致：批量添加表不显示 type 列，保存记录不提交 type 字段
                    if (dataIndex.toUpperCase() === 'TYPE') continue;
                    var hidden = (i === 0);
                    var header = (col.header === null || col.header === undefined) ? '' : String(col.header);
                    helper.items.push({
                        dataIndex: dataIndex,
                        hidden: hidden,
                        readOnly: hidden,
                        title: header,
                        width: helper.getBaseWidth(dataIndex, hidden)
                    });
                    helper.fields.push(dataIndex);
                    helper.fieldToIndex[dataIndex.toLowerCase()] = helper.fields.length - 1;
                    helper.colHeaders.push(header);
                }
            };

            helper.hasData = function () {
                if (helper.sheet == null) return false;
                var d = helper.sheet.getData();
                return d != null && d.length > 0;
            };
            helper.getData = function () {
                if (helper.sheet == null) return [];
                return helper.sheet.getData().map(function (row) {
                    return row.map(function (cell) { return helper.normalize(cell); });
                });
            };
            helper.getRowData = function (row) {
                var d = helper.getData();
                return d[parseInt(row, 10)] || [];
            };
            helper.getColumnData = function (col) {
                return helper.getData().map(function (row) { return row[col]; });
            };
            helper.getValue = function (row, prop) {
                var idx = helper.fieldToIndex[String(prop).toLowerCase()];
                if (idx === undefined || !helper.sheet) return '';
                return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
            };

            helper.isCellReadOnly = function (col, row) {
                col = parseInt(col, 10);
                if (isNaN(col) || col < 0 || col >= helper.items.length) return true;
                var item = helper.items[col];
                return item.hidden === true || item.readOnly === true;
            };
            helper.legacyCheck = function (fn, value, row, col) {
                var ok = true;
                var fake = {
                    getCellAt: function (r, c) {
                        return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                    },
                    columns: helper.columns
                };
                try {
                    fn(value, function (result) { ok = result; }, row, col, fake);
                } catch (e) {
                    ok = true;
                }
                return ok;
            };
            helper.isValidField = function (field, value, row, col) {
                if (String(field).toLowerCase() === 'sort') {
                    return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, value, row, col);
                }
                return true;
            };

            helper.to2DArray = function (data) {
                var list = data || [];
                var rows = [];
                for (var i = 0; i < list.length; i++) {
                    var row = list[i] || {};
                    var arr = [];
                    for (var j = 0; j < helper.fields.length; j++) {
                        var v = row[helper.fields[j]];
                        arr.push((v === null || v === undefined) ? '' : v);
                    }
                    rows.push(arr);
                }
                return rows;
            };

            helper.applyStyles = function () {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                helper._styleTimer = setTimeout(function () {
                    if (!helper.sheet) return;
                    var d = helper.sheet.getData();
                    for (var r = 0; r < d.length; r++) {
                        for (var c = 0; c < helper.colMeta.length; c++) {
                            var meta = helper.colMeta[c];
                            if (!meta || meta.hidden) continue;
                            var el = helper.sheet.getCell(c, r);
                            if (!el) continue;
                            el.style.setProperty('color', '#000000', 'important');
                            el.style.whiteSpace = 'nowrap';
                            el.style.overflow = 'hidden';
                            el.style.textOverflow = 'ellipsis';
                            var children = el.getElementsByTagName('*');
                            for (var k = 0; k < children.length; k++) {
                                children[k].style.setProperty('color', '#000000', 'important');
                            }
                            var ro = helper.isCellReadOnly(c, r);
                            if (ro) el.classList.add('readonly');
                            else el.classList.remove('readonly');
                            var bg = ro ? 'rgb(245, 245, 245)' : '';
                            var val = helper.normalize(d[r][c]);
                            if (!ro && !helper.isValidField(helper.fields[c], val, r, c)) {
                                bg = '#f09614';
                            }
                            el.style.backgroundColor = bg;
                        }
                    }
                }, 80);
            };

            helper.fitColumns = function (containerWidth) {
                if (!helper.sheet) return;
                fitBatchAuxJspColumns(helper, helper.sheet, containerWidth);
            };

            helper.buildColumns = function () {
                var cols = [];
                helper.colMeta = [];
                for (var i = 0; i < helper.items.length; i++) {
                    var item = helper.items[i];
                    var key = String(item.dataIndex).toLowerCase();
                    var c = {
                        title: item.title,
                        width: item.width,
                        readOnly: item.hidden || item.readOnly
                    };
                    if (item.hidden) {
                        c.type = 'hidden';
                        c.width = 0;
                        c.readOnly = true;
                    } else {
                        c.type = 'text';
                    }
                    cols.push(c);
                    helper.colMeta.push({
                        key: key,
                        type: c.type,
                        hidden: item.hidden,
                        dropdown: false,
                        readOnly: item.hidden || item.readOnly
                    });
                }
                helper.columns = cols;
                return cols;
            };

            helper.bindEvents = function (element) {
                $(element).off('.jspBatchAddSelect');
                // 点击单元格后保持本表焦点，便于方向键/复制粘贴
                $(element).on('mousedown.jspBatchAddSelect', 'td[data-y]', function (e) {
                    if (!helper.sheet) return;
                    if (!helper.sheet.edition || !helper.sheet.edition[0]) {
                        helper.focusSheet();
                    }
                });
            };

            // 悬浮提示（原生 title）
            helper.bindTooltip = function (element) {
                $(element).off('.jspBatchAddTip');
                $(element).on('mouseover.jspBatchAddTip', 'td[data-y]', function (e) {
                    var x = parseInt($(this).attr('data-x'), 10);
                    var y = parseInt($(this).attr('data-y'), 10);
                    if (isNaN(x) || isNaN(y) || !helper.sheet) return;
                    var rawValue = helper.normalize(helper.sheet.getValueFromCoords(x, y));
                    if (isNotVal(rawValue)) this.title = String(rawValue);
                });
            };

            helper.createTable = function () {
                $('#' + helper.divid).empty();
                helper._adFitBase = null;
                var element = document.getElementById(helper.divid);
                if (!element) return;
                var columns = helper.buildColumns();
                var self = helper;
                helper._loading = true;
                var worksheets;
                try {
                    worksheets = jspreadsheet(element, {
                        tableOverflow: true,
                        tableWidth: '100%',
                        contextMenu: createBatchAddContextMenuHandler(helper),
                        onload: function () {
                            if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets && worksheets.length) {
                                helper.sheet = worksheets[0];
                            }
                            if (!helper.sheet) return;
                            helper.fitColumns(element.clientWidth);
                            helper.applyStyles();
                        },
                        onundo: function () { self.applyStyles(); },
                        onredo: function () { self.applyStyles(); },
                        oninsertrow: function () { self.applyStyles(); },
                        ondeleterow: function () { self.applyStyles(); },
                        onbeforechange: function (instance, cell, x, y, value) {
                            if (helper._loading) return value;
                            var colIdx = parseInt(x, 10);
                            var rowIdx = parseInt(y, 10);
                            if (helper.isCellReadOnly(colIdx, rowIdx)) {
                                return instance.getValueFromCoords(colIdx, rowIdx);
                            }
                            return value;
                        },
                        onchange: function (instance, cell, x, y, value, oldValue) {
                            if (helper._loading) return;
                            helper.applyStyles();
                        },
                        worksheets: [{
                            data: helper.rows,
                            columns: columns,
                            defaultRowHeight: 23,
                            freezeColumns: 0,
                            allowInsertRow: true,
                            allowManualInsertRow: true,
                            allowInsertColumn: false,
                            allowDeleteRow: true,
                            allowDeleteColumn: false,
                            columnSorting: true,
                            columnResize: true,
                            rowResize: true,
                            columnDrag: false,
                            rowDrag: false
                        }]
                    });
                } finally {
                    helper._loading = false;
                }
                helper.sheet = (worksheets && worksheets[0]) ? worksheets[0] : helper.sheet;
                jspAttachProtocolSheet(helper, element, helper.sheet, null);
                helper.bindEvents(element);
                helper.bindTooltip(element);
                helper.applyStyles();
            };

            helper.loadData = function (data) {
                var list = data || [];
                helper.dataLength = list.length;
                helper.rows = helper.to2DArray(list);
                if (helper.sheet == null) {
                    helper.createTable();
                } else {
                    helper._loading = true;
                    try {
                        helper.sheet.setData(helper.rows);
                    } finally {
                        helper._loading = false;
                    }
                }
                helper.applyStyles();
                helper.fitColumns();
            };

            helper.destroy = function () {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                var element = document.getElementById(helper.divid);
                if (element) $(element).off('.jspBatchAddSelect').off('.jspBatchAddTip');
                unbindBatchAuxFitResize(helper);
                var reg = window.__jspPaneHelpers;
                if (reg) {
                    for (var i = reg.length - 1; i >= 0; i--) {
                        if (reg[i] === helper) reg.splice(i, 1);
                    }
                }
                var owner = window.__jspClipboardOwner;
                if (owner && owner.helper === helper) {
                    owner.element = null;
                    owner.sheet = null;
                    owner.helper = null;
                }
                if (helper.sheet) {
                    try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                    helper.sheet = null;
                }
            };

            // 保存数据
            helper.saveData = function () {
                var R = _loginUserLanguageResource;
                if (helper.sheet == null) {
                    mini.alert(R.noDataChange, R.tip);
                    return;
                }
                var now = new Date().getTime();
                if (helper._saving && (now - helper._savingAt) < 30000) return;
                helper._saving = true;
                helper._savingAt = now;

                var isCheckout = 1;
                var saveDate = { updatelist: [] };
                var allData = helper.getData();
                var nameIdx = helper.fieldToIndex['name'];
                if (nameIdx === undefined) nameIdx = 1;
                for (var i = 0; i < allData.length; i++) {
                    var row = allData[i];
                    // 只提交录了设备名称的行（后台 Dao 也按 name 非空判断）
                    if (isNotVal(row[nameIdx])) {
                        var record = {};
                        for (var j = 0; j < helper.fields.length; j++) {
                            var cellVal = row[j];
                            record[helper.fields[j]] = (cellVal === null || cellVal === undefined) ? '' : String(cellVal);
                        }
                        record.id = i;
                        saveDate.updatelist.push(record);
                    }
                }
                if (saveDate.updatelist.length === 0) {
                    helper._saving = false;
                    helper._savingAt = 0;
                    mini.alert(R.noDataChange, R.tip);
                    return;
                }

                var maskEl = 'BatchAddAuxiliaryDeviceTableDiv_Id';
                mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: R.submittingData });

                $.ajax({
                    url: context + '/wellInformationManagerController/batchAddAuxiliaryDevice',
                    type: 'POST',
                    data: {
                        data: JSON.stringify(saveDate),
                        isCheckout: isCheckout
                    },
                    dataType: 'json',
                    success: function (rdata) {
                        mini.unmask(maskEl);
                        helper._saving = false;
                        helper._savingAt = 0;
                        rdata = rdata || {};
                        if (rdata.success && rdata.overlayCount == 0) {
                            helper.clearContainer();
                            window.CloseOwnerWindow('ok');
                            if (window._parentRefreshDeviceList) {
                                window._parentRefreshDeviceList(true);
                            }
                            mini.alert(R.savedSuccessfully, R.tip);
                        } else if (rdata.success && rdata.overlayCount > 0) {
                            // 有覆盖数据：先关闭自己，交由主页面打开覆盖窗口
                            helper.clearContainer();
                            window.CloseOwnerWindow('collision');
                            if (window._parentOpenCollisionWindow) {
                                window._parentOpenCollisionWindow(rdata, deviceType, orgId);
                            }
                        } else {
                            mini.alert('<font color=red>' + R.saveFailed + '</font>', R.tip);
                        }
                    },
                    error: function () {
                        mini.unmask(maskEl);
                        helper._saving = false;
                        helper._savingAt = 0;
                        mini.alert(R.requestFailed, R.tip);
                        helper.clearContainer();
                    }
                });
            };

            helper.clearContainer = function () {
                helper.AllData = {};
                helper.updatelist = [];
                helper.delidslist = [];
                helper.insertlist = [];
            };

            return helper;
        }
    };

    $(document).ready(function () {
        mini.parse();
        initI18n();
    });
</script>
</body>
</html>
