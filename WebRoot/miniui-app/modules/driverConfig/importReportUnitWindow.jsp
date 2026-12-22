<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>导入报表单元</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#f5f5f5; }
        .main-container { width:100%; height:100%; display:flex; flex-direction:column; }
        .mini-toolbar { flex-shrink:0; padding:4px 8px; border-bottom:1px solid #e8e8e8;
                        background:#fafafa; display:flex; align-items:center; flex-wrap:wrap; gap:4px; }
        .hot-wrapper {width:100%; height:100%;  }
        .hot-inner { width:100%; height:100%; overflow:auto; box-sizing:border-box; position:relative; }
        .tab-pad { padding:2px; height:100%; background:#fff; display:flex; flex-direction:column; overflow:hidden; }
        .mini-tabs-body, .mini-tab-body { padding:0 !important; margin:0 !important; overflow:hidden !important; }
    </style>
</head>
<body>
<div class="main-container">
    <!-- 工具栏 -->
    <div class="mini-toolbar">
        <span style="font-size:12px;color:#666;" id="uploadLabel"></span>
        <form id="uploadForm"
              action="<%=context%>/acquisitionUnitManagerController/uploadImportedReportUnitFile"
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
        <div size="25%" showCollapseButton="true" collapseDirection="left" minSize="220">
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

        <!-- 右侧：多级 Tabs -->
        <div size="75%" showCollapseButton="false">
            <div style="padding:2px;height:100%;background:#fff;">
                <div id="reportUnitTabs" class="mini-tabs" tabPosition="top" activeIndex="0"
                     style="width:100%;height:100%;" onactivechanged="onMainTabChanged">

                    <!-- ============ 一级 Tab 1：单井报表 ============ -->
                    <div title="" name="singleWell" style="height:100%;">
                        <div id="singleWellSubTabs" class="mini-tabs" tabPosition="top" activeIndex="0"
                             style="width:100%;height:100%;" onactivechanged="onSubTabChanged">

                            <!-- 时报表 -->
                            <div title="" name="hourly" style="height:100%;">
                                <div class="tab-pad">
                                    <div class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                                        <div size="50%" showCollapseButton="false">
                                            <div class="mini-panel" id="hourlyTemplatePanel" title=""
                                                 style="width:100%;height:100%;" showCloseButton="false"
                                                 showCollapseButton="false" bodyStyle="padding:0;">
                                                <div class="hot-wrapper">
                                                    <div id="hourlyTemplateContainer" class="hot-inner"></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div size="50%" showCollapseButton="true">
                                            <div class="mini-panel" id="hourlyContentPanel" title=""
                                                 style="width:100%;height:100%;" showCloseButton="false"
                                                 showCollapseButton="false" bodyStyle="padding:0;">
                                                <div class="hot-wrapper">
                                                    <div id="hourlyContentContainer" class="hot-inner"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 日报表 -->
                            <div title="" name="daily" style="height:100%;">
                                <div class="tab-pad">
                                    <div class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                                        <div size="45%" showCollapseButton="false">
                                            <div class="mini-panel" id="dailyTemplatePanel" title=""
                                                 style="width:100%;height:100%;" showCloseButton="false"
                                                 showCollapseButton="false" bodyStyle="padding:0;">
                                                <div class="hot-wrapper">
                                                    <div id="dailyTemplateContainer" class="hot-inner"></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div size="55%" showCollapseButton="true">
                                            <div class="mini-panel" id="dailyContentPanel" title=""
                                                 style="width:100%;height:100%;" showCloseButton="false"
                                                 showCollapseButton="false" bodyStyle="padding:0;">
                                                <div class="hot-wrapper">
                                                    <div id="dailyContentContainer" class="hot-inner"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    <!-- ============ 一级 Tab 2：区域报表 ============ -->
                    <div title="" name="area" style="height:100%;">
                        <div class="tab-pad">
                            <div class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                                <div size="50%" showCollapseButton="false">
                                    <div class="mini-panel" id="areaTemplatePanel" title=""
                                         style="width:100%;height:100%;" showCloseButton="false"
                                         showCollapseButton="false" bodyStyle="padding:0;">
                                        <div class="hot-wrapper">
                                            <div id="areaTemplateContainer" class="hot-inner"></div>
                                        </div>
                                    </div>
                                </div>
                                <div size="50%" showCollapseButton="true">
                                    <div class="mini-panel" id="areaContentPanel" title=""
                                         style="width:100%;height:100%;" showCloseButton="false"
                                         showCollapseButton="false" bodyStyle="padding:0;">
                                        <div class="hot-wrapper">
                                            <div id="areaContentContainer" class="hot-inner"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
</div>

<script>
    // ================================================================
    // 上下文
    // ================================================================
    var context = '<%=context%>';
    var deviceTypeId = '';
    var deviceTypeName = '';
    var currentTreeNode = null;
    var isInitializing = true;

    // 6 个 Jspreadsheet Helper 实例
    var importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper = null;
    var importReportUnitSingleWellDailyReportContentJspreadsheetHelper = null;
    var importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper = null;
    var importReportUnitSingleWellRangeReportContentJspreadsheetHelper = null;
    var importReportUnitProductionTemplateJspreadsheetHelper = null;
    var importReportUnitProductionReportContentJspreadsheetHelper = null;



    // ================================================================
    // 国际化
    // ================================================================
    function initI18n() {
        document.title = _loginUserLanguageResource.importReportUnit;
        var uploadLabel = document.getElementById('uploadLabel');
        if (uploadLabel) uploadLabel.textContent = _loginUserLanguageResource.uploadFile;
        var saveAll = mini.get('saveAllBtn');
        if (saveAll) saveAll.setText(_loginUserLanguageResource.saveAll);

        var tree = mini.get('unitTree');
        if (tree) tree.setEmptyText(_loginUserLanguageResource.emptyMsg);

        // 一级 Tab 标题
        var tabs = mini.get('reportUnitTabs');
        if (tabs) {
            var ts = tabs.getTabs();
            if (ts && ts.length >= 2) {
                tabs.updateTab(ts[0], { title: _loginUserLanguageResource.singleDeviceReport });
                tabs.updateTab(ts[1], { title: _loginUserLanguageResource.areaReport });
            }
        }
        // 二级 Tab 标题
        var swTabs = mini.get('singleWellSubTabs');
        if (swTabs) {
            var ts2 = swTabs.getTabs();
            if (ts2 && ts2.length >= 2) {
                swTabs.updateTab(ts2[0], { title: _loginUserLanguageResource.hourlyReport });
                swTabs.updateTab(ts2[1], { title: _loginUserLanguageResource.dailyReport });
            }
        }
        // Panel 标题
        var hp = mini.get('hourlyTemplatePanel');
        if (hp) hp.setTitle(_loginUserLanguageResource.deviceHourlyReportTemplate);
        var hc = mini.get('hourlyContentPanel');
        if (hc) hc.setTitle(_loginUserLanguageResource.deviceHourlyReportContentConfig);
        var dp = mini.get('dailyTemplatePanel');
        if (dp) dp.setTitle(_loginUserLanguageResource.deviceDailyReportTemplate);
        var dc = mini.get('dailyContentPanel');
        if (dc) dc.setTitle(_loginUserLanguageResource.deviceDailyReportContentConfig);
        var ap = mini.get('areaTemplatePanel');
        if (ap) ap.setTitle(_loginUserLanguageResource.areaDailyReportTemplate);
        var ac = mini.get('areaContentPanel');
        if (ac) ac.setTitle(_loginUserLanguageResource.areaDailyReportContentConfig);
    }

    // ================================================================
    // 父窗口调用
    // ================================================================
    function setData(data) {
        if (data) {
            deviceTypeId = data.deviceTypeId || '';
            deviceTypeName = data.deviceTypeName || '';
        }
    }

    // ================================================================
    // 文件上传
    // ================================================================
    function onFileSelect(e) {
        var form = document.getElementById('uploadForm');
        mini.mask({ el: document.body, html: _loginUserLanguageResource.uploadingFile });
        form.submit();
        var iframe = document.getElementsByName('uploadFrame')[0];
        iframe.onload = function () {
            mini.unmask(document.body);
            try {
                var responseText = iframe.contentWindow.document.body.innerText;
                var result = JSON.parse(responseText);
                if (result && result.flag) {
                    mini.alert(_loginUserLanguageResource.loadSuccessfully);
                    var tree = mini.get('unitTree');
                    if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedReportUnitTreeData');
                } else {
                    mini.alert(_loginUserLanguageResource.uploadDataError);
                }
            } catch (ex) {
                mini.alert(_loginUserLanguageResource.uploadFail);
            }
            iframe.onload = null;
        };
        var fileInput = document.getElementById('fileUpload');
        if (fileInput) fileInput.value = '';
    }

    // ================================================================
    // 树
    // ================================================================
    function onTreeBeforeLoad(e) {
        var params = e.params || {};
        params.deviceType = deviceTypeId;
        e.params = params;
    }

    function onTreeLoad(e) {
        var tree = e.sender;
        tree.setColumns([
            { field: 'text', name: 'taskname', header: _loginUserLanguageResource.importUnit,
              headerAlign: 'left', align: 'left', width: '40%' },
            { field: 'msg', header: _loginUserLanguageResource.collisionInfo,
              headerAlign: 'center', align: 'center', width: '40%' },
            { field: 'action', header: _loginUserLanguageResource.save,
              headerAlign: 'center', align: 'center', width: '20%' }
        ]);

        // 默认选中第一个报表单元（classes === 1）
        var root = tree.getRootNode();
        if (root && root.children) {
            var target = null;
            (function find(nodes) {
                for (var i = 0; i < nodes.length; i++) {
                    var node = nodes[i];
                    if (node.classes === 1) { target = node; return; }
                    if (node.children && node.children.length > 0) {
                        find(node.children);
                        if (target) return;
                    }
                }
            })(root.children);
            if (target) {
                setTimeout(function () { tree.selectNode(target); }, 50);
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

    // ================================================================
    // 根据当前激活的 Tab 决定 reportType
    //   单井-时报表：2
    //   单井-日报表：0
    //   区域-日报表：1
    // ================================================================
    function getActiveReportType() {
        var tabs = mini.get('reportUnitTabs');
        if (!tabs) return 0;
        var activeMain = tabs.getActiveTab();
        if (!activeMain) return 0;

        if (activeMain.name === 'singleWell') {
            var swTabs = mini.get('singleWellSubTabs');
            if (!swTabs) return 0;
            var activeSub = swTabs.getActiveTab();
            if (!activeSub) return 0;
            return (activeSub.name === 'hourly') ? 2 : 0;
        } else if (activeMain.name === 'area') {
            return 1;
        }
        return 0;
    }

    function loadConfigDataByNode(node) {
        var reportType = getActiveReportType();
        loadByReportType(node.text, reportType);
    }

    // ================================================================
    // Tab 切换事件
    // ================================================================
    function onMainTabChanged(e) {
        if (isInitializing) return;
        if (!currentTreeNode) return;
        if (currentTreeNode.classes !== 1) return;
        setTimeout(function () { loadConfigDataByNode(currentTreeNode); }, 30);
    }
    function onSubTabChanged(e) {
        if (isInitializing) return;
        if (!currentTreeNode) return;
        if (currentTreeNode.classes !== 1) return;
        setTimeout(function () { loadConfigDataByNode(currentTreeNode); }, 30);
    }

    // ================================================================
    // 根据 reportType 加载模板 + 内容
    // ================================================================
    function loadByReportType(unitName, reportType) {
        if (reportType === 2) {
            loadTemplate('hourlyTemplateContainer', unitName, 2, function (h) { importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper = h; });
            loadContent('hourlyContentContainer', unitName, 2, function (h) { importReportUnitSingleWellDailyReportContentJspreadsheetHelper = h; });
        } else if (reportType === 0) {
            loadTemplate('dailyTemplateContainer', unitName, 0, function (h) { importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper = h; });
            loadContent('dailyContentContainer', unitName, 0, function (h) { importReportUnitSingleWellRangeReportContentJspreadsheetHelper = h; });
        } else if (reportType === 1) {
            loadTemplate('areaTemplateContainer', unitName, 1, function (h) { importReportUnitProductionTemplateJspreadsheetHelper = h; });
            loadContent('areaContentContainer', unitName, 1, function (h) { importReportUnitProductionReportContentJspreadsheetHelper = h; });
        }
    }

    // ================================================================
    // 加载模板表
    // ================================================================
    function loadTemplate(containerId, unitName, reportType, onCreated) {
        var container = document.getElementById(containerId);
        if (!container) return;
        $.ajax({
            url: context + '/acquisitionUnitManagerController/getImportReportUnitTemplateData',
            type: 'POST',
            data: { reportType: reportType, unitName: unitName },
            dataType: 'json',
            success: function (templateData) {
                if (!templateData) return;
                var helper = ImportReportTemplateJspreadsheetHelper.createNew(containerId, templateData);
                helper.createTable();
                if (typeof onCreated === 'function') onCreated(helper);
            }
        });
    }

    // 模板表 Helper（照 ExtJS，只读 + 合并单元格 + tdStyle）
    var ImportReportTemplateJspreadsheetHelper = {
        createNew: function (divid, templateData) {
            var helper = {};
            helper.divid = divid;
            helper.sheet = null;
            helper.templateData = templateData;
            helper.data = [];
            helper.colWidths = [];
            if (_loginUserLanguage === 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
            else if (_loginUserLanguage === 'en') helper.colWidths = templateData.columnWidths_en || [];
            else if (_loginUserLanguage === 'ru') helper.colWidths = templateData.columnWidths_ru || [];

            helper.getColumnName = function (colIndex) {
                var name = '';
                var n = colIndex;
                while (n >= 0) {
                    name = String.fromCharCode((n % 26) + 65) + name;
                    n = Math.floor(n / 26) - 1;
                }
                return name;
            };
            helper.initData = function () {
                if (!templateData.header) return;
                for (var i = 0; i < templateData.header.length; i++) {
                    var h = templateData.header[i];
                    var title = '';
                    if (_loginUserLanguage === 'zh_CN') title = h.title_zh_CN;
                    else if (_loginUserLanguage === 'en') title = h.title_en;
                    else if (_loginUserLanguage === 'ru') title = h.title_ru;
                    var row = [];
                    for (var j = 0; j < helper.colWidths.length; j++) {
                        row.push(title && title[j] !== undefined && title[j] !== null ? title[j] : '');
                    }
                    helper.data.push(row);
                }
            };
            helper.applyReadOnlyStyles = function () {
                setTimeout(function () {
                    if (!helper.sheet) return;
                    var d = helper.sheet.getData();
                    for (var r = 0; r < d.length; r++) {
                        for (var c = 0; c < helper.colWidths.length; c++) {
                            var el = helper.sheet.getCell(c, r);
                            if (!el) continue;
                            el.style.setProperty('color', '#000000', 'important');
                            // 内容超出列宽时自动换行，行高随内容自适应
                            el.style.whiteSpace = 'pre-wrap';
                            el.style.wordBreak = 'break-word';
                            el.style.lineHeight = '1.3';
                            if (r > 0) el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
                            else el.style.backgroundColor = '';
                            if (templateData.header && templateData.header[r]) {
                                var st = templateData.header[r].tdStyle;
                                if (st) {
                                    if (st.fontWeight) el.style.fontWeight = st.fontWeight;
                                    if (st.fontSize) el.style.fontSize = st.fontSize;
                                    if (st.backgroundColor && r == 0) el.style.backgroundColor = st.backgroundColor;
                                    if (st.textAlign) el.style.textAlign = st.textAlign;
                                    if (st.height) el.style.height = st.height;
                                }
                            }
                        }
                    }
                }, 100);
            };
            helper.createTable = function () {
                $('#' + helper.divid).empty();
                var element = document.getElementById(helper.divid);
                var cols = [];
                for (var i = 0; i < helper.colWidths.length; i++) {
                    cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
                }
                var worksheets = jspreadsheet(element, {
                    tableOverflow: true, tableWidth: '100%',
                    contextMenu: false,
                    onload: function () {
                        if (templateData.mergeCells && templateData.mergeCells.length > 0) {
                            templateData.mergeCells.forEach(function (m) {
                                var colName = helper.getColumnName(m.col) + (m.row + 1);
                                var colspan = m.colspan || 1;
                                var rowspan = m.rowspan || 1;
                                if (colspan > 1 || rowspan > 1) {
                                    try { helper.sheet.setMerge(colName, colspan, rowspan); } catch (e) {}
                                }
                            });
                        }
                        try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
                        helper.applyReadOnlyStyles();
                        jspFitColumns(helper, helper.sheet, { noShrink: true, padding: 2 });
                    },
                    worksheets: [{
                        data: helper.data, columns: cols,
                        allowInsertRow: false, allowInsertColumn: false,
                        allowDeleteRow: false, allowDeleteColumn: false,
                        columnSorting: false, columnResize: true, rowResize: false,
                        cells: function (cell, col, row, prop) { return { readOnly: true }; }
                    }]
                });
                helper.sheet = worksheets[0];
                if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            };
            helper.destroy = function () {
                jspUnbindResize(helper);
                if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
            };
            helper.initData();
            return helper;
        }
    };



    // ================================================================
    // 加载内容表
    // ================================================================
    function loadContent(containerId, unitName, reportType, onCreated) {
        var container = document.getElementById(containerId);
        if (!container) return;
        $.ajax({
            url: context + '/acquisitionUnitManagerController/getImportReportUnitItemsConfigData',
            type: 'POST',
            data: { reportType: reportType, unitName: unitName },
            dataType: 'json',
            success: function (result) {
                var data = result.totalRoot || [];
                var helper = ImportReportContentJspreadsheetHelper.createNew(containerId, reportType);
                helper.createTable(data);
                if (typeof onCreated === 'function') onCreated(helper);
            }
        });
    }

    // 内容表 Helper（照 ExtJS，只读 + 曲线背景色）
    var ImportReportContentJspreadsheetHelper = {
        createNew: function (divid, reportType) {
            var helper = {};
            helper.divid = divid;
            helper.sheet = null;
            helper.reportType = parseInt(reportType);
            helper.to2DArray = function (data) {
                return (data || []).map(function (row) {
                    if (helper.reportType == 1) {
                        return [row.id || '', row.title || '', row.unit || '', row.dataSource || '',
                            row.totalType || '', row.showLevel || '', row.prec || '',
                            (row.sumSign === true || row.sumSign == 1), 
                            (row.averageSign === true || row.averageSign == 1),
                            row.reportCurveConfShowValue || '', row.curveStatType || ''];
                    }
                    return [row.id || '', row.title || '', row.unit || '', row.dataSource || '',
                        row.totalType || '', row.showLevel || '', row.prec || '',
                        row.reportCurveConfShowValue || ''];
                });
            };
            helper.curveRenderer = function (td, value) {
                if (value != null && value !== '') {
                    var arr = String(value).split(';');
                    if (arr.length === 3) td.style.backgroundColor = '#' + arr[2];
                }
            };
            helper.createTable = function (data) {
                $('#' + helper.divid).empty();
                var element = document.getElementById(helper.divid);
                var columns = [
                    { type: 'text', title: _loginUserLanguageResource.idx, width: 50, align: 'center', readOnly: true },
                    { type: 'text', title: _loginUserLanguageResource.name, width: 150, readOnly: true },
                    { type: 'text', title: _loginUserLanguageResource.unit, width: 80, readOnly: true },
                    { type: 'text', title: _loginUserLanguageResource.dataSource, width: 90, readOnly: true },
                    { type: 'text', title: _loginUserLanguageResource.totalType, width: 120, readOnly: true },
                    { type: 'text', title: _loginUserLanguageResource.showLevel, width: 80, readOnly: true },
                    { type: 'text', title: _loginUserLanguageResource.prec, width: 60, readOnly: true }
                ];
                if (helper.reportType == 1) {
                    columns.push({ type: 'checkbox', title: _loginUserLanguageResource.sumSign, width: 50, readOnly: true });
                    columns.push({ type: 'checkbox', title: _loginUserLanguageResource.averageSign, width: 50, readOnly: true });
                    columns.push({ type: 'text', title: _loginUserLanguageResource.reportCurve, width: 110, readOnly: true,
                        render: helper.curveRenderer });
                    columns.push({ type: 'text', title: _loginUserLanguageResource.curveStatType, width: 110, readOnly: true });
                } else {
                    columns.push({ type: 'text', title: _loginUserLanguageResource.reportCurve, width: 110, readOnly: true,
                        render: helper.curveRenderer });
                }
                var worksheets = jspreadsheet(element, {
                    tableOverflow: true, tableWidth: '100%',
                    contextMenu: false,
                    onload: function () {
                        setTimeout(function () {
                            if (!helper.sheet) return;
                            var d = helper.sheet.getData();
                            for (var r = 0; r < d.length; r++) {
                                for (var c = 0; c < columns.length; c++) {
                                    var el = helper.sheet.getCell(c, r);
                                    if (el) el.style.setProperty('color', '#000000', 'important');
                                }
                            }
                        }, 100);
                        jspFitColumns(helper, helper.sheet, { minWidth: 50 });
                    },
                    worksheets: [{
                        rowHeaders: false, data: helper.to2DArray(data), columns: columns,
                        minDimensions: [columns.length, Math.max((data || []).length, 20)],
                        defaultRowHeight: 23,
                        allowInsertRow: false, allowInsertColumn: false,
                        allowDeleteRow: false, allowDeleteColumn: false,
                        columnSorting: true, columnResize: true, rowResize: true,
                        cells: function (cell, col, row, prop) { return { readOnly: true }; }
                    }]
                });
                helper.sheet = worksheets[0];
                if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            };
            helper.destroy = function () {
                jspUnbindResize(helper);
                if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
            };
            return helper;
        }
    };



    // ================================================================
    // 内容表列配置（按 reportType 区分）
    // ================================================================
    function getContentTableConfig(reportType) {
        if (reportType === 1) {
            // 区域报表
            return {
                colHeaders: [_loginUserLanguageResource.idx, _loginUserLanguageResource.name,
                    _loginUserLanguageResource.unit, _loginUserLanguageResource.dataSource,
                    _loginUserLanguageResource.totalType, _loginUserLanguageResource.showLevel,
                    _loginUserLanguageResource.dataSort, _loginUserLanguageResource.prec,
                    _loginUserLanguageResource.sumSign, _loginUserLanguageResource.averageSign,
                    _loginUserLanguageResource.reportCurve, _loginUserLanguageResource.curveStatType,
                    '', '', ''],
                columns: [
                    { data: 'id' },
                    { data: 'title' },
                    { data: 'unit' },
                    { data: 'dataSource' },
                    { data: 'totalType' },
                    { data: 'showLevel' },
                    { data: 'sort' },
                    { data: 'prec' },
                    { data: 'sumSign', type: 'checkbox' },
                    { data: 'averageSign', type: 'checkbox' },
                    { data: 'reportCurveConfShowValue' },
                    { data: 'curveStatType', type: 'dropdown', strict: true, allowInvalid: false,
                      source: [_loginUserLanguageResource.curveStatType_sum,
                               _loginUserLanguageResource.curveStatType_avg] },
                    { data: 'reportCurveConf' },
                    { data: 'code' },
                    { data: 'dataType' }
                ],
                hiddenColumns: [12, 13, 14],
                colWidths: [40, 140, 80, 80, 80, 60, 60, 60, 50, 60, 100, 100]
            };
        }
        // 单井报表（0 / 2）
        return {
            colHeaders: [_loginUserLanguageResource.idx, _loginUserLanguageResource.name,
                _loginUserLanguageResource.unit, _loginUserLanguageResource.dataSource,
                _loginUserLanguageResource.totalType, _loginUserLanguageResource.showLevel,
                _loginUserLanguageResource.dataSort, _loginUserLanguageResource.prec,
                _loginUserLanguageResource.reportCurve, '', '', ''],
            columns: [
                { data: 'id' },
                { data: 'title' },
                { data: 'unit' },
                { data: 'dataSource' },
                { data: 'totalType' },
                { data: 'showLevel' },
                { data: 'sort' },
                { data: 'prec' },
                { data: 'reportCurveConfShowValue' },
                { data: 'reportCurveConf' },
                { data: 'code' },
                { data: 'dataType' }
            ],
            hiddenColumns: [9, 10, 11],
            colWidths: [40, 140, 80, 80, 80, 60, 60, 60, 100, 80]
        };
    }

    // ================================================================
    // 辅助：销毁指定容器上的 Jspreadsheet
    // ================================================================
    function destroyHotByContainer(containerId) {
        var refs = {
            'hourlyTemplateContainer': function () { if (importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper) try { importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper.destroy(); } catch(e){} importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper = null; },
            'hourlyContentContainer':  function () { if (importReportUnitSingleWellDailyReportContentJspreadsheetHelper) try { importReportUnitSingleWellDailyReportContentJspreadsheetHelper.destroy(); } catch(e){} importReportUnitSingleWellDailyReportContentJspreadsheetHelper = null; },
            'dailyTemplateContainer':  function () { if (importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper) try { importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper.destroy(); } catch(e){} importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper = null; },
            'dailyContentContainer':   function () { if (importReportUnitSingleWellRangeReportContentJspreadsheetHelper) try { importReportUnitSingleWellRangeReportContentJspreadsheetHelper.destroy(); } catch(e){} importReportUnitSingleWellRangeReportContentJspreadsheetHelper = null; },
            'areaTemplateContainer':   function () { if (importReportUnitProductionTemplateJspreadsheetHelper) try { importReportUnitProductionTemplateJspreadsheetHelper.destroy(); } catch(e){} importReportUnitProductionTemplateJspreadsheetHelper = null; },
            'areaContentContainer':    function () { if (importReportUnitProductionReportContentJspreadsheetHelper) try { importReportUnitProductionReportContentJspreadsheetHelper.destroy(); } catch(e){} importReportUnitProductionReportContentJspreadsheetHelper = null; }
        };
        if (refs[containerId]) refs[containerId]();
    }

    function clearAllJspreadsheet() {
        destroyHotByContainer('hourlyTemplateContainer');
        destroyHotByContainer('hourlyContentContainer');
        destroyHotByContainer('dailyTemplateContainer');
        destroyHotByContainer('dailyContentContainer');
        destroyHotByContainer('areaTemplateContainer');
        destroyHotByContainer('areaContentContainer');

        var ids = ['hourlyTemplateContainer', 'hourlyContentContainer',
                   'dailyTemplateContainer', 'dailyContentContainer',
                   'areaTemplateContainer', 'areaContentContainer'];
        for (var i = 0; i < ids.length; i++) {
            var el = document.getElementById(ids[i]);
            if (el) el.innerHTML = '';
        }
    }



    // ================================================================
    // 冲突信息渲染器
    // ================================================================
    function onMsgRenderer(e) {
        var record = e.record;
        var value = record.msg || '';
        var saveSign = record.saveSign;
        var color = (saveSign == 0) ? '#000000' : '#DC2828';
        e.cellStyle = 'color:' + color + ';';
        e.cellHtml = value ? '<span title="' + value + '">' + value + '</span>' : '';
    }

    // 操作列渲染器（单个保存）
    function onActionRenderer(e) {
        var record = e.record;
        if (record.classes === 1 && record.saveSign != 2) {
            var unitName = encodeURIComponent(record.text || '');
            var saveSign = encodeURIComponent(record.saveSign || '');
            var msg = encodeURIComponent(record.msg || '');
            e.cellHtml = '<a href="javascript:void(0)" onclick="saveSingleUnit(\''
                + unitName + '\',\'' + saveSign + '\',\'' + msg + '\')" style="text-decoration:none;">'
                + (_loginUserLanguageResource.save) + '</a>';
        } else {
            e.cellHtml = '';
        }
    }

    // ================================================================
    // 单个保存
    // ================================================================
    function saveSingleUnit(unitName, saveSign, msg) {
        unitName = decodeURIComponent(unitName);
        saveSign = decodeURIComponent(saveSign);
        msg = decodeURIComponent(msg);

        if (parseInt(saveSign) > 0) {
            mini.confirm(msg, _loginUserLanguageResource.confirm, function (action) {
                if (action === 'ok') doSaveSingleUnit(unitName);
            });
        } else {
            doSaveSingleUnit(unitName);
        }
    }

    function doSaveSingleUnit(unitName) {
        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.savingData });
        $.ajax({
            url: context + '/acquisitionUnitManagerController/saveSingelImportedReportUnit',
            type: 'POST',
            data: { unitName: unitName },
            dataType: 'json',
            success: function (result) {
                mini.unmask(document.body);
                if (result.success) {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                    var tree = mini.get('unitTree');
                    if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedReportUnitTreeData');
                    if (window.parent && window.parent.refreshReportUnitList) {
                        window.parent.refreshReportUnitList();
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
        mini.confirm(_loginUserLanguageResource.confirmOperation, _loginUserLanguageResource.confirm, function (action) {
            if (action === 'ok') {
                var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.savingData });
                $.ajax({
                    url: context + '/acquisitionUnitManagerController/saveAllImportedReportUnit',
                    type: 'POST',
                    data: { unitName: unitNames.join(',') },
                    dataType: 'json',
                    success: function (result) {
                        mini.unmask(document.body);
                        if (result.success) {
                            mini.alert(_loginUserLanguageResource.savedSuccessfully);
                            var tree = mini.get('unitTree');
                            if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedReportUnitTreeData');
                            if (window.parent && window.parent.refreshReportUnitList) {
                                window.parent.refreshReportUnitList();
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
        });
    }

    // ================================================================
    // 页面初始化
    // ================================================================
    $(document).ready(function () {
        mini.parse();
        initI18n();
        setTimeout(function () { isInitializing = false; }, 300);
    });
</script>
</body>
</html>