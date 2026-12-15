/**
 * 批量添加主设备窗口（Jspreadsheet CE v5）
 */
var batchAddDeviceJspreadsheetHelper = null;

// 抽油机厂家/型号/冲程树：只取一次，批量添加窗口与冲突窗口共用
var batchAddPumpingUnitListCache = null;
// 防止 show 与 resize 先后触发时重复建表
var batchAddDeviceLoading = false;

Ext.define("AP.view.well.BatchAddDeviceWindow", {
    extend: 'Ext.window.Window',
    id: 'BatchAddDeviceWindow_Id',
    alias: 'widget.batchAddDeviceWindow',
    layout: 'fit',
    title: loginUserLanguageResource.batchAdd,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader: true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
    closable: 'sides',
    closeAction: 'destroy',
    maximizable: true,
    minimizable: true,
    width: 1300,
    minWidth: 1200,
    height: 600,
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
            tbar: [{
                xtype: 'label',
                id: 'batchAddDeviceWinOrgLabel_Id',
                margin: '0 0 0 0',
                html: ''
            }, {
                xtype: "hidden",
                fieldLabel: loginUserLanguageResource.deviceType,
                id: 'batchAddDeviceType_Id',
                value: ''
            }, {
                xtype: "hidden",
                fieldLabel: loginUserLanguageResource.deviceType,
                id: 'batchAddDeviceOrg_Id',
                value: ''
            }, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function () {
                    if (batchAddDeviceJspreadsheetHelper != null) {
                        batchAddDeviceJspreadsheetHelper.saveData();
                    }
                }
            }],
            layout: 'border',
            items: [{
                region: 'center',
            	layout: 'fit',
            	autoScroll: true,
            	scrollable: true,
                html: '<div id="BatchAddDeviceTableDiv_Id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (thisPanel, width) {
                        // 表格按字典列宽渲染，列数可达上百列，超出容器走横向滚动，
                        // 不按比例压缩（压缩后每列都窄到看不清内容）。
                        // 面板尺寸变化只需保证表已建立。
                        if (batchAddDeviceJspreadsheetHelper == null) {
                            CreateAndLoadBatchAddDeviceTable(true);
                        } else {
                            batchAddDeviceJspreadsheetHelper.applyStyles();
                        }
                    }
                }
            }],
            listeners: {
                // 打开窗口时 orgId / deviceType 由调用方在 create 之后、show 之前写入，
                // 所以建表放在 show，不能用 afterrender。
                show: function () {
                    if (batchAddDeviceJspreadsheetHelper == null) {
                        CreateAndLoadBatchAddDeviceTable(true);
                    }
                },
                beforeclose: function () {
                    if (batchAddDeviceJspreadsheetHelper != null) {
                        batchAddDeviceJspreadsheetHelper.destroy();
                        batchAddDeviceJspreadsheetHelper = null;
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

function CreateAndLoadBatchAddDeviceTable(isNew) {
    if (isNew && batchAddDeviceJspreadsheetHelper != null) {
        batchAddDeviceJspreadsheetHelper.destroy();
        batchAddDeviceJspreadsheetHelper = null;
    }
    // 容器是面板 html 里的普通 div，不是 Ext 组件，只能用 getElementById 判断
    if (document.getElementById("BatchAddDeviceTableDiv_Id") == null) return;
    if (batchAddDeviceLoading) return;
    batchAddDeviceLoading = true;

    var orgId = Ext.getCmp('batchAddDeviceOrg_Id').getValue();
    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
    var deviceType = Ext.getCmp('batchAddDeviceType_Id').getValue();
    var dictDeviceType = getDeviceTypeFromTabId("DeviceManagerTabPanel");
    if (dictDeviceType.includes(",")) {
        dictDeviceType = getDeviceTypeFromTabId_first("DeviceManagerTabPanel");
    }

    var loadTable = function () {
        Ext.Ajax.request({
            method: 'POST',
            url: context + '/wellInformationManagerController/getBatchAddDeviceTableInfo',
            success: function (response) {
                batchAddDeviceLoading = false;
                var result = Ext.JSON.decode(response.responseText);
                if (batchAddDeviceJspreadsheetHelper == null) {
                    batchAddDeviceJspreadsheetHelper = BatchAddDeviceJspreadsheetHelper.createNew("BatchAddDeviceTableDiv_Id");
                }
                batchAddDeviceJspreadsheetHelper.applyTableInfo(result);
            },
            failure: function () {
                batchAddDeviceLoading = false;
                Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
            },
            params: {
                deviceType: deviceType,
                dictDeviceType: dictDeviceType,
                recordCount: 50,
                orgId: orgId,
                orgIds: leftOrg_Id,
                page: 1,
                limit: 10000
            }
        });
    };

    // 抽油机（deviceType < 200）才有厂家/型号/冲程列，先取基础数据再建表，
    // 保证下拉点开就有选项（顺序执行，避免建表后 source 为空又得二次刷新）。
    if (parseInt(deviceType) < 200 && batchAddPumpingUnitListCache === null) {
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
                batchAddPumpingUnitListCache = pumpingUnitList;
            },
            failure: function () {
                // 取不到就退化成“只用行内已有值”，不影响录入其它列
                batchAddPumpingUnitListCache = [];
            },
            callback: function () {
                loadTable();
            },
            params: {
                deviceId: 0,
                deviceType: deviceType,
                auxiliaryDeviceType: getDeviceTypeFromTabId_first("DeviceManagerTabPanel")
            }
        });
    } else {
        loadTable();
    }
}

var BatchAddDeviceJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;

        helper.colHeaders = [];
        helper.rawColumns = [];      // 后端字典原始列（含 dataIndex / width）
        helper.columnsConfig = [];   // buildColumns 之后真正给 jspreadsheet 的列
        helper.colMeta = [];         // 每列的 key / type / 是否有校验，供样式与校验复用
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
        helper._resizeTimer = null;
        helper._styleTimer = null;
        helper._saving = false;
        helper._savingAt = 0;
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

        // 投产日期：后台存储过程用 TO_DATE(:commdate,'yyyy-mm-dd')，只接受 YYYY-MM-DD，
        // 带 ' 00:00:00' 会解析失败导致保存后回退，这里统一截掉时分秒（与主设备表一致）。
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

        // ---------- 字段索引 / 数据转换 ----------
        helper.rebuildFieldMap = function () {
            helper.fields = [];
            helper.fieldToIndex = {};
            // 下拉列判定要建 source 数组，逐单元格调用开销很大，这里算一次缓存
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
                return helper.fields.map(function (f, i) {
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

        // ---------- 校验：复用 CommUtils 现有规则，只替换取 cell 的方式 ----------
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
            if (kind === 'org') return helper.legacyCheck(handsontableDataCheck_Org, value, row, col);
            if (kind === 'num') return helper.legacyCheck(handsontableDataCheck_Num_Nullable, value, row, col);
            if (kind === 'ip') return helper.legacyCheck(handsontableDataCheck_IpPort_Nullable, value, row, col);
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
        // 型号/冲程的 source 必须是“全集”：CE v5 下拉用 source 取显示值，
        // 当前行已有值不在 source 里就会显示空白（主设备表 buildColumns 同样处理）。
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
                if (String(helper.pumpingUnitList[i].manufacturer) === String(manufacturer)) {
                    var modelList = helper.pumpingUnitList[i].modelList || [];
                    for (var j = 0; j < modelList.length; j++) list.push(String(modelList[j].model));
                    break;
                }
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

        // 返回 null 表示不是下拉列；返回数组表示下拉全集
        helper.getDropdownSource = function (key) {
            if (key === 'liftingtypename') {
                // main.jsp 里才有 pcpHidden；其它入口进来时不要抛 ReferenceError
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

        // 级联收窄：source 给全集保证显示，filter 只影响点开后的候选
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
                    // 与原 cells 回调一致：薄壁 1~3，厚壁/空 1~5
                    var barrelType = helper.getValue(y, 'barrelType');
                    if (barrelType === loginUserLanguageResource.barrelType_L) return ['1', '2', '3'];
                    return ['1', '2', '3', '4', '5'];
                };
            }
            return null;
        };

        // 点击下拉时的候选（onbeforechange 用它做“只能选列表内值”，等价原下拉严格模式）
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

        // 校验种类与原 validator 一一对应：org/数目/ip，其余保持 text（不改输入手感）
        helper.getValidatorKind = function (key) {
            if (key === 'orgname') return 'org';
            if (key === 'sortnum' || key === 'slave' || key === 'peakdelay') return 'num';
            if (key === 'ipport') return 'ip';
            if (helper.isDropdownKey(key)) return null;
            if (key === 'id' || key === 'commissioningdate') return null;
            if (key === 'wellname' || key === 'devicename' || key === 'signinid') return null;
            if (key === 'videourl1' || key === 'videokeyname1' || key === 'videourl2' || key === 'videokeyname2') return null;
            // 其余列（密度/压力/杆柱参数等）按数值校验，与原实现兜底分支相同
            return 'num';
        };

        // ---------- 列宽：按列头文字估算，列多时靠横向滚动而不是压缩 ----------
        helper.columnWidth = function (key, title, rawWidth) {
            var w = parseInt(rawWidth, 10);
            if (w > 0) return w;
            if (key === 'id') return 0;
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

        // ---------- jSuites 日历：只显示日期网格，不依赖语言资源 ----------
        helper.ensureCalendarCss = function () {
            if (document.getElementById('batchAddCalendarMinCss')) return;
            var st = document.createElement('style');
            st.id = 'batchAddCalendarMinCss';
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

        // ---------- 建列 ----------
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
                } else if (key === 'commissioningdate') {
                    // 投产日期：CE v5 只有 calendar；格式/按钮由 options 统一注入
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
                    // 当前行已有值必须并进全集，否则 CE v5 下拉会把单元格显示成空白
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
                    validator: helper.getValidatorKind(key)
                });
            }
            return cols;
        };

        // 冻结行号列 + 设备名称列（CSS sticky 实现统一在 CommUtils.js：applyJspFrozenColumns）
        helper.applyFrozenColumns = function (instance) {
            applyJspFrozenColumns(instance, helper.divid, helper.fieldToIndex['devicename']);
        };

        // ---------- 样式：非法高亮 / 下拉箭头 / 单行省略 ----------
        // 单格刷新：本表列数可达上百列，编辑时逐格处理，避免整表几千格重刷卡顿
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

        // 整表刷新：只在加载/插入删除行/撤销恢复/粘贴后调用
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

        // ---------- 复制 / 粘贴：不依赖库的 highlight 与 paste 事件 ----------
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

        // Ctrl+C/Ctrl+V 固定到最后操作的那张表：与主设备表共用同一个 owner 注册表，
        // 谁的容器最后被点，就由谁的 copyFromCell / pasteToCell 处理。
        helper.bindClipboardKeys = function (element, sheet) {
            if (!element || !sheet) return;
            var owner = window.__jspClipboardOwner;
            if (!owner) owner = window.__jspClipboardOwner = { element: null, sheet: null, helper: null };
            var markActive = function () {
                owner.element = element;
                owner.sheet = sheet;
                owner.helper = helper;
            };
            if (!element.__jspBatchAddClipboardKeys) {
                element.__jspBatchAddClipboardKeys = true;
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

        // ---------- 右键菜单：复制 / 粘贴 / 插入行 / 删除行 ----------
        // 默认菜单标题会被 jSuites.translate() 改写，复制/粘贴按 shortcut 找原生项。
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
                    title: loginUserLanguageResource.contextMenu_insertRowAbove || '上方插入行',
                    onclick: function () {
                        worksheet.insertRow(1, rowIndex, 1);
                        helper.applyStyles();
                    }
                });
                custom.push({
                    title: loginUserLanguageResource.contextMenu_insertRowBelow || '下方插入行',
                    onclick: function () {
                        worksheet.insertRow(1, rowIndex);
                        helper.applyStyles();
                    }
                });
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

        // 列多列窄、内容单行省略，长文本靠 tooltip 看全（原 afterOnCellMouseOver 的等价物）
        helper.bindTooltip = function (element) {
            $(element).off('.jspBatchAddTip');
            $(element).on('mouseover.jspBatchAddTip', 'td[data-y]', function (e) {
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

        // ---------- 建表 ----------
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
                    if (!meta || meta.key === 'id') return oldValue;
                    if (self._pasting) return value;   // 粘贴整块写入，不逐格拦下拉
                    var v = self.normalize(value);
                    // 等价原下拉严格模式：只允许列表内取值（空值、原值放行）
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
                    if (!meta) return;
                    if (self._cascading) return;
                    var nv = self.normalize(value);
                    var ov = self.normalize(oldValue);
                    if (nv === ov) return;
                    // 上级变化时清空下级，避免留下与当前厂家/型号不匹配的旧值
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
                    allowInsertRow: true,
                    allowManualInsertRow: true,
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

        // ---------- 后端结构 ----------
        helper.applyTableInfo = function (result) {
            helper.colHeaders = [];
            helper.rawColumns = [];
            for (var i = 0; i < (result.columns || []).length; i++) {
                var col = result.columns[i];
                helper.colHeaders.push(col.header);
                helper.rawColumns.push({
                    dataIndex: col.dataIndex,
                    width: col.width
                });
            }
            helper.deviceTypeDropdownData = result.deviceTypeDropdownData || [];
            helper.instanceDropdownData = result.instanceDropdownData || [];
            helper.displayInstanceDropdownData = result.displayInstanceDropdownData || [];
            helper.reportInstanceDropdownData = result.reportInstanceDropdownData || [];
            helper.alarmInstanceDropdownData = result.alarmInstanceDropdownData || [];
            helper.applicationScenariosDropdownData = result.applicationScenariosDropdownData || [];
            helper.resultNameDropdownData = result.resultNameDropdownData || [];
            helper.pumpingUnitList = batchAddPumpingUnitListCache || [];

            if (helper.sheet == null) {
                helper.createTable(result.totalRoot);
            } else {
                helper.loadData(result.totalRoot);
            }
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspBatchAddTip');
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        // ---------- 保存 ----------
        helper.saveData = function () {
            var now = new Date().getTime();
            // 30 秒兜底：请求异常没回调时不会把保存按钮永久锁死
            if (helper._saving && (now - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = now;

            var orgId = Ext.getCmp('batchAddDeviceOrg_Id').getValue();
            var deviceType = Ext.getCmp('batchAddDeviceType_Id').getValue();
            var isCheckout = 1;
            var saveDate = { updatelist: [] };
            var data = helper.getData();
            var deviceNameIdx = helper.fieldToIndex['devicename'];
            for (var i = 0; i < data.length; i++) {
                // 只提交录了设备名称的行（后台 Dao 也按 deviceName 非空判断，原实现按列下标 1 判断，列顺序一变就错）
                if (deviceNameIdx === undefined || !isNotVal(helper.normalize(data[i][deviceNameIdx]))) continue;
                var record = {};
                for (var j = 0; j < helper.fields.length; j++) {
                    record[helper.fields[j]] = helper.formatFieldValue(helper.fields[j], data[i][j]);
                }
                record.id = i;
                saveDate.updatelist.push(record);
            }

            if (saveDate.updatelist.length === 0) {
                helper._saving = false;
                helper._savingAt = 0;
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }

            Ext.Ajax.request({
                method: 'POST',
                url: context + '/wellInformationManagerController/batchAddDevice',
                success: function (response) {
                    helper._saving = false;
                    helper._savingAt = 0;

                    var rdata = null;
                    try {
                        rdata = Ext.JSON.decode(response.responseText);
                    } catch (e) {
                        rdata = null;
                    }

                    // 提交完成即失效本次录入：否则再次保存会把同一批数据重复提交
                    helper.clearContainer();
                    var win = Ext.getCmp("BatchAddDeviceWindow_Id");
                    if (win != undefined) win.close();
                    CreateAndLoadDeviceInfoTable();

                    if (!rdata || !rdata.success) {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                        return;
                    }
                    if (rdata.collisionCount == 0 && rdata.overlayCount == 0) {
                        if (rdata.overCount > 0) {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + rdata.overCount + "</font>" + loginUserLanguageResource.saveFailed);
                        } else {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                        }
                        return;
                    }

                    var collisionWindow = Ext.create("AP.view.well.BatchAddDeviceCollisionDataWindow", {
                        title: loginUserLanguageResource.exceptionData
                    });
                    Ext.getCmp("batchAddCollisionDeviceType_Id").setValue(deviceType);
                    Ext.getCmp("batchAddCollisionDeviceOrg_Id").setValue(orgId);
                    if (rdata.collisionCount == 0) {
                        Ext.getCmp("BatchAddDeviceCollisionDataPanel_Id").hide();
                        Ext.getCmp("BatchAddDeviceOverlayDataPanel_Id").setHeight('100%');
                    } else if (rdata.overlayCount == 0) {
                        Ext.getCmp("BatchAddDeviceOverlayDataPanel_Id").hide();
                        Ext.getCmp("BatchAddDeviceCollisionDataPanel_Id").setHeight('100%');
                    }
                    collisionWindow.show();
                    if (rdata.collisionCount > 0) {
                        CreateAndLoadBatchAddDeviceCollisionDataTable(rdata);
                    }
                    if (rdata.overlayCount > 0) {
                        CreateAndLoadBatchAddDeviceOverlayDataTable(rdata);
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
                    helper._saving = false;
                    helper._savingAt = 0;
                    helper.clearContainer();
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                },
                params: {
                    data: JSON.stringify(saveDate),
                    orgId: orgId,
                    deviceType: deviceType,
                    isCheckout: isCheckout
                }
            });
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
