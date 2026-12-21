<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>报表内容配置</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#f5f5f5; }
        .main-container { width:100%; height:100%; display:flex; flex-direction:column; }
        .mini-toolbar { flex-shrink:0; padding:4px 10px; border-bottom:1px solid #e8e8e8;
                        background:#fafafa; display:flex; align-items:center; gap:6px; }
        .hot-wrapper { flex:1; overflow:hidden; padding:2px; width:100%; height:100%;}
        .hot-inner { width:100%; height:100%; overflow:auto; box-sizing:border-box; position:relative; }
    </style>
</head>
<body>
<div class="main-container">
    <div class="mini-toolbar">
        <span id="infoLabel" style="font-size:12px;color:#333;"></span>
        <span style="flex:1;"></span>
        <button id="saveBtn" class="mini-button"  plain="true" iconCls="save" onclick="onSave()">保存</button>
    </div>
    <div class="mini-splitter" vertical="false" style="flex:1;width:100%;">
        <div size="35%" showCollapseButton="false">
            <div class="hot-wrapper">
                <div id="colInfoContainer" class="hot-inner"></div>
            </div>
        </div>
        <div size="65%" showCollapseButton="false">
            <div class="hot-wrapper">
                <div id="itemsContainer" class="hot-inner"></div>
            </div>
        </div>
    </div>
</div>

<script>

    // ================================================================
    // 上下文
    // ================================================================
    var context = '<%=context%>';
    var _params = {
        unitId: 0, unitName: '', calculateType: 0, classes: 0,
        unitClasses: 0, reportType: 0,
        selectedRow: 0, selectedCol: 0, templateCode: ''
    };
    var editFlag = false;

    var colInfoHelper = null;
    var itemsHelper   = null;

    // ================================================================
    // 把指定行滚动到可视区（CE v5 无原生 scrollToRow，照库内部 updateScroll 算法）
    // 说明：updateSelectionFromCoords 只设选区不滚动；库内部 updateScroll 未暴露为实例方法，
    // 故用公开的 getCell(x,y) 取 td + 外层滚动容器的 scrollTop 手动滚动。
    // 关键：删除了 tableHeight，CE 不会给 .jss_content 加 overflow-y:auto，
    // 真正的竖直滚动容器是外层 .hot-inner（即 jspreadsheet 的挂载元素 sheet.element / helper.divid），
    // 因此必须设它的 scrollTop；设 sheet.content.scrollTop 无效
    // 仅在目标行不在可视区时才滚动，避免选中已可见行时视口跳动。
    // ================================================================
    function scrollJspRowIntoView(sheet, row, divid) {
        if (!sheet || row == null || row < 0) return;
        setTimeout(function () {
            try {
                if (!sheet || !sheet.content) return;
                var td = sheet.getCell(0, parseInt(row, 10));
                if (!td) return;
                // 真正的滚动容器：外层 .hot-inner。优先用传入的 divid 定位，其次 sheet.element，
                // 最后退回 sheet.content.parentNode（.jss_content 的父节点即挂载容器）。
                var box = (divid ? document.getElementById(divid) : null)
                       || sheet.element
                       || sheet.content.parentNode;
                if (!box) return;
                var cellRect = td.getBoundingClientRect();
                var boxRect = box.getBoundingClientRect();
                // 目标行相对滚动容器可视区顶部的绝对位置（含当前 scrollTop）
                var targetTop = cellRect.top - boxRect.top + box.scrollTop;
                var cellH = cellRect.height || 23;
                var viewH = box.clientHeight || boxRect.height;
                var curTop = box.scrollTop;
                if (targetTop < curTop || targetTop + cellH > curTop + viewH) {
                    // 居中显示目标行，并夹在合法范围内
                    var next = targetTop - viewH / 2 + cellH / 2;
                    if (next < 0) next = 0;
                    var maxTop = box.scrollHeight - viewH;
                    if (next > maxTop) next = maxTop;
                    box.scrollTop = next;
                }
            } catch (e) {}
        }, 60);
    }

    // ================================================================
    // 父窗口调用
    // ================================================================
    function setData(data) {
        if (!data) return;
        _params.unitId        = data.unitId || 0;
        _params.unitName      = data.unitName || '';
        _params.calculateType = data.calculateType || 0;
        _params.classes       = data.classes || 0;
        _params.unitClasses   = data.unitClasses || 0;
        _params.reportType    = data.reportType !== undefined ? data.reportType : 0;
        _params.selectedRow   = data.selectedRow || 0;
        _params.selectedCol   = data.selectedCol || 0;
        _params.templateCode  = data.templateCode || '';
        editFlag              = data.editFlag;

        initI18n();

        requestAnimationFrame(function () {
            loadColInfoTable();
            loadItemsTable();
        });
    }

    function initI18n() {
        document.title = _loginUserLanguageResource.reportContentConfig;
        var btn = mini.get('saveBtn');
        if (btn) btn.setText(_loginUserLanguageResource.save);

        var label = document.getElementById('infoLabel');
        if (label) {
            var text = _params.unitName
                ? '【<font color="red">' + _params.unitName + '</font>】'
                    + _loginUserLanguageResource.reportContentConfig
                : _loginUserLanguageResource.reportContentConfig;
            label.innerHTML = text;
        }
    }

    // ================================================================
    // 加载右侧表格
    // ================================================================
    function loadItemsTable() {
        var container = document.getElementById('itemsContainer');
        if (!container) return;
        if (itemsHelper && itemsHelper.destroy) { itemsHelper.destroy(); itemsHelper = null; }

        var mask = mini.mask({ el: container, html: _loginUserLanguageResource.loadingData });

        $.ajax({
            url: context + '/acquisitionUnitManagerController/getReportUnitContentConfigItemsData',
            type: 'POST',
            data: {
                unitId: _params.unitId,
                reportType: _params.reportType,
                calculateType: _params.calculateType,
                unitClasses: _params.unitClasses,
                row: _params.selectedRow,
                col: _params.selectedCol
            },
            dataType: 'json',
            success: function (result) {
                mini.unmask(container);
                var data = result.totalRoot || [];
                itemsHelper = createItemsJspreadsheet(container, data);

                for (var i = 0; i < data.length; i++) {
                    if (data[i].checked) {
                        itemsHelper.selectRows(i);
                        break;
                    }
                }
            },
            error: function () {
                mini.unmask(container);
                mini.alert(_loginUserLanguageResource.requestFailed);
            }
        });
    }

    // ================================================================
    // 加载左侧表格
    // ================================================================
    function loadColInfoTable() {
        var container = document.getElementById('colInfoContainer');
        if (!container) return;
        if (colInfoHelper && colInfoHelper.destroy) { colInfoHelper.destroy(); colInfoHelper = null; }
        container.innerHTML = '<div style="text-align:center;padding:20px;">'
            + _loginUserLanguageResource.loadingData + '</div>';

        $.ajax({
            url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
            type: 'POST',
            data: {
                calculateType: _params.calculateType,
                reportType: _params.reportType,
                unitId: _params.unitId,
                templateCode: _params.templateCode,
                classes: _params.classes,
                unitClasses: _params.unitClasses,
                row: _params.selectedRow
            },
            dataType: 'json',
            success: function (result) {
                container.innerHTML = '';
                var data = result.totalRoot || [];
                var rawData = result.rawData || [];
                colInfoHelper = createColInfoJspreadsheet(container, data, rawData);

                if (colInfoHelper && _params.selectedRow < data.length) {
                    setTimeout(function () {
                        colInfoHelper.selectRows(parseInt(_params.selectedRow));
                    }, 50);
                }
            },
            error: function () {
                container.innerHTML = '<div style="text-align:center;padding:20px;color:red;">'
                    + _loginUserLanguageResource.requestFailed + '</div>';
            }
        });
    }

    // ================================================================
    // 右侧表格（items）—— Jspreadsheet 版，提供对象行兼容 API
    // ================================================================
    function createItemsJspreadsheet(container, data) {
        var helper = {};
        helper.sheet = null;
        helper.container = container;
        // jspFitColumns 通过 helper.divid 定位容器；缺 divid 会直接 bail 导致列不铺满
        helper.divid = container.id;
        helper.extraData = (data || []).map(function (row) {
            return Object.assign({}, row);
        });
        helper._params = [];
        helper.reportType = _params.reportType;
        helper.unitClasses = _params.unitClasses;
        helper.curveColIndex = helper.reportType === 1 ? 10 : 8;

        // 字段 -> 列索引
        var fields = helper.reportType === 1
            ? ['checked','id','showTitle','unit','dataSource','totalType','showLevel','prec',
               'sumSign','averageSign','reportCurveConfShowValue','curveStatType',
               'reportCurveConf','code','dataType','remark','bitIndex','title']
            : ['checked','id','showTitle','unit','dataSource','totalType','showLevel','prec',
               'reportCurveConfShowValue','sumSign','averageSign','curveStatType',
               'reportCurveConf','code','dataType','remark','bitIndex','title'];
        helper.fieldToIndex = {};
        fields.forEach(function (f, i) { helper.fieldToIndex[f] = i; });

        helper.to2DArray = function () {
            return helper.extraData.map(function (row) {
                var checked = (row.checked === true || row.checked === 'true' || row.checked == 1) ? 1 : 0;
                var sumSign = (row.sumSign === true || row.sumSign === 'true' || row.sumSign == 1) ? 1 : 0;
                var averageSign = (row.averageSign === true || row.averageSign === 'true' || row.averageSign == 1) ? 1 : 0;
                var arr = [];
                fields.forEach(function (f) {
                    if (f === 'checked') arr.push(checked);
                    else if (f === 'sumSign' || f === 'averageSign') arr.push(f === 'sumSign' ? sumSign : averageSign);
                    else arr.push(row[f] == null ? '' : row[f]);
                });
                return arr;
            });
        };

        helper.curveRenderer = function (td, value) {
            if (value != null && value !== '') {
                var arr = (value + '').split(';');
                if (arr.length === 3) td.style.backgroundColor = '#' + arr[2];
            }
            td.style.whiteSpace = 'nowrap';
            td.style.overflow = 'hidden';
            td.style.textOverflow = 'ellipsis';
        };

        helper.buildColumns = function () {
            var totalSrc = [_loginUserLanguageResource.maxValue, _loginUserLanguageResource.minValue,
                _loginUserLanguageResource.avgValue, _loginUserLanguageResource.newestValue,
                _loginUserLanguageResource.oldestValue, _loginUserLanguageResource.dailyTotalValue];
            var cols = [
                { type: 'checkbox', width: 40, title: ' ' },
                { type: 'text', width: 45, title: _loginUserLanguageResource.idx, readOnly: true },
                { type: 'text', width: 140, title: _loginUserLanguageResource.dataColumn, readOnly: true },
                { type: 'text', width: 70, title: _loginUserLanguageResource.unit, readOnly: true },
                { type: 'text', width: 80, title: _loginUserLanguageResource.dataSource, readOnly: true },
                { type: 'dropdown', width: 90, title: _loginUserLanguageResource.totalType, source: totalSrc },
                { type: 'text', width: 55, title: _loginUserLanguageResource.showLevel },
                { type: 'text', width: 55, title: _loginUserLanguageResource.prec }
            ];
            if (helper.reportType === 1) {
                cols.push({ type: 'checkbox', width: 40, title: _loginUserLanguageResource.sumSign });
                cols.push({ type: 'checkbox', width: 40, title: _loginUserLanguageResource.averageSign });
                cols.push({ type: 'text', width: 100, title: _loginUserLanguageResource.reportCurve });
                cols.push({ type: 'dropdown', width: 85, title: _loginUserLanguageResource.curveStatType,
                    source: [_loginUserLanguageResource.curveStatType_sum, _loginUserLanguageResource.curveStatType_avg] });
            } else {
                cols.push({ type: 'text', width: 110, title: _loginUserLanguageResource.reportCurve });
            }
            // 隐藏列（对应原 hiddenColumns 的尾部字段）
            for (var h = cols.length; h < fields.length; h++) {
                cols.push({ type: 'hidden', width: 80 });
            }
            cols[helper.curveColIndex].render = helper.curveRenderer;
            return cols;
        };

        // 右侧表所有可见单元格字体强制黑（对齐 ExtJS applyReadOnlyStyles，第547-559行：
        // 遍历所有非 hidden 列 setProperty('color','#000000','important')），避免只读列变灰
        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var cols = helper.sheet.options.columns || [];
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < cols.length; c++) {
                        if (cols[c] && cols[c].type === 'hidden') continue;
                        var el = helper.sheet.getCell(c, r);
                        if (el) el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 50);
        };

        // 曲线列双击弹出配置窗口（CE v5 oneditionstart 无效，用 td.ondblclick）
        helper.bindCurveDblclick = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    var row = helper.extraData[r] || {};
                    var checked = (row.checked === true || row.checked === 'true' || row.checked == 1);
                    var td = helper.sheet.getCell(helper.curveColIndex, r);
                    if (!td) continue;
                    // 字体统一由 applyReadOnlyStyles 刷黑（只读列不变灰），此处不单独处理字体
                    // 对齐 ExtJS oneditionstart：双击时按【实时】勾选状态判断，
                    // 取消勾选后即使旧 handler 残留也不会误弹窗（约定第56/68条）
                    if (checked) {
                        td.ondblclick = (function (idx) {
                            return function (e) {
                                // 实时读取当前行勾选状态，取消勾选后立即失效
                                var curData = helper.sheet ? helper.sheet.getData() : null;
                                var curRow = curData && curData[idx];
                                var curChecked = curRow && (curRow[0] == 1 || curRow[0] === true || curRow[0] === '1');
                                if (!curChecked) return;
                                if (e && e.stopPropagation) e.stopPropagation();
                                openReportCurveConfigWindow(idx);
                            };
                        })(r);
                    } else {
                        // 取消勾选时清除旧 handler，避免残留
                        td.ondblclick = null;
                    }
                }
            }, 60);
        };

        helper.syncCellFromExtra = function (x, y) {
            if (!helper.sheet) return;
            var row = helper.extraData[y];
            if (!row) return;
            var f = fields[x];
            if (!f) return;
            var v = helper.to2DArray()[y][x];
            try { helper.sheet.setValueFromCoords(x, y, v, true); } catch (e) {}
        };

        helper.createTable = function () {
            $(container).empty();
            var element = container;
            var cols = helper.buildColumns();
            var hiddenStart = helper.curveColIndex + (helper.reportType === 1 ? 2 : 1) + 1;
            // 隐藏尾部字段列（reportCurveConf 及之后）
            var confIdx = helper.fieldToIndex['reportCurveConf'];
            for (var i = confIdx; i < fields.length; i++) {
                if (cols[i]) cols[i].type = 'hidden';
            }
            // 区域表 showLevel 需隐藏（unitClasses==1 时 totalType 也隐藏）
            if (helper.unitClasses === 1 && cols[5]) cols[5].type = 'hidden';

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableWidth: '100%',
                contextMenu: false,
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (!editFlag) return oldValue;
                    var col = instance.options.columns[x] || {};
                    if (col.readOnly === true || col.type === 'hidden') return oldValue;
                    var row = helper.extraData[y] || {};
                    var checked = (row.checked === true || row.checked === 'true' || row.checked == 1);
                    // 未勾选行只允许勾选列编辑
                    if (!checked && x !== 0) return oldValue;
                    // 勾选行前 1~4 列只读
                    if (checked && x >= 1 && x <= 4) return oldValue;
                    return;
                },
                onchange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var f = fields[x];
                    if (!f) return;
                    var row = helper.extraData[y];
                    if (!row) return;

                    if (f === 'checked') {
                        var checked = (value == 1 || value === true || value === '1');
                        row.checked = checked;
                        // 单选：清空其他行
                        if (checked) {
                            var d = instance.getData();
                            for (var i = 0; i < d.length; i++) {
                                if (i !== y && (d[i][0] == 1 || d[i][0] === true)) {
                                    instance.setValueFromCoords(0, i, 0, true);
                                    if (helper.extraData[i]) helper.extraData[i].checked = false;
                                }
                            }
                        }
                        var activeRow = parseInt(_params.selectedRow) || 0;
                        if (checked) copyRowToColInfo(y, activeRow);
                        else clearColInfoRow(activeRow);
                        helper.applyReadOnlyStyles();
                        helper.bindCurveDblclick();
                        return;
                    }

                    row[f] = value;
                    var checked2 = (row.checked === true || row.checked === 'true' || row.checked == 1);
                    if (!checked2) return;
                    var leftProp = mapItemFieldToColInfoProp(f);
                    var activeRow = parseInt(_params.selectedRow) || 0;
                    if (leftProp && colInfoHelper) {
                        colInfoHelper.setDataAtRowProp(activeRow, leftProp, value);
                        // 对齐 ExtJS onchange 末尾 updateStyle(leftRow)：标记该行变更并高亮左侧行，
                        // 否则只有曲线窗口保存(显式调 refreshRowChanged)才会高亮，普通项改了不同步也不高亮
                        colInfoHelper.refreshRowChanged(activeRow);
                    }
                },
                onload: function () {
                    helper.applyReadOnlyStyles();
                    helper.bindCurveDblclick();
                    jspFitColumns(helper, helper.sheet, { noShrink: true, padding: 2 });
                },
                worksheets: [{
                    data: helper.to2DArray(), columns: cols,
                    minDimensions: [cols.length, Math.max(helper.extraData.length, 30)],
                    defaultRowHeight: 23,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSorting: false, columnResize: true, rowResize: true
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.getDataAtRowProp = function (row, prop) {
            var r = helper.extraData[row];
            return r ? r[prop] : undefined;
        };
        helper.setDataAtRowProp = function (row, prop, value) {
            var r = helper.extraData[row];
            if (!r) return;
            r[prop] = value;
            helper.syncCellFromExtra(helper.fieldToIndex[prop], row);
        };
        helper.getData = function () { return helper.sheet ? helper.sheet.getData() : []; };
        helper.selectRows = function (row) {
            if (!helper.sheet) return;
            try { helper.sheet.updateSelectionFromCoords(0, row, 0, row); } catch (e) {}
            scrollJspRowIntoView(helper.sheet, row, helper.divid); // 右侧表选中行自动滚入视口
        };
        helper.render = function () {};
        helper.destroy = function () {
            jspUnbindResize(helper);
            if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
        };
        helper.createTable();
        return helper;
    }

    // ================================================================
    // 左侧表格（colInfo）—— Jspreadsheet 版
    // ================================================================
    function createColInfoJspreadsheet(container, data, rawData) {
        var helper = {};
        helper.sheet = null;
        helper.container = container;
        // jspFitColumns 通过 helper.divid 定位容器；缺 divid 会直接 bail 导致列不铺满
        helper.divid = container.id;
        helper.extraData = (data || []).map(function (row) { return Object.assign({}, row); });
        helper.rawData = rawData || [];
        helper.changedRows = {};

        var fields = ['id','headerName','itemName','unit','dataSource','totalType','showLevel','sort',
            'prec','sumSign','averageSign','reportCurveConfShowValue','reportCurveConf','curveStatType',
            'dataType','itemCode','remark','dataChange','itemBitIndex'];
        helper.fieldToIndex = {};
        fields.forEach(function (f, i) { helper.fieldToIndex[f] = i; });

        helper.to2DArray = function () {
            // 左侧表只展示 3 列（与 ExtJS 一致），全量字段保存在 extraData
            return helper.extraData.map(function (row) {
                return [row.id || '', row.headerName || '', row.itemName || ''];
            });
        };

        helper.refreshRowChanged = function (row) {
            var current = helper.extraData[parseInt(row)];
            var raw = helper.rawData[parseInt(row)];
            if (!current) return;
            var changed = compareRowDataExtra(current, raw, _params.reportType);
            if (changed) helper.changedRows[row] = true;
            else delete helper.changedRows[row];
            helper.updateStyle(parseInt(row));
        };

        helper.updateStyle = function (row) {
            if (!helper.sheet) return;
            var cell = helper.sheet.getCell(2, row);
            if (!cell) return;
            var isChanged = !!helper.changedRows[row];
            cell.style.setProperty('background-color', isChanged ? 'rgb(255, 76, 66)' : 'rgb(255, 255, 255)', 'important');
        };

        // 左侧表全只读，字体强制黑（不继承库默认灰）
        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (el) el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 50);
        };

        helper.createTable = function () {
            $(container).empty();
            var element = container;
            var cols = [
                { type: 'text', width: 50, title: _loginUserLanguageResource.idx, readOnly: true },
                { type: 'text', width: 150, title: _loginUserLanguageResource.fiedName, readOnly: true },
                { type: 'text', width: 150, title: _loginUserLanguageResource.dataColumn, readOnly: true }
            ];
            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableWidth: '100%',
                contextMenu: false,
                onselection: function (instance, x1, y1, x2, y2) {
                    if (y1 >= 0) {
                        var startRow = Math.min(y1, y2);
                        _params.selectedRow = startRow;
                        // 点击选中的行本就在视口内，左侧表无需滚动；
                        // 右侧表重载后由其 selectRows 滚到对应 checked 行
                        loadItemsTable();
                    }
                },
                onload: function () {
                    for (var r = 0; r < helper.extraData.length; r++) helper.updateStyle(r);
                    helper.applyReadOnlyStyles();
                    jspFitColumns(helper, helper.sheet, { fixed: { 0: true }, minWidth: 100 });
                },
                worksheets: [{
                    data: helper.to2DArray(), columns: cols,
                    minDimensions: [3, Math.max(helper.extraData.length, 30)],
                    defaultRowHeight: 23,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSorting: false, columnResize: true, rowResize: true,
                    cells: function (cell, col, row, prop) { return { readOnly: true }; }
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.getDataAtRow = function (row) { return helper.extraData[row]; };
        helper.setDataAtRowProp = function (row, prop, value) {
            var r = helper.extraData[row];
            if (!r) return;
            r[prop] = value;
            if (prop === 'itemName') {
                try { helper.sheet.setValueFromCoords(2, row, value, true); } catch (e) {}
            }
        };
        helper.getData = function () {
            return helper.extraData.map(function (row) { return Object.assign({}, row); });
        };
        helper.selectRows = function (row) {
            if (!helper.sheet) return;
            try { helper.sheet.updateSelectionFromCoords(0, row, 0, row); } catch (e) {}
            scrollJspRowIntoView(helper.sheet, row, helper.divid); // 左侧表选中行自动滚入视口
        };
        helper.destroy = function () {
            jspUnbindResize(helper);
            if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
        };
        helper.createTable();
        return helper;
    }

    // ================================================================
    // 字段名映射：右表字段 → 左表字段
    // ================================================================
    function mapItemFieldToColInfoProp(itemProp) {
        var map = {
            'showTitle': 'itemName', 'unit': 'unit', 'dataSource': 'dataSource',
            'totalType': 'totalType', 'showLevel': 'showLevel', 'prec': 'prec',
            'sumSign': 'sumSign', 'averageSign': 'averageSign',
            'reportCurveConfShowValue': 'reportCurveConfShowValue',
            'reportCurveConf': 'reportCurveConf', 'curveStatType': 'curveStatType',
            'code': 'itemCode', 'dataType': 'dataType', 'remark': 'remark',
            'bitIndex': 'itemBitIndex'
        };
        return map[itemProp] || null;
    }

    // ================================================================
    // 对比 extraData 行 vs 原始数据
    // ================================================================
    function compareRowDataExtra(current, raw, reportType) {
        if (!current) return false;
        if (!raw) return !!current.itemName;
        if (reportType == 1) {
            return !isEquals(current.itemName, raw.itemName)
                || !isEquals(current.totalType, raw.totalType)
                || !isEquals(current.showLevel, raw.showLevel)
                || !isEquals(current.prec, raw.prec)
                || (current.sumSign + '') !== (raw.sumSign + '')
                || (current.averageSign + '') !== (raw.averageSign + '')
                || !isEquals(current.reportCurveConfShowValue, raw.reportCurveConfShowValue)
                || !isEquals(current.curveStatType, raw.curveStatType)
                || !isEquals(current.dataType, raw.dataType)
                || !isEquals(current.itemCode, raw.itemCode)
                || !isEquals(current.itemBitIndex, raw.itemBitIndex);
        }
        return !isEquals(current.itemName, raw.itemName)
            || !isEquals(current.totalType, raw.totalType)
            || !isEquals(current.showLevel, raw.showLevel)
            || !isEquals(current.prec, raw.prec)
            || !isEquals(current.reportCurveConfShowValue, raw.reportCurveConfShowValue)
            || !isEquals(current.dataType, raw.dataType)
            || !isEquals(current.itemCode, raw.itemCode)
            || !isEquals(current.itemBitIndex, raw.itemBitIndex);
    }

    // 兼容旧调用（compareRowData 曾在原文件定义）
    function compareRowData(rowData, raw, reportType) {
        return compareRowDataExtra(rowData, raw, reportType);
    }

    // ================================================================
    // 勾选右侧某行 → 把整行值按字段写入左侧活动行
    // ================================================================
    function copyRowToColInfo(itemIdx, activeRow) {
        if (!itemsHelper || !colInfoHelper) return;
        var itemFields = ['showTitle', 'unit', 'dataSource', 'totalType', 'showLevel', 'prec',
            'sumSign', 'averageSign', 'reportCurveConfShowValue', 'reportCurveConf',
            'curveStatType', 'code', 'dataType', 'remark', 'bitIndex'];
        for (var i = 0; i < itemFields.length; i++) {
            var itemProp = itemFields[i];
            var colProp = mapItemFieldToColInfoProp(itemProp);
            if (!colProp) continue;
            var val = itemsHelper.getDataAtRowProp(itemIdx, itemProp);
            colInfoHelper.setDataAtRowProp(activeRow, colProp, val);
        }
        colInfoHelper.setDataAtRowProp(activeRow, 'dataChange', 1);
        colInfoHelper.refreshRowChanged(activeRow);
    }

    // ================================================================
    // 取消勾选 → 清空左侧活动行
    // ================================================================
    function clearColInfoRow(activeRow) {
        if (!colInfoHelper) return;
        var clearFields = ['itemName', 'unit', 'dataSource', 'totalType', 'showLevel', 'prec',
            'sumSign', 'averageSign', 'reportCurveConfShowValue', 'reportCurveConf',
            'curveStatType', 'dataType', 'itemCode', 'remark', 'itemBitIndex'];
        for (var i = 0; i < clearFields.length; i++) {
            colInfoHelper.setDataAtRowProp(activeRow, clearFields[i], '');
        }
        colInfoHelper.setDataAtRowProp(activeRow, 'dataChange', 1);
        colInfoHelper.refreshRowChanged(activeRow);
    }

    // ================================================================
    // 打开报表曲线配置窗口
    // ================================================================
    function openReportCurveConfigWindow(row) {
        if (!itemsHelper) return;
        var confVal = itemsHelper.getDataAtRowProp(row, 'reportCurveConf');
        var curveConfig = null;
        if (confVal) {
            try {
                curveConfig = (typeof confVal === 'string') ? JSON.parse(confVal) : confVal;
            } catch (e) { curveConfig = null; }
        }
        var config = {
            sort:          (curveConfig && curveConfig.sort)          || 1,
            lineWidth:     (curveConfig && curveConfig.lineWidth)     || 3,
            dashStyle:     (curveConfig && curveConfig.dashStyle)     || 'Solid',
            yAxisOpposite: (curveConfig && curveConfig.yAxisOpposite) || false,
            color:         (curveConfig && curveConfig.color)         || 'ff0000'
        };
        mini.open({
            title: _loginUserLanguageResource.curveProperty,
            url: context + '/miniui-app/modules/driverConfig/reportCurveConfigWindow.jsp',
            width: 380, height: 320, modal: true, allowResize: false,
            onload: function () {
                var iframe = this.getIFrameEl();
                var cw = iframe.contentWindow;
                cw.setData({ row: row, col: 0, tableType: 0, config: config });
                cw._updateCurveConfig = function (rowIdx, colIdx, tableType, cfg) {
                    onReportCurveConfigUpdate(rowIdx, cfg);
                };
            }
        });
    }

    function onReportCurveConfigUpdate(row, config) {
        if (!itemsHelper) return;
        var sideText = config.yAxisOpposite
            ? _loginUserLanguageResource.right : _loginUserLanguageResource.left;
        var showValue = config.sort + ';' + sideText + ';' + config.color;
        itemsHelper.setDataAtRowProp(row, 'reportCurveConfShowValue', showValue);
        itemsHelper.setDataAtRowProp(row, 'reportCurveConf', config);

        var activeRow = parseInt(_params.selectedRow) || 0;
        if (colInfoHelper) {
            colInfoHelper.setDataAtRowProp(activeRow, 'reportCurveConfShowValue', showValue);
            colInfoHelper.setDataAtRowProp(activeRow, 'reportCurveConf', config);
            colInfoHelper.setDataAtRowProp(activeRow, 'dataChange', 1);
            colInfoHelper.refreshRowChanged(activeRow);
        }
    }

    // ================================================================
    // 保存
    // ================================================================
    function onSave() {
        if (!colInfoHelper) return;
        if (!_params.unitId) {
            mini.alert(_loginUserLanguageResource.checkOne);
            return;
        }
        var allData = colInfoHelper.getData();
        var itemList = [];
        for (var i = 0; i < allData.length; i++) {
            if (!colInfoHelper.changedRows[i]) continue;
            var item = buildItemFromRow(allData[i], i);
            if (item) itemList.push(item);
        }
        if (itemList.length === 0) {
            mini.alert(_loginUserLanguageResource.noDataChange);
            return;
        }
        var saveData = { itemList: itemList };
        var sort = parseInt(_params.selectedRow) + 1;
        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.updateWait });
        $.ajax({
            url: context + '/acquisitionUnitManagerController/grantReportUnitContentItemsPermission',
            type: 'POST',
            data: {
                unitId: _params.unitId, reportType: _params.reportType,
                calculateType: _params.calculateType, sort: sort,
                saveData: JSON.stringify(saveData)
            },
            dataType: 'json',
            success: function (result) {
                mini.unmask(document.body);
                if (result.msg === true) {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                    loadColInfoTable();
                    loadItemsTable();
                    if (window.parent && typeof window.parent.refreshReportUnitContentTable === 'function') {
                        window.parent.refreshReportUnitContentTable(_params.reportType, _params.unitClasses);
                    }
                } else {
                    mini.alert('<font color="red">' + _loginUserLanguageResource.saveFailed + '</font>');
                }
            },
            error: function () {
                mini.unmask(document.body);
                mini.alert(_loginUserLanguageResource.requestFailed);
            }
        });
    }

    // ================================================================
    // 行数据 → 提交用 item（extraData 对象行）
    // ================================================================
    function buildItemFromRow(row, idx) {
        var reportType  = _params.reportType;
        var unitClasses = _params.unitClasses;
        var item = { matrix: '0,0,0' };
        if (reportType === 1) {
            item.itemName      = row.itemName;
            item.totalType     = 0;
            item.dataSource    = row.dataSource;
            item.itemShowLevel = row.showLevel;
            item.itemSort      = idx + 1;
            item.sumSign       = (row.sumSign + '' === 'true' || row.sumSign == 1) ? '1' : '0';
            item.averageSign   = (row.averageSign + '' === 'true' || row.averageSign == 1) ? '1' : '0';
            var curveConfStr = '';
            if (isNotVal(row.reportCurveConfShowValue) && isNotVal(row.reportCurveConf)) {
                curveConfStr = (typeof row.reportCurveConf === 'string')
                    ? row.reportCurveConf : JSON.stringify(row.reportCurveConf);
            }
            item.reportCurveConf = curveConfStr;
            var st = row.curveStatType;
            if      (st === _loginUserLanguageResource.curveStatType_sum) item.curveStatType = '1';
            else if (st === _loginUserLanguageResource.curveStatType_avg) item.curveStatType = '2';
            else if (st === _loginUserLanguageResource.curveStatType_max) item.curveStatType = '3';
            else if (st === _loginUserLanguageResource.curveStatType_min) item.curveStatType = '4';
            item.dataType = row.dataType + '';
            item.itemCode = row.itemCode;
            if (item.dataType === '2' || item.dataType === 2) {
                item.itemPrec = row.prec;
                var t = row.totalType;
                if      (t === _loginUserLanguageResource.maxValue)        item.totalType = 1;
                else if (t === _loginUserLanguageResource.minValue)        item.totalType = 2;
                else if (t === _loginUserLanguageResource.avgValue)        item.totalType = 3;
                else if (t === _loginUserLanguageResource.newestValue)     item.totalType = 4;
                else if (t === _loginUserLanguageResource.oldestValue)     item.totalType = 5;
                else if (t === _loginUserLanguageResource.dailyTotalValue) item.totalType = 6;
            }
        } else {
            item.itemName      = row.itemName;
            item.totalType     = 0;
            item.dataSource    = row.dataSource;
            item.itemShowLevel = row.showLevel;
            item.itemSort      = idx + 1;
            var curveConfStr2 = '';
            if (isNotVal(row.reportCurveConfShowValue) && isNotVal(row.reportCurveConf)) {
                curveConfStr2 = (typeof row.reportCurveConf === 'string')
                    ? row.reportCurveConf : JSON.stringify(row.reportCurveConf);
            }
            item.reportCurveConf = curveConfStr2;
            item.itemCode = row.itemCode;
            item.dataType = row.dataType;
            if (item.dataType === '2' || item.dataType === 2) {
                item.itemPrec = row.prec;
                if (unitClasses === 1) {
                    item.totalType = 4;
                } else {
                    var t2 = row.totalType;
                    if      (t2 === _loginUserLanguageResource.maxValue)        item.totalType = 1;
                    else if (t2 === _loginUserLanguageResource.minValue)        item.totalType = 2;
                    else if (t2 === _loginUserLanguageResource.avgValue)        item.totalType = 3;
                    else if (t2 === _loginUserLanguageResource.newestValue)     item.totalType = 4;
                    else if (t2 === _loginUserLanguageResource.oldestValue)     item.totalType = 5;
                    else if (t2 === _loginUserLanguageResource.dailyTotalValue) item.totalType = 6;
                }
            }
        }
        return item;
    }
</script>
</body>
</html>