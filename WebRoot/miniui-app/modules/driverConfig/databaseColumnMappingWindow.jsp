<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String context = path;
%>
<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">
    <title>字段映射表</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <style>
        html,
        body {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
        }

        .main-container {
            position: relative;
            width: 100%;
            height: 100%;
        }

        .mini-splitter {
            width: 100%;
            height: 100%;
            border: none;
        }

        .left-tree-area {
            padding: 4px;
            height: 100%;
            background: #fafafa;
        }

        .right-tab-area {
            padding: 4px;
            height: 100%;
            background: #fff;
        }

        .mini-toolbar {
            padding: 4px 8px;
            border-bottom: 1px solid #e8e8e8;
            background: #fafafa;
            display: flex;
            align-items: center;
        }

        .jspreadsheet-container {
            width: 100%;
            height: 100%;
            overflow: auto;
            box-sizing: border-box;
        }

        /* 运行状态布局：由 splitter 直接控制，无需额外样式 */
        .tab-content-wrapper {
            height: 100%;
            display: flex;
            flex-direction: column;
        }

        .tab-body {
            flex: 1;
            overflow: hidden;
            padding: 0;
        }

        .tab-body .mini-splitter {
            width: 100%;
            height: 100%;
        }

        /* 面板内表格铺满 */
        .panel-grid {
            width: 100%;
            height: 100%;
        }

    </style>
</head>

<body>
    <div class="main-container">
        <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
            <!-- 左侧协议树 -->
            <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                <div class="left-tree-area">
                    <div id="protocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" allowAlternating="true" onbeforeload="onTreeBeforeLoad" onload="onTreeLoad" onnodeselect="onTreeSelect">
                        <div property="emptyText" class="empty-msg">No Protocol</div>
                    </div>
                </div>
            </div>
            <!-- 右侧 Tab 区域 -->
            <div size="80%" showCollapseButton="false">
                <div class="right-tab-area">
                    <div id="mainTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="0" onactivechanged="onTabChanged">
                        <!-- Tab1: 运行状态字段关联 -->
                        <div title="运行状态字段关联" name="runstatus" style="height:100%;">
                            <div class="tab-content-wrapper">
                                <div class="mini-toolbar">
                                    <span style="flex:1;"></span>
                                    <span id="runStatusInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                    <button id="runStatusSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="onRunStatusSave()">保存</button>
                                </div>
                                <div class="tab-body">
                                    <!-- 左右 splitter -->
                                    <div id="runStatusSplitter" class="mini-splitter" vertical="false" style="width:100%;height:100%;">
                                        <!-- 左侧：运行状态列选择 -->
                                        <div size="50%" showCollapseButton="false">
                                            <div id="runStatusItemsPanel" class="mini-panel" title="" style="width:100%;height:100%;" showCollapseButton="false" showCloseButton="false" allowResize="false" bodyStyle="padding:0;">
                                                <div id="runStatusItemsGrid" class="mini-datagrid" style="height:100%;" showPager="false" allowAlternating="true" url="" dataField="totalRoot" totalField="totalCount" onbeforeload="onRunStatusItemsBeforeLoad" onload="onRunStatusItemsLoad" onselectionchanged="onRunStatusItemSelect">
                                                </div>
                                            </div>
                                        </div>
                                        <!-- 右侧：上下 splitter -->
                                        <div size="50%" showCollapseButton="false">
                                            <div id="runConditionSplitter" class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                                                <!-- 上：运行条件配置 -->
                                                <div size="50%" showCollapseButton="false">
                                                    <div id="runConditionPanel" class="mini-panel" title="" style="width:100%;height:100%;" showCollapseButton="false" showCloseButton="false" allowResize="false" bodyStyle="padding:0;">
                                                        <div id="runConditionGrid" class="mini-datagrid" style="height:100%;" showPager="false" multiSelect="true" allowCellSelect="true" allowRowSelect="true" url="" dataField="totalRoot" totalField="totalCount" onbeforeload="onRunConditionBeforeLoad" onload="onRunConditionLoad" onselectionchanged="onConditionGridSelectionChanged">
                                                        </div>
                                                    </div>
                                                </div>
                                                <!-- 下：停止条件配置 -->
                                                <div size="50%" showCollapseButton="false">
                                                    <div id="stopConditionPanel" class="mini-panel" title="" style="width:100%;height:100%;" showCollapseButton="false" showCloseButton="false" allowResize="false" bodyStyle="padding:0;">
                                                        <div id="stopConditionGrid" class="mini-datagrid" style="height:100%;" showPager="false" multiSelect="true" allowCellSelect="true" allowRowSelect="true" url="" dataField="totalRoot" totalField="totalCount" onbeforeload="onStopConditionBeforeLoad" onload="onStopConditionLoad" onselectionchanged="onConditionGridSelectionChanged">
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- Tab2: 计算字段关联 -->
                        <div title="计算字段关联" name="calc" style="height:100%;">
                            <div class="tab-content-wrapper">
                                <div class="mini-toolbar">
                                    <span style="flex:1;"></span>
                                    <span id="calcInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                    <button id="calcSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="onCalcSave()">保存</button>
                                </div>
                                <div class="tab-body" style="width:100%;height:100%;">
                                    <div id="calcJspreadsheetContainer" class="jspreadsheet-container" style="width:100%;height:100%;"></div>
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

        var currentProtocolNode = null;
        var deviceTypeIds = '';
        var editFlag = false;

        var calcJspreadsheetHelper = null;

        // ================================================================
        // 1. 国际化
        // ================================================================
        function initI18n() {
            var tabs = mini.get('mainTabs');
            if (tabs) {
                var tabsData = tabs.getTabs();
                if (tabsData && tabsData.length >= 2) {
                    tabs.updateTab(tabsData[0], {
                        title: _loginUserLanguageResource.operatingStatusFieldMapping
                    });
                    tabs.updateTab(tabsData[1], {
                        title: _loginUserLanguageResource.calculatedFieldMapping
                    });
                }
            }
            mini.get('runStatusSaveBtn').setText(_loginUserLanguageResource.save);
            mini.get('calcSaveBtn').setText(_loginUserLanguageResource.save);
            document.title = _loginUserLanguageResource.fieldMappingTable;
            var tree = mini.get('protocolTree');
            if (tree) tree.setEmptyText(_loginUserLanguageResource.emptyMsg);

            var leftPanel = mini.get('runStatusItemsPanel');
            if (leftPanel) leftPanel.setTitle(_loginUserLanguageResource.runStatusColumnSelect);

            var runPanel = mini.get('runConditionPanel');
            if (runPanel) runPanel.setTitle(_loginUserLanguageResource.runConditionConfig);

            var stopPanel = mini.get('stopConditionPanel');
            if (stopPanel) stopPanel.setTitle(_loginUserLanguageResource.stopConditionConfig);
        }

        // ================================================================
        // 2. 接收父窗口参数
        // ================================================================
        function setData(data) {
            if (data && data.deviceTypeIds) {
                deviceTypeIds = data.deviceTypeIds;
                editFlag = data.editFlag;
            }
            var tree = mini.get('protocolTree');
            if (tree) {
                tree.load(context + '/acquisitionUnitManagerController/modbusProtocolAddrMappingTreeData');
            }
        }

        // ================================================================
        // 3. 树事件（静态定义）
        // ================================================================
        function onTreeBeforeLoad(e) {
            var params = e.params || {};
            params.deviceTypeIds = deviceTypeIds;
            e.params = params;
        }

        function onTreeLoad(e) {
            var tree = e.sender;
            var root = tree.getRootNode();
            if (!root) return;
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
                tree.selectNode(protocolNodes[0]);
            }
        }

        function onTreeSelect(e) {
            var node = e.node;
            if (node && node.classes === 1) {
                currentProtocolNode = node;
                // 根据当前激活的Tab加载数据
                var tabs = mini.get('mainTabs');
                var active = tabs.getActiveTab();
                if (active) {
                    if (active.name === 'runstatus') {
                        loadRunStatusItems(node);
                    } else if (active.name === 'calc') {
                        loadCalcConfigData(node);
                    }
                }
            }
        }

        // ================================================================
        // 4. Tab 切换
        // ================================================================
        function onTabChanged(e) {
            if (!currentProtocolNode) return;
            var tabs = mini.get('mainTabs');
            var active = tabs.getActiveTab();
            if (active) {
                if (active.name === 'runstatus') {
                    loadRunStatusItems(currentProtocolNode);
                } else if (active.name === 'calc') {
                    loadCalcConfigData(currentProtocolNode);
                }
            }
        }

        function loadRunStatusItems(node) {
            var grid = mini.get('runStatusItemsGrid');
            if (!grid) return;
            // 设置 URL（如果还未设置）
            if (!grid.getUrl()) {
                grid.setUrl(context + '/acquisitionUnitManagerController/getProtocolRunStatusItems');
            }
            // 加载，参数在 onbeforeload 中自动附加
            grid.load();
        }

        function onRunStatusItemsBeforeLoad(e) {
            var grid = e.sender;
            var params = e.params || {};
            // 从当前选中的协议节点获取参数
            if (currentProtocolNode) {
                params.classes = currentProtocolNode.classes || 1;
                params.deviceType = currentProtocolNode.deviceType || 0;
                params.protocolCode = currentProtocolNode.code || '';
            }
            e.params = params;
        }

        function onRunStatusItemsLoad(e) {
            var grid = e.sender;
            var result = e.result;
            if (!result || !result.success) return;

            // 动态列
            if (result.columns && result.columns.length > 0) {
                var columns = result.columns;
                var miniColumns = [];
                for (var i = 0; i < columns.length; i++) {
                    var col = columns[i];
                    var miniCol = {
                        header: col.header,
                        headerAlign: 'center',
                        align: 'center'
                    };

                    if (col.dataIndex === 'id') {
                        miniCol.type = 'indexcolumn';
                        miniCol.width = 50;
                    } else {
                        //miniCol.flex = 1;
                        //miniCol.width = 200;
                        miniCol.field = col.dataIndex;
                        miniCol.width = "100%";
                    }
                    miniColumns.push(miniCol);
                }
                grid.setColumns(miniColumns);
            }

            // 选中已配置的行
            if (result.configedRunStatusIndex !== undefined && result.configedRunStatusIndex >= 0) {
                grid.select(result.configedRunStatusIndex);
                setTimeout(function() {
                    grid.scrollIntoView(result.configedRunStatusIndex);
                }, 150);
            } else {
                // 清空右侧两个 Grid
                var runGrid = mini.get('runConditionGrid');
                runGrid.setData([]);
                var stopGrid = mini.get('stopConditionGrid');
                stopGrid.setData([]);
            }
        }

        function onRunStatusItemSelect(e) {
            var grid = e.sender;
            var row = grid.getSelected();
            if (!row) {
                // 清空右侧两个 Grid
                var runGrid = mini.get('runConditionGrid');
                runGrid.setData([]);
                var stopGrid = mini.get('stopConditionGrid');
                stopGrid.setData([]);
                return;
            }
            var runGrid = mini.get('runConditionGrid');
            var stopGrid = mini.get('stopConditionGrid');
            if (!runGrid.getUrl()) {
                runGrid.setUrl(context + '/acquisitionUnitManagerController/getProtocolRunStatusItemsMeaning');
            }
            if (!stopGrid.getUrl()) {
                stopGrid.setUrl(context + '/acquisitionUnitManagerController/getProtocolRunStatusItemsMeaning');
            }
            runGrid.load();
            stopGrid.load();
        }

        function onRunConditionBeforeLoad(e) {
            var params = e.params || {};
            // 获取当前选中的运行状态行
            var itemsGrid = mini.get('runStatusItemsGrid');
            var row = itemsGrid.getSelected();
            if (row) {
                params.status = 1;
                params.deviceType = row.deviceType;
                params.protocolCode = row.protocolCode;
                params.itemName = row.itemName;
                params.itemColumn = row.itemColumn;
                params.bitIndex = row.bitIndex || '';
                params.resolutionMode = row.resolutionMode;
            }
            e.params = params;
        }

        function onRunConditionLoad(e) {
            var grid = e.sender;
            var result = e.result;
            if (!result || !result.success) return;

            var resolutionMode = result.resolutionMode;
            var columns = [];
            var multiSelect = true;

            if (resolutionMode === 1 || resolutionMode === 0) {
                // 枚举/开关量：多选，显示 值 + 含义，不可编辑
                columns = [{
                        type: 'checkcolumn',
                        width: 40
                    },
                    {
                        type: 'indexcolumn',
                        header: _loginUserLanguageResource.idx,
                        align: 'center',
                        headerAlign: 'center',
                        width: 50
                    },
                    {
                        field: 'value',
                        header: _loginUserLanguageResource.value,
                        align: 'center',
                        headerAlign: 'center',
                        width: 80
                    },
                    {
                        field: 'meaning',
                        header: _loginUserLanguageResource.meaning,
                        align: 'center',
                        headerAlign: 'center',
                        flex: 1
                    }
                ];
                multiSelect = true;
                grid.setAllowCellEdit(false);
            } else {
                // 数值型：单选，显示 条件 + 值，值可编辑
                columns = [{
                        type: 'checkcolumn',
                        width: 40
                    },
                    {
                        type: 'indexcolumn',
                        header: _loginUserLanguageResource.idx,
                        align: 'center',
                        headerAlign: 'center',
                        width: 50
                    },
                    {
                        field: 'condition',
                        header: _loginUserLanguageResource.alarmLogic,
                        align: 'center',
                        headerAlign: 'center',
                        width: 100
                    },
                    {
                        field: 'value',
                        header: _loginUserLanguageResource.value,
                        align: 'center',
                        headerAlign: 'center',
                        flex: 1,
                        allowCellEdit: true,
                        editor: {
                            type: 'textbox'
                        } // 允许编辑
                    }
                ];
                multiSelect = false;
                grid.setAllowCellEdit(true);
            }

            grid.setColumns(columns);
            grid.setMultiSelect(multiSelect);
            grid.doLayout();

            // 选中已配置的行
            grid.deselectAll();
            if (result.runValueIndex.length > 0) {
                grid.selects(result.runValueIndex);

                setTimeout(function() {
                    grid.scrollIntoView(result.runValueIndex[result.runValueIndex.length - 1]);
                }, 150);
                //for (var i = 0; i < result.runValueIndex.length; i++) {
                //    grid.select(result.runValueIndex[i]);
                //}
            }
        }

        function onStopConditionBeforeLoad(e) {
            var params = e.params || {};
            var itemsGrid = mini.get('runStatusItemsGrid');
            var row = itemsGrid.getSelected();
            if (row) {
                params.status = 0;
                params.deviceType = row.deviceType;
                params.protocolCode = row.protocolCode;
                params.itemName = row.itemName;
                params.itemColumn = row.itemColumn;
                params.bitIndex = row.bitIndex || '';
                params.resolutionMode = row.resolutionMode;
            }
            e.params = params;
        }

        function onStopConditionLoad(e) {
            var grid = e.sender;
            var result = e.result;
            if (!result || !result.success) return;

            var resolutionMode = result.resolutionMode;
            var columns = [];
            var multiSelect = true;

            if (resolutionMode === 1 || resolutionMode === 0) {
                // 枚举/开关量：多选，显示 值 + 含义，不可编辑
                columns = [{
                        type: 'checkcolumn',
                        width: 40
                    },
                    {
                        type: 'indexcolumn',
                        header: _loginUserLanguageResource.idx,
                        align: 'center',
                        headerAlign: 'center',
                        width: 50
                    },
                    {
                        field: 'value',
                        header: _loginUserLanguageResource.value,
                        align: 'center',
                        headerAlign: 'center',
                        width: 80
                    },
                    {
                        field: 'meaning',
                        header: _loginUserLanguageResource.meaning,
                        align: 'center',
                        headerAlign: 'center',
                        flex: 1
                    }
                ];
                multiSelect = true;
                grid.setAllowCellEdit(false);
            } else {
                // 数值型：单选，显示 条件 + 值，值可编辑
                columns = [{
                        type: 'checkcolumn',
                        width: 40
                    },
                    {
                        type: 'indexcolumn',
                        header: _loginUserLanguageResource.idx,
                        align: 'center',
                        headerAlign: 'center',
                        width: 50
                    },
                    {
                        field: 'condition',
                        header: _loginUserLanguageResource.alarmLogic,
                        align: 'center',
                        headerAlign: 'center',
                        width: 100
                    },
                    {
                        field: 'value',
                        header: _loginUserLanguageResource.value,
                        align: 'center',
                        headerAlign: 'center',
                        flex: 1,
                        allowCellEdit: true,
                        editor: {
                            type: 'textbox'
                        } // 允许编辑
                    }
                ];
                multiSelect = false;
                grid.setAllowCellEdit(true);
            }

            grid.setColumns(columns);
            grid.setMultiSelect(multiSelect);
            grid.doLayout();

            // 选中已配置的行
            grid.deselectAll();
            if (result.stopValueIndex != undefined && result.stopValueIndex.length > 0) {
                grid.selects(result.stopValueIndex);
                setTimeout(function() {
                    grid.scrollIntoView(result.stopValueIndex[result.stopValueIndex.length - 1]);
                }, 150);
                //for (var i = 0; i < result.stopValueIndex.length; i++) {
                //    grid.select(result.stopValueIndex[i]);
                //}
            }
        }

        function onConditionGridSelectionChanged(e) {
            var grid = e.sender;
            var leftGrid = mini.get('runStatusItemsGrid');
            var leftRow = leftGrid.getSelected();
            if (!leftRow) return;
            var resolutionMode = leftRow.resolutionMode;
            if (resolutionMode !== 1 && resolutionMode !== 0) return;

            var otherGrid = (grid.id === 'runConditionGrid') ? mini.get('stopConditionGrid') : mini.get('runConditionGrid');
            if (!otherGrid) return;

            // 获取当前选中的行索引
            var selectedRows = grid.getSelecteds();
            var selectedIndexes = [];
            for (var i = 0; i < selectedRows.length; i++) {
                selectedIndexes.push(grid.indexOf(selectedRows[i]));
            }

            // 取消另一个表格中相同索引的选中
            if (selectedIndexes.length > 0) {
                otherGrid.deselects(selectedIndexes);
            }
        }

        function onRunConditionGridSelect(e) {
            var grid = e.sender;
            var record = e.record;
            var index = grid.indexOf(record);
            console.log('onRunConditionGridSelect');

            // 从左侧表格获取当前选中的运行状态项
            var leftGrid = mini.get('runStatusItemsGrid');
            var leftRow = leftGrid.getSelected();
            if (!leftRow) return;
            var resolutionMode = leftRow.resolutionMode;

            // 仅当开关量或枚举量时执行互斥
            if (resolutionMode === 1 || resolutionMode === 0) {
                var otherGrid = mini.get('stopConditionGrid');
                if (!otherGrid) return;
                //otherGrid.deselect(index);
            }
        }

        function onStopConditionGridSelect(e) {
            var grid = e.sender;
            var record = e.record;
            var index = grid.indexOf(record);
            console.log('onStopConditionGridSelect');

            // 从左侧表格获取当前选中的运行状态项
            var leftGrid = mini.get('runStatusItemsGrid');
            var leftRow = leftGrid.getSelected();
            if (!leftRow) return;
            var resolutionMode = leftRow.resolutionMode;

            // 仅当开关量或枚举量时执行互斥
            if (resolutionMode === 1 || resolutionMode === 0) {
                var otherGrid = mini.get('runConditionGrid');
                if (!otherGrid) return;
                //otherGrid.deselect(index);
            }
        }

        function onRunStatusSave() {
            // 1. 获取左侧选中的运行状态项
            var leftGrid = mini.get('runStatusItemsGrid');
            var leftRow = leftGrid.getSelected();
            if (!leftRow) {
                return;
            }

            // 提取参数
            var protocolCode = leftRow.protocolCode || '';
            var protocolName = leftRow.protocolName || '';
            var itemName = leftRow.itemName || '';
            var itemColumn = leftRow.itemColumn || '';
            var bitIndex = leftRow.bitIndex || '';
            var deviceType = leftRow.deviceType || 0;
            var resolutionMode = leftRow.resolutionMode || 0;

            // 2. 获取右侧两个表格的选中行
            var runGrid = mini.get('runConditionGrid');
            var stopGrid = mini.get('stopConditionGrid');
            var runSelecteds = runGrid.getSelecteds();
            var stopSelecteds = stopGrid.getSelecteds();

            var runValue = '';
            var stopValue = '';
            var runCondition = '';
            var stopCondition = '';

            if (resolutionMode === 1 || resolutionMode === 0) {
                // 开关量/枚举量：收集 value
                if (runSelecteds.length > 0) {
                    var runValues = [];
                    for (var i = 0; i < runSelecteds.length; i++) {
                        runValues.push(runSelecteds[i].value);
                    }
                    runValue = runValues.join(',');
                }
                if (stopSelecteds.length > 0) {
                    var stopValues = [];
                    for (var i = 0; i < stopSelecteds.length; i++) {
                        stopValues.push(stopSelecteds[i].value);
                    }
                    stopValue = stopValues.join(',');
                }
            } else if (resolutionMode === 2) {
                // 数值量：收集 condition + value
                if (runSelecteds.length > 0) {
                    var runConditions = [];
                    for (var i = 0; i < runSelecteds.length; i++) {
                        var selectId = runSelecteds[i].id;
                        var val = runSelecteds[i].value;
                        if (val !== undefined && val !== null && val !== '') {
                            var sign = '';
                            if (selectId === 1) sign = '>';
                            else if (selectId === 2) sign = '>=';
                            else if (selectId === 3) sign = '<=';
                            else if (selectId === 4) sign = '<';
                            runConditions.push(sign + ',' + val);
                        }
                    }
                    if (runConditions.length > 0) {
                        runCondition = runConditions.join(';');
                    }
                }
                if (stopSelecteds.length > 0) {
                    var stopConditions = [];
                    for (var i = 0; i < stopSelecteds.length; i++) {
                        var selectId = stopSelecteds[i].id;
                        var val = stopSelecteds[i].value;
                        if (val !== undefined && val !== null && val !== '') {
                            var sign = '';
                            if (selectId === 1) sign = '>';
                            else if (selectId === 2) sign = '>=';
                            else if (selectId === 3) sign = '<=';
                            else if (selectId === 4) sign = '<';
                            else sign = cond;
                            stopConditions.push(sign + ',' + val);
                        }
                    }
                    if (stopConditions.length > 0) {
                        stopCondition = stopConditions.join(';');
                    }
                }
            }

            // 3. 提交保存
            var loading = mini.loading(_loginUserLanguageResource.updateWait, _loginUserLanguageResource.tip);

            $.ajax({
                type: 'POST',
                url: context + '/acquisitionUnitManagerController/saveProtocolRunStatusConfig',
                data: {
                    protocolCode: protocolCode,
                    protocolName: protocolName,
                    resolutionMode: resolutionMode,
                    itemName: itemName,
                    itemColumn: itemColumn,
                    bitIndex: bitIndex,
                    deviceType: deviceType,
                    runValue: runValue,
                    stopValue: stopValue,
                    runCondition: runCondition,
                    stopCondition: stopCondition
                },
                dataType: 'json',
                success: function(resp) {
                    mini.hideMessageBox(loading);
                    if (resp.success) {
                        mini.alert(_loginUserLanguageResource.savedSuccessfully);
                        // 刷新右侧两个表格，显示最新配置
                        var runGrid = mini.get('runConditionGrid');
                        var stopGrid = mini.get('stopConditionGrid');
                        // 确保 URL 已设置（若未设置，则设置）
                        if (!runGrid.getUrl()) {
                            runGrid.setUrl(context + '/acquisitionUnitManagerController/getProtocolRunStatusItemsMeaning');
                        }
                        if (!stopGrid.getUrl()) {
                            stopGrid.setUrl(context + '/acquisitionUnitManagerController/getProtocolRunStatusItemsMeaning');
                        }
                        // 重新加载，参数由 beforeload 自动附加
                        runGrid.load();
                        stopGrid.load();
                    } else {
                        mini.alert('<font color="red">' + (_loginUserLanguageResource.saveFailed) + '</font>');
                    }
                },
                error: function() {
                    mini.hideMessageBox(loading);
                    mini.alert(_loginUserLanguageResource.requestFailed);
                }
            });
        }


        function loadCalcConfigData(node) {
            if (!node) return;
            var protocolCode = node.code;
            var deviceType = node.deviceType;
            var classes = node.classes;
            var protocolName = node.text;

            var container = document.getElementById('calcJspreadsheetContainer');
            if (!container) return;

            var loading = mini.loading(_loginUserLanguageResource.loadingData, _loginUserLanguageResource.tip);
            $.ajax({
                type: 'POST',
                url: context + '/acquisitionUnitManagerController/getDatabaseColumnMappingTable',
                data: {
                    classes: classes,
                    deviceType: deviceType,
                    protocolCode: protocolCode
                },
                dataType: 'json',
                success: function(result) {
                    mini.hideMessageBox(loading);
                    if (!result.success) {
                        mini.alert(result.message || _loginUserLanguageResource.requestFailed);
                        return;
                    }
                    var data = result.totalRoot || [];
                    var calColumnList = result.calColumnNameList || [];

                    // 销毁已有实例
                    if (calcJspreadsheetHelper && calcJspreadsheetHelper.sheet) {
                        calcJspreadsheetHelper.destroy();
                        calcJspreadsheetHelper = null;
                    }

                    // 创建新实例（使用 createNew）
                    calcJspreadsheetHelper = CalcJspreadsheetHelper.createNew(
                        'calcJspreadsheetContainer',
                        data,
                        calColumnList,
                        protocolCode
                    );
                    calcJspreadsheetHelper.createTable(data);
                },
                error: function() {
                    mini.hideMessageBox(loading);
                    mini.alert(_loginUserLanguageResource.requestFailed);
                }
            });
        }

        // ================================================================
        // 计算字段映射 Helper（Jspreadsheet CE v5 迁移版）
        // 变量/函数结构沿用原 CalcHandsontableHelper，仅 handsontable 字样改为 jspreadsheet；
        // 实例字段 hot -> sheet，数据收集按 sheet.getData() 行数组实现（对齐 ExtJS 已迁移版）。
        // ================================================================
        var CalcJspreadsheetHelper = {
            createNew: function(divid, data, calColumnList, protocolCode) {
                var helper = {};
                helper.sheet = null;
                helper.divid = divid;
                helper.protocolCode = protocolCode;
                helper.validresult = true;
                helper._resizeTimer = null;
                helper.originalData = [];
                helper.calColumnDropdown = calColumnList || [];

                helper.AllData = {
                    updatelist: [],
                    delidslist: [],
                    insertlist: []
                };
                helper.updatelist = [];
                helper.delidslist = [];
                helper.insertlist = [];

                // 深拷贝原始数据，用于保存时 diff（对齐 ExtJS 已迁移版）
                helper.copyOriginal = function(data) {
                    helper.originalData = JSON.parse(JSON.stringify(data || []));
                    helper.originalData.forEach(function(row) {
                        row.id = parseInt(row.id) || 0;
                    });
                };

                // 下拉源：使用 \u00A0 作为空白项，保证正常行高
                helper.buildDropdownSource = function() {
                    var source = ['\u00A0'];
                    (helper.calColumnDropdown || []).forEach(function(item) {
                        if (item === null || item === undefined) return;
                        var str = String(item).replace(/&nbsp;/ig, '').trim();
                        if (str !== '' && source.indexOf(str) === -1) source.push(str);
                    });
                    return source;
                };

                // 数据映射：空 calColumnName 转 \u00A0 以正确选中第一项
                helper.toRows = function(data) {
                    var rows = (data || []).map(function(row) {
                        var calCol = row.calColumnName;
                        if (calCol === null || calCol === undefined || calCol === '') calCol = '\u00A0';
                        return [
                            row.id || '',
                            row.itemName || '',
                            row.itemColumn || '',
                            calCol,
                            row.calculateEnable ? 1 : 0
                        ];
                    });
                    if (rows.length === 0) {
                        for (var i = 0; i < 30; i++) rows.push(['', '', '', '\u00A0', 0]);
                    }
                    return rows;
                };

                helper.applyReadOnlyStyles = function() {
                    setTimeout(function() {
                        if (!helper.sheet) return;
                        var d = helper.sheet.getData();
                        for (var r = 0; r < d.length; r++) {
                            for (var c = 0; c < 5; c++) {
                                var el = helper.sheet.getCell(c, r);
                                if (!el) continue;
                                el.style.setProperty('color', '#000000', 'important');
                                var isReadOnly = (c === 1 || !editFlag);
                                if (isReadOnly) {
                                    el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
                                } else {
                                    el.style.backgroundColor = '';
                                }
                            }
                        }
                    }, 50);
                };

                // ============ 自适应列宽：使用全局 jspFitColumns / jspUnbindResize ============
                // checkbox 列(x=4)固定宽，其余可见列（x=1 文本 250、x=3 下拉 300）按基准宽度等比缩放，
                // 最小宽度 120；宽度实测、隐藏列/固定列扣除、容器 ResizeObserver + window resize 监听
                // 均由全局函数统一处理（miniui-commutils.js）。
                helper.resizeColumnsToFit = function(instance) {
                    jspFitColumns(helper, instance || helper.sheet, { fixed: { 4: true }, minWidth: 120 });
                };

                helper.createTable = function(data) {
                    helper.copyOriginal(data);
                    var sheetData = helper.toRows(data);
                    var dropdownSource = helper.buildDropdownSource();
                    var isEdit = !!editFlag;

                    $('#' + helper.divid).empty();
                    var element = document.getElementById(helper.divid);
                    if (!element) return;

                    var columns = [
                        { type: 'hidden', title: _loginUserLanguageResource.idx, readOnly: true },
                        { type: 'text', title: _loginUserLanguageResource.protocolFieldName, width: 250, readOnly: true },
                        { type: 'hidden', title: _loginUserLanguageResource.dataColumn, readOnly: true },
                        { type: 'dropdown', title: _loginUserLanguageResource.calculatedFieldName, width: 300, source: dropdownSource, readOnly: !isEdit },
                        { type: 'checkbox', title: _loginUserLanguageResource.enable, width: 80, readOnly: !isEdit }
                    ];

                    var worksheets = jspreadsheet(element, {
                        tableOverflow: true,
                        tableWidth: '100%',
                        contextMenu: false,
                        oneditionstart: function(worksheet, cell, x, y) {
                            x = parseInt(x);
                            if (x === 1) return false;
                            if (!isEdit) return false;
                        },
                        // 选中空白项后转回真正的空字符串
                        onchange: function(instance, cell, x, y, value, oldValue) {
                            x = parseInt(x);
                            if (x === 3 && value === '\u00A0') {
                                instance.setValueFromCoords(3, y, '', true);
                            }
                        },
                        onload: function() {
                            helper.sheet = worksheets[0];
                            helper.applyReadOnlyStyles();
                            helper.resizeColumnsToFit(helper.sheet);
                        },
                        worksheets: [{
                            data: sheetData,
                            columns: columns,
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
                    helper.applyReadOnlyStyles();
                    helper.resizeColumnsToFit(helper.sheet);
                };

                // 收集插入/更新/删除（保存时按当前 sheet 数据与原始数据做全量 diff，对齐 ExtJS 已迁移版）
                helper.collectChanges = function() {
                    var currentData = helper.sheet ? helper.sheet.getData() : [];
                    var updatelist = [];
                    var insertlist = [];
                    var delidslist = [];
                    var currentIds = {};

                    for (var i = 0; i < currentData.length; i++) {
                        var row = currentData[i];
                        var id = row[0];
                        var itemName = row[1];
                        if ((id === '' || id === null || id === undefined) && (!itemName || itemName === '')) continue;

                        var finalCalCol = row[3];
                        if (finalCalCol === '\u00A0' || finalCalCol === ' ') finalCalCol = '';

                        var dataObj = {
                            id: id || '',
                            itemName: itemName || '',
                            itemColumn: row[2] || '',
                            calColumnName: finalCalCol || '',
                            calculateEnable: row[4] == 1 || row[4] === true
                        };

                        if (id && parseInt(id) > 0) {
                            currentIds[id] = true;
                            var originalRow = null;
                            for (var j = 0; j < helper.originalData.length; j++) {
                                if (helper.originalData[j].id == id) {
                                    originalRow = helper.originalData[j];
                                    break;
                                }
                            }
                            if (originalRow) {
                                var isChanged = (originalRow.itemName !== dataObj.itemName) ||
                                    (originalRow.itemColumn !== dataObj.itemColumn) ||
                                    (originalRow.calColumnName !== dataObj.calColumnName) ||
                                    (!!originalRow.calculateEnable !== !!dataObj.calculateEnable);
                                if (isChanged) updatelist.push(dataObj);
                            }
                        } else {
                            insertlist.push(dataObj);
                        }
                    }

                    for (var j = 0; j < helper.originalData.length; j++) {
                        var orig = helper.originalData[j];
                        if (orig.id && parseInt(orig.id) > 0 && !currentIds[orig.id]) {
                            delidslist.push(orig.id);
                        }
                    }

                    if (updatelist.length > 0) helper.AllData.updatelist = updatelist;
                    else helper.AllData.updatelist = [];
                    if (insertlist.length > 0) helper.AllData.insertlist = insertlist;
                    else helper.AllData.insertlist = [];
                    if (delidslist.length > 0) helper.AllData.delidslist = delidslist;
                    else helper.AllData.delidslist = [];
                };

                helper.insertExpressCount = function() {
                    helper.collectChanges();
                };

                helper.saveData = function() {
                    helper.collectChanges();

                    if (helper.AllData.updatelist.length === 0 && helper.AllData.insertlist.length === 0 && helper.AllData.delidslist.length === 0) {
                        mini.alert(_loginUserLanguageResource.noDataChange);
                        return;
                    }

                    if (!helper.validresult) {
                        mini.alert(_loginUserLanguageResource.invalidDataType);
                        return;
                    }

                    var protocolTree = mini.get('protocolTree');
                    if (!protocolTree) return;
                    var selectedNode = protocolTree.getSelectedNode();
                    if (!selectedNode) return;
                    var protocolType = selectedNode.deviceType;

                    var requestData = {
                        data: JSON.stringify(helper.AllData),
                        protocolType: protocolType,
                        protocolCode: helper.protocolCode
                    };

                    var loading = mini.loading(_loginUserLanguageResource.updateWait, _loginUserLanguageResource.tip);
                    $.ajax({
                        type: 'POST',
                        url: context + '/acquisitionUnitManagerController/saveDatabaseColumnMappingTable',
                        data: requestData,
                        dataType: 'json',
                        success: function(response) {
                            mini.hideMessageBox(loading);
                            if (response.success) {
                                mini.alert(_loginUserLanguageResource.savedSuccessfully);
                                helper.clearContainer();
                                if (window.currentProtocolNode) {
                                    loadCalcConfigData(window.currentProtocolNode);
                                }
                            } else {
                                mini.alert(_loginUserLanguageResource.saveFailed);
                            }
                        },
                        error: function() {
                            mini.hideMessageBox(loading);
                            mini.alert(_loginUserLanguageResource.requestFailed);
                            helper.clearContainer();
                        }
                    });
                };

                helper.clearContainer = function() {
                    helper.AllData = {
                        updatelist: [],
                        delidslist: [],
                        insertlist: []
                    };
                    helper.updatelist = [];
                    helper.delidslist = [];
                    helper.insertlist = [];
                };

                helper.delExpressCount = function(ids) {
                    for (var i = 0; i < ids.length; i++) {
                        if (ids[i] != null) helper.delidslist.push(ids[i]);
                    }
                    helper.AllData.delidslist = helper.delidslist;
                };

                helper.screening = function() {
                    if (helper.updatelist.length !== 0 && helper.delidslist.length !== 0) {
                        for (var i = 0; i < helper.delidslist.length; i++) {
                            for (var j = 0; j < helper.updatelist.length; j++) {
                                if (helper.updatelist[j].id == helper.delidslist[i]) {
                                    helper.updatelist.splice(j, 1);
                                }
                            }
                        }
                        helper.AllData.updatelist = helper.updatelist;
                    }
                };

                helper.updateExpressCount = function(data) {
                    if (JSON.stringify(data) !== '{}') {
                        var flag = true;
                        for (var i = 0; i < helper.updatelist.length; i++) {
                            if (helper.updatelist[i].id == data.id) {
                                flag = false;
                                helper.updatelist[i] = data;
                                break;
                            }
                        }
                        if (flag) helper.updatelist.push(data);
                        helper.AllData.updatelist = helper.updatelist;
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
        };

        function onCalcSave() {
            if (calcJspreadsheetHelper) {
                calcJspreadsheetHelper.saveData();
            }
        }

        // ================================================================
        // 6. 页面初始化
        // ================================================================
        $(document).ready(function() {
            mini.parse();
            initI18n();
        });

    </script>
</body>

</html>
