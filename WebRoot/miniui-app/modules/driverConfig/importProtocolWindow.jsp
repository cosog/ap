<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>导入协议</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#f5f5f5; }
        .main-container { width:100%; height:100%; display:flex; flex-direction:column; }
        .mini-toolbar { flex-shrink:0; padding:4px 8px; border-bottom:1px solid; display:flex; align-items:center; flex-wrap:wrap; gap:4px; }
        .tree-wrapper { width:100%; height:100%; }
        .mini-tree { width:100%; height:100%; }
        .jspreadsheet-container { width:100%; height:100%; overflow:auto; box-sizing:border-box; }
        .right-tab-area { padding:4px; height:100%; background:#fff; }
        .tab-content-wrapper { height:100%; display:flex; flex-direction:column; }
        .tab-body { flex:1; overflow:hidden; padding:0; }
    </style>
</head>
<body>
<div class="main-container">
	<div class="mini-toolbar">
    	<span style="font-size:12px;color:#666;" id="uploadLabel">上传文件</span>
    	<form id="uploadForm" action="<%=context%>/acquisitionUnitManagerController/uploadImportedProtocolFile" method="post" enctype="multipart/form-data" target="uploadFrame" style="display:inline;">
        	<input id="fileUpload" class="mini-htmlfile" name="file" style="width:300px;" limitType="*.json" onfileselect="onFileSelect" />
        	<iframe name="uploadFrame" style="display:none;"></iframe>
    	</form>
    	<span id="infoLabel"></span>
    	<span style="flex:1;"></span>
    	<button id="saveAllBtn" class="mini-button"  plain="true" iconCls="save" onclick="onSaveAll()">保存全部</button>
	</div>
    <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
        <!-- 左侧区域 -->
        <div size="25%" showCollapseButton="true" collapseDirection="left" minSize="200">
    		<div class="mini-panel" id="uploadProtocolListPanel" 
         		title="" 
         		style="width:100%;height:100%;" 
         		showCollapseButton="false" 
         		showCloseButton="false" 
         		allowResize="false" 
         		bodyStyle="padding:4px;">
        		<div id="protocolTree" class="mini-treegrid"
             		style="width:100%;height:100%;" 
             		showTreeIcon="true" 
             		treeColumn="taskname"
             		idField="nodeId" 
             		parentField="nodeParentId" 
             		resultAsTree="true"
             		onbeforeload="onTreeBeforeLoad"
             		onload="onTreeLoad"
             		ondrawcell="onTreeDrawcell"
             		onnodeselect="onTreeSelect">
            		<!-- 列将在 onLoad 中动态创建 -->
        		</div>
    		</div>
		</div>
        <!-- 右侧区域 -->
        <div size="75%" showCollapseButton="false">
            <div class="right-tab-area">
                <div id="mainTabs" class="mini-tabs" style="width:100%;height:calc(100% - 36px);" activeIndex="0" onactivechanged="onTabChanged">
                    <div title="配置" name="config" style="height:100%;">
                        <div class="tab-content-wrapper">
                            <div class="tab-body" style="width:100%;height:100%;">
                                <div id="configJspreadsheetContainer" class="jspreadsheet-container" style="width:100%;height:100%;"></div>
                            </div>
                        </div>
                    </div>
                    <div title="扩展字段" name="extended" style="height:100%;">
                        <div class="tab-content-wrapper">
                            <div class="tab-body" style="width:100%;height:100%;">
                                <div id="extendedJspreadsheetContainer" class="jspreadsheet-container" style="width:100%;height:100%;"></div>
                            </div>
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

    // Jspreadsheet 实例
    var importConfigHelper = null;
    var importExtendedHelper = null;

    // 当前选中的协议节点
    var currentProtocolNode = null;

    // ================================================================
    // 1. 国际化
    // ================================================================
    function initI18n() {
        document.title = _loginUserLanguageResource.importProtocol;
        var uploadProtocolListPanel = mini.get('uploadProtocolListPanel');
        if (uploadProtocolListPanel) {
        	uploadProtocolListPanel.setTitle(_loginUserLanguageResource.uploadProtocolList || '上传协议列表');
        }
        var uploadLabel = document.getElementById('uploadLabel');
        if (uploadLabel) uploadLabel.textContent = _loginUserLanguageResource.uploadFile;
        var saveAll = mini.get('saveAllBtn');
        if (saveAll) saveAll.setText(_loginUserLanguageResource.saveAll);
        var tabs = mini.get('mainTabs');
        if (tabs) {
            var tabsData = tabs.getTabs();
            if (tabsData && tabsData.length >= 2) {
                tabs.updateTab(tabsData[0], { title: _loginUserLanguageResource.config});
                tabs.updateTab(tabsData[1], { title: _loginUserLanguageResource.extendedField});
            }
        }
        var tree = mini.get('protocolTree');
        if (tree) tree.setEmptyText(_loginUserLanguageResource.emptyMsg);
    }

    // ================================================================
    // 2. 接收父窗口参数
    // ================================================================
    function setData(data) {
        if (data && data.deviceTypeId) {
            deviceTypeId = data.deviceTypeId;
            deviceTypeName = data.deviceTypeName || '';
        }
        // 显示设备类型提示
        var infoLabel = document.getElementById('infoLabel');
        if (infoLabel && deviceTypeName) {
            infoLabel.innerHTML = _loginUserLanguageResource.owningDeviceType + ': <font color="red">' + deviceTypeName + '</font>，' + (_loginUserLanguageResource.pleaseConfirm || '请确认');
        }
    }

    // ================================================================
    // 3. 文件上传
    // ================================================================
    
    function onFileSelect(e) {
    var form = document.getElementById('uploadForm');
    // 显示遮罩
    mini.mask({ el: document.body, html: loginUserLanguageResource.uploadingFile+'...'});
    // 提交表单
    form.submit();
    // 监听 iframe 加载完成，解析返回结果
    var iframe = document.getElementsByName('uploadFrame')[0];
    iframe.onload = function() {
        mini.unmask(document.body);
        try {
            var responseText = iframe.contentWindow.document.body.innerText;
            var result = JSON.parse(responseText);
            if (result && result.flag) {
                mini.alert(_loginUserLanguageResource.loadSuccessfully);
                // 重新加载树
                var tree = mini.get('protocolTree');
                if (tree) {
                    tree.load(context + '/acquisitionUnitManagerController/getUploadedProtocolTreeData');
                }
            } else {
                mini.alert(_loginUserLanguageResource.uploadDataError);
            }
        } catch(ex) {
            mini.alert(_loginUserLanguageResource.uploadFail);
        }
        // 重置 iframe onload 避免多次绑定
        iframe.onload = null;
    };
}
    

    // ================================================================
    // 4. 树事件
    // ================================================================
    
    function onTreeBeforeLoad(e) {
    }

    function onTreeLoad(e) {
        var tree = e.sender;
        var result = e.result; // 服务端返回的完整数据
        var root = tree.getRootNode();
        if (!root) return;

        var miniColumns = [
            {
                field: 'text',           // 树节点显示字段
                name:"taskname",
                header: _loginUserLanguageResource.importProtocol,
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
        tree.setColumns(miniColumns);

        // 2. 选中第一个协议节点
        var protocolNodes = [];
        function collect(node) {
            if (node.children && node.children.length > 0) {
                for (var i = 0; i < node.children.length; i++) collect(node.children[i]);
            } else {
                if (node.classes == 1) protocolNodes.push(node);
            }
        }
        collect(root);

        if (protocolNodes.length > 0) {
            var targetNode = protocolNodes[0];
            setTimeout(function() {
                tree.selectNode(targetNode);
            }, 50);
        }
    }
    
    function onTreeDrawcell(e) {
    	var field = e.field;
        var record = e.record;
        if (field === 'msg') {
            var value = record.msg || '';
            var saveSign = record.saveSign;
            var color = '#DC2828';
            if (saveSign == 0) {
                color = '#000000';
            }
            e.cellStyle = 'color:' + color + ';';
            e.cellHtml = value ? '<span title="' + value + '">' + value + '</span>' : '';
        } else if (field === 'action') {
            if (record.classes == 1 && record.saveSign != 2) {
                var protocolName = encodeURIComponent(record.text || '');
                var deviceType = encodeURIComponent(deviceTypeId || '');
                var saveSign = encodeURIComponent(record.saveSign || '');
                var msg = encodeURIComponent(record.msg || '');
                e.cellHtml = '<a href="javascript:void(0)" onclick="saveSingleProtocol(\'' + protocolName + '\',\'' + deviceType + '\',\'' + saveSign + '\',\'' + msg + '\')" style="text-decoration:none;">' + (_loginUserLanguageResource.save) + '</a>';
            } else {
                e.cellHtml = '';
            }
        }
    }
    

    function onTreeSelect(e) {
        var node = e.node;
        if (node && node.classes === 1) {
            currentProtocolNode = node;
            // 根据当前激活的Tab加载详情
            var tabs = mini.get('mainTabs');
            var active = tabs.getActiveTab();
            if (active) {
                if (active.name === 'config') {
                    loadConfigDetail(node);
                } else if (active.name === 'extended') {
                    loadExtendedDetail(node);
                }
            }
        }
    }

    // ================================================================
    // 5. Tab切换
    // ================================================================
    function onTabChanged(e) {
        if (!currentProtocolNode) return;
        var tabs = mini.get('mainTabs');
        var active = tabs.getActiveTab();
        if (active) {
            if (active.name === 'config') {
                loadConfigDetail(currentProtocolNode);
            } else if (active.name === 'extended') {
                loadExtendedDetail(currentProtocolNode);
            }
        }
    }

    // ================================================================
    // 6. 加载配置详情 (Jspreadsheet)
    // ================================================================
    function loadConfigDetail(node) {
        var protocolCode = node.code;
        var protocolName = node.text;
        var classes = node.classes;

        var container = document.getElementById('configJspreadsheetContainer');
        if (!container) return;

        var loading = mini.loading(_loginUserLanguageResource.loadingData, _loginUserLanguageResource.tip);
        $.ajax({
            type: 'POST',
            url: context + '/acquisitionUnitManagerController/getUploadedProtocolItemsConfigData',
            data: {
                protocolName: protocolName,
                classes: classes,
                code: protocolCode
            },
            dataType: 'json',
            success: function(result) {
                mini.hideMessageBox(loading);
                if (importConfigHelper) {
                    importConfigHelper.destroy();
                    importConfigHelper = null;
                }
                importConfigHelper = createConfigJspreadsheet(container);
                importConfigHelper.setData(result.totalRoot || []);
            },
            error: function() {
                mini.hideMessageBox(loading);
                mini.alert(_loginUserLanguageResource.requestFailed);
            }
        });
    }

    // 创建配置Jspreadsheet
    function createConfigJspreadsheet(container) {
        var helper = {};
        helper.divid = 'configJspreadsheetContainer';
        helper.sheet = null;

        // 12 列（首列 hidden 存 id）
        helper.to2DArray = function(data) {
            return (data || []).map(function(row) {
                row = row || {};
                return [
                    row.id || '', row.title || '', row.addr || '', row.storeDataType || '',
                    row.quantity || '', row.RWType || '', row.acqMode || '', row.IFDataType || '',
                    row.prec || '', row.ratio || '', row.unit || '', row.resolutionMode || ''
                ];
            });
        };

        // 自适应铺满：11 个可见列基准总宽 960；容器不足保持基准列宽 + 横向滚动条，
        // 容器足够宽时按基准宽度等比放大铺满
        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { noShrink: true, padding: 2 });
        };

        // 强制纯黑字体，覆盖只读灰
        helper.applyReadOnlyStyles = function() {
            setTimeout(function() {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 12; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        // 深度遍历内部子节点，防止 div 覆盖
                        var divs = td.getElementsByTagName('div');
                        for (var i = 0; i < divs.length; i++) {
                            divs[i].style.setProperty('color', '#000000', 'important');
                        }
                    }
                }
            }, 100);
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var sheetData = helper.to2DArray(data);
            var R = _loginUserLanguageResource;

            // nestedHeaders 的 colspan 按可见列折算（hidden idx 列不占位）：
            // 名称列 1 + 下位机 5 + 上位机 5 = 11 个可见列
            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                columnHeaderHeight: [35, 30],
                contextMenu: false,
                onload: function() {
                    var ws = worksheets && worksheets[0];
                    if (!ws) return;
                    helper.sheet = ws;
                    helper.applyReadOnlyStyles();
                    helper.resizeColumnsToFit(ws, element.clientWidth);
                },
                worksheets: [{
                    data: sheetData,
                    nestedHeaders: [[
                        { title: '', colspan: 1 },
                        { title: R.lowerComputer, colspan: 5 },
                        { title: R.upperComputer, colspan: 5 }
                    ]],
                    columns: [
                        { type: 'hidden', title: R.idx, width: 50, readOnly: true },
                        { type: 'text', title: R.name, width: 130, readOnly: true },
                        { type: 'text', title: R.startAddress, width: 80, readOnly: true },
                        { type: 'text', title: R.storeDataType, width: 90, readOnly: true },
                        { type: 'text', title: R.quantity, width: 90, readOnly: true },
                        { type: 'text', title: R.RWType, width: 80, readOnly: true },
                        { type: 'text', title: R.acqMode, width: 80, readOnly: true },
                        { type: 'text', title: R.IFDataType, width: 90, readOnly: true },
                        { type: 'text', title: R.prec, width: 80, readOnly: true },
                        { type: 'text', title: R.ratio, width: 80, readOnly: true },
                        { type: 'text', title: R.unit, width: 80, readOnly: true },
                        { type: 'text', title: R.resolutionMode, width: 80, readOnly: true }
                    ],
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSorting: true, columnResize: true, rowResize: true
                }]
            });
            helper.sheet = worksheets[0];
            helper.applyReadOnlyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyReadOnlyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.destroy = function() {
            jspUnbindResize(helper);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };
        return helper;
    }

    // ================================================================
    // 7. 加载扩展字段详情 (Jspreadsheet)
    // ================================================================
    function loadExtendedDetail(node) {
        var protocolCode = node.code;
        var protocolName = node.text;
        var classes = node.classes;

        var container = document.getElementById('extendedJspreadsheetContainer');
        if (!container) return;

        var loading = mini.loading(_loginUserLanguageResource.loadingData, _loginUserLanguageResource.tip);
        $.ajax({
            type: 'POST',
            url: context + '/acquisitionUnitManagerController/getUploadedProtocolExtendedFieldsConfigData',
            data: {
                protocolName: protocolName,
                classes: classes,
                code: protocolCode
            },
            dataType: 'json',
            success: function(result) {
                mini.hideMessageBox(loading);
                if (importExtendedHelper) {
                    importExtendedHelper.destroy();
                    importExtendedHelper = null;
                }
                importExtendedHelper = createExtendedJspreadsheet(container);
                importExtendedHelper.operationList = result.operationList || [];
                importExtendedHelper.additionalConditionsList = result.additionalConditionsList || [];
                importExtendedHelper.setData(result.totalRoot || []);
            },
            error: function() {
                mini.hideMessageBox(loading);
                mini.alert(_loginUserLanguageResource.requestFailed || '请求失败');
            }
        });
    }

    // 创建扩展字段Jspreadsheet
    function createExtendedJspreadsheet(container) {
        var helper = {};
        helper.divid = 'extendedJspreadsheetContainer';
        helper.sheet = null;
        helper.operationList = [];
        helper.additionalConditionsList = [];

        // 9 列（首列 hidden 存 id）
        helper.to2DArray = function(data) {
            return (data || []).map(function(row) {
                row = row || {};
                return [
                    row.id || '', row.title || '', row.title1 || '', row.operation || '',
                    row.title2 || '', row.prec || '', row.ratio || '', row.unit || '', row.additionalConditions || ''
                ];
            });
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { minWidth: 80 });
        };

        // 字段1/字段2 空值提示：灰字斜体占位，非空恢复黑字
        helper.renderPlaceholder = function(td, value) {
            td.style.textAlign = 'center';
            if (value === '' || value === null || value === undefined) {
                td.style.color = 'gray';
                td.style.fontStyle = 'italic';
                td.innerHTML = (_loginUserLanguageResource.doubleClickCellTip || 'Double click') + '...';
            } else {
                td.style.setProperty('color', '#000000', 'important');
                td.style.fontStyle = '';
                td.innerHTML = value;
            }
        };

        // 强制纯黑字体（字段占位列 c=2/c=4 由 renderPlaceholder 控制，不覆盖）
        helper.applyReadOnlyStyles = function() {
            setTimeout(function() {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 1; c < 9; c++) {
                        if (c === 2 || c === 4) continue;
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        var divs = td.getElementsByTagName('div');
                        for (var i = 0; i < divs.length; i++) {
                            divs[i].style.setProperty('color', '#000000', 'important');
                        }
                    }
                }
            }, 50);
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var sheetData = helper.to2DArray(data);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                columnHeaderHeight: [30],
                contextMenu: false,
                onload: function() {
                    var ws = worksheets && worksheets[0];
                    if (!ws) return;
                    helper.sheet = ws;
                    helper.applyReadOnlyStyles();
                    helper.resizeColumnsToFit(ws, element.clientWidth);
                },
                worksheets: [{
                    data: sheetData,
                    columns: [
                        { type: 'hidden', title: R.idx, width: 50, readOnly: true },
                        { type: 'text', title: R.name, width: 200, readOnly: true },
                        { type: 'text', title: R.dataColumn + '1', width: 200, readOnly: true, render: helper.renderPlaceholder },
                        { type: 'dropdown', title: R.fourOperation, width: 80, readOnly: true, source: helper.operationList },
                        { type: 'text', title: R.dataColumn + '2', width: 200, readOnly: true, render: helper.renderPlaceholder },
                        { type: 'text', title: R.prec, width: 80, readOnly: true },
                        { type: 'text', title: R.ratio, width: 80, readOnly: true },
                        { type: 'text', title: R.unit, width: 80, readOnly: true },
                        { type: 'dropdown', title: R.additionalConditions, width: 150, readOnly: true, source: helper.additionalConditionsList }
                    ],
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSorting: true, columnResize: true, rowResize: true
                }]
            });
            helper.sheet = worksheets[0];
            helper.applyReadOnlyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyReadOnlyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.destroy = function() {
            jspUnbindResize(helper);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };
        return helper;
    }

    function saveSingleProtocol(protocolName, deviceType, saveSign, msg) {
        protocolName = decodeURIComponent(protocolName);
        deviceType = decodeURIComponent(deviceType);
        saveSign = decodeURIComponent(saveSign);
        msg = decodeURIComponent(msg);
        if (parseInt(saveSign) > 0) {
            mini.confirm(msg, _loginUserLanguageResource.confirm, function(action) {
                if (action == 'ok') {
                    doSaveSingleProtocol(protocolName, deviceType);
                }
            });
        } else {
            doSaveSingleProtocol(protocolName, deviceType);
        }
    }

    function doSaveSingleProtocol(protocolName, deviceType) {
        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.updateWait });
        $.ajax({
            url: context + '/acquisitionUnitManagerController/saveSingelImportedProtocol',
            type: 'POST',
            data: {
                protocolName: protocolName,
                deviceType: deviceType
            },
            dataType: 'json',
            success: function(result) {
                mini.unmask(document.body);
                if (result.success) {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                    // 刷新树
                    var tree = mini.get('protocolTree');
                    if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedProtocolTreeData');
                    // 刷新父页面协议树
                    if (window.parent && window.parent.refreshProtocolTree) {
                        window.parent.refreshProtocolTree();
                    }
                } else {
                    mini.alert('<font color="red">' + (_loginUserLanguageResource.saveFailed ) + '</font>');
                }
            },
            error: function() {
                mini.unmask(document.body);
                mini.alert(_loginUserLanguageResource.requestFailed );
            }
        });
    }

    // ================================================================
    // 保存全部
    // ================================================================
    function onSaveAll() {
        var tree = mini.get('protocolTree');
        var nodes = tree.getData(); // 获取所有节点数据
        // 收集所有协议节点（classes==1）
        var protocolNames = [];
        function collect(node) {
            if (node.classes === 1 && node.saveSign !== 2) {
                protocolNames.push(node.text);
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) collect(node.children[i]);
            }
        }
        // 需要从树的数据中收集，但树的数据结构可能为数组
        var root = tree.getRootNode();
        if (root && root.children) {
            for (var i = 0; i < root.children.length; i++) collect(root.children[i]);
        }

        if (protocolNames.length === 0) {
            mini.alert(_loginUserLanguageResource.noDataCanBeSaved);
            return;
        }

        // 检查是否有冲突（saveSign==1表示覆盖，2表示无权限）
        var hasOverlay = false;
        var hasCollision = false;
        // 简单通过树的节点标志判断，实际需从后端获取
        // 这里我们简化：直接询问用户
        var msg = '';
        var overlayCount = 0;
        var collisionCount = 0;
        // 实际应从节点属性获取，但此处简化
        mini.confirm(_loginUserLanguageResource.confirmOperation, _loginUserLanguageResource.confirm, function(action) {
            if (action === 'ok') {
                var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.updateWait});
                $.ajax({
                    type: 'POST',
                    url: context + '/acquisitionUnitManagerController/saveAllImportedProtocol',
                    data: {
                        protocolName: protocolNames.join(','),
                        deviceType: deviceTypeId
                    },
                    dataType: 'json',
                    success: function(result) {
                        mini.unmask(document.body);
                        if (result.success) {
                            mini.alert(_loginUserLanguageResource.savedSuccessfully);
                            // 刷新树
                            var tree = mini.get('protocolTree');
                            if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedProtocolTreeData');
                            // 刷新主页面协议树
                            if (window.parent && window.parent.refreshProtocolTree) {
                                window.parent.refreshProtocolTree();
                            }
                        } else {
                            mini.alert(_loginUserLanguageResource.saveFailed );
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
    // 9. 页面初始化
    // ================================================================
    $(document).ready(function() {
        mini.parse();
        initI18n();
    });
</script>
</body>
</html>