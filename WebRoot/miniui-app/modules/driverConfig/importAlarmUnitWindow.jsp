<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>导入报警单元</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#f5f5f5; }
        .main-container { width:100%; height:100%; display:flex; flex-direction:column; }
        .mini-toolbar { flex-shrink:0; padding:4px 8px; border-bottom:1px solid #e8e8e8; background:#fafafa; display:flex; align-items:center; flex-wrap:wrap; gap:4px; }
        .mini-treegrid { width:100%; height:100%; }
        /* 表格外层 flex 容器 */
        .hot-wrapper {
            flex: 1;
            min-height: 0;
            overflow: hidden;
            padding: 4px;
            box-sizing: border-box;
        }
        /* 内层 100%×100% div，Jspreadsheet 在这里创建 */
        .hot-inner {
            width: 100%;
            height: 100%;
            overflow: auto;
            box-sizing: border-box;
            position: relative;
        }
        .tab-pad { padding:4px;height:100%;background:#fff;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box; }
    </style>
</head>
<body>
<div class="main-container">
    <!-- 顶部工具栏 -->
    <div class="mini-toolbar">
        <span style="font-size:12px;color:#666;" id="uploadLabel"></span>
        <form id="uploadForm"
              action="<%=context%>/acquisitionUnitManagerController/uploadImportedAlarmUnitFile"
              method="post" enctype="multipart/form-data" target="uploadFrame" style="display:inline;">
            <input id="fileUpload" class="mini-htmlfile" name="file" style="width:300px;"
                   limitType="*.json" onfileselect="onFileSelect" />
            <iframe name="uploadFrame" style="display:none;"></iframe>
        </form>
        <span style="flex:1;"></span>
        <button id="saveAllBtn" class="mini-button"  plain="true" iconCls="save" onclick="onSaveAll()"></button>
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

        <!-- 右侧：报警类型 Tabs（顺序与报警单元配置一致） -->
        <div size="70%" showCollapseButton="false">
            <div style="padding:4px;height:100%;background:#fff;">
                <div id="alarmConfigSubTabs" class="mini-tabs"
                     style="width:100%;height:100%;" tabPosition="top"
                     onactivechanged="onAlarmConfigTabChanged">

                    <!-- ① 功图工况 FESDiagram -->
                    <div title="" name="fes" style="height:100%;">
                        <div class="tab-pad">
                            <div class="hot-wrapper"><div id="importAlarmFESTableDiv_id" class="hot-inner"></div></div>
                        </div>
                    </div>

                    <!-- ② 通信状态 CommStatus -->
                    <div title="" name="comm" style="height:100%;">
                        <div class="tab-pad">
                            <div class="hot-wrapper"><div id="importAlarmCommTableDiv_id" class="hot-inner"></div></div>
                        </div>
                    </div>

                    <!-- ③ 运行状态 RunStatus -->
                    <div title="" name="run" style="height:100%;">
                        <div class="tab-pad">
                            <div class="hot-wrapper"><div id="importAlarmRunTableDiv_id" class="hot-inner"></div></div>
                        </div>
                    </div>

                    <!-- ④ 数值量 Numeric -->
                    <div title="" name="numeric" style="height:100%;">
                        <div class="tab-pad">
                            <div class="hot-wrapper"><div id="importAlarmNumericTableDiv_id" class="hot-inner"></div></div>
                        </div>
                    </div>

                    <!-- ⑤ 枚举量 Enum -->
                    <div title="" name="enum" style="height:100%;">
                        <div class="tab-pad">
                            <div class="hot-wrapper"><div id="importAlarmEnumTableDiv_id" class="hot-inner"></div></div>
                        </div>
                    </div>

                    <!-- ⑥ 开关量 Switching -->
                    <div title="" name="switching" style="height:100%;">
                        <div class="tab-pad">
                            <div class="hot-wrapper"><div id="importAlarmSwitchTableDiv_id" class="hot-inner"></div></div>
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
    var currentTreeNode = null;
    
    var isInitializing = true;

    // 各表格的 Helper 实例
    var importAlarmUnitConfigNumItemsJspreadsheetHelper = null;
    var importAlarmUnitConfigSwitchItemsJspreadsheetHelper = null;
    var importAlarmUnitConfigEnumItemsJspreadsheetHelper = null;
    var importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper = null;
    var importAlarmUnitConfigRunStatusItemsJspreadsheetHelper = null;
    var importAlarmUnitConfigCommStatusItemsJspreadsheetHelper = null;

    // ================================================================
    // 初始化 / 父窗口调用 / 文件上传（迁移时曾整段遗漏，导致
    // initI18n / setData / onFileSelect / onAlarmConfigTabChanged 未定义）
    // ================================================================
    function initI18n() {
        document.title = _loginUserLanguageResource.importAlarmUnit;
        var uploadLabel = document.getElementById('uploadLabel');
        if (uploadLabel) uploadLabel.textContent = _loginUserLanguageResource.uploadFile;
        var saveAll = mini.get('saveAllBtn');
        if (saveAll) saveAll.setText(_loginUserLanguageResource.saveAll);
        var tree = mini.get('unitTree');
        if (tree) tree.setEmptyText(_loginUserLanguageResource.emptyMsg);

        var tabs = mini.get('alarmConfigSubTabs');
        if (tabs) {
            var ts = tabs.getTabs();
            if (ts && ts.length >= 6) {
                tabs.updateTab(ts[0], { title: _loginUserLanguageResource.FESDiagramResultAlarm });
                tabs.updateTab(ts[1], { title: _loginUserLanguageResource.commStatus });
                tabs.updateTab(ts[2], { title: _loginUserLanguageResource.runStatus });
                tabs.updateTab(ts[3], { title: _loginUserLanguageResource.numericValue });
                tabs.updateTab(ts[4], { title: _loginUserLanguageResource.enumValue });
                tabs.updateTab(ts[5], { title: _loginUserLanguageResource.switchingValue });

                var onlyMonitor = (typeof _onlyMonitor !== 'undefined') ? _onlyMonitor : false;
                if (onlyMonitor) {
                    tabs.updateTab(ts[0], { visible: false });
                    tabs.activeTab(ts[1]);
                } else {
                    tabs.activeTab(ts[0]);
                }
            }
        }
    }

    function setData(data) {
        if (data) {
            deviceTypeId = data.deviceTypeId || '';
            deviceTypeName = data.deviceTypeName || '';
        }
    }

    function onFileSelect(e) {
        var form = document.getElementById('uploadForm');
        mini.mask({ el: document.body, html: _loginUserLanguageResource.uploadingFile });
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
                    if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedAlarmUnitTreeData');
                } else {
                    mini.alert(_loginUserLanguageResource.uploadDataError);
                }
            } catch(ex) {
                mini.alert(_loginUserLanguageResource.uploadFail);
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
        var columns = [
            { field: 'text', name: 'taskname', header: _loginUserLanguageResource.importUnit,
              headerAlign: 'left', align: 'left', width: '40%' },
            { field: 'msg', header: _loginUserLanguageResource.collisionInfo,
              headerAlign: 'center', align: 'center', width: '40%' },
            { field: 'action', header: _loginUserLanguageResource.save,
              headerAlign: 'center', align: 'center', width: '20%' }
        ];
        tree.setColumns(columns);

        var root = tree.getRootNode();
        if (root && root.children) {
            var targetNode = null;
            function findNode(nodes) {
                for (var i = 0; i < nodes.length; i++) {
                    var node = nodes[i];
                    if (node.classes === 1) { targetNode = node; return; }
                    if (node.children && node.children.length > 0) {
                        findNode(node.children);
                        if (targetNode) return;
                    }
                }
            }
            findNode(root.children);
            if (targetNode) {
                setTimeout(function() { tree.selectNode(targetNode); }, 50);
            }
        }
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
        if (!node) return;
        currentTreeNode = node;
        if (node.classes === 0) {
            if (node.children && node.children.length > 0) {
                loadConfigDataByNode(node.children[0]);
            } else {
                clearAllJspreadsheet();
            }
        } else if (node.classes === 1) {
            loadConfigDataByNode(node);
        } else {
            clearAllJspreadsheet();
        }
    }

    function onMsgRenderer(e) {
        var record = e.record;
        var value = record.msg || '';
        var saveSign = record.saveSign;
        var color = (saveSign == 0) ? '#000000' : '#DC2828';
        e.cellStyle = 'color:' + color + ';';
        e.cellHtml = value ? '<span title="' + value + '">' + value + '</span>' : '';
    }

    function onActionRenderer(e) {
        var record = e.record;
        if (record.classes === 1 && record.saveSign != 2) {
            var unitName = encodeURIComponent(record.text || '');
            var protocolName = encodeURIComponent(record.protocol || '');
            var protocolDeviceType = encodeURIComponent(record.protocolDeviceType || '');
            var saveSign = encodeURIComponent(record.saveSign || '');
            var msg = encodeURIComponent(record.msg || '');
            e.cellHtml = '<a href="javascript:void(0)" onclick="saveSingleUnit(\'' + unitName + '\',\'' + protocolName + '\',\'' + protocolDeviceType + '\',\'' + saveSign + '\',\'' + msg + '\')" style="text-decoration:none;">' + (_loginUserLanguageResource.save || '保存') + '</a>';
        } else {
            e.cellHtml = '';
        }
    }

    function loadConfigDataByNode(node) {
        var tabs = mini.get('alarmConfigSubTabs');
        if (!tabs) return;
        var active = tabs.getActiveTab();
        if (!active) return;
        loadAlarmConfigByType(active.name, node);
    }

    function onAlarmConfigTabChanged(e) {
        if (isInitializing) return;
        if (!currentTreeNode) return;
        if (currentTreeNode.classes !== 1) return;
        var tabs = e.sender;
        var active = tabs.getActiveTab();
        if (!active) return;
        loadAlarmConfigByType(active.name, currentTreeNode);
    }

    function loadAlarmConfigByType(type, node) {
        if (!node) return;
        var protocolName = node.protocol || '';
        var protocolDeviceType = node.protocolDeviceType || '';
        var unitName = node.text || '';
        var calculateType = node.calculateType || 0;
        if (type === 'fes') {
            loadFESConfig(protocolName, protocolDeviceType, unitName, calculateType);
        } else if (type === 'comm') {
            loadCommConfig(protocolName, protocolDeviceType, unitName, calculateType);
        } else if (type === 'run') {
            loadRunConfig(protocolName, protocolDeviceType, unitName, calculateType);
        } else if (type === 'numeric') {
            loadNumericConfig(protocolName, protocolDeviceType, unitName, calculateType);
        } else if (type === 'enum') {
            loadEnumConfig(protocolName, protocolDeviceType, unitName, calculateType);
        } else if (type === 'switching') {
            loadSwitchConfig(protocolName, protocolDeviceType, unitName, calculateType);
        }
    }

    // ================================================================
    // 通用只读 Jspreadsheet Helper
    // ================================================================
    var GenericImportAlarmUnitJspreadsheetHelper = {
        createNew: function(divid, columns) {
            var helper = {};
            helper.divid = divid;
            helper.sheet = null;
            helper.columns = columns;
            helper._resizeTimer = null;
            helper._styleTimer = null;

            helper.resizeColumnsToFit = function(instance) {
                jspFitColumns(helper, instance || helper.sheet, { minWidth: 60 });
            };

            helper.applyStyles = function() {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                helper._styleTimer = setTimeout(function() {
                    helper._styleTimer = null;
                    if (!helper.sheet) return;
                    var rows = helper.sheet.getData();
                    for (var r = 0; r < rows.length; r++) {
                        for (var c = 0; c < helper.columns.length; c++) {
                            var td = helper.sheet.getCell(c, r);
                            if (!td) continue;
                            td.style.setProperty('color', '#000000', 'important');
                            td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
                            td.style.textAlign = 'center';
                            td.style.whiteSpace = 'nowrap';
                            td.style.overflow = 'hidden';
                            td.style.textOverflow = 'ellipsis';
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

            helper.toRows = function(data) {
                data = data || [];
                var rows = data.map(function(row) {
                    return helper.columns.map(function(col) {
                        var v = row[col.data];
                        return (v === undefined || v === null) ? '' : v;
                    });
                });
                if (rows.length === 0) {
                    for (var i = 0; i < 30; i++) rows.push(new Array(helper.columns.length).fill(''));
                }
                return rows;
            };

            helper.createTable = function(data) {
                $('#' + helper.divid).empty();
                var element = document.getElementById(helper.divid);
                if (!element) return;
                var cols = helper.columns.map(function(col) {
                    var c = {};
                    for (var k in col) c[k] = col[k];
                    c.readOnly = true;
                    return c;
                });
                var worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    contextMenu: false,
                    onload: function() {
                        helper.sheet = worksheets[0];
                        if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                        helper.applyStyles();
                        helper.resizeColumnsToFit(worksheets[0]);
                    },
                    onbeforechange: function(instance, cell, x, y, value) {
                        x = parseInt(x, 10); y = parseInt(y, 10);
                        var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                        if (oldValue === null || oldValue === undefined) oldValue = '';
                        return oldValue;
                    },
                    worksheets: [{
                        data: helper.toRows(data),
                        columns: cols,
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
                helper.resizeColumnsToFit(helper.sheet);
            };

            helper.destroy = function() {
                jspUnbindResize(helper);
                if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            };

            return helper;
        }
    };

    // ================================================================
    // 通用加载函数：请求后端 + 创建只读 Jspreadsheet
    // ================================================================
    function loadAlarmConfigData(alarmType, protocolName, protocolDeviceType, unitName, calculateType, containerId, columns, getHelper, setHelper) {
        var helper = getHelper();
        if (helper) { helper.destroy(); setHelper(null); }
        var container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';
        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.loadingData });
        $.ajax({
            type: 'POST',
            url: context + '/acquisitionUnitManagerController/getImportAlarmUnitItemsData',
            data: {
                protocolName: protocolName, protocolDeviceType: protocolDeviceType,
                unitName: unitName, alarmType: alarmType, calculateType: calculateType
            },
            dataType: 'json',
            success: function(result) {
                mini.unmask(document.body);
                var data = result.totalRoot || [];
                var h = GenericImportAlarmUnitJspreadsheetHelper.createNew(containerId, columns);
                h.createTable(data);
                setHelper(h);
            },
            error: function() { mini.unmask(document.body); mini.alert(_loginUserLanguageResource.requestFailed); }
        });
    }

    function _alarmImportTitle(unitName, suffix) {
        return unitName ? (unitName + '/' + suffix) : suffix;
    }

    // ① 功图工况 FES
    function loadFESConfig(protocolName, protocolDeviceType, unitName, calculateType) {
        var R = _loginUserLanguageResource;
        var cols = [
            { type: 'text', title: R.idx, data: 'id', width: 50, readOnly: true },
            { type: 'text', title: R.name, data: 'title', width: 100, readOnly: true },
            { type: 'text', title: R.delay + '(s)', data: 'delay', width: 100, readOnly: true },
            { type: 'text', title: R.retriggerTime + '(s)', data: 'retriggerTime', width: 100, readOnly: true },
            { type: 'text', title: R.alarmLevel, data: 'alarmLevel', width: 120, readOnly: true },
            { type: 'text', title: R.alarmSign, data: 'alarmSign', width: 120, readOnly: true },
            { type: 'text', title: R.isSendMessage, data: 'isSendMessage', width: 120, readOnly: true },
            { type: 'text', title: R.isSendEmail, data: 'isSendMail', width: 120, readOnly: true }
        ];
        loadAlarmConfigData(4, protocolName, protocolDeviceType, unitName, calculateType, 'importAlarmFESTableDiv_id', cols,
            function() { return importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper; },
            function(h) { importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper = h; });
    }

    // ② 通信状态
    function loadCommConfig(protocolName, protocolDeviceType, unitName, calculateType) {
        loadSimpleImport(3, protocolName, protocolDeviceType, unitName, calculateType, 'importAlarmCommTableDiv_id',
            function() { return importAlarmUnitConfigCommStatusItemsJspreadsheetHelper; },
            function(h) { importAlarmUnitConfigCommStatusItemsJspreadsheetHelper = h; });
    }

    // ③ 运行状态
    function loadRunConfig(protocolName, protocolDeviceType, unitName, calculateType) {
        loadSimpleImport(6, protocolName, protocolDeviceType, unitName, calculateType, 'importAlarmRunTableDiv_id',
            function() { return importAlarmUnitConfigRunStatusItemsJspreadsheetHelper; },
            function(h) { importAlarmUnitConfigRunStatusItemsJspreadsheetHelper = h; });
    }

    function loadSimpleImport(type, protocolName, protocolDeviceType, unitName, calculateType, divId, getHelper, setHelper) {
        var R = _loginUserLanguageResource;
        var cols = [
            { type: 'text', title: R.idx, data: 'id', width: 50, readOnly: true },
            { type: 'text', title: R.name, data: 'title', width: 100, readOnly: true },
            { type: 'text', title: R.delay + '(s)', data: 'delay', width: 100, readOnly: true },
            { type: 'text', title: R.retriggerTime + '(s)', data: 'retriggerTime', width: 100, readOnly: true },
            { type: 'text', title: R.alarmLevel, data: 'alarmLevel', width: 120, readOnly: true },
            { type: 'text', title: R.alarmSign, data: 'alarmSign', width: 120, readOnly: true },
            { type: 'text', title: R.isSendMessage, data: 'isSendMessage', width: 120, readOnly: true },
            { type: 'text', title: R.isSendEmail, data: 'isSendMail', width: 120, readOnly: true }
        ];
        loadAlarmConfigData(type, protocolName, protocolDeviceType, unitName, calculateType, divId, cols, getHelper, setHelper);
    }

    // ④ 数值量
    function loadNumericConfig(protocolName, protocolDeviceType, unitName, calculateType) {
        var R = _loginUserLanguageResource;
        var cols = [
            { type: 'text', title: R.idx, data: 'id', width: 50, readOnly: true },
            { type: 'text', title: R.name, data: 'title', width: 120, readOnly: true },
            { type: 'text', title: R.unit, data: 'unit', width: 80, readOnly: true },
            { type: 'text', title: R.dataSource, data: 'dataSource', width: 80, readOnly: true },
            { type: 'text', title: R.upperLimit, data: 'upperLimit', width: 80, readOnly: true },
            { type: 'text', title: R.lowerLimit, data: 'lowerLimit', width: 80, readOnly: true },
            { type: 'text', title: R.hystersis, data: 'hystersis', width: 80, readOnly: true },
            { type: 'text', title: R.delay + '(s)', data: 'delay', width: 100, readOnly: true },
            { type: 'text', title: R.retriggerTime + '(s)', data: 'retriggerTime', width: 100, readOnly: true },
            { type: 'text', title: R.alarmLevel, data: 'alarmLevel', width: 120, readOnly: true },
            { type: 'text', title: R.alarmSign, data: 'alarmSign', width: 120, readOnly: true },
            { type: 'text', title: R.isSendMessage, data: 'isSendMessage', width: 120, readOnly: true },
            { type: 'text', title: R.isSendEmail, data: 'isSendMail', width: 120, readOnly: true }
        ];
        loadAlarmConfigData(2, protocolName, protocolDeviceType, unitName, calculateType, 'importAlarmNumericTableDiv_id', cols,
            function() { return importAlarmUnitConfigNumItemsJspreadsheetHelper; },
            function(h) { importAlarmUnitConfigNumItemsJspreadsheetHelper = h; });
    }

    // ⑤ 枚举量
    function loadEnumConfig(protocolName, protocolDeviceType, unitName, calculateType) {
        var R = _loginUserLanguageResource;
        var cols = [
            { type: 'text', title: R.idx, data: 'id', width: 50, readOnly: true },
            { type: 'text', title: R.value, data: 'value', width: 50, readOnly: true },
            { type: 'text', title: R.meaning, data: 'meaning', width: 120, readOnly: true },
            { type: 'text', title: R.delay + '(s)', data: 'delay', width: 100, readOnly: true },
            { type: 'text', title: R.retriggerTime + '(s)', data: 'retriggerTime', width: 100, readOnly: true },
            { type: 'text', title: R.alarmLevel, data: 'alarmLevel', width: 120, readOnly: true },
            { type: 'text', title: R.alarmSign, data: 'alarmSign', width: 120, readOnly: true },
            { type: 'text', title: R.isSendMessage, data: 'isSendMessage', width: 120, readOnly: true },
            { type: 'text', title: R.isSendEmail, data: 'isSendMail', width: 120, readOnly: true }
        ];
        loadAlarmConfigData(1, protocolName, protocolDeviceType, unitName, calculateType, 'importAlarmEnumTableDiv_id', cols,
            function() { return importAlarmUnitConfigEnumItemsJspreadsheetHelper; },
            function(h) { importAlarmUnitConfigEnumItemsJspreadsheetHelper = h; });
    }

    // ⑥ 开关量
    function loadSwitchConfig(protocolName, protocolDeviceType, unitName, calculateType) {
        var R = _loginUserLanguageResource;
        var cols = [
            { type: 'text', title: R.idx, data: 'id', width: 50, readOnly: true },
            { type: 'text', title: R.bit, data: 'bitIndex', width: 50, readOnly: true },
            { type: 'text', title: R.meaning, data: 'meaning', width: 120, readOnly: true },
            { type: 'text', title: R.switchItemAlarmValue, data: 'value', width: 80, readOnly: true },
            { type: 'text', title: R.delay + '(s)', data: 'delay', width: 100, readOnly: true },
            { type: 'text', title: R.retriggerTime + '(s)', data: 'retriggerTime', width: 100, readOnly: true },
            { type: 'text', title: R.alarmLevel, data: 'alarmLevel', width: 120, readOnly: true },
            { type: 'text', title: R.alarmSign, data: 'alarmSign', width: 120, readOnly: true },
            { type: 'text', title: R.isSendMessage, data: 'isSendMessage', width: 120, readOnly: true },
            { type: 'text', title: R.isSendEmail, data: 'isSendMail', width: 120, readOnly: true }
        ];
        loadAlarmConfigData(0, protocolName, protocolDeviceType, unitName, calculateType, 'importAlarmSwitchTableDiv_id', cols,
            function() { return importAlarmUnitConfigSwitchItemsJspreadsheetHelper; },
            function(h) { importAlarmUnitConfigSwitchItemsJspreadsheetHelper = h; });
    }

    // ================================================================
    // 清空全部 Jspreadsheet
    // ================================================================
    function clearAllJspreadsheet() {
        var helpers = [
            importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper,
            importAlarmUnitConfigCommStatusItemsJspreadsheetHelper,
            importAlarmUnitConfigRunStatusItemsJspreadsheetHelper,
            importAlarmUnitConfigNumItemsJspreadsheetHelper,
            importAlarmUnitConfigEnumItemsJspreadsheetHelper,
            importAlarmUnitConfigSwitchItemsJspreadsheetHelper
        ];
        for (var i = 0; i < helpers.length; i++) {
            if (helpers[i] && helpers[i].destroy) helpers[i].destroy();
        }
        importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper = null;
        importAlarmUnitConfigCommStatusItemsJspreadsheetHelper = null;
        importAlarmUnitConfigRunStatusItemsJspreadsheetHelper = null;
        importAlarmUnitConfigNumItemsJspreadsheetHelper = null;
        importAlarmUnitConfigEnumItemsJspreadsheetHelper = null;
        importAlarmUnitConfigSwitchItemsJspreadsheetHelper = null;
        var ids = ['importAlarmFESTableDiv_id', 'importAlarmCommTableDiv_id',
            'importAlarmRunTableDiv_id', 'importAlarmNumericTableDiv_id',
            'importAlarmEnumTableDiv_id', 'importAlarmSwitchTableDiv_id'];
        for (var j = 0; j < ids.length; j++) {
            var el = document.getElementById(ids[j]);
            if (el) el.innerHTML = '';
        }
    }

    // ================================================================
    function saveSingleUnit(unitName, protocolName, protocolDeviceType, saveSign, msg) {
        unitName = decodeURIComponent(unitName);
        protocolName = decodeURIComponent(protocolName);
        protocolDeviceType = decodeURIComponent(protocolDeviceType);
        saveSign = decodeURIComponent(saveSign);
        msg = decodeURIComponent(msg);
        if (parseInt(saveSign) > 0) {
            mini.confirm(msg, _loginUserLanguageResource.confirm, function(action) {
                if (action == 'ok') {
                    doSaveSingleUnit(unitName, protocolName, protocolDeviceType);
                }
            });
        } else {
            doSaveSingleUnit(unitName, protocolName, protocolDeviceType);
        }
    }
    
    function doSaveSingleUnit(unitName, protocolName, protocolDeviceType) {
        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.savingData });
        $.ajax({
            url: context + '/acquisitionUnitManagerController/saveSingelImportedAlarmUnit',
            type: 'POST',
            data: {
                unitName: unitName,
                protocolName: protocolName,
                protocolDeviceType: protocolDeviceType
            },
            dataType: 'json',
            success: function(result) {
                mini.unmask(document.body);
                if (result.success) {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                    var tree = mini.get('unitTree');
                    if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedAlarmUnitTreeData');
                    if (window.parent && window.parent.refreshAlarmUnitList) {
                        window.parent.refreshAlarmUnitList();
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
    // 全部保存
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
                    url: context + '/acquisitionUnitManagerController/saveAllImportedAlarmUnit',
                    type: 'POST',
                    data: { unitName: unitNames.join(',') },
                    dataType: 'json',
                    success: function(result) {
                        mini.unmask(document.body);
                        if (result.success) {
                            mini.alert(_loginUserLanguageResource.savedSuccessfully);
                            var tree = mini.get('unitTree');
                            if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedAlarmUnitTreeData');
                            if (window.parent && window.parent.refreshAlarmUnitList) {
                                window.parent.refreshAlarmUnitList();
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
        
        setTimeout(function() { isInitializing = false; }, 500);
    });
</script>
</body>
</html>