<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>导入采控单元</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#f5f5f5; }
        .main-container { width:100%; height:100%; display:flex; flex-direction:column; }
        .mini-toolbar { flex-shrink:0; padding:4px 8px; border-bottom:1px solid #e8e8e8; background:#fafafa; display:flex; align-items:center; flex-wrap:wrap; gap:4px; }
        .tree-wrapper { width:100%; height:100%; }
        .mini-treegrid { width:100%; height:100%; }
        .jspreadsheet-container { width:100%; height:100%; overflow:auto; box-sizing:border-box; }
        .right-tab-area { padding:4px; height:100%; background:#fff; }
    </style>
</head>
<body>
<div class="main-container">
    <!-- 工具栏 -->
    <div class="mini-toolbar">
        <span style="font-size:12px;color:#666;" id="uploadLabel">上传文件</span>
        <form id="uploadForm" action="<%=context%>/acquisitionUnitManagerController/uploadImportedAcqUnitFile" method="post" enctype="multipart/form-data" target="uploadFrame" style="display:inline;">
            <input id="fileUpload" class="mini-htmlfile" name="file" style="width:300px;" limitType="*.json" onfileselect="onFileSelect" />
            <iframe name="uploadFrame" style="display:none;"></iframe>
        </form>
        <span id="infoLabel"></span>
        <span style="flex:1;"></span>
        <button id="saveAllBtn" class="mini-button"  plain="true" iconCls="save" onclick="onSaveAll()">保存全部</button>
    </div>
    <!-- 主体：左右 Splitter -->
    <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
        <!-- 左侧树 -->
        <div size="25%" showCollapseButton="true" collapseDirection="left" minSize="200">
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
                    <!-- 列将在 onLoad 中动态创建 -->
                </div>
            </div>
        </div>
        <!-- 右侧表格 -->
        <div size="75%" showCollapseButton="false">
            <div style="padding:4px;height:100%;background:#fff;">
                <div id="configContainer" class="jspreadsheet-container"></div>
            </div>
        </div>
    </div>
</div>

<script>
    var context = '<%=context%>';
    var deviceTypeId = '';
    var deviceTypeName = '';

    // Jspreadsheet 实例
    var importAcqUnitHelper = null;
    // 当前选中的节点
    var currentTreeNode = null;

    // ================================================================
    // 国际化
    // ================================================================
    function initI18n() {
        document.title = _loginUserLanguageResource.importAcqUnit;
        var uploadLabel = document.getElementById('uploadLabel');
        if (uploadLabel) uploadLabel.textContent = _loginUserLanguageResource.uploadFile;
        var saveAll = mini.get('saveAllBtn');
        if (saveAll) saveAll.setText(_loginUserLanguageResource.saveAll);
        var tree = mini.get('unitTree');
        if (tree) tree.setEmptyText(_loginUserLanguageResource.emptyMsg);
    }

    // ================================================================
    // 接收父窗口数据
    // ================================================================
    function setData(data) {
        if (data && data.deviceTypeId) {
            deviceTypeId = data.deviceTypeId;
            deviceTypeName = data.deviceTypeName || '';
        }
        //var infoLabel = document.getElementById('infoLabel');
        //if (infoLabel && deviceTypeName) {
        //    infoLabel.innerHTML = _loginUserLanguageResource.targetType + ': 【<font color="red">' + deviceTypeName + '</font>】，' + (_loginUserLanguageResource.pleaseConfirm);
        //}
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
                        tree.load(context + '/acquisitionUnitManagerController/getUploadedAcqUnitTreeData');
                    }
                } else {
                    mini.alert(_loginUserLanguageResource.uploadDataError || '上传数据错误');
                }
            } catch(ex) {
                mini.alert(_loginUserLanguageResource.uploadFail || '上传失败');
            }
            iframe.onload = null;
        };
        // 清空 file 控件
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
        // 固定列（与 ImportAcqUnitContentTreeInfoStore 的 columns 一致）
        var columns = [
            {
                field: 'text',
                name:"taskname",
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

        // 默认选中第一个可保存的节点（classes==1 或 classes==2）
        var root = tree.getRootNode();
        if (root && root.children) {
            var targetNode = null;
            // 优先选 classes==2（组），其次 classes==1（单元）
            function findNode(nodes) {
                if (targetNode) return;
                for (var i = 0; i < nodes.length; i++) {
                    var node = nodes[i];
                    // 先找 classes==2
                    if (node.classes === 2) {
                        targetNode = node;
                        return;
                    }
                    if (node.children && node.children.length > 0) {
                        findNode(node.children);
                    }
                }
                // 如果没找到 classes==2，再找 classes==1
                if (!targetNode) {
                    for (var i = 0; i < nodes.length; i++) {
                        var node = nodes[i];
                        if (node.classes === 1) {
                            targetNode = node;
                            return;
                        }
                        if (node.children && node.children.length > 0) {
                            findNode(node.children);
                        }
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
        if (field === 'msg' && record.classes==1) {
        	onMsgRenderer(e);
        } else if (field === 'action' && record.classes==1) {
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
            // 目录节点：如果有子节点，取第一个子节点加载
            if (node.children && node.children.length > 0) {
                var child = node.children[0];
                loadConfigDataByNode(tree,child);
            } else {
                clearJspreadsheet();
            }
        } else if (node.classes === 1 || node.classes === 2) {
            loadConfigDataByNode(tree,node);
        } else {
            clearJspreadsheet();
        }
    }

    function loadConfigDataByNode(tree,node) {
        // 根据节点类型准备参数（与 CreateUploadedAcqUnitContentInfoTable 逻辑一致）
        var protocolName = node.protocol || '';
        var protocolDeviceType = node.protocolDeviceType || '';
        var classes = node.classes;
        var unitName = '';
        var groupName = '';
        var groupType = 0;

        if (classes === 1) {
            unitName = node.text || '';
        } else if (classes === 2) {
            // 组节点：需要从父节点取单元名称
            var parent = tree.getParentNode(node);
            if (parent) {
                unitName = parent.text || '';
            }
            groupName = node.text;
            groupType = node.type;
        }

        loadConfigData(protocolName, protocolDeviceType, classes, unitName, groupName, groupType);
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
    // 操作列渲染器（保存按钮）
    // ================================================================
    function onActionRenderer(e) {
        var record = e.record;
        if ((record.classes === 1 || record.classes === 2) && record.saveSign != 2) {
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

    // ================================================================
    // 加载配置数据（Jspreadsheet）
    // ================================================================
    function loadConfigData(protocolName, protocolDeviceType, classes, unitName, groupName, groupType) {
        var container = document.getElementById('configContainer');
        if (!container) return;
        // 清空旧表格
        if (importAcqUnitHelper) {
            importAcqUnitHelper.destroy();
            importAcqUnitHelper = null;
        }

        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.loadingData || '加载中...' });
        $.ajax({
            type: 'POST',
            url: context + '/acquisitionUnitManagerController/getUploadedAcqUnitItemsConfigData',
            data: {
                protocolName: protocolName,
                protocolDeviceType: protocolDeviceType,
                classes: classes,
                unitName: unitName,
                groupName: groupName,
                groupType: groupType
            },
            dataType: 'json',
            success: function(result) {
                mini.unmask(document.body);
                if (!result.success) {
                    mini.alert(result.message || _loginUserLanguageResource.requestFailed);
                    return;
                }
                var data = result.totalRoot || [];
                if (data.length === 0) {
                    // 填充30行空对象
                    for (var i = 0; i < 30; i++) data.push({});
                }
                // 设置面板标题为单元名称
                var title = unitName || groupName || '配置';
                var panel = document.getElementById('configContainer');
                if (panel) {
                    // 如果希望显示标题，可添加顶部标题，但这里简化为直接渲染表格
                }
                importAcqUnitHelper = createAcqUnitJspreadsheet(container, data, classes, groupType);
            },
            error: function() {
                mini.unmask(document.body);
                mini.alert(_loginUserLanguageResource.requestFailed);
            }
        });
    }

    // 创建 Jspreadsheet 表格（对齐 ExtJS ImportAcqUnitContentJspreadsheetHelper）
    function createAcqUnitJspreadsheet(container, data, classes, groupType) {
        var helper = {};
        helper.divid = (container && container.id) ? container.id : 'configContainer';
        helper.sheet = null;
        helper.classes = classes;
        helper.groupType = groupType;
        helper._resizeTimer = null;

        helper.to2DArray = function(data) {
            return (data || []).map(function(row) {
                row = row || {};
                return [
                    row.id || '',
                    row.title || '',
                    row.addr || '',
                    row.RWType || '',
                    row.unit || '',
                    row.resolutionMode || '',
                    row.bitIndex || '',
                    row.dailyTotalCalculate ? 1 : 0,
                    row.dailyTotalCalculateName || ''
                ];
            });
        };

        // 只放大不压缩：容器不足保持基准列宽 + 横向滚动条（对齐 ExtJS 版语义）
        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { noShrink: true, padding: 2 });
        };

        helper.applyReadOnlyStyles = function() {
            setTimeout(function() {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 9; c++) {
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

            // 隐藏列直接写成 type:'hidden'（不用 hideColumn，避免刷新/重建后隐藏列重现）
            var hiddenIndex = [0];
            if (helper.classes == 2 && helper.groupType == 0) {
                hiddenIndex = hiddenIndex.concat([2, 3, 4, 5, 6]);
            } else {
                hiddenIndex = hiddenIndex.concat([2, 3, 4, 5, 6, 7, 8]);
            }
            var hiddenMap = {};
            for (var h = 0; h < hiddenIndex.length; h++) hiddenMap[hiddenIndex[h]] = true;

            var columns = [
                { type: 'text', title: R.idx, width: 50, readOnly: true },
                { type: 'text', title: R.name, width: 140, readOnly: true },
                { type: 'text', title: R.startAddress, width: 60, readOnly: true },
                { type: 'dropdown', title: R.RWType, width: 80, readOnly: true, source: [R.readOnly, R.readWrite] },
                { type: 'text', title: R.unit, width: 80, readOnly: true },
                { type: 'dropdown', title: R.resolutionMode, width: 80, readOnly: true, source: [R.switchingValue, R.enumValue, R.numericValue] },
                { type: 'text', title: '', width: 80, readOnly: true },
                { type: 'checkbox', title: R.dailyCalculate, width: 80, readOnly: true },
                { type: 'text', title: R.dailyCalculateColumn, width: 80, readOnly: true }
            ];
            for (var c = 0; c < columns.length; c++) {
                if (hiddenMap[c]) columns[c].type = 'hidden';
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                columnHeaderHeight: [30],
                contextMenu: false,
                onload: function() {
                    helper.sheet = worksheets[0];
                    helper.applyReadOnlyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                worksheets: [{
                    data: sheetData,
                    columns: columns,
                    minDimensions: [9, Math.max(sheetData.length, 30)],
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true
                }]
            });

            helper.sheet = worksheets[0];
            // 装载公共交互：复制/粘贴固定本表（无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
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
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };

        helper.createTable(data);
        return helper;
    }

    function clearJspreadsheet() {
        if (importAcqUnitHelper) {
            importAcqUnitHelper.destroy();
            importAcqUnitHelper = null;
        }
        var container = document.getElementById('configContainer');
        if (container) container.innerHTML = '';
    }

    // ================================================================
    // 单个保存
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
        var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.savingData});
        $.ajax({
            url: context + '/acquisitionUnitManagerController/saveSingelImportedAcqUnit',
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
                    mini.alert(_loginUserLanguageResource.savedSuccessfully || '保存成功');
                    // 刷新树
                    var tree = mini.get('unitTree');
                    if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedAcqUnitTreeData');
                    // 刷新父页面的单元树
                    if (window.parent && window.parent.refreshAcqUnitTree) {
                        window.parent.refreshAcqUnitTree();
                    }
                } else {
                    mini.alert('<font color="red">' + (_loginUserLanguageResource.saveFailed || '保存失败') + '</font>');
                }
            },
            error: function() {
                mini.unmask(document.body);
                mini.alert(_loginUserLanguageResource.requestFailed || '请求失败');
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
            mini.alert(_loginUserLanguageResource.noDataCanBeSaved);
            return;
        }
        alert(unitNames.join(','));
        mini.confirm(_loginUserLanguageResource.confirmOperation, _loginUserLanguageResource.confirm, function(action) {
            if (action == 'ok') {
                var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.savingData });
                $.ajax({
                    url: context + '/acquisitionUnitManagerController/saveAllImportedAcqUnit',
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
                            if (tree) tree.load(context + '/acquisitionUnitManagerController/getUploadedAcqUnitTreeData');
                            if (window.parent && window.parent.refreshAcqUnitTree) {
                                window.parent.refreshAcqUnitTree();
                            }
                        } else {
                            mini.alert('<font color="red">' + (_loginUserLanguageResource.saveFailed ) + '</font>');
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