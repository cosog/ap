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
        /* 让 mini-panel 的 body 撑满，表格容器占满剩余空间 */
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
    var orgName = '';
    var dictDeviceType = '';
</script>

<!-- 整体就是一个 mini-panel，工具条挂在 panel 上 -->
<div id="batchAddPanel" class="mini-panel" style="width:100%;height:100%;"
     showHeader="false" showToolbar="true" showCloseButton="false" showCollapseButton="false"
     bodyStyle="padding:0;overflow:hidden;">

    <!-- 工具条 -->
    <div property="toolbar" style="padding:4px 8px;background:#fafafa;border-bottom:1px solid #e8e8e8;">
        <table style="width:100%;border-collapse:collapse;">
            <tr>
                <td style="padding:0;vertical-align:middle;white-space:nowrap;">
                    <span id="batchAddDeviceWinOrgLabel_Id"></span>
                </td>
                <td style="padding:0;vertical-align:middle;text-align:right;white-space:nowrap;">
                    <button id="btnBatchSave" class="mini-button"  plain="true" iconCls="save" onclick="onBatchSave()"></button>
                </td>
            </tr>
        </table>
    </div>

    <!-- 表格容器 -->
    <div id="BatchAddDeviceTableDiv_Id" class="driver-jsp-content"></div>
</div>

<script>
    var context = '<%=context%>';
    var batchAddDeviceJspreadsheetHelper = null;
    // 抽油机厂家/型号/冲程树：与 ExtJS 批量添加窗口一致，建表前先取
    var batchAddPumpingUnitListCache = null;
    // 防止 setData 连续触发时重复请求/重复建表
    var batchAddDeviceLoading = false;

    // ================================================================
    // 初始化
    // ================================================================
    function initI18n() {
        var R = _loginUserLanguageResource;
        document.title = R.batchAdd;
        mini.get('btnBatchSave').setText(R.save);
    }

    function getBatchAddLeftOrgId() {
        return (window.parent && window.parent.mini) ? window.parent.mini.get('leftOrg_Id').getValue() : '';
    }

    // 抽油机辅件设备类型（ExtJS 版用 getDeviceTypeFromTabId_first("DeviceManagerTabPanel")）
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

    // ================================================================
    // 父窗口调用：接收参数
    // ================================================================
    function setData(data) {
        if (!data) data = {};
        orgId = data.orgId || '';
        orgName = data.orgName || '';
        deviceType = data.deviceType || '';
        dictDeviceType = data.dictDeviceType || deviceType;

        document.getElementById('batchAddDeviceWinOrgLabel_Id').innerHTML =
            _loginUserLanguageResource.owningOrg + "【<font color=red>" + orgName + "</font>】," + _loginUserLanguageResource.pleaseConfirm;

        // 等待 MiniUI 布局完成后创建表格
        mini.layout();
        setTimeout(function () {
            CreateAndLoadBatchAddDeviceTable(true);
        }, 100);
    }

    // ================================================================
    // 加载表格（逻辑对齐 ExtJS BatchAddDeviceWindow.CreateAndLoadBatchAddDeviceTable）
    // ================================================================
    function CreateAndLoadBatchAddDeviceTable(isNew) {
        if (isNew && batchAddDeviceJspreadsheetHelper != null) {
            batchAddDeviceJspreadsheetHelper.destroy();
            batchAddDeviceJspreadsheetHelper = null;
        }
        if (document.getElementById("BatchAddDeviceTableDiv_Id") == null) return;
        if (batchAddDeviceLoading) return;
        batchAddDeviceLoading = true;

        var leftOrg_Id = getBatchAddLeftOrgId();

        var loadTable = function () {
            var maskEl = 'BatchAddDeviceTableDiv_Id';
            mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: _loginUserLanguageResource.loadingData });

            $.ajax({
                url: context + '/wellInformationManagerController/getBatchAddDeviceTableInfo',
                type: 'POST',
                data: {
                    orgId: orgId, orgIds: leftOrg_Id, deviceType: deviceType,
                    dictDeviceType: dictDeviceType, recordCount: 50, page: 1, limit: 10000
                },
                dataType: 'json',
                success: function (result) {
                    mini.unmask(maskEl);
                    batchAddDeviceLoading = false;
                    if (batchAddDeviceJspreadsheetHelper == null) {
                        batchAddDeviceJspreadsheetHelper = BatchAddDeviceJspreadsheetHelper.createNew("BatchAddDeviceTableDiv_Id");
                    }
                    batchAddDeviceJspreadsheetHelper.applyTableInfo(result || {});
                },
                error: function () {
                    mini.unmask(maskEl);
                    batchAddDeviceLoading = false;
                    mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
                }
            });
        };

        // 抽油机（deviceType < 200）才有厂家/型号/冲程列，先取基础数据再建表，
        // 保证下拉点开就有选项（顺序执行，避免建表后 source 为空又得二次刷新）。
        if (parseInt(deviceType) < 200 && batchAddPumpingUnitListCache === null) {
            $.ajax({
                url: context + '/wellInformationManagerController/getDevicePumpingInfo',
                type: 'POST',
                data: {
                    deviceId: 0,
                    deviceType: deviceType,
                    auxiliaryDeviceType: getBatchAddAuxiliaryDeviceType()
                },
                dataType: 'json',
                success: function (pumpingResult) {
                    batchAddPumpingUnitListCache = (pumpingResult && pumpingResult.pumpingUnitList) ? pumpingResult.pumpingUnitList : [];
                },
                error: function () {
                    // 取不到就退化成“只用行内已有值”，不影响录入其它列
                    batchAddPumpingUnitListCache = [];
                },
                complete: function () {
                    loadTable();
                }
            });
        } else {
            loadTable();
        }
    }

    // ================================================================
    // 保存
    // ================================================================
    function onBatchSave() {
        if (batchAddDeviceJspreadsheetHelper != null) {
            batchAddDeviceJspreadsheetHelper.saveData();
        }
    }

    // ================================================================
    // 主表/冲突表冻结列（行号列 + 设备名称列，CSS sticky）
    // ExtJS 版调用 CommUtils.applyJspFrozenColumns；MiniUI 侧无该函数，这里内联同实现
    // ================================================================
    function applyBatchAddFrozenColumns(instance, divid, colIndex) {
        if (!instance || !instance.table || !divid) return;
        var targetIdx = parseInt(colIndex, 10);
        if (isNaN(targetIdx) || targetIdx < 0) return;
        var styleId = 'batchAddJspFrozenCss_' + divid;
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
    // 表格辅助类（移植自 ExtJS BatchAddDeviceJspreadsheetHelper，改为 Jspreadsheet CE v5）
    // ================================================================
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
            helper._clipboardText = '';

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
            // 带 ' 00:00:00' 会解析失败导致保存后回退，这里统一截掉时分秒。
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
                var idx = helper.fieldToIndex[String(key).toLowerCase()];
                var meta = helper.colMeta[idx];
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
            // 型号/冲程的 source 必须是“全集”：CE v5 下拉用 source 取显示值，
            // 当前行已有值不在 source 里就会显示空白。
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

            // 返回 null 表示不是下拉列；返回数组表示下拉全集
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
                        // 薄壁 1~3，厚壁/空 1~5
                        var barrelType = helper.getValue(y, 'barrelType');
                        if (barrelType === _loginUserLanguageResource.barrelType_L) return ['1', '2', '3'];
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

            // 校验种类与原 validator 一一对应：org/数目/ip，其余保持 text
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

            // 冻结行号列 + 设备名称列
            helper.applyFrozenColumns = function (instance) {
                applyBatchAddFrozenColumns(instance, helper.divid, helper.fieldToIndex['devicename']);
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

            // Ctrl+C/Ctrl+V 固定到最后操作的那张表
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
                        title: _loginUserLanguageResource.contextMenu_insertRowAbove || '上方插入行',
                        onclick: function () {
                            worksheet.insertRow(1, rowIndex, 1);
                            helper.applyStyles();
                        }
                    });
                    custom.push({
                        title: _loginUserLanguageResource.contextMenu_insertRowBelow || '下方插入行',
                        onclick: function () {
                            worksheet.insertRow(1, rowIndex);
                            helper.applyStyles();
                        }
                    });
                    custom.push({
                        title: _loginUserLanguageResource.contextMenu_removeRow || '删除行',
                        onclick: function () {
                            // 删除当前选区覆盖的行（无选区/不支持时删当前行）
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

            // 列多列窄、内容单行省略，长文本靠 tooltip 看全
            helper.bindTooltip = function (element) {
                $(element).off('.jspBatchAddTip');
                $(element).on('mouseover.jspBatchAddTip', 'td[data-y]', function (e) {
                    var x = parseInt($(this).attr('data-x'), 10);
                    var y = parseInt($(this).attr('data-y'), 10);
                    if (isNaN(x) || isNaN(y) || !helper.sheet) return;
                    var rawValue = helper.normalize(helper.sheet.getValueFromCoords(x, y));
                    if (isNotVal(rawValue)) this.title = String(rawValue);
                    else this.removeAttribute('title');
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
                    tableWidth: '100%',
                    contextMenu: helper.contextMenuHandler,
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
                    helper.createTable(result.totalRoot || []);
                } else {
                    helper.loadData(result.totalRoot || []);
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

                var isCheckout = 1;
                var saveDate = { updatelist: [] };
                var data = helper.getData();
                var deviceNameIdx = helper.fieldToIndex['devicename'];
                for (var i = 0; i < data.length; i++) {
                    // 只提交录了设备名称的行（后台 Dao 也按 deviceName 非空判断）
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
                    mini.alert(_loginUserLanguageResource.noDataChange, _loginUserLanguageResource.tip);
                    return;
                }

                var maskEl = 'BatchAddDeviceTableDiv_Id';
                mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: _loginUserLanguageResource.submittingData });

                $.ajax({
                    url: context + '/wellInformationManagerController/batchAddDevice',
                    type: 'POST',
                    data: { data: JSON.stringify(saveDate), orgId: orgId, deviceType: deviceType, isCheckout: isCheckout },
                    dataType: 'json',
                    success: function (rdata) {
                        mini.unmask(maskEl);
                        helper._saving = false;
                        helper._savingAt = 0;

                        // 提交完成即失效本次录入：否则再次保存会把同一批数据重复提交
                        helper.clearContainer();

                        if (rdata && rdata.success && rdata.collisionCount == 0 && rdata.overlayCount == 0) {
                            window.CloseOwnerWindow('ok');
                            if (window._parentRefreshDeviceList) {
                                window._parentRefreshDeviceList(true);
                            }
                            if (rdata.overCount > 0) {
                                mini.alert("<font color=red>" + rdata.overCount + "</font>" + _loginUserLanguageResource.saveFailed, _loginUserLanguageResource.tip);
                            } else {
                                mini.alert(_loginUserLanguageResource.savedSuccessfully, _loginUserLanguageResource.tip);
                            }
                        } else if (rdata && rdata.success && (rdata.collisionCount > 0 || rdata.overlayCount > 0)) {
                            // 关闭当前窗口，把数据交给主页面去打开冲突窗口
                            if (window._parentOpenCollisionWindow) {
                                window._parentOpenCollisionWindow(rdata, deviceType, orgId);
                            }
                            window.CloseOwnerWindow('collision');
                        } else {
                            mini.alert("<font color=red>" + _loginUserLanguageResource.saveFailed + "</font>", _loginUserLanguageResource.tip);
                        }
                    },
                    error: function () {
                        mini.unmask(maskEl);
                        helper._saving = false;
                        helper._savingAt = 0;
                        mini.alert(_loginUserLanguageResource.requestFailed, _loginUserLanguageResource.tip);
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

    $(document).ready(function () {
        mini.parse();
        initI18n();
    });
</script>
</body>
</html>
