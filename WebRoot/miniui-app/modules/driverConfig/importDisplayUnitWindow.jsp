<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>导入显示单元</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#f5f5f5; }
        .main-container { width:100%; height:100%; display:flex; flex-direction:column; }
        .mini-toolbar { flex-shrink:0; padding:4px 8px; border-bottom:1px solid #e8e8e8; background:#fafafa; display:flex; align-items:center; flex-wrap:wrap; gap:4px; }
        .grid-title-bar {
            border-bottom: 1px solid #e8e8e8;
            padding: 4px 8px;
            background: #f5f5f5;
            font-weight: bold;
            font-size: 13px;
            color: #333;
            flex-shrink: 0;
        }
        .mini-treegrid { width:100%; height:100%; }
        /* ★ 表格外层 flex 容器：允许收缩 */
        .hot-wrapper {
            flex: 1;
            min-height: 0;
            overflow: hidden;
            padding: 4px;
            box-sizing: border-box;
        }
        /* ★ 内层 div：让 Jspreadsheet 基于它渲染 */
        .hot-inner {
            width: 100%;
            height: 100%;
            overflow: auto;
            box-sizing: border-box;
            position: relative;
        }
    </style>
</head>
<body>
<div class="main-container">
    <!-- 顶部工具栏 -->
    <div class="mini-toolbar">
        <span style="font-size:12px;color:#666;" id="uploadLabel">上传文件</span>
        <form id="uploadForm" action="<%=context%>/acquisitionUnitManagerController/uploadImportedDisplayUnitFile"
              method="post" enctype="multipart/form-data" target="uploadFrame" style="display:inline;">
            <input id="fileUpload" class="mini-htmlfile" name="file" style="width:300px;"
                   limitType="*.json" onfileselect="onFileSelect" />
            <iframe name="uploadFrame" style="display:none;"></iframe>
        </form>
        <span style="flex:1;"></span>
        <button id="saveAllBtn" class="mini-button"  plain="true" iconCls="save" onclick="onSaveAll()">保存全部</button>
    </div>

    <!-- 主体：左右 Splitter -->
    <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
        <!-- 左侧：预导入单元树 -->
        <div size="30%" showCollapseButton="true" collapseDirection="left" minSize="250">
            <div style="padding:4px;height:100%;background:#fafafa;">
                <div id="unitTree" class="mini-treegrid"
                     style="width:100%;height:100%;"
                     showTreeIcon="true"
                     treeColumn="taskname"
                     idField="id"
                     parentField="pid"
                     resultAsTree="true"
                     onbeforeload="onTreeBeforeLoad"
                     onload="onTreeLoad"
                     ondrawcell="onTreeDrawcell"
                     onnodeselect="onTreeSelect">
                </div>
            </div>
        </div>
        <!-- 右侧：上下 Splitter（采集项 + 控制项） -->
        <div size="70%" showCollapseButton="false">
            <div class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                <!-- 上半：采集项配置 -->
                <div size="50%" showCollapseButton="false">
                    <div style="padding:4px;height:100%;background:#fff;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;">
                        <div class="grid-title-bar" id="acqItemsTitle"></div>
                        <!-- ★ 外层 flex 容器 -->
                        <div class="hot-wrapper">
                            <!-- ★ 内层 100%×100% div，Jspreadsheet 在这里创建 -->
                            <div id="importAcqItemsTableDiv_id" class="hot-inner"></div>
                        </div>
                    </div>
                </div>
                <!-- 下半：控制项配置 -->
                <div size="50%" showCollapseButton="true" collapseDirection="bottom">
                    <div style="padding:4px;height:100%;background:#fff;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;">
                        <div class="grid-title-bar" id="ctrlItemsTitle"></div>
                        <!-- ★ 外层 flex 容器 -->
                        <div class="hot-wrapper">
                            <!-- ★ 内层 100%×100% div -->
                            <div id="importCtrlItemsTableDiv_id" class="hot-inner"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
    var context = '<%=context%>';
    var deviceTypeId = '';
    var deviceTypeName = '';

    var importDisplayUnitAcqItemsHelper = null;
    var importDisplayUnitCtrlItemsHelper = null;
    var currentTreeNode = null;

    // ================================================================
    // 国际化
    // ================================================================
    function initI18n() {
        document.title = _loginUserLanguageResource.importDisplayUnit;
        var uploadLabel = document.getElementById('uploadLabel');
        if (uploadLabel) uploadLabel.textContent = _loginUserLanguageResource.uploadFile;
        var saveAll = mini.get('saveAllBtn');
        if (saveAll) saveAll.setText(_loginUserLanguageResource.saveAll);
        var tree = mini.get('unitTree');
        if (tree) tree.setEmptyText(_loginUserLanguageResource.emptyMsg);
        document.getElementById('acqItemsTitle').innerText = _loginUserLanguageResource.acquisitionItemConfig;
        document.getElementById('ctrlItemsTitle').innerText = _loginUserLanguageResource.controlItemConfig;
    }

    // ================================================================
    // 接收父窗口数据
    // ================================================================
    function setData(data) {
        if (data && data.deviceTypeId) {
            deviceTypeId = data.deviceTypeId;
            deviceTypeName = data.deviceTypeName || '';
        }
    }

    // ================================================================
    // 文件上传
    // ================================================================
    function onFileSelect(e) {
        var form = document.getElementById('uploadForm');
        mini.mask({ el: document.body, html: _loginUserLanguageResource.uploadingFile || '上传中...' });
        form.submit();
        var iframe = document.getElementsByName('uploadFrame')[0];
        iframe.onload = function() {
            mini.unmask(document.body);
            try {
                var responseText = iframe.contentWindow.document.body.innerText;
                var result = JSON.parse(responseText);
                if (result && result.flag) {
                    mini.alert(_loginUserLanguageResource.loadSuccessfully);
                    var tree = mini.get('unitTree');
                    if (tree) {
                        tree.load(context + '/acquisitionUnitManagerController/getUploadedDisplayUnitTreeData');
                    }
                } else {
                    mini.alert(_loginUserLanguageResource.uploadDataError || '上传数据错误');
                }
            } catch(ex) {
                mini.alert(_loginUserLanguageResource.uploadFail || '上传失败');
            }
            iframe.onload = null;
        };
        var fileInput = document.getElementById('fileUpload');
        if (fileInput) fileInput.value = '';
    }

    // ================================================================
    // 树事件
    // ================================================================
    function onTreeBeforeLoad(e) {
        var params = e.params || {};
        params.deviceType = deviceTypeId;
        e.params = params;
    }

    function onTreeLoad(e) {
        var tree = e.sender;
        // 设置列（动态）
        var columns = [
            {
                field: 'text',
                name: 'taskname',
                header: _loginUserLanguageResource.importUnit,
                headerAlign: 'left',
                align: 'left',
                width: '40%'
            },
            {
                field: 'msg',
                header: _loginUserLanguageResource.collisionInfo,
                headerAlign: 'center',
                align: 'center',
                width: '40%'
            },
            {
                field: 'action',
                header: _loginUserLanguageResource.save,
                headerAlign: 'center',
                align: 'center',
                width: '20%'
            }
        ];
        tree.setColumns(columns);

        // 默认选中第一个可保存的显示单元节点（classes==1）
        var root = tree.getRootNode();
        if (root && root.children) {
            var targetNode = null;
            function findNode(nodes) {
                for (var i = 0; i < nodes.length; i++) {
                    var node = nodes[i];
                    if (node.classes === 1) {
                        targetNode = node;
                        return;
                    }
                    if (node.children && node.children.length > 0) {
                        findNode(node.children);
                        if (targetNode) return;
                    }
                }
            }
            findNode(root.children);
            if (targetNode) {
                setTimeout(function() {
                    tree.selectNode(targetNode);
                }, 50);
            }
        }
        // 展开所有节点
        tree.expandAll();
    }

    function onTreeDrawcell(e) {
        var field = e.field;
        var record = e.record;
        if (field === 'msg' && record.classes == 1) {
            onMsgRenderer(e);
        } else if (field === 'action' && record.classes == 1) {
            onActionRenderer(e);
        }
    }

    function onTreeSelect(e) {
        var node = e.node;
        var tree = e.sender;
        if (!node) return;
        currentTreeNode = node;
        // 根据节点类型加载配置数据
        if (node.classes === 0) {
            if (node.children && node.children.length > 0) {
                loadConfigDataByNode(tree, node.children[0]);
            } else {
                clearJspreadsheet();
            }
        } else if (node.classes === 1) {
            loadConfigDataByNode(tree, node);
        } else {
            clearJspreadsheet();
        }
    }

    function loadConfigDataByNode(tree, node) {
        // 与 ExtJS 的 CreateImportDisplayUnitAcqItemsInfoTable 参数一致
        var protocolName = node.protocol || '';
        var protocolDeviceType = node.protocolDeviceType || '';
        var acqUnit = node.acqUnit || '';
        var unitName = node.text || '';
        var calculateType = node.calculateType || 0;

        loadAcqItemsConfig(protocolName, protocolDeviceType, acqUnit, unitName, calculateType);
        loadCtrlItemsConfig(protocolName, protocolDeviceType, acqUnit, unitName, calculateType);
    }

    // ================================================================
    // 冲突信息渲染器
    // ================================================================
    function onMsgRenderer(e) {
        var record = e.record;
        var value = record.msg || '';
        var saveSign = record.saveSign;
        var color = '#DC2828';
        if (saveSign == 0) {
            color = '#000000';
        }
        e.cellStyle = 'color:' + color + ';';
        e.cellHtml = value ? '<span title="' + value + '">' + value + '</span>' : '';
    }

    // ================================================================
    // 操作列渲染器（单个保存）
    // ================================================================
    function onActionRenderer(e) {
        var record = e.record;
        if (record.classes === 1 && record.saveSign != 2) {
            var unitName = encodeURIComponent(record.text || '');
            var acqUnit = encodeURIComponent(record.acqUnit || '');
            var protocolName = encodeURIComponent(record.protocol || '');
            var protocolDeviceType = encodeURIComponent(record.protocolDeviceType || '');
            var saveSign = encodeURIComponent(record.saveSign || '');
            var msg = encodeURIComponent(record.msg || '');
            e.cellHtml = '<a href="javascript:void(0)" onclick="saveSingleUnit(\'' + unitName + '\',\'' + acqUnit + '\',\'' + protocolName + '\',\'' + protocolDeviceType + '\',\'' + saveSign + '\',\'' + msg + '\')" style="text-decoration:none;">' + (_loginUserLanguageResource.save || '保存') + '</a>';
        } else {
            e.cellHtml = '';
        }
    }

    // ================================================================
    // 加载采集项配置
    // ================================================================
    function loadAcqItemsConfig(protocolName, protocolDeviceType, acqUnit, unitName, calculateType) {
        // ★ 用内层 div 作为 Jspreadsheet 容器
        var container = document.getElementById('importAcqItemsTableDiv_id');
        if (!container) return;
        if (importDisplayUnitAcqItemsHelper) {
            if (typeof importDisplayUnitAcqItemsHelper.destroy === 'function') importDisplayUnitAcqItemsHelper.destroy();
            importDisplayUnitAcqItemsHelper = null;
        }
        container.innerHTML = '';

        // 设置标题
        var titleEl = document.getElementById('acqItemsTitle');
        if (titleEl) {
            var base = _loginUserLanguageResource.acquisitionItemConfig || '采集项配置';
            titleEl.innerText = unitName ? (unitName + '/' + base) : base;
        }

        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.loadingData || '加载中...' });
        $.ajax({
            type: 'POST',
            url: context + '/acquisitionUnitManagerController/getImportDisplayUnitItemsConfigData',
            data: {
                protocolName: protocolName,
                protocolDeviceType: protocolDeviceType,
                acqUnitName: acqUnit,
                unitName: unitName,
                calculateType: calculateType,
                type: 0
            },
            dataType: 'json',
            success: function(result) {
                mini.unmask(document.body);
                var data = result.totalRoot || [];
                if (data.length === 0) {
                    for (var i = 0; i < 30; i++) data.push({});
                }
                importDisplayUnitAcqItemsHelper = createDisplayUnitAcqItemsJspreadsheet(container, data);
            },
            error: function() {
                mini.unmask(document.body);
                mini.alert(_loginUserLanguageResource.requestFailed);
            }
        });
    }

    // ================================================================
    // 加载控制项配置
    // ================================================================
    function loadCtrlItemsConfig(protocolName, protocolDeviceType, acqUnit, unitName, calculateType) {
        // ★ 用内层 div 作为 Jspreadsheet 容器
        var container = document.getElementById('importCtrlItemsTableDiv_id');
        if (!container) return;
        if (importDisplayUnitCtrlItemsHelper) {
            if (typeof importDisplayUnitCtrlItemsHelper.destroy === 'function') importDisplayUnitCtrlItemsHelper.destroy();
            importDisplayUnitCtrlItemsHelper = null;
        }
        container.innerHTML = '';

        // 设置标题
        var titleEl = document.getElementById('ctrlItemsTitle');
        if (titleEl) {
            var base = _loginUserLanguageResource.controlItemConfig || '控制项配置';
            titleEl.innerText = unitName ? (unitName + '/' + base) : base;
        }

        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.loadingData || '加载中...' });
        $.ajax({
            type: 'POST',
            url: context + '/acquisitionUnitManagerController/getImportDisplayUnitItemsConfigData',
            data: {
                protocolName: protocolName,
                protocolDeviceType: protocolDeviceType,
                acqUnitName: acqUnit,
                unitName: unitName,
                calculateType: calculateType,
                type: 2
            },
            dataType: 'json',
            success: function(result) {
                mini.unmask(document.body);
                var data = result.totalRoot || [];
                if (data.length === 0) {
                    for (var i = 0; i < 30; i++) data.push({});
                }
                importDisplayUnitCtrlItemsHelper = createDisplayUnitCtrlItemsJspreadsheet(container, data);
            },
            error: function() {
                mini.unmask(document.body);
                mini.alert(_loginUserLanguageResource.requestFailed);
            }
        });
    }

    // ================================================================
    // 采集项配置只读 Jspreadsheet Helper（15 列，对齐 ExtJS）
    // ================================================================
    var ImportDisplayUnitAcqItemsJspreadsheetHelper = {
        createNew: function(divid) {
            var helper = {};
            helper.divid = divid;
            helper.sheet = null;
            helper.extraData = [];
            helper._resizeTimer = null;
            helper._styleTimer = null;

            helper.COL = {
                idx: 0, title: 1, dataSource: 2, unit: 3, showLevel: 4,
                realtimeData: 5, realtimeSort: 6, realtimeColor: 7, realtimeBgColor: 8, realtimeCurveConfShowValue: 9,
                historyData: 10, historySort: 11, historyColor: 12, historyBgColor: 13, historyCurveConfShowValue: 14,
                switchingValueShowType: 15
            };

            helper.val = function(v) {
                return (v === null || v === undefined) ? '' : v;
            };
            helper.isTruthy = function(v) {
                return v === true || v === 1 || v === '1' || v === 'true';
            };

            helper.to2DArray = function(data) {
                data = data || [];
                helper.extraData = data.map(function(row) {
                    row = row || {};
                    return {
                        checked: row.checked, id: row.id, realtimeOverview: row.realtimeOverview, realtimeOverviewSort: row.realtimeOverviewSort,
                        historyOverview: row.historyOverview, historyOverviewSort: row.historyOverviewSort,
                        realtimeCurveConf: row.realtimeCurveConf, historyCurveConf: row.historyCurveConf,
                        resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte,
                        bitIndex: row.bitIndex, type: row.type, code: row.code, title: row.title
                    };
                });
                return data.map(function(row) {
                    row = row || {};
                    return [
                        helper.val(row.id),
                        helper.val(row.title), helper.val(row.dataSource), helper.val(row.unit), helper.val(row.showLevel),
                        row.realtimeData ? 1 : 0, helper.val(row.realtimeSort), helper.val(row.realtimeColor), helper.val(row.realtimeBgColor), helper.val(row.realtimeCurveConfShowValue),
                        row.historyData ? 1 : 0, helper.val(row.historySort), helper.val(row.historyColor), helper.val(row.historyBgColor), helper.val(row.historyCurveConfShowValue),
                        helper.val(row.switchingValueShowType)
                    ];
                });
            };

            helper.getData = function() {
                if (!helper.sheet) return [];
                var sheetData = helper.sheet.getData();
                return sheetData.map(function(row, i) {
                    var extra = helper.extraData[i] || {};
                    return {
                        idx: row[0], title: row[1], dataSource: row[2], unit: row[3], showLevel: row[4],
                        realtimeData: helper.isTruthy(row[5]), realtimeSort: row[6], realtimeColor: row[7], realtimeBgColor: row[8], realtimeCurveConfShowValue: row[9],
                        historyData: helper.isTruthy(row[10]), historySort: row[11], historyColor: row[12], historyBgColor: row[13], historyCurveConfShowValue: row[14],
                        switchingValueShowType: row[15],
                        checked: extra.checked, id: extra.id, realtimeOverview: extra.realtimeOverview, realtimeOverviewSort: extra.realtimeOverviewSort,
                        historyOverview: extra.historyOverview, historyOverviewSort: extra.historyOverviewSort,
                        realtimeCurveConf: extra.realtimeCurveConf, historyCurveConf: extra.historyCurveConf,
                        resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
                        bitIndex: extra.bitIndex, type: extra.type, code: extra.code
                    };
                });
            };

            helper.getRowData = function(rowIndex) {
                var d = helper.getData();
                return d[rowIndex] || {};
            };

            helper.resizeColumnsToFit = function(instance, containerWidth) {
                jspFitColumns(helper, instance || helper.sheet, {
                    fixed: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true, 11: true, 12: true, 13: true, 14: true, 15: true },
                    minWidth: 200
                });
            };

            helper.applyCellBackground = function(td) {
                if (!td) return;
                td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
            };

            helper.colorRenderer = function(td, value, x, y) {
                var s = (value === null || value === undefined) ? '' : ('' + value);
                if (s.length > 0) {
                    td.style.setProperty('background-color', '#' + s, 'important');
                } else {
                    helper.applyCellBackground(td);
                }
            };

            helper.curveRenderer = function(td, value, x, y) {
                var s = (value === null || value === undefined) ? '' : ('' + value);
                var arr = s.split(';');
                if (s !== '' && arr.length === 3) {
                    td.style.setProperty('background-color', '#' + arr[2], 'important');
                } else {
                    helper.applyCellBackground(td);
                }
            };

            helper.applyStyles = function() {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                helper._styleTimer = setTimeout(function() {
                    helper._styleTimer = null;
                    if (!helper.sheet) return;
                    var rows = helper.sheet.getData();
                    for (var r = 0; r < rows.length; r++) {
                        var row = rows[r] || [];
                        for (var c = 0; c < 16; c++) {
                            var td = helper.sheet.getCell(c, r);
                            if (!td) continue;
                            td.style.setProperty('color', '#000000', 'important');
                            td.style.textAlign = 'center';
                            td.style.whiteSpace = 'nowrap';
                            td.style.overflow = 'hidden';
                            td.style.textOverflow = 'ellipsis';

                            var isSpecial = (c === 7 || c === 8 || c === 12 || c === 13 || c === 9 || c === 14);
                            var val = row[c];
                            var hasSpecialBg = isSpecial && val !== null && val !== undefined && val !== '';
                            if (!hasSpecialBg) {
                                td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
                            }
                            var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                            if (chk) chk.disabled = true;
                            if (td.classList) td.classList.add('readonly');
                            td.ondblclick = function(e) {
                                e = e || window.event;
                                if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                if (e.preventDefault) e.preventDefault();
                                return false;
                            };
                        }
                    }
                }, 50);
            };

            helper.buildColumns = function() {
                var R = _loginUserLanguageResource;
                return [
                    { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                    { type: 'text', title: R.name, width: 200, readOnly: true, align: 'center' },
                    { type: 'text', title: R.dataSource, width: 80, readOnly: true, align: 'center' },
                    { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                    { type: 'text', title: R.showLevel, width: 80, readOnly: true, align: 'center' },
                    { type: 'checkbox', title: R.dynamicData, width: 60, readOnly: true, align: 'center' },
                    { type: 'text', title: R.columnSort, width: 80, readOnly: true, align: 'center' },
                    { type: 'text', title: R.foregroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                    { type: 'text', title: R.backgroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                    { type: 'text', title: R.curveConfig, width: 180, readOnly: true, align: 'center', render: helper.curveRenderer },
                    { type: 'checkbox', title: R.historyData, width: 100, readOnly: true, align: 'center' },
                    { type: 'text', title: R.columnSort, width: 80, readOnly: true, align: 'center' },
                    { type: 'text', title: R.foregroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                    { type: 'text', title: R.backgroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                    { type: 'text', title: R.curveConfig, width: 180, readOnly: true, align: 'center', render: helper.curveRenderer },
                    { type: 'dropdown', title: R.showName, width: 100, readOnly: true, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
                ];
            };

            helper.createTable = function(data) {
                $('#' + helper.divid).empty();
                var element = document.getElementById(helper.divid);
                if (!element) return;
                var R = _loginUserLanguageResource;
                var sheetData = helper.to2DArray(data);
                var worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    contextMenu: false,
                    onload: function() {
                        helper.sheet = worksheets[0];
                        if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                        helper.applyStyles();
                        helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                    },
                    onbeforechange: function(instance, cell, x, y, value) {
                        x = parseInt(x, 10); y = parseInt(y, 10);
                        var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                        return oldValue;
                    },
                    onsort: function(instance, column, order, rows) {
                        if (!rows || !helper.extraData) return;
                        var next = [];
                        for (var i = 0; i < rows.length; i++) next.push(helper.extraData[rows[i]]);
                        helper.extraData = next;
                        helper.applyStyles();
                    },
                    worksheets: [{
                        data: sheetData,
                        nestedHeaders: [[
                            { title: '', colspan: 1 },
                            { title: '', colspan: 1 },
                            { title: '', colspan: 1 },
                            { title: '', colspan: 1 },
                            { title: '', colspan: 1 },
                            { title: R.realtimeMonitoring, colspan: 5 },
                            { title: R.historyQuery, colspan: 5 },
                            { title: '', colspan: 1 }
                        ]],
                        columns: helper.buildColumns(),
                        defaultRowHeight: 23,
                        allowInsertRow: false,
                        allowInsertColumn: false,
                        allowDeleteRow: false,
                        allowDeleteColumn: false,
                        columnSorting: true,
                        columnResize: true,
                        rowResize: true
                    }]
                });
                helper.sheet = worksheets[0];
                if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                jspAttachProtocolSheet(helper, element, worksheets[0], null);
                helper.applyStyles();
                helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
            };

            helper.setData = function(data) {
                if (helper.sheet) {
                    helper.sheet.setData(helper.to2DArray(data));
                    helper.applyStyles();
                } else {
                    helper.createTable(data);
                }
            };

            helper.destroy = function() {
                jspUnbindResize(helper);
                if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                if (helper.sheet) {
                    jspreadsheet.destroy(helper.sheet);
                    helper.sheet = null;
                }
            };

            return helper;
        }
    };

    // ================================================================
    // 控制项配置只读 Jspreadsheet Helper（7 列，对齐 ExtJS）
    // ================================================================
    var ImportDisplayUnitCtrlItemsJspreadsheetHelper = {
        createNew: function(divid) {
            var helper = {};
            helper.divid = divid;
            helper.sheet = null;
            helper.extraData = [];
            helper._resizeTimer = null;
            helper._styleTimer = null;

            helper.COL = { checked: 0, id: 1, title: 2, unit: 3, showLevel: 4, realtimeSort: 5, switchingValueShowType: 6 };

            helper.val = function(v) {
                return (v === null || v === undefined) ? '' : v;
            };
            helper.isTruthy = function(v) {
                return v === true || v === 1 || v === '1' || v === 'true';
            };

            helper.to2DArray = function(data) {
                data = data || [];
                helper.extraData = data.map(function(row) {
                    row = row || {};
                    return { resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte, bitIndex: row.bitIndex, title: row.title };
                });
                return data.map(function(row) {
                    row = row || {};
                    return [
                        row.checked ? 1 : 0, helper.val(row.id), helper.val(row.title), helper.val(row.unit),
                        helper.val(row.showLevel), helper.val(row.realtimeSort), helper.val(row.switchingValueShowType)
                    ];
                });
            };

            helper.getData = function() {
                if (!helper.sheet) return [];
                var sheetData = helper.sheet.getData();
                return sheetData.map(function(row, i) {
                    var extra = helper.extraData[i] || {};
                    return {
                        checked: helper.isTruthy(row[0]), id: row[1], title: row[2], unit: row[3],
                        showLevel: row[4], realtimeSort: row[5], switchingValueShowType: row[6],
                        resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
                        bitIndex: extra.bitIndex
                    };
                });
            };

            helper.getRowData = function(rowIndex) {
                var d = helper.getData();
                return d[rowIndex] || {};
            };

            helper.resizeColumnsToFit = function(instance, containerWidth) {
                jspFitColumns(helper, instance || helper.sheet, {
                    fixed: { 0: true, 1: true, 3: true, 4: true, 5: true, 6: true },
                    minWidth: 140
                });
            };

            helper.applyStyles = function() {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                helper._styleTimer = setTimeout(function() {
                    helper._styleTimer = null;
                    if (!helper.sheet) return;
                    var rows = helper.sheet.getData();
                    for (var r = 0; r < rows.length; r++) {
                        for (var c = 0; c < 7; c++) {
                            var td = helper.sheet.getCell(c, r);
                            if (!td) continue;
                            td.style.setProperty('color', '#000000', 'important');
                            td.style.textAlign = 'center';
                            td.style.whiteSpace = 'nowrap';
                            td.style.overflow = 'hidden';
                            td.style.textOverflow = 'ellipsis';
                            td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
                            var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                            if (chk) chk.disabled = true;
                            if (td.classList) td.classList.add('readonly');
                            td.ondblclick = function(e) {
                                e = e || window.event;
                                if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                if (e.preventDefault) e.preventDefault();
                                return false;
                            };
                        }
                    }
                }, 50);
            };

            helper.buildColumns = function() {
                var R = _loginUserLanguageResource;
                return [
                    { type: 'checkbox', title: ' ', width: 40, readOnly: true, align: 'center' },
                    { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                    { type: 'text', title: R.name, width: 140, readOnly: true, align: 'center' },
                    { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                    { type: 'text', title: R.showLevel, width: 60, readOnly: true, align: 'center' },
                    { type: 'text', title: R.columnSort, width: 60, readOnly: true, align: 'center' },
                    { type: 'dropdown', title: R.showName, width: 120, readOnly: true, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
                ];
            };

            helper.createTable = function(data) {
                $('#' + helper.divid).empty();
                var element = document.getElementById(helper.divid);
                if (!element) return;
                var R = _loginUserLanguageResource;
                var sheetData = helper.to2DArray(data);
                var worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    contextMenu: false,
                    onload: function() {
                        helper.sheet = worksheets[0];
                        if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                        helper.applyStyles();
                        helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                    },
                    onbeforechange: function(instance, cell, x, y, value) {
                        x = parseInt(x, 10); y = parseInt(y, 10);
                        var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                        return oldValue;
                    },
                    onsort: function(instance, column, order, rows) {
                        if (!rows || !helper.extraData) return;
                        var next = [];
                        for (var i = 0; i < rows.length; i++) next.push(helper.extraData[rows[i]]);
                        helper.extraData = next;
                        helper.applyStyles();
                    },
                    worksheets: [{
                        data: sheetData,
                        columns: helper.buildColumns(),
                        defaultRowHeight: 23,
                        allowInsertRow: false,
                        allowInsertColumn: false,
                        allowDeleteRow: false,
                        allowDeleteColumn: false,
                        columnSorting: true,
                        columnResize: true,
                        rowResize: true
                    }]
                });
                helper.sheet = worksheets[0];
                if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                jspAttachProtocolSheet(helper, element, worksheets[0], null);
                helper.applyStyles();
                helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
            };

            helper.setData = function(data) {
                if (helper.sheet) {
                    helper.sheet.setData(helper.to2DArray(data));
                    helper.applyStyles();
                } else {
                    helper.createTable(data);
                }
            };

            helper.destroy = function() {
                jspUnbindResize(helper);
                if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                if (helper.sheet) {
                    jspreadsheet.destroy(helper.sheet);
                    helper.sheet = null;
                }
            };

            return helper;
        }
    };

    function createDisplayUnitAcqItemsJspreadsheet(container, data) {
        var helper = ImportDisplayUnitAcqItemsJspreadsheetHelper.createNew(container.id);
        helper.createTable(data);
        return helper;
    }

    function createDisplayUnitCtrlItemsJspreadsheet(container, data) {
        var helper = ImportDisplayUnitCtrlItemsJspreadsheetHelper.createNew(container.id);
        helper.createTable(data);
        return helper;
    }

    function clearJspreadsheet() {
        if (importDisplayUnitAcqItemsHelper) {
            if (typeof importDisplayUnitAcqItemsHelper.destroy === 'function') importDisplayUnitAcqItemsHelper.destroy();
            importDisplayUnitAcqItemsHelper = null;
        }
        if (importDisplayUnitCtrlItemsHelper) {
            if (typeof importDisplayUnitCtrlItemsHelper.destroy === 'function') importDisplayUnitCtrlItemsHelper.destroy();
            importDisplayUnitCtrlItemsHelper = null;
        }
        var acq = document.getElementById('importAcqItemsTableDiv_id');
        if (acq) acq.innerHTML = '';
        var ctrl = document.getElementById('importCtrlItemsTableDiv_id');
        if (ctrl) ctrl.innerHTML = '';
    }

    // ================================================================
    // 单个保存
    // ================================================================
    function saveSingleUnit(unitName, acqUnit, protocolName, protocolDeviceType, saveSign, msg) {
        unitName = decodeURIComponent(unitName);
        acqUnit = decodeURIComponent(acqUnit);
        protocolName = decodeURIComponent(protocolName);
        protocolDeviceType = decodeURIComponent(protocolDeviceType);
        saveSign = decodeURIComponent(saveSign);
        msg = decodeURIComponent(msg);
        if (parseInt(saveSign) > 0) {
            mini.confirm(msg, _loginUserLanguageResource.confirm, function(action) {
                if (action == 'ok') {
                    doSaveSingleUnit(unitName, acqUnit, protocolName, protocolDeviceType);
                }
            });
        } else {
            doSaveSingleUnit(unitName, acqUnit, protocolName, protocolDeviceType);
        }
    }

    function doSaveSingleUnit(unitName, acqUnit, protocolName, protocolDeviceType) {
        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.savingData });
        $.ajax({
            url: context + '/acquisitionUnitManagerController/saveSingelImportedDisplayUnit',
            type: 'POST',
            data: {
                unitName: unitName,
                acqUnit: acqUnit,
                protocolName: protocolName,
                protocolDeviceType: protocolDeviceType
            },
            dataType: 'json',
            success: function(result) {
                mini.unmask(document.body);
                if (result.success) {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                    var tree = mini.get('unitTree');
                    if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedDisplayUnitTreeData');
                    if (window.parent && window.parent.refreshDisplayUnitList) {
                        window.parent.refreshDisplayUnitList();
                    }
                } else {
                    mini.alert('<font color="red">' + _loginUserLanguageResource.saveFailed + '</font>');
                }
            },
            error: function() {
                mini.unmask(document.body);
                mini.alert(_loginUserLanguageResource.requestFailed);
            }
        });
    }

    // ================================================================
    // 保存全部
    // ================================================================
    function onSaveAll() {
        var tree = mini.get('unitTree');
        var root = tree.getRootNode();
        var unitNames = [];
        function collect(node) {
            if (node.classes === 1 && node.saveSign !== 2) {
                unitNames.push(node.text);
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    collect(node.children[i]);
                }
            }
        }
        if (root && root.children) {
            for (var i = 0; i < root.children.length; i++) {
                collect(root.children[i]);
            }
        }
        if (unitNames.length === 0) {
            mini.alert(_loginUserLanguageResource.checkOne);
            return;
        }
        mini.confirm(_loginUserLanguageResource.confirmOperation, _loginUserLanguageResource.confirm, function(action) {
            if (action == 'ok') {
                var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.savingData });
                $.ajax({
                    url: context + '/acquisitionUnitManagerController/saveAllImportedDisplayUnit',
                    type: 'POST',
                    data: {
                        unitName: unitNames.join(',')
                    },
                    dataType: 'json',
                    success: function(result) {
                        mini.unmask(document.body);
                        if (result.success) {
                            mini.alert(_loginUserLanguageResource.savedSuccessfully);
                            var tree = mini.get('unitTree');
                            if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedDisplayUnitTreeData');
                            if (window.parent && window.parent.refreshDisplayUnitList) {
                                window.parent.refreshDisplayUnitList();
                            }
                        } else {
                            mini.alert('<font color="red">' + _loginUserLanguageResource.saveFailed + '</font>');
                        }
                    },
                    error: function() {
                        mini.unmask(document.body);
                        mini.alert(_loginUserLanguageResource.requestFailed);
                    }
                });
            }
        });
    }

    // ================================================================
    // 页面初始化
    // ================================================================
    $(document).ready(function() {
        mini.parse();
        initI18n();
    });
</script>
</body>
</html>