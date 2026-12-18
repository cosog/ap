/**
 * 批量添加主设备冲突数据窗口（Jspreadsheet CE v5）
 */
var batchAddDeviceCollisionDataJspreadsheetHelper = null;
var batchAddDeviceOverlayDataJspreadsheetHelper = null;
var batchAddCollisionSaving = false;

// 抽油机厂家/型号/冲程树：优先复用批量添加窗口已取到的缓存
var batchAddCollisionPumpingUnitListCache = null;

function getBatchAddCollisionPumpingUnitList() {
    if (batchAddCollisionPumpingUnitListCache !== null) return batchAddCollisionPumpingUnitListCache;
    var shared = window.batchAddPumpingUnitListCache;
    if (shared && shared.length > 0) return shared;
    return null;
}

// 两套隐藏域都认：本窗口自己的 + Excel 导入冲突路径用的
function getBatchAddCollisionDeviceType() {
    var excelCmp = Ext.getCmp('excelImportCollisionDeviceType_Id');
    if (excelCmp != undefined && isNotVal(excelCmp.getValue())) return excelCmp.getValue();
    var ownCmp = Ext.getCmp('batchAddCollisionDeviceType_Id');
    return ownCmp != undefined ? ownCmp.getValue() : '';
}

function getBatchAddCollisionOrgId() {
    var excelCmp = Ext.getCmp('excelImportCollisionDeviceOrg_Id');
    if (excelCmp != undefined && isNotVal(excelCmp.getValue())) return excelCmp.getValue();
    var ownCmp = Ext.getCmp('batchAddCollisionDeviceOrg_Id');
    return ownCmp != undefined ? ownCmp.getValue() : '';
}

Ext.define("AP.view.well.BatchAddDeviceCollisionDataWindow", {
    extend: 'Ext.window.Window',
    id: 'BatchAddDeviceCollisionDataWindow_Id',
    alias: 'widget.batchAddDeviceCollisionDataWindow',
    layout: 'fit',
    title: loginUserLanguageResource.dataCollision,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader: true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
    closable: 'sides',
    closeAction: 'destroy',
    maximizable: true,
    minimizable: true,
    width: 1400,
    minWidth: 1400,
    height: 600,
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
            tbar: [{
                xtype: 'label',
                id: 'batchAddDeviceCollisionInfoLabel_Id',
                margin: '0 0 0 0',
                html: ''
            }, {
                xtype: "hidden",
                fieldLabel: loginUserLanguageResource.deviceType,
                id: 'batchAddCollisionDeviceType_Id',
                value: ''
            }, {
                xtype: "hidden",
                fieldLabel: '所属组织',
                id: 'batchAddCollisionDeviceOrg_Id',
                value: ''
            }, {
                xtype: "hidden",
                id: 'excelImportCollisionDeviceType_Id',
                value: ''
            }, {
                xtype: "hidden",
                id: 'excelImportCollisionDeviceOrg_Id',
                value: ''
            }, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function () {
                    saveBatchAddCollisionData();
                }
            }],
            layout: 'border',
            items: [{
                region: 'north',
                height: '50%',
                id: 'BatchAddDeviceCollisionDataPanel_Id',
                title: loginUserLanguageResource.dataCollision,
                html: '<div id="BatchAddDeviceCollisionDataTableDiv_Id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function () {
                        if (batchAddDeviceCollisionDataJspreadsheetHelper != null) {
                            batchAddDeviceCollisionDataJspreadsheetHelper.applyStyles();
                        }
                    }
                }
            }, {
                region: 'south',
                height: '50%',
                id: 'BatchAddDeviceOverlayDataPanel_Id',
                title: '已有记录(<font color=red>继续保存，表中数据将覆盖已有记录</font>)',
                html: '<div id="BatchAddDeviceOverlayDataTableDiv_Id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function () {
                        if (batchAddDeviceOverlayDataJspreadsheetHelper != null) {
                            batchAddDeviceOverlayDataJspreadsheetHelper.applyStyles();
                        }
                    }
                }
            }],
            listeners: {
                beforeclose: function () {
                    if (batchAddDeviceCollisionDataJspreadsheetHelper != null) {
                        batchAddDeviceCollisionDataJspreadsheetHelper.destroy();
                        batchAddDeviceCollisionDataJspreadsheetHelper = null;
                    }
                    if (batchAddDeviceOverlayDataJspreadsheetHelper != null) {
                        batchAddDeviceOverlayDataJspreadsheetHelper.destroy();
                        batchAddDeviceOverlayDataJspreadsheetHelper = null;
                    }
                },
                minimize: function (win) {
                    win.collapse();
                }
            }
        });
        me.callParent(arguments);
    }
});

// 建表前确保有抽油机基础数据；取不到就退化成“只用行内已有值”，不影响其它列
function ensureBatchAddCollisionPumpingUnitList(deviceType, callback) {
    var cached = getBatchAddCollisionPumpingUnitList();
    if (cached !== null || parseInt(deviceType) >= 200) {
        callback();
        return;
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getDevicePumpingInfo',
        success: function (response) {
            var pumpingUnitList = [];
            try {
                var pumpingResult = Ext.JSON.decode(response.responseText);
                pumpingUnitList = pumpingResult.pumpingUnitList || [];
            } catch (e) {
                pumpingUnitList = [];
            }
            batchAddCollisionPumpingUnitListCache = pumpingUnitList;
            window.batchAddPumpingUnitListCache = pumpingUnitList;
        },
        failure: function () {
            batchAddCollisionPumpingUnitListCache = [];
            window.batchAddPumpingUnitListCache = [];
        },
        callback: function () {
            callback();
        },
        params: {
            deviceId: 0,
            deviceType: deviceType,
            auxiliaryDeviceType: getDeviceTypeFromTabId_first("DeviceManagerTabPanel")
        }
    });
}

function CreateAndLoadBatchAddDeviceCollisionDataTable(result) {
    var deviceType = getBatchAddCollisionDeviceType();
    ensureBatchAddCollisionPumpingUnitList(deviceType, function () {
        if (batchAddDeviceCollisionDataJspreadsheetHelper == null) {
            batchAddDeviceCollisionDataJspreadsheetHelper = BatchAddCollisionTableJspreadsheetHelper.createNew(
                "BatchAddDeviceCollisionDataTableDiv_Id",
                { dataInfoTitle: loginUserLanguageResource.collisionInfo }
            );
        }
        batchAddDeviceCollisionDataJspreadsheetHelper.applyTableInfo(result, result.collisionList);
    });
}

function CreateAndLoadBatchAddDeviceOverlayDataTable(result) {
    var deviceType = getBatchAddCollisionDeviceType();
    ensureBatchAddCollisionPumpingUnitList(deviceType, function () {
        if (batchAddDeviceOverlayDataJspreadsheetHelper == null) {
            batchAddDeviceOverlayDataJspreadsheetHelper = BatchAddCollisionTableJspreadsheetHelper.createNew(
                "BatchAddDeviceOverlayDataTableDiv_Id",
                { dataInfoTitle: loginUserLanguageResource.collisionInfo }
            );
        }
        batchAddDeviceOverlayDataJspreadsheetHelper.applyTableInfo(result, result.overlayList);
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

function saveBatchAddCollisionData() {
    // 请求未返回时忽略再次点击，避免同一批数据重复提交
    if (batchAddCollisionSaving) return;

    var orgId = getBatchAddCollisionOrgId();
    var deviceType = getBatchAddCollisionDeviceType();
    var isCheckout = 0;
    var saveDate = { updatelist: [] };
    collectBatchAddCollisionSaveData(saveDate, batchAddDeviceCollisionDataJspreadsheetHelper);
    collectBatchAddCollisionSaveData(saveDate, batchAddDeviceOverlayDataJspreadsheetHelper);

    if (saveDate.updatelist.length === 0) {
        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
        return;
    }

    batchAddCollisionSaving = true;
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/batchAddDevice',
        success: function (response) {
            batchAddCollisionSaving = false;

            var rdata = null;
            try {
                rdata = Ext.JSON.decode(response.responseText);
            } catch (e) {
                rdata = null;
            }
            CreateAndLoadDeviceInfoTable();

            if (!rdata || !rdata.success) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                return;
            }

            if (rdata.collisionCount == 0 && rdata.overlayCount == 0) {
                var win = Ext.getCmp("BatchAddDeviceCollisionDataWindow_Id");
                if (win != undefined) win.close();
                if (rdata.overCount > 0) {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + rdata.overCount + "</font>口井超限，保存失败");
                } else {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                }
                return;
            }

            // 仍有冲突/覆盖：按新结果重建两张表，并按数量决定面板显隐
            var typeCmp = Ext.getCmp('batchAddCollisionDeviceType_Id');
            if (typeCmp != undefined) typeCmp.setValue(deviceType);
            var orgCmp = Ext.getCmp('batchAddCollisionDeviceOrg_Id');
            if (orgCmp != undefined) orgCmp.setValue(orgId);

            var collisionPanel = Ext.getCmp("BatchAddDeviceCollisionDataPanel_Id");
            var overlayPanel = Ext.getCmp("BatchAddDeviceOverlayDataPanel_Id");
            if (rdata.collisionCount > 0) {
                if (collisionPanel != undefined) {
                    collisionPanel.show();
                    collisionPanel.setHeight(rdata.overlayCount > 0 ? '50%' : '100%');
                }
                CreateAndLoadBatchAddDeviceCollisionDataTable(rdata);
            } else if (collisionPanel != undefined) {
                if (batchAddDeviceCollisionDataJspreadsheetHelper != null) {
                    batchAddDeviceCollisionDataJspreadsheetHelper.destroy();
                    batchAddDeviceCollisionDataJspreadsheetHelper = null;
                }
                collisionPanel.hide();
            }
            if (rdata.overlayCount > 0) {
                if (overlayPanel != undefined) {
                    overlayPanel.show();
                    overlayPanel.setHeight(rdata.collisionCount > 0 ? '50%' : '100%');
                }
                CreateAndLoadBatchAddDeviceOverlayDataTable(rdata);
            } else if (overlayPanel != undefined) {
                if (batchAddDeviceOverlayDataJspreadsheetHelper != null) {
                    batchAddDeviceOverlayDataJspreadsheetHelper.destroy();
                    batchAddDeviceOverlayDataJspreadsheetHelper = null;
                }
                overlayPanel.hide();
            }

            var info = "";
            if (rdata.collisionCount > 0) {
                info += "冲突井数：<font color=red>" + rdata.collisionCount + "</font> ";
            }
            if (rdata.overlayCount > 0) {
                info += "覆盖井数：<font color=red>" + rdata.overlayCount + "</font> ";
            }
            if (rdata.overCount > 0) {
                info += "超限井数：<font color=red>" + rdata.overCount + "</font>";
            }
            Ext.MessageBox.alert(loginUserLanguageResource.tip, info);
        },
        failure: function () {
            batchAddCollisionSaving = false;
            // 原实现这里清的是另一个文件里的 handsontable helper，必然再抛一次错
            if (batchAddDeviceCollisionDataJspreadsheetHelper != null) {
                batchAddDeviceCollisionDataJspreadsheetHelper.clearContainer();
            }
            if (batchAddDeviceOverlayDataJspreadsheetHelper != null) {
                batchAddDeviceOverlayDataJspreadsheetHelper.clearContainer();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
        },
        params: {
            data: JSON.stringify(saveDate),
            orgId: orgId,
            deviceType: deviceType,
            isCheckout: isCheckout
        }
    });
}

/**
 * 冲突表 / 覆盖表共用的 Jspreadsheet Helper。
 * 与 BatchAddDeviceJspreadsheetHelper 的建列、校验、样式口径一致（本文件自成一体，
 * 不依赖批量添加窗口的 JS 是否已加载），额外多一列只读红字的“冲突信息”。
 */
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
                    var v = row[f];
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
                return (typeof pcpHidden !== 'undefined' && pcpHidden) ? ['抽油机井'] : ['抽油机井', '螺杆泵井'];
            }
            if (key === 'devicetypename') return helper.deviceTypeDropdownData;
            if (key === 'instancename') return helper.instanceDropdownData;
            if (key === 'displayinstancename') return helper.displayInstanceDropdownData;
            if (key === 'reportinstancename') return helper.reportInstanceDropdownData;
            if (key === 'alarminstancename') return helper.alarmInstanceDropdownData;
            if (key === 'applicationscenariosname') return helper.applicationScenariosDropdownData;
            if (key === 'manualinterventionresultname') return helper.resultNameDropdownData;
            if (key === 'statusname') return [loginUserLanguageResource.enable, loginUserLanguageResource.disable];
            if (key === 'tcptype') return ['TCP Server', 'TCP Client'];
            if (key === 'pumptype') return ['杆式泵', '管式泵'];
            if (key === 'barreltype') return [loginUserLanguageResource.barrelType_H, loginUserLanguageResource.barrelType_L];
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
                    if (barrelType === loginUserLanguageResource.barrelType_L) return ['1', '2', '3'];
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

        // Ctrl+C/Ctrl+V 固定到最后操作的那张表（与主设备表共用 owner 注册表）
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
                    title: loginUserLanguageResource.contextMenu_copy || copyItem.title || '复制',
                    shortcut: copyItem.shortcut,
                    onclick: function () { helper.copyFromCell(helper.sheet, x, y); }
                });
            }
            var pasteItem = findNative('paste');
            if (pasteItem) {
                custom.push({
                    title: loginUserLanguageResource.contextMenu_paste || pasteItem.title || '粘贴',
                    shortcut: pasteItem.shortcut,
                    onclick: function () { helper.pasteToCell(helper.sheet, x, y); }
                });
            }
            var rowIndex = parseInt(y, 10);
            if (!isNaN(rowIndex) && rowIndex >= 0) {
                custom.push({
                    title: loginUserLanguageResource.contextMenu_removeRow || '删除行',
                    onclick: function () {
                        var selectedRows = worksheet.getSelectedRows ? worksheet.getSelectedRows() : [];
                        var rows = (selectedRows && selectedRows.length > 0) ? selectedRows : [rowIndex];
                        for (var i = rows.length - 1; i >= 0; i--) {
                            worksheet.deleteRow(rows[i], 1);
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
                if (!isNotVal(rawValue) || String(rawValue).length <= 20) return;
                var showValue = String(rawValue), arr = [], idx = 0;
                while (idx < showValue.length) arr.push(showValue.slice(idx, idx += 90));
                var td = this;
                if (!isNotVal(td.tip)) {
                    td.tip = Ext.create('Ext.tip.ToolTip', {
                        target: e.target,
                        maxWidth: 900,
                        html: arr.join('<br>')
                    });
                } else {
                    td.tip.setHtml(arr.join('<br>'));
                }
            });
        };

        // 冻结行号列 + 设备名称列（CSS sticky 实现统一在 CommUtils.js：applyJspFrozenColumns）
        helper.applyFrozenColumns = function (instance) {
            applyJspFrozenColumns(instance, helper.divid, helper.fieldToIndex['devicename']);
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
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: helper.contextMenuHandler,
                columnHeaderHeight: [30],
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
                    columnSorting: true,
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
            var columns = result.columns || [];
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
            helper.pumpingUnitList = getBatchAddCollisionPumpingUnitList() || [];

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
