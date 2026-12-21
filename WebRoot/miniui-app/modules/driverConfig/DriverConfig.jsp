<%@ page language="java" pageEncoding="UTF-8"%>
<%
String path = request.getContextPath();
String otherStaticResourceTimestamp = (String)session.getAttribute("otherStaticResourceTimestamp");
if(otherStaticResourceTimestamp == null) otherStaticResourceTimestamp = "";
//otherStaticResourceTimestamp=System.currentTimeMillis()+"";
%>
<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">
    <title>驱动配置</title>
    <jsp:include page="../../layout/tags-miniui.jsp" flush="true" />
    <script src="js/common/handsontableHelpers.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/protocolConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/acqUnitConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/displayUnitConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/alarmUnitConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/reportUnitConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/acqInstanceConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/displayInstanceConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/alarmInstanceConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <script src="js/modules/reportInstanceConfig.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
    <style>
        /* 表格容器：表格自然撑开，由本容器提供滚动条 */
        .driver-jsp-content {
            width: 100%; height: 100%;
            overflow: auto;
            box-sizing: border-box;
        }
        html,
        body {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            font-family: "Microsoft YaHei", Arial, sans-serif;
            background: #f0f2f5;
        }

        .driver-container {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            background: #fff;
        }

        .driver-container .mini-splitter {
            flex: 1;
        }

        .left-panel {
            display: flex;
            flex-direction: column;
            height: 100%;
            background: #f0f2f5;
            padding: 4px;
        }

        .left-panel .tree-area {
            flex: 1;
            background: #fff;
            border-radius: 4px;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
            overflow: hidden;
            display: flex;
            flex-direction: column;
        }

        .left-panel .tree-area .mini-tree {
            flex: 1;
            width: 100%;
            height: 100%;
        }

        .right-panel {
            display: flex;
            flex-direction: column;
            height: 100%;
            background: #f0f2f5;
            padding: 4px;
        }

        .right-panel .mini-tabs {
            flex: 1;
            width: 100%;
            height: 100%;
        }

        .right-panel .mini-tabs-body,
        .right-panel .mini-tab-body {
            height: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: hidden !important;
        }

        .tab-content-layout {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            background: #fff;
        }

        .tab-content-layout .mini-toolbar {
            flex-shrink: 0;
            border-bottom: 1px solid #e8e8e8;
            padding: 4px 8px;
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 4px;
            background: #fafafa;
        }

        .sub-tab-placeholder {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ccc;
            font-size: 14px;
        }

        .mini-toolbar .separator {
            width: 1px;
            height: 20px;
            background: #ddd;
            margin: 0 4px;
        }

        .empty-msg {
            color: #999;
            font-size: 13px;
            text-align: center;
            padding: 20px;
        }

        .mini-tabs-body {
            overflow: hidden !important;
        }

        .inner-toolbar {
            border-bottom: 1px solid #e8e8e8;
            padding: 2px 8px;
            display: flex;
            align-items: center;
            gap: 4px;
            flex-shrink: 0;
            background: #fafafa;
        }

        .mini-tree .tree-node {
            cursor: pointer;
        }

        .mini-tree .tree-node-selected {
            background: #e6f7ff;
            color: #1890ff;
            font-weight: bold;
        }

        .unit-layout,
        .instance-layout {
            display: flex;
            flex: 1;
            overflow: hidden;
            height: 100%;
        }

        .unit-layout .left-protocol,
        .instance-layout .left-protocol {
            width: 25%;
            border-right: 1px solid #e8e8e8;
            overflow: auto;
            padding: 4px;
            background: #fafafa;
        }

        .unit-layout .middle-list,
        .instance-layout .middle-list {
            width: 30%;
            border-right: 1px solid #e8e8e8;
            overflow: auto;
            padding: 4px;
            background: #fafafa;
        }

        .unit-layout .right-config,
        .instance-layout .right-property {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            padding: 4px;
            background: #fff;
            height: 100%;
        }

        .unit-layout .right-config .mini-tabs,
        .instance-layout .right-property .mini-tabs {
            flex: 1;
            width: 100%;
            height: 100%;
        }

        .grid-title-bar {
            border-bottom: 1px solid #e8e8e8;
            padding: 4px 8px;
            background: #f5f5f5;
            font-weight: bold;
            font-size: 13px;
            color: #333;
        }

        /* ============================================================
         * 让报表单元/实例区域内部所有层级的 mini-tabs body 都铺满
         * ============================================================ */
        .right-config .mini-tabs-body,
        .right-config .mini-tab-body,
        .right-property .mini-tabs-body,
        .right-property .mini-tab-body {
            height: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: hidden !important;
        }

        .right-config .mini-tab-body .mini-tabs,
        .right-config .mini-tabs-body .mini-tabs {
            width: 100% !important;
            height: 100% !important;
        }

        /* ---- Splitter ---- */
        .mini-splitter {
            border: 0 !important;
        }

        .mini-splitter-border {
            border: 0 !important;
        }

        .mini-splitter-pane {
            padding: 0 !important;
            border: 0 !important;
        }

        .mini-splitter-pane .mini-splitter-handler {
            background: transparent !important;
            border: 0 !important;
        }

        /* ---- Panel ---- */
        .mini-panel {
            border: 0 !important;
        }

        .mini-panel-border {
            border: 0 !important;
        }

        .mini-panel-header {
            border-bottom: 1px solid #e8e8e8 !important;
            padding: 0 8px !important;
            height: 28px !important;
            line-height: 28px !important;
            background: #f5f7fa !important;
        }

        .mini-panel-body {
            padding: 0 !important;
            border: 0 !important;
        }

        /* ---- Tabs ---- */
        .mini-tabs {
            border: 0 !important;
        }

        .mini-tabs-header {
            border-bottom: 1px solid #e8e8e8 !important;
            background: #fafafa !important;
        }

        .mini-tabs-body {
            border: 0 !important;
            padding: 0 !important;
        }

        .mini-tab-body {
            padding: 0 !important;
            margin: 0 !important;
            border: 0 !important;
        }

        .mini-tabs-bodys {
            padding: 0 !important;
        }

        /* ---- 内容表容器 ---- */
        .hot-wrapper {
            width: 100%;
            height: 100%;
            padding: 0 !important;
            border: 0 !important;
        }

        .hot-inner {
            width: 100%;
            height: 100%;
            border: 0 !important;
        }
    </style>
</head>

<body>
    <div class="driver-container">
        <div class="mini-splitter" style="width:100%; height:100%;" vertical="false">
            <!-- 左侧区域（设备类型树） -->
            <div size="15%" showCollapseButton="true" minSize="200" collapseDirection="left">
                <div class="left-panel" style="height:100%;">
                    <div class="tree-area">
                        <div class="mini-toolbar" style="border:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;flex-shrink:0;">
                            <span id="deviceTypeTitle">Device Type</span>
                        </div>
                        <div id="deviceTypeTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="deviceTypeId" textField="text" parentField="parentId" resultAsTree="true" onnodeselect="onDeviceTypeSelect" onload="onDeviceTypeTreeLoad">
                            <div property="emptyText" class="empty-msg">Empty</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 右侧主Tabs -->
            <div size="85%" showCollapseButton="false" minSize="300">
                <div class="right-panel" style="height:100%;">
                    <div id="mainTabs" class="mini-tabs" style="height:100%; width:100%; overflow:hidden;" activeIndex="0" tabPosition="bottom" onactivechanged="onMainTabChanged">
                        <!-- ===================== 协议配置 ===================== -->
                        <div title="Protocol" name="protocol" style="height:100%;">
                            <div class="tab-content-layout" style="height:100%;">
                                <div class="mini-toolbar">
                                    <button id="protocolRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="loadProtocolTree()">Refresh</button>
                                    <span style="flex:1;"></span>
                                    <button id="protocolAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addProtocolData()">Add</button>
                                    <button id="protocolSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="saveProtocolConfigData()">Save</button>
                                    <button id="protocolMappingBtn" class="mini-button"  plain="true" onclick="openFieldMappingWindow()">Mapping</button>
                                    <button id="protocolExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportProtocolWindow()">Export</button>
                                    <button id="protocolImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportProtocolWindow()">Import</button>
                                    <button id="protocolDeviceTypeChangeBtn" class="mini-button"  plain="true" iconCls="move" onclick="openProtocolDeviceTypeChangeWindow()">Move</button>
                                    <span id="protocolInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                    <input type="hidden" id="ModbusProtocolAddrMappingItemsSelectRow_Id" value="0" />
                                    <input type="hidden" id="ProtocolExtendedFieldHighLowByteSelectRow_Id" value="0" />
                                </div>
                                <div style="flex:1;overflow:hidden;">
                                    <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                        <div size="17%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                <div id="protocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onload="onProtocolTreeLoad" onbeforeload="onProtocolTreeBeforeLoad" onnodeselect="onProtocolNodeSelect" contextMenu="#protocolTreeMenu">
                                                    <div property="emptyText" class="empty-msg">No Protocol</div>
                                                </div>
                                                <ul id="protocolTreeMenu" class="mini-contextmenu" onbeforeopen="onProtocolTreeBeforeMenu">
                                                    <li name="delete" iconCls="delete" onclick="deleteProtocolNode">
                                                        <span id="protocolTreeMenuDeleteText">删除</span>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                        <div size="83%" showCollapseButton="false">
                                            <div style="height:100%;padding:4px;background:#fff;">
                                                <div id="protocolSubTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="1" onactivechanged="onProtocolSubTabChanged">
                                                    <div title="Properties" name="props" style="height:100%;">
                                                        <div style="width:100%;height:100%;overflow:hidden;padding:4px;">
                                                            <div id="ModbusProtocolAddrMappingPropertiesTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                        </div>
                                                    </div>
                                                    <div title="Config" name="config" style="height:100%;">
                                                        <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                            <div size="80%" showCollapseButton="false">
                                                                <div style="padding:4px;height:100%;background:#fafafa;">
                                                                    <div id="protocolItemsConfigContainer" style="width:100%;height:100%;">
                                                                        <div id="ModbusProtocolAddrMappingItemsConfigTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div size="20%" showCollapseButton="true" collapseDirection="right" minSize="150">
                                                                <div id="meaningAndBitStatusSplitter_Id" class="mini-splitter" style="width:100%;height:100%;" vertical="true">
                                                                    <div size="50%" showCollapseButton="false">
                                                                        <div style="padding:4px;height:100%;background:#fff;">
                                                                            <div id="protocolMeaningContainer" style="width:100%;height:100%;">
                                                                                <div id="ModbusProtocolAddrMappingItemsMeaningTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div size="50%" showCollapseButton="true" collapseDirection="bottom" minSize="80" visible="false">
                                                                        <div style="padding:4px;height:100%;background:#fff;">
                                                                            <div id="protocolBitStatusContainer" style="width:100%;height:100%;">
                                                                                <div id="ProtocolSwitchingValueBitStatusTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div title="Extended" name="extended" style="height:100%;">
                                                        <div id="extendedSubTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="0" onactivechanged="onExtendedSubTabChanged">
                                                            <div title="Numeric Calculation" name="numeric" style="height:100%;">
                                                                <div id="extNumericContainer" style="width:100%;height:100%;">
                                                                    <div id="ProtocolExtendedFieldTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                </div>
                                                            </div>
                                                            <div title="High/Low Byte" name="highlow" style="height:100%;">
                                                                <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                    <div size="80%" showCollapseButton="false">
                                                                        <div style="padding:4px;height:100%;background:#fafafa;">
                                                                            <div id="extHighLowContainer" style="width:100%;height:100%;">
                                                                                <div id="ProtocolExtendedFieldHighLowByteTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div size="20%" showCollapseButton="true" collapseDirection="right" minSize="150">
                                                                        <div id="highLowBitStatusSplitter_Id" class="mini-splitter" style="width:100%;height:100%;" vertical="true">
                                                                            <div size="50%" showCollapseButton="false">
                                                                                <div style="padding:4px;height:100%;background:#fff;">
                                                                                    <div id="extHighLowMeaningContainer" style="width:100%;height:100%;">
                                                                                        <div id="ProtocolExtendedFieldConfigHighLowByteItemsMeaningTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            <div size="50%" showCollapseButton="true" collapseDirection="bottom" minSize="80" visible="false">
                                                                                <div style="padding:4px;height:100%;background:#fff;">
                                                                                    <div id="extHighLowBitStatusContainer" style="width:100%;height:100%;">
                                                                                        <div id="ProtocolExtendedFieldSwitchingValueBitStatusConfigTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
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
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- ===================== 单元配置 ===================== -->
                        <div title="Unit" name="unit" style="height:100%;">
                            <div class="tab-content-layout">
                                <div style="flex:1;overflow:hidden;">
                                    <div id="unitSubTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="0" tabPosition="left" onactivechanged="onUnitSubTabChanged">
                                        <!-- 采集单元 -->
                                        <div title="AcqUnit" name="acq" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="acqUnitRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshAcqUnitProtocolTree">Refresh</button>
                                                    <span style="flex:1;"></span>
                                                    <button id="acqUnitAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addAcquisitionUnitInfo()">Add Unit</button>
                                                    <button id="acqUnitAddGroupBtn" class="mini-button"  plain="true" iconCls="add" onclick="addAcquisitionGroupInfo()">Add Group</button>
                                                    <button id="acqUnitAddCtrlGroupBtn" class="mini-button"  plain="true" iconCls="add" onclick="addControlGroupInfo()">Add Ctrl Group</button>
                                                    <button id="acqUnitSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="SaveModbusProtocolAcqUnitConfigTreeData()">Save</button>
                                                    <button id="acqUnitExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportAcqUnitWindow()">Export</button>
                                                    <button id="acqUnitImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportAcqUnitWindow()">Import</button>
                                                    <span id="acqUnitInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                </div>
                                                <div style="flex:1;overflow:hidden;">
                                                    <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
                                                        <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="acqUnitProtocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAcqProtocolTreeBeforeLoad" onload="onAcqProtocolTreeLoad" onnodeselect="onAcqProtocolTreeSelect">
                                                                    <div property="emptyText" class="empty-msg">No Protocol</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div size="80%" showCollapseButton="false">
                                                            <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
                                                                <div size="25%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                                    <div style="padding:4px;height:100%;background:#fafafa;">
                                                                        <div id="acqUnitListTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAcqUnitListBeforeLoad" onload="onAcqUnitListLoad" onnodeselect="onAcqUnitListSelect" contextMenu="#acqUnitTreeMenu">
                                                                            <div property="emptyText" class="empty-msg">No Unit</div>
                                                                        </div>
                                                                        <ul id="acqUnitTreeMenu" class="mini-contextmenu" onbeforeopen="onAcqUnitTreeBeforeMenu">
                                                                            <li name="delete" iconCls="delete" onclick="deleteAcqUnitNode">
                                                                                <span id="acqUnitTreeMenuDeleteText">删除</span>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                                <div size="75%" showCollapseButton="false">
                                                                    <div style="padding:4px;height:100%;background:#fff;">
                                                                        <div id="acqUnitDetailTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="1" tabPosition="top" onactivechanged="onAcqUnitDetailTabChanged">
                                                                            <div id="acqUnitPropsTab" title="Properties" name="props" style="height:100%;">
                                                                                <div style="width:100%;height:100%;overflow:hidden;padding:4px;">
                                                                                    <div id="acqUnitPropertiesContainer" style="width:100%;height:100%;"></div>
                                                                                </div>
                                                                            </div>
                                                                            <div id="acqUnitConfigTab" title="Config" name="config" style="height:100%;">
                                                                                <div class="mini-toolbar" style="flex-shrink:0; padding:4px 8px; border-bottom:1px solid #e8e8e8; background:#fafafa;">
                                                                                    <button id="acqUnitConfigSelectAllBtn" class="mini-button"  plain="true" onclick="acqUnitConfigSelectAll()">全选</button>
                                                                                    <button id="acqUnitConfigDeselectAllBtn" class="mini-button"  plain="true" onclick="acqUnitConfigDeselectAll()">取消全选</button>
                                                                                </div>
                                                                                <div style="width:100%;height:100%;overflow:hidden;padding:4px;">
                                                                                    <div id="acqUnitConfigContainer" style="width:100%;height:100%;"></div>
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
                                        <!-- ===================== 显示单元 ===================== -->
                                        <div title="DisplayUnit" name="display" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="displayUnitRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshDisplayUnitProtocolTree()">刷新</button>
                                                    <span style="flex:1;"></span>
                                                    <button id="displayUnitAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addDisplayUnitInfo()">添加</button>
                                                    <button id="displayUnitSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="saveDisplayUnitConfigData()">保存</button>
                                                    <button id="displayUnitExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportDisplayUnitWindow()">导出</button>
                                                    <button id="displayUnitImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportDisplayUnitWindow()">导入</button>
                                                    <span id="displayUnitInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                </div>
                                                <div style="flex:1;overflow:hidden;">
                                                    <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
                                                        <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="displayUnitProtocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onDisplayUnitProtocolTreeBeforeLoad" onload="onDisplayUnitProtocolTreeLoad" onnodeselect="onDisplayUnitProtocolTreeSelect">
                                                                    <div property="emptyText" class="empty-msg">无协议</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div size="80%" showCollapseButton="false">
                                                            <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
                                                                <div size="25%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                                    <div style="padding:4px;height:100%;background:#fafafa;">
                                                                        <div id="displayUnitList" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onDisplayUnitListBeforeLoad" onload="onDisplayUnitListLoad" onnodeselect="onDisplayUnitListSelect" contextMenu="#displayUnitTreeMenu">
                                                                            <div property="emptyText" class="empty-msg">无单元</div>
                                                                        </div>
                                                                        <ul id="displayUnitTreeMenu" class="mini-contextmenu" onbeforeopen="onDisplayUnitTreeBeforeMenu">
                                                                            <li name="delete" iconCls="delete" onclick="deleteDisplayUnitNode">
                                                                                <span id="displayUnitTreeMenuDeleteText">删除</span>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                                <div size="75%" showCollapseButton="false">
                                                                    <div style="padding:4px;height:100%;background:#fff;">
                                                                        <div id="displayUnitRightTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="1" tabPosition="top" onactivechanged="onDisplayUnitDetailTabChanged">
                                                                            <div title="属性" name="props" style="height:100%;">
                                                                                <div style="width:100%;height:100%;overflow:hidden;padding:4px;box-sizing:border-box;">
                                                                                    <div id="displayUnitPropertiesContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                </div>
                                                                            </div>
                                                                            <div title="配置" name="config" style="height:100%;">
                                                                                <div class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                                                                                    <div size="50%" showCollapseButton="false">
                                                                                        <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;">
                                                                                            <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                <span id="displayAcqItemsTitle"></span>
                                                                                            </div>
                                                                                            <div class="mini-toolbar" style="border-bottom:1px solid #e8e8e8;padding:2px 8px;flex-shrink:0;background:#fafafa;">
                                                                                                <button id="displayAcqSelectAllBtn" class="mini-button"  plain="true" onclick="displayAcqSelectAll()">全选</button>
                                                                                                <button id="displayAcqDeselectAllBtn" class="mini-button"  plain="true" onclick="displayAcqDeselectAll()">取消全选</button>
                                                                                            </div>
                                                                                            <div id="displayAcqItemsContainer" style="flex:1;min-height:0;overflow:hidden;padding:4px;box-sizing:border-box;">
                                                                                                <div id="ModbusProtocolDisplayUnitAcqItemsConfigTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div size="50%" showCollapseButton="true" collapseDirection="bottom">
                                                                                        <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;">
                                                                                            <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                <span id="displayCtrlItemsTitle"></span>
                                                                                            </div>
                                                                                            <div class="mini-toolbar" style="border-bottom:1px solid #e8e8e8;padding:2px 8px;flex-shrink:0;background:#fafafa;">
                                                                                                <button id="displayCtrlSelectAllBtn" class="mini-button"  plain="true" onclick="displayCtrlSelectAll()">全选</button>
                                                                                                <button id="displayCtrlDeselectAllBtn" class="mini-button"  plain="true" onclick="displayCtrlDeselectAll()">取消全选</button>
                                                                                            </div>
                                                                                            <div id="displayCtrlItemsContainer" style="flex:1;min-height:0;overflow:hidden;padding:4px;box-sizing:border-box;">
                                                                                                <div id="ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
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
                                                </div>
                                            </div>
                                        </div>
                                        <!-- ===================== 报警单元 ===================== -->
                                        <div title="AlarmUnit" name="alarm" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <!-- 工具栏 -->
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="alarmUnitRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshAlarmUnitProtocolTree">Refresh</button>
                                                    <span style="flex:1;"></span>
                                                    <button id="alarmUnitAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addAlarmUnitInfo()">Add</button>
                                                    <button id="alarmUnitSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="SaveModbusProtocolAlarmUnitConfigTreeData()">Save</button>
                                                    <button id="alarmUnitColorBtn" class="mini-button"  plain="true" iconCls="alarm" onclick="openAlarmColorSelectWindow()">Alarm Color</button>
                                                    <button id="alarmUnitExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportAlarmUnitWindow()">Export</button>
                                                    <button id="alarmUnitImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportAlarmUnitWindow()">Import</button>
                                                    <span id="alarmUnitInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                </div>
                                                <!-- 主体：双层 Splitter（与显示单元一致） -->
                                                <div style="flex:1;overflow:hidden;">
                                                    <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
                                                        <!-- 左侧协议树 20% -->
                                                        <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="alarmUnitProtocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAlarmProtocolTreeBeforeLoad" onload="onAlarmProtocolTreeLoad" onnodeselect="onAlarmProtocolTreeSelect">
                                                                    <div property="emptyText" class="empty-msg">No Protocol</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <!-- 右侧：内层 Splitter（单元列表 + 详情） -->
                                                        <div size="80%" showCollapseButton="false">
                                                            <div class="mini-splitter" vertical="false" style="width:100%;height:100%;">
                                                                <!-- 左侧单元列表 25% -->
                                                                <div size="25%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                                    <div style="padding:4px;height:100%;background:#fafafa;">
                                                                        <div id="alarmUnitList" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAlarmUnitListBeforeLoad" onload="onAlarmUnitListLoad" onnodeselect="onAlarmUnitListSelect" contextMenu="#alarmUnitTreeMenu">
                                                                            <div property="emptyText" class="empty-msg">No Unit</div>
                                                                        </div>
                                                                        <ul id="alarmUnitTreeMenu" class="mini-contextmenu" onbeforeopen="onAlarmUnitTreeBeforeMenu">
                                                                            <li name="delete" iconCls="delete" onclick="deleteAlarmUnitNode">
                                                                                <span id="alarmUnitTreeMenuDeleteText">删除</span>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                                <!-- 右侧详情 Tabs -->
                                                                <div size="75%" showCollapseButton="false">
                                                                    <div style="padding:4px;height:100%;background:#fff;">
                                                                        <div id="alarmUnitRightTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="1" tabPosition="top" onactivechanged="onAlarmUnitDetailTabChanged">
                                                                            <!-- 属性 Tab -->
                                                                            <div title="Properties" name="props" style="height:100%;">
                                                                                <div style="width:100%;height:100%;overflow:hidden;padding:4px;box-sizing:border-box;">
                                                                                    <div id="alarmUnitPropertiesContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                </div>
                                                                            </div>
                                                                            <!-- 配置 Tab：内部嵌套 6 个报警类型子标签 -->
                                                                            <div title="Config" name="config" style="height:100%;">
                                                                                <div id="alarmConfigSubTabs" class="mini-tabs" style="width:100%;height:100%;" tabPosition="top" onactivechanged="onAlarmConfigSubTabChanged">

                                                                                    <!-- ① 功图工况 -->
                                                                                    <div title="FESDiagram" name="fes" style="height:100%;">
                                                                                        <div class="tab-content-layout" style="height:100%;">
                                                                                            <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;background:#fafafa;">
                                                                                                <button id="alarmFESSelectAll" class="mini-button"  plain="true" onclick="alarmItemsSelectAll()">Select All</button>
                                                                                                <button id="alarmFESDeselectAll" class="mini-button"  plain="true" onclick="alarmItemsDeselectAll()">Deselect All</button>
                                                                                                <span style="flex:1;"></span>
                                                                                            </div>
                                                                                            <div style="flex:1;min-height:0;overflow:hidden;padding:4px;">
                                                                                                <div id="alarmFESTableDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    <!-- ② 通信状态 -->
                                                                                    <div title="CommStatus" name="comm" style="height:100%;">
                                                                                        <div class="tab-content-layout" style="height:100%;">
                                                                                            <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;background:#fafafa;">
                                                                                                <button id="alarmCommSelectAll" class="mini-button"  plain="true" onclick="alarmItemsSelectAll()">Select All</button>
                                                                                                <button id="alarmCommDeselectAll" class="mini-button"  plain="true" onclick="alarmItemsDeselectAll()">Deselect All</button>
                                                                                                <span style="flex:1;"></span>
                                                                                            </div>
                                                                                            <div style="flex:1;min-height:0;overflow:hidden;padding:4px;">
                                                                                                <div id="alarmCommTableDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    <!-- ③ 运行状态 -->
                                                                                    <div title="RunStatus" name="run" style="height:100%;">
                                                                                        <div class="tab-content-layout" style="height:100%;">
                                                                                            <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;background:#fafafa;">
                                                                                                <button id="alarmRunSelectAll" class="mini-button"  plain="true" onclick="alarmItemsSelectAll()">Select All</button>
                                                                                                <button id="alarmRunDeselectAll" class="mini-button"  plain="true" onclick="alarmItemsDeselectAll()">Deselect All</button>
                                                                                                <span style="flex:1;"></span>
                                                                                            </div>
                                                                                            <div style="flex:1;min-height:0;overflow:hidden;padding:4px;">
                                                                                                <div id="alarmRunTableDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    <!-- ④ 数值量 -->
                                                                                    <div title="Numeric" name="numeric" style="height:100%;">
                                                                                        <div class="tab-content-layout" style="height:100%;">
                                                                                            <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;background:#fafafa;">
                                                                                                <button id="alarmNumericSelectAll" class="mini-button"  plain="true" onclick="alarmItemsSelectAll()">Select All</button>
                                                                                                <button id="alarmNumericDeselectAll" class="mini-button"  plain="true" onclick="alarmItemsDeselectAll()">Deselect All</button>
                                                                                                <span style="flex:1;"></span>
                                                                                            </div>
                                                                                            <div style="flex:1;min-height:0;overflow:hidden;padding:4px;">
                                                                                                <div id="alarmNumericTableDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    <!-- ⑤ 枚举量：上下 50% Splitter -->
                                                                                    <div title="Enum" name="enum" style="height:100%;">
                                                                                        <div class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                                                                                            <div size="50%" showCollapseButton="false">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;overflow:hidden;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="alarmEnumItemsTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;min-height:0;overflow:hidden;">
                                                                                                        <div id="alarmEnumItemsGrid" class="mini-datagrid" style="width:100%;height:100%;" showPager="false" idField="id"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            <div size="50%" showCollapseButton="false">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;overflow:hidden;">
                                                                                                    <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;background:#fafafa;">
                                                                                                        <button id="alarmEnumSelectAll" class="mini-button"  plain="true" onclick="alarmItemsSelectAll()">Select All</button>
                                                                                                        <button id="alarmEnumDeselectAll" class="mini-button"  plain="true" onclick="alarmItemsDeselectAll()">Deselect All</button>
                                                                                                        <span style="flex:1;"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;min-height:0;overflow:hidden;padding:4px;">
                                                                                                        <div id="alarmEnumTableDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    <!-- ⑥ 开关量：上下 50% Splitter -->
                                                                                    <div title="Switching" name="switching" style="height:100%;">
                                                                                        <div class="mini-splitter" vertical="true" style="width:100%;height:100%;">
                                                                                            <div size="50%" showCollapseButton="false">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;overflow:hidden;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="alarmSwitchItemsTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;min-height:0;overflow:hidden;">
                                                                                                        <div id="alarmSwitchItemsGrid" class="mini-datagrid" style="width:100%;height:100%;" showPager="false" idField="id"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            <div size="50%" showCollapseButton="false">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;overflow:hidden;">
                                                                                                    <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;background:#fafafa;">
                                                                                                        <button id="alarmSwitchSelectAll" class="mini-button"  plain="true" onclick="alarmItemsSelectAll()">Select All</button>
                                                                                                        <button id="alarmSwitchDeselectAll" class="mini-button"  plain="true" onclick="alarmItemsDeselectAll()">Deselect All</button>
                                                                                                        <span style="flex:1;"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;min-height:0;overflow:hidden;padding:4px;">
                                                                                                        <div id="alarmSwitchTableDiv_id" class="driver-jsp-content" style="width:100%;height:100%;"></div>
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
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <!-- 报表单元 -->
                                        <div title="ReportUnit" name="report" style="height:100%;">
                                            <div class="unit-layout" style="flex-direction:column; height:100%;">
                                                <!-- 工具栏 -->
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="reportUnitRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshReportUnitList()">Refresh</button>
                                                    <span style="flex:1;"></span>
                                                    <button id="reportUnitAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addReportUnitInfo()">Add</button>
                                                    <button id="reportUnitSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="SaveReportUnitData()">Save</button>
                                                    <button id="reportUnitExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportReportUnitWindow()">Export</button>
                                                    <button id="reportUnitImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportReportUnitWindow()">Import</button>
                                                    <span id="reportUnitInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                </div>
                                                <!-- 主体：单元列表 + 右侧详情 -->
                                                <div style="display:flex;flex:1;overflow:hidden;height:100%;">
                                                    <!-- 单元列表树 -->
                                                    <div class="middle-list" id="reportUnitListContainer" style="width:20%;">
                                                        <div id="reportUnitList" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onReportUnitListBeforeLoad" onload="onReportUnitListLoad" onnodeselect="onReportUnitListSelect" contextMenu="#reportUnitTreeMenu">
                                                            <div property="emptyText" class="empty-msg">No Unit</div>
                                                        </div>
                                                        <ul id="reportUnitTreeMenu" class="mini-contextmenu" onbeforeopen="onReportUnitTreeBeforeMenu">
                                                            <li name="delete" iconCls="delete" onclick="deleteReportUnitNode">
                                                                <span id="reportUnitTreeMenuDeleteText">删除</span>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                    <!-- 右侧详情 Tabs -->
                                                    <div class="right-config" style="height:100%;">
                                                        <div id="reportUnitRightTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="1" tabPosition="top" onactivechanged="onReportUnitDetailTabChanged">

                                                            <!-- ===================== Tab 1: 属性 ===================== -->
                                                            <div title="Properties" name="props" style="height:100%;">
                                                                <div style="width:100%;height:100%;overflow:hidden;padding:4px;">
                                                                    <div id="reportUnitPropertiesContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                </div>
                                                            </div>

                                                            <!-- ============ Tab 2: 配置 - 标准报表 (unitClasses==0) ============ -->
                                                            <div id="reportUnitStandardConfigTab" title="Config" name="configStandard" style="height:100%;" visible="true">
                                                                <div id="reportStandardConfigSubTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="0" tabPosition="top" onactivechanged="onReportStandardConfigSubTabChanged">

                                                                    <!-- ---------- 单井报表 ---------- -->
                                                                    <div title="Single Well Report" name="singleWellReport" style="height:100%;">
                                                                        <div id="singleWellReportSubTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="0" tabPosition="top" onactivechanged="onSingleWellReportSubTabChanged">

                                                                            <!-- 时报表 -->
                                                                            <div title="Hourly Report" name="hourlyReport" style="height:100%;">
                                                                                <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                                    <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                                                        <div style="padding:4px;height:100%;background:#fafafa;">
                                                                                            <div id="hourlyTemplateListGrid" class="mini-datagrid" style="width:100%;height:100%;" multiSelect="false" showPager="false" allowResize="true" allowAlternating="true" idField="templateCode" dataField="totalRoot" totalField="totalCount" onbeforeload="onHourlyTemplateListBeforeLoad" onload="onHourlyTemplateListLoad" onselect="onHourlyTemplateSelectionChanged">
                                                                                                <div property="columns"></div>
                                                                                                <div property="emptyText" class="empty-msg">No Template</div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div size="80%" showCollapseButton="false">
                                                                                        <div class="mini-splitter" style="width:100%;height:100%;" vertical="true">
                                                                                            <div size="50%" showCollapseButton="false">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="hourlyReportTemplateTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                                        <div id="hourlyReportTemplateContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            <div size="50%" showCollapseButton="true" collapseDirection="bottom">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="hourlyReportContentTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                                        <div id="hourlyReportContentContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>

                                                                            <!-- 日报表 -->
                                                                            <div title="Daily Report" name="dailyReport" style="height:100%;">
                                                                                <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                                    <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                                                        <div style="padding:4px;height:100%;background:#fafafa;">
                                                                                            <div id="dailyTemplateListGrid" class="mini-datagrid" style="width:100%;height:100%;" multiSelect="false" showPager="false" allowResize="true" allowAlternating="true" idField="templateCode" dataField="totalRoot" totalField="totalCount" onbeforeload="onDailyTemplateListBeforeLoad" onload="onDailyTemplateListLoad" onselect="onDailyTemplateSelectionChanged">
                                                                                                <div property="columns"></div>
                                                                                                <div property="emptyText" class="empty-msg">No Template</div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div size="80%" showCollapseButton="false">
                                                                                        <div class="mini-splitter" style="width:100%;height:100%;" vertical="true">
                                                                                            <div size="40%" showCollapseButton="false">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="dailyReportTemplateTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                                        <div id="dailyReportTemplateContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            <div size="60%" showCollapseButton="true" collapseDirection="bottom">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="dailyReportContentTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                                        <div id="dailyReportContentContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <!-- ---------- 区域报表：内部嵌套 tabpanel，仅一个"日报表"选项卡 ---------- -->
                                                                    <div title="Area Report" name="areaReport" style="height:100%;">
                                                                        <div id="areaReportSubTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="0" tabPosition="top" onactivechanged="onAreaReportSubTabChanged">

                                                                            <!-- 日报表 -->
                                                                            <div title="Daily Report" name="dailyReport" style="height:100%;">
                                                                                <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                                    <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                                                        <div style="padding:4px;height:100%;background:#fafafa;">
                                                                                            <div id="areaTemplateListGrid" class="mini-datagrid" style="width:100%;height:100%;" multiSelect="false" showPager="false" allowResize="true" allowAlternating="true" idField="templateCode" dataField="totalRoot" totalField="totalCount" onbeforeload="onAreaTemplateListBeforeLoad" onload="onAreaTemplateListLoad" onselect="onAreaTemplateSelectionChanged">
                                                                                                <div property="columns"></div>
                                                                                                <div property="emptyText" class="empty-msg">No Template</div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div size="80%" showCollapseButton="false">
                                                                                        <div class="mini-splitter" style="width:100%;height:100%;" vertical="true">
                                                                                            <div size="50%" showCollapseButton="false">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="areaReportTemplateTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                                        <div id="areaReportTemplateContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                            <div size="50%" showCollapseButton="true" collapseDirection="bottom">
                                                                                                <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                                                    <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                                        <span id="areaReportContentTitle"></span>
                                                                                                    </div>
                                                                                                    <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                                        <div id="areaReportContentContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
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

                                                            <!-- ============ Tab 3: 配置 - 水文井报表 (unitClasses==1) ============ -->
                                                            <div id="reportUnitHydrologicalConfigTab" title="Config" name="configHydrological" style="height:100%;" visible=false>
                                                                <div class="mini-splitter" style="width:100%;height:100%;" vertical="true">
                                                                    <div size="50%" showCollapseButton="false">
                                                                        <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                            <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                <span id="hydroReportTemplateTitle"></span>
                                                                            </div>
                                                                            <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                <div id="hydroReportTemplateContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div size="50%" showCollapseButton="true" collapseDirection="bottom">
                                                                        <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
                                                                            <div class="grid-title-bar" style="flex-shrink:0;">
                                                                                <span id="hydroReportContentTitle"></span>
                                                                            </div>
                                                                            <div style="flex:1;overflow:hidden;padding:4px;">
                                                                                <div id="hydroReportContentContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
															<!-- ============ Tab 4: 配置 - 采集报表 (unitClasses==2) ============ -->
															<div id="reportUnitAcqConfigTab" title="Config" name="configAcq" style="height:100%;" visible="false">
															    <div id="acqReportConfigSubTabs" class="mini-tabs"
															         style="width:100%;height:100%;" activeIndex="0" tabPosition="top"
															         onactivechanged="onAcqReportConfigSubTabChanged">
															
															        <!-- ============== 子 Tab 1: 单井报表 (singleDeviceReport) ============== -->
															        <div title="Single Well Report" name="acqSingleWellReport" style="height:100%;">
															            <div class="mini-splitter" style="width:100%;height:100%;" vertical="true">
															
															                <!-- 模板表：center，占 40% -->
															                <div size="40%" showCollapseButton="false">
															                    <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
															                        <div class="grid-title-bar" style="flex-shrink:0;">
															                            <span id="acqSingleWellTemplateTitle"></span>
															                        </div>
															                        <div style="flex:1;overflow:hidden;padding:4px;">
															                            <div id="ReportUnitClasses2SingleWellRangeReportTemplateTableInfoDiv_id" class="driver-jsp-content"
															                                 style="width:100%;height:100%;"></div>
															                        </div>
															                    </div>
															                </div>
															
															                <!-- 内容表：south，占 60% -->
															                <div size="60%" showCollapseButton="true" collapseDirection="bottom">
															                    <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
															                        <div class="grid-title-bar" style="flex-shrink:0;">
															                            <span id="acqSingleWellContentTitle"></span>
															                        </div>
															                        <div style="flex:1;overflow:hidden;padding:4px;">
															                            <div id="ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoDiv_id" class="driver-jsp-content"
															                                 style="width:100%;height:100%;"></div>
															                        </div>
															                    </div>
															                </div>
															            </div>
															        </div>
															
															        <!-- ============== 子 Tab 2: 区域报表 (areaReport) ============== -->
															        <div title="Area Report" name="acqAreaReport" style="height:100%;">
															            <div class="mini-splitter" style="width:100%;height:100%;" vertical="true">
															
															                <!-- 模板表：center，占 40% -->
															                <div size="40%" showCollapseButton="false">
															                    <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
															                        <div class="grid-title-bar" style="flex-shrink:0;">
															                            <span id="acqAreaTemplateTitle"></span>
															                        </div>
															                        <div style="flex:1;overflow:hidden;padding:4px;">
															                            <div id="ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoDiv_id" class="driver-jsp-content"
															                                 style="width:100%;height:100%;"></div>
															                        </div>
															                    </div>
															                </div>
															
															                <!-- 内容表：south，占 60% -->
															                <div size="60%" showCollapseButton="true" collapseDirection="bottom">
															                    <div style="padding:4px;height:100%;background:#fafafa;display:flex;flex-direction:column;">
															                        <div class="grid-title-bar" style="flex-shrink:0;">
															                            <span id="acqAreaContentTitle"></span>
															                        </div>
															                        <div style="flex:1;overflow:hidden;padding:4px;">
															                            <div id="ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoDiv_id" class="driver-jsp-content"
															                                 style="width:100%;height:100%;"></div>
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
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- ===================== 实例配置 ===================== -->
                        <div title="Instance" name="instance" style="height:100%;">
                            <div class="tab-content-layout">
                                <div style="flex:1;overflow:hidden;">
                                    <div id="instanceSubTabs" class="mini-tabs" style="width:100%;height:100%;" activeIndex="0" tabPosition="left" onactivechanged="onInstanceSubTabChanged">

                                        <!-- ========== 采控实例 ========== -->
                                        <div title="AcqInstance" name="acq" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="acqInstanceRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshAcqInstanceProtocolTree()">Refresh</button>
                                                    <span id="acqInstanceInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                    <span style="flex:1;"></span>
                                                    <button id="acqInstanceAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addAcqInstanceInfo()">Add</button>
                                                    <button id="acqInstanceSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="saveAcqInstanceConfigData()">Save</button>
                                                    <button id="acqInstanceExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportAcqInstanceWindow()">Export</button>
                                                    <button id="acqInstanceImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportAcqInstanceWindow()">Import</button>
                                                </div>
                                                <div style="flex:1;overflow:hidden;">
                                                    <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                        <!-- 左侧：协议树 -->
                                                        <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="acqInstanceProtocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAcqInstanceProtocolTreeBeforeLoad" onload="onAcqInstanceProtocolTreeLoad" onnodeselect="onAcqInstanceProtocolTreeSelect">
                                                                    <div property="emptyText" class="empty-msg">No Protocol</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <!-- 右侧：内层左右 splitter -->
                                                        <div size="80%" showCollapseButton="false">
                                                            <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                <!-- 实例列表（向左收缩） -->
                                                                <div size="40%" showCollapseButton="true" collapseDirection="left" minSize="200">
                                                                    <div style="padding:4px;height:100%;background:#fafafa;">
                                                                        <div id="acqInstanceList" class="mini-treegrid" style="width:100%;height:100%;" showTreeIcon="true" treeColumn="taskname" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAcqInstanceListBeforeLoad" onload="onAcqInstanceListLoad" onnodeselect="onAcqInstanceListSelect" contextMenu="#acqInstanceTreeMenu">
                                                                            <div property="columns"></div>
                                                                            <div property="emptyText" class="empty-msg">No Instance</div>
                                                                        </div>
                                                                        <ul id="acqInstanceTreeMenu" class="mini-contextmenu" onbeforeopen="onAcqInstanceTreeBeforeMenu">
                                                                            <li name="delete" iconCls="delete" onclick="deleteAcqInstanceNode">
                                                                                <span id="acqInstanceTreeMenuDeleteText">删除</span>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                                <!-- 属性面板 -->
                                                                <div size="60%" showCollapseButton="false">
                                                                    <div id="acqInstancePropertiesPanel" class="mini-panel" title="" style="width:100%;height:100%;" showCollapseButton="false" showCloseButton="false" allowResize="false" bodyStyle="padding:0;">
                                                                        <div id="acqInstancePropertiesContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- ========== 显示实例 ========== -->
                                        <div title="DisplayInstance" name="display" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="displayInstanceRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshDisplayInstanceProtocolTree()">Refresh</button>
                                                    <span id="displayInstanceInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                    <span style="flex:1;"></span>
                                                    <button id="displayInstanceAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addDisplayInstanceInfo()">Add</button>
                                                    <button id="displayInstanceSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="saveDisplayInstanceConfigData()">Save</button>
                                                    <button id="displayInstanceExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportDisplayInstanceWindow()">Export</button>
                                                    <button id="displayInstanceImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportDisplayInstanceWindow()">Import</button>
                                                </div>
                                                <div style="flex:1;overflow:hidden;">
                                                    <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                        <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="displayInstanceProtocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onDisplayInstanceProtocolTreeBeforeLoad" onload="onDisplayInstanceProtocolTreeLoad" onnodeselect="onDisplayInstanceProtocolTreeSelect">
                                                                    <div property="emptyText" class="empty-msg">No Protocol</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div size="80%" showCollapseButton="false">
                                                            <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                <div size="40%" showCollapseButton="true" collapseDirection="left" minSize="200">
                                                                    <div style="padding:4px;height:100%;background:#fafafa;">
                                                                        <div id="displayInstanceList" class="mini-treegrid" style="width:100%;height:100%;" showTreeIcon="true" treeColumn="taskname" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onDisplayInstanceListBeforeLoad" onload="onDisplayInstanceListLoad" onnodeselect="onDisplayInstanceListSelect" contextMenu="#displayInstanceTreeMenu">
                                                                            <div property="columns"></div>
                                                                            <div property="emptyText" class="empty-msg">No Instance</div>
                                                                        </div>
                                                                        <ul id="displayInstanceTreeMenu" class="mini-contextmenu" onbeforeopen="onDisplayInstanceTreeBeforeMenu">
                                                                            <li name="delete" iconCls="delete" onclick="deleteDisplayInstanceNode">
                                                                                <span id="displayInstanceTreeMenuDeleteText">删除</span>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                                <div size="60%" showCollapseButton="false">
                                                                    <div id="displayInstancePropertiesPanel" class="mini-panel" title="" style="width:100%;height:100%;" showCollapseButton="false" showCloseButton="false" allowResize="false" bodyStyle="padding:0;">
                                                                        <div id="displayInstancePropertiesContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- ========== 报警实例 ========== -->
                                        <div title="AlarmInstance" name="alarm" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="alarmInstanceRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshAlarmInstanceProtocolTree()">Refresh</button>
                                                    <span id="alarmInstanceInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                    <span style="flex:1;"></span>
                                                    <button id="alarmInstanceAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addAlarmInstanceInfo()">Add</button>
                                                    <button id="alarmInstanceSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="saveAlarmInstanceConfigData()">Save</button>
                                                    <button id="alarmInstanceExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportAlarmInstanceWindow()">Export</button>
                                                    <button id="alarmInstanceImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportAlarmInstanceWindow()">Import</button>
                                                </div>
                                                <div style="flex:1;overflow:hidden;">
                                                    <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                        <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="alarmInstanceProtocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAlarmInstanceProtocolTreeBeforeLoad" onload="onAlarmInstanceProtocolTreeLoad" onnodeselect="onAlarmInstanceProtocolTreeSelect">
                                                                    <div property="emptyText" class="empty-msg">No Protocol</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div size="80%" showCollapseButton="false">
                                                            <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                <div size="40%" showCollapseButton="true" collapseDirection="left" minSize="200">
                                                                    <div style="padding:4px;height:100%;background:#fafafa;">
                                                                        <div id="alarmInstanceList" class="mini-treegrid" style="width:100%;height:100%;" showTreeIcon="true" treeColumn="taskname" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onAlarmInstanceListBeforeLoad" onload="onAlarmInstanceListLoad" onnodeselect="onAlarmInstanceListSelect" contextMenu="#alarmInstanceTreeMenu">
                                                                            <div property="columns"></div>
                                                                            <div property="emptyText" class="empty-msg">No Instance</div>
                                                                        </div>
                                                                        <ul id="alarmInstanceTreeMenu" class="mini-contextmenu" onbeforeopen="onAlarmInstanceTreeBeforeMenu">
                                                                            <li name="delete" iconCls="delete" onclick="deleteAlarmInstanceNode">
                                                                                <span id="alarmInstanceTreeMenuDeleteText">删除</span>
                                                                            </li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                                <div size="60%" showCollapseButton="false">
                                                                    <div id="alarmInstancePropertiesPanel" class="mini-panel" title="" style="width:100%;height:100%;" showCollapseButton="false" showCloseButton="false" allowResize="false" bodyStyle="padding:0;">
                                                                        <div id="alarmInstancePropertiesContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- ========== 报表实例（无协议树） ========== -->
                                        <div title="ReportInstance" name="report" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="reportInstanceRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh" onclick="refreshReportInstanceList()">Refresh</button>
                                                    <span id="reportInstanceInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                    <span style="flex:1;"></span>
                                                    <button id="reportInstanceAddBtn" class="mini-button"  plain="true" iconCls="add" onclick="addReportInstanceInfo()">Add</button>
                                                    <button id="reportInstanceSaveBtn" class="mini-button"  plain="true" iconCls="save" onclick="saveReportInstanceData()">Save</button>
                                                    <button id="reportInstanceExportBtn" class="mini-button"  plain="true" iconCls="export" onclick="openExportReportInstanceWindow()">Export</button>
                                                    <button id="reportInstanceImportBtn" class="mini-button"  plain="true" iconCls="import" onclick="openImportReportInstanceWindow()">Import</button>
                                                </div>
                                                <div style="flex:1;overflow:hidden;">
                                                    <!-- ★ 报表实例：无协议树，直接左右 splitter -->
                                                    <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                        <!-- 实例列表（向左收缩） -->
                                                        <div size="30%" showCollapseButton="true" collapseDirection="left" minSize="200">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="reportInstanceList" class="mini-treegrid" style="width:100%;height:100%;" showTreeIcon="true" treeColumn="taskname" idField="id" textField="text" parentField="pid" resultAsTree="true" onbeforeload="onReportInstanceTreeBeforeLoad" onload="onReportInstanceTreeLoad" onnodeselect="onReportInstanceTreeSelect" contextMenu="#reportInstanceTreeMenu">
                                                                    <div property="columns"></div>
                                                                    <div property="emptyText" class="empty-msg">No Instance</div>
                                                                </div>
                                                                <ul id="reportInstanceTreeMenu" class="mini-contextmenu" onbeforeopen="onReportInstanceTreeBeforeMenu">
                                                                    <li name="delete" iconCls="delete" onclick="deleteReportInstanceNode">
                                                                        <span id="reportInstanceTreeMenuDeleteText">删除</span>
                                                                    </li>
                                                                </ul>
                                                            </div>
                                                        </div>
                                                        <!-- 属性面板 -->
                                                        <div size="70%" showCollapseButton="false">
                                                            <div id="reportInstancePropertiesPanel" class="mini-panel" title="" style="width:100%;height:100%;" showCollapseButton="false" showCloseButton="false" allowResize="false" bodyStyle="padding:0;">
                                                                <div id="reportInstancePropertiesContainer" class="driver-jsp-content" style="width:100%;height:100%;"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- ========== 短信实例 ========== -->
                                        <div title="SMSInstance" name="sms" style="height:100%;">
                                            <div class="tab-content-layout" style="height:100%;">
                                                <div class="mini-toolbar" style="flex-shrink:0;border-bottom:1px solid #e8e8e8;padding:2px 8px;display:flex;align-items:center;gap:4px;background:#fafafa;">
                                                    <button id="smsInstanceRefreshBtn" class="mini-button"  plain="true" iconCls="note-refresh">Refresh</button>
                                                    <span class="separator"></span>
                                                    <button id="smsInstanceAddBtn" class="mini-button"  plain="true" iconCls="add">Add</button>
                                                    <button id="smsInstanceUpdateBtn" class="mini-button"  plain="true" iconCls="edit">Update</button>
                                                    <button id="smsInstanceDeleteBtn" class="mini-button"  plain="true" iconCls="delete">Delete</button>
                                                    <span style="flex:1;"></span>
                                                    <span id="smsInstanceInfoLabel" style="color:#2d6a9f;font-size:13px;"></span>
                                                </div>
                                                <div style="flex:1;overflow:hidden;">
                                                    <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                        <div size="20%" showCollapseButton="true" collapseDirection="left" minSize="150">
                                                            <div style="padding:4px;height:100%;background:#fafafa;">
                                                                <div id="smsInstanceProtocolTree" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true">
                                                                    <div property="emptyText" class="empty-msg">No Protocol</div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div size="80%" showCollapseButton="false">
                                                            <div class="mini-splitter" style="width:100%;height:100%;" vertical="false">
                                                                <div size="40%" showCollapseButton="true" collapseDirection="left" minSize="200">
                                                                    <div style="padding:4px;height:100%;background:#fafafa;">
                                                                        <div id="smsInstanceList" class="mini-tree" style="width:100%;height:100%;" showTreeIcon="true" expandOnNodeClick="false" idField="id" textField="text" parentField="pid" resultAsTree="true">
                                                                            <div property="emptyText" class="empty-msg">No Instance</div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div size="60%" showCollapseButton="false">
                                                                    <div id="smsInstancePropsPlaceholder" class="sub-tab-placeholder" style="height:100%;">Instance Properties</div>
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
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        var isInitializing = true;
        var context = '<%=path%>';

        var loginUserProtocolConfigModuleRight = getRoleModuleRight(context + '/roleManagerController/getRoleModuleRight', 'DriverManagement');
        var editFlag = false;
        if (typeof loginUserProtocolConfigModuleRight !== 'undefined') {
            editFlag = (loginUserProtocolConfigModuleRight.editFlag == 1);
        }
        var emailEnable = false;
        var raw = (typeof _emailEnable !== 'undefined') ? _emailEnable : false;
        emailEnable = (raw === true || raw === 'true' || raw === 1 || raw === '1');

        // ================================================================
        // 设备类型树联动逻辑
        // ================================================================
        var selectedDeviceTypeId = null;
        var allDeviceTypeIds = null;
        var _selectedProtocolTreeNodeCode = null;

        function foreachAndSearchTabChildId(node) {
            if (!node) return '';
            var ids = [];

            function collect(currentNode) {
                if (currentNode.deviceTypeId) ids.push(currentNode.deviceTypeId);
                if (currentNode.children && currentNode.children.length > 0) {
                    for (var i = 0; i < currentNode.children.length; i++) collect(currentNode.children[i]);
                }
            }
            collect(node);
            return ids.join(',');
        }

        function onDeviceTypeSelect(e) {
            var node = e.node;
            if (node) {
                selectedDeviceTypeId = foreachAndSearchTabChildId(node);
                loadDataForCurrentTab(selectedDeviceTypeId);
            }
        }

        function onDeviceTypeTreeLoad(e) {
            var tree = e.sender;
            var root = tree.getRootNode();
            allDeviceTypeIds = foreachAndSearchTabChildId(root);
            if (root && root.children && root.children.length > 0) {
                var firstChild = root.children[0];
                setTimeout(function() {
                    tree.selectNode(firstChild);
                }, 500);
            }
        }

        function onMainTabChanged(e) {
            if (isInitializing) return;
            if (selectedDeviceTypeId) loadDataForCurrentTab(selectedDeviceTypeId);
        }

        function onUnitSubTabChanged(e) {
            if (isInitializing) return;
            if (selectedDeviceTypeId) loadDataForCurrentTab(selectedDeviceTypeId);
        }

        function onReportConfigSubTabChanged(e) {
            if (isInitializing) return;
            if (selectedDeviceTypeId) loadDataForCurrentTab(selectedDeviceTypeId);
        }

        function onInstanceSubTabChanged(e) {
            if (isInitializing) return;
            if (selectedDeviceTypeId) loadDataForCurrentTab(selectedDeviceTypeId);
        }

        function loadDataForCurrentTab(deviceTypeId) {
            var mainTabs = mini.get('mainTabs');
            if (!mainTabs) return;
            var activeMain = mainTabs.getActiveTab();
            if (!activeMain) return;
            var mainName = activeMain.name;

            if (mainName === 'protocol') {
                var protocolTree = mini.get('protocolTree');
                if (protocolTree) {
                    if (!protocolTree.getUrl()) protocolTree.setUrl(context + '/acquisitionUnitManagerController/modbusProtocolAddrMappingTreeData');
                    protocolTree.load();
                }
            } else if (mainName === 'unit') {
                var unitSub = mini.get('unitSubTabs');
                if (!unitSub) return;
                var activeUnitTab = unitSub.getActiveTab();
                if (!activeUnitTab) return;
                var unitName = activeUnitTab.name;

                if (unitName === 'report') {
                    refreshReportUnitList();
                    return;
                }

                var protocolTreeId = '',
                    listTreeId = '';
                if (unitName === 'acq') {
                    protocolTreeId = 'acqUnitProtocolTree';
                    listTreeId = 'acqUnitListTree';
                } else if (unitName === 'display') {
                    protocolTreeId = 'displayUnitProtocolTree';
                    listTreeId = 'displayUnitList';
                } else if (unitName === 'alarm') {
                    protocolTreeId = 'alarmUnitProtocolTree';
                    listTreeId = 'alarmUnitList';
                }

                var protocolTree = protocolTreeId ? mini.get(protocolTreeId) : null;
                if (protocolTree) {
                    if (!protocolTree.getUrl()) protocolTree.setUrl(context + '/acquisitionUnitManagerController/modbusProtocolAddrMappingTreeData');
                    protocolTree.load();
                }
                // listTree 的加载由各单元模块自己处理（onbeforeload / 协议树选中事件）
            } else if (mainName === 'instance') {
                var instanceSub = mini.get('instanceSubTabs');
                if (!instanceSub) return;
                var activeInstTab = instanceSub.getActiveTab();
                if (!activeInstTab) return;
                var instName = activeInstTab.name;

                // ★ 报表实例：只有一棵实例树
                if (instName === 'report') {
                    loadReportInstanceTree();
                    return;
                }
                var protocolTreeId = '',
                    listTreeId = '';
                if (instName === 'acq') {
                    protocolTreeId = 'acqInstanceProtocolTree';
                    listTreeId = 'acqInstanceList';
                } else if (instName === 'display') {
                    protocolTreeId = 'displayInstanceProtocolTree';
                    listTreeId = 'displayInstanceList';
                } else if (instName === 'alarm') {
                    protocolTreeId = 'alarmInstanceProtocolTree';
                    listTreeId = 'alarmInstanceList';
                } else if (instName === 'sms') {
                    //protocolTreeId = 'smsInstanceProtocolTree';
                    //listTreeId = 'smsInstanceList';
                }
                var protocolTree = mini.get(protocolTreeId);
                var listTree = mini.get(listTreeId);
                if (protocolTree) {
                    if (!protocolTree.getUrl()) protocolTree.setUrl(context + '/acquisitionUnitManagerController/modbusProtocolAddrMappingTreeData');
                    protocolTree.load();
                }
                //if (listTree) listTree.loadData([]);
            }
        }

        function getNodePath(tree, node) {
            if (!node) return '';
            var path = [];
            var current = node;
            while (current) {
                path.unshift(current.text);
                var parentId = current.parentId;
                if (!parentId || parentId === '0' || parentId === 0) break;
                current = tree.getNode(parentId);
                if (!current) break;
            }
            return path.join('/');
        }

        // ================================================================
        // 国际化初始化
        // ================================================================
        function initI18n() {
            document.getElementById('deviceTypeTitle').innerHTML = _loginUserLanguageResource.deviceType;
            var tree = mini.get('deviceTypeTree');
            if (tree) tree.setEmptyText(_loginUserLanguageResource.emptyMsg);

            var mainTabs = mini.get('mainTabs');
            if (mainTabs) {
                var tabs = mainTabs.getTabs();
                if (tabs && tabs.length >= 3) {
                    mainTabs.updateTab(tabs[0], {
                        title: _loginUserLanguageResource.protocolConfig
                    });
                    mainTabs.updateTab(tabs[1], {
                        title: _loginUserLanguageResource.unitConfig
                    });
                    mainTabs.updateTab(tabs[2], {
                        title: _loginUserLanguageResource.instanceConfig
                    });
                }
            }

            var protoSub = mini.get('protocolSubTabs');
            if (protoSub) {
                var tabs = protoSub.getTabs();
                if (tabs && tabs.length >= 3) {
                    protoSub.updateTab(tabs[0], {
                        title: _loginUserLanguageResource.properties
                    });
                    protoSub.updateTab(tabs[1], {
                        title: _loginUserLanguageResource.config
                    });
                    protoSub.updateTab(tabs[2], {
                        title: _loginUserLanguageResource.extendedField
                    });
                }
            }
            var extSub = mini.get('extendedSubTabs');
            if (extSub) {
                var tabs = extSub.getTabs();
                if (tabs && tabs.length >= 2) {
                    extSub.updateTab(tabs[0], {
                        title: _loginUserLanguageResource.numericCalculation
                    });
                    extSub.updateTab(tabs[1], {
                        title: _loginUserLanguageResource.highLowByte
                    });
                }
            }

            var unitSub = mini.get('unitSubTabs');
            if (unitSub) {
                var tabs = unitSub.getTabs();
                if (tabs && tabs.length >= 4) {
                    unitSub.updateTab(tabs[0], {
                        title: _loginUserLanguageResource.acqUnit
                    });
                    unitSub.updateTab(tabs[1], {
                        title: _loginUserLanguageResource.displayUnit
                    });
                    unitSub.updateTab(tabs[2], {
                        title: _loginUserLanguageResource.alarmUnit
                    });
                    unitSub.updateTab(tabs[3], {
                        title: _loginUserLanguageResource.reportUnit
                    });
                }
            }
            ['acqUnitDetailTabs', 'displayUnitRightTabs', 'alarmUnitRightTabs'].forEach(function(id) {
                var tab = mini.get(id);
                if (tab) {
                    var tabs = tab.getTabs();
                    if (tabs && tabs.length >= 2) {
                        tab.updateTab(tabs[0], {
                            title: _loginUserLanguageResource.properties
                        });
                        tab.updateTab(tabs[1], {
                            title: _loginUserLanguageResource.config
                        });
                    }
                }
            });

            // ★ 报表单元右侧 Tabs（3 个：属性 / 配置 / 配置）
            var reportUnitRightTabs = mini.get('reportUnitRightTabs');
            if (reportUnitRightTabs) {
                var tabs = reportUnitRightTabs.getTabs();
                if (tabs && tabs.length >= 4) {
                    reportUnitRightTabs.updateTab(tabs[0], {
                        title: _loginUserLanguageResource.properties
                    });
                    reportUnitRightTabs.updateTab(tabs[1], {
                        title: _loginUserLanguageResource.config
                    });
                    reportUnitRightTabs.updateTab(tabs[2], {
                        title: _loginUserLanguageResource.config
                    });
                    reportUnitRightTabs.updateTab(tabs[3], {
                        title: _loginUserLanguageResource.config
                    });
                }
            }

            // ★ 标准报表配置子标签
            var stdSub = mini.get('reportStandardConfigSubTabs');
            if (stdSub) {
                var ts = stdSub.getTabs();
                if (ts && ts.length >= 2) {
                    stdSub.updateTab(ts[0], {
                        title: _loginUserLanguageResource.singleDeviceReport
                    });
                    stdSub.updateTab(ts[1], {
                        title: _loginUserLanguageResource.areaReport
                    });
                }
            }

            // ★ 单井报表子标签（时报表 / 日报表）
            var swSub = mini.get('singleWellReportSubTabs');
            if (swSub) {
                var ts = swSub.getTabs();
                if (ts && ts.length >= 2) {
                    swSub.updateTab(ts[0], {
                        title: _loginUserLanguageResource.hourlyReport
                    });
                    swSub.updateTab(ts[1], {
                        title: _loginUserLanguageResource.dailyReport
                    });
                }
            }

            // ★ 区域报表子标签（日报表）
            var areaSub = mini.get('areaReportSubTabs');
            if (areaSub) {
                var ts = areaSub.getTabs();
                if (ts && ts.length >= 1) {
                    areaSub.updateTab(ts[0], {
                        title: _loginUserLanguageResource.dailyReport
                    });
                }
            }
            
         	// ★ 采集报表（unitClasses==2）外层子 Tab + 网格标题
            var acqSub = mini.get('acqReportConfigSubTabs');
            if (acqSub) {
                var acqTabs = acqSub.getTabs();
                if (acqTabs && acqTabs.length >= 2) {
                    acqSub.updateTab(acqTabs[0], { title: _loginUserLanguageResource.singleDeviceReport });
                    acqSub.updateTab(acqTabs[1], { title: _loginUserLanguageResource.areaReport });
                }
            }



            //实例属性title
            ['acqInstancePropertiesPanel', 'displayInstancePropertiesPanel', 'alarmInstancePropertiesPanel', 'reportInstancePropertiesPanel'].forEach(function(id) {
                var propsPanel = mini.get(id);
                if (propsPanel) {
                    propsPanel.setTitle(_loginUserLanguageResource.properties);
                }
            });


            // ★ 各网格标题
            var titleMap = {
                'hourlyReportTemplateTitle': 'deviceHourlyReportTemplate',
                'hourlyReportContentTitle': 'deviceHourlyReportContentConfig',
                'dailyReportTemplateTitle': 'deviceDailyReportTemplate',
                'dailyReportContentTitle': 'deviceDailyReportContentConfig',
                'areaReportTemplateTitle': 'areaDailyReportTemplate',
                'areaReportContentTitle': 'areaDailyReportContentConfig',
                'hydroReportTemplateTitle': 'reportTemplate',
                'hydroReportContentTitle': 'reportContentConfig',
                'acqSingleWellTemplateTitle'  : 'deviceDailyReportTemplate',
                'acqSingleWellContentTitle'   : 'deviceDailyReportContentConfig',
                'acqAreaTemplateTitle'        : 'areaDailyReportTemplate',
                'acqAreaContentTitle'         : 'areaDailyReportContentConfig'
            };
            for (var id in titleMap) {
                var el = document.getElementById(id);
                if (el) el.innerText = _loginUserLanguageResource[titleMap[id]] || id;
            }

            // ★★★ 报警配置子标签：根据全局变量 _onlyMonitor 控制"工况诊断报警"的显示/隐藏和默认激活 ★★★
            var alarmConfigSub = mini.get('alarmConfigSubTabs');
            if (alarmConfigSub) {
                var tabs = alarmConfigSub.getTabs();
                if (tabs && tabs.length >= 6) {
                    alarmConfigSub.updateTab(tabs[0], {
                        title: _loginUserLanguageResource.FESDiagramResultAlarm
                    });
                    alarmConfigSub.updateTab(tabs[1], {
                        title: _loginUserLanguageResource.commStatus
                    });
                    alarmConfigSub.updateTab(tabs[2], {
                        title: _loginUserLanguageResource.runStatus
                    });
                    alarmConfigSub.updateTab(tabs[3], {
                        title: _loginUserLanguageResource.numericValue
                    });
                    alarmConfigSub.updateTab(tabs[4], {
                        title: _loginUserLanguageResource.enumValue
                    });
                    alarmConfigSub.updateTab(tabs[5], {
                        title: _loginUserLanguageResource.switchingValue
                    });

                    var onlyMonitor = (typeof _onlyMonitor !== 'undefined') ? _onlyMonitor : false;
                    if (onlyMonitor) {
                        alarmConfigSub.updateTab(tabs[0], {
                            visible: false
                        });
                        alarmConfigSub.activeTab(tabs[1]);
                    } else {
                        alarmConfigSub.activeTab(tabs[0]);
                    }
                }
            }
            // 枚举/开关量列表标题
            var alarmEnumItemsTitle = document.getElementById('alarmEnumItemsTitle');
            if (alarmEnumItemsTitle) alarmEnumItemsTitle.innerText = _loginUserLanguageResource.enumValueList;
            var alarmSwitchItemsTitle = document.getElementById('alarmSwitchItemsTitle');
            if (alarmSwitchItemsTitle) alarmSwitchItemsTitle.innerText = _loginUserLanguageResource.switchingValueList;

            var instanceSub = mini.get('instanceSubTabs');
            if (instanceSub) {
                var tabs = instanceSub.getTabs();
                if (tabs && tabs.length >= 5) {
                    instanceSub.updateTab(tabs[0], {
                        title: _loginUserLanguageResource.acqInstance
                    });
                    instanceSub.updateTab(tabs[1], {
                        title: _loginUserLanguageResource.displayInstance
                    });
                    instanceSub.updateTab(tabs[2], {
                        title: _loginUserLanguageResource.alarmInstance
                    });
                    instanceSub.updateTab(tabs[3], {
                        title: _loginUserLanguageResource.reportInstance
                    });
                    instanceSub.updateTab(tabs[4], {
                        title: _loginUserLanguageResource.SMSInstance
                    });



                    var smsTab = tabs[4]; // SMSInstance 是第 5 个 tab
                    instanceSub.updateTab(smsTab, {
                        visible: emailEnable
                    });

                    // 如果当前激活的恰好是被隐藏的短信实例，则切换到第一个可见 Tab
                    if (!emailEnable) {
                        var activeTab = instanceSub.getActiveTab();
                        if (activeTab && activeTab.name === 'sms') {
                            // 从前往后找第一个可见 Tab 并激活
                            var allTabs = instanceSub.getTabs();
                            for (var i = 0; i < allTabs.length; i++) {
                                var t = allTabs[i];
                                if (t.name !== 'sms' && t.visible !== false) {
                                    instanceSub.activeTab(t);
                                    break;
                                }
                            }
                        }
                    }
                }
            }


            var acqTitle = document.getElementById('displayAcqItemsTitle');
            if (acqTitle) acqTitle.innerText = _loginUserLanguageResource.acquisitionItemConfig;
            var ctrlTitle = document.getElementById('displayCtrlItemsTitle');
            if (ctrlTitle) ctrlTitle.innerText = _loginUserLanguageResource.controlItemConfig;

            var btnMap = {
                'protocolRefreshBtn': 'refresh',
                'protocolAddBtn': 'addProtocol',
                'protocolSaveBtn': 'save',
                'protocolMappingBtn': 'fieldMappingTable',
                'protocolExportBtn': 'exportData',
                'protocolImportBtn': 'importData',
                'protocolDeviceTypeChangeBtn': 'protocoDeviceTypeChange'
            };
            for (var id in btnMap) {
                var btn = mini.get(id);
                if (btn) btn.setText(_loginUserLanguageResource[btnMap[id]] || btnMap[id]);
            }

            var subBtnMap = {
                'acqUnitRefreshBtn': 'refresh',
                'acqUnitAddBtn': 'addAcqUnit',
                'acqUnitAddGroupBtn': 'addAcqGroup',
                'acqUnitAddCtrlGroupBtn': 'addCtrlGroup',
                'acqUnitSaveBtn': 'save',
                'acqUnitExportBtn': 'exportData',
                'acqUnitImportBtn': 'importData',
                'acqUnitConfigSelectAllBtn': 'selectAll',
                'acqUnitConfigDeselectAllBtn': 'deselectAll',
                'displayUnitRefreshBtn': 'refresh',
                'displayUnitAddBtn': 'addDisplayUnit',
                'displayUnitSaveBtn': 'save',
                'displayUnitExportBtn': 'exportData',
                'displayUnitImportBtn': 'importData',
                'displayAcqSelectAllBtn': 'selectAll',
                'displayAcqDeselectAllBtn': 'deselectAll',
                'displayCtrlSelectAllBtn': 'selectAll',
                'displayCtrlDeselectAllBtn': 'deselectAll',
                'alarmUnitRefreshBtn': 'refresh',
                'alarmUnitAddBtn': 'addAlarmUnit',
                'alarmUnitSaveBtn': 'save',
                'alarmUnitColorBtn': 'alarmAlertSettings',
                'alarmUnitExportBtn': 'exportData',
                'alarmUnitImportBtn': 'importData',
                'alarmNumericSelectAll': 'selectAll',
                'alarmNumericDeselectAll': 'deselectAll',
                'alarmSwitchSelectAll': 'selectAll',
                'alarmSwitchDeselectAll': 'deselectAll',
                'alarmEnumSelectAll': 'selectAll',
                'alarmEnumDeselectAll': 'deselectAll',
                'alarmCommSelectAll': 'selectAll',
                'alarmCommDeselectAll': 'deselectAll',
                'alarmRunSelectAll': 'selectAll',
                'alarmRunDeselectAll': 'deselectAll',
                'alarmFESSelectAll': 'selectAll',
                'alarmFESDeselectAll': 'deselectAll',
                'reportUnitRefreshBtn': 'refresh',
                'reportUnitAddBtn': 'addReportUnit',
                'reportUnitSaveBtn': 'save',
                'reportUnitExportBtn': 'exportData',
                'reportUnitImportBtn': 'importData',
                'acqInstanceRefreshBtn': 'refresh',
                'acqInstanceAddBtn': 'addAcqInstance',
                'acqInstanceSaveBtn': 'save',
                'acqInstanceExportBtn': 'exportData',
                'acqInstanceImportBtn': 'importData',
                'displayInstanceRefreshBtn': 'refresh',
                'displayInstanceAddBtn': 'addAcqInstance',
                'displayInstanceSaveBtn': 'save',
                'displayInstanceExportBtn': 'exportData',
                'displayInstanceImportBtn': 'importData',
                'alarmInstanceRefreshBtn': 'refresh',
                'alarmInstanceAddBtn': 'addAcqInstance',
                'alarmInstanceSaveBtn': 'save',
                'alarmInstanceExportBtn': 'exportData',
                'alarmInstanceImportBtn': 'importData',
                'reportInstanceRefreshBtn': 'refresh',
                'reportInstanceAddBtn': 'addAcqInstance',
                'reportInstanceSaveBtn': 'save',
                'reportInstanceExportBtn': 'exportData',
                'reportInstanceImportBtn': 'importData',
                'smsInstanceRefreshBtn': 'refresh',
                'smsInstanceAddBtn': 'add',
                'smsInstanceUpdateBtn': 'update',
                'smsInstanceDeleteBtn': 'deleteData'
            };
            for (var id in subBtnMap) {
                var btn = mini.get(id);
                if (btn) btn.setText(_loginUserLanguageResource[subBtnMap[id]] || subBtnMap[id]);
            }

            var placeholders = {
                '#protocolTree .sub-tab-placeholder': 'protocolList',
                '#acqUnitProtocolTree .sub-tab-placeholder': 'protocolList',
                '#displayUnitProtocolTree .sub-tab-placeholder': 'protocolList',
                '#alarmUnitProtocolTree .sub-tab-placeholder': 'protocolList',
                '#acqInstanceProtocolTree .sub-tab-placeholder': 'protocolList',
                '#displayInstanceProtocolTree .sub-tab-placeholder': 'protocolList',
                '#alarmInstanceProtocolTree .sub-tab-placeholder': 'protocolList',
                '#reportInstanceProtocolTree .sub-tab-placeholder': 'protocolList',
                '#smsInstanceProtocolTree .sub-tab-placeholder': 'protocolList'
            };
            for (var selector in placeholders) {
                var el = document.querySelector(selector);
                if (el) {
                    var val = placeholders[selector];
                    el.innerHTML = (typeof val === 'function') ? val() : (_loginUserLanguageResource[val] || val);
                }
            }

            ['protocolInfoLabel', 'unitInfoLabel',
                'acqUnitInfoLabel', 'displayUnitInfoLabel', 'alarmUnitInfoLabel', 'reportUnitInfoLabel',
                'acqInstanceInfoLabel', 'displayInstanceInfoLabel', 'alarmInstanceInfoLabel', 'reportInstanceInfoLabel', 'smsInstanceInfoLabel'
            ].forEach(function(id) {
                var el = document.getElementById(id);
                if (el) el.innerHTML = '';
            });

            // 右键菜单文字
            ['protocolTreeMenuDeleteText',
                'acqUnitTreeMenuDeleteText', 'displayUnitTreeMenuDeleteText', 'alarmUnitTreeMenuDeleteText', 'reportUnitTreeMenuDeleteText',
                'acqInstanceTreeMenuDeleteText', 'displayInstanceTreeMenuDeleteText', 'alarmInstanceTreeMenuDeleteText', 'reportInstanceTreeMenuDeleteText'
            ].forEach(function(id) {
                var el = document.getElementById(id);
                if (el) el.innerHTML = _loginUserLanguageResource.deleteData;
            });

            updateBtnStatus();
        }

        function updateBtnStatus() {
            var btnIds = ['protocolAddBtn', 'protocolSaveBtn', 'protocolMappingBtn', 'protocolExportBtn', 'protocolImportBtn', 'protocolDeviceTypeChangeBtn',
                'acqUnitAddBtn', 'acqUnitAddGroupBtn', 'acqUnitAddCtrlGroupBtn', 'acqUnitSaveBtn', 'acqUnitExportBtn', 'acqUnitImportBtn',
                'reportUnitAddBtn', 'reportUnitSaveBtn', 'reportUnitExportBtn', 'reportUnitImportBtn',
                'acqInstanceAddBtn', 'acqInstanceSaveBtn', 'acqInstanceExportBtn', 'acqInstanceImportBtn',
                'displayInstanceAddBtn', 'displayInstanceSaveBtn', 'displayInstanceExportBtn', 'displayInstanceImportBtn',
                'alarmInstanceAddBtn', 'alarmInstanceSaveBtn', 'alarmInstanceExportBtn', 'alarmInstanceImportBtn',
                'reportInstanceAddBtn', 'reportInstanceSaveBtn', 'reportInstanceExportBtn', 'reportInstanceImportBtn'
            ];
            for (var i = 0; i < btnIds.length; i++) {
                var btn = mini.get(btnIds[i]);
                if (btn) btn.setEnabled(editFlag);
            }
        }

        // ================================================================
        // 页面初始化
        // ================================================================
        $(document).ready(function() {
            mini.parse();
            initI18n();
            console.log('驱动配置模块加载完成');

            var deviceTree = mini.get('deviceTypeTree');
            if (deviceTree) {
                deviceTree.load(context + '/roleManagerController/constructProtocolConfigTabTreeGridTree');
            }

            setTimeout(function() {
                isInitializing = false;
            }, 50);
        });

    </script>
</body>

</html>