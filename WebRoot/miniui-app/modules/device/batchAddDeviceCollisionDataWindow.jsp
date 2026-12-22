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
        html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#f5f5f5; }
        /* 统一处理 mini-panel 内部容器的高度撑满 */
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
    var deviceType = '';
    var orgId = '';
    var dictDeviceType = '';
</script>

<!-- 整体采用 Splitter 垂直布局 -->
<div class="mini-splitter" style="width:100%;height:100%;" vertical="true">

    <!-- 顶部：全局工具栏（封装在一个 mini-panel 中） -->
    <div size="45px" showCollapseButton="false" id="toolbarPane">
        <div id="toolbarPanel" class="mini-panel" style="width:100%;height:100%;" 
             showHeader="false" showToolbar="true" showCollapseButton="false" showCloseButton="false" 
             bodyStyle="padding:0;background:#fafafa;">
            <div property="toolbar">
                <table style="width:100%;border-collapse:collapse;">
                    <tr>
                        <td style="padding:0;vertical-align:middle;white-space:nowrap;">
                            <span id="batchAddDeviceCollisionInfoLabel_Id"></span>
                        </td>
                        <td style="padding:0;vertical-align:middle;text-align:right;white-space:nowrap;">
                            <button id="btnCollisionSave" class="mini-button"  plain="true" iconCls="save" onclick="onCollisionSave()"></button>
                        </td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    <!-- 上半部分：数据冲突 -->
    <div size="50%" showCollapseButton="false" minSize="200" id="collisionPane">
        <div id="collisionPanel" class="mini-panel" style="width:100%;height:100%;" 
             showHeader="true" showToolbar="false" showCollapseButton="false" showCloseButton="false" 
             bodyStyle="padding:0;overflow:hidden;">
            <div id="BatchAddDeviceCollisionDataTableDiv_Id" class="driver-jsp-content"></div>
        </div>
    </div>

    <!-- 下半部分：数据覆盖 -->
    <div size="50%" showCollapseButton="true" collapseDirection="bottom" minSize="200" id="overlayPane">
        <div id="overlayPanel" class="mini-panel" style="width:100%;height:100%;" 
             showHeader="true" showToolbar="false" showCollapseButton="false" showCloseButton="false" 
             bodyStyle="padding:0;overflow:hidden;">
            <div id="BatchAddDeviceOverlayDataTableDiv_Id" class="driver-jsp-content"></div>
        </div>
    </div>

</div>

<script>
    var context = '<%=context%>';
    var batchAddDeviceCollisionDataJspreadsheetHelper = null;
    var batchAddDeviceOverlayDataJspreadsheetHelper = null;
    var batchAddCollisionSaving = false;
    // 抽油机厂家/型号/冲程树（保存接口不再返回，需单独取）
    var batchAddCollisionPumpingUnitListCache = null;
    var batchAddCollisionPumpingLoading = false;
    var batchAddCollisionPumpingPending = [];

    // ================================================================
    // 初始化
    // ================================================================
    function initI18n() {
        var R = _loginUserLanguageResource;
        document.title = R.dataCollision;
        mini.get('btnCollisionSave').setText(R.save);
        
        // 动态设置 Panel 的 Title
        mini.get('collisionPanel').setTitle(R.dataCollision);
        mini.get('overlayPanel').setTitle('已有记录(<font color=red>继续保存，表中数据将覆盖已有记录</font>)');
    }

    // ================================================================
    // 工具：设备类型 / 辅件设备类型 / 组织
    // ================================================================
    function getBatchAddCollisionDeviceType() {
        return deviceType;
    }
    function getBatchAddCollisionOrgId() {
        return orgId;
    }
    function getBatchAddAuxiliaryDeviceType() {
        if (window.parent && typeof window.parent.getCurrentFirstDeviceType === 'function') {
            var t = window.parent.getCurrentFirstDeviceType();
            if (t !== undefined && t !== null && t !== '') return t;
        }
        return dictDeviceType || deviceType;
    }
    function isPcpHiddenCompat() {
        if (typeof pcpHidden !== 'undefined') return !!pcpHidden;
        return !!(window.parent && window.parent.pcpHidden);
    }

    // 显示实例/报警实例下拉级联：按采集实例取实例单元与协议信息
    // （原 ExtJS 版由 DeviceManagerInfoView.js 全局提供，MiniUI 页面需内联；
    //   filter 回调必须同步返回候选数组，故沿用项目内 deviceAddWindow.jsp 的同步请求写法）
    function getInstanceUnitAndProtocol(instance, condition, type) {
        var info = {
            protocolCode: '',
            acqUnitId: '',
            displayUnitId: '',
            alarmUnitId: '',
            displayInstanceList: [],
            alarmInstanceList: []
        };
        $.ajax({
            url: context + '/wellInformationManagerController/getInstanceUnitAndProtocol',
            type: 'POST',
            async: false,
            data: { instance: instance, condition: condition, type: type },
            dataType: 'json',
            success: function (result) {
                if (!result) return;
                info.protocolCode = result.protocolCode;
                info.acqUnitId = result.acqUnitId;
                info.displayUnitId = result.displayUnitId;
                info.alarmUnitId = result.alarmUnitId;
                info.displayInstanceList = result.displayInstanceList || [];
                info.alarmInstanceList = result.alarmInstanceList || [];
            }
        });
        return info;
    }

    function applyCollisionPanelLayout(collisionCount, overlayCount) {
        var splitterCmp = mini.get('collisionPane');
        var splitter = splitterCmp ? splitterCmp.ownerCt : null;
        if (collisionCount > 0) {
            mini.get('collisionPanel').setVisible(true);
        } else {
            mini.get('collisionPanel').setVisible(false);
            if (splitter) splitter.updatePane(1, { size: '100%' });
        }
        if (overlayCount > 0) {
            mini.get('overlayPanel').setVisible(true);
        } else {
            mini.get('overlayPanel').setVisible(false);
            if (splitter) splitter.updatePane(0, { size: '100%' });
        }
        if (collisionCount > 0 && overlayCount > 0 && splitter) {
            splitter.updatePane(0, { size: '50%' });
            splitter.updatePane(1, { size: '50%' });
        }
    }

    // ================================================================
    // 父窗口调用：接收数据
    // ================================================================
    function setData(data) {
        if (!data) return;
        
        // 直接通过参数赋值给全局变量
        deviceType = data.deviceType || '';
        orgId = data.orgId || '';
        dictDeviceType = data.dictDeviceType || deviceType;
        var result = data.result || {};

        var collisionCount = result.collisionCount || 0;
        var overlayCount = result.overlayCount || 0;
        var overCount = result.overCount || 0;

        var info = "";
        if (collisionCount > 0) info += "冲突井数：<font color=red>" + collisionCount + "</font> ";
        if (overlayCount > 0) info += "覆盖井数：<font color=red>" + overlayCount + "</font> ";
        if (overCount > 0) info += "超限井数：<font color=red>" + overCount + "</font>";
        document.getElementById('batchAddDeviceCollisionInfoLabel_Id').innerHTML = info;

        applyCollisionPanelLayout(collisionCount, overlayCount);

        if (collisionCount > 0) {
            CreateAndLoadBatchAddDeviceCollisionDataTable(result);
        }
        if (overlayCount > 0) {
            CreateAndLoadBatchAddDeviceOverlayDataTable(result);
        }
        
        // 强制 MiniUI 重新计算布局
        setTimeout(function() { mini.layout(); }, 50);
    }

    // ================================================================
    // 抽油机基础数据：建表前确保有数据；取不到就用行内已有值，不影响其它列
    // ================================================================
    function ensureBatchAddCollisionPumpingUnitList(callback) {
        var curType = getBatchAddCollisionDeviceType();
        if (batchAddCollisionPumpingUnitListCache !== null || parseInt(curType) >= 200) {
            callback();
            return;
        }
        batchAddCollisionPumpingPending.push(callback);
        if (batchAddCollisionPumpingLoading) return;
        batchAddCollisionPumpingLoading = true;
        $.ajax({
            url: context + '/wellInformationManagerController/getDevicePumpingInfo',
            type: 'POST',
            data: {
                deviceId: 0,
                deviceType: curType,
                auxiliaryDeviceType: getBatchAddAuxiliaryDeviceType()
            },
            dataType: 'json',
            success: function (pumpingResult) {
                batchAddCollisionPumpingUnitListCache = (pumpingResult && pumpingResult.pumpingUnitList)
                    ? pumpingResult.pumpingUnitList : [];
            },
            error: function () {
                batchAddCollisionPumpingUnitListCache = [];
            },
            complete: function () {
                batchAddCollisionPumpingLoading = false;
                var list = batchAddCollisionPumpingPending.slice();
                batchAddCollisionPumpingPending = [];
                for (var i = 0; i < list.length; i++) {
                    try { list[i](); } catch (e) {}
                }
            }
        });
    }

    // ================================================================
    // 加载冲突表格
    // ================================================================
    function CreateAndLoadBatchAddDeviceCollisionDataTable(result) {
        ensureBatchAddCollisionPumpingUnitList(function () {
            if (batchAddDeviceCollisionDataJspreadsheetHelper == null) {
                batchAddDeviceCollisionDataJspreadsheetHelper = BatchAddCollisionTableJspreadsheetHelper.createNew(
                    "BatchAddDeviceCollisionDataTableDiv_Id",
                    { dataInfoTitle: _loginUserLanguageResource.collisionInfo }
                );
            }
            batchAddDeviceCollisionDataJspreadsheetHelper.applyTableInfo(result, (result && result.collisionList) || []);
        });
    }

    // ================================================================
    // 加载覆盖表格
    // ================================================================
    function CreateAndLoadBatchAddDeviceOverlayDataTable(result) {
        ensureBatchAddCollisionPumpingUnitList(function () {
            if (batchAddDeviceOverlayDataJspreadsheetHelper == null) {
                batchAddDeviceOverlayDataJspreadsheetHelper = BatchAddCollisionTableJspreadsheetHelper.createNew(
                    "BatchAddDeviceOverlayDataTableDiv_Id",
                    { dataInfoTitle: _loginUserLanguageResource.collisionInfo }
                );
            }
            batchAddDeviceOverlayDataJspreadsheetHelper.applyTableInfo(result, (result && result.overlayList) || []);
        });
    }

    // 把两张表里录了设备名称的行收集成后台要的 updatelist
    function collectBatchAddCollisionSaveData(saveDate, helper) {
        if (helper == null) return;
        var data = helper.getData();
        var deviceNameIdx = helper.fieldToIndex['devicename'];
        if (deviceNameIdx === undefined) return;
        for (var i = 0; i < data.length; i++) {
            if (!isNotVal(helper.normalize(data[i][deviceNameIdx]))) continue;
            var record = {};
            for (var j = 0; j < helper.fields.length; j++) {
                record[helper.fields[j]] = helper.formatFieldValue(helper.fields[j], data[i][j]);
            }
            record.id = i;
            saveDate.updatelist.push(record);
        }
    }

    // ================================================================
    // 保存（强制覆盖）
    // ================================================================
    function onCollisionSave() {
        // 请求未返回时忽略再次点击，避免同一批数据重复提交
        if (batchAddCollisionSaving) return;

        var isCheckout = 0;
        var saveDate = { updatelist: [] };
        collectBatchAddCollisionSaveData(saveDate, batchAddDeviceCollisionDataJspreadsheetHelper);
        collectBatchAddCollisionSaveData(saveDate, batchAddDeviceOverlayDataJspreadsheetHelper);

        if (saveDate.updatelist.length === 0) {
            mini.alert(_loginUserLanguageResource.noDataChange, _loginUserLanguageResource.tip);
            return;
        }

        batchAddCollisionSaving = true;
        mini.mask({ el: document.body, cls: 'mini-mask-loading', html: _loginUserLanguageResource.submittingData });

        $.ajax({
            url: context + '/wellInformationManagerController/batchAddDevice',
            type: 'POST',
            data: {
                data: JSON.stringify(saveDate),
                orgId: getBatchAddCollisionOrgId(),
                deviceType: getBatchAddCollisionDeviceType(),
                isCheckout: isCheckout
            },
            dataType: 'json',
            success: function (rdata) {
                mini.unmask(document.body);
                batchAddCollisionSaving = false;

                if (!rdata || !rdata.success) {
                    mini.alert("<font color=red>" + _loginUserLanguageResource.saveFailed + "</font>", _loginUserLanguageResource.tip);
                    return;
                }

                if (rdata.collisionCount == 0 && rdata.overlayCount == 0) {
                    window.CloseOwnerWindow('ok');
                    if (window._parentRefreshDeviceList) {
                        window._parentRefreshDeviceList(true);
                    }
                    if (rdata.overCount > 0) {
                        mini.alert("<font color=red>" + rdata.overCount + "</font>口井超限，保存失败", _loginUserLanguageResource.tip);
                    } else {
                        mini.alert(_loginUserLanguageResource.savedSuccessfully, _loginUserLanguageResource.tip);
                    }
                    return;
                }

                // 仍有冲突/覆盖：按新结果重建两张表，并按数量决定面板显隐
                var collisionCount = rdata.collisionCount || 0;
                var overlayCount = rdata.overlayCount || 0;
                var overCount = rdata.overCount || 0;

                var info = "";
                if (collisionCount > 0) info += "冲突井数：<font color=red>" + collisionCount + "</font> ";
                if (overlayCount > 0) info += "覆盖井数：<font color=red>" + overlayCount + "</font> ";
                if (overCount > 0) info += "超限井数：<font color=red>" + overCount + "</font>";
                document.getElementById('batchAddDeviceCollisionInfoLabel_Id').innerHTML = info;

                if (collisionCount > 0) {
                    CreateAndLoadBatchAddDeviceCollisionDataTable(rdata);
                } else if (batchAddDeviceCollisionDataJspreadsheetHelper != null) {
                    batchAddDeviceCollisionDataJspreadsheetHelper.destroy();
                    batchAddDeviceCollisionDataJspreadsheetHelper = null;
                }
                if (overlayCount > 0) {
                    CreateAndLoadBatchAddDeviceOverlayDataTable(rdata);
                } else if (batchAddDeviceOverlayDataJspreadsheetHelper != null) {
                    batchAddDeviceOverlayDataJspreadsheetHelper.destroy();
                    batchAddDeviceOverlayDataJspreadsheetHelper = null;
                }

                applyCollisionPanelLayout(collisionCount, overlayCount);
                setTimeout(function() { mini.layout(); }, 50);
                mini.alert(info, _loginUserLanguageResource.tip);
            },
            error: function () {
                mini.unmask(document.body);
                batchAddCollisionSaving = false;
                if (batchAddDeviceCollisionDataJspreadsheetHelper != null) {
                    batchAddDeviceCollisionDataJspreadsheetHelper.clearContainer();
                }
                if (batchAddDeviceOverlayDataJspreadsheetHelper != null) {
                    batchAddDeviceOverlayDataJspreadsheetHelper.clearContainer();
                }
                mini.alert(_loginUserLanguageResource.requestFailed, _loginUserLanguageResource.tip);
            }
        });
    }

    // ================================================================
    // 冻结列（行号列 + 设备名称列，CSS sticky）
    // ================================================================
    function applyBatchCollisionFrozenColumns(instance, divid, colIndex) {
        if (!instance || !instance.table || !divid) return;
        var targetIdx = parseInt(colIndex, 10);
        if (isNaN(targetIdx) || targetIdx < 0) return;
        var styleId = 'batchAddCollisionJspFrozenCss_' + divid;
        var st = document.getElementById(styleId);
        if (!st) {
            st = document.createElement('style');
            st.id = styleId;
            st.type = 'text/css';
            (document.head || document.getElementsByTagName('head')[0]).appendChild(st);
        }
        var rowHeadW = 50;
        try {
            var firstRowHead = instance.table.querySelector('td.jss_row');
            if (firstRowHead && firstRowHead.offsetWidth) rowHeadW = firstRowHead.offsetWidth;
        } catch (e) {}
        var scope = '#' + divid;
        var rule =
            scope + ' .jss_worksheet thead td.jss_selectall,' +
            scope + ' .jss_worksheet thead td.jss_row{' +
            'position:sticky!important;left:0!important;z-index:3!important;' +
            'box-shadow:1px 0 2px rgba(0,0,0,.12)!important;}' +
            scope + ' .jss_worksheet thead td[data-x="' + targetIdx + '"]{' +
            'position:sticky!important;left:' + rowHeadW + 'px!important;z-index:3!important;' +
            'box-shadow:1px 0 2px rgba(0,0,0,.12)!important;}' +
            scope + ' .jss_worksheet tbody td.jss_row{' +
            'position:sticky!important;left:0!important;z-index:1!important;' +
            'box-shadow:1px 0 2px rgba(0,0,0,.12)!important;}' +
            scope + ' .jss_worksheet tbody td[data-x="' + targetIdx + '"]{' +
            'position:sticky!important;left:' + rowHeadW + 'px!important;z-index:1!important;' +
            'background-color:#fff;box-shadow:1px 0 2px rgba(0,0,0,.115)!important;}';
        if (st.styleSheet) st.styleSheet.cssText = rule;
        else st.textContent = rule;
    }

    // ================================================================
    // 冲突表 / 覆盖表共用的 Jspreadsheet Helper
    // 与批量添加表建列、校验、样式口径一致，额外多一列只读红字的“冲突信息”
    // ================================================================
    var BatchAddCollisionTableJspreadsheetHelper = {
        createNew: function (divid, options) {
            var helper = {};
            var opts = options || {};
            helper.divid = divid;
            helper.sheet = null;
            helper.dataInfoTitle = opts.dataInfoTitle || '';

            helper.colHeaders = [];
            helper.rawColumns = [];
            helper.columnsConfig = [];
            helper.colMeta = [];
            helper.fields = [];
            helper.fieldToIndex = {};

            helper.deviceTypeDropdownData = [];
            helper.instanceDropdownData = [];
            helper.displayInstanceDropdownData = [];
            helper.reportInstanceDropdownData = [];
            helper.alarmInstanceDropdownData = [];
            helper.applicationScenariosDropdownData = [];
            helper.resultNameDropdownData = [];
            helper.pumpingUnitList = [];

            helper.rows = [];
            helper._styleTimer = null;
            helper._clipboardText = '';
            helper._cascading = false;

            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];

            var EMPTY = '\u00A0';

            helper.normalize = function (v) {
                if (v === EMPTY) return '';
                return (v === null || v === undefined) ? '' : v;
            };
            helper.formatFieldValue = function (field, value) {
                var v = helper.normalize(value);
                if (String(field).toLowerCase() === 'commissioningdate' && v !== '') {
                    v = String(v).substring(0, 10);
                }
                return v;
            };
            helper.toSource = function (list) {
                var arr = [], hasEmpty = false;
                (list || []).forEach(function (v) {
                    if (v === null || v === undefined || v === '' || v === EMPTY) {
                        hasEmpty = true;
                        return;
                    }
                    v = String(v);
                    if (arr.indexOf(v) < 0) arr.push(v);
                });
                if (hasEmpty || arr.length === 0) arr.unshift(EMPTY);
                return arr;
            };

            helper.rebuildFieldMap = function () {
                helper.fields = [];
                helper.fieldToIndex = {};
                // 下拉列判定要建 source 数组，逐单元格调用开销很大，一次缓存
                helper.dropdownKeyMap = {};
                for (var i = 0; i < helper.rawColumns.length; i++) {
                    var field = helper.rawColumns[i].dataIndex || '';
                    helper.fields.push(field);
                    helper.fieldToIndex[field.toLowerCase()] = i;
                    helper.dropdownKeyMap[field.toLowerCase()] = helper.getDropdownSource(field.toLowerCase()) !== null;
                }
            };
            helper.to2DArray = function (data) {
                helper.rebuildFieldMap();
                var rows = (data || []).map(function (row) {
                    if (Array.isArray(row)) return row;
                    return helper.fields.map(function (f) {
                        var v = row ? row[f] : '';
                        if (v === null || v === undefined) v = '';
                        if (helper.isDropdownKey(String(f).toLowerCase()) && v === '') v = EMPTY;
                        return v;
                    });
                });
                if (rows.length === 0) {
                    rows = [helper.fields.map(function (f) {
                        return helper.isDropdownKey(String(f).toLowerCase()) ? EMPTY : '';
                    })];
                }
                return rows;
            };

            helper.getData = function () {
                if (!helper.sheet) return [];
                return helper.sheet.getData().map(function (row) {
                    return row.map(function (cell) {
                        return helper.normalize(cell);
                    });
                });
            };
            helper.getValue = function (row, prop) {
                var idx = helper.fieldToIndex[String(prop).toLowerCase()];
                if (idx === undefined || !helper.sheet) return '';
                return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
            };
            helper.setValue = function (row, prop, value) {
                var idx = helper.fieldToIndex[String(prop).toLowerCase()];
                if (idx === undefined || !helper.sheet) return;
                var v = value;
                if (helper.isDropdownKey(String(prop).toLowerCase()) && (v === '' || v === EMPTY)) v = EMPTY;
                helper.sheet.setValueFromCoords(idx, parseInt(row, 10), v, true);
            };

            // ---------- 校验：复用 CommUtils 规则 ----------
            helper._checkHost = null;
            helper.legacyCheck = function (fn, value, row, col) {
                if (!helper._checkHost) {
                    helper._checkHost = {
                        getCellAt: function (r, c) {
                            return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                        },
                        columns: helper.columnsConfig
                    };
                }
                var ok = true;
                fn(value, function (result) {
                    ok = result;
                }, row, col, helper._checkHost);
                return ok;
            };
            helper.isValidField = function (key, value, row, col) {
                var meta = helper.colMeta[helper.fieldToIndex[String(key).toLowerCase()]];
                var kind = meta ? meta.validator : null;
                if (!kind) return true;
                if (kind === 'org') return helper.legacyCheck(jspreadsheetDataCheck_Org, value, row, col);
                if (kind === 'num') return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, value, row, col);
                if (kind === 'ip') return helper.legacyCheck(jspreadsheetDataCheck_IpPort_Nullable, value, row, col);
                return true;
            };

            // ---------- 下拉数据源 ----------
            helper.getManufacturerOptions = function () {
                var list = [];
                for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                    var m = helper.pumpingUnitList[i].manufacturer;
                    if (m !== null && m !== undefined && String(m) !== '') list.push(String(m));
                }
                return list;
            };
            helper.getAllModelOptions = function () {
                var list = [];
                for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                    var modelList = helper.pumpingUnitList[i].modelList || [];
                    for (var j = 0; j < modelList.length; j++) {
                        var m = modelList[j].model;
                        if (m !== null && m !== undefined && String(m) !== '' && list.indexOf(String(m)) < 0) list.push(String(m));
                    }
                }
                return list;
            };
            helper.getAllStrokeOptions = function () {
                var list = [];
                for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                    var modelList = helper.pumpingUnitList[i].modelList || [];
                    for (var j = 0; j < modelList.length; j++) {
                        var strokeList = modelList[j].stroke || [];
                        for (var k = 0; k < strokeList.length; k++) {
                            var s = strokeList[k];
                            if (s !== null && s !== undefined && String(s) !== '' && list.indexOf(String(s)) < 0) list.push(String(s));
                        }
                    }
                }
                return list;
            };
            helper.getModelOptions = function (manufacturer) {
                var list = [];
                for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                    if (String(helper.pumpingUnitList[i].manufacturer) !== String(manufacturer)) continue;
                    var modelList = helper.pumpingUnitList[i].modelList || [];
                    for (var j = 0; j < modelList.length; j++) list.push(String(modelList[j].model));
                    break;
                }
                return list;
            };
            helper.getStrokeOptions = function (manufacturer, model) {
                var list = [];
                for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                    if (String(helper.pumpingUnitList[i].manufacturer) !== String(manufacturer)) continue;
                    var modelList = helper.pumpingUnitList[i].modelList || [];
                    for (var j = 0; j < modelList.length; j++) {
                        if (String(modelList[j].model) !== String(model)) continue;
                        var strokeList = modelList[j].stroke || [];
                        for (var k = 0; k < strokeList.length; k++) list.push(String(strokeList[k]));
                        break;
                    }
                    break;
                }
                return list;
            };

            helper.getDropdownSource = function (key) {
                if (key === 'liftingtypename') {
                    return isPcpHiddenCompat() ? ['抽油机井'] : ['抽油机井', '螺杆泵井'];
                }
                if (key === 'devicetypename') return helper.deviceTypeDropdownData;
                if (key === 'instancename') return helper.instanceDropdownData;
                if (key === 'displayinstancename') return helper.displayInstanceDropdownData;
                if (key === 'reportinstancename') return helper.reportInstanceDropdownData;
                if (key === 'alarminstancename') return helper.alarmInstanceDropdownData;
                if (key === 'applicationscenariosname') return helper.applicationScenariosDropdownData;
                if (key === 'manualinterventionresultname') return helper.resultNameDropdownData;
                if (key === 'statusname') return [_loginUserLanguageResource.enable, _loginUserLanguageResource.disable];
                if (key === 'tcptype') return ['TCP Server', 'TCP Client'];
                if (key === 'pumptype') return ['杆式泵', '管式泵'];
                if (key === 'barreltype') return [_loginUserLanguageResource.barrelType_H, _loginUserLanguageResource.barrelType_L];
                if (key === 'pumpgrade') return ['1', '2', '3', '4', '5'];
                if (key === 'rodgrade1' || key === 'rodgrade2' || key === 'rodgrade3' || key === 'rodgrade4') {
                    return ['A', 'B', 'C', 'D', 'K', 'KD', 'HL', 'HY'];
                }
                if (key === 'crankrotationdirection') return ['顺时针', '逆时针'];
                if (key === 'manufacturer') return helper.getManufacturerOptions();
                if (key === 'model') return helper.getAllModelOptions();
                if (key === 'stroke') return helper.getAllStrokeOptions();
                return null;
            };
            helper.isDropdownKey = function (key) {
                if (helper.dropdownKeyMap && helper.dropdownKeyMap[key] !== undefined) return helper.dropdownKeyMap[key];
                return helper.getDropdownSource(key) !== null;
            };

            helper.getDropdownFilter = function (key) {
                if (key === 'displayinstancename' || key === 'alarminstancename') {
                    return function (element, cell, x, y) {
                        var acqInstanceName = helper.getValue(y, 'instanceName');
                        var info = getInstanceUnitAndProtocol(acqInstanceName, 1, 0);
                        return helper.toSource(key === 'displayinstancename'
                            ? (info.displayInstanceList || []) : (info.alarmInstanceList || []));
                    };
                }
                if (key === 'model') {
                    return function (element, cell, x, y) {
                        return helper.toSource(helper.getModelOptions(helper.getValue(y, 'manufacturer')));
                    };
                }
                if (key === 'stroke') {
                    return function (element, cell, x, y) {
                        return helper.toSource(helper.getStrokeOptions(helper.getValue(y, 'manufacturer'), helper.getValue(y, 'model')));
                    };
                }
                if (key === 'pumpgrade') {
                    return function (element, cell, x, y) {
                        var barrelType = helper.getValue(y, 'barrelType');
                        if (barrelType === _loginUserLanguageResource.barrelType_L) return ['1', '2', '3'];
                        return ['1', '2', '3', '4', '5'];
                    };
                }
                return null;
            };
            helper.dropdownOptionsFor = function (key, row) {
                var filter = helper.getDropdownFilter(key);
                if (filter) {
                    try {
                        return filter(null, null, 0, row) || [];
                    } catch (e) {
                        return helper.toSource([]);
                    }
                }
                return helper.toSource(helper.getDropdownSource(key) || []);
            };

            helper.getValidatorKind = function (key) {
                if (key === 'orgname') return 'org';
                if (key === 'sortnum' || key === 'slave' || key === 'peakdelay') return 'num';
                if (key === 'ipport') return 'ip';
                if (helper.isDropdownKey(key)) return null;
                if (key === 'id' || key === 'commissioningdate' || key === 'datainfo') return null;
                if (key === 'wellname' || key === 'devicename' || key === 'signinid') return null;
                if (key === 'videourl1' || key === 'videokeyname1' || key === 'videourl2' || key === 'videokeyname2') return null;
                return 'num';
            };

            helper.columnWidth = function (key, title, rawWidth) {
                var w = parseInt(rawWidth, 10);
                if (w > 0) return w;
                if (key === 'id') return 0;
                if (key === 'datainfo') return 260;
                var px = 0, t = String(title || '');
                for (var k = 0; k < t.length; k++) {
                    px += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(t.charAt(k)) ? 14 : 8;
                }
                var min = Math.max(80, px + 28);
                if (key === 'commissioningdate') return Math.max(min, 120);
                if (key === 'orgname') return Math.max(min, 150);
                if (key === 'devicename') return Math.max(min, 120);
                if (helper.isDropdownKey(key)) return Math.max(min, 110);
                return min;
            };

            helper.ensureCalendarCss = function () {
                if (document.getElementById('batchAddCollisionCalendarMinCss')) return;
                var st = document.createElement('style');
                st.id = 'batchAddCollisionCalendarMinCss';
                st.type = 'text/css';
                st.appendChild(document.createTextNode('.jcalendar-weekday{display:none!important}'));
                (document.head || document.getElementsByTagName('head')[0]).appendChild(st);
            };
            helper.getCalendarLocale = function () {
                helper.ensureCalendarCss();
                return {
                    months: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
                    controls: 0,
                    resetButton: false
                };
            };

            helper.buildColumns = function () {
                var cols = [];
                helper.colMeta = [];
                for (var i = 0; i < helper.fields.length; i++) {
                    var field = helper.fields[i];
                    var key = String(field).toLowerCase();
                    var raw = helper.rawColumns[i] || {};
                    var c = {
                        title: helper.colHeaders[i] || field,
                        data: field,
                        width: helper.columnWidth(key, helper.colHeaders[i] || field, raw.width),
                        type: 'text'
                    };
                    var dropdownSource = helper.getDropdownSource(key);

                    if (key === 'id') {
                        c.type = 'hidden';
                        c.width = 0;
                        c.readOnly = true;
                    } else if (key === 'datainfo') {
                        // 冲突信息：只读红字，等价原 HT 的 editor:false + addBoldBg 渲染器
                        c.type = 'text';
                        c.readOnly = true;
                        c.render = function (td, value) {
                            var text = (value === null || value === undefined) ? '' : String(value);
                            td.textContent = text;
                            td.style.color = '#ff0000';
                            td.style.whiteSpace = 'nowrap';
                            td.style.overflow = 'hidden';
                            td.style.textOverflow = 'ellipsis';
                        };
                    } else if (key === 'commissioningdate') {
                        c.type = 'calendar';
                        c.options = $.extend({
                            format: 'YYYY-MM-DD',
                            readonly: 0,
                            today: 0,
                            time: 0
                        }, helper.getCalendarLocale());
                    } else if (dropdownSource !== null) {
                        c.type = 'dropdown';
                        c.autocomplete = true;
                        var src = helper.toSource(dropdownSource);
                        var colIndex = i;
                        (helper.rows || []).forEach(function (row) {
                            var v = helper.normalize(row[colIndex]);
                            if (v !== '' && src.indexOf(String(v)) < 0) src.push(String(v));
                        });
                        c.source = src;
                        var filter = helper.getDropdownFilter(key);
                        if (filter) c.filter = filter;
                    }
                    cols.push(c);
                    helper.colMeta.push({
                        key: key,
                        type: c.type,
                        dropdown: dropdownSource !== null,
                        dataInfo: key === 'datainfo',
                        validator: helper.getValidatorKind(key)
                    });
                }
                return cols;
            };

            // ---------- 样式：非法高亮 / 红字冲突信息 ----------
            // 单格刷新：列数多，编辑时只处理被改的格子
            helper.decorateCell = function (c, r) {
                if (!helper.sheet) return;
                var meta = helper.colMeta[c];
                if (!meta || meta.type === 'hidden') return;
                var el = helper.sheet.getCell(c, r);
                if (!el) return;
                el.style.whiteSpace = 'nowrap';
                el.style.overflow = 'hidden';
                el.style.textOverflow = 'ellipsis';
                if (meta.dataInfo) {
                    el.style.setProperty('color', '#ff0000', 'important');
                    el.style.backgroundColor = '';
                    return;
                }
                el.style.setProperty('color', '#000000', 'important');
                var children = el.getElementsByTagName('*');
                for (var i = 0; i < children.length; i++) {
                    children[i].style.setProperty('color', '#000000', 'important');
                }
                if (meta.dropdown) el.classList.add('jss_dropdown');
                else el.classList.remove('jss_dropdown');
                var bg = '';
                var value = helper.normalize(helper.sheet.getValueFromCoords(c, r));
                if (meta.validator && !helper.isValidField(meta.key, value, r, c)) {
                    bg = '#f09614';
                }
                el.style.backgroundColor = bg;
            };

            // 整表刷新：加载/插入删除行/撤销恢复后调用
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

            // ---------- 复制 / 粘贴 ----------
            helper.ensureClipboardSelection = function (sheet, x, y) {
                if (!sheet) return false;
                var col = parseInt(x, 10);
                var row = parseInt(y, 10);
                if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return false;
                var sel = sheet.selectedCell;
                if (!sel || col < parseInt(sel[0], 10) || col > parseInt(sel[2], 10)
                        || row < parseInt(sel[1], 10) || row > parseInt(sel[3], 10)) {
                    sheet.updateSelectionFromCoords(col, row, col, row);
                }
                try { jspreadsheet.current = sheet; } catch (e) {}
                return true;
            };
            helper.getSelectionText = function (sheet) {
                var sel = sheet.selectedCell;
                if (!sel) return '';
                var x1 = Math.min(parseInt(sel[0], 10), parseInt(sel[2], 10));
                var x2 = Math.max(parseInt(sel[0], 10), parseInt(sel[2], 10));
                var y1 = Math.min(parseInt(sel[1], 10), parseInt(sel[3], 10));
                var y2 = Math.max(parseInt(sel[1], 10), parseInt(sel[3], 10));
                var lines = [];
                for (var r = y1; r <= y2; r++) {
                    var cols = [];
                    for (var c = x1; c <= x2; c++) {
                        var v = sheet.getValueFromCoords(c, r);
                        v = (v === null || v === undefined) ? '' : String(v);
                        if (/[\t\r\n"]/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
                        cols.push(v);
                    }
                    lines.push(cols.join('\t'));
                }
                return lines.join('\r\n');
            };
            helper.execCopy = function (text) {
                var ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', 'readonly');
                ta.style.position = 'fixed';
                ta.style.left = '-9999px';
                ta.style.top = '0';
                document.body.appendChild(ta);
                try {
                    ta.select();
                    document.execCommand('copy');
                } catch (e) {}
                document.body.removeChild(ta);
            };
            helper.writeClipboard = function (text) {
                helper._clipboardText = text;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    try {
                        navigator.clipboard.writeText(text).then(function () {}, function () {
                            helper.execCopy(text);
                        });
                        return;
                    } catch (e) {}
                }
                helper.execCopy(text);
            };
            helper.copyFromCell = function (sheet, x, y) {
                if (!helper.ensureClipboardSelection(sheet, x, y)) return;
                try {
                    helper.writeClipboard(helper.getSelectionText(sheet));
                } catch (e) {}
            };
            helper.pasteToCell = function (sheet, x, y) {
                if (!helper.ensureClipboardSelection(sheet, x, y)) return;
                var col = parseInt(x, 10);
                var row = parseInt(y, 10);
                var apply = function (text) {
                    if (!text) text = helper._clipboardText;
                    if (text) {
                        // 粘贴沿用旧库行为：整块写入不按下拉列表逐个拦截，否则从 Excel
                        // 粘一行数据会有一半单元格被静默丢弃
                        helper._pasting = true;
                        try {
                            sheet.paste(col, row, text);
                        } finally {
                            helper._pasting = false;
                        }
                        helper.applyStyles();
                    }
                };
                if (navigator.clipboard && navigator.clipboard.readText) {
                    navigator.clipboard.readText().then(apply, function () {
                        apply(helper._clipboardText);
                    });
                } else if (window.clipboardData && window.clipboardData.getData) {
                    apply(window.clipboardData.getData('text') || helper._clipboardText);
                } else {
                    apply(helper._clipboardText);
                }
            };

            // Ctrl+C/Ctrl+V 固定到最后操作的那张表（与批量添加表共用 owner 注册表）
            helper.bindClipboardKeys = function (element, sheet) {
                if (!element || !sheet) return;
                var owner = window.__jspClipboardOwner;
                if (!owner) owner = window.__jspClipboardOwner = { element: null, sheet: null, helper: null };
                var markActive = function () {
                    owner.element = element;
                    owner.sheet = sheet;
                    owner.helper = helper;
                };
                if (!element.__jspBatchAddCollisionClipboardKeys) {
                    element.__jspBatchAddCollisionClipboardKeys = true;
                    element.addEventListener('mousedown', markActive, true);
                    element.addEventListener('focusin', markActive, true);
                }
                markActive();

                if (document.__jspClipboardKeys) return;
                document.__jspClipboardKeys = true;
                document.addEventListener('mousedown', function (ev) {
                    var o = window.__jspClipboardOwner;
                    if (!o || !o.element || o.element.contains(ev.target)) return;
                    var $t = $(ev.target);
                    if ($t.closest('.jss_spreadsheet').length > 0
                            || $t.closest('input,textarea,select,[contenteditable]').length > 0) {
                        o.element = null;
                    }
                }, true);
                document.addEventListener('keydown', function (ev) {
                    var o = window.__jspClipboardOwner;
                    if (!o || !o.sheet || !o.helper || !o.element) return;
                    if (!document.body.contains(o.element)) return;
                    try { jspreadsheet.current = o.sheet; } catch (e) {}
                    if (o.sheet.edition && o.sheet.edition[0]) return;
                    if (!ev || (!ev.ctrlKey && !ev.metaKey) || ev.altKey || ev.shiftKey) return;
                    var key = String(ev.key || '').toLowerCase();
                    if (key !== 'c' && key !== 'v' && key !== 'x') return;
                    if (window.getSelection && String(window.getSelection())) return;
                    var sel = o.sheet.selectedCell;
                    if (!sel) return;
                    var col = parseInt(sel[0], 10), row = parseInt(sel[1], 10);
                    if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return;
                    try { jspreadsheet.current = o.sheet; } catch (e) {}
                    if (key === 'x') return;
                    ev.preventDefault();
                    ev.stopPropagation();
                    if (key === 'c') o.helper.copyFromCell(o.sheet, col, row);
                    else o.helper.pasteToCell(o.sheet, col, row);
                }, true);
            };

            // 右键菜单：复制 / 粘贴 / 删除行（冲突表不支持插入行）
            helper.contextMenuHandler = function (worksheet, x, y, e, items, section) {
                if (section !== 'cell' || !worksheet) return items;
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
                if (copyItem) {
                    custom.push({
                        title: _loginUserLanguageResource.contextMenu_copy || copyItem.title || '复制',
                        shortcut: copyItem.shortcut,
                        onclick: function () { helper.copyFromCell(helper.sheet, x, y); }
                    });
                }
                var pasteItem = findNative('paste');
                if (pasteItem) {
                    custom.push({
                        title: _loginUserLanguageResource.contextMenu_paste || pasteItem.title || '粘贴',
                        shortcut: pasteItem.shortcut,
                        onclick: function () { helper.pasteToCell(helper.sheet, x, y); }
                    });
                }
                var rowIndex = parseInt(y, 10);
                if (!isNaN(rowIndex) && rowIndex >= 0) {
                    custom.push({
                        title: _loginUserLanguageResource.contextMenu_removeRow || '删除行',
                        onclick: function () {
                            var from = rowIndex, to = rowIndex;
                            var sel = worksheet.selectedCell;
                            if (sel && sel.length >= 4) {
                                var sy1 = parseInt(sel[1], 10), sy2 = parseInt(sel[3], 10);
                                if (!isNaN(sy1) && !isNaN(sy2)) {
                                    from = Math.min(sy1, sy2);
                                    to = Math.max(sy1, sy2);
                                }
                            }
                            for (var r = to; r >= from; r--) {
                                try { worksheet.deleteRow(r, 1); }
                                catch (err) { try { worksheet.deleteRow(r); } catch (e2) {} }
                            }
                            helper.applyStyles();
                        }
                    });
                }
                return custom;
            };

            // 单元格内容超长时给 tooltip
            helper.bindTooltip = function (element) {
                $(element).off('.jspBatchAddCollisionTip');
                $(element).on('mouseover.jspBatchAddCollisionTip', 'td[data-y]', function (e) {
                    var x = parseInt($(this).attr('data-x'), 10);
                    var y = parseInt($(this).attr('data-y'), 10);
                    if (isNaN(x) || isNaN(y) || !helper.sheet) return;
                    var rawValue = helper.normalize(helper.sheet.getValueFromCoords(x, y));
                    if (isNotVal(rawValue)) this.title = String(rawValue);
                    else this.removeAttribute('title');
                });
            };

            // 冻结行号列 + 设备名称列
            helper.applyFrozenColumns = function (instance) {
                applyBatchCollisionFrozenColumns(instance, helper.divid, helper.fieldToIndex['devicename']);
            };

            helper.createTable = function (data) {
                $('#' + helper.divid).empty();
                var element = document.getElementById(helper.divid);
                if (!element) return;

                helper.rebuildFieldMap();
                helper.rows = helper.to2DArray(data);
                var columns = helper.buildColumns();
                helper.columnsConfig = columns;
                var self = helper;

                var worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    contextMenu: helper.contextMenuHandler,
                    onload: function () {
                        // onload 可能同步触发，此时 worksheets 还没赋值，用兜底判断
                        if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                            helper.sheet = worksheets[0];
                        }
                        // 此时表体已渲染，行号列宽可量准，按实测宽度重算一次冻结偏移
                        helper.applyFrozenColumns(helper.sheet);
                        helper.applyStyles();
                    },
                    onundo: function () { self.applyStyles(); },
                    onredo: function () { self.applyStyles(); },
                    oninsertrow: function () { self.applyStyles(); },
                    ondeleterow: function () { self.applyStyles(); },
                    onbeforechange: function (instance, cell, x, y, value) {
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        var oldValue = instance.getValueFromCoords(colIdx, rowIdx);
                        var meta = self.colMeta[colIdx];
                        if (!meta || meta.key === 'id' || meta.key === 'datainfo') return oldValue;
                        if (self._pasting) return value;   // 粘贴整块写入，不逐格拦下拉
                        var v = self.normalize(value);
                        if (meta.dropdown && v !== '' && v !== self.normalize(oldValue)) {
                            var opts = self.dropdownOptionsFor(meta.key, rowIdx);
                            if (opts.indexOf(String(v)) < 0) return oldValue;
                        }
                        return value;
                    },
                    onchange: function (instance, cell, x, y, value, oldValue) {
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        var meta = self.colMeta[colIdx];
                        if (!meta || self._cascading) return;
                        var nv = self.normalize(value);
                        var ov = self.normalize(oldValue);
                        if (nv === ov) return;
                        var dirty = [colIdx];
                        self._cascading = true;
                        try {
                            if (meta.key === 'manufacturer') {
                                self.setValue(rowIdx, 'model', '');
                                self.setValue(rowIdx, 'stroke', '');
                                dirty.push(self.fieldToIndex['model']);
                                dirty.push(self.fieldToIndex['stroke']);
                            } else if (meta.key === 'model') {
                                self.setValue(rowIdx, 'stroke', '');
                                dirty.push(self.fieldToIndex['stroke']);
                            }
                        } finally {
                            self._cascading = false;
                        }
                        for (var k = 0; k < dirty.length; k++) {
                            if (dirty[k] !== undefined) self.decorateCell(dirty[k], rowIdx);
                        }
                    },
                    worksheets: [{
                        data: helper.rows,
                        columns: columns,
                        defaultRowHeight: 23,
                        freezeColumns: 0,
                        allowInsertRow: false,
                        allowInsertColumn: false,
                        allowDeleteRow: true,
                        allowDeleteColumn: false,
                        columnResize: true,
                        rowResize: true,
                        columnDrag: false,
                        rowDrag: false
                    }]
                });
                helper.sheet = worksheets[0];
                helper.applyFrozenColumns(helper.sheet);
                helper.bindClipboardKeys(element, helper.sheet);
                helper.bindTooltip(element);
                helper.applyStyles();
            };

            helper.loadData = function (data) {
                if (!helper.sheet) {
                    helper.createTable(data);
                    return;
                }
                helper.rows = helper.to2DArray(data);
                helper.sheet.setData(helper.rows);
                try { helper.sheet.showRow(0); } catch (e) {}
                helper.applyStyles();
            };

            // 后端结构：columns 与批量添加同字典，末尾补一列 dataInfo
            helper.applyTableInfo = function (result, dataList) {
                helper.colHeaders = [];
                helper.rawColumns = [];
                var columns = (result && result.columns) ? result.columns : [];
                for (var i = 0; i < columns.length; i++) {
                    helper.colHeaders.push(columns[i].header);
                    helper.rawColumns.push({
                        dataIndex: columns[i].dataIndex,
                        width: columns[i].width
                    });
                }
                helper.colHeaders.push(helper.dataInfoTitle);
                helper.rawColumns.push({ dataIndex: 'dataInfo', width: 260 });

                helper.deviceTypeDropdownData = result.deviceTypeDropdownData || [];
                helper.instanceDropdownData = result.instanceDropdownData || [];
                helper.displayInstanceDropdownData = result.displayInstanceDropdownData || [];
                helper.reportInstanceDropdownData = result.reportInstanceDropdownData || [];
                helper.alarmInstanceDropdownData = result.alarmInstanceDropdownData || [];
                helper.applicationScenariosDropdownData = result.applicationScenariosDropdownData || [];
                helper.resultNameDropdownData = result.resultNameDropdownData || [];
                helper.pumpingUnitList = batchAddCollisionPumpingUnitListCache || [];

                // 列结构变化（换设备类型再保存）时必须重建列，否则 dataInfo 之类的列会错位
                var signature = helper.rawColumns.map(function (c) {
                    return c.dataIndex;
                }).join(',');
                if (helper.sheet != null && helper._signature !== signature) {
                    helper.destroy();
                }
                helper._signature = signature;

                if (helper.sheet == null) {
                    helper.createTable(dataList || []);
                } else {
                    helper.loadData(dataList || []);
                }
            };

            helper.destroy = function () {
                if (helper._styleTimer) clearTimeout(helper._styleTimer);
                var element = document.getElementById(helper.divid);
                if (element) $(element).off('.jspBatchAddCollisionTip');
                if (helper.sheet) {
                    try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                    helper.sheet = null;
                }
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
