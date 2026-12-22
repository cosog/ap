<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title></title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#fff; }
        /* 关键：让 mini-panel 的 body 撑满，使 Jspreadsheet 容器能拿到 100% 高度 */
        .mini-panel-body { padding:0 !important; overflow:hidden; }
        /* Jspreadsheet CE v5：不设 tableHeight，表格自然撑开，由容器提供滚动条 */
        .driver-jsp-content {
            width:100%; height:100%;
            overflow:auto;
            box-sizing:border-box;
        }
    </style>
</head>
<body>

<!-- 全局变量接收参数 -->
<script>
    var orgId = '';
    var orgName = '';
    var selectedOrgId = '';
</script>

<!-- 整体就是一个 mini-panel，工具条挂在 panel 上 -->
<div id="videoKeyPanel" class="mini-panel" style="width:100%;height:100%;"
     showHeader="false" showToolbar="true" showCollapseButton="false" showCloseButton="false"
     bodyStyle="padding:0;overflow:hidden;">

    <!-- 工具条 -->
    <div property="toolbar" style="padding:4px 8px;background:#fafafa;border-bottom:1px solid #e8e8e8;">
        <table style="width:100%;border-collapse:collapse;">
            <tr>
                <td style="padding:0;vertical-align:middle;white-space:nowrap;">
                    <span id="videoKeyOrgLabel"></span>
                </td>
                <td style="padding:0;vertical-align:middle;text-align:right;white-space:nowrap;">
                    <button id="btnAddVideoKey" class="mini-button" iconCls="add" plain="true" onclick="onAddVideoKey()"></button>
                    <button id="btnDelVideoKey" class="mini-button" iconCls="delete" plain="true" onclick="onDelVideoKey()"></button>
                    <button id="btnSaveVideoKey" class="mini-button" iconCls="save" plain="true" onclick="onSaveVideoKey()"></button>
                </td>
            </tr>
        </table>
    </div>

    <!-- 表格容器 -->
    <div id="VideoKeyDiv_Id" class="driver-jsp-content"></div>
</div>

<script>
    var context = '<%=context%>';
    var videoKeyDataJspreadsheetHelper = null;
    var videoKeyDataLoading = false;
    var _vkSelectRow = -1;
    var _vkSelectEndRow = -1;

    // ================================================================
    // 初始化
    // ================================================================
    function initI18n() {
        var R = _loginUserLanguageResource;
        document.title = R.videoKey;
        mini.get('btnAddVideoKey').setText(R.addVideoKey);
        mini.get('btnDelVideoKey').setText(R.deleteVideoKey);
        mini.get('btnSaveVideoKey').setText(R.save);
    }

    // ================================================================
    // 父窗口调用：接收参数并加载表格
    // ================================================================
    function setData(data) {
        if (!data) data = {};
        orgId = data.orgId || '';
        orgName = data.orgName || '';
        selectedOrgId = data.selectedOrgId || '';

        document.getElementById('videoKeyOrgLabel').innerHTML =
            _loginUserLanguageResource.targetOrg + "：【<font color=red>" + orgName + "</font>】，" + _loginUserLanguageResource.pleaseConfirm;

        mini.layout();
        setTimeout(function () {
            CreateDeviceKeyDataTable();
        }, 100);
    }

    // ================================================================
    // 加载表格（逻辑对齐 ExtJS VideoKeyInfoWindow.CreateDeviceKeyDataTable）
    // ================================================================
    function CreateDeviceKeyDataTable() {
        var maskEl = 'VideoKeyDiv_Id';
        if (document.getElementById(maskEl) == null) return;
        // 防止 setData/resize 等连续触发时重复请求
        if (videoKeyDataLoading) return;
        videoKeyDataLoading = true;

        mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: _loginUserLanguageResource.loadingData });

        $.ajax({
            url: context + '/wellInformationManagerController/getVideoKeyData',
            type: 'POST',
            data: { orgId: orgId },
            dataType: 'json',
            success: function (result) {
                videoKeyDataLoading = false;
                mini.unmask(maskEl);
                // 窗口已关闭：此时建表会挂在已销毁的容器上，直接丢弃这次结果
                if (document.getElementById(maskEl) == null) return;
                if (videoKeyDataJspreadsheetHelper == null) {
                    videoKeyDataJspreadsheetHelper = VideoKeyDataJspreadsheetHelper.createNew(maskEl);
                }
                videoKeyDataJspreadsheetHelper.applyTableInfo(result || {});
            },
            error: function () {
                videoKeyDataLoading = false;
                mini.unmask(maskEl);
                mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
            }
        });
    }

    // ================================================================
    // 添加视频密钥
    // ================================================================
    function onAddVideoKey() {
        mini.open({
            title: _loginUserLanguageResource.addVideoKey,
            url: context + '/miniui-app/modules/device/videoKeyAddWindow.jsp',
            width: 420,
            height: 300,
            modal: true,
            allowResize: false,
            maxable: false,
            onload: function () {
                var iframe = this.getIFrameEl();
                var contentWindow = iframe.contentWindow;
                contentWindow.setData({
                    orgId: selectedOrgId,
                    orgName: orgName
                });
                // 子窗口保存成功回调刷新当前列表
                contentWindow._parentRefreshVideoKeyList = function () {
                    CreateDeviceKeyDataTable();
                };
            }
        });
    }

    // ================================================================
    // 删除视频密钥（对齐 ExtJS VideoKeyInfoWindow 删除按钮逻辑）
    // ================================================================
    function onDelVideoKey() {
        if (videoKeyDataJspreadsheetHelper == null) return;

        if (_vkSelectRow === -1 || _vkSelectEndRow === -1) {
            mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
            return;
        }
        var startRow = parseInt(_vkSelectRow, 10);
        var endRow = parseInt(_vkSelectEndRow, 10);
        if (isNaN(startRow) || isNaN(endRow) || startRow < 0 || endRow < 0) {
            mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
            return;
        }
        if (startRow > endRow) {
            var tmp = startRow;
            startRow = endRow;
            endRow = tmp;
        }

        mini.confirm(_loginUserLanguageResource.confirmDelete, _loginUserLanguageResource.tip, function (action) {
            if (action !== 'ok') return;

            // 只提交本次选中的 id，不往全局列表累积，避免重复提交
            var delidslist = [];
            for (var i = startRow; i <= endRow; i++) {
                var rowdata = videoKeyDataJspreadsheetHelper.getRowData(i) || [];
                var id = videoKeyDataJspreadsheetHelper.normalize(rowdata[0]);
                if (parseInt(id, 10) > 0 && delidslist.indexOf(String(id)) < 0) {
                    delidslist.push(String(id));
                }
            }

            if (delidslist.length === 0) {
                mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
                return;
            }

            var saveData = {
                updatelist: [],
                insertlist: [],
                delidslist: delidslist
            };

            mini.mask({ el: 'VideoKeyDiv_Id', cls: 'mini-mask-loading', html: _loginUserLanguageResource.submittingData });

            $.ajax({
                url: context + '/wellInformationManagerController/saveVideoKeyHandsontableData',
                type: 'POST',
                data: {
                    data: JSON.stringify(saveData),
                    orgId: orgId
                },
                dataType: 'json',
                success: function (rdata) {
                    mini.unmask('VideoKeyDiv_Id');
                    if (rdata && rdata.success) {
                        mini.alert(_loginUserLanguageResource.deleteSuccessfully, _loginUserLanguageResource.tip);
                        videoKeyDataJspreadsheetHelper.clearContainer();
                        _vkSelectRow = -1;
                        _vkSelectEndRow = -1;
                        CreateDeviceKeyDataTable();
                    } else {
                        mini.alert('<font color=red>' + _loginUserLanguageResource.saveFailed + '</font>', _loginUserLanguageResource.tip);
                    }
                },
                error: function () {
                    mini.unmask('VideoKeyDiv_Id');
                    mini.alert(_loginUserLanguageResource.requestFailed, _loginUserLanguageResource.tip);
                }
            });
        });
    }

    // ================================================================
    // 保存
    // ================================================================
    function onSaveVideoKey() {
        if (videoKeyDataJspreadsheetHelper == null) return;
        videoKeyDataJspreadsheetHelper.saveData();
    }

    // ================================================================
    // Jspreadsheet CE v5 辅助类
    // ================================================================
    var VideoKeyDataJspreadsheetHelper = {
        createNew: function (divid) {
            var helper = {};
            helper.divid = divid;
            helper.sheet = null;

            helper.colHeaders = [];
            helper.rawColumns = [];      // 后端返回的列字典（dataIndex / flex）
            helper.columnsConfig = [];   // buildColumns 之后交给 jspreadsheet 的列
            helper.colMeta = [];         // 每列 key / type，供取值与样式复用
            helper.fields = [];
            helper.fieldToIndex = {};

            helper.rows = [];
            helper._styleTimer = null;
            helper._saving = false;
            helper._savingAt = 0;
            helper._headerMouseDown = false;

            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];
            helper._ctxBoundEl = null;
            helper._headerBoundEl = null;
            helper._ctxHandler = null;
            helper._headerDownHandler = null;
            helper._headerUpHandler = null;

            helper.normalize = function (v) {
                if (v === null || v === undefined) return '';
                return v;
            };

            // ---------- 字段索引 / 数据转换 ----------
            helper.rebuildFieldMap = function () {
                helper.fields = [];
                helper.fieldToIndex = {};
                for (var i = 0; i < helper.rawColumns.length; i++) {
                    var field = helper.rawColumns[i].dataIndex || '';
                    helper.fields.push(field);
                    helper.fieldToIndex[String(field).toLowerCase()] = i;
                }
            };

            helper.to2DArray = function (data) {
                var rows = (data || []).map(function (row) {
                    if (Array.isArray(row)) return row;
                    return helper.fields.map(function (f) {
                        var v = row[f];
                        return (v === null || v === undefined) ? '' : String(v);
                    });
                });
                // 无数据时保留一行占位，建表后由 syncEmptyRow 隐藏
                if (rows.length === 0) {
                    rows = [helper.fields.map(function () { return ''; })];
                }
                return rows;
            };

            helper.getData = function () {
                if (!helper.sheet) return [];
                return helper.sheet.getData();
            };

            // 行号就是数据行号（行号列由库自己渲染，不占数据索引）。
            // 取 getData() 而不是 options.data：排序/粘贴后两者可能不同步，getData 始终反映当前表格
            helper.getRowData = function (row) {
                if (!helper.sheet) return [];
                var r = parseInt(row, 10);
                if (isNaN(r) || r < 0) return [];
                var data = helper.sheet.getData() || [];
                return data[r] || [];
            };

            // ---------- 建列：appKey / secret 均分剩余宽度，避免长密钥被挤成省略号 ----------
            helper.buildColumns = function (element) {
                var cols = [];
                helper.colMeta = [];
                var totalWidth = 0;
                try { totalWidth = element.clientWidth || 0; } catch (e) { totalWidth = 0; }
                if (!totalWidth || totalWidth < 300) totalWidth = 900;

                var otherCount = 0;
                for (var n = 0; n < helper.fields.length; n++) {
                    if (String(helper.fields[n]).toLowerCase() !== 'id') otherCount++;
                }
                var accountWidth = 150;
                var restCount = Math.max(1, otherCount - 1);
                // 行号列固定 50px（CE v5 colgroup 首列 width=50）、worksheet 左右边框各 1px，
                // 只按剩余宽度分配数据列，否则总宽超出容器会多出横向滚动条
                var reservedWidth = 50 + 2;
                var restWidth = Math.max(180, Math.floor((totalWidth - reservedWidth - accountWidth) / restCount));

                for (var i = 0; i < helper.fields.length; i++) {
                    var field = helper.fields[i];
                    var key = String(field).toLowerCase();
                    var c = {
                        title: helper.colHeaders[i] || field,
                        data: field,
                        width: restWidth,
                        type: 'text'
                    };
                    if (key === 'id') {
                        // id 列只做数据载体，不展示也不允许编辑
                        c.type = 'hidden';
                        c.width = 0;
                        c.readOnly = true;
                    } else if (key === 'account') {
                        c.width = accountWidth;
                    }
                    cols.push(c);
                    helper.colMeta.push({ key: key, type: c.type });
                }
                return cols;
            };

            // ---------- 样式：黑字 + 单行省略 ----------
            helper.decorateCell = function (c, r) {
                if (!helper.sheet) return;
                var meta = helper.colMeta[c];
                if (!meta || meta.type === 'hidden') return;
                var el = helper.sheet.getCell(c, r);
                if (!el) return;
                el.style.setProperty('color', '#000000', 'important');
                el.style.whiteSpace = 'nowrap';
                el.style.overflow = 'hidden';
                el.style.textOverflow = 'ellipsis';
            };

            helper.applyStyles = function () {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                helper._styleTimer = setTimeout(function () {
                    if (!helper.sheet) return;
                    var d = helper.sheet.getData();
                    for (var r = 0; r < d.length; r++) {
                        for (var c = 0; c < helper.colMeta.length; c++) {
                            helper.decorateCell(c, r);
                        }
                    }
                }, 100);
            };

            // 无数据时隐藏占位行，视觉上就是只留表头
            helper.syncEmptyRow = function (data) {
                if (!helper.sheet) return;
                try {
                    helper.sheet.showRow(0);
                    if ((data || []).length === 0) helper.sheet.hideRow(0);
                } catch (e) {}
            };

            // ---------- 右键：库内菜单只在有配置时出来，原生菜单由捕获阶段一律拦掉 ----------
            helper.bindNoContextMenu = function (element) {
                if (!element || helper._ctxBoundEl === element) return;
                if (helper._ctxBoundEl && helper._ctxHandler) {
                    helper._ctxBoundEl.removeEventListener('contextmenu', helper._ctxHandler, true);
                }
                helper._ctxHandler = function (e) { e.preventDefault(); };
                element.addEventListener('contextmenu', helper._ctxHandler, true);
                helper._ctxBoundEl = element;
            };

            // 列头点击的识别：库点列头会把整列选中（y 从 0 到末行），
            // 若当成正常选行，删除按钮会把整列数据全删掉。
            // 用 mousedown 的落点是否在 thead 里判断，按下即清空行选择，
            // 不等 onselection：即使库对列头不触发选区回调，也不会残留上一次的选中行
            helper.bindHeaderGuard = function (element) {
                if (!element || helper._headerBoundEl === element) return;
                if (helper._headerBoundEl) {
                    if (helper._headerDownHandler) helper._headerBoundEl.removeEventListener('mousedown', helper._headerDownHandler, true);
                    if (helper._headerUpHandler) helper._headerBoundEl.removeEventListener('mouseup', helper._headerUpHandler, true);
                }
                helper._headerDownHandler = function (e) {
                    var node = e.target, inThead = false;
                    while (node && node !== element) {
                        if (node.tagName && String(node.tagName).toLowerCase() === 'thead') {
                            inThead = true;
                            break;
                        }
                        node = node.parentNode;
                    }
                    helper._headerMouseDown = inThead;
                    if (inThead) {
                        helper.resetSelectionInfo();
                    }
                };
                helper._headerUpHandler = function () {
                    setTimeout(function () { helper._headerMouseDown = false; }, 0);
                };
                element.addEventListener('mousedown', helper._headerDownHandler, true);
                element.addEventListener('mouseup', helper._headerUpHandler, true);
                helper._headerBoundEl = element;
            };

            helper.unbindElementEvents = function () {
                if (helper._ctxBoundEl && helper._ctxHandler) {
                    helper._ctxBoundEl.removeEventListener('contextmenu', helper._ctxHandler, true);
                }
                if (helper._headerBoundEl) {
                    if (helper._headerDownHandler) helper._headerBoundEl.removeEventListener('mousedown', helper._headerDownHandler, true);
                    if (helper._headerUpHandler) helper._headerBoundEl.removeEventListener('mouseup', helper._headerUpHandler, true);
                }
                helper._ctxHandler = null;
                helper._headerDownHandler = null;
                helper._headerUpHandler = null;
                helper._ctxBoundEl = null;
                helper._headerBoundEl = null;
            };

            // ---------- 联动其它表：原实现调用的三个函数目前工程里没有定义，
            // 直接调用会中断选中行号同步，这里先判存在再调 ----------
            helper.refreshRelatedTables = function (recordId, deviceName) {
                if (typeof CreateAndLoadSRPPumoingModelInfoTable === 'function') {
                    CreateAndLoadSRPPumoingModelInfoTable(recordId, deviceName);
                }
                if (typeof CreateAndLoadSRPProductionDataTable === 'function') {
                    CreateAndLoadSRPProductionDataTable(recordId, deviceName);
                }
                if (typeof CreateAndLoadSRPVideoInfoTable === 'function') {
                    CreateAndLoadSRPVideoInfoTable(recordId, deviceName);
                }
            };

            helper.resetSelectionInfo = function () {
                _vkSelectRow = -1;
                _vkSelectEndRow = -1;
                helper.refreshRelatedTables(0, '');
            };

            // ---------- 选区：onselection(instance, x1, y1, x2, y2, origin) ----------
            helper.handleSelection = function (instance, x1, y1, x2, y2) {
                if (!helper.sheet) return;

                // 只点了列头：清空行选择
                if (helper._headerMouseDown) {
                    helper.resetSelectionInfo();
                    return;
                }
                if (y1 === null || y1 === undefined || y2 === null || y2 === undefined
                        || parseInt(y1, 10) < 0 || parseInt(y2, 10) < 0) {
                    helper.resetSelectionInfo();
                    return;
                }

                var startRow = Math.min(parseInt(y1, 10), parseInt(y2, 10));
                var endRow = Math.max(parseInt(y1, 10), parseInt(y2, 10));

                if (_vkSelectRow !== startRow) {
                    var row1 = helper.getRowData(startRow) || [];
                    var recordId = 0;
                    var deviceName = '';
                    if (isNotVal(row1[0])) {
                        recordId = row1[0];
                    }
                    if (isNotVal(row1[1])) {
                        deviceName = row1[1];
                    }
                    helper.refreshRelatedTables(recordId, deviceName);
                    try {
                        if (window.parent) {
                            window.parent.selectedDeviceId_global = recordId || '';
                        }
                    } catch (e) {}
                }
                _vkSelectRow = startRow;
                _vkSelectEndRow = endRow;
            };

            // ---------- 更新数据收集 ----------
            // 后台按整行 update（TBL_VIDEOKEY account/appkey/secret），所以每格改动都要带全行
            helper.collectChange = function (row) {
                if (!helper.sheet) return;
                var rowIdx = parseInt(row, 10);
                if (isNaN(rowIdx) || rowIdx < 0) return;
                var idIdx = helper.fieldToIndex['id'];
                if (idIdx === undefined) return;
                var id = helper.normalize(helper.sheet.getValueFromCoords(idIdx, rowIdx));
                // id<=0 表示库里没有这条记录（新增走“添加视频密钥”窗口），不提交更新
                if (!(parseInt(id, 10) > 0)) return;

                var record = { id: String(id) };
                for (var i = 0; i < helper.fields.length; i++) {
                    var key = String(helper.fields[i]);
                    if (key.toLowerCase() === 'id') continue;
                    record[key] = helper.normalize(helper.sheet.getValueFromCoords(i, rowIdx));
                }
                helper.updateExpressCount(record);
            };

            helper.updateExpressCount = function (data) {
                if (!data || data.id === undefined) return;
                var exists = false;
                for (var i = 0; i < helper.updatelist.length; i++) {
                    if (String(helper.updatelist[i].id) === String(data.id)) {
                        helper.updatelist[i] = data;
                        exists = true;
                        break;
                    }
                }
                if (!exists) helper.updatelist.push(data);
                helper.AllData.updatelist = helper.updatelist;
            };

            helper.clearContainer = function () {
                helper.AllData = {};
                helper.updatelist = [];
                helper.delidslist = [];
                helper.insertlist = [];
            };

            // ---------- 建表 ----------
            helper.createTable = function (data) {
                $('#' + helper.divid).empty();
                var element = document.getElementById(helper.divid);
                if (!element) return;

                helper.rebuildFieldMap();
                helper.rows = helper.to2DArray(data);
                var columns = helper.buildColumns(element);
                helper.columnsConfig = columns;
                var self = helper;

                var worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    // 禁用右键菜单：本版本库只要右键落在表内就会走 open(defaultItems) + preventDefault，
                    // 传 false 并不会关掉内置菜单；传函数返回 false 才会在 open 之前退出，
                    // 原生菜单再由 bindNoContextMenu 在捕获阶段拦掉
                    contextMenu: function () { return false; },
                    onload: function () {
                        // onload 可能同步触发，此时 worksheets 还没赋值
                        if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                            helper.sheet = worksheets[0];
                        }
                        helper.bindHeaderGuard(element);
                        helper.bindNoContextMenu(element);
                        helper.applyStyles();
                    },
                    onchange: function (instance, cell, x, y, value, oldValue) {
                        if (helper._loading) return;
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        if (isNaN(colIdx) || isNaN(rowIdx)) return;
                        var meta = helper.colMeta[colIdx];
                        if (!meta || meta.key === 'id') return;
                        if (String(helper.normalize(value)) === String(helper.normalize(oldValue))) return;
                        helper.collectChange(rowIdx);
                    },
                    onselection: function (instance, x1, y1, x2, y2) {
                        self.handleSelection(instance, x1, y1, x2, y2);
                    },
                    worksheets: [{
                        data: helper.rows,
                        columns: columns,
                        defaultRowHeight: 23,
                        freezeColumns: 0,
                        // 新增走“添加视频密钥”窗口，删除走工具栏按钮，表内不开放插行/删行
                        allowInsertRow: false,
                        allowManualInsertRow: false,
                        allowInsertColumn: false,
                        allowDeleteRow: false,
                        allowDeleteColumn: false,
                        columnSorting: true,
                        columnResize: true,
                        rowResize: true,
                        columnDrag: false,
                        rowDrag: false
                    }]
                });
                helper.sheet = worksheets[0];
                helper.applyStyles();
                helper.syncEmptyRow(data);
                helper.fitColumns();
            };

            helper.loadData = function (data) {
                if (!helper.sheet) {
                    helper.createTable(data);
                    return;
                }
                helper._loading = true;
                try {
                    helper.rows = helper.to2DArray(data);
                    helper.sheet.setData(helper.rows);
                } finally {
                    helper._loading = false;
                }
                helper.applyStyles();
                helper.syncEmptyRow(data);
                helper.fitColumns();
            };

            // 列宽铺满容器：对齐 ExtJS 版 buildColumns 的分配规则（account 固定 150，
            // appKey/secret 均分剩余），行号列 50px 与边框由公共 jspFitColumns 实测扣除
            helper.fitColumns = function () {
                if (!helper.sheet || typeof jspFitColumns !== 'function') return;
                var fixed = {};
                for (var i = 0; i < helper.colMeta.length; i++) {
                    if (helper.colMeta[i] && helper.colMeta[i].key === 'account') fixed[i] = true;
                }
                try {
                    jspFitColumns(helper, helper.sheet, { fixed: fixed, minWidth: 100 });
                } catch (e) {}
            };

            // ---------- 后端结构 ----------
            helper.applyTableInfo = function (result) {
                helper.colHeaders = [];
                helper.rawColumns = [];
                var columns = (result && result.columns) ? result.columns : [];
                for (var i = 0; i < columns.length; i++) {
                    helper.colHeaders.push(columns[i].header);
                    helper.rawColumns.push({
                        dataIndex: columns[i].dataIndex,
                        flex: columns[i].flex
                    });
                }
                var totalRoot = (result && result.totalRoot) ? result.totalRoot : [];
                if (helper.sheet == null) {
                    helper.createTable(totalRoot);
                } else {
                    helper.loadData(totalRoot);
                }
            };

            helper.destroy = function () {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                if (typeof jspUnbindResize === 'function') {
                    try { jspUnbindResize(helper); } catch (e) {}
                }
                helper.unbindElementEvents();
                if (helper.sheet) {
                    try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                    helper.sheet = null;
                }
            };

            // ---------- 保存（对齐 ExtJS VideoKeyDataJspreadsheetHelper.saveData） ----------
            helper.saveData = function () {
                if (!helper.sheet) {
                    mini.alert(_loginUserLanguageResource.noDataChange, _loginUserLanguageResource.tip);
                    return;
                }
                var now = new Date().getTime();
                // 30 秒兜底，防止请求异常没回调时保存按钮被永久锁死
                if (helper._saving && (now - helper._savingAt) < 30000) return;
                helper._saving = true;
                helper._savingAt = now;

                var updatelist = helper.updatelist.slice();
                var delidslist = helper.delidslist.slice();
                if (updatelist.length == 0 && delidslist.length == 0) {
                    helper._saving = false;
                    helper._savingAt = 0;
                    mini.alert(_loginUserLanguageResource.noDataChange, _loginUserLanguageResource.tip);
                    return;
                }

                var saveData = {};
                saveData.updatelist = updatelist;
                saveData.insertlist = [];
                saveData.delidslist = delidslist;

                mini.mask({ el: 'VideoKeyDiv_Id', cls: 'mini-mask-loading', html: _loginUserLanguageResource.submittingData });

                $.ajax({
                    url: context + '/wellInformationManagerController/saveVideoKeyHandsontableData',
                    type: 'POST',
                    data: {
                        data: JSON.stringify(saveData),
                        orgId: orgId
                    },
                    dataType: 'json',
                    success: function (rdata) {
                        helper._saving = false;
                        helper._savingAt = 0;
                        mini.unmask('VideoKeyDiv_Id');
                        // 提交完成即失效本次改动，否则再次点保存会把同一批数据重复提交
                        helper.clearContainer();
                        CreateDeviceKeyDataTable();
                        if (!rdata || !rdata.success) {
                            mini.alert('<font color=red>' + _loginUserLanguageResource.saveFailed + '</font>', _loginUserLanguageResource.tip);
                            return;
                        }
                        mini.alert(_loginUserLanguageResource.savedSuccessfully, _loginUserLanguageResource.tip);
                    },
                    error: function () {
                        // 失败时保留 updatelist，用户改完再点保存还能提交
                        helper._saving = false;
                        helper._savingAt = 0;
                        mini.unmask('VideoKeyDiv_Id');
                        mini.alert(_loginUserLanguageResource.requestFailed, _loginUserLanguageResource.tip);
                    }
                });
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
