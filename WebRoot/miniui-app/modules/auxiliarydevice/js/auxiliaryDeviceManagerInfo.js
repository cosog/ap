// ================================================================
// 辅件设备模块 - auxiliaryDeviceManagerInfo.js
// ================================================================

// ---------- 全局 Jspreadsheet 对象 ----------
var auxiliaryDeviceInfoJspreadsheetHelper = null;
var auxiliaryDeviceDetailsJspreadsheetHelper = null;
var auxiliaryDevicePRTFJspreadsheetHelper = null;

// ---------- 全局状态 ----------
var _adTabInfo = null;
var _adLevel1Data = [];
var _adCurrentLevel1 = null;
var _adModuleRight = { viewFlag: 0, editFlag: 0, controlFlag: 0 };

// ---------- 设备列表相关状态 ----------
var _adDeviceSelectRow    = 0;
var _adDeviceSelectEndRow = 0;
var _adSelectedDeviceId   = 0;
var _adDeviceTotalCount   = 0;

// ---------- 当前设备上下文（右侧各表加载时使用） ----------
var _adCurrentDeviceName      = '';
var _adCurrentSpecificType    = 0;

var isInitializing = true;
//---------- PRTF 冲程初始化标志（避免 setValue 触发重复加载） ----------
var _adPRTFStrokeInitializing = false;
// ---------- 类型初始化标志（避免 setValue 触发重复加载） ----------
var _adSpecificTypeInitializing = false;

// ---------- 异步竞态序号 / 详情表加载状态（主表保存前校验） ----------
var _adDeviceMainLoadSeq = 0;
var _adDetailsLoadSeq = 0;
var _adPRTFLoadSeq = 0;
var _adDetailsPending = false;
var _adDetailsLoadedDeviceId = '';
var _adDetailsLoadedSpecificType = -1;

// ================================================================
// 公共：权限 / 销毁 / 焦点归还 / 悬浮提示 / 右键菜单 / 冻结列
// ================================================================
function getAdEditFlag() {
    var flag = parseInt(_adModuleRight && _adModuleRight.editFlag);
    return isNaN(flag) ? 0 : flag;
}

function destroyAdJspHelpers() {
    _adDeviceMainLoadSeq++;
    _adDetailsLoadSeq++;
    _adPRTFLoadSeq++;
    if (auxiliaryDeviceDetailsJspreadsheetHelper != null) {
        auxiliaryDeviceDetailsJspreadsheetHelper.destroy();
        auxiliaryDeviceDetailsJspreadsheetHelper = null;
    }
    if (auxiliaryDevicePRTFJspreadsheetHelper != null) {
        auxiliaryDevicePRTFJspreadsheetHelper.destroy();
        auxiliaryDevicePRTFJspreadsheetHelper = null;
    }
    if (auxiliaryDeviceInfoJspreadsheetHelper != null) {
        auxiliaryDeviceInfoJspreadsheetHelper.destroy();
        auxiliaryDeviceInfoJspreadsheetHelper = null;
    }
    _adDetailsPending = false;
    _adDetailsLoadedDeviceId = '';
    _adDetailsLoadedSpecificType = -1;
}

// 库在创建/销毁表格时会改写全局 jspreadsheet.current；
// 右侧表异步创建完成后，如果用户最近操作的仍是左侧主表，把 current 还回主表，
// 否则方向键、复制粘贴会落到右侧表上。
function restoreAdMainSheetCurrent() {
    var h = auxiliaryDeviceInfoJspreadsheetHelper;
    if (!h || !h.sheet) return;
    var owner = window.__jspClipboardOwner;
    if (!owner || owner.helper !== h) return;
    try { jspreadsheet.current = h.sheet; } catch (e) {}
}

// 悬浮提示：isNotVal 时设置原生 title（不创建 Ext/MiniUI tooltip）
function bindAdTooltip(helper, element, extraMouseover) {
    $(element).off('.jspAdTip');
    $(element).on('mouseover.jspAdTip', 'td[data-y]', function (e) {
        var x = parseInt($(this).attr('data-x'), 10);
        var y = parseInt($(this).attr('data-y'), 10);
        if (isNaN(x) || isNaN(y) || !helper.sheet) return;
        if (typeof extraMouseover === 'function') {
            extraMouseover(e, $(this), x, y);
        }
        var rawValue = helper.sheet.getValueFromCoords(x, y);
        if (helper.normalize) rawValue = helper.normalize(rawValue);
        if (isNotVal(rawValue)) {
            this.title = String(rawValue);
        }
    });
}

// 右键菜单：复制/粘贴（按 shortcut 识别原生项），可编辑表再加 上方/下方插入行、删除行
function createAdContextMenuHandler(helper, options) {
    return function (worksheet, x, y, e, items, section) {
        if (section !== 'cell' || !worksheet) return items;
        var R = _loginUserLanguageResource;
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
        custom.push({
            title: (R.contextMenu_copy || (copyItem ? copyItem.title : '复制')),
            shortcut: copyItem ? copyItem.shortcut : 'Ctrl+C',
            onclick: function () { helper.copyFromCell(worksheet, x, y); }
        });
        var pasteItem = findNative('paste');
        custom.push({
            title: (R.contextMenu_paste || (pasteItem ? pasteItem.title : '粘贴')),
            shortcut: pasteItem ? pasteItem.shortcut : 'Ctrl+V',
            onclick: function () { helper.pasteToCell(worksheet, x, y); }
        });
        var rowIndex = parseInt(y, 10);
        if (options && typeof options.canRowOps === 'function' && options.canRowOps()
                && !isNaN(rowIndex) && rowIndex >= 0) {
            custom.push({
                title: (R.contextMenu_insertRowAbove || '上方插入行'),
                onclick: function () {
                    try { worksheet.insertRow(1, rowIndex, true); } catch (err) {}
                    if (helper.applyStyles) helper.applyStyles();
                }
            });
            custom.push({
                title: (R.contextMenu_insertRowBelow || '下方插入行'),
                onclick: function () {
                    try { worksheet.insertRow(1, rowIndex, false); } catch (err) {}
                    if (helper.applyStyles) helper.applyStyles();
                }
            });
            custom.push({
                title: (R.contextMenu_removeRow || '删除行'),
                onclick: function () {
                    var selectedRows = worksheet.getSelectedRows ? worksheet.getSelectedRows() : [];
                    try {
                        if (selectedRows && selectedRows.length > 0) worksheet.deleteRow();
                        else worksheet.deleteRow(rowIndex);
                    } catch (err) {}
                    if (helper.applyStyles) helper.applyStyles();
                }
            });
        }
        return custom;
    };
}

// 列宽自适应：对齐 ExtJS fitAuxiliaryJspColumns（行号列宽从 td.jss_row 实测，默认 50px，
// 按列基准宽等比铺满，每列最小宽按列头文字计算 Math.max(70, px+28)）。
// 修正点：
// 1) 可用宽度以最外层容器为基准，扣除 .jtabs-content / 工作表容器 / .jss_content 的 padding
//    与表格左右 1px 边框（与公共 jspFitColumns 一致），避免表格比 .jss_content 宽 1~2px 产生横向滚动条；
// 2) 基准列宽建表后只记录一次，不被 setWidth 后的列宽覆盖，避免自适应累积漂移；
// 3) 最小宽总和超出可用宽度时在保底宽之上一比压缩，空间足够时绝不溢出；
// 4) 宽度未变化时不调用 setWidth，避免重排反过来触发 ResizeObserver，杜绝闪烁循环。
function resolveAdFitUsableWidth(container) {
    if (!container) return 0;
    var usable = container.clientWidth;
    if (usable <= 0) return 0;
    var tabContent = container.querySelector('.jtabs-content');
    if (tabContent) {
        var ts = window.getComputedStyle(tabContent);
        usable = tabContent.clientWidth - (parseFloat(ts.paddingLeft) || 0) - (parseFloat(ts.paddingRight) || 0);
    }
    var selectedEl = container.querySelector('.jtabs-content > .jtabs-selected')
        || container.querySelector('.jss_container');
    if (selectedEl) {
        var ss = window.getComputedStyle(selectedEl);
        usable -= (parseFloat(ss.paddingLeft) || 0) + (parseFloat(ss.paddingRight) || 0);
    }
    var contentEl = selectedEl ? selectedEl.querySelector('.jss_content') : container.querySelector('.jss_content');
    if (contentEl && contentEl !== selectedEl) {
        var cs = window.getComputedStyle(contentEl);
        usable -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    }
    usable -= 2; // .jss_worksheet 左右 1px 边框
    return Math.floor(usable);
}

function fitAdJspColumns(helper, instance, containerWidth) {
    if (!helper || !instance) return;
    var container = document.getElementById(helper.divid);
    if (!container) return;
    bindAdFitResize(helper);
    if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
    helper._resizeTimer = setTimeout(function () {
        if (!helper.sheet || helper.sheet !== instance) return;
        var cols = instance.options.columns || [];
        if (!cols.length) return;
        if (!helper._adFitBase || helper._adFitBase.length !== cols.length) {
            helper._adFitBase = [];
            for (var b = 0; b < cols.length; b++) {
                var bw0 = parseInt(cols[b] && cols[b].width, 10);
                helper._adFitBase[b] = bw0 > 0 ? bw0 : 100;
            }
        }
        var visible = [];
        var totalBase = 0;
        for (var i = 0; i < cols.length; i++) {
            if (!cols[i] || cols[i].type === 'hidden' || cols[i].hidden === true) continue;
            var baseW = helper._adFitBase[i] || 100;
            var title = String(cols[i].title || '');
            var px = 0;
            for (var k = 0; k < title.length; k++) {
                px += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(title.charAt(k)) ? 14 : 8;
            }
            visible.push({
                index: i,
                baseWidth: baseW,
                minWidth: Math.max(70, px + 28)
            });
            totalBase += baseW;
        }
        if (visible.length === 0 || totalBase <= 0) return;
        var rowHeadW = 50;
        try {
            var rh = instance.table.querySelector('td.jss_row');
            if (rh && rh.offsetWidth) rowHeadW = rh.offsetWidth;
        } catch (e) {}
        var usable = resolveAdFitUsableWidth(container);
        var avail = usable - rowHeadW;
        if (avail <= 0) return;
        var widths = [];
        var total = 0;
        for (var j = 0; j < visible.length; j++) {
            var it = visible[j];
            var nw = Math.floor(avail * (it.baseWidth / totalBase));
            if (nw < it.minWidth) nw = it.minWidth;
            widths.push(nw);
            total += nw;
        }
        var hardMin = 40;
        if (total > avail) {
            var floorTotal = hardMin * visible.length;
            if (avail > floorTotal) {
                var ratio = (avail - floorTotal) / (total - floorTotal);
                total = 0;
                for (var m = 0; m < widths.length; m++) {
                    widths[m] = Math.max(hardMin, Math.floor(hardMin + (widths[m] - hardMin) * ratio));
                    total += widths[m];
                }
            }
        }
        if (total < avail) {
            widths[widths.length - 1] += (avail - total);
        }
        var changed = false;
        for (var n = 0; n < visible.length; n++) {
            if ((parseInt(cols[visible[n].index].width, 10) || 0) !== widths[n]) {
                changed = true;
                break;
            }
        }
        if (!changed) return;
        for (var k2 = 0; k2 < visible.length; k2++) {
            try { instance.setWidth(visible[k2].index, widths[k2]); } catch (e2) {}
        }
    }, 40);
}

function bindAdFitResize(helper) {
    if (!helper || helper._adFitBound) return;
    var container = document.getElementById(helper.divid);
    if (!container) return;
    helper._adFitBound = true;
    helper._adFitLastWidth = container.clientWidth;
    helper._adFitWinHandler = function () {
        if (helper.fitColumns) helper.fitColumns();
    };
    window.addEventListener('resize', helper._adFitWinHandler);
    if (typeof ResizeObserver !== 'undefined') {
        helper._adFitObserver = new ResizeObserver(function () {
            var w = container.clientWidth;
            if (w === helper._adFitLastWidth) return;
            helper._adFitLastWidth = w;
            if (helper.fitColumns) helper.fitColumns();
        });
        try { helper._adFitObserver.observe(container); } catch (e) {}
    }
}

function unbindAdFitResize(helper) {
    if (!helper) return;
    if (helper._resizeTimer) { clearTimeout(helper._resizeTimer); helper._resizeTimer = null; }
    if (helper._adFitObserver) { try { helper._adFitObserver.disconnect(); } catch (e) {} helper._adFitObserver = null; }
    if (helper._adFitWinHandler) { window.removeEventListener('resize', helper._adFitWinHandler); helper._adFitWinHandler = null; }
    helper._adFitBound = false;
}

// 主表冻结列（行号列 + 设备名称列，CSS sticky；ExtJS 侧为 CommUtils.applyJspFrozenColumns）
function applyAdFrozenColumns(instance, divid, colIndex) {
    if (!instance || !instance.table || !divid) return;
    var targetIdx = parseInt(colIndex, 10);
    if (isNaN(targetIdx) || targetIdx < 0) return;
    var styleId = 'adJspFrozenCss_' + divid;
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

// 从表格容器移除公共联动/剪贴板注册（helper 销毁时调用）
function detachAdSheetRegistry(helper) {
    var reg = window.__jspPaneHelpers;
    if (reg) {
        for (var i = reg.length - 1; i >= 0; i--) {
            if (reg[i] === helper) reg.splice(i, 1);
        }
    }
    var owner = window.__jspClipboardOwner;
    if (owner && owner.helper === helper) {
        owner.element = null;
        owner.sheet = null;
        owner.helper = null;
    }
}

// ================================================================
// 页面初始化
// ================================================================
function initAuxiliaryDeviceManagerPage() {
    try {
        if (window.parent && window.parent.tabInfo) {
            _adTabInfo = window.parent.tabInfo;
        }
    } catch (e) {
        console.warn('无法获取 tabInfo', e);
    }

    // 模块权限
    _adModuleRight = getRoleModuleRight(
        context + '/roleManagerController/getRoleModuleRight',
        'AuxiliaryDeviceManager'
    ) || { viewFlag: 0, editFlag: 0, controlFlag: 0 };

    _adModuleRight.viewFlag    = parseInt(_adModuleRight.viewFlag)    || 0;
    _adModuleRight.editFlag    = parseInt(_adModuleRight.editFlag)    || 0;
    _adModuleRight.controlFlag = parseInt(_adModuleRight.controlFlag) || 0;

    initAdI18n();
    updateAdBtnStatus();
    initAdSpecificType();
    buildAdLevel1Tabs();

    //initAdMessageListener();
    onAdRefreshDeviceList();

    isInitializing = false;
}

// ================================================================
// 监听主界面消息
// ================================================================
function initAdMessageListener() {
    window.addEventListener('message', function (event) {
        var message = event.data;
        if (!message || !message.action) return;
        switch (message.action) {
            case 'refresh':
                onAdRefreshDeviceList();
                break;
        }
    });
}

// ================================================================
// 国际化
// ================================================================
function initAdI18n() {
    var R = _loginUserLanguageResource;

    // 面板标题
    var deviceListPanel = mini.get('auxiliaryDeviceListPanel');
    if (deviceListPanel) deviceListPanel.setTitle(R.deviceList);

    var detailsPanel = mini.get('auxiliaryDeviceDetailsPanel');
    if (detailsPanel) detailsPanel.setTitle(R.detailedInformation);

    var prtfPanel = mini.get('auxiliaryDevicePRTFPanel');
    if (prtfPanel) prtfPanel.setTitle(R.pumpingUnitPRTF);

    // 工具条标签
    var typeLabel = document.getElementById('adTypeLabel');
    if (typeLabel) typeLabel.textContent = R.type + '：';

    var strokeLabel = document.getElementById('adStrokeLabel');
    if (strokeLabel) strokeLabel.textContent = R.stroke + '：';

    var totalLabel = document.getElementById('adDeviceTotalCountLabel');
    if (totalLabel) totalLabel.textContent = R.totalCount + '：0';

    // 按钮文本
    var btnMap = {
        'adRefreshBtn':        'refresh',
        'adAddDeviceBtn':      'addDevice',
        'adDelDeviceBtn':      'deleteDevice',
        'adSaveDeviceBtn':     'save',
        'adBatchAddDeviceBtn': 'batchAdd',
        'adExportDeviceBtn':   'exportData',
        'adSavePRTFBtn':       'save'
    };
    for (var id in btnMap) {
        var btn = mini.get(id);
        if (btn) btn.setText(R[btnMap[id]]);
    }

    // 冲程下拉框
    var strokeCombo = mini.get('AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id');
    if (strokeCombo) strokeCombo.setEmptyText('--' + R.all + '--');
}

// ================================================================
// 初始化类型单选（抽油机 / 无）
// ================================================================
function initAdSpecificType() {
    var R = _loginUserLanguageResource;
    var rb = mini.get('AuxiliaryDeviceSpecificType_Id');
    if (!rb) return;

    rb.setData([
        { id: 1, text: R.pumping },
        { id: 0, text: R.nothing }
    ]);
    _adSpecificTypeInitializing = true;
    try { rb.setValue(0); } finally { _adSpecificTypeInitializing = false; }
}

// ================================================================
// 权限控制
// ================================================================
function updateAdBtnStatus() {
    var editFlag = (_adModuleRight.editFlag == 1);

    var btnIds = [
        'adAddDeviceBtn',
        'adDelDeviceBtn',
        'adSaveDeviceBtn',
        'adBatchAddDeviceBtn',
        'adExportDeviceBtn',
        'adSavePRTFBtn'
    ];

    for (var i = 0; i < btnIds.length; i++) {
        var btn = mini.get(btnIds[i]);
        if (btn) btn.setEnabled(editFlag);
    }
}

// ================================================================
// 一级标签（底部）
// ================================================================
function buildAdLevel1Tabs() {
    var container = document.getElementById('level1Footer');
    if (!container) return;
    container.innerHTML = '';

    if (!_adTabInfo || !_adTabInfo.children || _adTabInfo.children.length === 0) {
        var placeholder = document.createElement('span');
        placeholder.className = 'tab-item active';
        placeholder.textContent = '--';
        container.appendChild(placeholder);
        return;
    }

    // 只取 parentId==1 的一级标签
    _adLevel1Data = [];
    for (var i = 0; i < _adTabInfo.children.length; i++) {
        var item = _adTabInfo.children[i];
        if (item.parentId == 1) {
            _adLevel1Data.push(item);
        }
    }

    if (_adLevel1Data.length === 0) {
        var placeholder2 = document.createElement('span');
        placeholder2.className = 'tab-item active';
        placeholder2.textContent = '--';
        container.appendChild(placeholder2);
        return;
    }

    for (var j = 0; j < _adLevel1Data.length; j++) {
        (function (idx) {
            var tab = _adLevel1Data[idx];
            var span = document.createElement('span');
            span.className = 'tab-item' + (idx === 0 ? ' active' : '');
            span.textContent = tab.text;
            span.onclick = function () { selectAdLevel1(idx); };
            container.appendChild(span);
        })(j);
    }

    // 默认选中第一个
    selectAdLevel1(0);
}

function selectAdLevel1(index) {
    if (index < 0 || index >= _adLevel1Data.length) return;
    _adCurrentLevel1 = _adLevel1Data[index];

    var container = document.getElementById('level1Footer');
    var tabs = container.querySelectorAll('.tab-item');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].className = 'tab-item' + (i === index ? ' active' : '');
    }

    // 记录当前设备类型
    var hidden = document.getElementById('adCurrentDeviceTypeId');
    if (!hidden) {
        hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.id = 'adCurrentDeviceTypeId';
        document.body.appendChild(hidden);
    }
    hidden.value = _adCurrentLevel1.deviceTypeId || '';

    // ★ 重置右侧设备上下文
    _adSelectedDeviceId        = 0;
    _adCurrentDeviceName       = '';
    _adCurrentSpecificType     = 0;
    _adDeviceSelectRow         = '';
    _adDeviceSelectEndRow      = '';

    clearAdRightSide();

    // ★ 加载设备列表
    CreateAndLoadAuxiliaryDeviceInfoTable(true);
}

// ================================================================
// 获取当前设备类型
// ================================================================
function getAdCurrentDeviceType() {
    if (_adCurrentLevel1 && _adCurrentLevel1.deviceTypeId) {
        return _adCurrentLevel1.deviceTypeId;
    }
    return '';
}

// ================================================================
// 刷新设备列表
// ================================================================
function onAdRefreshDeviceList() {
    CreateAndLoadAuxiliaryDeviceInfoTable(true);
}

// ================================================================
// 加载辅件设备列表
// ================================================================
function CreateAndLoadAuxiliaryDeviceInfoTable(isNew) {
    if (isNew) {
        destroyAdJspHelpers();
    }
    var seq = ++_adDeviceMainLoadSeq;
    var deviceType = getAdCurrentDeviceType();

    var maskEl = 'AuxiliaryDeviceTableDiv_id';
    mini.mask({
        el: maskEl,
        cls: 'mini-mask-loading',
        html: _loginUserLanguageResource.loadingData
    });

    $.ajax({
        url: context + '/wellInformationManagerController/doAuxiliaryDeviceShow',
        type: 'POST',
        data: {
            deviceType: deviceType,
            recordCount: 50,
            page: 1,
            limit: 10000
        },
        dataType: 'json',
        success: function (result) {
            if (seq !== _adDeviceMainLoadSeq) return;
            mini.unmask(maskEl);
            if (!document.getElementById('AuxiliaryDeviceTableDiv_id')) return;

            result = result || {};
            var totalRoot = result.totalRoot || [];

            if (auxiliaryDeviceInfoJspreadsheetHelper == null
                    || auxiliaryDeviceInfoJspreadsheetHelper.sheet == null) {
                auxiliaryDeviceInfoJspreadsheetHelper = AuxiliaryDeviceInfoJspreadsheetHelper.createNew('AuxiliaryDeviceTableDiv_id');
            }
            auxiliaryDeviceInfoJspreadsheetHelper.clearContainer();
            auxiliaryDeviceInfoJspreadsheetHelper.loadData(totalRoot);

            // ---------- 总数 ----------
            _adDeviceTotalCount = result.totalCount;
            var totalLabel = document.getElementById('adDeviceTotalCountLabel');
            if (totalLabel) {
                totalLabel.textContent = _loginUserLanguageResource.totalCount + '：' + result.totalCount;
            }

            // ---------- 默认选中 ----------
            if (totalRoot.length === 0) {
                _adDeviceSelectRow    = '';
                _adDeviceSelectEndRow = '';
                auxiliaryDeviceInfoJspreadsheetHelper._selectedRow = null;
                auxiliaryDeviceInfoJspreadsheetHelper._pendingRow = null;
                auxiliaryDeviceInfoJspreadsheetHelper._loadedRow = null;
                clearAdRightSide();
            } else {
                _adDeviceSelectRow    = 0;
                _adDeviceSelectEndRow = 0;

                var recordId     = auxiliaryDeviceInfoJspreadsheetHelper.getValue(0, 'id');
                var name         = auxiliaryDeviceInfoJspreadsheetHelper.getValue(0, 'name');
                var specificType = auxiliaryDeviceInfoJspreadsheetHelper.getValue(0, 'specificType');

                _adSelectedDeviceId    = recordId;
                _adCurrentDeviceName   = name;
                _adCurrentSpecificType = specificType === '' ? 0 : specificType;

                auxiliaryDeviceInfoJspreadsheetHelper._selectedRow = 0;
                auxiliaryDeviceInfoJspreadsheetHelper._pendingRow = null;
                auxiliaryDeviceInfoJspreadsheetHelper._loadedRow = 0;

                auxiliaryDeviceInfoJspreadsheetHelper.focusCell(0, 'name');
                CreateAndLoadAuxiliaryDeviceDetailsTable(recordId === '' ? 0 : recordId, specificType === '' ? 0 : specificType, name);
            }
        },
        error: function () {
            if (seq !== _adDeviceMainLoadSeq) return;
            mini.unmask(maskEl);
            mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
        }
    });
}

// ================================================================
// 主表（辅件设备列表）辅助类
// ================================================================
var AuxiliaryDeviceInfoJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true;
        helper.colHeaders = [];
        helper.columns = [];
        helper.fields = ['id', 'specificType', 'name', 'manufacturer', 'model', 'remark', 'sort'];
        helper.fieldToIndex = {};
        for (var i = 0; i < helper.fields.length; i++) {
            helper.fieldToIndex[helper.fields[i].toLowerCase()] = i;
        }
        helper.dataLength = 0;
        helper._loading = false;
        helper._silent = false;
        helper._styleTimer = null;
        helper._headerMouseDown = false;
        helper._selectedRow = null;
        helper._pendingRow = null;
        helper._mouseDown = false;
        helper._saving = false;
        helper._savingAt = 0;

        helper.AllData = {};
        helper.updatelist = [];
        helper.delidslist = [];
        helper.insertlist = [];
        helper.editNameList = [];

        var R = _loginUserLanguageResource;
        helper.colHeaders = [
            R.idx,
            R.type,
            R.deviceName,
            R.manufacturer,
            R.model,
            R.remark,
            R.sequenceNumber
        ];

        helper.normalize = function (v) {
            if (v === '\u00A0') return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.hasData = function () {
            return helper.sheet != null && helper.dataLength > 0;
        };
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function (row) {
                return row.map(function (cell) { return helper.normalize(cell); });
            });
        };
        helper.getRowData = function (row) {
            var d = helper.getData();
            return d[parseInt(row, 10)] || [];
        };
        helper.getColumnData = function (col) {
            return helper.getData().map(function (row) { return row[col]; });
        };
        helper.getValue = function (row, prop) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return '';
            return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
        };
        helper.setValueSilent = function (row, prop, value) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return;
            helper._silent = true;
            try {
                helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
            } finally {
                helper._silent = false;
            }
        };

        helper.isCellReadOnly = function (col, row) {
            col = parseInt(col, 10);
            if (getAdEditFlag() !== 1) return true;
            if (helper.dataLength === 0) return true;
            if (col === 0 || col === 1) return true;
            return false;
        };
        helper.legacyCheck = function (fn, value, row, col) {
            var ok = true;
            var fake = {
                getCellAt: function (r, c) {
                    return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                },
                columns: helper.columns
            };
            try {
                fn(value, function (result) { ok = result; }, row, col, fake);
            } catch (e) {
                ok = true;
            }
            return ok;
        };
        helper.isValidField = function (field, value, row, col) {
            if (field === 'sort') {
                return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, value, row, col);
            }
            return true;
        };

        helper.to2DArray = function (data) {
            var list = data || [];
            var rows = [];
            for (var i = 0; i < list.length; i++) {
                var row = list[i] || {};
                var arr = [];
                for (var j = 0; j < helper.fields.length; j++) {
                    var v = row[helper.fields[j]];
                    arr.push((v === null || v === undefined) ? '' : v);
                }
                rows.push(arr);
            }
            // CE v5 空表至少保留一行占位，空表时由 syncEmptyRow 隐藏行 0，避免表体塌陷
            if (rows.length === 0) {
                rows.push(['', '', '', '', '', '', '']);
            }
            return rows;
        };

        helper.syncEmptyRow = function () {
            if (!helper.sheet) return;
            try {
                helper.sheet.showRow(0);
                if (helper.dataLength === 0) helper.sheet.hideRow(0);
            } catch (e) {}
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', '#000000', 'important');
                        }
                        var field = helper.fields[c];
                        var ro = helper.isCellReadOnly(c, r);
                        if (ro) el.classList.add('readonly');
                        else el.classList.remove('readonly');
                        var bg = ro ? 'rgb(245, 245, 245)' : '';
                        var val = helper.normalize(d[r][c]);
                        if (!ro && !helper.isValidField(field, val, r, c)) {
                            bg = '#f09614';
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 80);
        };

        helper.applyFrozenColumns = function (instance) {
            applyAdFrozenColumns(instance, helper.divid, helper.fieldToIndex['name']);
        };

        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitAdJspColumns(helper, helper.sheet, containerWidth);
        };

        helper.buildColumns = function () {
            var isEdit = (getAdEditFlag() === 1);
            var columns = [
                { type: 'hidden', title: helper.colHeaders[0], width: 0, readOnly: true },
                { type: 'hidden', title: helper.colHeaders[1], width: 0, readOnly: true },
                { type: 'text', title: helper.colHeaders[2], width: 150, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[3], width: 120, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[4], width: 120, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[5], width: 180, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[6], width: 80, readOnly: !isEdit }
            ];
            helper.columns = columns;
            return columns;
        };

        helper.clearSelectionInfo = function () {
            helper._selectedRow = null;
            helper._pendingRow = null;
            _adDeviceSelectRow = '';
            _adDeviceSelectEndRow = '';
        };

        helper.clearSelection = function () {
            helper._pendingRow = null;
            helper._selectedRow = null;
            helper._loadedRow = null;
            _adDeviceSelectRow = '';
            _adDeviceSelectEndRow = '';
            _adSelectedDeviceId = 0;
            _adCurrentDeviceName = '';
            _adCurrentSpecificType = 0;
            clearAdRightSide();
        };

        // 选中行变化 → 记录起止行并延迟到 mouseup 再加载右侧表（jspAttachProtocolSheet 提供 scheduleRightPane）
        helper.handleSelection = function (startRow, endRow) {
            if (!helper.hasData()) {
                helper.clearSelectionInfo();
                return;
            }
            if (startRow < 0) startRow = 0;
            if (endRow < 0) endRow = 0;
            if (startRow > endRow) {
                var tmp = startRow;
                startRow = endRow;
                endRow = tmp;
            }
            if (startRow >= helper.dataLength) startRow = helper.dataLength - 1;
            if (endRow >= helper.dataLength) endRow = helper.dataLength - 1;
            _adDeviceSelectRow = startRow;
            _adDeviceSelectEndRow = endRow;
            if (typeof helper.scheduleRightPane === 'function') {
                helper.scheduleRightPane(startRow);
            } else {
                helper._pendingRow = startRow;
            }
        };

        // 右侧表加载（jspAttachProtocolSheet 的 reloadFn，mouseup 收口时调用）
        helper.loadRightPane = function (startRow) {
            if (!helper.hasData()) return;
            var row = parseInt(startRow, 10);
            if (isNaN(row) || row < 0) row = 0;
            if (row >= helper.dataLength) row = helper.dataLength - 1;
            helper._selectedRow = row;
            var recordId = helper.getValue(row, 'id');
            var specificType = helper.getValue(row, 'specificType');
            var name = helper.getValue(row, 'name');
            _adSelectedDeviceId = recordId;
            _adCurrentDeviceName = name;
            _adCurrentSpecificType = specificType === '' ? 0 : specificType;
            CreateAndLoadAuxiliaryDeviceDetailsTable(recordId === '' ? 0 : recordId,
                specificType === '' ? 0 : specificType, name);
        };

        helper.focusCell = function (row, prop) {
            if (!helper.sheet) return;
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined) return;
            try {
                helper.sheet.updateSelectionFromCoords(idx, parseInt(row, 10));
            } catch (e) {}
        };

        helper.bindEvents = function (element) {
            $(element).off('.jspAdMainSelect');
            if (!element.__jspAdHeaderListenersBound) {
                element.__jspAdHeaderListenersBound = true;
                element.addEventListener('mousedown', function (e) {
                    var node = e.target;
                    var inThead = false;
                    while (node && node !== element) {
                        if (node.tagName && String(node.tagName).toLowerCase() === 'thead') {
                            inThead = true;
                            break;
                        }
                        node = node.parentNode;
                    }
                    var st = element.__jspActiveState;
                    var h = (st && st.helper) ? st.helper : helper;
                    if (inThead) {
                        h._headerMouseDown = true;
                        h.clearSelectionInfo();
                    } else {
                        h._mouseDown = true;
                    }
                }, true);
            }
            if (!document.__jspAdHeaderHelpers) {
                document.__jspAdHeaderHelpers = [];
            }
            if (document.__jspAdHeaderHelpers.indexOf(helper) < 0) {
                document.__jspAdHeaderHelpers.push(helper);
            }
            if (!document.__jspAdHeaderMouseUpBound) {
                document.__jspAdHeaderMouseUpBound = true;
                document.addEventListener('mouseup', function () {
                    setTimeout(function () {
                        var arr = document.__jspAdHeaderHelpers || [];
                        for (var j = 0; j < arr.length; j++) {
                            if (arr[j]) arr[j]._headerMouseDown = false;
                        }
                    }, 0);
                }, true);
            }
            // 点击行号/单元格后保持本表焦点，避免右侧联动表初始化抢走键盘
            $(element).on('mousedown.jspAdMainSelect', 'td[data-y]', function (e) {
                if (!helper.sheet) return;
                if (!helper.sheet.edition || !helper.sheet.edition[0]) {
                    helper.focusSheet();
                }
            });
        };

        helper.createTable = function (rows) {
            $('#' + helper.divid).empty();
            helper._adFitBase = null;
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var columns = helper.buildColumns();
            var self = helper;
            helper._loading = true;
            var worksheets;
            try {
                worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    contextMenu: createAdContextMenuHandler(helper, null),
                    onload: function () {
                        if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets && worksheets.length) {
                            helper.sheet = worksheets[0];
                        }
                        if (!helper.sheet) return;
                        helper.applyFrozenColumns(helper.sheet);
                        helper.fitColumns(element.clientWidth);
                        helper.applyStyles();
                    },
                    onbeforechange: function (instance, cell, x, y, value) {
                        if (helper._loading || helper._silent) return value;
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        if (helper.isCellReadOnly(colIdx, rowIdx)) {
                            return instance.getValueFromCoords(colIdx, rowIdx);
                        }
                        return value;
                    },
                    onchange: function (instance, cell, x, y, value, oldValue) {
                        if (helper._loading || helper._silent) return;
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        if (isNaN(colIdx) || isNaN(rowIdx) || colIdx < 0 || rowIdx < 0) return;
                        var nv = helper.normalize(value);
                        var ov = helper.normalize(oldValue);
                        if (String(nv) === String(ov)) {
                            helper.applyStyles();
                            return;
                        }
                        var idIdx = helper.fieldToIndex['id'];
                        var id = helper.normalize(instance.getValueFromCoords(idIdx, rowIdx));
                        if (id !== '' && parseInt(id, 10) > 0) {
                            var rowData = helper.getRowData(rowIdx);
                            var record = {};
                            for (var j = 0; j < self.fields.length; j++) {
                                record[self.fields[j]] = helper.normalize(rowData[j]);
                            }
                            self.updateExpressCount(record);
                        }
                        helper.applyStyles();
                    },
                    onselection: function (instance, x1, y1, x2, y2) {
                        if (helper._headerMouseDown) {
                            helper.clearSelectionInfo();
                            return;
                        }
                        if (y1 === null || y1 === undefined || y2 === null || y2 === undefined) {
                            helper.clearSelectionInfo();
                            return;
                        }
                        var r1 = parseInt(y1, 10);
                        var r2 = parseInt(y2, 10);
                        if (isNaN(r1) || isNaN(r2) || r1 < 0 || r2 < 0) {
                            helper.clearSelectionInfo();
                            return;
                        }
                        helper.handleSelection(Math.min(r1, r2), Math.max(r1, r2));
                    },
                    worksheets: [{
                        data: rows,
                        columns: columns,
                        defaultRowHeight: 23,
                        freezeColumns: 0,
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
            } finally {
                helper._loading = false;
            }
            helper.sheet = (worksheets && worksheets[0]) ? worksheets[0] : helper.sheet;
            jspAttachProtocolSheet(helper, element, helper.sheet, function (row) {
                helper.loadRightPane(row);
            });
            helper.bindEvents(element);
            bindAdTooltip(helper, element, function (e, $td, x, y) {
                if (e.buttons === 1 && helper.hasData()) {
                    if (y >= 0 && y < helper.dataLength) {
                        _adDeviceSelectEndRow = y;
                    }
                }
            });
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            var rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.showRow(0);
                    helper.sheet.setData(rows);
                } finally {
                    helper._loading = false;
                }
            }
            helper.syncEmptyRow();
            helper.applyStyles();
            helper.fitColumns();
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._mouseDown = false;
            helper._pendingRow = null;
            helper._selectedRow = null;
            helper._headerMouseDown = false;
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspAdMainSelect').off('.jspAdTip');
            unbindAdFitResize(helper);
            if (document.__jspAdHeaderHelpers) {
                var idx = document.__jspAdHeaderHelpers.indexOf(helper);
                if (idx >= 0) document.__jspAdHeaderHelpers.splice(idx, 1);
            }
            detachAdSheetRegistry(helper);
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        helper.insertExpressCount = function () {
            var idsdata = helper.getColumnData(0);
            for (var i = 0; i < idsdata.length; i++) {
                // jspreadsheet 空单元格为 ''（原库空值为 null），统一按未保存的新行处理
                if (idsdata[i] == null || idsdata[i] === '' || idsdata[i] < 0) {
                    var rowdata = helper.getRowData(i);
                    if (rowdata != null) {
                        var record = {};
                        for (var j = 0; j < helper.fields.length; j++) {
                            record[helper.fields[j]] = helper.normalize(rowdata[j]);
                        }
                        if (!isNotVal(record.name)) continue;
                        helper.insertlist.push(record);
                    }
                }
            }
            if (helper.insertlist.length != 0) {
                helper.AllData.insertlist = helper.insertlist;
            }
        };

        helper.delExpressCount = function (ids) {
            for (var i = 0; i < ids.length; i++) {
                if (ids[i] != null) helper.delidslist.push(ids[i]);
            }
            helper.AllData.delidslist = helper.delidslist;
        };

        helper.updateExpressCount = function (data) {
            if (!data || JSON.stringify(data) == "{}") return;
            var flag = true;
            for (var i = 0; i < helper.updatelist.length; i++) {
                if (String(helper.updatelist[i].id) === String(data.id)) {
                    flag = false;
                    helper.updatelist[i] = data;
                    break;
                }
            }
            if (flag) helper.updatelist.push(data);
            helper.AllData.updatelist = helper.updatelist;
        };

        helper.screening = function () {
            if (helper.updatelist.length != 0 && helper.delidslist.length != 0) {
                for (var i = 0; i < helper.delidslist.length; i++) {
                    for (var j = helper.updatelist.length - 1; j >= 0; j--) {
                        if (helper.updatelist[j].id == helper.delidslist[i]) {
                            helper.updatelist.splice(j, 1);
                        }
                    }
                }
                helper.AllData.updatelist = helper.updatelist;
            }
        };

        helper.saveData = function () {
            var R = _loginUserLanguageResource;
            if (helper.sheet == null) {
                mini.alert(R.noDataChange, R.tip);
                return;
            }
            var now = new Date().getTime();
            if (helper._saving && (now - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = now;

            if (!helper.hasData()) {
                helper._saving = false;
                helper._savingAt = 0;
                mini.alert(R.noDataChange, R.tip);
                return;
            }

            helper.insertExpressCount();

            var auxiliaryDeviceSpecificType = 0;
            var rb = mini.get('AuxiliaryDeviceSpecificType_Id');
            if (rb) {
                auxiliaryDeviceSpecificType = parseInt(rb.getValue()) || 0;
            }

            var DeviceSelectRow = _adDeviceSelectRow;
            var selectedRow = parseInt(DeviceSelectRow, 10);
            var deviceId = '';
            if (isNotVal(DeviceSelectRow) && !isNaN(selectedRow) && selectedRow >= 0
                    && selectedRow < helper.dataLength) {
                deviceId = helper.getValue(selectedRow, 'id');
            }

            var detailsSaveDataJson = '';
            if (deviceId !== '' && parseInt(deviceId, 10) > 0) {
                var currentDetailType = parseInt(auxiliaryDeviceSpecificType, 10);
                if (isNaN(currentDetailType)) currentDetailType = 0;
                var loadedDetailType = parseInt(_adDetailsLoadedSpecificType, 10);
                if (isNaN(loadedDetailType)) loadedDetailType = -1;
                var currentDeviceIdStr = String(deviceId == null ? '' : deviceId).replace(/^\s+|\s+$/g, '');
                var loadedDeviceIdStr = String(_adDetailsLoadedDeviceId == null ? '' : _adDetailsLoadedDeviceId).replace(/^\s+|\s+$/g, '');
                // 详细信息表尚未按当前设备/类型加载完成时不允许保存，避免提交旧表或空表覆盖详情
                if (auxiliaryDeviceDetailsJspreadsheetHelper == null
                        || auxiliaryDeviceDetailsJspreadsheetHelper.sheet == null
                        || _adDetailsPending
                        || loadedDeviceIdStr !== currentDeviceIdStr
                        || loadedDetailType !== currentDetailType) {
                    helper._saving = false;
                    helper._savingAt = 0;
                    mini.alert(R.loadingData, R.tip);
                    return;
                }

                var auxiliaryDeviceDetailsSaveData = {};
                auxiliaryDeviceDetailsSaveData.deviceId = parseInt(deviceId, 10);
                auxiliaryDeviceDetailsSaveData.auxiliaryDeviceSpecificType = auxiliaryDeviceSpecificType;
                auxiliaryDeviceDetailsSaveData.auxiliaryDeviceDetailsList = [];

                var detailsData = auxiliaryDeviceDetailsJspreadsheetHelper.getData();
                var detailsNormalize = auxiliaryDeviceDetailsJspreadsheetHelper.normalize;
                for (var index = 0; index < detailsData.length; index++) {
                    var itemName = detailsNormalize(detailsData[index][1]);
                    if (isNotVal(itemName)) {
                        var itemValue = isNotVal(detailsNormalize(detailsData[index][2]))
                            ? String(detailsNormalize(detailsData[index][2])) : "";
                        var itemUnit = isNotVal(detailsNormalize(detailsData[index][3]))
                            ? String(detailsNormalize(detailsData[index][3])) : "";
                        var itemCode = isNotVal(detailsNormalize(detailsData[index][4]))
                            ? String(detailsNormalize(detailsData[index][4])) : "";

                        if (auxiliaryDeviceSpecificType == 1 && itemCode.toUpperCase() == 'structureType'.toUpperCase()) {
                            if (itemValue == R.pumpingUnitStructureType1) itemValue = '1';
                            else if (itemValue == R.pumpingUnitStructureType2) itemValue = '2';
                            else if (itemValue == R.pumpingUnitStructureType3) itemValue = '3';
                        } else if (auxiliaryDeviceSpecificType == 1 && itemCode.toUpperCase() == 'crankRotationDirection'.toUpperCase()) {
                            if (itemValue == R.clockwise) itemValue = 'Clockwise';
                            else if (itemValue == R.anticlockwise) itemValue = 'Anticlockwise';
                            else itemValue = '';
                        }

                        var detailItem = {};
                        detailItem.deviceId = parseInt(deviceId, 10);
                        detailItem.itemName = String(itemName);
                        detailItem.itemValue = itemValue;
                        detailItem.itemUnit = itemUnit;
                        detailItem.itemCode = itemCode;
                        auxiliaryDeviceDetailsSaveData.auxiliaryDeviceDetailsList.push(detailItem);
                    }
                }
                detailsSaveDataJson = JSON.stringify(auxiliaryDeviceDetailsSaveData);
            }

            var deviceType = getAdCurrentDeviceType();
            var maskEl = 'AuxiliaryDeviceTableDiv_id';
            mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: R.submittingData });

            $.ajax({
                url: context + '/wellInformationManagerController/saveAuxiliaryDeviceHandsontableData',
                type: 'POST',
                data: {
                    deviceId: deviceId,
                    auxiliaryDeviceSpecificType: auxiliaryDeviceSpecificType,
                    data: JSON.stringify(helper.AllData),
                    deviceType: deviceType,
                    auxiliaryDeviceDetailsSaveData: detailsSaveDataJson
                },
                dataType: 'json',
                success: function (rdata) {
                    mini.unmask(maskEl);
                    helper._saving = false;
                    helper._savingAt = 0;
                    if (rdata && rdata.success) {
                        var saveInfo = R.savedSuccessfully;
                        if (rdata.collisionCount > 0) {
                            saveInfo = R.savedSuccessfully + ':' + rdata.successCount + ','
                                + R.saveFailed + ':<font color="red">' + rdata.collisionCount + '</font>';
                            for (var i = 0; i < rdata.list.length; i++) {
                                saveInfo += '<br/><font color="red"> ' + rdata.list[i] + '</font>';
                            }
                        }
                        helper.clearContainer();
                        mini.alert(saveInfo, R.tip);
                        CreateAndLoadAuxiliaryDeviceInfoTable(true);
                    } else {
                        mini.alert('<font color=red>' + R.saveFailed + '</font>', R.tip);
                    }
                },
                error: function () {
                    mini.unmask(maskEl);
                    helper._saving = false;
                    helper._savingAt = 0;
                    mini.alert(R.requestFailed, R.tip);
                    helper.clearContainer();
                }
            });
        };

        helper.clearContainer = function () {
            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];
            helper.editNameList = [];
        };

        return helper;
    }
};

// ================================================================
// 新增 / 删除 / 保存 / 批量 / 导出
// ================================================================
function onAdAddDevice() {
    if (parseInt(_adModuleRight.editFlag) != 1) return;

    var deviceType = getAdCurrentDeviceType();

    mini.open({
        title: _loginUserLanguageResource.addDevice,
        url: context + '/miniui-app/modules/auxiliarydevice/auxiliaryDeviceAddWindow.jsp',
        width: 400,
        height: 380,
        modal: true,
        allowResize: true,
        maxable: false,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;

            contentWindow.setData({
                deviceType: deviceType
            });

            contentWindow._parentRefreshDeviceList = function () {
                CreateAndLoadAuxiliaryDeviceInfoTable(true);
            };
        }
    });
}

//================================================================
//删除辅件设备
//================================================================
function onAdDelDevice() {
    var R = _loginUserLanguageResource;
    if (parseInt(_adModuleRight.editFlag) != 1) return;
    if (auxiliaryDeviceInfoJspreadsheetHelper == null || !auxiliaryDeviceInfoJspreadsheetHelper.hasData()) {
        mini.alert(R.checkOne, R.tip);
        return;
    }
    var now = new Date().getTime();
    if (auxiliaryDeviceInfoJspreadsheetHelper._saving
            && (now - auxiliaryDeviceInfoJspreadsheetHelper._savingAt) < 30000) {
        return;
    }

    var startRow = _adDeviceSelectRow;
    var endRow   = _adDeviceSelectEndRow;

    if (startRow === '' || endRow === ''
        || startRow == undefined || endRow == undefined) {
        mini.alert(R.checkOne, R.tip);
        return;
    }

    startRow = parseInt(startRow, 10);
    endRow = parseInt(endRow, 10);
    if (isNaN(startRow) || isNaN(endRow) || startRow < 0 || endRow < 0
            || startRow >= auxiliaryDeviceInfoJspreadsheetHelper.dataLength
            || endRow >= auxiliaryDeviceInfoJspreadsheetHelper.dataLength) {
        mini.alert(R.checkOne, R.tip);
        return;
    }
    if (startRow > endRow) {
        var t = startRow; startRow = endRow; endRow = t;
    }

    var delidslist = [];
    var delDeviceNameList = [];
    var delManufacturerList = [];
    var delModelList = [];

    for (var i = startRow; i <= endRow; i++) {
        var deviceId     = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'id');
        var name         = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'name');
        var manufacturer = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'manufacturer');
        var model        = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'model');
        if (deviceId !== '' && deviceId != null && parseInt(deviceId, 10) > 0
                && delidslist.indexOf(String(deviceId)) < 0) {
            delidslist.push(String(deviceId));
            delDeviceNameList.push(name);
            delManufacturerList.push(manufacturer);
            delModelList.push(model);
        }
    }

    if (delidslist.length === 0) {
        mini.alert(R.checkOne, R.tip);
        return;
    }

    var deleteInfo = R.confirmDelete;
    if (delidslist.length === 1) {
        deleteInfo =
            R.deviceName + ":<font color=red>" + delDeviceNameList[0] + "</font>" +
            "</br>" + R.manufacturer + ":<font color=red>" + delManufacturerList[0] + "</font>" +
            "</br>" + R.model + ":<font color=red>" + delModelList[0] + "</font>" +
            "</br>" + R.confirmDelete;
    } else {
        deleteInfo =
            R.sparseRecordCount + ":<font color=red>" + delidslist.length + "</font>" +
            "</br>" + R.confirmDelete;
    }

    mini.confirm(deleteInfo, R.tip, function (action) {
        if (action !== 'ok') return;

        var saveData = {
            updatelist: [],
            insertlist: [],
            delidslist: delidslist
        };

        var deviceType = getAdCurrentDeviceType();
        auxiliaryDeviceInfoJspreadsheetHelper._saving = true;
        auxiliaryDeviceInfoJspreadsheetHelper._savingAt = new Date().getTime();

        mini.mask({ el: 'AuxiliaryDeviceTableDiv_id', cls: 'mini-mask-loading', html: R.submittingData });

        $.ajax({
            url: context + '/wellInformationManagerController/saveAuxiliaryDeviceHandsontableData',
            type: 'POST',
            data: {
                data: JSON.stringify(saveData),
                deviceType: deviceType
            },
            dataType: 'json',
            success: function (rdata) {
                mini.unmask('AuxiliaryDeviceTableDiv_id');
                auxiliaryDeviceInfoJspreadsheetHelper._saving = false;
                auxiliaryDeviceInfoJspreadsheetHelper._savingAt = 0;
                if (rdata && rdata.success) {
                    mini.alert(R.deleteSuccessfully, R.tip);
                    auxiliaryDeviceInfoJspreadsheetHelper.clearContainer();
                    _adDeviceSelectRow = '';
                    _adDeviceSelectEndRow = '';
                    CreateAndLoadAuxiliaryDeviceInfoTable(true);
                } else {
                    mini.alert('<font color=red>' + R.saveFailed + '</font>', R.tip);
                }
            },
            error: function () {
                mini.unmask('AuxiliaryDeviceTableDiv_id');
                auxiliaryDeviceInfoJspreadsheetHelper._saving = false;
                auxiliaryDeviceInfoJspreadsheetHelper._savingAt = 0;
                mini.alert(R.requestFailed, R.tip);
                auxiliaryDeviceInfoJspreadsheetHelper.clearContainer();
            }
        });
    });
}

//================================================================
//保存（设备列表 + 详细信息）
//================================================================
function onAdSaveDevice() {
    if (parseInt(_adModuleRight.editFlag) != 1) return;
    if (!auxiliaryDeviceInfoJspreadsheetHelper) return;

    auxiliaryDeviceInfoJspreadsheetHelper.saveData();

    onAdSavePRTF();
}

//================================================================
//保存 PRTF
//================================================================
function onAdSavePRTF() {
    if (parseInt(_adModuleRight.editFlag) != 1) return;
    if (auxiliaryDevicePRTFJspreadsheetHelper != null
        && auxiliaryDevicePRTFJspreadsheetHelper.sheet != null) {
        auxiliaryDevicePRTFJspreadsheetHelper.saveData();
    }
}

//================================================================
//批量添加辅件设备
//================================================================
function onAdBatchAddDevice() {
    if (parseInt(_adModuleRight.editFlag) != 1) return;

    var deviceType = getAdCurrentDeviceType();
    var dictDeviceType = deviceType;
    if (dictDeviceType && dictDeviceType.indexOf(',') > -1) {
        dictDeviceType = dictDeviceType.split(',')[0];
    }

    // 组织信息
    var orgId = window.parent && window.parent.getSelectOrgNodeId ? window.parent.getSelectOrgNodeId() : '';
    var orgName = window.parent && window.parent.getSelectOrgNodePath ? window.parent.getSelectOrgNodePath() : '';

    mini.open({
        title: _loginUserLanguageResource.batchAdd,
        url: context + '/miniui-app/modules/auxiliarydevice/batchAddAuxiliaryDeviceWindow.jsp',
        width: 1200,
        height: 600,
        modal: true,
        allowResize: true,
        maxable: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;

            contentWindow.setData({
                orgId: orgId,
                orgName: orgName,
                deviceType: deviceType,
                dictDeviceType: dictDeviceType
            });

            // 刷新主列表回调
            contentWindow._parentRefreshDeviceList = function () {
                CreateAndLoadAuxiliaryDeviceInfoTable(true);
            };

            // 由主页面打开冲突窗口
            contentWindow._parentOpenCollisionWindow = function (rdata, deviceType, orgId) {
                openBatchAddAuxiliaryDeviceCollisionWindow(rdata, deviceType, orgId);
            };
        }
    });
}

//================================================================
//打开批量添加辅件设备的覆盖数据窗口
//================================================================
function openBatchAddAuxiliaryDeviceCollisionWindow(rdata, deviceType, orgId) {
    mini.open({
        title: _loginUserLanguageResource.exceptionData,
        url: context + '/miniui-app/modules/auxiliarydevice/batchAddAuxiliaryDeviceCollisionDataWindow.jsp',
        width: 1400,
        height: 600,
        modal: true,
        allowResize: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;

            contentWindow.setData({
                result: rdata,
                deviceType: deviceType,
                orgId: orgId
            });

            contentWindow._parentRefreshDeviceList = function () {
                CreateAndLoadAuxiliaryDeviceInfoTable(true);
            };
        }
    });
}

//================================================================
//辅件设备完整数据导出
//================================================================
function onAdExportDevice() {
    if (parseInt(_adModuleRight.editFlag) != 1) return;

    // 组织 ID（父窗口）
    var leftOrgId = window.parent && window.parent.mini
        ? window.parent.mini.get('leftOrg_Id').getValue()
        : '';

    // 当前设备类型
    var deviceType = getAdCurrentDeviceType();

    // 国际化文件名
    var fileName = _loginUserLanguageResource.auxiliaryDdeviceExportFileName;

    var url = context + '/wellInformationManagerController/exportAuxiliaryDeviceCompleteData';

    var timestamp = new Date().getTime();
    var key = 'exportAuxiliaryDeviceCompleteData' + deviceType + '_' + timestamp;
    var maskPanelId = 'auxiliaryDevicePanel';

    var param = '&orgId=' + leftOrgId
        + '&deviceType=' + deviceType
        + '&recordCount=10000'
        + '&fileName=' + URLencode(URLencode(fileName))
        + '&key=' + key;

    exportDataMask(key, maskPanelId, _loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

// ================================================================
// 类型切换（抽油机 / 无）
// ================================================================
function onAdSpecificTypeChanged(e) {
    if (_adSpecificTypeInitializing) return;

    var type = parseInt(e && e.value != null ? e.value : 0);
    if (isNaN(type)) type = 0;

    // 显示/隐藏 PRTF 面板
    var splitter = mini.get('adRightSplitter');
    if (splitter) {
        if (type === 1) splitter.showPane(2);
        else splitter.hidePane(2);
    }

    // 从设备列表当前选中行取 deviceId / name
    var deviceId = _adSelectedDeviceId;
    var name = _adCurrentDeviceName;
    var selectRow = _adDeviceSelectRow;
    if (auxiliaryDeviceInfoJspreadsheetHelper != null
            && auxiliaryDeviceInfoJspreadsheetHelper.sheet != null
            && auxiliaryDeviceInfoJspreadsheetHelper.hasData()) {
        var row = parseInt(selectRow, 10);
        if (!isNaN(row) && row >= 0 && row < auxiliaryDeviceInfoJspreadsheetHelper.dataLength) {
            if (!deviceId || deviceId <= 0) {
                deviceId = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'id');
                name = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'name');
            }
            // 前端同步隐藏 specificType，避免切换行后类型回跳（落库仍由保存请求更新）
            auxiliaryDeviceInfoJspreadsheetHelper.setValueSilent(row, 'specificType', String(type));
        }
    }
    _adCurrentSpecificType = type;
    if (!deviceId || deviceId <= 0) return;

    // 详情 + PRTF 一起按新类型重载（清空冲程下拉框在 loadAdRightPanes 内处理）
    loadAdRightPanes(deviceId, type, name);
}

// ================================================================
// 冲程下拉框切换
// ================================================================
function onAdPRTFStrokeChanged(e) {
    if (_adPRTFStrokeInitializing) return;

    var deviceId = _adSelectedDeviceId;
    var name     = _adCurrentDeviceName;
    if (!deviceId || deviceId <= 0) return;

    CreateAndLoadPumpingUnitPTFTable(deviceId, name);
}

//================================================================
//清空右侧内容（设备详情 + PRTF）
//触发场景：左侧列表无记录 / 切换一级标签 / 取消选中 / 删除后重载
//================================================================
function clearAdRightSide() {
    var R = _loginUserLanguageResource;

    // 丢弃在途请求，避免旧响应回写
    _adDetailsLoadSeq++;
    _adPRTFLoadSeq++;
    _adDetailsPending = false;
    _adDetailsLoadedDeviceId = '';
    _adDetailsLoadedSpecificType = -1;

    // 1) 重置设备上下文
    _adSelectedDeviceId    = 0;
    _adCurrentDeviceName   = '';
    _adCurrentSpecificType = 0;

    // 2) 类型单选强制回到「无」，加标志位避免触发 onvaluechanged
    var rb = mini.get('AuxiliaryDeviceSpecificType_Id');
    if (rb) {
        _adSpecificTypeInitializing = true;
        try { rb.setValue(0); } finally { _adSpecificTypeInitializing = false; }
    }

    // 3) 隐藏 PRTF 面板（右 splitter 的 pane 2）
    var splitter = mini.get('adRightSplitter');
    if (splitter) {
        splitter.hidePane(2);
    }

    // 4) 清空冲程下拉框
    var combo = mini.get('AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id');
    if (combo) {
        _adPRTFStrokeInitializing = true;
        try {
            combo.setData([]);
            combo.setValue('');
        } finally {
            _adPRTFStrokeInitializing = false;
        }
    }

    // 5) 面板标题重置（不带设备名）
    var detailsPanel = mini.get('auxiliaryDeviceDetailsPanel');
    if (detailsPanel && R.detailedInformation) {
        detailsPanel.setTitle(R.detailedInformation);
    }
    var prtfPanel = mini.get('auxiliaryDevicePRTFPanel');
    if (prtfPanel && R.pumpingUnitPRTF) {
        prtfPanel.setTitle(R.pumpingUnitPRTF);
    }

    // 清掉可能挂着的遮罩
    try { mini.unmask('auxiliaryDeviceDetailsPanel'); } catch (e) {}
    try { mini.unmask('AuxiliaryDevicePumpingUnitPRTFTableDiv_id'); } catch (e2) {}

    // 6) 清空详情表（保留控件，只清空数据）
    if (auxiliaryDeviceDetailsJspreadsheetHelper != null
        && auxiliaryDeviceDetailsJspreadsheetHelper.sheet != null) {
        auxiliaryDeviceDetailsJspreadsheetHelper.loadData([]);
    }

    // 7) 销毁 PRTF 表（隐藏时同步销毁，避免主表保存误触发其校验）
    if (auxiliaryDevicePRTFJspreadsheetHelper != null) {
        auxiliaryDevicePRTFJspreadsheetHelper.destroy();
        auxiliaryDevicePRTFJspreadsheetHelper = null;
    }
}

//================================================================
//中间层：根据设备类型加载详情 / PRTF
//================================================================
function CreateAndLoadAuxiliaryDeviceDetailsTable(deviceId, specificType, name) {
    // ★ 无设备 → 右侧整体清空，直接返回
    if (!deviceId || parseInt(deviceId) <= 0) {
        clearAdRightSide();
        return;
    }

    var rb = mini.get('AuxiliaryDeviceSpecificType_Id');
    var currentType = rb ? (parseInt(rb.getValue()) || 0) : 0;
    var targetType  = parseInt(specificType);
    if (isNaN(targetType)) targetType = 0;

    if (targetType != currentType) {
        if (rb) {
            _adSpecificTypeInitializing = true;
            try { rb.setValue(targetType); } finally { _adSpecificTypeInitializing = false; }
        }
        var splitter = mini.get('adRightSplitter');
        if (splitter) {
            if (targetType === 1) splitter.showPane(2);
            else splitter.hidePane(2);
        }
    }

    loadAdRightPanes(deviceId, targetType, name);
}

function loadAdRightPanes(deviceId, specificType, name) {
    var targetType = parseInt(specificType);
    if (isNaN(targetType)) targetType = 0;

    CreateAuxiliaryDeviceDetailsTable(deviceId, name, targetType);

    // 清空冲程下拉框（加标志位避免触发 onvaluechanged）
    var combo = mini.get('AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id');
    if (combo) {
        _adPRTFStrokeInitializing = true;
        try {
            combo.setData([]);
            combo.setValue('');
        } finally {
            _adPRTFStrokeInitializing = false;
        }
    }

    CreateAndLoadPumpingUnitPTFTable(deviceId, name, targetType);
}

//================================================================
//详细信息表
//================================================================
function CreateAuxiliaryDeviceDetailsTable(deviceId, name, specificType) {
    var R = _loginUserLanguageResource;
    var rb = mini.get('AuxiliaryDeviceSpecificType_Id');
    var targetType = parseInt(specificType);
    if (isNaN(targetType)) targetType = rb ? (parseInt(rb.getValue()) || 0) : 0;

    // 面板标题（带设备名）
    var showInfo = R.detailedInformation;
    if (isNotVal(name)) {
        showInfo = '【<font color=red>' + name + '</font>】' + showInfo;
    }
    var detailsPanel = mini.get('auxiliaryDeviceDetailsPanel');
    if (detailsPanel) detailsPanel.setTitle(showInfo);

    if (!document.getElementById('AuxiliaryDeviceDetailsTableDiv_id')) return;

    var seq = ++_adDetailsLoadSeq;
    _adDetailsPending = true;
    _adDetailsLoadedDeviceId = '';
    _adDetailsLoadedSpecificType = -1;

    // 切换类型时列的配置（下拉/文本）不同，立即销毁旧表，避免旧数据错配
    if (auxiliaryDeviceDetailsJspreadsheetHelper != null
            && auxiliaryDeviceDetailsJspreadsheetHelper.specificType !== targetType) {
        auxiliaryDeviceDetailsJspreadsheetHelper.destroy();
        auxiliaryDeviceDetailsJspreadsheetHelper = null;
    }

    var maskEl = 'auxiliaryDeviceDetailsPanel';
    mini.mask({
        el: maskEl,
        cls: 'mini-mask-loading',
        html: R.loadingData
    });

    $.ajax({
        method: 'POST',
        url: context + '/wellInformationManagerController/getAuxiliaryDeviceDetailsInfo',
        data: {
            deviceId: deviceId,
            auxiliaryDeviceSpecificType: targetType
        },
        dataType: 'json',
        success: function (result) {
            if (seq !== _adDetailsLoadSeq) return;
            mini.unmask(maskEl);
            if (!document.getElementById('AuxiliaryDeviceDetailsTableDiv_id')) {
                _adDetailsPending = false;
                return;
            }
            try {
                result = result || {};
                if (auxiliaryDeviceDetailsJspreadsheetHelper == null
                        || auxiliaryDeviceDetailsJspreadsheetHelper.specificType !== targetType) {
                    if (auxiliaryDeviceDetailsJspreadsheetHelper != null) {
                        auxiliaryDeviceDetailsJspreadsheetHelper.destroy();
                    }
                    auxiliaryDeviceDetailsJspreadsheetHelper = AuxiliaryDeviceDetailsJspreadsheetHelper.createNew("AuxiliaryDeviceDetailsTableDiv_id");
                    auxiliaryDeviceDetailsJspreadsheetHelper.specificType = targetType;
                }
                var rows = result.totalRoot || [];
                if (rows.length == 0) {
                    rows = [];
                    for (var i = 0; i < 20; i++) rows.push({});
                }
                auxiliaryDeviceDetailsJspreadsheetHelper.loadData(rows);
                _adDetailsPending = false;
                _adDetailsLoadedDeviceId = String(deviceId == null ? '' : deviceId);
                _adDetailsLoadedSpecificType = targetType;
                restoreAdMainSheetCurrent();
            } catch (err) {
                _adDetailsPending = false;
                _adDetailsLoadedDeviceId = '';
                _adDetailsLoadedSpecificType = -1;
            }
        },
        error: function () {
            if (seq !== _adDetailsLoadSeq) return;
            mini.unmask(maskEl);
            _adDetailsPending = false;
            _adDetailsLoadedDeviceId = '';
            _adDetailsLoadedSpecificType = -1;
            mini.alert(R.ajaxError, R.error);
        }
    });
}

var AuxiliaryDeviceDetailsJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.specificType = 0;
        helper.dataLength = 0;
        helper._loading = false;
        helper._styleTimer = null;
        helper.fields = ['id', 'itemName', 'itemValue', 'itemUnit', 'itemCode'];
        helper.fieldToIndex = {};
        for (var i = 0; i < helper.fields.length; i++) {
            helper.fieldToIndex[helper.fields[i].toLowerCase()] = i;
        }
        var R = _loginUserLanguageResource;
        helper.colHeaders = [
            R.idx,
            R.variable,
            R.value,
            R.unit,
            'itemCode'
        ];
        helper.columns = [];

        helper.normalize = function (v) {
            if (v === '\u00A0') return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function (row) {
                return row.map(function (cell) { return helper.normalize(cell); });
            });
        };
        helper.getRowData = function (row) {
            var d = helper.getData();
            return d[parseInt(row, 10)] || [];
        };
        helper.getValue = function (row, prop) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return '';
            return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
        };
        helper.isEditMode = function () {
            return getAdEditFlag() === 1;
        };
        helper.isDropdownRow = function (y) {
            if (helper.specificType !== 1) return false;
            var row = parseInt(y, 10);
            return row === 0 || row === 2;
        };
        helper.getOptionsForRow = function (y) {
            if (helper.specificType !== 1) return [];
            var row = parseInt(y, 10);
            if (row === 0) {
                return [
                    R.pumpingUnitStructureType1,
                    R.pumpingUnitStructureType2,
                    R.pumpingUnitStructureType3
                ];
            }
            if (row === 2) {
                return [
                    R.clockwise,
                    R.anticlockwise
                ];
            }
            return [];
        };
        helper.getAllOptions = function () {
            var arr = [];
            var groups = [
                [R.pumpingUnitStructureType1, R.pumpingUnitStructureType2, R.pumpingUnitStructureType3],
                [R.clockwise, R.anticlockwise]
            ];
            for (var i = 0; i < groups.length; i++) {
                for (var j = 0; j < groups[i].length; j++) {
                    if (groups[i][j] !== undefined && groups[i][j] !== null
                            && String(groups[i][j]) !== ''
                            && arr.indexOf(String(groups[i][j])) < 0) {
                        arr.push(String(groups[i][j]));
                    }
                }
            }
            if (arr.length === 0) arr.push('\u00A0');
            return arr;
        };
        helper.isCellReadOnly = function (col, row) {
            col = parseInt(col, 10);
            if (!helper.isEditMode()) return true;
            if (helper.specificType === 1) {
                if (col !== 2) return true;
                return false;
            }
            // specificType=0：隐藏列不可改，其余可见列（变量/值/单位）可编辑
            if (col === 0 || col === 4) return true;
            return false;
        };
        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitAdJspColumns(helper, helper.sheet, containerWidth);
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var edit = helper.isEditMode();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', '#000000', 'important');
                        }
                        var ro = helper.isCellReadOnly(c, r);
                        var bg = '';
                        if (!edit) {
                            bg = (c !== 2) ? 'rgb(245, 245, 245)' : '';
                        } else if (helper.specificType === 1) {
                            bg = (c !== 2) ? 'rgb(245, 245, 245)' : '';
                        } else {
                            bg = '';
                        }
                        if (helper.specificType === 1 && c === 2) {
                            if (edit && helper.isDropdownRow(r)) {
                                el.classList.remove('readonly');
                                el.classList.add('jss_dropdown');
                            } else {
                                el.classList.add('readonly');
                                el.classList.remove('jss_dropdown');
                                var raw = d[r][c];
                                var show = (raw === null || raw === undefined) ? '' : String(raw);
                                if (show === '\u00A0') show = '';
                                if (el.textContent !== show) el.textContent = show;
                            }
                        } else {
                            if (ro) el.classList.add('readonly');
                            else el.classList.remove('readonly');
                            if (helper.specificType === 1) el.classList.remove('jss_dropdown');
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 80);
        };

        helper.buildColumns = function () {
            var isEdit = helper.isEditMode();
            var columns = [];
            columns.push({
                type: 'hidden', title: helper.colHeaders[0], width: 0, readOnly: true
            });
            columns.push({
                type: 'text',
                title: helper.colHeaders[1],
                width: 120,
                readOnly: !isEdit || helper.specificType === 1
            });
            if (helper.specificType === 1) {
                columns.push({
                    type: 'dropdown',
                    title: helper.colHeaders[2],
                    width: 120,
                    readOnly: !isEdit,
                    autocomplete: true,
                    source: helper.getAllOptions(),
                    filter: function (element, cell, x, y, source) {
                        var opts = helper.getOptionsForRow(y);
                        return opts.length > 0 ? opts : source;
                    },
                    render: function (td, value, x, y) {
                        if (!td) return;
                        var show = (value === null || value === undefined) ? '' : String(value);
                        if (show === '\u00A0') show = '';
                        if (td.textContent !== show) td.textContent = show;
                        if (helper.isDropdownRow(y) && helper.isEditMode()) {
                            td.classList.add('jss_dropdown');
                            td.classList.remove('readonly');
                        } else {
                            td.classList.remove('jss_dropdown');
                            td.classList.add('readonly');
                        }
                    }
                });
            } else {
                columns.push({
                    type: 'text',
                    title: helper.colHeaders[2],
                    width: 120,
                    readOnly: !isEdit
                });
            }
            columns.push({
                type: 'text',
                title: helper.colHeaders[3],
                width: 80,
                readOnly: !isEdit || helper.specificType === 1
            });
            columns.push({
                type: 'hidden', title: helper.colHeaders[4], width: 0, readOnly: true
            });
            helper.columns = columns;
            return columns;
        };

        helper.to2DArray = function (data) {
            var list = data || [];
            var rows = [];
            for (var i = 0; i < list.length; i++) {
                var row = list[i] || {};
                rows.push([
                    row.id !== undefined && row.id !== null ? row.id : '',
                    row.itemName !== undefined && row.itemName !== null ? row.itemName : '',
                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '',
                    row.itemUnit !== undefined && row.itemUnit !== null ? row.itemUnit : '',
                    row.itemCode !== undefined && row.itemCode !== null ? row.itemCode : ''
                ]);
            }
            return rows;
        };

        helper.bindDetailsEvents = function (element) {
            $(element).off('.jspAdDetailsEdit');
            // specificType=1 时 col2 为下拉列，非下拉行加了 readonly 阻止原生下拉，
            // 这里用 dblclick 代理原生文本输入（结构同库内置编辑器）
            $(element).on('dblclick.jspAdDetailsEdit', 'td[data-x="2"]', function (e) {
                if (!helper.sheet || helper.specificType !== 1 || !helper.isEditMode()) return;
                var y = parseInt($(this).attr('data-y'), 10);
                var x = parseInt($(this).attr('data-x'), 10);
                if (isNaN(y) || x !== 2) return;
                if (helper.isDropdownRow(y)) return;
                var td = this;
                if ($(td).find('input.jspAdTextEditor').length > 0) return;
                var rawValue = helper.sheet.getValueFromCoords(x, y);
                if (rawValue === '\u00A0' || rawValue === null || rawValue === undefined) rawValue = '';
                var rect = td.getBoundingClientRect();
                $(td).addClass('editor').empty();
                var input = $('<input type="text" class="jspAdTextEditor" style="width:' + rect.width
                    + 'px;height:' + (rect.height - 2) + 'px;min-height:' + (rect.height - 2)
                    + 'px;font:inherit;">');
                input.val(String(rawValue));
                $(td).append(input);
                input.focus().select();
                var committed = false;
                var finish = function () {
                    if (committed) return true;
                    committed = true;
                    input.remove();
                    $(td).removeClass('editor');
                    return false;
                };
                var commit = function () {
                    var v = input.val();
                    if (finish()) return;
                    helper.sheet.setValueFromCoords(x, y, v, true);
                    helper.applyStyles();
                };
                input.on('blur', commit);
                input.on('keydown', function (ev) {
                    if (ev.keyCode === 13) {
                        ev.preventDefault();
                        commit();
                    } else if (ev.keyCode === 27) {
                        ev.preventDefault();
                        finish();
                        helper.applyStyles();
                    }
                });
            });
        };

        helper.createTable = function (rows) {
            $('#' + helper.divid).empty();
            helper._adFitBase = null;
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var columns = helper.buildColumns();
            var isEdit = helper.isEditMode();
            var rowOps = isEdit && helper.specificType !== 1;
            var self = helper;
            helper._loading = true;
            var worksheets;
            try {
                worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    contextMenu: createAdContextMenuHandler(helper, {
                        canRowOps: function () { return helper.isEditMode() && helper.specificType !== 1; }
                    }),
                    onload: function () {
                        if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets && worksheets.length) {
                            helper.sheet = worksheets[0];
                        }
                        if (!helper.sheet) return;
                        helper.fitColumns(element.clientWidth);
                        helper.applyStyles();
                    },
                    onbeforechange: function (instance, cell, x, y, value) {
                        if (helper._loading) return value;
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        if (!helper.isEditMode()) {
                            return instance.getValueFromCoords(colIdx, rowIdx);
                        }
                        if (colIdx === 0 || colIdx === 4) {
                            return instance.getValueFromCoords(colIdx, rowIdx);
                        }
                        if (helper.specificType === 1) {
                            if (colIdx !== 2) {
                                return instance.getValueFromCoords(colIdx, rowIdx);
                            }
                            if (helper.isDropdownRow(rowIdx)) {
                                var opts = helper.getOptionsForRow(rowIdx);
                                var v = helper.normalize(value);
                                if (v !== '' && opts.indexOf(String(v)) < 0) {
                                    return instance.getValueFromCoords(colIdx, rowIdx);
                                }
                            }
                        }
                        return value;
                    },
                    onchange: function (instance, cell, x, y, value, oldValue) {
                        if (helper._loading) return;
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        if (isNaN(colIdx) || isNaN(rowIdx) || colIdx < 0 || rowIdx < 0) return;
                        var nv = helper.normalize(value);
                        var ov = helper.normalize(oldValue);
                        if (String(nv) === String(ov)) return;
                        if (colIdx === 2) {
                            var itemCode = helper.getValue(rowIdx, 'itemCode');
                            if (String(itemCode) == 'stroke') {
                                var combo = mini.get('AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id');
                                if (combo) {
                                    var strokeDataArr = String(nv).split(",");
                                    var strokeCombData = [];
                                    for (var i = 0; i < strokeDataArr.length; i++) {
                                        strokeCombData.push({ boxkey: strokeDataArr[i], boxval: strokeDataArr[i] });
                                    }
                                    combo.setData(strokeCombData);
                                }
                            }
                        }
                        helper.applyStyles();
                    },
                    worksheets: [{
                        data: rows,
                        columns: columns,
                        defaultRowHeight: 23,
                        freezeColumns: 0,
                        allowInsertRow: rowOps,
                        allowManualInsertRow: false,
                        allowInsertColumn: false,
                        allowDeleteRow: rowOps,
                        allowDeleteColumn: false,
                        columnSorting: false,
                        columnResize: true,
                        rowResize: true,
                        columnDrag: false,
                        rowDrag: false
                    }]
                });
            } finally {
                helper._loading = false;
            }
            helper.sheet = (worksheets && worksheets[0]) ? worksheets[0] : helper.sheet;
            jspAttachProtocolSheet(helper, element, helper.sheet, null);
            helper.bindDetailsEvents(element);
            bindAdTooltip(helper, element);
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            var rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.setData(rows);
                } finally {
                    helper._loading = false;
                }
            }
            helper.applyStyles();
            helper.fitColumns();
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspAdDetailsEdit').off('.jspAdTip');
            unbindAdFitResize(helper);
            detachAdSheetRegistry(helper);
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        return helper;
    }
};

//================================================================
//PRTF 表
//================================================================
function CreateAndLoadPumpingUnitPTFTable(deviceId, deviceName, specificType) {
    var R = _loginUserLanguageResource;
    var rb = mini.get('AuxiliaryDeviceSpecificType_Id');
    var targetType = parseInt(specificType);
    if (isNaN(targetType)) {
        targetType = rb ? (parseInt(rb.getValue()) || 0) : 0;
    }

    if (auxiliaryDevicePRTFJspreadsheetHelper != null) {
        auxiliaryDevicePRTFJspreadsheetHelper.destroy();
        auxiliaryDevicePRTFJspreadsheetHelper = null;
    }
    var seq = ++_adPRTFLoadSeq;

    // 上一次请求遗留的遮罩先清掉，避免新请求切换成"无"或异常时遮罩一直挂着
    try { mini.unmask('AuxiliaryDevicePumpingUnitPRTFTableDiv_id'); } catch (e) {}

    var splitter = mini.get('adRightSplitter');
    if (targetType == 0) {
        if (splitter) splitter.hidePane(2);
        return;
    }
    if (splitter) splitter.showPane(2);

    // 更新 PRTF 面板标题
    var showInfo = R.pumpingUnitPRTF;
    if (isNotVal(deviceName)) {
        showInfo = '【<font color=red>' + deviceName + '</font>】' + showInfo;
    }
    var prtfPanel = mini.get('auxiliaryDevicePRTFPanel');
    if (prtfPanel) prtfPanel.setTitle(showInfo);

    if (!document.getElementById('AuxiliaryDevicePumpingUnitPRTFTableDiv_id')) return;

    // 取当前 stroke
    var combo = mini.get('AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id');
    var stroke = combo ? (combo.getValue() || '') : '';
    if (!isNotVal(stroke)) stroke = '';

    var maskEl = 'AuxiliaryDevicePumpingUnitPRTFTableDiv_id';
    mini.mask({
        el: maskEl,
        cls: 'mini-mask-loading',
        html: R.loadingData
    });

    $.ajax({
        method: 'POST',
        url: context + '/wellInformationManagerController/getPumpingPRTFData',
        data: { deviceId: deviceId, stroke: stroke },
        dataType: 'json',
        success: function (result) {
            if (seq !== _adPRTFLoadSeq) return;
            mini.unmask(maskEl);
            if (!document.getElementById('AuxiliaryDevicePumpingUnitPRTFTableDiv_id')) return;
            try {
                result = result || {};
                var strokeList = result.strokeList || [];
                var combo2 = mini.get('AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id');
                if (combo2) {
                    if (!isNotVal(stroke)) {
                        var comboData = [];
                        for (var i = 0; i < strokeList.length; i++) {
                            var s = strokeList[i];
                            var key = (s && s.length) ? s[0] : s;
                            comboData.push({ boxkey: key, boxval: key });
                        }
                        _adPRTFStrokeInitializing = true;
                        try { combo2.setData(comboData); } finally { _adPRTFStrokeInitializing = false; }
                    }
                    if (strokeList.length > 0) {
                        var combValue = combo2.getValue();
                        if (!isNotVal(combValue)) {
                            var firstStroke = strokeList[0];
                            var firstKey = (firstStroke && firstStroke.length) ? firstStroke[0] : firstStroke;
                            _adPRTFStrokeInitializing = true;
                            try { combo2.setValue(firstKey); } finally { _adPRTFStrokeInitializing = false; }
                        }
                    }
                }

                if (auxiliaryDevicePRTFJspreadsheetHelper == null
                        || auxiliaryDevicePRTFJspreadsheetHelper.sheet == null) {
                    auxiliaryDevicePRTFJspreadsheetHelper = PumpingUnitPRTFJspreadsheetHelper.createNew("AuxiliaryDevicePumpingUnitPRTFTableDiv_id");
                }
                var rows = result.totalRoot || [];
                if (rows.length == 0) {
                    rows = [];
                    for (var m = 0; m < 30; m++) rows.push({});
                }
                auxiliaryDevicePRTFJspreadsheetHelper.loadData(rows);
                restoreAdMainSheetCurrent();
            } catch (err) {}
        },
        error: function () {
            if (seq !== _adPRTFLoadSeq) return;
            mini.unmask(maskEl);
            mini.alert(R.ajaxError, R.error);
        }
    });
}

var PumpingUnitPRTFJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true;
        helper.dataLength = 0;
        helper._loading = false;
        helper._styleTimer = null;
        helper._saving = false;
        helper._savingAt = 0;
        helper.AllData = [];
        helper.columns = [];
        helper.fields = ['CrankAngle', 'PR', 'TF'];
        helper.fieldToIndex = { crankangle: 0, pr: 1, tf: 2 };
        var R = _loginUserLanguageResource;
        helper.colHeaders = [
            R.crankAngle + '(°)',
            R.pumpingUnitPR + '(%)',
            R.pumpingUnitTF + '(m)'
        ];

        helper.normalize = function (v) {
            if (v === '\u00A0') return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function (row) {
                return row.map(function (cell) { return helper.normalize(cell); });
            });
        };
        helper.getRowData = function (row) {
            var d = helper.getData();
            return d[parseInt(row, 10)] || [];
        };
        helper.getValue = function (row, prop) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return '';
            return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
        };
        helper.isEditMode = function () {
            return getAdEditFlag() === 1;
        };
        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitAdJspColumns(helper, helper.sheet, containerWidth);
        };
        helper.legacyCheck = function (fn, value, row, col) {
            var ok = true;
            var fake = {
                getCellAt: function (r, c) {
                    return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                },
                columns: helper.columns
            };
            try {
                fn(value, function (result) { ok = result; }, row, col, fake);
            } catch (e) {
                ok = true;
            }
            return ok;
        };
        helper.isValidField = function (field, value, row, col) {
            return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, value, row, col);
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var edit = helper.isEditMode();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', '#000000', 'important');
                        }
                        if (edit) el.classList.remove('readonly');
                        else el.classList.add('readonly');
                        var bg = '';
                        var val = helper.normalize(d[r][c]);
                        if (edit && !helper.isValidField(helper.fields[c], val, r, c)) {
                            bg = '#f09614';
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 80);
        };

        helper.to2DArray = function (data) {
            var list = data || [];
            var rows = [];
            for (var i = 0; i < list.length; i++) {
                var row = list[i] || {};
                rows.push([
                    row.CrankAngle !== undefined && row.CrankAngle !== null ? row.CrankAngle : '',
                    row.PR !== undefined && row.PR !== null ? row.PR : '',
                    row.TF !== undefined && row.TF !== null ? row.TF : ''
                ]);
            }
            return rows;
        };

        helper.createTable = function (rows) {
            $('#' + helper.divid).empty();
            helper._adFitBase = null;
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = helper.isEditMode();
            var columns = [
                { type: 'text', title: helper.colHeaders[0], width: 150, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[1], width: 150, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[2], width: 150, readOnly: !isEdit }
            ];
            helper.columns = columns;
            helper._loading = true;
            var worksheets;
            try {
                worksheets = jspreadsheet(element, {
                    tableOverflow: true,
                    tableWidth: '100%',
                    contextMenu: createAdContextMenuHandler(helper, {
                        canRowOps: function () { return helper.isEditMode(); }
                    }),
                    onload: function () {
                        if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets && worksheets.length) {
                            helper.sheet = worksheets[0];
                        }
                        if (!helper.sheet) return;
                        helper.fitColumns(element.clientWidth);
                        helper.applyStyles();
                    },
                    onbeforechange: function (instance, cell, x, y, value) {
                        if (helper._loading) return value;
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        if (!helper.isEditMode()) {
                            return instance.getValueFromCoords(colIdx, rowIdx);
                        }
                        return value;
                    },
                    onchange: function (instance, cell, x, y, value, oldValue) {
                        if (helper._loading) return;
                        var nv = helper.normalize(value);
                        var ov = helper.normalize(oldValue);
                        if (String(nv) === String(ov)) return;
                        helper.applyStyles();
                    },
                    worksheets: [{
                        data: rows,
                        columns: columns,
                        defaultRowHeight: 23,
                        freezeColumns: 0,
                        allowInsertRow: isEdit,
                        allowManualInsertRow: false,
                        allowInsertColumn: false,
                        allowDeleteRow: isEdit,
                        allowDeleteColumn: false,
                        columnSorting: false,
                        columnResize: true,
                        rowResize: true,
                        columnDrag: false,
                        rowDrag: false
                    }]
                });
            } finally {
                helper._loading = false;
            }
            helper.sheet = (worksheets && worksheets[0]) ? worksheets[0] : helper.sheet;
            jspAttachProtocolSheet(helper, element, helper.sheet, null);
            bindAdTooltip(helper, element);
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            var rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.setData(rows);
                } finally {
                    helper._loading = false;
                }
            }
            helper.applyStyles();
            helper.fitColumns();
        };

        helper.saveData = function () {
            var R = _loginUserLanguageResource;
            if (helper.sheet == null) {
                mini.alert(R.noDataChange, R.tip);
                return;
            }
            var now = new Date().getTime();
            if (helper._saving && (now - helper._savingAt) < 30000) return;

            var selectedDeviceId = 0;
            var selectRowValue = _adDeviceSelectRow;
            if (isNotVal(selectRowValue)
                    && auxiliaryDeviceInfoJspreadsheetHelper != null
                    && auxiliaryDeviceInfoJspreadsheetHelper.hasData()) {
                var row = parseInt(selectRowValue, 10);
                if (!isNaN(row) && row >= 0 && row < auxiliaryDeviceInfoJspreadsheetHelper.dataLength) {
                    var idVal = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'id');
                    if (idVal !== '' && parseInt(idVal, 10) > 0) {
                        selectedDeviceId = parseInt(idVal, 10);
                    }
                }
            }
            if (selectedDeviceId <= 0) {
                mini.alert(R.checkOne, R.tip);
                return;
            }

            helper._saving = true;
            helper._savingAt = now;

            var combo = mini.get('AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id');
            var stroke = combo ? (combo.getValue() || '') : '';

            var strokePRTFData = {};
            strokePRTFData.Stroke = stroke;
            strokePRTFData.PRTF = [];

            var PRTFData = helper.getData();
            for (var i = 0; i < PRTFData.length; i++) {
                var CrankAngle = PRTFData[i][0];
                var PR = PRTFData[i][1];
                var TF = PRTFData[i][2];
                if (isNumber(CrankAngle) && isNumber(PR) && isNumber(TF)) {
                    strokePRTFData.PRTF.push({
                        CrankAngle: parseFloat(CrankAngle),
                        PR: parseFloat(PR),
                        TF: parseFloat(TF)
                    });
                }
            }

            var maskEl = 'AuxiliaryDevicePumpingUnitPRTFTableDiv_id';
            mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: R.submittingData });

            $.ajax({
                method: 'POST',
                url: context + '/wellInformationManagerController/savePumpingPRTFData',
                data: {
                    data: JSON.stringify(strokePRTFData),
                    deviceId: selectedDeviceId
                },
                dataType: 'json',
                success: function (rdata) {
                    mini.unmask(maskEl);
                    helper._saving = false;
                    helper._savingAt = 0;
                    if (rdata && rdata.success) {
                        mini.alert(R.savedSuccessfully, R.tip);
                    } else {
                        mini.alert(R.saveFailed, R.tip);
                    }
                },
                error: function () {
                    mini.unmask(maskEl);
                    helper._saving = false;
                    helper._savingAt = 0;
                    mini.alert(R.requestFailed, R.tip);
                }
            });
        };

        helper.clearContainer = function () {
            helper.AllData = [];
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspAdTip');
            unbindAdFitResize(helper);
            detachAdSheetRegistry(helper);
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        return helper;
    }
};
