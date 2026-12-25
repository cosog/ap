// ================================================================
// 主设备模块 - deviceManagerInfo.js
// ================================================================

// ---------- 全局 Jspreadsheet 对象 ----------
var deviceInfoJspreadsheetHelper = null;
var productionJspreadsheetHelper = null;
var pumpingInfoJspreadsheetHelper = null;
var devicePumpingUnitPRTFJspreadsheetHelper = null;
var devicePumpingUnitDetailedInformationJspreadsheetHelper = null;
var videoInfoJspreadsheetHelper = null;

var deviceAuxiliaryDeviceInfoJspreadsheetHelper = null;
var deviceAdditionalInfoJspreadsheetHelper = null;

var fsDiagramConstructionJspreadsheetHelper = null;
var deviceSystemParameterJspreadsheetHelper = null;

var deviceIntelligentFrequencyConversionJspreadsheetHelper = null;
var deviceInterlockProtectionJspreadsheetHelper = null;
var deviceDiagramFilteringJspreadsheetHelper = null;

var deviceSceneModelInfoJspreadsheetHelper = null;
var deviceCBMParametersInfoJspreadsheetHelper = null;

// ---------- 全局状态 ----------
var _dmTabInfo = null;
var _dmLevel1Data = [];
var _dmLevel2Data = [];
var _dmCurrentLevel1 = null;
var _dmCurrentLevel2 = null;
var _dmModuleRight = { viewFlag: 0, editFlag: 0, controlFlag: 0 };

// ---------- 设备列表相关状态 ----------
var _dmDeviceSelectRow    = 0;
var _dmDeviceSelectEndRow = 0;
var _dmSelectedDeviceId   = 0;
var _dmDeviceTotalCount   = 0;

// ---------- 当前设备上下文（右侧各表加载时使用） ----------
var _dmCurrentDeviceName           = '';
var _dmCurrentApplicationScenarios = 0;
var _dmCurrentCalculateType        = 0;

var isInitializing = true;

//---------- 全局选中状态 ----------
var _dmRestoreState = null;              // 在 initDeviceManagerPage 中赋值
var _dmSuppressSave = { value: true };   // 对象包装，便于异步修改

// ================================================================
// 页面初始化
// ================================================================
function initDeviceManagerPage() {
    try {
        if (window.parent && window.parent.tabInfo) {
            _dmTabInfo = window.parent.tabInfo;
        }
    } catch (e) {
        console.warn('无法获取 tabInfo', e);
    }

    _dmModuleRight = getRoleModuleRight(context + '/roleManagerController/getRoleModuleRight', 'WellInformation') || { viewFlag: 0, editFlag: 0, controlFlag: 0 };
    _dmModuleRight.viewFlag    = parseInt(_dmModuleRight.viewFlag)    || 0;
    _dmModuleRight.editFlag    = parseInt(_dmModuleRight.editFlag)    || 0;
    _dmModuleRight.controlFlag = parseInt(_dmModuleRight.controlFlag) || 0;

    // ★ 初始化全局恢复状态
    _dmRestoreState = createRestoreState();
    _dmSuppressSave = { value: true };
    
    initDeviceManagerI18n();
    initDeviceManagerMessageListener();
    updateDmBtnStatus();
    buildDmLevel1Tabs();
    initDmCombos();

    injectDmTableStyle();          // 表格容器滚动样式 + 容器类名
    ensureCbmTab();                // 右侧 CBM 参数标签（按 ExtJS 补齐）
    
    isInitializing = false;
}

// ================================================================
// 国际化
// ================================================================
function initDeviceManagerI18n() {
    var R = _loginUserLanguageResource;

    var refreshBtn = mini.get('dmRefreshBtn');
    if (refreshBtn) refreshBtn.setText(R.refresh);
    var queryBtn = mini.get('dmQueryBtn');
    if (queryBtn) queryBtn.setText(R.search);

    var deviceNameLabel = document.getElementById('dmDeviceNameLabel');
    if (deviceNameLabel) deviceNameLabel.textContent = R.deviceName + '：';
    var signInIdLabel = document.getElementById('dmSignInIdLabel');
    if (signInIdLabel) signInIdLabel.textContent = R.signInId + '：';

    var totalLabel = document.getElementById('dmDeviceTotalCountLabel');
    if (totalLabel) totalLabel.textContent = R.totalCount + '：0';

    var deviceCombo = mini.get('dmDeviceCombo');
    if (deviceCombo) deviceCombo.setEmptyText('--' + R.all + '--');
    var signInIdCombo = mini.get('dmSignInIdCombo');
    if (signInIdCombo) signInIdCombo.setEmptyText('--' + R.all + '--');

    var btnMap = {
        'dmAddDeviceBtn':                     'addDevice',
        'dmDelDeviceBtn':                     'deleteDevice',
        'dmSaveDeviceBtn':                    'save',
        'dmBatchAddDeviceBtn':                'batchAdd',
        'dmDeviceOrgChangeBtn':               'deviceOrgChange',
        'dmExportDeviceBtn':                  'exportData',

        'dmWellboreDataDownlinkBtn':          'downlink',
        'dmWellboreDataUplinkBtn':            'uplink',
        'dmPumpingUnitDataDownlinkBtn':       'downlink',
        'dmPumpingUnitDataUplinkBtn':         'uplink',
        'dmFSDiagramConstructionDownlinkBtn': 'downlink',
        'dmFSDiagramConstructionUplinkBtn':   'uplink',
        'dmSystemParameterDownlinkBtn':       'downlink',
        'dmSystemParameterUplinkBtn':         'uplink',
        'dmIntelligentFrequencyDownlinkBtn':  'downlink',
        'dmIntelligentFrequencyUplinkBtn':    'uplink',
        'dmInterlockProtectionDownlinkBtn':   'downlink',
        'dmInterlockProtectionUplinkBtn':     'uplink',

        'dmEditVideoKeyBtn':                  'editVideoKey'
    };
    for (var id in btnMap) {
        var btn = mini.get(id);
        if (btn) btn.setText(R[btnMap[id]]);
    }

    var additionalTabs = mini.get('deviceAdditionalTabs');
    if (additionalTabs) {
        var tabs = additionalTabs.getTabs();
        if (tabs && tabs.length >= 9) {
            additionalTabs.updateTab(tabs[0], { title: R.additionalInformation });
            additionalTabs.updateTab(tabs[1], { title: R.auxiliaryDevice });
            additionalTabs.updateTab(tabs[2], { title: R.calculateDataConfig });
            additionalTabs.updateTab(tabs[3], { title: R.videoConfig });
            additionalTabs.updateTab(tabs[4], { title: R.fsDiagramConstruction });
            additionalTabs.updateTab(tabs[5], { title: R.systemParameterConfiguration });
            additionalTabs.updateTab(tabs[6], { title: R.intelligentFrequencyConversion });
            additionalTabs.updateTab(tabs[7], { title: R.interlockProtection });
            additionalTabs.updateTab(tabs[8], { title: R.diagramFiltering }); 
            additionalTabs.updateTab(tabs[9], { title: R.sceneModel });
        }
    }

    var calculateDataTabs = mini.get('deviceCalculateDataTabs');
    if (calculateDataTabs) {
        var cdTabs = calculateDataTabs.getTabs();
        if (cdTabs && cdTabs.length >= 2) {
            calculateDataTabs.updateTab(cdTabs[0], { title: R.wellboreData });
            calculateDataTabs.updateTab(cdTabs[1], { title: R.pumpingUnitData });
        }
    }

    var pumpingUnitDataPanel = mini.get('pumpingUnitDataPanel');
    if (pumpingUnitDataPanel) pumpingUnitDataPanel.setTitle(R.pumpingUnitData);
    var pumpingUnitDetailPanel = mini.get('pumpingUnitDetailPanel');
    if (pumpingUnitDetailPanel) pumpingUnitDetailPanel.setTitle(R.detailedInformation);
    var pumpingUnitPRTFPanel = mini.get('pumpingUnitPRTFPanel');
    if (pumpingUnitPRTFPanel) pumpingUnitPRTFPanel.setTitle(R.pumpingUnitPRTF);

    // CBM 参数标签标题（标签已在 JSP 的 deviceAdditionalTabs 中提供，ensureCbmTab 仅兜底）
    var cbmTab = ensureCbmTab();
    if (cbmTab) {
        var cbmTitle = (R.CBMParameters != undefined && R.CBMParameters !== '') ? R.CBMParameters : 'CBM\u53c2\u6570';
        additionalTabs.updateTab(cbmTab, { title: cbmTitle });
    }
}

// ================================================================
// 监听主界面消息
// ================================================================
function initDeviceManagerMessageListener() {
    window.addEventListener('message', function (event) {
        var message = event.data;
        if (!message || !message.action) return;
        switch (message.action) {
            case 'refresh':
            	handleDmRefreshFromParent(message);
                break;
        }
    });
}

/**
 * 父窗口发出 refresh（组织切换 / 从其他模块切回本模块）时的处理
 */
function handleDmRefreshFromParent(message) {
    console.log('主设备管理收到刷新指令, orgId:', message.orgId);

    var deviceCombo = mini.get('dmDeviceCombo');
    if (deviceCombo) deviceCombo.setValue('');
    var signInIdCombo = mini.get('dmSignInIdCombo');
    if (signInIdCombo) signInIdCombo.setValue('');

    var gsel = loadGlobalSelection();
    var curType = getCurrentDeviceType();

    // 情况 1：一级/二级标签不一致
    if (gsel.deviceTypeId && String(curType) !== String(gsel.deviceTypeId)) {
        var t = findTargetLevels(_dmLevel1Data, gsel.deviceTypeId);
        if (t) {
            _dmRestoreState.deviceId    = gsel.deviceId || '';
            _dmRestoreState.level2Index = t.level2Index;
            selectDmLevel1(t.level1Index);
            return;
        }
    }

    // 情况 2 & 3：统一重新加载设备列表
    if (gsel.deviceId) {
        _dmRestoreState.deviceId = String(gsel.deviceId);
    }
    CreateAndLoadDeviceInfoTable(true);
}

// ================================================================
// 一级标签
// ================================================================
function buildDmLevel1Tabs() {
    var container = document.getElementById('level1Footer');
    if (!container) return;
    container.innerHTML = '';

    if (!_dmTabInfo || !_dmTabInfo.children || _dmTabInfo.children.length === 0) {
        return;
    }

    _dmLevel1Data = _dmTabInfo.children;
    for (var i = 0; i < _dmLevel1Data.length; i++) {
        (function (idx) {
            var item = _dmLevel1Data[idx];
            var span = document.createElement('span');
            span.className = 'tab-item' + (idx === 0 ? ' active' : '');
            span.textContent = item.text;
            span.onclick = function () { selectDmLevel1(idx); };
            container.appendChild(span);
        })(i);
    }

    if (_dmLevel1Data.length > 0) {
        // ★ 使用恢复状态决定起始一级
        var startIndex = 0;
        if (_dmRestoreState.deviceTypeId) {
            var t = findTargetLevels(_dmLevel1Data, _dmRestoreState.deviceTypeId);
            if (t) {
                _dmRestoreState.level2Index = t.level2Index;
                startIndex = t.level1Index;
            }
            _dmRestoreState.deviceTypeId = '';
        }
        selectDmLevel1(startIndex);
    }
}

function selectDmLevel1(index) {
    if (index < 0 || index >= _dmLevel1Data.length) return;
    _dmCurrentLevel1 = _dmLevel1Data[index];

    var container = document.getElementById('level1Footer');
    var tabs = container.querySelectorAll('.tab-item');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].className = 'tab-item' + (i === index ? ' active' : '');
    }

    buildDmLevel2Tabs(_dmCurrentLevel1);
}

// ================================================================
// 二级标签
// ================================================================
function buildDmLevel2Tabs(level1Item) {
    var sidebar = document.getElementById('level2Sidebar');
    if (!sidebar) return;
    sidebar.innerHTML = '';

    var children = level1Item.children || [];

    // ============ 一级无子标签 ============
    if (!children || children.length === 0) {
        sidebar.classList.add('hidden');
        _dmLevel2Data = [];
        _dmCurrentLevel2 = null;
        _dmRestoreState.level2Index = -1;

        applyCurrentDeviceType(level1Item.deviceTypeId, level1Item.text);
        // ★ 用恢复候选 deviceId 保存全局
        saveGlobalSelection(level1Item.deviceTypeId,
            _dmRestoreState.deviceId || '',
            { suppress: _dmSuppressSave.value });
        return;
    }

    // ============ 一级有子标签 ============
    sidebar.classList.remove('hidden');
    _dmLevel2Data = children;

    var allTabs = [];
    // ★ 只有多个二级时才生成"全部"tab
    if (children.length > 1) {
        var allIds = [];
        for (var i = 0; i < children.length; i++) {
            if (children[i].deviceTypeId) allIds.push(children[i].deviceTypeId);
        }
        allTabs.push({
            text: _loginUserLanguageResource.all,
            deviceTypeId: allIds.join(','),
            isAll: true
        });
    }
    for (var i = 0; i < children.length; i++) allTabs.push(children[i]);

    // ★ 使用恢复状态决定默认二级
    var defaultIndex = 0;
    if (_dmRestoreState.level2Index >= 0 && _dmRestoreState.level2Index < allTabs.length) {
        defaultIndex = _dmRestoreState.level2Index;
    }
    _dmRestoreState.level2Index = -1;

    for (var i = 0; i < allTabs.length; i++) {
        (function (idx, tabItem, tabsArr) {
            var div = document.createElement('div');
            div.className = 'tab-item' + (idx === defaultIndex ? ' active' : '');
            div.textContent = tabItem.text;
            div.title = tabItem.text;
            div.onclick = function () { selectDmLevel2(idx, tabsArr); };
            sidebar.appendChild(div);
        })(i, allTabs[i], allTabs);
    }

    _dmCurrentLevel2 = allTabs[defaultIndex];
    applyCurrentDeviceType(_dmCurrentLevel2.deviceTypeId, _dmCurrentLevel2.text);
    // ★ 用恢复候选 deviceId 保存全局
    saveGlobalSelection(_dmCurrentLevel2.deviceTypeId,
        _dmRestoreState.deviceId || '',
        { suppress: _dmSuppressSave.value });
}

function selectDmLevel2(index, allTabs) {
    if (index < 0 || index >= allTabs.length) return;
    _dmCurrentLevel2 = allTabs[index];

    var sidebar = document.getElementById('level2Sidebar');
    var tabs = sidebar.querySelectorAll('.tab-item');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].className = 'tab-item' + (i === index ? ' active' : '');
    }

    applyCurrentDeviceType(_dmCurrentLevel2.deviceTypeId, _dmCurrentLevel2.text);
    // ★ 用恢复候选 deviceId 保存全局
    saveGlobalSelection(_dmCurrentLevel2.deviceTypeId,
        _dmRestoreState.deviceId || '',
        { suppress: _dmSuppressSave.value });
}

// ================================================================
// 应用当前设备类型
// ================================================================
function applyCurrentDeviceType(deviceTypeId, deviceTypeName) {
    var hidden = document.getElementById('dmCurrentDeviceTypeId');
    if (!hidden) {
        hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.id = 'dmCurrentDeviceTypeId';
        document.body.appendChild(hidden);
    }
    hidden.value = deviceTypeId || '';

    // 重置右侧设备上下文
    _dmSelectedDeviceId            = 0;
    _dmCurrentDeviceName           = '';
    _dmCurrentApplicationScenarios = 0;
    _dmCurrentCalculateType        = 0;

    // 加载设备列表
    CreateAndLoadDeviceInfoTable(true);
}

// ================================================================
// 工具函数
// ================================================================
function getCurrentDeviceType() {
    if (_dmCurrentLevel2 && _dmCurrentLevel2.deviceTypeId) {
        return _dmCurrentLevel2.deviceTypeId;
    }
    if (_dmCurrentLevel1 && _dmCurrentLevel1.deviceTypeId) {
        return _dmCurrentLevel1.deviceTypeId;
    }
    return '';
}

function getCurrentFirstDeviceType() {
    if (_dmCurrentLevel1 && _dmCurrentLevel1.deviceTypeId) {
        return _dmCurrentLevel1.deviceTypeId;
    }
    return '';
}

function getCurrentDeviceTypeName() {
    if (_dmCurrentLevel2 && _dmCurrentLevel2.text) return _dmCurrentLevel2.text;
    if (_dmCurrentLevel1 && _dmCurrentLevel1.text) return _dmCurrentLevel1.text;
    return '';
}

// ================================================================
// 权限控制
// ================================================================
function updateDmBtnStatus() {
    var editFlag = (_dmModuleRight.editFlag == 1);
    var btnIds = [
        'dmAddDeviceBtn', 'dmDelDeviceBtn', 'dmSaveDeviceBtn',
        'dmBatchAddDeviceBtn', 'dmDeviceOrgChangeBtn', 'dmExportDeviceBtn',

        'dmWellboreDataDownlinkBtn', 'dmWellboreDataUplinkBtn',
        'dmPumpingUnitDataDownlinkBtn', 'dmPumpingUnitDataUplinkBtn',
        'dmFSDiagramConstructionDownlinkBtn', 'dmFSDiagramConstructionUplinkBtn',
        'dmSystemParameterDownlinkBtn', 'dmSystemParameterUplinkBtn',
        'dmIntelligentFrequencyDownlinkBtn', 'dmIntelligentFrequencyUplinkBtn',
        'dmInterlockProtectionDownlinkBtn', 'dmInterlockProtectionUplinkBtn'
    ];

    for (var i = 0; i < btnIds.length; i++) {
        var btn = mini.get(btnIds[i]);
        if (btn) btn.setEnabled(editFlag);
    }
    var editVideoKeyBtn = mini.get('dmEditVideoKeyBtn');
    if (editVideoKeyBtn) editVideoKeyBtn.setEnabled(editFlag && loginUserRoleVideoKeyEdit == 1);
}

// ================================================================
// 初始化下拉框
// ================================================================
function initDmCombos() {
    var deviceCombo = mini.get('dmDeviceCombo');
    if (deviceCombo) deviceCombo.setEmptyText('--' + _loginUserLanguageResource.all + '--');
    var opCombo = mini.get('dmSignInIdCombo');
    if (opCombo) opCombo.setEmptyText('--' + _loginUserLanguageResource.all + '--');
}

function onDmDeviceComboBeforeLoad(e) {
    var params = e.params || {};
    var pageIndex = params.pageIndex || 0;
    var pageSize = params.pageSize || (typeof defaultWellComboxSize !== 'undefined' ? defaultWellComboxSize : 50);
    params.start = pageIndex * pageSize;
    params.limit = pageSize;

    var leftOrgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id') : null;
    params.orgId = leftOrgId ? leftOrgId.getValue() : '';
    params.deviceType = getCurrentDeviceType();

    var combo = mini.get('dmDeviceCombo');
    params.deviceName = combo ? (combo.getValue() || '') : '';

    e.params = params;
}

function onDmDeviceComboShowPopup(e) {
    var combo = e.sender;
    var data = combo.getData();
    var hidePopup = false;
    if (!data || data.length <= 1) {
        combo.hidePopup();
        hidePopup = true;
    }
    combo.load(combo.url);
    if (hidePopup) {
        combo.showPopup();
    }
}

function onDmDeviceComboChange(e) {
    onDmQueryDeviceList();
}

function onDmSignInIdComboBeforeLoad(e) {
    var params = e.params || {};
    var pageIndex = params.pageIndex || 0;
    var pageSize = params.pageSize || (typeof defaultWellComboxSize !== 'undefined' ? defaultWellComboxSize : 50);
    params.start = pageIndex * pageSize;
    params.limit = pageSize;

    var leftOrgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id') : null;
    params.orgId = leftOrgId ? leftOrgId.getValue() : '';
    params.deviceType = getCurrentDeviceType();

    var deviceCombo = mini.get('dmDeviceCombo');
    params.deviceName = deviceCombo ? (deviceCombo.getValue() || '') : '';

    var signInIdCombo = mini.get('dmSignInIdCombo');
    params.signInId = signInIdCombo ? (signInIdCombo.getValue() || '') : '';

    e.params = params;
}

function onDmSignInIdComboShowPopup(e) {
    var combo = e.sender;
    var data = combo.getData();
    var hidePopup = false;
    if (!data || data.length <= 1) {
        combo.hidePopup();
        hidePopup = true;
    }
    combo.load(combo.url);
    if (hidePopup) {
        combo.showPopup();
    }
}

function onDmSignInIdComboChange(e) {
    onDmQueryDeviceList();
}

// ================================================================
// 按钮事件
// ================================================================
function onDmRefreshDeviceList() {
    var deviceCombo = mini.get('dmDeviceCombo');
    if (deviceCombo) deviceCombo.setValue('');
    var signInIdCombo = mini.get('dmSignInIdCombo');
    if (signInIdCombo) signInIdCombo.setValue('');

    CreateAndLoadDeviceInfoTable(true);
}

function onDmQueryDeviceList() {
    CreateAndLoadDeviceInfoTable(false);
}

function onDmAddDevice() {
    var deviceType = getCurrentDeviceType();
    var dictDeviceType = deviceType;
    if (dictDeviceType && dictDeviceType.indexOf(',') > -1) {
        dictDeviceType = getCurrentFirstDeviceType();
    }

    // 组织信息
    var orgId = window.parent && window.parent.getSelectOrgNodeId ? window.parent.getSelectOrgNodeId() : '';
    var orgName = window.parent && window.parent.getSelectOrgNodePath ? window.parent.getSelectOrgNodePath() : '';

    // IoT 开关（父窗口的全局变量）
    var iotEnable = false;
    try {
        if (window.parent && window.parent.IoTConfig) iotEnable = true;
    } catch (e) {}

    var winHeight=650;
    //if(!iotEnable){
    //	winHeight=400;
    //}
    mini.open({
        title: _loginUserLanguageResource.addDevice,
        url: context + '/miniui-app/modules/device/deviceAddWindow.jsp',
        width: 500,
        height: winHeight,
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
                dictDeviceType: dictDeviceType,
                iotEnable: iotEnable,
                editMode: false
            });

            contentWindow._parentRefreshDeviceList = function () {
                CreateAndLoadDeviceInfoTable(false);
            };
        }
    });
}
function onDmDelDevice() {
    if (parseInt(_dmModuleRight.editFlag) != 1) return;

    var startRow = _dmDeviceSelectRow;
    var endRow   = _dmDeviceSelectEndRow;

    if (startRow === '' || endRow === ''
        || startRow == undefined || endRow == undefined) {
        mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
        return;
    }

    startRow = parseInt(startRow);
    endRow = parseInt(endRow);
    if (startRow > endRow) {
        var t = startRow;
        startRow = endRow;
        endRow = t;
    }

    // 收集设备 ID 和名称
    var delidslist = [];
    var delDeviceNameList = [];
    for (var i = startRow; i <= endRow; i++) {
        var deviceId   = deviceInfoJspreadsheetHelper.getValue(i, 'id');
        var deviceName = deviceInfoJspreadsheetHelper.getValue(i, 'deviceName');
        if (deviceId != null && parseInt(deviceId) > 0) {
            delidslist.push(deviceId);
            delDeviceNameList.push(deviceName);
        }
    }

    if (delidslist.length === 0) {
        mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
        return;
    }

    var deleteInfo = _loginUserLanguageResource.confirmDelete;
    if (delidslist.length === 1) {
        deleteInfo = _loginUserLanguageResource.deviceName
            + ":<font color=red>" + delDeviceNameList[0] + "</font>"
            + "</br>" + _loginUserLanguageResource.confirmDelete;
    } else {
        deleteInfo = _loginUserLanguageResource.sparseRecordCount
            + ":<font color=red>" + delidslist.length + "</font>"
            + "</br>" + _loginUserLanguageResource.confirmDelete;
    }

    mini.confirm(deleteInfo, _loginUserLanguageResource.tip, function (action) {
        if (action !== 'ok') return;

        var leftOrgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id').getValue() : '';
        var deviceType = getCurrentDeviceType();

        var saveData = {
            updatelist: [],
            insertlist: [],
            delidslist: delidslist
        };

        $.ajax({
            url: context + '/wellInformationManagerController/saveWellTableData',
            type: 'POST',
            data: {
                data: JSON.stringify(saveData),
                orgId: leftOrgId,
                deviceType: deviceType
            },
            dataType: 'json',
            success: function (result) {
                if (result.success === true || result.flag === true) {
                    mini.alert(_loginUserLanguageResource.deleteSuccessfully, _loginUserLanguageResource.tip);
                    deviceInfoJspreadsheetHelper.clearContainer();
                    _dmDeviceSelectRow = 0;
                    _dmDeviceSelectEndRow = 0;
                    CreateAndLoadDeviceInfoTable(true);
                } else {
                    mini.alert('<font color=red>'
                        + _loginUserLanguageResource.deleteFailed
                        + '</font>', _loginUserLanguageResource.tip);
                }
            },
            error: function () {
                mini.alert(_loginUserLanguageResource.requestFailed, _loginUserLanguageResource.tip);
                deviceInfoJspreadsheetHelper.clearContainer();
            }
        });
    });
}
function onDmSaveDevice() {
    if (parseInt(_dmModuleRight.editFlag) != 1) return;
    if (!deviceInfoJspreadsheetHelper) return;

    deviceInfoJspreadsheetHelper.saveData();
}
function onDmBatchAddDevice() {
    var deviceType = getCurrentDeviceType();
    var dictDeviceType = deviceType;
    if (dictDeviceType && dictDeviceType.indexOf(',') > -1) {
        dictDeviceType = getCurrentFirstDeviceType();
    }

    // 组织信息
    var orgId = window.parent && window.parent.getSelectOrgNodeId ? window.parent.getSelectOrgNodeId() : '';
    var orgName = window.parent && window.parent.getSelectOrgNodePath ? window.parent.getSelectOrgNodePath() : '';

    mini.open({
        title: _loginUserLanguageResource.batchAdd,
        url: context + '/miniui-app/modules/device/batchAddDeviceWindow.jsp',
        width: 1300,
        height: 600,
        modal: true,
        allowResize: true,
        maxable: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;

            // 直接通过 setData 传递参数，不再依赖隐藏控件
            contentWindow.setData({
                orgId: orgId,
                orgName: orgName,
                deviceType: deviceType,
                dictDeviceType: dictDeviceType
            });

            // 刷新主列表回调
            contentWindow._parentRefreshDeviceList = function () {
                CreateAndLoadDeviceInfoTable(true);
            };

            // ★ 新增：由主页面打开冲突窗口的回调
            contentWindow._parentOpenCollisionWindow = function (rdata, deviceType, orgId) {
            	openBatchAddDeviceCollisionDataWindow(rdata, deviceType, orgId);
            };
        }
    });
}
function openBatchAddDeviceCollisionDataWindow(rdata, deviceType, orgId){
	mini.open({
        title: _loginUserLanguageResource.exceptionData,
        url: context + '/miniui-app/modules/device/batchAddDeviceCollisionDataWindow.jsp',
        width: 1400,
        height: 600,
        modal: true,
        allowResize: true,
        onload: function () {
            var collisionIframe = this.getIFrameEl();
            var collisionContentWindow = collisionIframe.contentWindow;
            // 直接将数据传入冲突窗口
            collisionContentWindow.setData({
                result: rdata,
                deviceType: deviceType,
                orgId: orgId
            });
            collisionContentWindow._parentRefreshDeviceList = function () {
                CreateAndLoadDeviceInfoTable(true);
            };
        }
    });
}

//================================================================
//设备隶属迁移
//================================================================
function onDmDeviceOrgChange() {
 var deviceType = getCurrentDeviceType();
 var dictDeviceType = deviceType;
 if (dictDeviceType && dictDeviceType.indexOf(',') > -1) {
     dictDeviceType = getCurrentFirstDeviceType();
 }

 // 组织信息
 var orgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id').getValue() : '';
 var orgName = window.parent && window.parent.getSelectOrgNodePath ? window.parent.getSelectOrgNodePath() : '';

 mini.open({
     title: _loginUserLanguageResource.deviceOrgChange,
     url: context + '/miniui-app/modules/device/deviceOrgChangeWindow.jsp',
     width: 900,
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

         // 迁移成功后刷新主列表
         contentWindow._parentRefreshDeviceList = function () {
             CreateAndLoadDeviceInfoTable(true);
         };
     }
 });
}
//================================================================
//设备完整数据导出
//================================================================
function onDmExportDevice() {
 if (parseInt(_dmModuleRight.editFlag) != 1) return;

 var url = context + '/wellInformationManagerController/exportDeviceCompleteData';

 var timestamp = new Date().getTime();
 var key = 'exportDeviceCompleteData' + '_' + timestamp;
 var maskPanelId = 'deviceManagerPanel';   // ★ 用 panel id 做遮罩容器

 var param = '&recordCount=10000'
     + '&fileName=' + URLencode(URLencode(_loginUserLanguageResource.primaryDdeviceExportFileName))
     + '&key=' + key;

 exportDataMask(key, maskPanelId, _loginUserLanguageResource.loadingData);
 downloadFile(url + '?flag=true' + param);
}
//================================================================
//视频密钥编辑
//================================================================
function onDmEditVideoKey() {
 // 权限判断
 if (parseInt(_dmModuleRight.editFlag) != 1) return;
 if (parseInt(loginUserRoleVideoKeyEdit) != 1) return;

 // 组织信息
 var orgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id').getValue() : '';
 var orgName = window.parent && window.parent.getSelectOrgNodePath ? window.parent.getSelectOrgNodePath() : '';
 var selectedOrgId = window.parent && window.parent.getSelectOrgNodeId ? window.parent.getSelectOrgNodeId() : '';

 mini.open({
     title: _loginUserLanguageResource.editVideoKey,
     url: context + '/miniui-app/modules/device/videoKeyInfoWindow.jsp',
     width: 900,
     height: 600,
     modal: true,
     allowResize: true,
     maxable: true,
     onload: function () {
         var iframe = this.getIFrameEl();
         var contentWindow = iframe.contentWindow;

         contentWindow.setData({
             orgId: orgId,
             selectedOrgId: selectedOrgId,
             orgName: orgName
         });
     },
     ondestroy: function(action) {
    	 CreateAndLoadVideoInfoTable(_dmSelectedDeviceId, _dmCurrentDeviceName, true);
     }
 });
}

// ================================================================
// 主 tab 加载分发
// ================================================================
function dispatchTabLoad(tabName) {
    if (!tabName) return;

    if (tabName === 'calculateData') {
        updateCalculateDataSubTabs(_dmCurrentCalculateType);
    } else {
        loadAdditionalInfoByTabName(tabName);
    }
}

function onDmAdditionalTabChanged(e) {
	if(isInitializing) return;
    var tab = e.tab;
    if (!tab) return;
    dispatchTabLoad(tab.name);
}

function onDmCalculateDataTabChanged(e) {
	if(isInitializing) return;
    var tab = e.tab;
    if (!tab) return;
    loadCalculateDataByTabName(tab.name);
}

//================================================================
//生产数据配置 - 井筒数据 下行
//================================================================

// ================================================================
// 表格容器滚动样式（JSP 已给容器加 driver-jsp-content 并定义 overflow:auto；此处补齐 hot-inner/jss_worksheet 样式并兜底加类名）
// ================================================================
function injectDmTableStyle() {
    if (!document.getElementById('dmJspStyle')) {
        var style = document.createElement('style');
        style.id = 'dmJspStyle';
        style.type = 'text/css';
        // 注意：不要给 .jss_worksheet 加 border:0！CE v5 的单元格只画上/左边框，
        // 表格最后一行底边和最右列右边依赖 .jss_worksheet 默认外框（border-bottom/right:1px solid #ccc）。
        style.innerHTML =
            '.driver-jsp-content{overflow:auto;box-sizing:border-box;width:100%;height:100%;}' +
            '.driver-jsp-content .hot-inner{width:100%;height:100%;border:0!important;}' +
            '.jsp-render-checkbox{display:inline-block;width:13px;height:13px;margin:0;padding:0;vertical-align:middle;}' +
            '.jsp-cell-center{text-align:center;}';
        document.getElementsByTagName('head')[0].appendChild(style);
    }
    var ids = [
        'DeviceTableDiv_id',
        'DeviceAdditionalInfoTableDiv_id',
        'DeviceAuxiliaryDeviceTableDiv_id',
        'DeviceProductionDataTableDiv_id',
        'PumpingInfoTableDiv_id',
        'DevicePumpingUnitDetailedInformationTableDiv_id',
        'DevicePumpingUnitPRTFTableDiv_id',
        'VideoInfoTableDiv_id',
        'DeviceFSDiagramConstructionInfoTableDiv_id',
        'DeviceSystemParameterConfigurationInfoTableDiv_id',
        'DeviceIntelligentFrequencyConversionInfoTableDiv_id',
        'DeviceInterlockProtectionInfoTableDiv_id',
        'DeviceDiagramFilteringInfoTableDiv_id',
        'DeviceSceneModelTableDiv_id',
        'DeviceCBMParametersInfoTableDiv_id'
    ];
    for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (el && el.classList) el.classList.add('driver-jsp-content');
    }
}

// ================================================================
// CBM 参数标签（JSP 已内置在 deviceAdditionalTabs 末尾；旧 JSP 无此标签时这里兜底运行时创建）
// ================================================================
function ensureCbmTab() {
    var additionalTabs = mini.get('deviceAdditionalTabs');
    if (!additionalTabs) return null;
    var tabs = additionalTabs.getTabs() || [];
    for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].name === 'cbmParameters') return tabs[i];
    }
    var R = _loginUserLanguageResource;
    var cbmTitle = (R.CBMParameters != undefined && R.CBMParameters !== '') ? R.CBMParameters : 'CBM\u53c2\u6570';
    var div = document.createElement('div');
    div.id = 'DeviceCBMParametersInfoTableDiv_id';
    div.className = 'hot-container driver-jsp-content';
    var tab = additionalTabs.addTab({
        title: cbmTitle,
        name: 'cbmParameters',
        visible: false,
        body: div
    });
    if (tab) additionalTabs.updateTab(tab, { visible: false });
    return tab;
}

// ================================================================
// 通用小工具：空值判断 / 单元格文本归一化
// ================================================================
function dmNormalizeCellValue(v) {
    if (v === undefined || v === null) return '';
    var s = String(v);
    if (s === '\u00A0' || s === '&nbsp;') return '';
    return s;
}

function dmToDropdownSource(list) {
    var arr = ['\u00A0'];
    if (list && list.length) {
        for (var i = 0; i < list.length; i++) {
            if (list[i] !== undefined && list[i] !== null) arr.push(String(list[i]));
        }
    }
    return arr;
}

function dmEscapeHtml(v) {
    if (v === undefined || v === null) return '';
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function onDmProductionDataDownlink() {
 var deviceId = _dmSelectedDeviceId;
 var deviceName = _dmCurrentDeviceName;
 if (!deviceId || deviceId <= 0) {
     mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
     return;
 }

 var appScenName = deviceInfoJspreadsheetHelper.getValue(_dmDeviceSelectRow, 'applicationScenariosName');
 var applicationScenarios = getApplicationScenariosValue(appScenName);
 var deviceCalculateDataType = _dmCurrentCalculateType;
 var FESDiagramSrcName = '';
 var manualInterventionResultName = _loginUserLanguageResource.noIntervention;
 var deviceProductionData = {};
 var pumpingUnitInfo = {};

 if (deviceCalculateDataType == 1) {
     // 功图计算数据组装
     if (productionJspreadsheetHelper != null && productionJspreadsheetHelper.sheet != undefined) {
         var data = productionJspreadsheetHelper.getData();
         deviceProductionData.FluidPVT = {};
         if (applicationScenarios == 1 && isNumber(parseFloat(data[0][2]))) deviceProductionData.FluidPVT.CrudeOilDensity = parseFloat(data[0][2]);
         if (isNumber(parseFloat(data[1][2]))) deviceProductionData.FluidPVT.WaterDensity = parseFloat(data[1][2]);
         if (isNumber(parseFloat(data[2][2]))) deviceProductionData.FluidPVT.NaturalGasRelativeDensity = parseFloat(data[2][2]);
         if (applicationScenarios == 1 && isNumber(parseFloat(data[3][2]))) deviceProductionData.FluidPVT.SaturationPressure = parseFloat(data[3][2]);

         deviceProductionData.Reservoir = {};
         if (isNumber(parseFloat(data[4][2]))) deviceProductionData.Reservoir.Depth = parseFloat(data[4][2]);
         if (isNumber(parseFloat(data[5][2]))) deviceProductionData.Reservoir.Temperature = parseFloat(data[5][2]);

         deviceProductionData.Production = {};
         if (isNumber(parseFloat(data[6][2]))) deviceProductionData.Production.TubingPressure = parseFloat(data[6][2]);
         if (isNumber(parseFloat(data[7][2]))) deviceProductionData.Production.CasingPressure = parseFloat(data[7][2]);
         if (isNumber(parseFloat(data[8][2]))) deviceProductionData.Production.WellHeadTemperature = parseFloat(data[8][2]);
         if (applicationScenarios == 0) deviceProductionData.Production.WaterCut = 100;
         else if (isNumber(parseFloat(data[9][2]))) deviceProductionData.Production.WaterCut = parseFloat(data[9][2]);
         if (isNumber(parseFloat(data[10][2]))) deviceProductionData.Production.ProductionGasOilRatio = parseFloat(data[10][2]);
         if (isNumber(parseFloat(data[11][2]))) deviceProductionData.Production.ProducingfluidLevel = parseFloat(data[11][2]);
         if (isNumber(parseFloat(data[12][2]))) deviceProductionData.Production.PumpSettingDepth = parseFloat(data[12][2]);

         deviceProductionData.Pump = { PumpType: 'T' };
         var BarrelType = data[13][2];
         if (BarrelType == _loginUserLanguageResource.barrelType_L) BarrelType = 'L';
         else if (BarrelType == _loginUserLanguageResource.barrelType_H) BarrelType = 'H';
         if (isNotVal(BarrelType)) deviceProductionData.Pump.BarrelType = BarrelType;
         if (isNumber(parseInt(data[14][2]))) deviceProductionData.Pump.PumpGrade = parseInt(data[14][2]);
         if (isNumber(parseFloat(data[15][2]))) deviceProductionData.Pump.PumpBoreDiameter = parseFloat(data[15][2]) * 0.001;
         if (isNumber(parseFloat(data[16][2]))) deviceProductionData.Pump.PumpBoreDiameter2 = parseFloat(data[16][2]) * 0.001;
         if (isNumber(parseFloat(data[17][2]))) deviceProductionData.Pump.PlungerLength = parseFloat(data[17][2]);

         deviceProductionData.TubingString = { EveryTubing: [] };
         var tubing = {};
         if (isNumber(parseFloat(data[18][2]))) tubing.InsideDiameter = parseFloat(data[18][2]) * 0.001;
         deviceProductionData.TubingString.EveryTubing.push(tubing);

         deviceProductionData.CasingString = { EveryCasing: [] };
         var casing = {};
         if (isNumber(parseFloat(data[19][2]))) casing.InsideDiameter = parseFloat(data[19][2]) * 0.001;
         deviceProductionData.CasingString.EveryCasing.push(casing);

         deviceProductionData.RodString = { EveryRod: [] };
         var rodStart = [20, 25, 30, 35];
         for (var i = 0; i < rodStart.length; i++) {
             var idx = rodStart[i];
             if (isNotVal(data[idx][2]) && isNotVal(data[idx+1][2]) && isNumber(parseFloat(data[idx+2][2])) && (data[idx+3][2] == '' || isNumber(parseFloat(data[idx+3][2]))) && isNumber(parseFloat(data[idx+4][2]))) {
                 var rod = {};
                 if (data[idx][2] == _loginUserLanguageResource.rodStringTypeValue1) rod.Type = 1;
                 else if (data[idx][2] == _loginUserLanguageResource.rodStringTypeValue2) rod.Type = 2;
                 else if (data[idx][2] == _loginUserLanguageResource.rodStringTypeValue3) rod.Type = 3;
                 rod.Grade = data[idx+1][2];
                 rod.OutsideDiameter = parseFloat(data[idx+2][2]) * 0.001;
                 if (isNumber(parseFloat(data[idx+3][2]))) rod.InsideDiameter = parseFloat(data[idx+3][2]) * 0.001;
                 rod.Length = parseFloat(data[idx+4][2]);
                 deviceProductionData.RodString.EveryRod.push(rod);
             }
         }

         deviceProductionData.ManualIntervention = {};
         manualInterventionResultName = isNotVal(data[40][2]) ? data[40][2] : '';
         if (isNumber(parseFloat(data[41][2]))) deviceProductionData.ManualIntervention.NetGrossRatio = parseFloat(data[41][2]);
         if (isNumber(parseFloat(data[42][2]))) deviceProductionData.ManualIntervention.NetGrossValue = parseFloat(data[42][2]);
         if (isNumber(parseFloat(data[43][2]))) deviceProductionData.ManualIntervention.LevelCorrectValue = parseFloat(data[43][2]);
         deviceProductionData.FESDiagram = { Src: 0 };
         FESDiagramSrcName = isNotVal(data[44][2]) ? data[44][2] : '';
     }

     pumpingUnitInfo.Balance = { EveryBalance: [] };
     pumpingUnitInfo.Stroke = "";
     if (pumpingInfoJspreadsheetHelper != null && pumpingInfoJspreadsheetHelper.sheet != undefined) {
         var pumpData = pumpingInfoJspreadsheetHelper.getData();
         pumpingUnitInfo.Stroke = pumpData[3][2];
         for (var i = 6; i < pumpData.length; i++) {
             if (isNotVal(pumpData[i][1]) || isNotVal(pumpData[i][2])) {
                 pumpingUnitInfo.Balance.EveryBalance.push({ Position: pumpData[i][1], Weight: pumpData[i][2] });
             }
         }
     }
 } else if (deviceCalculateDataType == 2) {
     // 转速计产数据组装
     if (productionJspreadsheetHelper != null && productionJspreadsheetHelper.sheet != undefined) {
         var data = productionJspreadsheetHelper.getData();
         deviceProductionData.FluidPVT = {};
         if (applicationScenarios == 1 && isNumber(parseFloat(data[0][2]))) deviceProductionData.FluidPVT.CrudeOilDensity = parseFloat(data[0][2]);
         if (isNumber(parseFloat(data[1][2]))) deviceProductionData.FluidPVT.WaterDensity = parseFloat(data[1][2]);
         if (isNumber(parseFloat(data[2][2]))) deviceProductionData.FluidPVT.NaturalGasRelativeDensity = parseFloat(data[2][2]);
         if (applicationScenarios == 1 && isNumber(parseFloat(data[3][2]))) deviceProductionData.FluidPVT.SaturationPressure = parseFloat(data[3][2]);

         deviceProductionData.Reservoir = {};
         if (isNumber(parseFloat(data[4][2]))) deviceProductionData.Reservoir.Depth = parseFloat(data[4][2]);
         if (isNumber(parseFloat(data[5][2]))) deviceProductionData.Reservoir.Temperature = parseFloat(data[5][2]);

         deviceProductionData.Production = {};
         if (isNumber(parseFloat(data[6][2]))) deviceProductionData.Production.TubingPressure = parseFloat(data[6][2]);
         if (isNumber(parseFloat(data[7][2]))) deviceProductionData.Production.CasingPressure = parseFloat(data[7][2]);
         if (isNumber(parseFloat(data[8][2]))) deviceProductionData.Production.WellHeadTemperature = parseFloat(data[8][2]);
         if (applicationScenarios == 0) deviceProductionData.Production.WaterCut = 100;
         else if (isNumber(parseFloat(data[9][2]))) deviceProductionData.Production.WaterCut = parseFloat(data[9][2]);
         if (applicationScenarios == 1 && isNumber(parseFloat(data[10][2]))) deviceProductionData.Production.ProductionGasOilRatio = parseFloat(data[10][2]);
         if (isNumber(parseFloat(data[11][2]))) deviceProductionData.Production.ProducingfluidLevel = parseFloat(data[11][2]);
         if (isNumber(parseFloat(data[12][2]))) deviceProductionData.Production.PumpSettingDepth = parseFloat(data[12][2]);

         deviceProductionData.Pump = {};
         if (isNumber(parseFloat(data[13][2]))) deviceProductionData.Pump.BarrelLength = parseFloat(data[13][2]);
         if (isNumber(parseFloat(data[14][2]))) deviceProductionData.Pump.BarrelSeries = parseFloat(data[14][2]);
         if (isNumber(parseFloat(data[15][2]))) deviceProductionData.Pump.RotorDiameter = parseFloat(data[15][2]) * 0.001;
         if (isNumber(parseFloat(data[16][2]))) deviceProductionData.Pump.QPR = parseFloat(data[16][2]);

         deviceProductionData.TubingString = { EveryTubing: [] };
         var tubing2 = {};
         if (isNumber(parseFloat(data[17][2]))) tubing2.InsideDiameter = parseFloat(data[17][2]) * 0.001;
         deviceProductionData.TubingString.EveryTubing.push(tubing2);

         deviceProductionData.CasingString = { EveryCasing: [] };
         var casing2 = {};
         if (isNumber(parseFloat(data[18][2]))) casing2.InsideDiameter = parseFloat(data[18][2]) * 0.001;
         deviceProductionData.CasingString.EveryCasing.push(casing2);

         deviceProductionData.RodString = { EveryRod: [] };
         var rodStart2 = [19, 24, 29, 34];
         for (var i = 0; i < rodStart2.length; i++) {
             var idx = rodStart2[i];
             if (isNotVal(data[idx][2]) && isNotVal(data[idx+1][2]) && isNumber(parseFloat(data[idx+2][2])) && (data[idx+3][2] == '' || isNumber(parseFloat(data[idx+3][2]))) && isNumber(parseFloat(data[idx+4][2]))) {
                 var rod2 = {};
                 if (data[idx][2] == _loginUserLanguageResource.rodStringTypeValue1) rod2.Type = 1;
                 else if (data[idx][2] == _loginUserLanguageResource.rodStringTypeValue2) rod2.Type = 2;
                 else if (data[idx][2] == _loginUserLanguageResource.rodStringTypeValue3) rod2.Type = 3;
                 rod2.Grade = data[idx+1][2];
                 rod2.OutsideDiameter = parseFloat(data[idx+2][2]) * 0.001;
                 if (isNumber(parseFloat(data[idx+3][2]))) rod2.InsideDiameter = parseFloat(data[idx+3][2]) * 0.001;
                 rod2.Length = parseFloat(data[idx+4][2]);
                 deviceProductionData.RodString.EveryRod.push(rod2);
             }
         }

         deviceProductionData.ManualIntervention = {};
         if (isNumber(parseFloat(data[39][2]))) deviceProductionData.ManualIntervention.NetGrossRatio = parseFloat(data[39][2]);
         if (isNumber(parseFloat(data[40][2]))) deviceProductionData.ManualIntervention.NetGrossValue = parseFloat(data[40][2]);
     }
 }

 var confirmInfo = _loginUserLanguageResource.wellboreData + '</br>' +
     _loginUserLanguageResource.deviceName + ":<font color=red>" + deviceName + "</font></br>" +
     _loginUserLanguageResource.confirmDownlink;

 mini.confirm(confirmInfo, _loginUserLanguageResource.tip, function (action) {
     if (action == "ok") {
         mini.mask({ el: 'wellboreDataPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
         $.ajax({
             url: context + '/wellInformationManagerController/deviceProductionDataDownlink',
             type: "POST",
             data: {
                 deviceId: deviceId,
                 deviceName: deviceName,
                 deviceCalculateDataType: deviceCalculateDataType,
                 productionData: JSON.stringify(deviceProductionData),
                 pumpingUnitInfo: JSON.stringify(pumpingUnitInfo),
                 manualInterventionResultName: manualInterventionResultName,
                 FESDiagramSrcName: FESDiagramSrcName,
                 applicationScenarios: applicationScenarios
             },
             dataType: 'json',
             success: function (result) {
                 mini.unmask('wellboreDataPanel');
                 if (result.flag === false) {
                     mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () {
                         window.location.href = context + "/login";
                     });
                 } else if (result.flag === true && result.error === false) {
                     mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
                 } else if (result.flag === true && result.error === true) {
                     // 显示下行状态列
                     productionJspreadsheetHelper.switchColumns([4], [5]);
                            productionJspreadsheetHelper.applyReadOnlyStyles();

                     var codeColumnValue = productionJspreadsheetHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                                 productionJspreadsheetHelper.setValue(i, 'downlinkStatus', result.downStatusList[j].status);
                                 break;
                             }
                         }
                     }
                 }
             },
             error: function () {
                 mini.unmask('wellboreDataPanel');
                 mini.alert("【<font color=red>" + _loginUserLanguageResource.exceptionThrow + "</font>】:" + _loginUserLanguageResource.contactAdmin, _loginUserLanguageResource.tip);
             }
         });
     }
 });
}

//================================================================
//生产数据配置 - 井筒数据 上行
//================================================================
function onDmProductionDataUplink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) {
     mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
     return;
 }
 var deviceCalculateDataType = _dmCurrentCalculateType;

 if (deviceCalculateDataType == 1 || deviceCalculateDataType == 2) {
     mini.mask({ el: 'wellboreDataPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
     $.ajax({
         url: context + '/wellInformationManagerController/deviceProductionDataUplink',
         type: "POST",
         data: { deviceId: deviceId, deviceName: _dmCurrentDeviceName, deviceCalculateDataType: deviceCalculateDataType },
         dataType: 'json',
         success: function (result) {
             mini.unmask('wellboreDataPanel');
             if (result.flag === false) {
                 mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
             } else if (result.flag === true && result.error === false) {
                 mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
             } else if (result.flag === true && result.error === true) {
                 productionJspreadsheetHelper.switchColumns([5], [4]);
                            productionJspreadsheetHelper.applyReadOnlyStyles();

                 var codeColumnValue = productionJspreadsheetHelper.getColumnData('itemCode');
                 for (var i = 0; i < codeColumnValue.length; i++) {
                     for (var j = 0; j < result.downStatusList.length; j++) {
                         if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                             productionJspreadsheetHelper.setValue(i, 'uplinkStatus', result.downStatusList[j].status);
                             break;
                         }
                     }
                 }
             }
         },
         error: function () {
             mini.unmask('wellboreDataPanel');
             mini.alert("【<font color=red>" + _loginUserLanguageResource.exceptionThrow + "</font>】:" + _loginUserLanguageResource.contactAdmin, _loginUserLanguageResource.tip);
         }
     });
 }
}
//================================================================
//抽油机数据 下行
//================================================================
function onDmPumpingUnitDataDownlink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }

 var balanceInfo = {}, manufacturer = '', model = '', stroke = "";
 if (pumpingInfoJspreadsheetHelper != null && pumpingInfoJspreadsheetHelper.sheet != undefined) {
     manufacturer = pumpingInfoJspreadsheetHelper.getValue(1, 'itemValue2');
     model = pumpingInfoJspreadsheetHelper.getValue(2, 'itemValue2');
     stroke = pumpingInfoJspreadsheetHelper.getValue(3, 'itemValue2');
     var data = pumpingInfoJspreadsheetHelper.getData();
     balanceInfo.EveryBalance = [];
     for (var i = 6; i < data.length; i++) {
         if (isNotVal(data[i][1]) || isNotVal(data[i][2])) {
             balanceInfo.EveryBalance.push({ Position: data[i][1], Weight: data[i][2] });
         }
     }
 }

 var confirmInfo = _loginUserLanguageResource.pumpingUnitData + '</br>' + _loginUserLanguageResource.deviceName + ":<font color=red>" + _dmCurrentDeviceName + "</font></br>" + _loginUserLanguageResource.confirmDownlink;
 mini.confirm(confirmInfo, _loginUserLanguageResource.tip, function (action) {
     if (action == "ok") {
         mini.mask({ el: 'pumpingUnitDataPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
         $.ajax({
             url: context + '/wellInformationManagerController/devicePumpingUnitDataDownlink',
             type: "POST",
             data: { deviceId: deviceId, deviceName: _dmCurrentDeviceName, manufacturer: manufacturer, model: model, stroke: stroke, balanceInfo: JSON.stringify(balanceInfo) },
             dataType: 'json',
             success: function (result) {
                 mini.unmask('pumpingUnitDataPanel');
                 if (result.flag === false) {
                     mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
                 } else if (result.flag === true && result.error === false) {
                     mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
                 } else if (result.flag === true && result.error === true) {
                     // 1. 抽油机基础数据
                     pumpingInfoJspreadsheetHelper.switchColumns([4], [5]);
                            pumpingInfoJspreadsheetHelper.applyReadOnlyStyles();
                     var codeColumnValue = pumpingInfoJspreadsheetHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                                 pumpingInfoJspreadsheetHelper.setValue(i, 'downlinkStatus', result.downStatusList[j].status); break;
                             }
                         }
                     }
                     // 2. 抽油机详细信息
                     devicePumpingUnitDetailedInformationJspreadsheetHelper.switchColumns([4], [5]);
                            devicePumpingUnitDetailedInformationJspreadsheetHelper.applyReadOnlyStyles();
                     codeColumnValue = devicePumpingUnitDetailedInformationJspreadsheetHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                                 devicePumpingUnitDetailedInformationJspreadsheetHelper.setValue(i, 'downlinkStatus', result.downStatusList[j].status); break;
                             }
                         }
                     }
                     // 3. PRTF数据
                     devicePumpingUnitPRTFJspreadsheetHelper.switchColumns([1, 4, 7], [2, 5, 8]);
                            devicePumpingUnitPRTFJspreadsheetHelper.applyReadOnlyStyles();
                     var rowCount = devicePumpingUnitPRTFJspreadsheetHelper.getData().length;
                     for (var j = 0; j < result.downStatusList.length; j++) {
                         var key = result.downStatusList[j].key.toUpperCase();
                         var status = result.downStatusList[j].status;
                         if (key == 'CRANKANGLE') {
                             var tmpArr = []; for (var i = 0; i < rowCount; i++) { tmpArr.push(status); }
                            devicePumpingUnitPRTFJspreadsheetHelper.setColumnValues('CrankAngleDownlinkStatus', tmpArr);
                         } else if (key == 'PR') {
                             var tmpArr = []; for (var i = 0; i < rowCount; i++) { tmpArr.push(status); }
                            devicePumpingUnitPRTFJspreadsheetHelper.setColumnValues('PRDownlinkStatus', tmpArr);
                         } else if (key == 'TF') {
                             var tmpArr = []; for (var i = 0; i < rowCount; i++) { tmpArr.push(status); }
                            devicePumpingUnitPRTFJspreadsheetHelper.setColumnValues('TFDownlinkStatus', tmpArr);
                         }
                     }
                 }
             },
             error: function () { mini.unmask('pumpingUnitDataPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
         });
     }
 });
}

//================================================================
//抽油机数据 上行
//================================================================
function onDmPumpingUnitDataUplink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }

 mini.mask({ el: 'pumpingUnitDataPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
 $.ajax({
     url: context + '/wellInformationManagerController/devicePumpingUnitDataUplink',
     type: "POST",
     data: { deviceId: deviceId },
     dataType: 'json',
     success: function (result) {
         mini.unmask('pumpingUnitDataPanel');
         if (result.flag === false) {
             mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
         } else if (result.flag === true && result.error === false) {
             mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
         } else if (result.flag === true && result.error === true) {
             // 1. 基础数据
             pumpingInfoJspreadsheetHelper.switchColumns([5], [4]);
                            pumpingInfoJspreadsheetHelper.applyReadOnlyStyles();
             var codeColumnValue = pumpingInfoJspreadsheetHelper.getColumnData('itemCode');
             for (var i = 0; i < codeColumnValue.length; i++) {
                 for (var j = 0; j < result.downStatusList.length; j++) {
                     if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                         pumpingInfoJspreadsheetHelper.setValue(i, 'uplinkStatus', result.downStatusList[j].status); break;
                     }
                 }
             }
             // 2. 详细信息
             devicePumpingUnitDetailedInformationJspreadsheetHelper.switchColumns([5], [4]);
                            devicePumpingUnitDetailedInformationJspreadsheetHelper.applyReadOnlyStyles();
             codeColumnValue = devicePumpingUnitDetailedInformationJspreadsheetHelper.getColumnData('itemCode');
             for (var i = 0; i < codeColumnValue.length; i++) {
                 for (var j = 0; j < result.downStatusList.length; j++) {
                     if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                         devicePumpingUnitDetailedInformationJspreadsheetHelper.setValue(i, 'uplinkStatus', result.downStatusList[j].status); break;
                     }
                 }
             }
             // 3. PRTF 数据
             devicePumpingUnitPRTFJspreadsheetHelper.switchColumns([2, 5, 8], [1, 4, 7]);
                            devicePumpingUnitPRTFJspreadsheetHelper.applyReadOnlyStyles();
             var rowCount = devicePumpingUnitPRTFJspreadsheetHelper.getData().length;
             for (var j = 0; j < result.downStatusList.length; j++) {
                 var key = result.downStatusList[j].key.toUpperCase();
                 var status = result.downStatusList[j].status;
                 var statusArr = (status != _loginUserLanguageResource.uplinkFailed && isNotVal(status)) ? status.split(',') : [];
                 if (key == 'CRANKANGLE') {
                     var tmpArr = []; for (var i = 0; i < rowCount; i++) { tmpArr.push(i < statusArr.length ? statusArr[i] : status); }
                            devicePumpingUnitPRTFJspreadsheetHelper.setColumnValues('CrankAngleUplinkStatus', tmpArr);
                 } else if (key == 'PR') {
                     var tmpArr = []; for (var i = 0; i < rowCount; i++) { tmpArr.push(i < statusArr.length ? statusArr[i] : status); }
                            devicePumpingUnitPRTFJspreadsheetHelper.setColumnValues('PRUplinkStatus', tmpArr);
                 } else if (key == 'TF') {
                     var tmpArr = []; for (var i = 0; i < rowCount; i++) { tmpArr.push(i < statusArr.length ? statusArr[i] : status); }
                            devicePumpingUnitPRTFJspreadsheetHelper.setColumnValues('TFUplinkStatus', tmpArr);
                 }
             }
         }
     },
     error: function () { mini.unmask('pumpingUnitDataPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
 });
}
//================================================================
//功图构建 下行
//================================================================
function onDmFSDiagramConstructionDataDownlink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 var FSDiagramConstructionData = {};
 if (fsDiagramConstructionJspreadsheetHelper != null && fsDiagramConstructionJspreadsheetHelper.sheet != undefined) {
     var rowCount = fsDiagramConstructionJspreadsheetHelper.getData().length;
     for (var i = 0; i < rowCount; i++) {
         var itemCode = fsDiagramConstructionJspreadsheetHelper.getValue(i, 'itemCode');
         var itemValue = fsDiagramConstructionJspreadsheetHelper.getValue(i, 'itemValue');
         if (!itemCode) continue;
         var upperCode = itemCode.toUpperCase();
         if (upperCode == "BOARDDATASOURCE") {
             if (itemValue == _loginUserLanguageResource.boardDataSource1) FSDiagramConstructionData.boardDataSource = 1;
             else if (itemValue == _loginUserLanguageResource.boardDataSource2) FSDiagramConstructionData.boardDataSource = 2;
             else if (itemValue == _loginUserLanguageResource.boardDataSource3) FSDiagramConstructionData.boardDataSource = 3;
         } else if (upperCode == "CRANKDINITANGLE" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.CrankDIInitAngle = parseFloat(itemValue);
         else if (upperCode == "INTERPOLATIONCNT" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.InterpolationCNT = parseFloat(itemValue);
         else if (upperCode == "SURFACESYSTEMEFFICIENCY" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.SurfaceSystemEfficiency = parseFloat(itemValue);
         else if (upperCode == "WATTTIMES" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.WattTimes = parseFloat(itemValue);
         else if (upperCode == "ITIMES" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.ITimes = parseFloat(itemValue);
         else if (upperCode == "FSDIAGRAMTIMES" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.FSDiagramTimes = parseFloat(itemValue);
         else if (upperCode == "FSDIAGRAMLEFTTIMES" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.FSDiagramLeftTimes = parseFloat(itemValue);
         else if (upperCode == "FSDIAGRAMRIGHTTIMES" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.FSDiagramRightTimes = parseFloat(itemValue);
         else if (upperCode == "LEFTPERCENT" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.LeftPercent = parseFloat(itemValue);
         else if (upperCode == "RIGHTPERCENT" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.RightPercent = parseFloat(itemValue);
         else if (upperCode == "POSITIVEXWATT" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.PositiveXWatt = parseFloat(itemValue);
         else if (upperCode == "NEGATIVEXWATT" && isNumber(parseFloat(itemValue))) FSDiagramConstructionData.NegativeXWatt = parseFloat(itemValue);
         else if (upperCode == "PRTFSRC") {
             if (itemValue == _loginUserLanguageResource.PRTFSrc1) FSDiagramConstructionData.PRTFSrc = 1;
             else if (itemValue == _loginUserLanguageResource.PRTFSrc2) FSDiagramConstructionData.PRTFSrc = 2;
         }
     }
 }
 var confirmInfo = _loginUserLanguageResource.fsDiagramConstruction + '</br>' + _loginUserLanguageResource.deviceName + ":<font color=red>" + _dmCurrentDeviceName + "</font></br>" + _loginUserLanguageResource.confirmDownlink;
 mini.confirm(confirmInfo, _loginUserLanguageResource.tip, function (action) {
     if (action == "ok") {
         mini.mask({ el: 'fsDiagramConstructionPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
         $.ajax({
             url: context + '/wellInformationManagerController/deviceFSDiagramConstructionDataDownlink',
             type: "POST",
             data: { deviceId: deviceId, deviceName: _dmCurrentDeviceName, data: JSON.stringify(FSDiagramConstructionData) },
             dataType: 'json',
             success: function (result) {
                 mini.unmask('fsDiagramConstructionPanel');
                 if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
                 else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
                 else if (result.flag === true && result.error === true) {
                     fsDiagramConstructionJspreadsheetHelper.switchColumns([4], [5]);
                            fsDiagramConstructionJspreadsheetHelper.applyReadOnlyStyles();
                     var codeColumnValue = fsDiagramConstructionJspreadsheetHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                                 fsDiagramConstructionJspreadsheetHelper.setValue(i, 'downlinkStatus', result.downStatusList[j].status); break;
                             }
                         }
                     }
                 }
             },
             error: function () { mini.unmask('fsDiagramConstructionPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
         });
     }
 });
}

//功图构建 上行
function onDmFSDiagramConstructionDataUplink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 mini.mask({ el: 'fsDiagramConstructionPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
 $.ajax({
     url: context + '/wellInformationManagerController/deviceFSDiagramConstructionDataUplink',
     type: "POST", data: { deviceId: deviceId }, dataType: 'json',
     success: function (result) {
         mini.unmask('fsDiagramConstructionPanel');
         if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
         else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
         else if (result.flag === true && result.error === true) {
             fsDiagramConstructionJspreadsheetHelper.switchColumns([5], [4]);
                            fsDiagramConstructionJspreadsheetHelper.applyReadOnlyStyles();
             var codeColumnValue = fsDiagramConstructionJspreadsheetHelper.getColumnData('itemCode');
             for (var i = 0; i < codeColumnValue.length; i++) {
                 for (var j = 0; j < result.downStatusList.length; j++) {
                     if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                         fsDiagramConstructionJspreadsheetHelper.setValue(i, 'uplinkStatus', result.downStatusList[j].status); break;
                     }
                 }
             }
         }
     },
     error: function () { mini.unmask('fsDiagramConstructionPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
 });
}
//================================================================
//系统参数配置 上行/下行
//================================================================
function onDmSystemParameterDataDownlink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 var confirmInfo = _loginUserLanguageResource.systemParameterConfiguration + '</br>' + _loginUserLanguageResource.deviceName + ":<font color=red>" + _dmCurrentDeviceName + "</font></br>" + _loginUserLanguageResource.confirmDownlink;
 mini.confirm(confirmInfo, _loginUserLanguageResource.tip, function (action) {
     if (action == "ok") {
         mini.mask({ el: 'systemParameterPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
         $.ajax({
             url: context + '/wellInformationManagerController/deviceSystemParameterDataDownlink',
             type: "POST", data: { deviceId: deviceId, deviceName: _dmCurrentDeviceName }, dataType: 'json',
             success: function (result) {
                 mini.unmask('systemParameterPanel');
                 if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
                 else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
                 else if (result.flag === true && result.error === true) {
                     deviceSystemParameterJspreadsheetHelper.switchColumns([4], [5]);
                            deviceSystemParameterJspreadsheetHelper.applyReadOnlyStyles();
                     var codeColumnValue = deviceSystemParameterJspreadsheetHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                                 deviceSystemParameterJspreadsheetHelper.setValue(i, 'downlinkStatus', result.downStatusList[j].status); break;
                             }
                         }
                     }
                 }
             },
             error: function () { mini.unmask('systemParameterPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
         });
     }
 });
}

function onDmSystemParameterDataUplink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 mini.mask({ el: 'systemParameterPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
 $.ajax({
     url: context + '/wellInformationManagerController/deviceSystemParameterDataUplink',
     type: "POST", data: { deviceId: deviceId }, dataType: 'json',
     success: function (result) {
         mini.unmask('systemParameterPanel');
         if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
         else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
         else if (result.flag === true && result.error === true) {
             deviceSystemParameterJspreadsheetHelper.switchColumns([5], [4]);
                            deviceSystemParameterJspreadsheetHelper.applyReadOnlyStyles();
             var codeColumnValue = deviceSystemParameterJspreadsheetHelper.getColumnData('itemCode');
             for (var i = 0; i < codeColumnValue.length; i++) {
                 for (var j = 0; j < result.downStatusList.length; j++) {
                     if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()) {
                         deviceSystemParameterJspreadsheetHelper.setValue(i, 'uplinkStatus', result.downStatusList[j].status); break;
                     }
                 }
             }
         }
     },
     error: function () { mini.unmask('systemParameterPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
 });
}
//================================================================
//智能变频 上行/下行
//================================================================
function onDmIntelligentFrequencyConversionDataDownlink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 var frequencyConversionData = {};
 if (deviceIntelligentFrequencyConversionJspreadsheetHelper != null && deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet != undefined) {
     var data = deviceIntelligentFrequencyConversionJspreadsheetHelper.getData();
     frequencyConversionData.FullnessCoefficientModel = { Enable: data[0][4] ? 1 : 0 };
     frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling = {};
     if(isNumber(parseFloat(data[1][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FullnessCoefficientLimit=parseFloat(data[1][4]);
     if(isNumber(parseFloat(data[2][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FrequencyUpperLimit=parseFloat(data[2][4]);
     if(isNumber(parseFloat(data[3][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StepSize=parseFloat(data[3][4]);
     if(isNumber(parseFloat(data[4][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StabilityDuration=parseFloat(data[4][4]);
     frequencyConversionData.FullnessCoefficientModel.FrequencyReduction = {};
     if(isNumber(parseFloat(data[5][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FullnessCoefficientLimit=parseFloat(data[5][4]);
     if(isNumber(parseFloat(data[6][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FrequencyLowerLimit=parseFloat(data[6][4]);
     if(isNumber(parseFloat(data[7][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StepSize=parseFloat(data[7][4]);
     if(isNumber(parseFloat(data[8][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StabilityDuration=parseFloat(data[8][4]);
     frequencyConversionData.RodStressModel = { Enable: data[9][4] ? 1 : 0 };
     if(isNumber(parseFloat(data[10][4]))) frequencyConversionData.RodStressModel.MaxRodStressRatio=parseFloat(data[10][4]);
     if(isNumber(parseFloat(data[11][4]))) frequencyConversionData.RodStressModel.RodStressRangeRatio=parseFloat(data[11][4]);
     if(isNumber(parseFloat(data[12][4]))) frequencyConversionData.RodStressModel.FrequencyLowerLimit=parseFloat(data[12][4]);
     if(isNumber(parseFloat(data[13][4]))) frequencyConversionData.RodStressModel.StepSize=parseFloat(data[13][4]);
     frequencyConversionData.FSDiagramWorkTypeEnable = {};
     var codes = [1201,1202,1203,1204,1205,1206,1207,1208,1209,1210,1212,1213,1214,1215,1216,1217,1218,1219,1220,1221,1222,1223,1224,1225,1226,1227,1230,1232];
     for(var k=0; k<codes.length; k++){
         var rowIndex = 14 + k;
         if(rowIndex < data.length) frequencyConversionData.FSDiagramWorkTypeEnable['FSDiagramWorkType'+codes[k]] = data[rowIndex][4] ? 1 : 0;
     }
 }
 var confirmInfo = _loginUserLanguageResource.intelligentFrequencyConversion + '</br>' + _loginUserLanguageResource.deviceName + ":<font color=red>" + _dmCurrentDeviceName + "</font></br>" + _loginUserLanguageResource.confirmDownlink;
 mini.confirm(confirmInfo, _loginUserLanguageResource.tip, function (action) {
     if (action == "ok") {
         mini.mask({ el: 'intelligentFrequencyConversionPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
         $.ajax({
             url: context + '/wellInformationManagerController/deviceIntelligentFrequencyConversionDataDownlink',
             type: "POST", data: { deviceId: deviceId, deviceName: _dmCurrentDeviceName, data: JSON.stringify(frequencyConversionData) }, dataType: 'json',
             success: function (result) {
                 mini.unmask('intelligentFrequencyConversionPanel');
                 if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
                 else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
                 else if (result.flag === true && result.error === true) {
                     var icfHelper = deviceIntelligentFrequencyConversionJspreadsheetHelper;
                     icfHelper.switchColumns([6], [7]);
                     var codeColumnValue = icfHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == String(codeColumnValue[i]).toUpperCase()) {
                                 icfHelper.setValue(i, 'downlinkStatus', result.downStatusList[j].status);
                                 break;
                             }
                         }
                     }
                     icfHelper.applyReadOnlyStyles();
                 }
             },
             error: function () { mini.unmask('intelligentFrequencyConversionPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
         });
     }
 });
}

function onDmIntelligentFrequencyConversionDataUplink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 mini.mask({ el: 'intelligentFrequencyConversionPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
 $.ajax({
     url: context + '/wellInformationManagerController/deviceIntelligentFrequencyConversionDataUplink',
     type: "POST", data: { deviceId: deviceId }, dataType: 'json',
     success: function (result) {
         mini.unmask('intelligentFrequencyConversionPanel');
         if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
         else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
         else if (result.flag === true && result.error === true) {
                     var icfHelper = deviceIntelligentFrequencyConversionJspreadsheetHelper;
                     icfHelper.switchColumns([7], [6]);
                     var codeColumnValue = icfHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == String(codeColumnValue[i]).toUpperCase()) {
                                 var newStatus = result.downStatusList[j].status;
                                 if (newStatus === 'true') newStatus = 1;
                                 else if (newStatus === 'false') newStatus = 0;
                                 icfHelper.setValue(i, 'uplinkStatus', newStatus);
                                 break;
                             }
                         }
                     }
                     icfHelper.resizeColumnsToFit(icfHelper.sheet);
                     icfHelper.applyReadOnlyStyles();
                 }
     },
     error: function () { mini.unmask('intelligentFrequencyConversionPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
 });
}
//================================================================
//联锁保护 上行/下行
//================================================================
function onDmInterlockProtectionDataDownlink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 var interlockProtectionData = {};
 if (deviceInterlockProtectionJspreadsheetHelper != null && deviceInterlockProtectionJspreadsheetHelper.sheet != undefined) {
     var data = deviceInterlockProtectionJspreadsheetHelper.getData();
     interlockProtectionData.Enable = data[0][3] ? 1 : 0;
     interlockProtectionData.FSDiagramWorkTypeEnable = {};
     var codes = [1201,1202,1203,1204,1205,1206,1207,1208,1209,1210,1212,1213,1214,1215,1216,1217,1218,1219,1220,1221,1222,1223,1224,1225,1226,1227,1230,1232];
     for(var k=0; k<codes.length; k++){
         var rowIndex = 1 + k;
         if(rowIndex < data.length) interlockProtectionData.FSDiagramWorkTypeEnable['FSDiagramWorkType'+codes[k]] = data[rowIndex][3] ? 1 : 0;
     }
 }
 var confirmInfo = _loginUserLanguageResource.interlockProtection + '</br>' + _loginUserLanguageResource.deviceName + ":<font color=red>" + _dmCurrentDeviceName + "</font></br>" + _loginUserLanguageResource.confirmDownlink;
 mini.confirm(confirmInfo, _loginUserLanguageResource.tip, function (action) {
     if (action == "ok") {
         mini.mask({ el: 'interlockProtectionPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
         $.ajax({
             url: context + '/wellInformationManagerController/deviceInterlockProtectionDataDownlink',
             type: "POST", data: { deviceId: deviceId, deviceName: _dmCurrentDeviceName, data: JSON.stringify(interlockProtectionData) }, dataType: 'json',
             success: function (result) {
                 mini.unmask('interlockProtectionPanel');
                 if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
                 else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
                 else if (result.flag === true && result.error === true) {
                     var ilHelper = deviceInterlockProtectionJspreadsheetHelper;
                     ilHelper.switchColumns([5], [6]);
                     var codeColumnValue = ilHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == String(codeColumnValue[i]).toUpperCase()) {
                                 ilHelper.setValue(i, 'downlinkStatus', result.downStatusList[j].status);
                                 break;
                             }
                         }
                     }
                     ilHelper.applyReadOnlyStyles();
                 }
             },
             error: function () { mini.unmask('interlockProtectionPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
         });
     }
 });
}

function onDmInterlockProtectionDataUplink() {
 var deviceId = _dmSelectedDeviceId;
 if (!deviceId || deviceId <= 0) { mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip); return; }
 mini.mask({ el: 'interlockProtectionPanel', cls: 'mini-mask-loading', html: _loginUserLanguageResource.commandSending + '...' });
 $.ajax({
     url: context + '/wellInformationManagerController/deviceInterlockProtectionDataUplink',
     type: "POST", data: { deviceId: deviceId }, dataType: 'json',
     success: function (result) {
         mini.unmask('interlockProtectionPanel');
         if (result.flag === false) mini.alert("<font color=red>" + _loginUserLanguageResource.sessionExpired + "</font>", _loginUserLanguageResource.tip, function () { window.location.href = context + "/login"; });
         else if (result.flag === true && result.error === false) mini.alert("<font color=red>" + result.msg + "</font>", _loginUserLanguageResource.tip);
         else if (result.flag === true && result.error === true) {
                     var ilHelper = deviceInterlockProtectionJspreadsheetHelper;
                     ilHelper.switchColumns([6], [5]);
                     var codeColumnValue = ilHelper.getColumnData('itemCode');
                     for (var i = 0; i < codeColumnValue.length; i++) {
                         for (var j = 0; j < result.downStatusList.length; j++) {
                             if (codeColumnValue[i] && result.downStatusList[j].key.toUpperCase() == String(codeColumnValue[i]).toUpperCase()) {
                                 var newStatus = result.downStatusList[j].status;
                                 if (newStatus === 'true') newStatus = 1;
                                 else if (newStatus === 'false') newStatus = 0;
                                 ilHelper.setValue(i, 'uplinkStatus', newStatus);
                                 break;
                             }
                         }
                     }
                     ilHelper.resizeColumnsToFit(ilHelper.sheet);
                     ilHelper.applyReadOnlyStyles();
                 }
     },
     error: function () { mini.unmask('interlockProtectionPanel'); mini.alert(_loginUserLanguageResource.exceptionThrow, _loginUserLanguageResource.tip); }
 });
}

//================================================================
//加载附加信息标签数据
//================================================================
function loadAdditionalInfoByTabName(tabName) {
    if (!tabName) return;

    var deviceId   = _dmSelectedDeviceId;
    var deviceName = _dmCurrentDeviceName;
    var appScen    = _dmCurrentApplicationScenarios;
    var calcType   = _dmCurrentCalculateType;

    if (tabName === 'calculateData') {
        var calculateDataTabs = mini.get('deviceCalculateDataTabs');
        if (calculateDataTabs) {
            var activeSubTab = calculateDataTabs.getActiveTab();
            if (activeSubTab) {
                loadCalculateDataByTabName(activeSubTab.name);
            }
        }
    } else if (tabName === 'additionalInfo') {
        CreateAndLoadDeviceAdditionalInfoTable(deviceId, deviceName, true);
    } else if (tabName === 'auxiliaryDevice') {
        CreateAndLoadDeviceAuxiliaryDeviceInfoTable(deviceId, deviceName, calcType, true);
    } else if (tabName === 'videoInfo') {
        CreateAndLoadVideoInfoTable(deviceId, deviceName, true);
    } else if (tabName === 'fsDiagramConstruction') {
        CreateAndLoadFSDiagramConstructionDataTable(deviceId, deviceName, appScen, true);
    } else if (tabName === 'systemParameter') {
        CreateAndLoadDeviceSystemParameterTable(deviceId, deviceName, appScen, true);
    } else if (tabName === 'intelligentFrequencyConversion') {
        CreateAndLoadDeviceIntelligentFrequencyConversionTable(deviceId, deviceName, appScen, true);
    } else if (tabName === 'interlockProtection') {
        CreateAndLoadDeviceInterlockProtectionTable(deviceId, deviceName, appScen, true);
    } else if (tabName === 'diagramFiltering') {
        CreateAndLoadDeviceDiagramFilteringTable(deviceId, deviceName, appScen, true);
    } else if (tabName === 'sceneModel') {                      // ★ 新增
        CreateAndLoadDeviceSceneModelInfoTable(deviceId, deviceName, calcType, true);
    } else if (tabName === 'cbmParameters') {                   // ★ 新增：CBM 参数（按 ExtJS 补齐）
        CreateAndLoadCBMParametersTable(deviceId, deviceName, calcType, true);
    }
}

//================================================================
//加载生产数据配置子标签数据
//================================================================
function loadCalculateDataByTabName(tabName) {
 if (!tabName) return;

 var deviceId   = _dmSelectedDeviceId;
 var deviceName = _dmCurrentDeviceName;
 var appScen    = _dmCurrentApplicationScenarios;

 if (tabName === 'wellboreData') {
     // ★ 井筒数据：根据 _dmCurrentCalculateType 决定表结构
     CreateAndLoadProductionDataTable(deviceId, deviceName, appScen, true);
 } else if (tabName === 'pumpingUnitData') {
     CreateAndLoadPumpingInfoTable(deviceId, deviceName, appScen, true);
     CreatePumpingUnitDetailedInformationTable();
     CreateAndLoadDevicePumpingUnitPTFTable();
 }
}

// ================================================================
// 加载设备列表
// ================================================================
function CreateAndLoadDeviceInfoTable(isNew) {
    if (isNew && deviceInfoJspreadsheetHelper != null) {
        if (deviceInfoJspreadsheetHelper.sheet != undefined) {
            deviceInfoJspreadsheetHelper.destroy();
        }
        deviceInfoJspreadsheetHelper = null;
    }

    var leftOrgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id').getValue() : '';
    var deviceType = getCurrentDeviceType();
    var dictDeviceType = deviceType;
    if (dictDeviceType && dictDeviceType.indexOf(',') > -1) {
        dictDeviceType = getCurrentFirstDeviceType();
    }

    var deviceCombo = mini.get('dmDeviceCombo');
    var deviceName = deviceCombo ? (deviceCombo.getValue() || '') : '';
    var signInIdCombo = mini.get('dmSignInIdCombo');
    var signInId = signInIdCombo ? (signInIdCombo.getValue() || '') : '';

    var maskEl = 'DeviceTablePanel_id';
    mini.mask({
        el: maskEl,
        cls: 'mini-mask-loading',
        html: _loginUserLanguageResource.loadingData
    });

    $.ajax({
        url: context + '/wellInformationManagerController/doWellInformationShow',
        type: 'POST',
        data: {
            deviceName: deviceName,
            signInId: signInId,
            deviceType: deviceType,
            dictDeviceType: dictDeviceType,
            recordCount: 50,
            orgId: leftOrgId,
            page: 1,
            limit: 10000
        },
        dataType: 'json',
        success: function (result) {
            mini.unmask(maskEl);

            if (deviceInfoJspreadsheetHelper == null
                || deviceInfoJspreadsheetHelper.sheet == null
                || deviceInfoJspreadsheetHelper.sheet == undefined) {

                deviceInfoJspreadsheetHelper = DeviceInfoJspreadsheetHelper.createNew('DeviceTableDiv_id');
                deviceInfoJspreadsheetHelper.dataLength = result.totalCount;

                var colHeaders = [];
                var columns = [];

                for (var i = 0; i < result.columns.length; i++) {
                    var col = result.columns[i];
                    colHeaders.push(col.header);
                    columns.push(buildDeviceColumn(col, result));
                }

                deviceInfoJspreadsheetHelper.colHeaders = colHeaders;
                deviceInfoJspreadsheetHelper.columns = columns;

                if (result.totalRoot.length == 0) {
                    deviceInfoJspreadsheetHelper.hiddenRows = [0];
                    deviceInfoJspreadsheetHelper.createTable([{}]);
                } else {
                    deviceInfoJspreadsheetHelper.hiddenRows = [];
                    deviceInfoJspreadsheetHelper.createTable(result.totalRoot);
                }
            } else {
                deviceInfoJspreadsheetHelper.dataLength = result.totalCount;
                if (result.totalRoot.length == 0) {
                    deviceInfoJspreadsheetHelper.hiddenRows = [0];
                    deviceInfoJspreadsheetHelper.loadData([{}]);
                } else {
                    deviceInfoJspreadsheetHelper.hiddenRows = [];
                    deviceInfoJspreadsheetHelper.loadData(result.totalRoot);
                }
            }

            if (deviceInfoJspreadsheetHelper.sheet && deviceInfoJspreadsheetHelper.hiddenRows.length > 0) {
                for (var hi = 0; hi < deviceInfoJspreadsheetHelper.hiddenRows.length; hi++) {
                    try { deviceInfoJspreadsheetHelper.sheet.hideRow(deviceInfoJspreadsheetHelper.hiddenRows[hi]); } catch (e) {}
                }
            }

            // ---------- 默认选中 ----------
            if (result.totalRoot.length == 0) {
                _dmDeviceSelectRow = '';
                _dmDeviceSelectEndRow = '';
                deviceInfoJspreadsheetHelper.focusCell(0, 'deviceName');

                _dmSelectedDeviceId            = 0;
                _dmCurrentDeviceName           = '';
                _dmCurrentApplicationScenarios = 0;
                _dmCurrentCalculateType        = 0;

                updateDeviceAdditionalInfoTabs({});
            } else {
                // ★ 恢复目标：优先 _dmRestoreState.deviceId（切标签保留的），其次 _dmSelectedDeviceId
                var restoreId = _dmRestoreState.deviceId || _dmSelectedDeviceId;

                var selectRow = 0;
                if (restoreId > 0) {
                    for (var si = 0; si < result.totalRoot.length; si++) {
                        if (String(result.totalRoot[si].id) === String(restoreId)) {
                            selectRow = si;
                            break;
                        }
                    }
                }
                _dmDeviceSelectRow = selectRow;
                deviceInfoJspreadsheetHelper.focusCell(selectRow, 'deviceName');
                _dmDeviceSelectEndRow = selectRow;

                var recordId = deviceInfoJspreadsheetHelper.getValue(selectRow, 'id');
                var devName  = deviceInfoJspreadsheetHelper.getValue(selectRow, 'deviceName');

                var deviceTabInstance = deviceInfoJspreadsheetHelper.getValue(selectRow, 'deviceTabInstance');
                var deviceTabInstanceInfo = getDeviceTabInstanceInfo(deviceTabInstance);
                var calculateType = deviceTabInstanceInfo.calculateType || 0;

                var applicationScenarios = getApplicationScenariosValue(
                    deviceInfoJspreadsheetHelper.getValue(selectRow, 'applicationScenariosName'));

                _dmSelectedDeviceId            = recordId;
                _dmCurrentDeviceName           = devName;
                _dmCurrentApplicationScenarios = applicationScenarios;
                _dmCurrentCalculateType        = calculateType;

                updateDeviceAdditionalInfoTabs(deviceTabInstanceInfo);
            }

            _dmDeviceTotalCount = result.totalCount;
            var totalLabel = document.getElementById('dmDeviceTotalCountLabel');
            if (totalLabel) {
                totalLabel.textContent = _loginUserLanguageResource.totalCount + '：' + result.totalCount;
            }

            deviceInfoJspreadsheetHelper.initSignInIdAndSlaveMap(result.totalRoot);
            deviceInfoJspreadsheetHelper.applyStyles();

            // ★ 首次加载完成后解除抑制
            if (_dmSuppressSave.value) {
                setTimeout(function () { _dmSuppressSave.value = false; }, 100);
            }
        },
        error: function () {
            mini.unmask(maskEl);
            mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
        }
    });
}

// ================================================================
// 根据后端返回的列元数据构建列配置（type / source），具体 CE 列由 helper.buildColumns 生成
// ================================================================
function buildDeviceColumn(col, result) {
    var fieldKey = String(col.dataIndex).toUpperCase();
    var cfg = { data: col.dataIndex };

    if (fieldKey === 'ID') {
        cfg.type = 'hidden';
    } else if (fieldKey === 'LIFTINGTYPENAME') {
        cfg.type = 'dropdown';
        cfg.source = (typeof pcpHidden !== 'undefined' && pcpHidden)
            ? [_loginUserLanguageResource.SRPCalculate]
            : ['抽油机井', '螺杆泵井'];
    } else if (fieldKey === 'DEVICETYPENAME') {
        cfg.type = 'dropdown';
        cfg.source = result.deviceTypeDropdownData || [];
    } else if (fieldKey === 'DEVICETABINSTANCE') {
        cfg.type = 'dropdown';
        cfg.source = result.tabInstanceDropdownData || [];
    } else if (fieldKey === 'INSTANCENAME') {
        cfg.type = 'dropdown';
        cfg.source = result.instanceDropdownData || [];
    } else if (fieldKey === 'DISPLAYINSTANCENAME') {
        cfg.type = 'dropdown';
        cfg.source = result.displayInstanceDropdownData || [];
    } else if (fieldKey === 'REPORTINSTANCENAME') {
        cfg.type = 'dropdown';
        cfg.source = result.reportInstanceDropdownData || [];
    } else if (fieldKey === 'ALARMINSTANCENAME') {
        cfg.type = 'dropdown';
        cfg.source = result.alarmInstanceDropdownData || [];
    } else if (fieldKey === 'APPLICATIONSCENARIOSNAME') {
        cfg.type = 'dropdown';
        cfg.source = result.applicationScenariosDropdownData || [];
    } else if (fieldKey === 'STATUSNAME') {
        cfg.type = 'dropdown';
        cfg.source = [_loginUserLanguageResource.enable, _loginUserLanguageResource.disable];
    } else if (fieldKey === 'TCPTYPE') {
        cfg.type = 'dropdown';
        cfg.source = ['', 'TCP Client', 'TCP Server'];
    } else if (fieldKey === 'SORTNUM' || fieldKey === 'SLAVE' || fieldKey === 'PEAKDELAY') {
        cfg.type = 'text';
    } else if (fieldKey === 'IPPORT') {
        cfg.type = 'text';
    } else if (fieldKey === 'COMMISSIONINGDATE') {
        cfg.type = 'calendar';
    } else if (fieldKey === 'CALCULATETYPENAME') {
        cfg.type = 'dropdown';
        cfg.source = [
            _loginUserLanguageResource.nothing,
            _loginUserLanguageResource.SRPCalculate,
            _loginUserLanguageResource.PCPCalculate
        ];
    } else if (fieldKey === 'ORGNAME') {
        cfg.type = 'text';
    }
    return cfg;
}

// ================================================================
// 工具：根据名称获取应用场景数值
// ================================================================
function getApplicationScenariosValue(name) {
    var R = _loginUserLanguageResource;
    if (name == R.applicationScenarios1) return 1;
    if (name == R.applicationScenarios2) return 2;
    return 0;
}

// ================================================================
// 根据所选设备的实例配置，控制右侧面板和标签的显示 / 激活
// ================================================================
function updateDeviceAdditionalInfoTabs(deviceTabInstanceInfo) {
    var additionalTabs = mini.get('deviceAdditionalTabs');
    var splitter = mini.get('dmMainSplitter');
    if (!additionalTabs || !splitter) return;

    ensureCbmTab();
    var tabs = additionalTabs.getTabs();
    if (!tabs || tabs.length < 11) return;   // ★ 10 个原有 tab + CBM 参数

    // ---------- 1) 解析配置 ----------
    var calculateType = (deviceTabInstanceInfo.calculateType == undefined) ? 0 : deviceTabInstanceInfo.calculateType;
    var cfg = deviceTabInstanceInfo.config;

    var showAdditionalInformation = false;
    var showAuxiliaryDevice = false;
    var showCalculateDataConfig = false;
    var showVideoConfig = false;
    var showFSDiagramConstruction = false;
    var showSystemParameterConfig = false;
    var showIntelligentFrequencyConversion = false;
    var showInterlockProtection = false;
    var showDiagramFiltering = false;
    var showSceneModel = false;
    var showCBMParameters = false;           // ★ 新增

    if (cfg != undefined && cfg.PrimaryDevice != undefined) {
        var pd = cfg.PrimaryDevice;
        showAdditionalInformation = (pd.AdditionalInformation != undefined) ? pd.AdditionalInformation : false;
        showAuxiliaryDevice = (pd.AuxiliaryDevice != undefined) ? pd.AuxiliaryDevice : false;
        showVideoConfig = (pd.VideoConfig != undefined) ? pd.VideoConfig : false;
        showCalculateDataConfig = (pd.CalculateDataConfig != undefined) ? pd.CalculateDataConfig : false;
        showFSDiagramConstruction = (pd.FSDiagramConstruction != undefined) ? pd.FSDiagramConstruction : false;
        showSystemParameterConfig = (pd.SystemParameterConfig != undefined) ? pd.SystemParameterConfig : false;
        showIntelligentFrequencyConversion = (pd.IntelligentFrequencyConversion != undefined) ? pd.IntelligentFrequencyConversion : false;
        showInterlockProtection = (pd.InterlockProtection != undefined) ? pd.InterlockProtection : false;
        showDiagramFiltering = (pd.DiagramFiltering != undefined) ? pd.DiagramFiltering : false;
        showSceneModel = (pd.SceneModel != undefined) ? pd.SceneModel : false;
        showCBMParameters = (pd.CBMParameters != undefined) ? pd.CBMParameters : false;   // ★ 新增
    }

    if (calculateType == 0) {
        showCalculateDataConfig = false;
        showFSDiagramConstruction = false;
        showDiagramFiltering = false;
    } else if (calculateType == 2) {
        showFSDiagramConstruction = false;
        showDiagramFiltering = false;
    }

    // ---------- 2) 是否要显示整个右侧 ----------
    var anyVisible = showAdditionalInformation
        || showAuxiliaryDevice
        || showCalculateDataConfig
        || showVideoConfig
        || showFSDiagramConstruction
        || showSystemParameterConfig
        || showIntelligentFrequencyConversion
        || showInterlockProtection
        || showDiagramFiltering
        || showSceneModel
        || showCBMParameters;                // ★ 新增

    if (!anyVisible) {
        splitter.hidePane(2);
        return;
    }

    splitter.showPane(2);

    // ---------- 3) 更新每个 tab 的可见性 ----------
    var visibleMap = {
        'additionalInfo': showAdditionalInformation,
        'auxiliaryDevice': showAuxiliaryDevice,
        'calculateData': showCalculateDataConfig,
        'videoInfo': showVideoConfig,
        'fsDiagramConstruction': showFSDiagramConstruction,
        'systemParameter': showSystemParameterConfig,
        'intelligentFrequencyConversion': showIntelligentFrequencyConversion,
        'interlockProtection': showInterlockProtection,
        'diagramFiltering': showDiagramFiltering,
        'sceneModel': showSceneModel,
        'cbmParameters': showCBMParameters             // ★ 新增
    };

    additionalTabs.updateTab(tabs[0], { visible: showAdditionalInformation });
    additionalTabs.updateTab(tabs[1], { visible: showAuxiliaryDevice });
    additionalTabs.updateTab(tabs[2], { visible: showCalculateDataConfig });
    additionalTabs.updateTab(tabs[3], { visible: showVideoConfig });
    additionalTabs.updateTab(tabs[4], { visible: showFSDiagramConstruction });
    additionalTabs.updateTab(tabs[5], { visible: showSystemParameterConfig });
    additionalTabs.updateTab(tabs[6], { visible: showIntelligentFrequencyConversion });
    additionalTabs.updateTab(tabs[7], { visible: showInterlockProtection });
    additionalTabs.updateTab(tabs[8], { visible: showDiagramFiltering });
    additionalTabs.updateTab(tabs[9], { visible: showSceneModel });
    additionalTabs.updateTab(tabs[10], { visible: showCBMParameters });   // ★ 新增

    // ---------- 4) 决定激活的标签 ----------
    var currentActive = additionalTabs.getActiveTab();
    var currentName = currentActive ? currentActive.name : '';

    if (currentName && visibleMap[currentName]) {
        dispatchTabLoad(currentName);
    } else {
        for (var i = 0; i < tabs.length; i++) {
            if (visibleMap[tabs[i].name]) {
                additionalTabs.activeTab(tabs[i]);
                break;
            }
        }
    }
}

// ================================================================
// 生产数据配置内部子标签
// ================================================================
function updateCalculateDataSubTabs(calculateType) {
    var calculateDataTabs = mini.get('deviceCalculateDataTabs');
    if (!calculateDataTabs) return;
    var cdTabs = calculateDataTabs.getTabs();
    if (!cdTabs || cdTabs.length < 2) return;

    calculateDataTabs.updateTab(cdTabs[0], { visible: true });
    var showPumping = (calculateType == 1);
    calculateDataTabs.updateTab(cdTabs[1], { visible: showPumping });

    var activeSubTab = calculateDataTabs.getActiveTab();
    var activeSubName = activeSubTab ? activeSubTab.name : '';

    if (activeSubName === 'pumpingUnitData' && !showPumping) {
        calculateDataTabs.activeTab(cdTabs[0]);
        return;
    }

    var activeVisible = false;
    if (activeSubName) {
        for (var i = 0; i < cdTabs.length; i++) {
            if (cdTabs[i].name === activeSubName && cdTabs[i].visible !== false) {
                activeVisible = true;
                break;
            }
        }
    }
    if (!activeVisible) {
        for (var j = 0; j < cdTabs.length; j++) {
            if (cdTabs[j].visible !== false) {
                calculateDataTabs.activeTab(cdTabs[j]);
                return;
            }
        }
    }

    // 子 tab 未变化 → 主动加载当前激活子 tab 的数据
    loadCalculateDataByTabName(activeSubName);
}

// ================================================================
// 辅助：获取设备 tab 实例配置
// ================================================================
function getDeviceTabInstanceInfo(name) {
    var r = {};
    $.ajax({
        url: context + '/operationMaintenanceController/getDeviceTabInstanceConfig',
        type: 'POST',
        async: false,
        data: { name: name },
        dataType: 'json',
        success: function (resp) { r = resp || {}; }
    });
    return r;
}

// ================================================================
// 主设备表冻结列（行号列 + 设备名称列，CSS sticky；参考 ExtJS CommUtils.applyJspFrozenColumns）
// ================================================================
function applyDmFrozenColumns(instance, divid, colIndex) {
    if (!instance || !instance.table || !divid) return;
    var targetIdx = parseInt(colIndex, 10);
    if (isNaN(targetIdx) || targetIdx < 0) return;
    var styleId = 'dmJspFrozenCss_' + divid;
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
// 主设备表 Jspreadsheet CE v5 Helper
// 明细规则（列/只读/背景/合并/下拉/判重/联动）以 ExtJS 版 DeviceInfoPanel.js 为准
// ================================================================
var DeviceInfoJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true;
        helper.colHeaders = [];
        helper.columns = [];
        helper.columnsConfig = [];
        helper.fields = [];
        helper.fieldToIndex = {};
        helper.dropdownFields = {};
        helper.dataLength = 0;
        helper.hiddenRows = [];
        helper.fixedColumnsStart = 0;
        helper.rows = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;
        helper._suppressSelection = false;

        helper.AllData = {};
        helper.updatelist = [];
        helper.delidslist = [];
        helper.insertlist = [];
        helper._saving = false;
        helper._savingAt = 0;

        helper.signInIdAndSlaveMap = new Map();

        var EMPTY = '\u00A0';
        helper.EMPTY = EMPTY;

        helper.normalize = function (v) {
            if (v === EMPTY) return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.formatFieldValue = function (field, value) {
            var v = helper.normalize(value);
            // 投产日期：后台用 TO_DATE(:commdate,'yyyy-mm-dd')，只接受 YYYY-MM-DD
            if (String(field).toLowerCase() === 'commissioningdate' && v !== '') {
                v = String(v).substring(0, 10);
            }
            return v;
        };
        helper.toSource = function (list) {
            var arr = [], hasEmpty = false;
            (list || []).forEach(function (v) {
                if (v === null || v === undefined || v === '' || v === EMPTY) { hasEmpty = true; return; }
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
            helper.dropdownFields = {};
            for (var i = 0; i < helper.columns.length; i++) {
                var cfg = helper.columns[i] || {};
                var f = cfg.data || '';
                helper.fields.push(f);
                helper.fieldToIndex[f.toLowerCase()] = i;
                if ((cfg.type || '').toLowerCase() === 'dropdown') helper.dropdownFields[f.toLowerCase()] = true;
            }
        };
        helper.to2DArray = function (data) {
            helper.rebuildFieldMap();
            var rows = (data || []).map(function (row) {
                if (Array.isArray(row)) return row;
                return helper.fields.map(function (f) {
                    var v = row[f];
                    if (v === null || v === undefined) v = '';
                    if (helper.dropdownFields[f.toLowerCase()] && (v === '' || v === EMPTY)) v = EMPTY;
                    return v;
                });
            });
            if (rows.length === 0) {
                rows = [helper.fields.map(function (f) {
                    return helper.dropdownFields[f.toLowerCase()] ? EMPTY : '';
                })];
            }
            return rows;
        };
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function (row) {
                return row.map(function (cell) { return helper.normalize(cell); });
            });
        };
        helper.getRowData = function (row) {
            var d = helper.getData();
            return d[row] || [];
        };
        helper.getDataAtRow = function (row) { return helper.getRowData(row); };
        helper.getColumnData = function (col) {
            return helper.getData().map(function (row) { return row[col]; });
        };
        helper.getDataAtCell = function (row, col) {
            var d = helper.getData();
            return d[row] ? d[row][col] : '';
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
            if (helper.dropdownFields[String(prop).toLowerCase()] && (v === '' || v === EMPTY)) v = EMPTY;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), v, true);
        };
        helper.setValueAt = function (row, col, value) {
            if (!helper.sheet) return;
            helper.sheet.setValueFromCoords(parseInt(col, 10), parseInt(row, 10), value, true);
        };
        helper.getObjects = function () {
            return helper.getData().map(function (row) {
                var o = {};
                for (var i = 0; i < helper.fields.length; i++) o[helper.fields[i]] = helper.normalize(row[i]);
                return o;
            });
        };

        // ---------- 唯一性映射 ----------
        helper.initSignInIdAndSlaveMap = function (data) {
            helper.signInIdAndSlaveMap.clear();
            (data || []).forEach(function (row, index) {
                var signInId = row.signInId;
                var slave = row.slave;
                if ((signInId === undefined || !signInId) || (slave === undefined || !slave)) return;
                var value = signInId + '_' + slave;
                if (!helper.signInIdAndSlaveMap.has(value)) {
                    helper.signInIdAndSlaveMap.set(value, [index]);
                } else {
                    helper.signInIdAndSlaveMap.get(value).push(index);
                }
            });
        };
        helper.getDuplicateCount = function () {
            var n = 0;
            helper.signInIdAndSlaveMap.forEach(function (indexes) { if (indexes.length > 1) n += indexes.length; });
            return n;
        };
        helper.getDuplicateRowList = function () {
            var list = [];
            helper.signInIdAndSlaveMap.forEach(function (indexes) {
                if (indexes.length > 1) for (var i = 0; i < indexes.length; i++) list.push(indexes[i]);
            });
            return list;
        };
        helper.refreshDuplicateMap = function () {
            if (!helper.sheet) return;
            var signInIdx = helper.fieldToIndex['signinid'];
            var slaveIdx = helper.fieldToIndex['slave'];
            if (signInIdx === undefined || slaveIdx === undefined) return;
            var data = helper.sheet.getData();
            helper.signInIdAndSlaveMap.clear();
            for (var i = 0; i < data.length; i++) {
                var signInId = helper.normalize(data[i][signInIdx]);
                var slave = helper.normalize(data[i][slaveIdx]);
                if (!isNotVal(signInId) || !isNotVal(slave)) continue;
                var key = signInId + '_' + slave;
                if (!helper.signInIdAndSlaveMap.has(key)) {
                    helper.signInIdAndSlaveMap.set(key, [i]);
                } else {
                    helper.signInIdAndSlaveMap.get(key).push(i);
                }
            }
        };

        // ---------- 校验（复用 CommUtils 规则，仅替换取 cell 方式） ----------
        helper.legacyCheck = function (fn, value, row, col) {
            var ok = true;
            var fake = {
                getCellAt: function (r, c) {
                    return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                },
                columns: helper.columns
            };
            fn(value, function (result) { ok = result; }, row, col, fake);
            return ok;
        };
        helper.isValidField = function (field, value, row, col) {
            var v = helper.normalize(value);
            if (field === 'orgName') return helper.legacyCheck(jspreadsheetDataCheck_Org, v, row, col);
            if (field === 'sortNum' || field === 'slave' || field === 'peakDelay') {
                return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, v, row, col);
            }
            if (field === 'ipPort') return helper.legacyCheck(jspreadsheetDataCheck_IpPort_Nullable, v, row, col);
            return true;
        };

        // ---------- 只读判定 ----------
        helper.tcpTypeKey = function (row) {
            return String(helper.normalize(helper.getValue(row, 'tcpType'))).replace(/\s+/g, '').toUpperCase();
        };
        helper.isCellReadOnly = function (col, row) {
            col = parseInt(col, 10); row = parseInt(row, 10);
            var editFlag = parseInt(_dmModuleRight.editFlag);
            if (editFlag !== 1 || helper.dataLength === 0 || col < 0) return true;
            var field = helper.fields[col];
            if (field === 'allPath' || field === 'productionDataUpdateTime') return true;
            if (field === 'deviceTypeName' && isNumber(getCurrentDeviceType())) return true;
            var tcp = helper.tcpTypeKey(row);
            if (field === 'signInId' && tcp === 'TCPSERVER') return true;
            if (field === 'ipPort' && tcp === 'TCPCLIENT') return true;
            return false;
        };

        // ---------- 铺满宽度 ----------
        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance) return;
            if (!containerWidth) {
                var container = document.getElementById(helper.divid);
                if (container && container.parentNode) containerWidth = container.parentNode.clientWidth;
                else if (container) containerWidth = container.clientWidth;
            }
            if (!containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                var cols = instance.options.columns || [];
                var visibleCols = [], totalBaseWidth = 0;
                for (var i = 0; i < cols.length; i++) {
                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
                    var baseW = cols[i].width || 100;
                    visibleCols.push({ index: i, baseWidth: baseW });
                    totalBaseWidth += baseW;
                }
                var availableWidth = containerWidth - 10;
                if (availableWidth <= 0 || totalBaseWidth <= 0 || visibleCols.length === 0) return;
                var minWidthOf = function (colIndex) {
                    var title = String(helper.colHeaders[colIndex] || '');
                    var px = 0;
                    for (var k = 0; k < title.length; k++) {
                        px += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(title.charAt(k)) ? 14 : 8;
                    }
                    var min = Math.max(70, px + 28);
                    var colType = cols[colIndex] && cols[colIndex].type;
                    if (colType === 'dropdown') min = Math.max(min, 100);
                    if (colType === 'calendar') min = Math.max(min, 120);
                    var field = String(helper.fields[colIndex] || '').toLowerCase();
                    if (field === 'orgname' || field === 'productiondataupdatetime'
                            || title.indexOf('隶属单位') >= 0 || title.indexOf('更新日期') >= 0) {
                        min = Math.max(min, 150);
                    }
                    return min;
                };
                var allocatedWidth = 0;
                for (var j = 0; j < visibleCols.length; j++) {
                    var item = visibleCols[j];
                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
                    var colMin = minWidthOf(item.index);
                    if (newWidth < colMin) newWidth = colMin;
                    allocatedWidth += newWidth;
                    try { instance.setWidth(item.index, newWidth); } catch (e) {}
                }
                if (allocatedWidth < availableWidth && visibleCols.length > 0) {
                    var lastItem = visibleCols[visibleCols.length - 1];
                    var lastWidth = Math.floor(availableWidth * (lastItem.baseWidth / totalBaseWidth));
                    var lastMin = minWidthOf(lastItem.index);
                    if (lastWidth < lastMin) lastWidth = lastMin;
                    lastWidth += (availableWidth - allocatedWidth);
                    try { instance.setWidth(lastItem.index, lastWidth); } catch (e) {}
                }
            }, 50);
        };

        // ---------- 样式：黑字 / 灰底只读 / 非法高亮 / 重复判红 ----------
        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                helper.refreshDuplicateMap();
                var d = helper.sheet.getData();
                var duplicateRows = helper.getDuplicateRowList();
                var signInIdx = helper.fieldToIndex['signinid'];
                var slaveIdx = helper.fieldToIndex['slave'];
                var editFlag = parseInt(_dmModuleRight.editFlag);
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var i = 0; i < children.length; i++) {
                            children[i].style.setProperty('color', '#000000', 'important');
                        }
                        var field = helper.fields[c];
                        var ro = helper.isCellReadOnly(c, r);
                        var bg = ro ? 'rgb(245, 245, 245)' : '';
                        if (ro) {
                            el.classList.add('readonly');
                            el.classList.remove('jss_dropdown');
                        } else {
                            // CE v5 以 DOM 的 readonly 类判定单元格是否可编辑；
                            // tcpType 切换后（如 signInId/ipPort 解除只读）必须移除旧类，否则背景变白仍无法编辑
                            el.classList.remove('readonly');
                            if (helper.dropdownFields[String(field).toLowerCase()]) {
                                el.classList.add('jss_dropdown');
                            } else {
                                el.classList.remove('jss_dropdown');
                            }
                        }
                        var value = helper.normalize(d[r][c]);
                        el.classList.remove('jsp-duplicate');
                        if (field === 'instanceName' || field === 'tcpType' || field === 'deviceTabInstance') {
                            if (value === '') bg = '#FF4C42';
                        }
                        if (c === signInIdx || c === slaveIdx) {
                            if (duplicateRows.indexOf(r) > -1
                                    && signInIdx !== undefined && slaveIdx !== undefined
                                    && isNotVal(helper.normalize(d[r][signInIdx]))
                                    && isNotVal(helper.normalize(d[r][slaveIdx]))) {
                                bg = '#FF4C42';
                                el.classList.add('jsp-duplicate');
                            }
                        }
                        if (!ro && editFlag === 1 && !helper.isValidField(field, value, r, c)) {
                            bg = '#f09614';
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 100);
        };
        helper.render = function () { helper.applyStyles(); };

        helper.focusCell = function (row, prop, silent) {
            if (!helper.sheet) return;
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined) return;
            if (silent !== false) helper._suppressSelection = true;
            try { helper.sheet.updateSelectionFromCoords(idx, parseInt(row, 10), idx, parseInt(row, 10)); } catch (e) {}
            if (silent !== false) helper._suppressSelection = false;
        };
        helper.loadData = function (data) {
            if (!helper.sheet) { helper.createTable(data); return; }
            var rows = helper.to2DArray(data);
            helper.rows = rows;
            helper.sheet.setData(rows);
            try { helper.sheet.showRow(0); } catch (e) {}
            helper.applyStyles();
        };

        // ---------- jSuites 日历：只显示日期网格 ----------
        helper.ensureCalendarCss = function () {
            if (document.getElementById('dmDeviceCalendarMinCss')) return;
            var st = document.createElement('style');
            st.id = 'dmDeviceCalendarMinCss';
            st.type = 'text/css';
            st.appendChild(document.createTextNode('.jcalendar-weekday{display:none!important}'));
            (document.head || document.getElementsByTagName('head')[0]).appendChild(st);
        };
        helper.getCalendarLocale = function () {
            helper.ensureCalendarCss();
            return {
                months: ['1','2','3','4','5','6','7','8','9','10','11','12'],
                controls: 0,
                resetButton: false
            };
        };

        // ---------- 建表 ----------
        helper.buildColumns = function () {
            var cols = [];
            for (var i = 0; i < helper.fields.length; i++) {
                var cfg = helper.columns[i] || {};
                var field = helper.fields[i];
                var c = {
                    title: helper.colHeaders[i] || field,
                    width: cfg.width || 100,
                    data: field,
                    type: 'text'
                };
                if (String(field).toLowerCase() === 'id') {
                    c.type = 'hidden';
                    c.width = 0;
                    c.readOnly = true;
                } else if (String(field).toLowerCase() === 'commissioningdate'
                        || (cfg.type || '').toLowerCase() === 'calendar') {
                    c.type = 'calendar';
                    c.width = Math.max(c.width, 120);
                    c.options = $.extend({
                        format: 'YYYY-MM-DD',
                        readonly: 0,
                        today: 0,
                        time: 0,
                        resetButton: true
                    }, helper.getCalendarLocale());
                } else if ((cfg.type || '').toLowerCase() === 'dropdown') {
                    c.type = 'dropdown';
                    c.autocomplete = true;
                    var src = helper.toSource(cfg.source || []);
                    (helper.rows || []).forEach(function (row) {
                        var v = helper.normalize(row[i]);
                        if (v !== '' && src.indexOf(String(v)) < 0) src.push(String(v));
                    });
                    if (src.length === 0) src.push(EMPTY);
                    c.source = src;
                    if (field === 'displayInstanceName' || field === 'alarmInstanceName') {
                        (function (targetField) {
                            c.filter = function (element, cell, x, y, source) {
                                var acqInstanceName = helper.getValue(y, 'instanceName');
                                var info = getInstanceUnitAndProtocol(acqInstanceName, 1, 0);
                                var list = targetField === 'displayInstanceName'
                                    ? (info.displayInstanceList || []) : (info.alarmInstanceList || []);
                                return helper.toSource(list);
                            };
                        })(field);
                    }
                }
                cols.push(c);
            }
            return cols;
        };

        helper.bindEvents = function (element) {
            $(element).off('.dmDeviceSelect').off('.dmDeviceTip');
            $(element).on('mousedown.dmDeviceSelect', function (e) {
                // jSuites 日期弹层内的点击不是行选择
                if ($(e.target).closest('.jcalendar').length > 0) return;
                var td = $(e.target).closest('td')[0];
                if (!td) return;
                var yAttr = td.getAttribute('data-y');
                // 表头右侧列宽拖动热区：放行给原生列宽拖动，
                // 不调用 clearSelection 重建右侧面板（会打断 mousemove/mouseup）
                if (yAttr === null && td.getAttribute('data-x') !== null) {
                    var rect = td.getBoundingClientRect();
                    if (rect.width - (e.clientX - rect.left) <= 10) return;
                }
                if (yAttr === null || yAttr === undefined || yAttr === '') {
                    helper.clearSelection();
                }
            });
            $(element).on('mouseover.dmDeviceTip', 'td[data-y]', function (e) {
                var x = parseInt($(this).attr('data-x'));
                var y = parseInt($(this).attr('data-y'));
                if (!isNaN(x) && !isNaN(y) && e.buttons === 1) {
                    _dmDeviceSelectEndRow = y;
                }
                if (isNaN(x) || isNaN(y) || !helper.sheet) return;
                var rawValue = helper.normalize(helper.sheet.getValueFromCoords(x, y));
                if (isNotVal(rawValue)) {
                    this.title = String(rawValue);
                }
            });
        };

        helper.clearSelection = function () {
            helper._pendingRow = null;
            helper._loadedRow = null;
            _dmDeviceSelectRow = '';
            _dmDeviceSelectEndRow = '';

            _dmSelectedDeviceId            = 0;
            _dmCurrentDeviceName           = '';
            _dmCurrentApplicationScenarios = 0;
            _dmCurrentCalculateType        = 0;

            updateDeviceAdditionalInfoTabs({});
        };

        // 选中行为：记录起止行 → 延迟到 mouseup 再重建右侧表
        helper.handleRowSelection = function (startRow, endRow) {
            if (startRow < 0) startRow = 0;
            if (endRow < 0) endRow = 0;
            if (startRow > endRow) { var t = startRow; startRow = endRow; endRow = t; }
            _dmDeviceSelectRow = startRow;
            _dmDeviceSelectEndRow = endRow;
            helper.scheduleRightPane(startRow);
        };

        helper.loadRightPane = function (startRow) {
            if (startRow < 0) return;
            var recordId = helper.getValue(startRow, 'id');
            var deviceName = helper.getValue(startRow, 'deviceName');
            var deviceTabInstance = helper.getValue(startRow, 'deviceTabInstance');
            var deviceTabInstanceInfo = getDeviceTabInstanceInfo(deviceTabInstance);
            var calculateType = deviceTabInstanceInfo.calculateType || 0;
            var applicationScenarios = getApplicationScenariosValue(helper.getValue(startRow, 'applicationScenariosName'));

            _dmSelectedDeviceId            = recordId;
            _dmCurrentDeviceName           = deviceName;
            _dmCurrentApplicationScenarios = applicationScenarios;
            _dmCurrentCalculateType        = calculateType;

            if (recordId != null && parseInt(recordId) > 0) {
                _dmRestoreState.deviceId = String(recordId);
                saveGlobalSelection(getCurrentDeviceType(), recordId, { suppress: _dmSuppressSave.value });
            }

            updateDeviceAdditionalInfoTabs(deviceTabInstanceInfo);
        };

        // 右键菜单：只保留复制 / 粘贴 / 删除（按快捷键识别原生项，不依赖英文标题）
        helper.deviceContextMenuHandler = function (worksheet, x, y, e, items, section) {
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
                    if (key === 'copy' && (shortcutText.indexOf('ctrl+c') > -1 || shortcutText.indexOf('cmd+c') > -1)) return item;
                    if (key === 'paste' && (shortcutText.indexOf('ctrl+v') > -1 || shortcutText.indexOf('cmd+v') > -1)) return item;
                }
                return null;
            };

            var custom = [];
            var copyItem = findNative('copy');
            if (copyItem) {
                custom.push({
                    title: R.contextMenu_copy || copyItem.title,
                    shortcut: copyItem.shortcut,
                    onclick: function () { helper.copyFromCell(helper.sheet, x, y); }
                });
            }
            var pasteItem = findNative('paste');
            if (pasteItem) {
                custom.push({
                    title: R.contextMenu_paste || pasteItem.title,
                    shortcut: pasteItem.shortcut,
                    onclick: function () { helper.pasteToCell(helper.sheet, x, y); }
                });
            }

            var editFlag = parseInt(_dmModuleRight.editFlag);
            var rowIndex = parseInt(y, 10);
            if (editFlag === 1 && !isNaN(rowIndex) && rowIndex >= 0) {
                custom.push({
                    title: R.contextMenu_removeRow || '删除',
                    onclick: function () {
                        var selectedRows = worksheet.getSelectedRows ? worksheet.getSelectedRows() : [];
                        var rows = (selectedRows && selectedRows.length > 0) ? selectedRows : [rowIndex];
                        var ids = [];
                        for (var i = 0; i < rows.length; i++) {
                            var id = helper.getValue(rows[i], 'id');
                            if (id !== '' && id !== null && parseInt(id, 10) > 0) ids.push(id);
                        }
                        if (ids.length > 0) helper.delExpressCount(ids);
                        if (selectedRows && selectedRows.length > 0) worksheet.deleteRow();
                        else worksheet.deleteRow(rowIndex);
                        helper.clearSelection();
                        helper.applyStyles();
                    }
                });
            }
            return custom;
        };

        helper.applyFrozenColumns = function (instance) {
            var idx = helper.fieldToIndex['devicename'];
            if (idx === undefined) return;
            applyDmFrozenColumns(instance, helper.divid, idx);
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
            var isEdit = parseInt(_dmModuleRight.editFlag) === 1;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: helper.deviceContextMenuHandler,
                onload: function () {
                    helper.sheet = worksheets[0];
                    helper.applyFrozenColumns(helper.sheet);
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                    helper.applyStyles();
                },
                onundo: function () { self.applyStyles(); },
                onredo: function () { self.applyStyles(); },
                oninsertrow: function () { self.applyStyles(); },
                ondeleterow: function () { self.applyStyles(); },
                onselection: function (instance, x1, y1, x2, y2, origin) {
                    if (self._suppressSelection) return;
                    if (y1 < 0 || y2 < 0) {
                        self.clearSelection();
                        return;
                    }
                    self.handleRowSelection(y1, y2);
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    var oldValue = instance.getValueFromCoords(colIdx, rowIdx);
                    if (self.isCellReadOnly(colIdx, rowIdx)) return oldValue;
                    var field = self.fields[colIdx];
                    var v = self.normalize(value);
                    if (self.dropdownFields[String(field).toLowerCase()]) {
                        var opts = (field === 'displayInstanceName' || field === 'alarmInstanceName')
                            ? (function () {
                                var info = getInstanceUnitAndProtocol(self.getValue(rowIdx, 'instanceName'), 1, 0);
                                return self.toSource(field === 'displayInstanceName'
                                    ? (info.displayInstanceList || []) : (info.alarmInstanceList || []));
                            })()
                            : ((self.columnsConfig[colIdx] && self.columnsConfig[colIdx].source) || []);
                        if (v !== '' && opts.indexOf(String(v)) < 0) return oldValue;
                    }
                    return value;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    var field = self.fields[colIdx];
                    var nv = self.normalize(value);
                    var ov = self.normalize(oldValue);
                    if (nv === ov) return;
                    var recordId = self.getValue(rowIdx, 'id');
                    if (recordId !== '' && recordId !== null && parseInt(recordId, 10) > 0) {
                        var rowData = self.getRowData(rowIdx);
                        var data = {};
                        for (var j = 0; j < self.fields.length; j++) {
                            data[self.fields[j]] = self.formatFieldValue(self.fields[j], rowData[j]);
                        }
                        self.updateExpressCount(data);

                        if (field === 'applicationScenariosName') {
                            var additionalInformationType = getCurrentAdditionalInfoType();
                            if (additionalInformationType == 31 && productionJspreadsheetHelper != null
                                    && productionJspreadsheetHelper.sheet != null) {
                                productionJspreadsheetHelper.applyScenarioRows(
                                    nv == _loginUserLanguageResource.applicationScenarios0 ? 0 : 1);
                                productionJspreadsheetHelper.applyReadOnlyStyles();
                            }
                        } else if (field === 'deviceTabInstance') {
                            var deviceTabInstanceInfo = getDeviceTabInstanceInfo(nv);
                            updateDeviceAdditionalInfoTabs(deviceTabInstanceInfo);
                            var type = getCurrentAdditionalInfoType();
                            if (type == 31) {
                                var calculateType = deviceTabInstanceInfo.calculateType || 0;
                                _dmCurrentCalculateType = calculateType;
                                var deviceName = self.getValue(rowIdx, 'deviceName');
                                var applicationScenarios = getApplicationScenariosValue(self.getValue(rowIdx, 'applicationScenariosName'));
                                CreateAndLoadProductionDataTable(recordId, deviceName, applicationScenarios, true);
                            }
                        } else if (field === 'instanceName') {
                            var newInfo = getInstanceUnitAndProtocol(nv, 1, 0);
                            var oldInfo = getInstanceUnitAndProtocol(ov, 1, 0);
                            if (oldInfo.protocolCode != newInfo.protocolCode) {
                                self.setValue(rowIdx, 'displayInstanceName', '');
                                self.setValue(rowIdx, 'alarmInstanceName', '');
                            } else if (oldInfo.acqUnitId != newInfo.acqUnitId) {
                                self.setValue(rowIdx, 'displayInstanceName', '');
                            }
                        } else if (field === 'signInId' || field === 'slave') {
                            self.initSignInIdAndSlaveMap(self.getObjects());
                        }
                    }
                    if (field === 'tcpType') self.applyStyles();
                    self.applyStyles();
                },
                worksheets: [{
                    columnResize: true,
                    data: helper.rows,
                    columns: columns,
                    defaultRowHeight: 23,
                    freezeColumns: 0,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: isEdit, allowDeleteColumn: false,
                    columnDrag: false, rowDrag: false
                }]
            });

            helper.sheet = worksheets[0];
            jspAttachProtocolSheet(helper, element, helper.sheet, function (row) {
                helper.loadRightPane(row);
            });
            helper.bindEvents(element);
            helper.applyStyles();
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.dmDeviceSelect').off('.dmDeviceTip');
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        // 手动插入的空行（id 为空或负数）收集为新增项
        helper.insertExpressCount = function () {
            var ids = helper.getColumnData(0);
            for (var i = 0; i < ids.length; i++) {
                if (ids[i] == null || ids[i] < 0) {
                    var rowdata = helper.getRowData(i);
                    if (rowdata != null) {
                        var data = {};
                        for (var j = 0; j < helper.columns.length; j++) {
                            data[helper.columns[j].data] = helper.formatFieldValue(helper.columns[j].data, rowdata[j]);
                        }
                        helper.insertlist.push(data);
                    }
                }
            }
            if (helper.insertlist.length != 0) {
                helper.AllData.insertlist = helper.insertlist;
            }
        };

        helper.delExpressCount = function (ids) {
            $.each(ids, function (index, id) {
                if (id != null) helper.delidslist.push(id);
            });
            helper.AllData.delidslist = helper.delidslist;
        };

        helper.updateExpressCount = function (data) {
            if (JSON.stringify(data) != "{}") {
                var flag = true;
                $.each(helper.updatelist, function (index, node) {
                    if (node.id == data.id) {
                        flag = false;
                        helper.updatelist[index] = data;
                    }
                });
                if (flag) helper.updatelist.push(data);
                helper.AllData.updatelist = helper.updatelist;
            }
        };

        helper.screening = function () {
            if (helper.updatelist.length != 0 && helper.delidslist.length != 0) {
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

        helper.clearContainer = function () {
            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];
        };

        helper.saveData = function () {
            // 请求未返回时忽略重复点击，30 秒兜底
            if (helper._saving && (new Date().getTime() - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = new Date().getTime();

            var deviceInfoJspreadsheetData = helper.getData();
            if (!deviceInfoJspreadsheetData || deviceInfoJspreadsheetData.length === 0) {
                helper._saving = false;
                mini.alert(_loginUserLanguageResource.noDataChange, _loginUserLanguageResource.tip);
                return;
            }

            var leftOrgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id').getValue() : '';
            var deviceType = getCurrentDeviceType();

            helper.insertExpressCount();

            var selectRow = _dmDeviceSelectRow;
            if (selectRow === '' || selectRow == undefined) selectRow = 0;

            var deviceId = helper.getValue(selectRow, 'id');
            var appScenName = helper.getValue(selectRow, 'applicationScenariosName');
            var applicationScenarios = getApplicationScenariosValue(appScenName);

            var additionalInformationType = getCurrentAdditionalInfoType();

            var deviceAdditionalInformationData = collectAdditionalInformationData(
                additionalInformationType,
                deviceId,
                applicationScenarios
            );

            // 前端重复校验
            var dupList = helper.getDuplicateRowList();
            if (dupList.length > 0) {
                helper._saving = false;
                mini.alert(_loginUserLanguageResource.duplicateInfo, _loginUserLanguageResource.tip);
                return;
            }

            var maskEl = 'DeviceTablePanel_id';
            mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: _loginUserLanguageResource.submittingData });

            $.ajax({
                url: context + '/wellInformationManagerController/saveWellTableData',
                type: 'POST',
                data: {
                    deviceId: deviceId,
                    data: JSON.stringify(helper.AllData),
                    deviceAdditionalInformationData: JSON.stringify(deviceAdditionalInformationData),
                    orgId: leftOrgId,
                    deviceType: deviceType
                },
                dataType: 'json',
                success: function (rdata) {
                    mini.unmask(maskEl);
                    helper._saving = false;

                    if (rdata && rdata.success) {
                        var saveInfo = _loginUserLanguageResource.savedSuccessfully;
                        if (rdata.collisionCount > 0) {
                            saveInfo = _loginUserLanguageResource.savedSuccessfully
                                + ':' + rdata.successCount + ','
                                + _loginUserLanguageResource.saveFailed
                                + ':<font color="red">' + rdata.collisionCount + '</font>';
                            for (var i = 0; i < rdata.list.length; i++) {
                                saveInfo += '<br/><font color="red"> ' + rdata.list[i] + '</font>';
                            }
                        }
                        mini.alert(saveInfo, _loginUserLanguageResource.tip);

                        if (rdata.successCount > 0) {
                            helper.clearContainer();
                            CreateAndLoadDeviceInfoTable(true);
                        }
                    } else {
                        mini.alert('<font color=red>'
                            + _loginUserLanguageResource.saveFailed
                            + '</font>', _loginUserLanguageResource.tip);
                    }
                },
                error: function () {
                    mini.unmask(maskEl);
                    helper._saving = false;
                    mini.alert(_loginUserLanguageResource.requestFailed, _loginUserLanguageResource.tip);
                    helper.clearContainer();
                }
            });
        };

        return helper;
    }
};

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

//================================================================
//附加信息表
//================================================================
function CreateAndLoadDeviceAdditionalInfoTable(deviceId, deviceName, isNew) {
	if (deviceAdditionalInfoJspreadsheetHelper != null) {
	     if (deviceAdditionalInfoJspreadsheetHelper.sheet != undefined) {
	         deviceAdditionalInfoJspreadsheetHelper.destroy();
	     }
	     deviceAdditionalInfoJspreadsheetHelper = null;
	 }
	
	
	 var maskEl = 'DeviceAdditionalInfoTableDiv_id';
	 mini.mask({
	        el: maskEl,
	        cls: 'mini-mask-loading',
	        html: _loginUserLanguageResource.loadingData
	    });
	 $.ajax({
	     method: 'POST',
	     url: context + '/wellInformationManagerController/getDeviceAdditionalInfo',
	     data: {
	         deviceId: deviceId,
	         deviceType: getCurrentDeviceType()
	     },
	     success: function (result) {
	    	 mini.unmask(maskEl);
	         var R = _loginUserLanguageResource;
	         if (deviceAdditionalInfoJspreadsheetHelper == null || deviceAdditionalInfoJspreadsheetHelper.sheet == undefined) {
	             deviceAdditionalInfoJspreadsheetHelper = DeviceAdditionalInfoJspreadsheetHelper.createNew("DeviceAdditionalInfoTableDiv_id");

	             if (result.totalRoot.length == 0) {
	                 var emptyArr = [];
	                 for (var i = 0; i < 10; i++) emptyArr.push({});
	                 deviceAdditionalInfoJspreadsheetHelper.createTable(emptyArr);
	             } else {
	                 deviceAdditionalInfoJspreadsheetHelper.createTable(result.totalRoot);
	             }
	         } else {
	             if (result.totalRoot.length == 0) {
	                 var emptyArr = [];
	                 for (var i = 0; i < 10; i++) emptyArr.push({});
	                 deviceAdditionalInfoJspreadsheetHelper.loadData(emptyArr);
	             } else {
	                 deviceAdditionalInfoJspreadsheetHelper.loadData(result.totalRoot);
	             }
	         }
	     },
	     failure: function () {
	    	 mini.unmask(maskEl);
	         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
	     }
	 });
}

var DeviceAdditionalInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._baseWidths = null;
	        helper._resizeTimer = null;

	        // 数据转换
	        helper.to2DArray = function(data) {
	            var sheetData = (data || []).map(function (row) {
	                return [
	                    row.id || '',
	                    row.itemName || '',
	                    row.itemValue || '',
	                    row.itemUnit || '',
	                    row.overview ? 1 : 0,
	                    row.overviewSort || ''
	                ];
	            });
	            // 当没有数据时，默认补 10 行空行
	            if (sheetData.length === 0) {
	                for (var i = 0; i < 10; i++) {
	                    sheetData.push(['', '', '', '', 0, '']);
	                }
	            }
	            return sheetData;
	        };

	        helper.getData = function() {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        //右键菜单处理
	        helper.contextMenuHandler = function (worksheet, x, y, e, items, section) {
	            if (section !== 'cell') {
	                return items;
	            }
	            var customItems = [];
	            for (var i = 0; i < items.length; i++) {
	                var item = items[i];
	                if (item.title === 'Insert a new row before' || item.title === 'Insert row before') {
	                    item.title = _loginUserLanguageResource.contextMenu_insertRowAbove;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Insert a new row after' || item.title === 'Insert row after') {
	                    item.title = _loginUserLanguageResource.contextMenu_insertRowBelow;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Delete selected rows' || item.title === 'Remove row') {
	                    item.title = _loginUserLanguageResource.contextMenu_removeRow;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Copy...') {
	                    item.title = _loginUserLanguageResource.contextMenu_copy;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Cut...') {
	                    item.title = _loginUserLanguageResource.contextMenu_cut;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Paste...') {
	                    item.title = _loginUserLanguageResource.contextMenu_paste;
	                    customItems.push(item);
	                }
	            }
	            return customItems;
	        };

	        //按比例铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var currentWidths = instance.getWidth();
	                if (!helper._baseWidths) {
	                    helper._baseWidths = currentWidths.slice();
	                }
	                var baseWidths = helper._baseWidths;
	                var baseTotalWidth = baseWidths.reduce(function(a, b) { return a + b; }, 0);
	                var availableWidth = containerWidth - 50 - 5; // 预留滚动条余量
	                
	                // 只调整可见列的宽度
	                var visibleCols = [];
	                var visibleBaseTotal = 0;
	                for (var i = 0; i < baseWidths.length; i++) {
	                    // 0(id), 4(overview), 5(overviewSort) 是隐藏列，不参与拉伸
	                    if (i !== 0 && i !== 4 && i !== 5) {
	                        visibleCols.push(i);
	                        visibleBaseTotal += baseWidths[i];
	                    }
	                }

	                if (availableWidth > visibleBaseTotal) {
	                    var ratio = availableWidth / visibleBaseTotal;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        var idx = visibleCols[j];
	                        instance.setWidth(idx, Math.floor(baseWidths[idx] * ratio));
	                    }
	                } else {
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        var idx = visibleCols[j];
	                        instance.setWidth(idx, baseWidths[idx]);
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            helper._baseWidths = null;

	            var isEdit = parseInt(_dmModuleRight.editFlag) === 1;

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableWidth: '100%',
	                contextMenu: helper.contextMenuHandler,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    // 渲染后置灰只读
	                    helper.applyReadOnlyStyles(worksheets[0]);
	                },
	                worksheets: [{
	                    data: helper.to2DArray(data),
	                    columns: [
	                        { type: 'hidden', title: _loginUserLanguageResource.idx, width: 50, readOnly: true }, // 0
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 200, readOnly: !isEdit }, // 1
	                        { type: 'text', title: _loginUserLanguageResource.value, width: 200, readOnly: !isEdit }, // 2
	                        { type: 'text', title: _loginUserLanguageResource.unit, width: 100, readOnly: !isEdit }, // 3
	                        { type: 'hidden', title: _loginUserLanguageResource.deviceOverview, width: 80, readOnly: !isEdit }, // 4
	                        { type: 'hidden', title: _loginUserLanguageResource.columnSort, width: 80, readOnly: !isEdit } // 5
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: isEdit,
	                    allowInsertColumn: false,
	                    allowDeleteRow: isEdit,
	                    allowDeleteColumn: false,
	                    columnResize: true,
	                    rowResize: true,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            // 0(id)、4(overview)、5(overviewSort) 三列已在 columns 配置中直接设 type:'hidden'
	        };

	        helper.applyReadOnlyStyles = function(instance) {
	            setTimeout(function() {
	                if (!instance) return;
	                var d = instance.getData();
	                var isEdit = parseInt(_dmModuleRight.editFlag) === 1;
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 6; c++) {
	                        var el = instance.getCell(c, r);
	                        if (!el) continue;
	                        // 强制黑色
	                        el.style.setProperty('color', '#000000', 'important');
	                        
	                        if (!isEdit) {
	                            el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) {
	                jspreadsheet.destroy(helper.sheet);
	                helper.sheet = null;
	            }
	        };

	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemName': 1, 'itemValue': 2, 'itemUnit': 3, 'overview': 4, 'overviewSort': 5 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//辅件设备表
//互斥规则：specificType == 1（抽油机）只能选中一个
//================================================================
function CreateAndLoadDeviceAuxiliaryDeviceInfoTable(deviceId, deviceName, calculateType, isNew) {
 if (deviceAuxiliaryDeviceInfoJspreadsheetHelper != null) {
     if (deviceAuxiliaryDeviceInfoJspreadsheetHelper.sheet != undefined) {
         deviceAuxiliaryDeviceInfoJspreadsheetHelper.destroy();
     }
     deviceAuxiliaryDeviceInfoJspreadsheetHelper = null;
 }

 var maskEl = 'DeviceAuxiliaryDeviceTableDiv_id';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getAuxiliaryDevice',
     data: {
         deviceId: deviceId,
         deviceType: getCurrentFirstDeviceType(),
         calculateType: calculateType
     },
     success: function (result) {
    	 mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (deviceAuxiliaryDeviceInfoJspreadsheetHelper == null || deviceAuxiliaryDeviceInfoJspreadsheetHelper.sheet == undefined) {
             deviceAuxiliaryDeviceInfoJspreadsheetHelper = DeviceAuxiliaryDeviceInfoJspreadsheetHelper.createNew("DeviceAuxiliaryDeviceTableDiv_id");
             deviceAuxiliaryDeviceInfoJspreadsheetHelper.createTable(result.totalRoot);
         } else {
             deviceAuxiliaryDeviceInfoJspreadsheetHelper.loadData(result.totalRoot);
         }
     },
     failure: function () {
    	 mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var DeviceAuxiliaryDeviceInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 将对象数据转为二维数组，保证底层行号和保存逻辑完美兼容
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, // 0: checkbox
	                    row.id || '',        // 1: 序号
	                    row.name || '',      // 2: 名称
	                    row.manufacturer || '', // 3: 厂商
	                    row.model || '',     // 4: 型号
	                    row.specificTypeName || '', // 5: 类型名称
	                    row.specificType || '', // 6: 隐藏类型标识
	                    row.realId || ''     // 7: 隐藏真实ID
	                ];
	            });
	        };

	        // 提供给外部保存逻辑调用
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 【优化】第一列和第二列宽度固定，只分配后几列
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                
	                // 需要固定的列索引（0: checkbox, 1: 序号）
	                var fixedColIndexes = [0, 1]; 
	                var visibleColsToScale = [];
	                var totalScaleBaseWidth = 0;
	                var fixedWidthsTotal = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    // 跳过隐藏列
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    
	                    var baseW = cols[i].width || 100;
	                    
	                    if (fixedColIndexes.indexOf(i) > -1) {
	                        // 固定列累加固定宽度
	                        fixedWidthsTotal += baseW;
	                        instance.setWidth(i, baseW); // 强制恢复固定宽度
	                    } else {
	                        // 参与缩放的列
	                        visibleColsToScale.push({ index: i, baseWidth: baseW });
	                        totalScaleBaseWidth += baseW;
	                    }
	                }
	                
	                // 总可用宽度 = 容器宽 - 边距 - 固定列总宽
	                var availableWidth = containerWidth - 5 - fixedWidthsTotal;
	                if (availableWidth <= 0 || totalScaleBaseWidth <= 0) return;
	                
	                // 按配置的基准比例重新分配宽度给剩下的列
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleColsToScale.length; j++) {
	                    var item = visibleColsToScale[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalScaleBaseWidth));
	                    
	                    // 最后一列用总可用宽度减去前面已分配的，补齐像素
	                    if (j === visibleColsToScale.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底（参考附件信息表）
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 6; c++) { // 只处理可见列
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        // 强制字体黑色
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 涂灰底逻辑
	                        var isEditable = (editFlag === 1 && c === 0); // 只有第一列可点
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onchange: function(instance, cell, x, y, value) {
	                    //强制转换为 Number，防止字符串导致 === 判断失效
	                    var colIdx = parseInt(x, 10);
	                    var rowIdx = parseInt(y, 10);
	                    
	                    if (colIdx === 0 && (value == 1 || value === true || value == '1' || value === 'true')) {
	                        var currentType = instance.getValueFromCoords(6, rowIdx);
	                        
	                        // 判断是否为抽油机类型
	                        if (currentType == 1 || currentType == '1' || currentType === true) {
	                            var rowCount = instance.getData().length;
	                            for (var i = 0; i < rowCount; i++) {
	                                if (i !== rowIdx) {
	                                    var otherType = instance.getValueFromCoords(6, i);
	                                    if (otherType == 1 || otherType == '1' || otherType === true) {
	                                        var otherChecked = instance.getValueFromCoords(0, i);
	                                        if (otherChecked == 1 || otherChecked == '1' || otherChecked === true || otherChecked === 'true') {
	                                            instance.setValueFromCoords(0, i, false, true);
	                                        }
	                                    }
	                                }
	                            }
	                        }
	                    }
	                },
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    // 渲染后置灰只读
	                    helper.applyReadOnlyStyles(worksheets[0]);
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'checkbox', title: ' ', width: 40, readOnly: !isEdit },
	                        { type: 'text', title: _loginUserLanguageResource.idx, width: 60, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.deviceName, width: 120, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.manufacturer, width: 100, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.model, width: 100, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.type, width: 100, readOnly: true },
	                        { type: 'hidden', title: 'typeHidden', width: 0, readOnly: true }, // 隐藏列
	                        { type: 'hidden', title: 'idHidden', width: 0, readOnly: true }    // 隐藏列
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspAuxiliary').on('mouseover.jspAuxiliary', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    td.title = String(showValue).replace(/<br\s*\/?>/g, '\n');
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'checked': 0, 'id': 1, 'name': 2, 'manufacturer': 3, 'model': 4, 'specificTypeName': 5, 'specificType': 6, 'realId': 7 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//井筒数据表（生产数据配置 - 井筒数据）
//★ deviceCalculateDataType 决定表结构：
//  1 = 功图计算（抽油机）：45 行，含 barrelType / pumpGrade / rodString / manualIntervention / FESDiagram
//  2 = 转速计产（螺杆泵）：41 行，含 barrelLength / QPR 等
//  0 = 无（不加载）
//================================================================
function CreateAndLoadProductionDataTable(deviceId, deviceName, applicationScenarios, isNew) {
 var deviceCalculateDataType = _dmCurrentCalculateType;

 if (productionJspreadsheetHelper != null) {
     if (productionJspreadsheetHelper.sheet != undefined) {
         productionJspreadsheetHelper.destroy();
     }
     productionJspreadsheetHelper = null;
 }

 if (deviceCalculateDataType != 0) {
	 var maskEl = 'wellboreDataPanel';
	    mini.mask({
	        el: maskEl,
	        cls: 'mini-mask-loading',
	        html: _loginUserLanguageResource.loadingData
	    });

     $.ajax({
         method: 'POST',
         url: context + '/wellInformationManagerController/getDeviceProductionDataInfo',
         data: {
             deviceId: deviceId,
             deviceCalculateDataType: deviceCalculateDataType,
             deviceType: getCurrentDeviceType()
         },
         success: function (result) {
        	 mini.unmask(maskEl);
             var R = _loginUserLanguageResource;

             if (productionJspreadsheetHelper == null || productionJspreadsheetHelper.sheet == undefined) {
                 productionJspreadsheetHelper = ProductionJspreadsheetHelper.createNew("DeviceProductionDataTableDiv_id");
                 productionJspreadsheetHelper.resultList = result.resultNameList;
                 productionJspreadsheetHelper.FESdiagramSrcList = result.FESdiagramSrcList;

                 productionJspreadsheetHelper.deviceCalculateDataType = deviceCalculateDataType;

                 if (result.totalRoot.length == 0) {
                     // ★ 根据类型给空表不同的行数
                     var emptyArr = [];
                     var len = 45;
                     for (var i = 0; i < len; i++) emptyArr.push({});
                     productionJspreadsheetHelper.createTable(emptyArr);
                 } else {
                     productionJspreadsheetHelper.pumpGrade = result.totalRoot[13].itemValue;
                     productionJspreadsheetHelper.createTable(result.totalRoot);
                 }
             } else {
                 productionJspreadsheetHelper.deviceCalculateDataType = deviceCalculateDataType;
                 productionJspreadsheetHelper.resultList = result.resultNameList;
                 productionJspreadsheetHelper.FESdiagramSrcList = result.FESdiagramSrcList;

                 if (result.totalRoot.length == 0) {
                     var emptyArr = [];
                     var len = 45;
                     for (var i = 0; i < len; i++) emptyArr.push({});
                     productionJspreadsheetHelper.loadData(emptyArr);
                 } else {
                     productionJspreadsheetHelper.loadData(result.totalRoot);
                 }
             }

             // 根据 applicationScenarios 隐藏部分行并调整行标题（实现见 ProductionJspreadsheetHelper.applyScenarioRows）
             productionJspreadsheetHelper.applyScenarioRows(applicationScenarios == 0 ? 0 : 1);
             productionJspreadsheetHelper.applyReadOnlyStyles();
         },
         failure: function () {
        	 mini.unmask(maskEl);
             mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
         }
     });
 }
}

var ProductionJspreadsheetHelper = {
	emptyRows: function () {
		var rows = [];
		for (var i = 0; i < 45; i++) rows.push([ '', '', '', '', '', '' ]);
		return rows;
	},
	createNew: function (divid) {
		var helper = {};
		helper.divid = divid;
		helper.sheet = null;
		helper.columnsConfig = [];
		helper.resultList = [];
		helper.FESdiagramSrcList = [];
		helper.pumpGrade = '';
		helper.deviceCalculateDataType = '';
		helper._resizeTimer = null;
		helper._styleTimer = null;

		// ---------- 数据转换 ----------
		helper.to2DArray = function (data) {
			var rows = (data || []).map(function (row) {
				return [
					row.id !== undefined && row.id !== null ? row.id : '',
					row.itemName !== undefined && row.itemName !== null ? row.itemName : '',
					row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '',
					row.itemCode !== undefined && row.itemCode !== null ? row.itemCode : '',
					row.downlinkStatus !== undefined && row.downlinkStatus !== null ? row.downlinkStatus : '',
					row.uplinkStatus !== undefined && row.uplinkStatus !== null ? row.uplinkStatus : ''
				];
			});
			while (rows.length < 45) rows.push([ '', '', '', '', '', '' ]);
			return rows;
		};

		helper.getData = function () {
			if (!helper.sheet) return [];
			// 与视频表一致：把下拉空白占位 \u00A0 转回真正的空字符串，避免存盘写入 &nbsp;
			var data = helper.sheet.getData();
			return data.map(function (row) {
				return row.map(function (cell) {
					return (cell === '\u00A0') ? '' : cell;
				});
			});
		};
		helper.getValueAt = function (row, col) {
			if (!helper.sheet) return '';
			var v = helper.sheet.getValueFromCoords(col, row);
			if (v === undefined || v === null) return '';
			return (v === '\u00A0') ? '' : v;
		};
		helper.setValueAt = function (row, col, value) {
			if (!helper.sheet) return;
			helper.sheet.setValueFromCoords(col, row, value, true);
		};

		// ---------- 下拉行判定 / 选项 ----------
		helper.getDropdownRows = function () {
			if (helper.deviceCalculateDataType == 1) {
				return [ 13, 14, 20, 21, 25, 26, 30, 31, 35, 36, 40, 44 ];
			}
			if (helper.deviceCalculateDataType == 2) {
				return [ 19, 20, 24, 25, 29, 30, 34, 35 ];
			}
			return [];
		};
		helper.isDropdownRow = function (y) {
			return helper.getDropdownRows().indexOf(parseInt(y, 10)) >= 0;
		};
		// 下拉空选项统一用 \u00A0（不间断空格）占位，与视频表一致：
		// 直接用 '' 会被 CE v5 的 jSuites 下拉显示成字面 "&nbsp;" 文本。
		var EMPTY_OPTION = '\u00A0';
		// 组装下拉选项：统一以 EMPTY_OPTION 作为空白项，过滤后端列表里的空串/&nbsp; 占位
		// （如 FESdiagramSrcList 首项为 ""，直接进 CE v5 下拉会渲染成字面 "&nbsp;"，
		//   与已有空白选项重复）。
		helper.buildDropdownOptions = function (list) {
			var out = [ EMPTY_OPTION ];
			var seen = {};
			seen[EMPTY_OPTION] = true;
			for (var i = 0; i < (list || []).length; i++) {
				var raw = list[i];
				if (raw === null || raw === undefined) continue;
				var str = String(raw);
				var chk = str.replace(/&nbsp;/ig, '').replace(/\u00A0/g, '').trim();
				if (chk === '' || seen[str]) continue;
				seen[str] = true;
				out.push(str);
			}
			return out;
		};
		helper.getOptionsForRow = function (y) {
			y = parseInt(y, 10);
			var R = _loginUserLanguageResource;
			var rodType = [ EMPTY_OPTION, R.rodStringTypeValue1, R.rodStringTypeValue2, R.rodStringTypeValue3 ];
			var rodGrade = [ EMPTY_OPTION, 'A', 'B', 'C', 'K', 'D', 'KD', 'HL', 'HY' ];
			if (helper.deviceCalculateDataType == 1) {
				if (y === 13) return [ EMPTY_OPTION, R.barrelType_H, R.barrelType_L ];
				if (y === 14) {
					var barrelType = helper.getValueAt(13, 2);
					var list = [ EMPTY_OPTION, '1', '2', '3', '4', '5' ];
					if (barrelType === R.barrelType_L) list = [ EMPTY_OPTION, '1', '2', '3' ];
					return list;
				}
				if (y === 20 || y === 25 || y === 30 || y === 35) return rodType;
				if (y === 21 || y === 26 || y === 31 || y === 36) return rodGrade;
				if (y === 40) return helper.buildDropdownOptions(helper.resultList || []);
				if (y === 44) return helper.buildDropdownOptions(helper.FESdiagramSrcList || []);
			} else if (helper.deviceCalculateDataType == 2) {
				if (y === 19 || y === 24 || y === 29 || y === 34) return rodType;
				if (y === 20 || y === 25 || y === 30 || y === 35) return rodGrade;
			}
			return [ EMPTY_OPTION ];
		};
		// 全集 source：CE v5 的 getDropDownValue 只显示存在于 source 中的值，
		// 数值行的自由输入值也依赖 render 恢复显示，故 source 取所有下拉选项全集。
		helper.getAllOptions = function () {
			var R = _loginUserLanguageResource;
			var set = {};
			var push = function (v) {
				if (v === null || v === undefined) return;
				var str = String(v);
				if (str === '' || str.replace(/&nbsp;/ig, '').replace(/\u00A0/g, '').trim() === '') return;
				set[str] = true;
			};
			[ R.barrelType_H, R.barrelType_L, R.rodStringTypeValue1, R.rodStringTypeValue2, R.rodStringTypeValue3,
			  'A', 'B', 'C', 'K', 'D', 'KD', 'HL', 'HY', '1', '2', '3', '4', '5' ].forEach(push);
			(helper.resultList || []).forEach(push);
			(helper.FESdiagramSrcList || []).forEach(push);
			var arr = [];
			for (var k in set) { if (set.hasOwnProperty(k)) arr.push(k); }
			return arr.length ? arr : [ '\u00A0' ];
		};

		// ---------- 场景行：隐藏 0/3/9/10 + 改 col1 变量名 ----------
		helper.applyScenarioRows = function (applicationScenarios) {
			if (!helper.sheet) return;
			var hiddenRows = [ 0, 3, 9, 10 ];
			var i;
			if (applicationScenarios == 0) {
				for (i = 0; i < hiddenRows.length; i++) { try { helper.sheet.hideRow(hiddenRows[i]); } catch (e) {} }
				helper.setValueAt(4, 1, _loginUserLanguageResource.coalSeamDepth + '(m)');
				helper.setValueAt(5, 1, _loginUserLanguageResource.coalSeamTemperature + '(℃)');
				helper.setValueAt(6, 1, _loginUserLanguageResource.tubingPressure_cbm + '(MPa)');
			} else {
				for (i = 0; i < hiddenRows.length; i++) { try { helper.sheet.showRow(hiddenRows[i]); } catch (e) {} }
				helper.setValueAt(4, 1, _loginUserLanguageResource.reservoirDepth + '(m)');
				helper.setValueAt(5, 1, _loginUserLanguageResource.reservoirTemperature + '(℃)');
				helper.setValueAt(6, 1, _loginUserLanguageResource.tubingPressure + '(MPa)');
			}
		};

		// ---------- 铺满宽度 ----------
		helper.resizeColumnsToFit = function (instance, containerWidth) {
			if (!instance) return;
			if (!containerWidth) {
				var container = document.getElementById(helper.divid);
				if (container && container.parentNode) containerWidth = container.parentNode.clientWidth;
				else if (container) containerWidth = container.clientWidth;
			}
			if (!containerWidth) return;
			if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
			helper._resizeTimer = setTimeout(function () {
				var cols = instance.options.columns || [];
				var visibleCols = [], totalBaseWidth = 0;
				for (var i = 0; i < cols.length; i++) {
					if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
					var baseW = cols[i].width || 100;
					visibleCols.push({ index: i, baseWidth: baseW });
					totalBaseWidth += baseW;
				}
				var availableWidth = containerWidth - 10;
				if (availableWidth <= 0 || totalBaseWidth <= 0 || visibleCols.length === 0) return;
				var allocatedWidth = 0;
				for (var j = 0; j < visibleCols.length; j++) {
					var item = visibleCols[j];
					var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
					if (j === visibleCols.length - 1) newWidth = availableWidth - allocatedWidth;
					else allocatedWidth += newWidth;
					try { instance.setWidth(item.index, newWidth); } catch (e) {}
				}
			}, 50);
		};

		// ---------- 只读灰底 / 非法数值高亮 / 上行状态比对着色 ----------
		helper.applyReadOnlyStyles = function () {
			if (helper._styleTimer) clearTimeout(helper._styleTimer);
			helper._styleTimer = setTimeout(function () {
				if (!helper.sheet) return;
				var d = helper.sheet.getData();
				var editFlag = parseInt(_dmModuleRight.editFlag);
				var R = _loginUserLanguageResource;
				for (var r = 0; r < d.length; r++) {
					for (var c = 0; c < 6; c++) {
						var el = helper.sheet.getCell(c, r);
						if (!el) continue;
						el.style.setProperty('color', '#000000', 'important');
						el.style.whiteSpace = 'nowrap';
						el.style.overflow = 'hidden';
						el.style.textOverflow = 'ellipsis';
						var childEls = el.getElementsByTagName('*');
						for (var i = 0; i < childEls.length; i++) {
							childEls[i].style.setProperty('color', '#000000', 'important');
						}

						var bg = 'rgb(245, 245, 245)';
						// col4/col5 状态列只读显示（由 hidden 切成 text 后靠 readonly class 防编辑）
						if (c === 4 || c === 5) {
							el.classList.add('readonly');
						}
						// col2：下拉行用原生下拉编辑器；数值行加 readonly 阻止下拉框，
						//       改由 dblclick 代理弹出原生文本输入框编辑。
						if (c === 2) {
							var isDropdownRow = helper.isDropdownRow(r);
							if (editFlag === 1 && isDropdownRow) {
								el.classList.remove('readonly');   // 允许原生下拉
								el.classList.add('jss_dropdown');
								bg = '';
							} else {
								// 数值行(编辑态)或非编辑态：readonly 阻止下拉，白底/灰底按编辑态区分
								el.classList.add('readonly');
								el.classList.remove('jss_dropdown');
								bg = (editFlag === 1) ? '' : 'rgb(245, 245, 245)';
								if (editFlag === 1 && !isDropdownRow) {
									var rawValue = d[r][2];
									var normalizedValue = (rawValue === null || rawValue === undefined) ? '' : String(rawValue).replace(/^\s+|\s+$/g, '');
									if (normalizedValue !== '' && !isNumber(normalizedValue)) bg = '#f09614';
								}
								var showValue = (d[r][2] === null || d[r][2] === undefined) ? '' : String(d[r][2]);
								if (showValue === '\u00A0') showValue = '';
								if (el.textContent !== showValue) el.textContent = showValue;
							}
						}

						// col5 上行状态比对着色
						if (c === 5) {
							var status = d[r][5];
							if (isNotVal(status) &&
								status !== R.uplinkFailed && status !== R.noUplink) {
								var itemValue = d[r][2];
								var isMatch = false;
								if (isNumber(itemValue) && isNumber(status)) {
									isMatch = (parseFloat(itemValue) == parseFloat(status));
								} else {
									isMatch = (String(itemValue) === String(status));
								}
								bg = isMatch ? 'rgb(245, 245, 245)' : '#f09614';
							}
						}
						el.style.backgroundColor = bg;
					}
				}
			}, 100);
		};

		helper.render = function () {
			if (!helper.sheet) return;
			helper.applyReadOnlyStyles();
		};

		// ---------- 建表 ----------
		helper.createTable = function (data, applicationScenarios) {
			$('#' + helper.divid).empty();
			var element = document.getElementById(helper.divid);
			if (!element) return;
			var editFlag = parseInt(_dmModuleRight.editFlag);
			var isEdit = (editFlag === 1);
			var rows = helper.to2DArray(data);
			var self = helper;

			var columns = [
				{ type: 'hidden', title: _loginUserLanguageResource.idx, width: 50, readOnly: true },
				{ type: 'text', title: _loginUserLanguageResource.variable, width: 140, readOnly: true },
				{
					type: 'dropdown', title: _loginUserLanguageResource.value, width: 120,
					readOnly: !isEdit, autocomplete: true,
					source: helper.getAllOptions(),
					filter: function (element, cell, x, y, source) {
						return self.isDropdownRow(y) ? self.getOptionsForRow(y) : source;
					},
					render: function (td, value, x, y, instance) {
						if (!td) return;
						var showValue = (value === null || value === undefined) ? '' : String(value);
						if (showValue === '\u00A0') showValue = '';
						// CE v5 的 getDropDownValue 只显示 source 中存在的文本，
						// 数值行的自由输入值必须在这里恢复原始显示，否则会空白。
						if (td.textContent !== showValue) td.textContent = showValue;
						// 数值行不显示下拉三角；下拉行保留原生下拉编辑器外观。
						if (!self.isDropdownRow(y)) {
							td.classList.remove('jss_dropdown');
						} else {
							td.classList.add('jss_dropdown');
						}
					}
				},
				{ type: 'hidden', title: 'Code', width: 0, readOnly: true },
				{ type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 100 },
				{ type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 100 }
			];
			helper.columnsConfig = columns;

			var worksheets = jspreadsheet(element, {
				tableOverflow: true,
				tableWidth: '100%',
				contextMenu: false,
				onload: function () {
					var ws = worksheets[0];
					helper.sheet = ws;
					if (typeof ws.hideIndex === 'function') ws.hideIndex();
					helper.applyScenarioRows(applicationScenarios);
					helper.resizeColumnsToFit(ws, element.clientWidth);
					helper.applyReadOnlyStyles();
				},
                onbeforechange: function (instance, cell, x, y, value) {
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    // 非值列（含 col4/col5 上下行状态列）放行，否则 setValueFromCoords 写入会被旧值覆盖，
                    // 造成状态列切换显示后一直空白。
                    if (colIdx !== 2) return value;
					if (!isEdit) return instance.getValueFromCoords(colIdx, rowIdx);
					// 下拉行 strict：仅允许选项内的值；数值行自由输入
					if (helper.isDropdownRow(rowIdx)) {
						var opts = helper.getOptionsForRow(rowIdx);
						if (value !== '' && opts.indexOf(String(value)) < 0) {
							return instance.getValueFromCoords(colIdx, rowIdx);
						}
					}
					return value;
				},
				onchange: function (instance, cell, x, y, value, oldValue) {
					var colIdx = parseInt(x, 10);
					var rowIdx = parseInt(y, 10);
					if (colIdx !== 2 || value === oldValue) return;
					var cellEl = instance.getCell(2, rowIdx);
					if (cellEl) {
						if (helper.isDropdownRow(rowIdx)) {
							cellEl.style.backgroundColor = '';
						} else {
							var normalizedValue = (value === null || value === undefined) ? '' : String(value).replace(/^\s+|\s+$/g, '');
							cellEl.style.backgroundColor = (normalizedValue !== '' && !isNumber(normalizedValue)) ? '#f09614' : '';
						}
					}
					// 泵筒类型(y=13)变化会改变泵级(y=14)下拉源，刷新样式重算比对色
					helper.applyReadOnlyStyles();
				},
				worksheets: [ {
				    columnResize: true,
					data: rows,
					columns: columns,
					defaultRowHeight: 23,
					allowInsertRow: false, allowInsertColumn: false,
					allowDeleteRow: false, allowDeleteColumn: false,
				} ]
			});
			helper.sheet = worksheets[0];

			$(element).off('mouseover.jspProduction').on('mouseover.jspProduction', 'td', function (e) {
				var y = parseInt($(this).attr('data-y'));
				var x = parseInt($(this).attr('data-x'));
				if (isNaN(x) || isNaN(y) || !helper.sheet) return;
				var row = helper.sheet.getData()[y];
				if (!row) return;
				var rawValue = row[x];
				if (isNotVal(rawValue) && String(rawValue).length > 90) {
					var showValue = String(rawValue), arr = [], idx = 0;
					while (idx < showValue.length) arr.push(showValue.slice(idx, idx += 90));
					var td = this;
					td.title = String(arr.join('<br>')).replace(/<br\s*\/?>/g, '\n');
				}
			});

			// 数值行文本编辑：col2 数值行被加了 readonly 阻止原生下拉框，
			// 这里用 dblclick 代理编辑，完全复用 Jspreadsheet 原生编辑器的 DOM 结构
			// （td 加 editor 类 + input 按单元格尺寸铺满），外观与原生 text 编辑一致。
			$(element).off('dblclick.jspProductionEdit').on('dblclick.jspProductionEdit', 'td[data-x="2"]', function (e) {
				var y = parseInt($(this).attr('data-y'), 10);
				var x = parseInt($(this).attr('data-x'), 10);
				var editFlag = parseInt(_dmModuleRight.editFlag);
				if (isNaN(y) || editFlag !== 1 || !helper.sheet) return;
				if (helper.isDropdownRow(y)) return; // 下拉行交给原生编辑器
				var td = this;
				if ($(td).find('input.jspNumEditor').length > 0) return;
				var rawValue = helper.sheet.getValueFromCoords(x, y);
				if (rawValue === '\u00A0' || rawValue === null || rawValue === undefined) rawValue = '';
				// 与库内置编辑器一致：td 加 editor 类（由 CSS .jss_worksheet .editor 控制样式），
				// input 尺寸取 td 实际包围盒，不额外画蓝色边框/独立 padding。
				var rect = td.getBoundingClientRect();
				$(td).addClass('editor').empty();
				var input = $('<input type="text" class="jspNumEditor" style="width:' + rect.width +
					'px;height:' + (rect.height - 2) + 'px;min-height:' + (rect.height - 2) + 'px;font:inherit;">');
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
					helper.applyReadOnlyStyles();
				};
				input.on('blur', commit);
				input.on('keydown', function (ev) {
					if (ev.keyCode === 13) { ev.preventDefault(); commit(); }
					else if (ev.keyCode === 27) { ev.preventDefault(); finish(); helper.applyReadOnlyStyles(); }
				});
			});
		};

		helper.destroy = function () {
			if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
			if (helper._styleTimer) clearTimeout(helper._styleTimer);
			if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
		};
		        // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemName': 1, 'itemValue': 2, 'itemCode': 3, 'downlinkStatus': 4, 'uplinkStatus': 5 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	}
}

//================================================================
//抽油机数据表
//================================================================
function CreateAndLoadPumpingInfoTable(deviceId, deviceName, applicationScenarios, isNew) {
 if (pumpingInfoJspreadsheetHelper != null) {
     if (pumpingInfoJspreadsheetHelper.sheet != undefined) {
         pumpingInfoJspreadsheetHelper.destroy();
     }
     pumpingInfoJspreadsheetHelper = null;
 }
 
 var maskEl = 'pumpingUnitDataPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 $.ajax({
     method: 'POST',
     async: false,
     url: context + '/wellInformationManagerController/getDevicePumpingInfo',
     data: {
         deviceId: deviceId,
         deviceType: getCurrentDeviceType(),
         auxiliaryDeviceType: getCurrentFirstDeviceType()
     },
     success: function (result) {
         mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (pumpingInfoJspreadsheetHelper == null || pumpingInfoJspreadsheetHelper.sheet == undefined) {
             pumpingInfoJspreadsheetHelper = PumpingInfoJspreadsheetHelper.createNew("PumpingInfoTableDiv_id");
             pumpingInfoJspreadsheetHelper.strokeList = result.strokeArrStr;
             pumpingInfoJspreadsheetHelper.balanceWeightList = result.balanceInfoArrStr;
             pumpingInfoJspreadsheetHelper.pumpingUnitList = result.pumpingUnitList;


             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 14; i++) emptyArr.push({});
                 pumpingInfoJspreadsheetHelper.createTable(emptyArr);
             } else {
                 pumpingInfoJspreadsheetHelper.createTable(result.totalRoot);
             }
         } else {
             pumpingInfoJspreadsheetHelper.strokeList = result.strokeArrStr;
             pumpingInfoJspreadsheetHelper.balanceWeightList = result.balanceInfoArrStr;
             pumpingInfoJspreadsheetHelper.pumpingUnitList = result.pumpingUnitList;
             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 14; i++) emptyArr.push({});
                 pumpingInfoJspreadsheetHelper.loadData(emptyArr);
             } else {
                 pumpingInfoJspreadsheetHelper.loadData(result.totalRoot);
             }
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var PumpingInfoJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.columnsConfig = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;
        helper._cascading = false;
        // 级联数据源
        helper.strokeList = [];
        helper.balanceWeightList = [];
        helper.pumpingUnitList = [];

        // ---------- 数据转换：对象 -> 二维数组 ----------
        helper.to2DArray = function (data) {
            return (data || []).map(function (row) {
                return [
                    row.id !== undefined && row.id !== null ? row.id : '',   // 0 id
                    row.itemValue1 !== undefined && row.itemValue1 !== null ? row.itemValue1 : '', // 1 itemValue1（位置）
                    row.itemValue2 !== undefined && row.itemValue2 !== null ? row.itemValue2 : '', // 2 itemValue2（值）
                    row.itemCode || '',                                       // 3 itemCode
                    row.downlinkStatus || '',                                 // 4 downlinkStatus
                    row.uplinkStatus || ''                                    // 5 uplinkStatus
                ];
            });
        };

        // getData 存盘/状态回写直接调用
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData();
        };

        // 按 itemCode(col3) 定位行，返回其值列 col2（供存盘/联动按编码取值）
        helper.getValueByCode = function (code) {
            if (!helper.sheet) return '';
            var d = helper.sheet.getData();
            var target = String(code).toUpperCase();
            for (var r = 0; r < d.length; r++) {
                if (String(d[r][3]).toUpperCase() === target) {
                    return d[r][2] === undefined || d[r][2] === null ? '' : d[r][2];
                }
            }
            return '';
        };


        // 下拉显示用的"全集"：jspreadsheet CE v5 的 getDropDownValue 只显示存在于
        // columns[x].source 中的值。值列 col2 混合了厂家/型号/冲程/重量四类值，
        // 因此 source 必须取全部可能值，才能让后端已有值正常显示；编辑时用 filter 按行收窄。
        helper.getAllOptions = function () {
            var set = {};
            var push = function (v) {
                if (v !== null && v !== undefined && String(v) !== '') set[String(v)] = true;
            };
            var i, j, k, pu, m;
            for (i = 0; i < helper.pumpingUnitList.length; i++) {
                pu = helper.pumpingUnitList[i];
                push(pu.manufacturer);
                if (pu.modelList) {
                    for (j = 0; j < pu.modelList.length; j++) {
                        m = pu.modelList[j];
                        push(m.model);
                        if (m.stroke) for (k = 0; k < m.stroke.length; k++) push(m.stroke[k]);
                        if (m.balanceWeight) for (k = 0; k < m.balanceWeight.length; k++) push(m.balanceWeight[k]);
                    }
                }
            }
            if (helper.strokeList) for (i = 0; i < helper.strokeList.length; i++) push(helper.strokeList[i]);
            if (helper.balanceWeightList) for (i = 0; i < helper.balanceWeightList.length; i++) push(helper.balanceWeightList[i]);
            var arr = [];
            for (var key in set) { if (set.hasOwnProperty(key)) arr.push(key); }
            return arr.length ? arr : ['\u00A0'];
        };

        // ---------- 级联数据源解析 ----------
        helper.findManufacturer = function (name) {
            for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                if (helper.pumpingUnitList[i].manufacturer === name) return helper.pumpingUnitList[i];
            }
            return null;
        };
        helper.findModel = function (manufacturerName, modelName) {
            var m = helper.findManufacturer(manufacturerName);
            if (!m) return null;
            for (var i = 0; i < m.modelList.length; i++) {
                if (m.modelList[i].model === modelName) return m.modelList[i];
            }
            return null;
        };

        // 厂家/型号/冲程在值列 col2，行 1/2/3（与联动表读取坐标保持一致）
        helper.currentManufacturer = function () {
            if (!helper.sheet) return '';
            return helper.sheet.getValueFromCoords(2, 1) || '';
        };
        helper.currentModel = function () {
            if (!helper.sheet) return '';
            return helper.sheet.getValueFromCoords(2, 2) || '';
        };

        helper.getManufacturerOptions = function () {
            var list = [];
            for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                list.push(helper.pumpingUnitList[i].manufacturer);
            }
            return list.length ? list : [''];
        };
        helper.getModelOptions = function () {
            var list = [];
            var m = helper.findManufacturer(helper.currentManufacturer());
            if (m) {
                for (var i = 0; i < m.modelList.length; i++) list.push(m.modelList[i].model);
            }
            return list.length ? list : [''];
        };
        helper.getStrokeOptions = function () {
            var list = [];
            var model = helper.findModel(helper.currentManufacturer(), helper.currentModel());
            if (model && model.stroke) {
                for (var i = 0; i < model.stroke.length; i++) list.push(String(model.stroke[i]));
            }
            return list.length ? list : [''];
        };
        helper.getBalanceWeightOptions = function () {
            var list = [];
            var model = helper.findModel(helper.currentManufacturer(), helper.currentModel());
            if (model && model.balanceWeight) {
                for (var i = 0; i < model.balanceWeight.length; i++) list.push(String(model.balanceWeight[i]));
            }
            return list.length ? list : [''];
        };

        // 按行号返回下拉选项（列级 filter 回调调用）
        helper.getOptionsForRow = function (y) {
            y = parseInt(y, 10);
            if (y === 1) return helper.getManufacturerOptions();
            if (y === 2) return helper.getModelOptions();
            if (y === 3) return helper.getStrokeOptions();
            if (y >= 6 && y <= 13) return helper.getBalanceWeightOptions();
            return [''];
        };

        // ---------- 比例铺满 ----------
        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance) return;
            if (!containerWidth) {
                var container = document.getElementById(helper.divid);
                if (container && container.parentNode) containerWidth = container.parentNode.clientWidth;
                else if (container) containerWidth = container.clientWidth;
            }
            if (!containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                var cols = instance.options.columns;
                var visibleCols = [], totalBaseWidth = 0;
                for (var i = 0; i < cols.length; i++) {
                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
                    var baseW = cols[i].width || 100;
                    visibleCols.push({ index: i, baseWidth: baseW });
                    totalBaseWidth += baseW;
                }
                var availableWidth = containerWidth - 5;
                if (availableWidth <= 0 || totalBaseWidth <= 0 || visibleCols.length === 0) return;
                var allocatedWidth = 0;
                for (var j = 0; j < visibleCols.length; j++) {
                    var item = visibleCols[j];
                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
                    if (j === visibleCols.length - 1) newWidth = availableWidth - allocatedWidth;
                    else allocatedWidth += newWidth;
                    try { instance.setWidth(item.index, newWidth); } catch (e) {}
                }
            }, 50);
        };

        // ---------- 只读灰底 + 上行状态比对着色 ----------
        helper.applyReadOnlyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var editFlag = parseInt(_dmModuleRight.editFlag);
                for (var r = 0; r < d.length; r++) {
                    var itemValue1 = d[r][1]; // 位置
                    var itemValue2 = d[r][2]; // 重量/值
                    for (var c = 0; c < 6; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        // 只读单元格字体保持黑色（CSS .readonly 会把字色设为 rgba(0,0,0,.3)）
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var childEls = el.getElementsByTagName('*');
                        for (var i = 0; i < childEls.length; i++) {
                            childEls[i].style.setProperty('color', '#000000', 'important');
                        }

                        // 位置列 col1：编辑态下仅 y=6~13 可编辑，其余位置单元格锁定
                        var isEditablePositionCell = (editFlag === 1 && c === 1 && r >= 6 && r <= 13);
                        if (c === 1) {
                            helper.sheet.setReadOnly(el, !isEditablePositionCell);
                        }

                        // 值列 col2：编辑态下 y=1/2/3/6~13 为可编辑下拉，其余灰底
                        var isEditableValueCell = (editFlag === 1 && c === 2 &&
                            (r === 1 || r === 2 || r === 3 || (r >= 6 && r <= 13)));
                        var isEditableCell = isEditablePositionCell || isEditableValueCell;
                        var bg = isEditableCell ? '' : 'rgb(245, 245, 245)';

                        // 位置/冲程/重量允许输入但非法数值高亮，等价旧 validator(allowInvalid)
                        if (editFlag === 1 && (
                                (c === 1 && r >= 6 && r <= 13) ||
                                (c === 2 && (r === 3 || (r >= 6 && r <= 13))))) {
                            var rawValue = (c === 1) ? itemValue1 : itemValue2;
                            var normalizedValue = (rawValue === null || rawValue === undefined) ? '' : String(rawValue).replace(/^\s+|\s+$/g, '');
                            if (normalizedValue !== '' && !isNumber(normalizedValue)) {
                                bg = '#f09614';
                            }
                        }

                        // 可编辑值格兜底移除 readonly（CE v5 以该 class 判定不可编辑）
                        if (c === 2 && isEditableCell) {
                            el.classList.remove('readonly');
                        }
                        // 只读值单元格（如 y=5 位置/重量表头行）：恢复原始值显示 + 去下拉三角 + 阻止双击展开
                        // 根因：col2 整列 type:'dropdown'，CE v5 的 getDropDownValue 只显示存在于 source 中的值，
                        //       导致"重量(kN)"这类非下拉表头值空白；下拉列单元格会被加 jss_dropdown class 显示三角。
                        if (c === 2 && !isEditableCell) {
                            el.classList.remove('jss_dropdown'); // 去掉下拉小三角
                            el.classList.add('readonly');        // 阻止双击展开下拉编辑器
                            // 合并单元格（如 y=4 平衡块信息）：合并后 getCell(2,y) 指向的是主单元格
                            // （col1），真实值在 d[y][1]，用 col2 的空值覆盖会清空"平衡块信息"文字。
                            if (el.getAttribute('data-merged') !== 'true') {
                                var rawValue = d[r][2];
                                var showValue = (rawValue === null || rawValue === undefined) ? '' : String(rawValue);
                                if (el.textContent !== showValue) el.textContent = showValue; // 恢复原始显示值
                            }
                        }

                        // 上行状态列 col5 比对着色
                        if (c === 5) {
                            var status = d[r][5];
                            if (isNotVal(status)) {
                                var noCompare = (status === _loginUserLanguageResource.uplinkFailed ||
                                    status === _loginUserLanguageResource.noUplink) ||
                                    (r >= 6 && r <= 13 && (
                                        status === _loginUserLanguageResource.uplinkFailed + '/' + _loginUserLanguageResource.uplinkFailed ||
                                        status === _loginUserLanguageResource.noUplink + '/' + _loginUserLanguageResource.noUplink));
                                if (!noCompare) {
                                    var isMatch = false;
                                    if (r === 3) {
                                        if (isNumber(itemValue2) && isNumber(status)) {
                                            isMatch = (parseFloat(itemValue2) == parseFloat(status));
                                        } else {
                                            isMatch = (itemValue2 == status);
                                        }
                                    } else if (r >= 6 && r <= 13) {
                                        var arr = String(status).split('/');
                                        if (arr.length === 2 && isNumber(itemValue1) && isNumber(itemValue2)) {
                                            isMatch = (parseFloat(itemValue1) == parseFloat(arr[0]) &&
                                                       parseFloat(itemValue2) == parseFloat(arr[1]));
                                        }
                                    }
                                    bg = isMatch ? 'rgb(245, 245, 245)' : '#f09614';
                                }
                            }
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 100);
        };

        // ---------- 级联清空（值列 col2） ----------
        helper.clearValues = function (rows) {
            if (!helper.sheet) return;
            for (var i = 0; i < rows.length; i++) {
                helper.sheet.setValueFromCoords(2, rows[i], '', true);
            }
        };

        // ---------- 建表 ----------
        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;

            var editFlag = parseInt(_dmModuleRight.editFlag);
            var isEdit = (editFlag === 1);
            var sheetData = helper.to2DArray(data);

            // 6 列：0 id(hidden) / 1 变量 / 2 值(dropdown) / 3 itemCode(hidden) / 4 下行状态(hidden) / 5 上行状态(hidden)
            // 关键：col2 的 source 用"全集"，因为 CE v5 的 getDropDownValue 只显示存在于 source 中的值；
            //      再用原生 filter 在打开下拉时按行收窄为 厂家/型号/冲程/重量，实现级联。
            var columns = [
                { type: 'hidden', title: _loginUserLanguageResource.idx, width: 50, readOnly: true },                 // 0 id
                // 位置列：编辑态下仅 y=6~13 由 applyReadOnlyStyles 单独解除只读
                { type: 'text', title: _loginUserLanguageResource.variable, width: 120, readOnly: !isEdit },      // 1 itemValue1（位置）
                {
                    type: 'dropdown', title: _loginUserLanguageResource.value, width: 120, readOnly: !isEdit,        // 2 itemValue2
                    source: helper.getAllOptions(),
                    filter: function (element, cell, x, y, source) {
                        return helper.getOptionsForRow(y);
                    },
                    // 按单元格渲染（CE v5 原生 render 回调）：
                    // 只有 y=1/2/3/6~13 且编辑态才是真下拉；其余行（如 y=5 位置/重量表头）
                    // 直接显示原始值、去掉下拉三角、标记为 readonly（阻止双击展开）。
                    render: function (td, value, x, y, instance) {
                        var editFlag = parseInt(_dmModuleRight.editFlag);
                        var isDropdownRow = (y === 1 || y === 2 || y === 3 || (y >= 6 && y <= 13));
                        var canEdit = (editFlag === 1 && isDropdownRow);
                        if (!td) return;
                        // 合并单元格的主单元格（如 y=4 平衡块信息，data-merged=true）：
                        // 这里的 value 是 col2 的空值，覆盖会清空主单元格文字，直接跳过。
                        if (td.getAttribute && td.getAttribute('data-merged') === 'true') return;
                        if (canEdit) {
                            td.classList.remove('readonly');
                            return; // 保持原生下拉渲染
                        }
                        td.classList.remove('jss_dropdown'); // 去掉下拉小三角
                        td.classList.add('readonly');        // 阻止双击展开下拉编辑器
                        var showValue = (value === null || value === undefined) ? '' : String(value);
                        if (td.textContent !== showValue) td.textContent = showValue; // 恢复原始显示值
                    }
                },
                { type: 'hidden', title: 'Code', width: 0, readOnly: true },                                        // 3 itemCode
                { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },    // 4 downlinkStatus（默认隐藏）
                { type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true }       // 5 uplinkStatus（默认隐藏）
            ];
            helper.columnsConfig = columns;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    var worksheet = worksheets[0];
                    helper.sheet = worksheet;

                    // 1) 单元格合并：B5 起始横向合并 2 列（col1+col2，对应 y=4 平衡块信息）
                    //    A1 坐标：A=col0/B=col1/C=col2，行号从 1 起 => y=4 即第 5 行 => B5
                    try { worksheet.setMerge('B5', 2, 1); } catch (e) {}

                    // 2) 隐藏 y=0 名称行：CE v5 原生 hideRow
                    try { worksheet.hideRow(0); } catch (e) {}

                    // 3) 计算铺满 + 只读着色
                    try { worksheet.updateSelectionFromCoords(0, 0, 0, 0); } catch (e) {}
                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
                    helper.applyReadOnlyStyles();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    // 只读控制：位置列仅 y=6~13 可改；值列仅 y=1/2/3/6~13 可改
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (!isEdit) return instance.getValueFromCoords(colIdx, rowIdx);
                    var editable = false;
                    if (colIdx === 1) {
                        editable = (rowIdx >= 6 && rowIdx <= 13);
                    } else if (colIdx === 2) {
                        editable = (rowIdx === 1 || rowIdx === 2 || rowIdx === 3 || (rowIdx >= 6 && rowIdx <= 13));
                    } else {
                        return instance.getValueFromCoords(colIdx, rowIdx);
                    }
                    if (!editable) return instance.getValueFromCoords(colIdx, rowIdx);
                    return value;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (value === oldValue) return;
                    var isPositionChange = (colIdx === 1 && rowIdx >= 6 && rowIdx <= 13);
                    var isValueChange = (colIdx === 2 &&
                        (rowIdx === 1 || rowIdx === 2 || rowIdx === 3 || (rowIdx >= 6 && rowIdx <= 13)));
                    if (!isPositionChange && !isValueChange) return;

                    // 非法数值标色；恢复合法数字/清空时立即去掉橙色，避免延迟重绘导致高亮残留
                    var normalizedValue = (value === null || value === undefined) ? '' : String(value).replace(/^\s+|\s+$/g, '');
                    var invalidNumber = normalizedValue !== '' && !isNumber(normalizedValue);
                    var cellEl = instance.getCell(colIdx, rowIdx);
                    if (cellEl) cellEl.style.backgroundColor = invalidNumber ? '#f09614' : '';

                    // 位置变更后刷新上行状态比对色；值列级联逻辑仍按原样处理
                    if (isPositionChange) {
                        helper.applyReadOnlyStyles();
                        return;
                    }

                    if (helper._cascading) return;
                    if (rowIdx === 1) {            // 厂家改变：清空型号/冲程/所有重量 + 刷新两表
                        helper._cascading = true;
                        helper.clearValues([2, 3, 6, 7, 8, 9, 10, 11, 12, 13]);
                        helper._cascading = false;
                        CreatePumpingUnitDetailedInformationTable();
                        CreateAndLoadDevicePumpingUnitPTFTable();
                    } else if (rowIdx === 2) {     // 型号改变：清空冲程/所有重量 + 刷新两表
                        helper._cascading = true;
                        helper.clearValues([3, 6, 7, 8, 9, 10, 11, 12, 13]);
                        helper._cascading = false;
                        CreatePumpingUnitDetailedInformationTable();
                        CreateAndLoadDevicePumpingUnitPTFTable();
                    } else if (rowIdx === 3) {     // 冲程改变：刷新位置扭矩因数表
                        CreateAndLoadDevicePumpingUnitPTFTable();
                    }
                },
                worksheets: [{
                    columnResize: true,
                    data: sheetData,
                    columns: columns,
                    defaultRowHeight: 23,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                }]
            });

            helper.sheet = worksheets[0];
            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

            // Tooltip：长文本悬浮提示
            $(element).off('mouseover.jspPumpingInfo').on('mouseover.jspPumpingInfo', 'td', function (e) {
                var y = parseInt($(this).attr('data-y'));
                var x = parseInt($(this).attr('data-x'));
                if (isNaN(x) || isNaN(y)) return;
                var row = helper.sheet.getData()[y];
                if (!row) return;
                var rawValue = row[x];
                if (isNotVal(rawValue) && String(rawValue).length > 90) {
                    var showValue = String(rawValue), arr = [], idx = 0;
                    while (idx < showValue.length) arr.push(showValue.slice(idx, idx += 90));
                    var td = this;
                    td.title = String(arr.join('<br>')).replace(/<br\s*\/?>/g, '\n');
                }
            });
        };
        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemValue1': 1, 'itemValue2': 2, 'itemCode': 3, 'downlinkStatus': 4, 'uplinkStatus': 5 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
    }
}

//================================================================
//抽油机详细信息表
//================================================================
function CreatePumpingUnitDetailedInformationTable() {
 if (devicePumpingUnitDetailedInformationJspreadsheetHelper != null) {
     if (devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet != undefined) {
         devicePumpingUnitDetailedInformationJspreadsheetHelper.destroy();
     }
     devicePumpingUnitDetailedInformationJspreadsheetHelper = null;
 }
 
 var maskEl = 'pumpingUnitDetailPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 var manufacturer = '';
 var model = '';
 if (isNotVal(pumpingInfoJspreadsheetHelper) && pumpingInfoJspreadsheetHelper.sheet != undefined) {
     manufacturer = pumpingInfoJspreadsheetHelper.getValue(1, 'itemValue2');
     model = pumpingInfoJspreadsheetHelper.getValue(2, 'itemValue2');
 }

 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getPumpingUnitDetailsInfo',
     data: { manufacturer: manufacturer, model: model },
     success: function (result) {
         mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (devicePumpingUnitDetailedInformationJspreadsheetHelper == null || devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet == undefined) {
             devicePumpingUnitDetailedInformationJspreadsheetHelper = DevicePumpingUnitDetailedInformationJspreadsheetHelper.createNew("DevicePumpingUnitDetailedInformationTableDiv_id");
             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 10; i++) emptyArr.push({});
                 devicePumpingUnitDetailedInformationJspreadsheetHelper.createTable(emptyArr);
             } else {
                 devicePumpingUnitDetailedInformationJspreadsheetHelper.createTable(result.totalRoot);
             }
         } else {
             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 10; i++) emptyArr.push({});
                 devicePumpingUnitDetailedInformationJspreadsheetHelper.loadData(emptyArr);
             } else {
                 devicePumpingUnitDetailedInformationJspreadsheetHelper.loadData(result.totalRoot);
             }
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var DevicePumpingUnitDetailedInformationJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus !== undefined && row.uplinkStatus !== null ? row.uplinkStatus : '' // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 50 - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][2]; // 值
	                    var uplinkStatus = d[r][5]; // 上行状态
	                    
	                    for (var c = 0; c < 6; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        // 强制黑字灰底
	                        el.style.setProperty('color', '#000000', 'important');
	                        el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态比对
	                        if (c === 5) {
	                            if (isNotVal(uplinkStatus)) {
	                                if (uplinkStatus === _loginUserLanguageResource.uplinkFailed || uplinkStatus === _loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    if (isNumber(itemValue) && isNumber(uplinkStatus)) {
	                                        isMatch = (parseFloat(itemValue) === parseFloat(uplinkStatus));
	                                    } else {
	                                        isMatch = (itemValue == uplinkStatus);
	                                    }
	                                    
	                                    if (!isMatch) {
	                                        el.style.backgroundColor = '#f09614';
	                                    }
	                                }
	                            }
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: _loginUserLanguageResource.idx, width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.value, width: 150, readOnly: true },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemName': 1, 'itemValue': 2, 'itemCode': 3, 'downlinkStatus': 4, 'uplinkStatus': 5 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//抽油机 PRTF 表
//================================================================
function CreateAndLoadDevicePumpingUnitPTFTable() {
 if (devicePumpingUnitPRTFJspreadsheetHelper != null) {
     if (devicePumpingUnitPRTFJspreadsheetHelper.sheet != undefined) {
         devicePumpingUnitPRTFJspreadsheetHelper.destroy();
     }
     devicePumpingUnitPRTFJspreadsheetHelper = null;
 }
 
 var maskEl = 'pumpingUnitPRTFPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 var manufacturer = '';
 var model = '';
 var stroke = '';
 if (isNotVal(pumpingInfoJspreadsheetHelper) && pumpingInfoJspreadsheetHelper.sheet != undefined) {
     manufacturer = pumpingInfoJspreadsheetHelper.getValue(1, 'itemValue2');
     model = pumpingInfoJspreadsheetHelper.getValue(2, 'itemValue2');
     stroke = pumpingInfoJspreadsheetHelper.getValue(3, 'itemValue2');
 }

 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getDevicePumpingPRTFData',
     data: { manufacturer: manufacturer, model: model, stroke: stroke },
     success: function (result) {
         mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (devicePumpingUnitPRTFJspreadsheetHelper == null || devicePumpingUnitPRTFJspreadsheetHelper.sheet == null || devicePumpingUnitPRTFJspreadsheetHelper.sheet == undefined) {
             devicePumpingUnitPRTFJspreadsheetHelper = DevicePumpingUnitPRTFJspreadsheetHelper.createNew("DevicePumpingUnitPRTFTableDiv_id");

             if (result.totalRoot == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 30; i++) emptyArr.push({});
                 devicePumpingUnitPRTFJspreadsheetHelper.createTable(emptyArr);
             } else {
                 devicePumpingUnitPRTFJspreadsheetHelper.createTable(result.totalRoot);
             }
         } else {
             if (result.totalRoot == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 30; i++) emptyArr.push({});
                 devicePumpingUnitPRTFJspreadsheetHelper.loadData(emptyArr);
             } else {
                 devicePumpingUnitPRTFJspreadsheetHelper.loadData(result.totalRoot);
             }
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var DevicePumpingUnitPRTFJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 将 JSON 数据转换为二维数组，严格按照列顺序
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.CrankAngle !== undefined && row.CrankAngle !== null ? row.CrankAngle : '',
	                    row.CrankAngleDownlinkStatus || '',
	                    row.CrankAngleUplinkStatus || '',
	                    row.PR !== undefined && row.PR !== null ? row.PR : '',
	                    row.PRDownlinkStatus || '',
	                    row.PRUplinkStatus || '',
	                    row.TF !== undefined && row.TF !== null ? row.TF : '',
	                    row.TFDownlinkStatus || '',
	                    row.TFUplinkStatus || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                //扣除行号和滚动条
	                var availableWidth = containerWidth - 50 - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 9; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        // 全表强制黑字 + 灰底
	                        el.style.setProperty('color', '#000000', 'important');
	                        el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态的比对着色
	                        var itemValue = '';
	                        if (c === 2) itemValue = d[r][0];      
	                        else if (c === 5) itemValue = d[r][3]; 
	                        else if (c === 8) itemValue = d[r][6]; 

	                        if (c === 2 || c === 5 || c === 8) {
	                            var statusValue = d[r][c];
	                            if (isNotVal(statusValue)) {
	                                if (statusValue === _loginUserLanguageResource.uplinkFailed || statusValue === _loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    if (isNumber(itemValue) && isNumber(statusValue)) {
	                                        isMatch = (parseFloat(itemValue) == parseFloat(statusValue));
	                                    } else {
	                                        isMatch = (itemValue == statusValue);
	                                    }
	                                    
	                                    if (!isMatch) {
	                                        el.style.backgroundColor = '#f09614';
	                                    }
	                                }
	                            }
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'text', title: _loginUserLanguageResource.crankAngle + '(°)', width: 150, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.pumpingUnitPR + '(%)', width: 150, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.pumpingUnitTF + '(m)', width: 150, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'CrankAngle': 0, 'CrankAngleDownlinkStatus': 1, 'CrankAngleUplinkStatus': 2, 'PR': 3, 'PRDownlinkStatus': 4, 'PRUplinkStatus': 5, 'TF': 6, 'TFDownlinkStatus': 7, 'TFUplinkStatus': 8 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//视频配置
//================================================================
function CreateAndLoadVideoInfoTable(deviceId, deviceName, isNew) {
 if (videoInfoJspreadsheetHelper != null && videoInfoJspreadsheetHelper.sheet != undefined) {
     videoInfoJspreadsheetHelper.destroy();
     videoInfoJspreadsheetHelper = null;
 }

 var leftOrgId = window.parent && window.parent.mini ? window.parent.mini.get('leftOrg_Id').getValue() : '';

 var maskEl = 'videoInfoPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });
 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getDeviceVideoInfo',
     data: { deviceId: deviceId, deviceType: getCurrentDeviceType(), orgId: leftOrgId },
     success: function (result) {
         mini.unmask(maskEl);
         var isEdit = parseInt(_dmModuleRight.editFlag) === 1;
         var cols = [];
         for (var i = 0; i < result.columns.length; i++) {
             var col = result.columns[i];
             var c = {
                 title: col.header,
                 width: col.flex || 100,
                 data: col.dataIndex,
                 // 列级只读：非编辑模式全只读；编辑模式仅视频地址(videoUrl)、视频密钥(videoKey)可编辑
                 readOnly: !(isEdit && (col.dataIndex === 'videoUrl' || col.dataIndex === 'videoKey'))
             };
             // 名称列 (itemName) 强制只读
             if (col.dataIndex === 'itemName') {
                 c.readOnly = true;
             }
             // 下拉框列：空选项用 \u00A0 占位，并过滤历史脏数据
             if (col.dataIndex.toUpperCase() === "videoKey".toUpperCase()) {
                 c.type = 'dropdown';
                 var cleanSource = ['\u00A0'];
                 var rawList = result.videoKeyList || [];
                 for (var j = 0; j < rawList.length; j++) {
                     var str = String(rawList[j]).replace(/&nbsp;/ig, '').trim();
                     if (str !== '' && cleanSource.indexOf(str) === -1) {
                         cleanSource.push(str);
                     }
                 }
                 c.source = cleanSource;
             } else {
                 c.type = 'text';
             }
             // 隐藏 ID 列
             if (col.dataIndex === 'id') {
                 c.type = 'hidden';
             }
             cols.push(c);
         }

         if (videoInfoJspreadsheetHelper == null || videoInfoJspreadsheetHelper.sheet == undefined) {
             videoInfoJspreadsheetHelper = VideoInfoJspreadsheetHelper.createNew("VideoInfoTableDiv_id");
             videoInfoJspreadsheetHelper.columnsConfig = cols;

             var data = result.totalRoot;
             if (!data || data.length == 0) {
                 data = [ {}, {}, {}, {} ];
             }
             videoInfoJspreadsheetHelper.createTable(data);
         } else {
             videoInfoJspreadsheetHelper.columnsConfig = cols;
             var data2 = result.totalRoot;
             if (!data2 || data2.length == 0) {
                 data2 = [ {}, {}, {}, {} ];
             }
             videoInfoJspreadsheetHelper.loadData(data2);
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var VideoInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.columnsConfig = [];
	        helper._resizeTimer = null;

	        // 按列配置 data 字段映射为二维数组（视频密钥空值用 \u00A0 占位）
	        helper.to2DArray = function (data) {
	            var cols = helper.columnsConfig || [];
	            return (data || []).map(function (row) {
	                var arr = [];
	                for (var i = 0; i < cols.length; i++) {
	                    var key = cols[i] && cols[i].data;
	                    var v = key && row ? row[key] : '';
	                    if (v === null || v === undefined) v = '';
	                    if (key && String(key).toUpperCase() === 'VIDEOKEY' && v === '') v = '\u00A0';
	                    arr.push(v);
	                }
	                return arr;
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            // 获取数据时，将 \u00A0 转换为真正的空字符串
	            var data = helper.sheet.getData();
	            return data.map(function(row) {
	                return row.map(function(cell) {
	                    return (cell === '\u00A0') ? '' : cell;
	                });
	            });
	        };

	        // 比例铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < helper.columnsConfig.length; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 只有监控路径(col 2)和视频密钥(col 3)在编辑模式下才白底
	                        var isEditable = (editFlag === 1 && (c === 2 || c === 3));
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            // 数据预处理：按列配置映射为二维数组，并将空的 videoKey 替换为 \u00A0
	            var mappedData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onchange: function(instance, cell, x, y, value, oldValue) {
	                    // 选中空白项后转为真正的空字符串
	                    var colIdx = parseInt(x, 10);
	                    var rowIdx = parseInt(y, 10);
	                    
	                    // 查找 videoKey 的列索引
	                    var videoKeyIndex = -1;
	                    for (var i = 0; i < helper.columnsConfig.length; i++) {
	                        if (helper.columnsConfig[i].data === 'videoKey') {
	                            videoKeyIndex = i;
	                            break;
	                        }
	                    }
	                    
	                    if (colIdx === videoKeyIndex && value === '\u00A0') {
	                        instance.setValueFromCoords(colIdx, rowIdx, '', true);
	                    }
	                },
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: mappedData, 
	                    columns: helper.columnsConfig,
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspVideo').on('mouseover.jspVideo', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    td.title = String(showValue).replace(/<br\s*\/?>/g, '\n');
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = {  };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//功图构建
//================================================================
function CreateAndLoadFSDiagramConstructionDataTable(deviceId, deviceName, applicationScenarios, isNew) {
 if (fsDiagramConstructionJspreadsheetHelper != null) {
     if (fsDiagramConstructionJspreadsheetHelper.sheet != undefined) {
         fsDiagramConstructionJspreadsheetHelper.destroy();
     }
     fsDiagramConstructionJspreadsheetHelper = null;
 }
 var maskEl = 'fsDiagramConstructionPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });
 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getFSDiagramConstructionDataInfo',
     data: { deviceId: deviceId },
     success: function (result) {
         mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (fsDiagramConstructionJspreadsheetHelper == null || fsDiagramConstructionJspreadsheetHelper.sheet == undefined) {
             fsDiagramConstructionJspreadsheetHelper = FSDiagramConstructionJspreadsheetHelper.createNew("DeviceFSDiagramConstructionInfoTableDiv_id");

             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 14; i++) emptyArr.push({});
                 fsDiagramConstructionJspreadsheetHelper.createTable(emptyArr);
             } else {
                 fsDiagramConstructionJspreadsheetHelper.createTable(result.totalRoot);
             }
         } else {
             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 14; i++) emptyArr.push({});
                 fsDiagramConstructionJspreadsheetHelper.loadData(emptyArr);
             } else {
                 fsDiagramConstructionJspreadsheetHelper.loadData(result.totalRoot);
             }
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var FSDiagramConstructionJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 对应 Jspreadsheet 的 6 列
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus || ''     // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 动态列宽铺满（考虑当前显示/隐藏状态）
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            
	            if (!containerWidth) {
	                // 优先取父节点宽度，排除滚动条干扰
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                // 减去 10px 的安全余量，防止出现横向滚动条
	                var availableWidth = containerWidth - 10;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 100); // 稍微延迟，等 DOM 完成变更
	        };

	        // 强制黑字与状态比对着色
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][2]; // 当前值
	                    
	                    for (var c = 0; c < 6; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 1. 上行状态列 (col 5) 比对逻辑
	                        if (c === 5) {
	                            var statusValue = d[r][5];
	                            if (isNotVal(statusValue)) {
	                                if (statusValue === _loginUserLanguageResource.uplinkFailed || statusValue === _loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    // 数值比对
	                                    if (isNumber(itemValue) && isNumber(statusValue)) {
	                                        if (parseFloat(itemValue) != parseFloat(statusValue)) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    } else {
	                                        if (itemValue != statusValue) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    }
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        // 2. 其他列的正常灰底/白底逻辑
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.value, width: 150, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 150, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 150, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            
	            // 特殊下拉框注入
	            helper.bindDropdowns(worksheets[0]);

	            // Tooltip
	            $(element).off('mouseover.jspFS').on('mouseover.jspFS', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    td.title = String(showValue).replace(/<br\s*\/?>/g, '\n');
	                }
	            });
	        };

	        // 为特定行注入下拉框
	        helper.bindDropdowns = function(instance) {
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            if (editFlag !== 1) return;

	            var element = document.getElementById(helper.divid);
	            
	            // 第 0 行：boardDataSource
	            var cell0 = instance.getCell(2, 0);
	            if (cell0) {
	                cell0.innerHTML = '';
	                cell0.style.padding = '0';
	                var select0 = document.createElement('select');
	                select0.style.cssText = 'width:100%;height:100%;border:none;outline:none;background:transparent;text-align:center;cursor:pointer;font-size:13px;color:#000;';
	                var opts0 = [_loginUserLanguageResource.boardDataSource1, _loginUserLanguageResource.boardDataSource2, _loginUserLanguageResource.boardDataSource3];
	                opts0.forEach(function(opt) {
	                    var o = document.createElement('option');
	                    o.value = opt; o.text = opt;
	                    if (opt === instance.getData()[0][2]) o.selected = true;
	                    select0.appendChild(o);
	                });
	                select0.onchange = function() { instance.setValueFromCoords(2, 0, this.value, true); };
	                select0.onmousedown = function(e) { e.stopPropagation(); };
	                cell0.appendChild(select0);
	            }

	            // 第 13 行：PRTFSrc
	            var cell13 = instance.getCell(2, 13);
	            if (cell13) {
	                cell13.innerHTML = '';
	                cell13.style.padding = '0';
	                var select13 = document.createElement('select');
	                select13.style.cssText = 'width:100%;height:100%;border:none;outline:none;background:transparent;text-align:center;cursor:pointer;font-size:13px;color:#000;';
	                var opts13 = [_loginUserLanguageResource.PRTFSrc1, _loginUserLanguageResource.PRTFSrc2];
	                opts13.forEach(function(opt) {
	                    var o = document.createElement('option');
	                    o.value = opt; o.text = opt;
	                    if (opt === instance.getData()[13][2]) o.selected = true;
	                    select13.appendChild(o);
	                });
	                select13.onchange = function() { instance.setValueFromCoords(2, 13, this.value, true); };
	                select13.onmousedown = function(e) { e.stopPropagation(); };
	                cell13.appendChild(select13);
	            }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemName': 1, 'itemValue': 2, 'itemCode': 3, 'downlinkStatus': 4, 'uplinkStatus': 5 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//系统参数配置
//================================================================
function CreateAndLoadDeviceSystemParameterTable(deviceId, deviceName, applicationScenarios, isNew) {
 if (deviceSystemParameterJspreadsheetHelper != null) {
     if (deviceSystemParameterJspreadsheetHelper.sheet != undefined) {
         deviceSystemParameterJspreadsheetHelper.destroy();
     }
     deviceSystemParameterJspreadsheetHelper = null;
 }
 
 var maskEl = 'systemParameterPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getSystemParameterInfo',
     data: { deviceId: deviceId },
     success: function (result) {
         mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (deviceSystemParameterJspreadsheetHelper == null || deviceSystemParameterJspreadsheetHelper.sheet == undefined) {
             deviceSystemParameterJspreadsheetHelper = DeviceSystemParameterJspreadsheetHelper.createNew("DeviceSystemParameterConfigurationInfoTableDiv_id");

             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 40; i++) emptyArr.push({});
                 deviceSystemParameterJspreadsheetHelper.createTable(emptyArr);
             } else {
                 deviceSystemParameterJspreadsheetHelper.createTable(result.totalRoot);
             }
         } else {
             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 40; i++) emptyArr.push({});
                 deviceSystemParameterJspreadsheetHelper.loadData(emptyArr);
             } else {
                 deviceSystemParameterJspreadsheetHelper.loadData(result.totalRoot);
             }
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var DeviceSystemParameterJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus || ''     // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 基于 type 动态判断铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    // 使用 type 来判定可见性
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 10; // 留点余量
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字、灰底及上行状态比对
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][2];
	                    for (var c = 0; c < 6; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态比对着色逻辑 (列 5)
	                        if (c === 5) {
	                            var statusValue = d[r][5];
	                            if (isNotVal(statusValue)) {
	                                if (statusValue === _loginUserLanguageResource.uplinkFailed || statusValue === _loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    if (isNumber(itemValue) && isNumber(statusValue)) {
	                                        if (parseFloat(itemValue) != parseFloat(statusValue)) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    } else {
	                                        if (itemValue != statusValue) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    }
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        // 其他列普通置灰
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.value, width: 150, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 150, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.uplinkStatus, width: 150, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspSysParam').on('mouseover.jspSysParam', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    td.title = String(showValue).replace(/<br\s*\/?>/g, '\n');
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemName': 1, 'itemValue': 2, 'itemCode': 3, 'downlinkStatus': 4, 'uplinkStatus': 5 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//智能变频
//================================================================
function CreateAndLoadDeviceIntelligentFrequencyConversionTable(deviceId, deviceName, applicationScenarios, isNew) {
 if (deviceIntelligentFrequencyConversionJspreadsheetHelper != null) {
     if (deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet != undefined) {
         deviceIntelligentFrequencyConversionJspreadsheetHelper.destroy();
     }
     deviceIntelligentFrequencyConversionJspreadsheetHelper = null;
 }
 
 var maskEl = 'intelligentFrequencyConversionPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getIntelligentFrequencyConversionInfo',
     data: { deviceId: deviceId },
     success: function (result) {
         mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (deviceIntelligentFrequencyConversionJspreadsheetHelper == null || deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet == undefined) {
             deviceIntelligentFrequencyConversionJspreadsheetHelper = DeviceIntelligentFrequencyConversionJspreadsheetHelper.createNew("DeviceIntelligentFrequencyConversionInfoTableDiv_id");

             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 42; i++) emptyArr.push({});
                 deviceIntelligentFrequencyConversionJspreadsheetHelper.createTable(emptyArr);
             } else {
                 deviceIntelligentFrequencyConversionJspreadsheetHelper.createTable(result.totalRoot);
             }
         } else {
             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 42; i++) emptyArr.push({});
                 deviceIntelligentFrequencyConversionJspreadsheetHelper.loadData(emptyArr);
             } else {
                 deviceIntelligentFrequencyConversionJspreadsheetHelper.loadData(result.totalRoot);
             }
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var DeviceIntelligentFrequencyConversionJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemClasses || '',     // 1: 类别1 (合并)
	                    row.itemClasses2 || '',    // 2: 类别2 (合并)
	                    row.itemName || '',        // 3: 名称
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 4: 值 (混合类型)
	                    row.itemCode || '',        // 5: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 6: 下行状态 (隐藏)
	                    row.uplinkStatus !== undefined && row.uplinkStatus !== null ? row.uplinkStatus : '' // 7: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 10;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][4];
	                    var uplinkStatus = d[r][7];
	                    var isValCheckbox = (r === 0 || r === 9 || r >= 14);
	                    
	                    for (var c = 0; c < 8; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        if (c === 7) {
	                            if (isNotVal(uplinkStatus)) {
	                                if (uplinkStatus === _loginUserLanguageResource.uplinkFailed || uplinkStatus === _loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    if (isValCheckbox) {
	                                        var v1 = (itemValue == 1 || itemValue == '1' || itemValue === true);
	                                        var v2 = (uplinkStatus == 1 || uplinkStatus == '1' || uplinkStatus === true || uplinkStatus === 'true');
	                                        var v1_f = (itemValue == 0 || itemValue == '0' || itemValue === false);
	                                        var v2_f = (uplinkStatus == 0 || uplinkStatus == '0' || uplinkStatus === false || uplinkStatus === 'false');
	                                        isMatch = (v1 && v2) || (v1_f && v2_f);
	                                    } else {
	                                        if (isNumber(itemValue) && isNumber(uplinkStatus)) {
	                                            isMatch = (parseFloat(itemValue) === parseFloat(uplinkStatus));
	                                        } else {
	                                            isMatch = (itemValue == uplinkStatus);
	                                        }
	                                    }
	                                    el.style.backgroundColor = isMatch ? 'rgb(245, 245, 245)' : '#f09614';
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        if (c === 4) {
	                            var isEditable = (editFlag === 1);
	                            if (!isEditable) {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            } else {
	                                el.style.backgroundColor = '';
	                            }
	                        } else {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    try {
	                        worksheet.setMerge('B1', 1, 9);   
	                        worksheet.setMerge('B10', 1, 5);  
	                        worksheet.setMerge('B15', 1, 28); 
	                        
	                        worksheet.setMerge('C1', 2, 1);   
	                        worksheet.setMerge('C2', 1, 4);   
	                        worksheet.setMerge('C6', 1, 4);   
	                        worksheet.setMerge('C10', 2, 1);  
	                        worksheet.setMerge('C11', 1, 4);  
	                        for (var r = 15; r <= 42; r++) {
	                            worksheet.setMerge('C' + r, 2, 1);
	                        }
	                    } catch(e) {}
	                    
	                    try { worksheet.updateSelectionFromCoords(0, 0, 0, 0); } catch(e) {}
	                    
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 100, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 100, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 200, readOnly: true },
	                        { 
	                            type: 'text', 
	                            title: _loginUserLanguageResource.value, 
	                            width: 150, 
	                            readOnly: !isEdit,
	                            render: function(td, value, x, y, worksheet) {
	                                var isValCheckbox = (y === 0 || y === 9 || y >= 14);
	                                if (isValCheckbox) {
	                                    td.innerHTML = '';
	                                    td.style.textAlign = 'center';
	                                    // 清空 padding 让居中更精准
	                                    td.style.padding = '0';
	                                    var checkbox = document.createElement('input');
	                                    checkbox.type = 'checkbox';
	                                    checkbox.disabled = !isEdit;
	                                    checkbox.checked = (value == 1 || value === true || value === 'true');
	                                    
	                                    //强制设置宽高并垂直居中，取消 marginTop
	                                    checkbox.style.width = '12px';
	                                    checkbox.style.height = '12px';
	                                    checkbox.style.margin = '0';
	                                    checkbox.style.verticalAlign = 'middle';
	                                    checkbox.style.cursor = isEdit ? 'pointer' : 'default';
	                                    
	                                    checkbox.onclick = function() {
	                                        worksheet.setValueFromCoords(4, y, this.checked ? 1 : 0, true);
	                                    };
	                                    td.appendChild(checkbox);
	                                } else {
	                                    td.innerHTML = value == null ? '' : value;
	                                    td.style.textAlign = 'center';
	                                }
	                            }
	                        },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 150, readOnly: true },
	                        { 
	                            type: 'hidden', 
	                            title: _loginUserLanguageResource.uplinkStatus, 
	                            width: 150, 
	                            readOnly: true,
	                            render: function(td, value, x, y, worksheet) {
	                                var isValCheckbox = (y === 0 || y === 9 || y >= 14);
	                                if (isValCheckbox && value !== _loginUserLanguageResource.uplinkFailed && value !== _loginUserLanguageResource.noUplink && value !== '') {
	                                    td.innerHTML = '';
	                                    td.style.textAlign = 'center';
	                                    td.style.padding = '0';
	                                    var checkbox = document.createElement('input');
	                                    checkbox.type = 'checkbox';
	                                    checkbox.disabled = true; 
	                                    checkbox.checked = (value == 1 || value == '1' || value === true || value === 'true');
	                                    
	                                    //行状态的只读框同样设置
	                                    checkbox.style.width = '12px';
	                                    checkbox.style.height = '12px';
	                                    checkbox.style.margin = '0';
	                                    checkbox.style.verticalAlign = 'middle';
	                                    
	                                    td.appendChild(checkbox);
	                                } else {
	                                    td.innerHTML = value == null ? '' : value;
	                                    td.style.textAlign = 'center';
	                                }
	                            }
	                        }
	                    ],
	                    defaultRowHeight: 23, // 【核心修复】加回默认行高限制
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemClasses': 1, 'itemClasses2': 2, 'itemName': 3, 'itemValue': 4, 'itemCode': 5, 'downlinkStatus': 6, 'uplinkStatus': 7 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//联锁保护
//================================================================
function CreateAndLoadDeviceInterlockProtectionTable(deviceId, deviceName, applicationScenarios, isNew) {
 if (deviceInterlockProtectionJspreadsheetHelper != null) {
     if (deviceInterlockProtectionJspreadsheetHelper.sheet != undefined) {
         deviceInterlockProtectionJspreadsheetHelper.destroy();
     }
     deviceInterlockProtectionJspreadsheetHelper = null;
 }
 
 var maskEl = 'interlockProtectionPanel';
 mini.mask({
     el: maskEl,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 $.ajax({
     method: 'POST',
     url: context + '/wellInformationManagerController/getInterlockProtectionInfo',
     data: { deviceId: deviceId },
     success: function (result) {
         mini.unmask(maskEl);
         var R = _loginUserLanguageResource;

         if (deviceInterlockProtectionJspreadsheetHelper == null || deviceInterlockProtectionJspreadsheetHelper.sheet == undefined) {
             deviceInterlockProtectionJspreadsheetHelper = DeviceInterlockProtectionJspreadsheetHelper.createNew("DeviceInterlockProtectionInfoTableDiv_id");

             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 40; i++) emptyArr.push({});
                 deviceInterlockProtectionJspreadsheetHelper.createTable(emptyArr);
             } else {
                 deviceInterlockProtectionJspreadsheetHelper.createTable(result.totalRoot);
             }
         } else {
             if (result.totalRoot.length == 0) {
                 var emptyArr = [];
                 for (var i = 0; i < 40; i++) emptyArr.push({});
                 deviceInterlockProtectionJspreadsheetHelper.loadData(emptyArr);
             } else {
                 deviceInterlockProtectionJspreadsheetHelper.loadData(result.totalRoot);
             }
         }
     },
     failure: function () {
         mini.unmask(maskEl);
         mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
     }
 });
}

var DeviceInterlockProtectionJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemClasses || '',     // 1: 类别 (合并)
	                    row.itemName || '',        // 2: 名称
	                    row.itemValue ? 1 : 0,     // 3: 值 (checkbox)
	                    row.itemCode || '',        // 4: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 5: 下行状态 (隐藏)
	                    row.uplinkStatus !== undefined && row.uplinkStatus !== null ? row.uplinkStatus : '' // 6: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 10;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][3]; // checkbox 的值 (1/0)
	                    var uplinkStatus = d[r][6];
	                    
	                    for (var c = 0; c < 7; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态比对
	                        if (c === 6) {
	                            if (isNotVal(uplinkStatus)) {
	                                if (uplinkStatus === _loginUserLanguageResource.uplinkFailed || uplinkStatus === _loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    var v1 = (itemValue == 1 || itemValue == '1' || itemValue === true);
	                                    var v2 = (uplinkStatus == 1 || uplinkStatus == '1' || uplinkStatus === true || uplinkStatus === 'true');
	                                    var v1_f = (itemValue == 0 || itemValue == '0' || itemValue === false);
	                                    var v2_f = (uplinkStatus == 0 || uplinkStatus == '0' || uplinkStatus === false || uplinkStatus === 'false');

	                                    if ((v1 && v2) || (v1_f && v2_f)) {
	                                        isMatch = true;
	                                    }
	                                    el.style.backgroundColor = isMatch ? 'rgb(245, 245, 245)' : '#f09614';
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        // 其他列着色
	                        var isEditable = (editFlag === 1 && c === 3);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    
	                    //使用 setMerge API 动态合并
	                    // B1:C1 是表头合并（跨越2列）
	                    try { worksheet.setMerge('B1', 2, 1); } catch(e) {}
	                    
	                    // B2:B29 是纵向合并（从第2行开始，跨越28行）
	                    try { worksheet.setMerge('B2', 1, 28); } catch(e) {}
	                    
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                    
	                    try { 
	                        worksheet.updateSelectionFromCoords(0, 0, 0, 0); 
	                    } catch(e) {}
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.name, width: 100, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 200, readOnly: true },
	                        { type: 'checkbox', title: _loginUserLanguageResource.value, width: 50, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: _loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { 
	                            type: 'hidden', 
	                            title: _loginUserLanguageResource.uplinkStatus, 
	                            width: 100, 
	                            readOnly: true,
	                            render: function(td, value, x, y, worksheet) {
	                                if (value === _loginUserLanguageResource.uplinkFailed || value === _loginUserLanguageResource.noUplink || value === '') {
	                                    td.innerHTML = value || '';
	                                    td.style.textAlign = 'center';
	                                    return;
	                                }
	                                
	                                td.innerHTML = '';
	                                td.style.textAlign = 'center';
	                                var checkbox = document.createElement('input');
	                                checkbox.type = 'checkbox';
	                                checkbox.disabled = true; 
	                                checkbox.checked = (value == 1 || value == '1' || value === true || value === 'true');
	                                checkbox.style.marginTop = '4px';
	                                checkbox.style.cursor = 'default';
	                                td.appendChild(checkbox);
	                            }
	                        }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemClasses': 1, 'itemName': 2, 'itemValue': 3, 'itemCode': 4, 'downlinkStatus': 5, 'uplinkStatus': 6 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

function CreateAndLoadDeviceDiagramFilteringTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (deviceDiagramFilteringJspreadsheetHelper != null) {
        if (deviceDiagramFilteringJspreadsheetHelper.sheet != undefined) {
            deviceDiagramFilteringJspreadsheetHelper.destroy();
        }
        deviceDiagramFilteringJspreadsheetHelper = null;
    }

    var maskEl = 'diagramFilteringPanel';
    mini.mask({
        el: maskEl,
        cls: 'mini-mask-loading',
        html: _loginUserLanguageResource.loadingData
    });

    $.ajax({
        method: 'POST',
        url: context + '/wellInformationManagerController/getDiagramFilteringDataInfo',
        data: { deviceId: deviceId },
        dataType: 'json',
        success: function (result) {
            mini.unmask(maskEl);
            var R = _loginUserLanguageResource;

            if (deviceDiagramFilteringJspreadsheetHelper == null || deviceDiagramFilteringJspreadsheetHelper.sheet == undefined) {
                deviceDiagramFilteringJspreadsheetHelper = DeviceDiagramFilteringJspreadsheetHelper.createNew("DeviceDiagramFilteringInfoTableDiv_id");

                if (result.totalRoot.length == 0) {
                    var emptyArr = [];
                    for (var i = 0; i < 40; i++) emptyArr.push({});
                    deviceDiagramFilteringJspreadsheetHelper.createTable(emptyArr);
                } else {
                    deviceDiagramFilteringJspreadsheetHelper.createTable(result.totalRoot);
                }
            } else {
                if (result.totalRoot.length == 0) {
                    var emptyArr = [];
                    for (var i = 0; i < 40; i++) emptyArr.push({});
                    deviceDiagramFilteringJspreadsheetHelper.loadData(emptyArr);
                } else {
                    deviceDiagramFilteringJspreadsheetHelper.loadData(result.totalRoot);
                }
            }
        },
        error: function () {
            mini.unmask(maskEl);
            mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
        }
    });
}

var DeviceDiagramFilteringJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 对应 Jspreadsheet 的 6 列
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus || ''     // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        // 提供给保存逻辑获取数据
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 按比例铺满可见列（第 1 列和第 2 列）
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 1; c <= 2; c++) { // 只处理可见列
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 只有第 2 列在编辑模式下才白底，其他全是灰底
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.value, width: 150, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: 'Downlink', width: 0, readOnly: true },
	                        { type: 'hidden', title: 'Uplink', width: 0, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspDiagram').on('mouseover.jspDiagram', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    td.title = String(showValue).replace(/<br\s*\/?>/g, '\n');
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemName': 1, 'itemValue': 2, 'itemCode': 3, 'downlinkStatus': 4, 'uplinkStatus': 5 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//获取当前激活的附加信息 Tab 类型
//================================================================
function getCurrentAdditionalInfoType() {
	var additionalTabs = mini.get('deviceAdditionalTabs');
	if (!additionalTabs) return -1;
	var activeTab = additionalTabs.getActiveTab();
	if (!activeTab) return -1;

	var name = activeTab.name;
	if (name === 'additionalInfo') return 0;
	if (name === 'auxiliaryDevice') return 1;
	if (name === 'videoInfo') return 2;
	if (name === 'fsDiagramConstruction') return 4;
	if (name === 'intelligentFrequencyConversion') return 5;
	if (name === 'systemParameter') return 7;
	if (name === 'interlockProtection') return 8;
	if (name === 'diagramFiltering') return 9;
	if (name === 'sceneModel') return 10; 
	if (name === 'cbmParameters') return 11;   // ★ 新增：CBM 参数

	if (name === 'calculateData') {
	   var calculateDataTabs = mini.get('deviceCalculateDataTabs');
	   if (calculateDataTabs) {
	       var activeSubTab = calculateDataTabs.getActiveTab();
	       if (activeSubTab) {
	           if (activeSubTab.name === 'wellboreData') return 31;
	           if (activeSubTab.name === 'pumpingUnitData') return 32;
	       }
	   }
	}
	return -1;
}

//================================================================
//收集附加信息数据
//================================================================
function collectAdditionalInformationData(additionalInformationType, deviceId, applicationScenarios) {
	var deviceAdditionalInformationData = {
	   deviceId: deviceId,
	   type: additionalInformationType,
	   data: ""
	};
	
	if (additionalInformationType === 0) { // 附加信息
	   var additionalInfoList = [];
	   if (deviceAdditionalInfoJspreadsheetHelper != null && deviceAdditionalInfoJspreadsheetHelper.sheet != undefined) {
	       var additionalInfoData = deviceAdditionalInfoJspreadsheetHelper.getData();
	       for (var i = 0; i < additionalInfoData.length; i++) {
	           if (isNotVal(additionalInfoData[i][1])) {
	               var additionalInfo = {};
	               additionalInfo.itemName = additionalInfoData[i][1];
	               additionalInfo.itemValue = isNotVal(additionalInfoData[i][2]) ? additionalInfoData[i][2] : "";
	               additionalInfo.itemUnit = isNotVal(additionalInfoData[i][3]) ? additionalInfoData[i][3] : "";
	               additionalInfo.overview = additionalInfoData[i][4] ? 1 : 0;
	               additionalInfo.overviewSort = isNumber(additionalInfoData[i][5]) ? additionalInfoData[i][5] : "";
	               additionalInfoList.push(additionalInfo);
	           }
	       }
	   }
	   if (additionalInfoList.length > 0) {
	       deviceAdditionalInformationData.data = JSON.stringify(additionalInfoList);
	   }
	} 
	else if (additionalInformationType === 1) { // 辅件设备
	   var auxiliaryDevice = [];
	   if (deviceAuxiliaryDeviceInfoJspreadsheetHelper != null && deviceAuxiliaryDeviceInfoJspreadsheetHelper.sheet != undefined) {
	       var auxiliaryDeviceData = deviceAuxiliaryDeviceInfoJspreadsheetHelper.getData();
	       for (var i = 0; i < auxiliaryDeviceData.length; i++) {
	           if (auxiliaryDeviceData[i][0]) { // checked
	               auxiliaryDevice.push(auxiliaryDeviceData[i][7]); // realId
	           }
	       }
	   }
	   if (auxiliaryDevice.length > 0) {
	       deviceAdditionalInformationData.data = JSON.stringify(auxiliaryDevice);
	   }
	} 
	else if (additionalInformationType === 2) { // 视频配置
	   var videoUrl1 = '', videoUrl2 = '', videoKeyName1 = '', videoKeyName2 = '';
	   if (videoInfoJspreadsheetHelper != null && videoInfoJspreadsheetHelper.sheet != undefined) {
	       var videoInfoData = videoInfoJspreadsheetHelper.getData();
	       if (videoInfoData.length > 0) {
	           videoUrl1 = videoInfoData[0][2]; videoKeyName1 = videoInfoData[0][3];
	       }
	       if (videoInfoData.length > 1) {
	           videoUrl2 = videoInfoData[1][2]; videoKeyName2 = videoInfoData[1][3];
	       }
	   }
	   var videoInfoList = [videoUrl1, videoUrl2, videoKeyName1, videoKeyName2];
	   deviceAdditionalInformationData.data = JSON.stringify(videoInfoList);
	} 
	else if (additionalInformationType === 31) { // 生产数据配置 (井筒数据)
	   var deviceCalculateDataType = _dmCurrentCalculateType || 0;
	   var productionInfoList = [];
	   productionInfoList.push(deviceCalculateDataType);
	
	   if (deviceCalculateDataType == 1 || deviceCalculateDataType == 2) {
	       var deviceProductionData = {};
	       var manualInterventionResultName = _loginUserLanguageResource.noIntervention;
	       var FESDiagramSrcName = '';
	       
	       if (productionJspreadsheetHelper != null && productionJspreadsheetHelper.sheet != undefined) {
	           var productionJspreadsheetData = productionJspreadsheetHelper.getData();
	           
	           if (deviceCalculateDataType == 1) {
	               // ★ 指定为功图计算 (SRP)
	               deviceProductionData.FluidPVT = {};
	               if (applicationScenarios == 1 && isNumber(parseFloat(productionJspreadsheetData[0][2]))) {
	                   deviceProductionData.FluidPVT.CrudeOilDensity = parseFloat(productionJspreadsheetData[0][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[1][2]))) {
	                   deviceProductionData.FluidPVT.WaterDensity = parseFloat(productionJspreadsheetData[1][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[2][2]))) {
	                   deviceProductionData.FluidPVT.NaturalGasRelativeDensity = parseFloat(productionJspreadsheetData[2][2]);
	               }
	               if (applicationScenarios == 1 && isNumber(parseFloat(productionJspreadsheetData[3][2]))) {
	                   deviceProductionData.FluidPVT.SaturationPressure = parseFloat(productionJspreadsheetData[3][2]);
	               }
	
	               deviceProductionData.Reservoir = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[4][2]))) {
	                   deviceProductionData.Reservoir.Depth = parseFloat(productionJspreadsheetData[4][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[5][2]))) {
	                   deviceProductionData.Reservoir.Temperature = parseFloat(productionJspreadsheetData[5][2]);
	               }
	
	               deviceProductionData.Production = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[6][2]))) {
	                   deviceProductionData.Production.TubingPressure = parseFloat(productionJspreadsheetData[6][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[7][2]))) {
	                   deviceProductionData.Production.CasingPressure = parseFloat(productionJspreadsheetData[7][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[8][2]))) {
	                   deviceProductionData.Production.WellHeadTemperature = parseFloat(productionJspreadsheetData[8][2]);
	               }
	               if (applicationScenarios == 0) {
	                   deviceProductionData.Production.WaterCut = 100;
	               } else if (applicationScenarios == 1 && isNumber(parseFloat(productionJspreadsheetData[9][2]))) {
	                   deviceProductionData.Production.WaterCut = parseFloat(productionJspreadsheetData[9][2]);
	               } else if (applicationScenarios == 2 && isNumber(parseFloat(productionJspreadsheetData[9][2]))) {
	                   deviceProductionData.Production.WaterCut = parseFloat(productionJspreadsheetData[9][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[10][2]))) {
	                   deviceProductionData.Production.ProductionGasOilRatio = parseFloat(productionJspreadsheetData[10][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[11][2]))) {
	                   deviceProductionData.Production.ProducingfluidLevel = parseFloat(productionJspreadsheetData[11][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[12][2]))) {
	                   deviceProductionData.Production.PumpSettingDepth = parseFloat(productionJspreadsheetData[12][2]);
	               }
	
	               deviceProductionData.Pump = {};
	               deviceProductionData.Pump.PumpType = 'T';
	               var BarrelType = productionJspreadsheetData[13][2];
	               if (productionJspreadsheetData[13][2] == _loginUserLanguageResource.barrelType_L) {
	                   BarrelType = 'L';
	               } else if (productionJspreadsheetData[13][2] == _loginUserLanguageResource.barrelType_H) {
	                   BarrelType = 'H';
	               }
	               if (isNotVal(BarrelType)) {
	                   deviceProductionData.Pump.BarrelType = BarrelType;
	               }
	               if (isNumber(parseInt(productionJspreadsheetData[14][2]))) {
	                   deviceProductionData.Pump.PumpGrade = parseInt(productionJspreadsheetData[14][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[15][2]))) {
	                   deviceProductionData.Pump.PumpBoreDiameter = parseFloat(productionJspreadsheetData[15][2]) * 0.001;
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[16][2]))) {
	                   deviceProductionData.Pump.PumpBoreDiameter2 = parseFloat(productionJspreadsheetData[16][2]) * 0.001;
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[17][2]))) {
	                   deviceProductionData.Pump.PlungerLength = parseFloat(productionJspreadsheetData[17][2]);
	               }
	
	               deviceProductionData.TubingString = {};
	               deviceProductionData.TubingString.EveryTubing = [];
	               var EveryTubing = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[18][2]))) {
	                   EveryTubing.InsideDiameter = parseFloat(productionJspreadsheetData[18][2]) * 0.001;
	               }
	               deviceProductionData.TubingString.EveryTubing.push(EveryTubing);
	
	               deviceProductionData.CasingString = {};
	               deviceProductionData.CasingString.EveryCasing = [];
	               var EveryCasing = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[19][2]))) {
	                   EveryCasing.InsideDiameter = parseFloat(productionJspreadsheetData[19][2]) * 0.001;
	               }
	               deviceProductionData.CasingString.EveryCasing.push(EveryCasing);
	
	               deviceProductionData.RodString = {};
	               deviceProductionData.RodString.EveryRod = [];
	
	               // 4组抽油杆解析
	               var rodStartIndexes = [20, 25, 30, 35];
	               for (var r = 0; r < 4; r++) {
	                   var idx = rodStartIndexes[r];
	                   if (isNotVal(productionJspreadsheetData[idx][2]) &&
	                       isNotVal(productionJspreadsheetData[idx+1][2]) &&
	                       isNumber(parseFloat(productionJspreadsheetData[idx+2][2])) &&
	                       (productionJspreadsheetData[idx+3][2] == '' || isNumber(parseFloat(productionJspreadsheetData[idx+3][2]))) &&
	                       isNumber(parseFloat(productionJspreadsheetData[idx+4][2]))) {
	                       
	                       var Rod = {};
	                       var typeVal = productionJspreadsheetData[idx][2];
	                       if (typeVal == _loginUserLanguageResource.rodStringTypeValue1) Rod.Type = 1;
	                       else if (typeVal == _loginUserLanguageResource.rodStringTypeValue2) Rod.Type = 2;
	                       else if (typeVal == _loginUserLanguageResource.rodStringTypeValue3) Rod.Type = 3;
	
	                       Rod.Grade = productionJspreadsheetData[idx+1][2];
	                       Rod.OutsideDiameter = parseFloat(productionJspreadsheetData[idx+2][2]) * 0.001;
	                       if (isNumber(parseFloat(productionJspreadsheetData[idx+3][2]))) {
	                           Rod.InsideDiameter = parseFloat(productionJspreadsheetData[idx+3][2]) * 0.001;
	                       }
	                       Rod.Length = parseFloat(productionJspreadsheetData[idx+4][2]);
	                       deviceProductionData.RodString.EveryRod.push(Rod);
	                   }
	               }
	
	               deviceProductionData.ManualIntervention = {};
	               manualInterventionResultName = isNotVal(productionJspreadsheetData[40][2]) ? productionJspreadsheetData[40][2] : '';
	               if (isNumber(parseFloat(productionJspreadsheetData[41][2]))) {
	                   deviceProductionData.ManualIntervention.NetGrossRatio = parseFloat(productionJspreadsheetData[41][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[42][2]))) {
	                   deviceProductionData.ManualIntervention.NetGrossValue = parseFloat(productionJspreadsheetData[42][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[43][2]))) {
	                   deviceProductionData.ManualIntervention.LevelCorrectValue = parseFloat(productionJspreadsheetData[43][2]);
	               }
	
	               deviceProductionData.FESDiagram = {};
	               deviceProductionData.FESDiagram.Src = 0;
	               FESDiagramSrcName = isNotVal(productionJspreadsheetData[44][2]) ? productionJspreadsheetData[44][2] : '';
	
	           } else if (deviceCalculateDataType == 2) {
	               // ★ 指定为转速计产 (PCP)
	               deviceProductionData.FluidPVT = {};
	               if (applicationScenarios == 1 && isNumber(parseFloat(productionJspreadsheetData[0][2]))) {
	                   deviceProductionData.FluidPVT.CrudeOilDensity = parseFloat(productionJspreadsheetData[0][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[1][2]))) {
	                   deviceProductionData.FluidPVT.WaterDensity = parseFloat(productionJspreadsheetData[1][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[2][2]))) {
	                   deviceProductionData.FluidPVT.NaturalGasRelativeDensity = parseFloat(productionJspreadsheetData[2][2]);
	               }
	               if (applicationScenarios == 1 && isNumber(parseFloat(productionJspreadsheetData[3][2]))) {
	                   deviceProductionData.FluidPVT.SaturationPressure = parseFloat(productionJspreadsheetData[3][2]);
	               }
	
	               deviceProductionData.Reservoir = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[4][2]))) {
	                   deviceProductionData.Reservoir.Depth = parseFloat(productionJspreadsheetData[4][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[5][2]))) {
	                   deviceProductionData.Reservoir.Temperature = parseFloat(productionJspreadsheetData[5][2]);
	               }
	
	               deviceProductionData.Production = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[6][2]))) {
	                   deviceProductionData.Production.TubingPressure = parseFloat(productionJspreadsheetData[6][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[7][2]))) {
	                   deviceProductionData.Production.CasingPressure = parseFloat(productionJspreadsheetData[7][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[8][2]))) {
	                   deviceProductionData.Production.WellHeadTemperature = parseFloat(productionJspreadsheetData[8][2]);
	               }
	               if (applicationScenarios == 0) {
	                   deviceProductionData.Production.WaterCut = 100;
	               } else if (applicationScenarios == 1 && isNumber(parseFloat(productionJspreadsheetData[9][2]))) {
	                   deviceProductionData.Production.WaterCut = parseFloat(productionJspreadsheetData[9][2]);
	               } else if (applicationScenarios == 2 && isNumber(parseFloat(productionJspreadsheetData[9][2]))) {
	                   deviceProductionData.Production.WaterCut = 100;
	               }
	               if (applicationScenarios == 1 && isNumber(parseFloat(productionJspreadsheetData[10][2]))) {
	                   deviceProductionData.Production.ProductionGasOilRatio = parseFloat(productionJspreadsheetData[10][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[11][2]))) {
	                   deviceProductionData.Production.ProducingfluidLevel = parseFloat(productionJspreadsheetData[11][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[12][2]))) {
	                   deviceProductionData.Production.PumpSettingDepth = parseFloat(productionJspreadsheetData[12][2]);
	               }
	
	               deviceProductionData.Pump = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[13][2]))) {
	                   deviceProductionData.Pump.BarrelLength = parseFloat(productionJspreadsheetData[13][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[14][2]))) {
	                   deviceProductionData.Pump.BarrelSeries = parseFloat(productionJspreadsheetData[14][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[15][2]))) {
	                   deviceProductionData.Pump.RotorDiameter = parseFloat(productionJspreadsheetData[15][2]) * 0.001;
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[16][2]))) {
	                   deviceProductionData.Pump.QPR = parseFloat(productionJspreadsheetData[16][2]);
	               }
	
	               deviceProductionData.TubingString = {};
	               deviceProductionData.TubingString.EveryTubing = [];
	               var EveryTubing2 = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[17][2]))) {
	                   EveryTubing2.InsideDiameter = parseFloat(productionJspreadsheetData[17][2]) * 0.001;
	               }
	               deviceProductionData.TubingString.EveryTubing.push(EveryTubing2);
	
	               deviceProductionData.CasingString = {};
	               deviceProductionData.CasingString.EveryCasing = [];
	               var EveryCasing2 = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[18][2]))) {
	                   EveryCasing2.InsideDiameter = parseFloat(productionJspreadsheetData[18][2]) * 0.001;
	               }
	               deviceProductionData.CasingString.EveryCasing.push(EveryCasing2);
	
	               deviceProductionData.RodString = {};
	               deviceProductionData.RodString.EveryRod = [];
	
	               var rodStartIndexes2 = [19, 24, 29, 34];
	               for (var r = 0; r < 4; r++) {
	                   var idx = rodStartIndexes2[r];
	                   if (isNotVal(productionJspreadsheetData[idx][2]) &&
	                       isNotVal(productionJspreadsheetData[idx+1][2]) &&
	                       isNumber(parseFloat(productionJspreadsheetData[idx+2][2])) &&
	                       (productionJspreadsheetData[idx+3][2] == '' || isNumber(parseFloat(productionJspreadsheetData[idx+3][2]))) &&
	                       isNumber(parseFloat(productionJspreadsheetData[idx+4][2]))) {
	                       
	                       var Rod2 = {};
	                       var typeVal2 = productionJspreadsheetData[idx][2];
	                       if (typeVal2 == _loginUserLanguageResource.rodStringTypeValue1) Rod2.Type = 1;
	                       else if (typeVal2 == _loginUserLanguageResource.rodStringTypeValue2) Rod2.Type = 2;
	                       else if (typeVal2 == _loginUserLanguageResource.rodStringTypeValue3) Rod2.Type = 3;
	
	                       Rod2.Grade = productionJspreadsheetData[idx+1][2];
	                       Rod2.OutsideDiameter = parseFloat(productionJspreadsheetData[idx+2][2]) * 0.001;
	                       if (isNumber(parseFloat(productionJspreadsheetData[idx+3][2]))) {
	                           Rod2.InsideDiameter = parseFloat(productionJspreadsheetData[idx+3][2]) * 0.001;
	                       }
	                       Rod2.Length = parseFloat(productionJspreadsheetData[idx+4][2]);
	                       deviceProductionData.RodString.EveryRod.push(Rod2);
	                   }
	               }
	
	               deviceProductionData.ManualIntervention = {};
	               if (isNumber(parseFloat(productionJspreadsheetData[39][2]))) {
	                   deviceProductionData.ManualIntervention.NetGrossRatio = parseFloat(productionJspreadsheetData[39][2]);
	               }
	               if (isNumber(parseFloat(productionJspreadsheetData[40][2]))) {
	                   deviceProductionData.ManualIntervention.NetGrossValue = parseFloat(productionJspreadsheetData[40][2]);
	               }
	           }
	       }
	       
	       if (deviceCalculateDataType == 1) {
	           productionInfoList.push(JSON.stringify(deviceProductionData));
	           productionInfoList.push(manualInterventionResultName);
	           productionInfoList.push(applicationScenarios);
	           productionInfoList.push(FESDiagramSrcName);
	       } else {
	           productionInfoList.push(JSON.stringify(deviceProductionData));
	           productionInfoList.push(applicationScenarios);
	       }
	   } else {
	       productionInfoList.push(applicationScenarios);
	   }
	   deviceAdditionalInformationData.data = JSON.stringify(productionInfoList);
	} 
	else if (additionalInformationType === 32) { // 生产数据配置 (抽油机数据)
	   var manufacturer = '', model = '', stroke = '', balanceInfo = {};
	   if (pumpingInfoJspreadsheetHelper != null && pumpingInfoJspreadsheetHelper.sheet != undefined) {
	       manufacturer = pumpingInfoJspreadsheetHelper.getValue(1, 'itemValue2');
	       model = pumpingInfoJspreadsheetHelper.getValue(2, 'itemValue2');
	       stroke = pumpingInfoJspreadsheetHelper.getValue(3, 'itemValue2');
	       
	       var pumpingData = pumpingInfoJspreadsheetHelper.getData();
	       balanceInfo.EveryBalance = [];
	       for (var i = 6; i < pumpingData.length; i++) {
	           if (isNotVal(pumpingData[i][1]) || isNotVal(pumpingData[i][2])) {
	               var EveryBalance = {};
	               if (isNotVal(pumpingData[i][1])) EveryBalance.Position = pumpingData[i][1];
	               if (isNotVal(pumpingData[i][2])) EveryBalance.Weight = pumpingData[i][2];
	               balanceInfo.EveryBalance.push(EveryBalance);
	           }
	       }
	   }
	   var productionInfoList32 = [manufacturer, model, stroke, JSON.stringify(balanceInfo)];
	   deviceAdditionalInformationData.data = JSON.stringify(productionInfoList32);
	} 
	else if (additionalInformationType === 4) { // 功图构建
	   var FSDiagramConstructionData = {};
	   if (fsDiagramConstructionJspreadsheetHelper != null && fsDiagramConstructionJspreadsheetHelper.sheet != undefined) {
	       var rowCount = fsDiagramConstructionJspreadsheetHelper.getData().length;
	       for (var i = 0; i < rowCount; i++) {
	           var itemCode = fsDiagramConstructionJspreadsheetHelper.getValue(i, 'itemCode');
	           var itemValue = fsDiagramConstructionJspreadsheetHelper.getValue(i, 'itemValue');
	           if(itemCode != null){
	               var upperCode = itemCode.toUpperCase();
	               if(upperCode == "BOARDDATASOURCE"){
	                   if(itemValue==_loginUserLanguageResource.boardDataSource1) FSDiagramConstructionData.boardDataSource=1;
	                   else if(itemValue==_loginUserLanguageResource.boardDataSource2) FSDiagramConstructionData.boardDataSource=2;
	                   else if(itemValue==_loginUserLanguageResource.boardDataSource3) FSDiagramConstructionData.boardDataSource=3;
	               } else if(upperCode == "CRANKDINITANGLE" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.CrankDIInitAngle=parseFloat(itemValue);
	               } else if(upperCode == "INTERPOLATIONCNT" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.InterpolationCNT=parseFloat(itemValue);
	               } else if(upperCode == "SURFACESYSTEMEFFICIENCY" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.SurfaceSystemEfficiency=parseFloat(itemValue);
	               } else if(upperCode == "WATTTIMES" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.WattTimes=parseFloat(itemValue);
	               } else if(upperCode == "ITIMES" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.ITimes=parseFloat(itemValue);
	               } else if(upperCode == "FSDIAGRAMTIMES" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.FSDiagramTimes=parseFloat(itemValue);
	               } else if(upperCode == "FSDIAGRAMLEFTTIMES" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.FSDiagramLeftTimes=parseFloat(itemValue);
	               } else if(upperCode == "FSDIAGRAMRIGHTTIMES" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.FSDiagramRightTimes=parseFloat(itemValue);
	               } else if(upperCode == "LEFTPERCENT" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.LeftPercent=parseFloat(itemValue);
	               } else if(upperCode == "RIGHTPERCENT" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.RightPercent=parseFloat(itemValue);
	               } else if(upperCode == "POSITIVEXWATT" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.PositiveXWatt=parseFloat(itemValue);
	               } else if(upperCode == "NEGATIVEXWATT" && isNumber(parseFloat(itemValue))){
	                   FSDiagramConstructionData.NegativeXWatt=parseFloat(itemValue);
	               } else if(upperCode == "PRTFSRC"){
	                   if(itemValue==_loginUserLanguageResource.PRTFSrc1) FSDiagramConstructionData.PRTFSrc=1;
	                   else if(itemValue==_loginUserLanguageResource.PRTFSrc2) FSDiagramConstructionData.PRTFSrc=2;
	               }
	           }
	       }
	   }
	   deviceAdditionalInformationData.data = JSON.stringify(FSDiagramConstructionData);
	} 
	else if (additionalInformationType === 5) { // 智能变频
	   var frequencyConversionData = {};
	   if (deviceIntelligentFrequencyConversionJspreadsheetHelper != null && deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet != undefined) {
	       var freqData = deviceIntelligentFrequencyConversionJspreadsheetHelper.getData();
	       
	       frequencyConversionData.FullnessCoefficientModel = {};
	       frequencyConversionData.FullnessCoefficientModel.Enable = freqData[0][4] ? 1 : 0;
	       frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling = {};
	       if(isNumber(parseFloat(freqData[1][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FullnessCoefficientLimit=parseFloat(freqData[1][4]);
	       if(isNumber(parseFloat(freqData[2][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FrequencyUpperLimit=parseFloat(freqData[2][4]);
	       if(isNumber(parseFloat(freqData[3][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StepSize=parseFloat(freqData[3][4]);
	       if(isNumber(parseFloat(freqData[4][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StabilityDuration=parseFloat(freqData[4][4]);
	       
	       frequencyConversionData.FullnessCoefficientModel.FrequencyReduction = {};
	       if(isNumber(parseFloat(freqData[5][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FullnessCoefficientLimit=parseFloat(freqData[5][4]);
	       if(isNumber(parseFloat(freqData[6][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FrequencyLowerLimit=parseFloat(freqData[6][4]);
	       if(isNumber(parseFloat(freqData[7][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StepSize=parseFloat(freqData[7][4]);
	       if(isNumber(parseFloat(freqData[8][4]))) frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StabilityDuration=parseFloat(freqData[8][4]);
	       
	       frequencyConversionData.RodStressModel = {};
	       frequencyConversionData.RodStressModel.Enable = freqData[9][4] ? 1 : 0;
	       if(isNumber(parseFloat(freqData[10][4]))) frequencyConversionData.RodStressModel.MaxRodStressRatio=parseFloat(freqData[10][4]);
	       if(isNumber(parseFloat(freqData[11][4]))) frequencyConversionData.RodStressModel.RodStressRangeRatio=parseFloat(freqData[11][4]);
	       if(isNumber(parseFloat(freqData[12][4]))) frequencyConversionData.RodStressModel.FrequencyLowerLimit=parseFloat(freqData[12][4]);
	       if(isNumber(parseFloat(freqData[13][4]))) frequencyConversionData.RodStressModel.StepSize=parseFloat(freqData[13][4]);
	       
	       frequencyConversionData.FSDiagramWorkTypeEnable = {};
	       var codes = [1201,1202,1203,1204,1205,1206,1207,1208,1209,1210,1212,1213,1214,1215,1216,1217,1218,1219,1220,1221,1222,1223,1224,1225,1226,1227,1230,1232];
	       for(var k=0; k<codes.length; k++){
	           var rowIndex = 14 + k;
	           if(rowIndex < freqData.length){
	               frequencyConversionData.FSDiagramWorkTypeEnable['FSDiagramWorkType'+codes[k]] = freqData[rowIndex][4] ? 1 : 0;
	           }
	       }
	   }
	   deviceAdditionalInformationData.data = JSON.stringify(frequencyConversionData);
	} 
	else if (additionalInformationType === 8) { // 联锁保护
	   var interlockProtectionData = {};
	   if (deviceInterlockProtectionJspreadsheetHelper != null && deviceInterlockProtectionJspreadsheetHelper.sheet != undefined) {
	       var interlockData = deviceInterlockProtectionJspreadsheetHelper.getData();
	       interlockProtectionData.Enable = interlockData[0][3] ? 1 : 0;
	       
	       interlockProtectionData.FSDiagramWorkTypeEnable = {};
	       var codes = [1201,1202,1203,1204,1205,1206,1207,1208,1209,1210,1212,1213,1214,1215,1216,1217,1218,1219,1220,1221,1222,1223,1224,1225,1226,1227,1230,1232];
	       for(var k=0; k<codes.length; k++){
	           var rowIndex = 1 + k;
	           if(rowIndex < interlockData.length){
	               interlockProtectionData.FSDiagramWorkTypeEnable['FSDiagramWorkType'+codes[k]] = interlockData[rowIndex][3] ? 1 : 0;
	           }
	       }
	   }
	   deviceAdditionalInformationData.data = JSON.stringify(interlockProtectionData);
	}else if (additionalInformationType === 9) { // ★ 功图滤波
	    var DiagramFilteringData = {};
	    if (deviceDiagramFilteringJspreadsheetHelper != null && deviceDiagramFilteringJspreadsheetHelper.sheet != undefined) {
	        var rowCount = deviceDiagramFilteringJspreadsheetHelper.getData().length;
	        for (var i = 0; i < rowCount; i++) {
	            var itemCode = deviceDiagramFilteringJspreadsheetHelper.getValue(i, 'itemCode');
	            var itemValue = deviceDiagramFilteringJspreadsheetHelper.getValue(i, 'itemValue');
	            if (itemCode == null) continue;
	            var upperCode = itemCode.toUpperCase();
	
	            if (upperCode == "FTIMES") {
	                if (isNumber(parseInt(itemValue))) {
	                    DiagramFilteringData.FTimes = parseInt(itemValue);
	                }
	            } else if (upperCode == "ITIMES") {
	                if (isNumber(parseInt(itemValue))) {
	                    DiagramFilteringData.ITimes = parseInt(itemValue);
	                }
	            } else if (upperCode == "WATTTIMES") {
	                if (isNumber(parseInt(itemValue))) {
	                    DiagramFilteringData.WattTimes = parseInt(itemValue);
	                }
	            }
	        }
	    }
	    deviceAdditionalInformationData.data = JSON.stringify(DiagramFilteringData);
	}else if (additionalInformationType === 10) {   // ★ 新增：场景模型
	    var selectedModelId = 0;
	    if (deviceSceneModelInfoJspreadsheetHelper != null
	        && deviceSceneModelInfoJspreadsheetHelper.sheet != undefined) {
	        var rowCount = deviceSceneModelInfoJspreadsheetHelper.getData().length;
	        for (var i = 0; i < rowCount; i++) {
	            var checked = deviceSceneModelInfoJspreadsheetHelper.getValue(i, 'checked');
	            if (checked) {
	                selectedModelId = deviceSceneModelInfoJspreadsheetHelper.getValue(i, 'modelId');
	                break;
	            }
	        }
	    }
	    deviceAdditionalInformationData.data = selectedModelId;
	}else if (additionalInformationType === 11) {   // ★ 新增：CBM 参数（按 ExtJS 补齐）
	    var CBMParameters = {};
	    if (deviceCBMParametersInfoJspreadsheetHelper != null
	        && deviceCBMParametersInfoJspreadsheetHelper.sheet != undefined) {
	        var tableData = deviceCBMParametersInfoJspreadsheetHelper.getData();
	        CBMParameters.Block = tableData[0] ? tableData[0][2] : '';
	        CBMParameters.WellCategory = tableData[1] ? tableData[1][2] : '';
	        CBMParameters.WellType = tableData[2] ? tableData[2][2] : '';
	        CBMParameters.ProductionInterval = tableData[3] ? tableData[3][2] : '';
	        CBMParameters.CompletedInterval = tableData[4] ? tableData[4][2] : '';
	        CBMParameters.DewateringMethod = tableData[5] ? tableData[5][2] : '';
	        if (isNumber(parseFloat(tableData[6] ? tableData[6][2] : ''))) {
	            CBMParameters.Screen = parseFloat(tableData[6][2]);
	        }
	        if (isNumber(parseFloat(tableData[7] ? tableData[7][2] : ''))) {
	            CBMParameters.PumpBoreDiameter = parseFloat(tableData[7][2]);
	        }
	        if (isNumber(parseFloat(tableData[8] ? tableData[8][2] : ''))) {
	            CBMParameters.PumpSettingDepth = parseFloat(tableData[8][2]);
	        }
	        if (isNumber(parseFloat(tableData[9] ? tableData[9][2] : ''))) {
	            CBMParameters.PressureGaugeDepth = parseFloat(tableData[9][2]);
	        }
	        if (isNumber(parseFloat(tableData[10] ? tableData[10][2] : ''))) {
	            CBMParameters.CoalSeamRoofDepth = parseFloat(tableData[10][2]);
	        }
	        if (isNumber(parseFloat(tableData[11] ? tableData[11][2] : ''))) {
	            CBMParameters.CoalSeamFloorDepth = parseFloat(tableData[11][2]);
	        }
	    }
	    deviceAdditionalInformationData.data = JSON.stringify(CBMParameters);
	}
	
	return deviceAdditionalInformationData;
}

//================================================================
//场景模型
//================================================================
function CreateAndLoadDeviceSceneModelInfoTable(deviceId, deviceName, calculateType, isNew) {
  if (deviceSceneModelInfoJspreadsheetHelper != null) {
      if (deviceSceneModelInfoJspreadsheetHelper.sheet != undefined) {
          deviceSceneModelInfoJspreadsheetHelper.destroy();
      }
      deviceSceneModelInfoJspreadsheetHelper = null;
  }

  var leftOrgId = window.parent && window.parent.mini
      ? window.parent.mini.get('leftOrg_Id').getValue() : '';

  var maskEl = 'sceneModelPanel';
  mini.mask({
      el: maskEl,
      cls: 'mini-mask-loading',
      html: _loginUserLanguageResource.loadingData
  });

  $.ajax({
      method: 'POST',
      url: context + '/wellInformationManagerController/getSceneModelList',
      data: {
          deviceId: deviceId,
          orgId: leftOrgId
      },
      dataType: 'json',
      success: function (result) {
          mini.unmask(maskEl);
          var R = _loginUserLanguageResource;
          var rows = (result && result.totalRoot) ? result.totalRoot : [];

          if (deviceSceneModelInfoJspreadsheetHelper == null
              || deviceSceneModelInfoJspreadsheetHelper.sheet == undefined) {

              deviceSceneModelInfoJspreadsheetHelper =
                  DeviceSceneModelInfoJspreadsheetHelper.createNew("DeviceSceneModelTableDiv_id");

              // 列头（与 ExtJS 完全一致：['', idx, sceneModel, 'ID']）
              deviceSceneModelInfoJspreadsheetHelper.createTable(rows);
          } else {
              deviceSceneModelInfoJspreadsheetHelper.loadData(rows);
          }
      },
      error: function () {
          mini.unmask(maskEl);
          mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
      }
  });
}

var DeviceSceneModelInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 将对象转为二维数组，0: radio, 1: 序号, 2: 名称, 3: 隐藏的modelId
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, 
	                    row.id || '',        
	                    row.name || '',      
	                    row.modelId || ''    
	                ];
	            });
	        };

	        // 供外部保存使用
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 自适应铺满：固定第一、二列，剩余按比例
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedColIndexes = [0, 1]; 
	                var visibleColsToScale = [];
	                var totalScaleBaseWidth = 0;
	                var fixedWidthsTotal = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    
	                    var baseW = cols[i].width || 100;
	                    
	                    if (fixedColIndexes.indexOf(i) > -1) {
	                        fixedWidthsTotal += baseW;
	                        instance.setWidth(i, baseW); 
	                    } else {
	                        visibleColsToScale.push({ index: i, baseWidth: baseW });
	                        totalScaleBaseWidth += baseW;
	                    }
	                }
	                
	                var availableWidth = containerWidth - 5 - fixedWidthsTotal;
	                if (availableWidth <= 0 || totalScaleBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleColsToScale.length; j++) {
	                    var item = visibleColsToScale[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalScaleBaseWidth));
	                    
	                    if (j === visibleColsToScale.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) { // 只处理可见列
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        var isEditable = (editFlag === 1 && c === 0);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        // 使用原生 radio 类型
	                        { type: 'radio', title: ' ', width: 40, readOnly: !isEdit },
	                        { type: 'text', title: _loginUserLanguageResource.idx, width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.sceneModel, width: 200, readOnly: true },
	                        { type: 'hidden', title: 'idHidden', width: 0, readOnly: true } // 隐藏的 modelId
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspScene').on('mouseover.jspScene', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    td.title = String(showValue).replace(/<br\s*\/?>/g, '\n');
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'checked': 0, 'id': 1, 'name': 2, 'modelId': 3 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	}

//================================================================
//CBM 参数（按 ExtJS 补齐）
//================================================================
function CreateAndLoadCBMParametersTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (deviceCBMParametersInfoJspreadsheetHelper != null) {
        if (deviceCBMParametersInfoJspreadsheetHelper.sheet != undefined) {
            deviceCBMParametersInfoJspreadsheetHelper.destroy();
        }
        deviceCBMParametersInfoJspreadsheetHelper = null;
    }

    var maskEl = 'DeviceCBMParametersInfoTableDiv_id';
    mini.mask({
        el: maskEl,
        cls: 'mini-mask-loading',
        html: _loginUserLanguageResource.loadingData
    });

    $.ajax({
        method: 'POST',
        url: context + '/wellInformationManagerController/getDeviceCBMParametersInfo',
        data: { deviceId: deviceId },
        dataType: 'json',
        success: function (result) {
            mini.unmask(maskEl);

            var data = (result && result.totalRoot) ? result.totalRoot : [];
            // 后台 0 行时补 40 行空数据（与 ExtJS 一致）
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 40; i++) data.push({});
            }

            if (deviceCBMParametersInfoJspreadsheetHelper == null
                || deviceCBMParametersInfoJspreadsheetHelper.sheet == undefined) {
                deviceCBMParametersInfoJspreadsheetHelper =
                    DeviceCBMParametersInfoJspreadsheetHelper.createNew("DeviceCBMParametersInfoTableDiv_id");
                deviceCBMParametersInfoJspreadsheetHelper.createTable(data);
            } else {
                deviceCBMParametersInfoJspreadsheetHelper.loadData(data);
            }
        },
        error: function () {
            mini.unmask(maskEl);
            mini.alert(_loginUserLanguageResource.ajaxError, _loginUserLanguageResource.error);
        }
    });
}

var DeviceCBMParametersInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 按照 Jspreadsheet 的字段映射转换为二维数组
	        // 0: id, 1: itemName, 2: itemValue, 3: itemCode
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',
	                    row.itemName || '',
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '',
	                    row.itemCode || ''
	                ];
	            });
	        };

	        // 提供给外部保存使用
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 铺满：按 1:1 或实际比例分配剩余的可见列（第 1 列和第 2 列）
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 5; 
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(_dmModuleRight.editFlag);
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 1; c <= 2; c++) { // 只处理两列可见
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 判断是否可编辑，只有编辑模式下第二列可编辑
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(_dmModuleRight.editFlag);
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.variable, width: 200, readOnly: true },
	                        { type: 'text', title: _loginUserLanguageResource.value, width: 200, readOnly: !isEdit }, // 只有编辑模式下可编辑
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspCBM').on('mouseover.jspCBM', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    td.title = String(showValue).replace(/<br\s*\/?>/g, '\n');
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	                // ---------- 通用字段访问 / 列切换 / 重新加载（MiniUI 联动、上下行、保存使用） ----------
        helper._propIndex = { 'id': 0, 'itemName': 1, 'itemValue': 2, 'itemCode': 3 };
        helper._colIndex = function (prop) {
            var key = String(prop).toLowerCase();
            for (var k in helper._propIndex) {
                if (Object.prototype.hasOwnProperty.call(helper._propIndex, k) && k.toLowerCase() === key) {
                    return helper._propIndex[k];
                }
            }
            var cols = (helper.columnsConfig || (helper.sheet && helper.sheet.options ? helper.sheet.options.columns : null) || []);
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].data && String(cols[i].data).toLowerCase() === key) return i;
            }
            return -1;
        };
        helper.getValue = function (row, prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return '';
            var v = helper.sheet.getValueFromCoords(idx, parseInt(row, 10));
            if (v === undefined || v === null || v === '\u00A0') return '';
            return v;
        };
        helper.setValue = function (row, prop, value) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
        };
        helper.getColumnData = function (prop) {
            var idx = helper._colIndex(prop);
            if (idx < 0) return [];
            return helper.getData().map(function (r) { return r[idx]; });
        };
        helper.setColumnValues = function (prop, values) {
            var idx = helper._colIndex(prop);
            if (idx < 0 || !helper.sheet) return;
            var rows = helper.getData().length;
            var arr = Object.prototype.toString.call(values) === '[object Array]' ? values : null;
            for (var i = 0; i < rows; i++) {
                var v = arr ? (i < arr.length ? arr[i] : '') : values;
                helper.sheet.setValueFromCoords(idx, i, v, true);
            }
        };
        helper.switchColumns = function (showList, hideList) {
            if (!helper.sheet) return;
            var i, idx;
            for (i = 0; i < (showList || []).length; i++) {
                idx = showList[i];
                try { helper.sheet.showColumn(idx); helper.sheet.options.columns[idx].type = 'text'; } catch (e) {}
            }
            for (i = 0; i < (hideList || []).length; i++) {
                idx = hideList[i];
                try { helper.sheet.hideColumn(idx); helper.sheet.options.columns[idx].type = 'hidden'; } catch (e) {}
            }
        };
        helper.loadData = function (data) {
            try {
                if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
            } catch (e) {}
            helper.createTable(data);
        };
        helper.applyStyles = function () {
            if (helper.applyReadOnlyStyles) helper.applyReadOnlyStyles();
        };

        return helper;
	    }
	};
