// ================================================================
// 报表单元配置模块（MiniUI）
// ================================================================

// ---------- 状态变量 ----------
var _currentReportUnitNode = null;
var _currentReportStandardSubTab = 'singleWellReport'; // singleWellReport / areaReport
var _currentSingleWellReportTab = 'hourlyReport';      // hourlyReport / dailyReport
var _currentAreaReportTab = 'dailyReport';             // 区域报表内部子 Tab
var _currentAcqReportSubTab = 'acqSingleWellReport';  // acqSingleWellReport / acqAreaReport
var _currentAcqReportType   = 0;                        // 0:单井  1:区域

// 新增报表单元后高亮标记（由添加窗口设置）
var _newReportUnitObjectName = null;

// ---------- Jspreadsheet Helper 变量 ----------
var reportUnitPropertiesJspreadsheetHelper = null;
var singleWellRangeReportTemplateJspreadsheetHelper = null;
var singleWellRangeReportTemplateContentJspreadsheetHelper = null;
var productionReportTemplateJspreadsheetHelper = null;
var productionReportTemplateContentJspreadsheetHelper = null;
var singleWellDailyReportTemplateJspreadsheetHelper = null;
var singleWellDailyReportTemplateContentJspreadsheetHelper = null;
var hydrologicalWellDailyReportTemplateJspreadsheetHelper = null;
var hydrologicalWellDailyReportContentJspreadsheetHelper = null;
var singleWellRangeClasses2ReportTemplateJspreadsheetHelper         = null;
var singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper  = null;
var productionReportTemplateClasses2JspreadsheetHelper              = null;
var productionReportTemplateClasses2ContentJspreadsheetHelper       = null;

function clearAllReportUnitData() {
    safeDestroyJspreadsheetHelpers([
        'reportUnitPropertiesJspreadsheetHelper',
        'singleWellRangeReportTemplateJspreadsheetHelper',
        'singleWellRangeReportTemplateContentJspreadsheetHelper',
        'productionReportTemplateJspreadsheetHelper',
        'productionReportTemplateContentJspreadsheetHelper',
        'singleWellDailyReportTemplateJspreadsheetHelper',
        'singleWellDailyReportTemplateContentJspreadsheetHelper',
        'hydrologicalWellDailyReportTemplateJspreadsheetHelper',
        'hydrologicalWellDailyReportContentJspreadsheetHelper',
        'singleWellRangeClasses2ReportTemplateJspreadsheetHelper',
        'singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper',
        'productionReportTemplateClasses2JspreadsheetHelper',
        'productionReportTemplateClasses2ContentJspreadsheetHelper'
    ]);

    clearContainers([
        'reportUnitPropertiesContainer',
        'hourlyReportTemplateContainer',
        'hourlyReportContentContainer',
        'dailyReportTemplateContainer',
        'dailyReportContentContainer',
        'areaReportTemplateContainer',
        'areaReportContentContainer',
        'hydroReportTemplateContainer',
        'hydroReportContentContainer',
        'ReportUnitClasses2SingleWellRangeReportTemplateTableInfoDiv_id',
        'ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoDiv_id',
        'ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoDiv_id',
        'ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoDiv_id'
    ]);

    // 三个模板列表 mini-datagrid 也要清空
    var gridIds = ['hourlyTemplateListGrid', 'dailyTemplateListGrid', 'areaTemplateListGrid'];
    for (var j = 0; j < gridIds.length; j++) {
        var g = mini.get(gridIds[j]);
        if (g) { g.setData([]); g._columnsSet = false; }
    }

    // ★ 隐藏详情 Tabs 的所有 Tab
    var tabs = mini.get('reportUnitRightTabs');
    if (tabs) {
        var propsTab = tabs.getTab('props');
        var stdTab   = tabs.getTab('configStandard');
        var hyTab    = tabs.getTab('configHydrological');
        var acqTab    = tabs.getTab('configAcq');
        
        if (propsTab) tabs.updateTab(propsTab, { visible: false });
        if (stdTab)   tabs.updateTab(stdTab,   { visible: false });
        if (hyTab)    tabs.updateTab(hyTab,    { visible: false });
        if (acqTab)    tabs.updateTab(acqTab,    { visible: false });
    }
    // ★ 重置选中状态
    _currentReportUnitNode = null;
    _newReportUnitObjectName = null;
}

// ================================================================
// 1. 报表单元列表树 - 加载前事件
// ================================================================
function onReportUnitListBeforeLoad(e) {
    var params = e.params || {};
    if (typeof selectedDeviceTypeId !== 'undefined' && selectedDeviceTypeId) {
        params.deviceTypeIds = selectedDeviceTypeId;
    }
    e.params = params;
}

// ================================================================
// 2. 报表单元列表树 - 加载完成事件
// ================================================================
function onReportUnitListLoad(e) {
    var tree = e.sender;
    var root = tree.getRootNode();
    if (!root) return;

    var targetNode = null;

    // ① 新增对象高亮
    if (_newReportUnitObjectName) {
        function findNewNode(node) {
            if (node.text === _newReportUnitObjectName && node.classes === 1) {
                targetNode = node;
                return true;
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    if (findNewNode(node.children[i])) return true;
                }
            }
            return false;
        }
        findNewNode(root);
        if (targetNode) _newReportUnitObjectName = null;
    }

    // ② 按上次选中的 id 恢复
    if (!targetNode && _currentReportUnitNode && _currentReportUnitNode.id) {
        var lastId = _currentReportUnitNode.id;

        function findById(node) {
            if (node.id === lastId && node.classes === 1) {
                targetNode = node;
                return true;
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    if (findById(node.children[i])) return true;
                }
            }
            return false;
        }
        findById(root);
    }

    // ③ 默认选第一个 classes === 1 的节点
    if (!targetNode) {
        function collect(node) {
            if (targetNode) return;
            if (node.children && node.children.length > 0) {
                for (var i = 0; i < node.children.length; i++) {
                    collect(node.children[i]);
                    if (targetNode) return;
                }
            } else {
                if (node.classes === 1) targetNode = node;
            }
        }
        collect(root);
    }

    if (!targetNode) {
        clearAllReportUnitData();
        return;
    }
    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

// ================================================================
// 3. 报表单元列表树 - 刷新
// ================================================================
function refreshReportUnitList() {
    var tree = mini.get('reportUnitList');
    if (!tree) return;
    if (!tree.getUrl()) {
        tree.setUrl(context + '/acquisitionUnitManagerController/repoerUnitTreeData');
    }
    tree.load();
}

// ================================================================
// 4. 报表单元列表树 - 节点选中事件
// ================================================================
function onReportUnitListSelect(e) {
    var node = e.node;
    if (!node) return;

    if (node.classes === 1) {
        _currentReportUnitNode = node;

        var tabs = mini.get('reportUnitRightTabs');
        var oldActiveName = '';
        if (tabs) {
            var oldActive = tabs.getActiveTab();
            oldActiveName = oldActive ? oldActive.name : '';
        }

        updateReportUnitConfigTabs(node.unitClasses);

        var newActiveName = '';
        if (tabs) {
            var newActive = tabs.getActiveTab();
            newActiveName = newActive ? newActive.name : '';
        }

        // 激活 Tab 未变 → 手动触发加载
        if (oldActiveName === newActiveName) {
            setTimeout(function () {
                loadReportUnitDataByCurrentTab();
            }, 10);
        }
    } else {
        _currentReportUnitNode = null;
        updateReportUnitConfigTabs(-1);
        clearAllReportUnitData();
    }
}

// ================================================================
// 5. 更新 Tab 可见性
// ================================================================
function updateReportUnitConfigTabs(unitClasses) {
    var tabs = mini.get('reportUnitRightTabs');
    if (!tabs) return;

    var standardTab = tabs.getTab('configStandard');
    var hydroTab = tabs.getTab('configHydrological');
    var acqTab = tabs.getTab('configAcq');
    var propsTab = tabs.getTab('props');
    if (!standardTab || !hydroTab || !propsTab || !acqTab) return;

    var uc = parseInt(unitClasses, 10);
    var showStandard = (uc === 0);
    var showHydro = (uc === 1);
    var showAcq = (uc === 2);

    tabs.updateTab(standardTab, { visible: showStandard });
    tabs.updateTab(hydroTab, { visible: showHydro });
    tabs.updateTab(acqTab, { visible: showAcq });

    var activeTab = tabs.getActiveTab();
    var activeName = activeTab ? activeTab.name : '';

    var keepActive = false;
    if (activeName === 'props') {
        keepActive = true;
    } else if (activeName === 'configStandard' && showStandard) {
        keepActive = true;
    } else if (activeName === 'configHydrological' && showHydro) {
        keepActive = true;
    } else if (activeName === 'configAcq' && showAcq) {
        keepActive = true;
    }

    if (!keepActive) {
        if (showStandard) {
            tabs.activeTab(standardTab);
        } else if (showHydro) {
            tabs.activeTab(hydroTab);
        } else if (showAcq) {
            tabs.activeTab(acqTab);
        }  else {
            tabs.activeTab(propsTab);
        }
    }
}

// ================================================================
// 6. 主 Tab 切换 → 触发加载
// ================================================================
function onReportUnitDetailTabChanged(e) {
    if (isInitializing) return;
    if (!_currentReportUnitNode) return;
    var tab = e.tab;
    if (!tab) return;

    if (tab.name === 'props') {
        loadReportUnitProperties(_currentReportUnitNode);
    } else if (tab.name === 'configStandard') {
        loadStandardConfigByCurrentSubTab(_currentReportUnitNode);
    } else if (tab.name === 'configHydrological') {
        loadHydrologicalConfig(_currentReportUnitNode);
    } else if (tab.name === 'configAcq') {
        loadAcqReportConfig(_currentReportUnitNode);
    }
}

// ================================================================
// 7. 标准报表子 Tab 切换
// ================================================================
function onReportStandardConfigSubTabChanged(e) {
    if (isInitializing) return;
    if (!_currentReportUnitNode) return;
    var tab = e.tab;
    if (!tab) return;
    _currentReportStandardSubTab = tab.name;
    loadStandardConfigByCurrentSubTab(_currentReportUnitNode);
}

function onSingleWellReportSubTabChanged(e) {
    if (isInitializing) return;
    if (!_currentReportUnitNode) return;
    var tab = e.tab;
    if (!tab) return;
    _currentSingleWellReportTab = tab.name;
    loadStandardConfigByCurrentSubTab(_currentReportUnitNode);
}

function onAreaReportSubTabChanged(e) {
    if (isInitializing) return;
    if (!_currentReportUnitNode) return;
    var tab = e.tab;
    if (!tab) return;
    _currentAreaReportTab = tab.name;
    loadStandardConfigByCurrentSubTab(_currentReportUnitNode);
}

//采集报表子标签切换事件
function onAcqReportConfigSubTabChanged(e) {
    if (isInitializing) return;
    if (!_currentReportUnitNode) return;
    var tab = e.tab;
    if (!tab) return;
    _currentAcqReportSubTab = tab.name;
    _currentAcqReportType   = (tab.name === 'acqSingleWellReport') ? 0 : 1;
    loadAcqReportConfig(_currentReportUnitNode);
}

// ================================================================
// 8. 根据"当前激活的所有 Tab"决定加载对应数据
// ================================================================
function loadReportUnitDataByCurrentTab() {
    var node = _currentReportUnitNode;
    if (!node || node.classes !== 1) return;

    var mainTabs = mini.get('reportUnitRightTabs');
    if (!mainTabs) return;
    var activeMain = mainTabs.getActiveTab();
    if (!activeMain) return;

    var mainName = activeMain.name;
    if (mainName === 'props') {
        loadReportUnitProperties(node);
    } else if (mainName === 'configStandard') {
        loadStandardConfigByCurrentSubTab(node);
    } else if (mainName === 'configHydrological') {
        loadHydrologicalConfig(node);
    } else if (mainName === 'configAcq') {
        loadAcqReportConfig(node);
    }
}

// ================================================================
// 9. 标准报表配置：根据内部子 Tab 决定加载
// ================================================================
function loadStandardConfigByCurrentSubTab(node) {
    var stdSub = mini.get('reportStandardConfigSubTabs');
    if (!stdSub) return;
    var activeStd = stdSub.getActiveTab();
    if (!activeStd) return;

    if (activeStd.name === 'singleWellReport') {
        var swSub = mini.get('singleWellReportSubTabs');
        if (!swSub) return;
        var activeSw = swSub.getActiveTab();
        if (!activeSw) return;
        if (activeSw.name === 'hourlyReport') {
            loadHourlyReportTemplates(node);
        } else if (activeSw.name === 'dailyReport') {
            loadDailyReportTemplates(node);
        }
    } else if (activeStd.name === 'areaReport') {
        var areaSub = mini.get('areaReportSubTabs');
        if (!areaSub) return;
        var activeArea = areaSub.getActiveTab();
        if (!activeArea) return;
        if (activeArea.name === 'dailyReport') {
            loadAreaReportTemplates(node);
        }
    }
}

// ================================================================
// 10. 加载各类模板列表（通用：mini-datagrid）
// ================================================================
function loadTemplateList(gridId, reportType, unitFieldName, node) {
    var grid = mini.get(gridId);
    if (!grid) return;

    // 缓存上下文，供 beforeload / onload / selectionchanged 使用
    grid._unitNode = node;
    grid._unitFieldName = unitFieldName;
    grid._reportType = reportType;

    // 首次调用时设置列
    if (!grid._columnsSet) {
        grid.setColumns([
            { type: 'checkcolumn', width: 40, headerAlign: 'center', align: 'center' },
            {
                field: 'templateName',
                header: getTemplateListTitleByReportType(reportType),
                width: 'auto',
                headerAlign: 'left',
                align: 'left'
            }
        ]);
        grid._columnsSet = true;
    }

    // 设置 URL（首次）
    if (!grid.getUrl()) {
        grid.setUrl(context + '/acquisitionUnitManagerController/getReportDataTemplateList');
    }

    // 触发加载
    grid.load();
}

/**
 * 按 reportType 返回模板列表标题
 */
function getTemplateListTitleByReportType(reportType) {
    switch (reportType) {
        case 2: return _loginUserLanguageResource.deviceHourlyReportTemplateList || 'Hourly Report Template';
        case 0: return _loginUserLanguageResource.deviceDailyReportTemplateList   || 'Daily Report Template';
        case 1: return _loginUserLanguageResource.areaDailyReportTemplateList     || 'Area Report Template';
        default: return _loginUserLanguageResource.reportTemplate || 'Report Template';
    }
}

// ================================================================
// 11. 模板列表的三个入口
//     ★ 只加载模板列表；模板表 + 内容表由模板列表 select 触发
// ================================================================
function loadHourlyReportTemplates(node) {
    loadTemplateList('hourlyTemplateListGrid', 2, 'singleWellDailyReportTemplate', node);
}

function loadDailyReportTemplates(node) {
    loadTemplateList('dailyTemplateListGrid', 0, 'singleWellRangeReportTemplate', node);
}

function loadAreaReportTemplates(node) {
    loadTemplateList('areaTemplateListGrid', 1, 'productionReportTemplate', node);
}

// ================================================================
// 12. 模板列表 - 请求前附加参数
// ================================================================
function onTemplateListBeforeLoad(e) {
    var grid = e.sender;
    var params = e.params || {};
    params.reportType = grid._reportType;
    params.calculateType = grid._unitNode ? (grid._unitNode.calculateType || 0) : 0;
    e.params = params;

    grid._dataReady = false;
}

function onHourlyTemplateListBeforeLoad(e) { onTemplateListBeforeLoad(e); }
function onDailyTemplateListBeforeLoad(e)  { onTemplateListBeforeLoad(e); }
function onAreaTemplateListBeforeLoad(e)   { onTemplateListBeforeLoad(e); }

// ================================================================
// 13. 模板列表 - 加载完成后自动选中
// ================================================================
function onTemplateListLoad(e) {
    var grid = e.sender;
    var data = e.data || [];
    var reportType = grid._reportType;

    // 无数据 → 清空模板表 + 内容表
    if (data.length === 0) {
        clearTemplateDetailByReportType(reportType);
        grid._dataReady = true;
        return;
    }

    // 找到要选中的行
    var targetCode = grid._unitNode ? (grid._unitNode[grid._unitFieldName] || '') : '';
    var targetIndex = -1;
    if (targetCode) {
        for (var i = 0; i < data.length; i++) {
            if (data[i].templateCode === targetCode) {
                targetIndex = i;
                break;
            }
        }
    }

    grid._dataReady = true;
    grid.deselectAll();

    if (targetIndex >= 0) {
        setTimeout(function () {
            grid.select(targetIndex);
        }, 30);
    } else {
        // ★ 无匹配模板 → 清空模板表 + 内容表
        clearTemplateDetailByReportType(reportType);
    }
}

function onHourlyTemplateListLoad(e) { onTemplateListLoad(e); }
function onDailyTemplateListLoad(e)  { onTemplateListLoad(e); }
function onAreaTemplateListLoad(e)   { onTemplateListLoad(e); }

// ================================================================
// 15. 模板列表 - 选中变化
//     - 有选中 → 加载模板表 + 内容表
//     - 无选中 → 清空模板表 + 内容表
// ================================================================
function onTemplateListSelectionChanged(e, reportType) {
    if (isInitializing) return;
    var grid = e.sender;
    if (!grid._dataReady) return;

    var selected = grid.getSelected();

    // ★ 无选中 → 清空两个表
    if (!selected) {
        clearTemplateDetailByReportType(reportType);
        return;
    }

    // ★ 有选中 → 加载模板表 + 内容表
    if (reportType === 2) {
        loadHourlyTemplateDetail(grid._unitNode, selected);
    } else if (reportType === 0) {
        loadDailyTemplateDetail(grid._unitNode, selected);
    } else if (reportType === 1) {
        loadAreaTemplateDetail(grid._unitNode, selected);
    }
}

function onHourlyTemplateSelectionChanged(e) { onTemplateListSelectionChanged(e, 2); }
function onDailyTemplateSelectionChanged(e)  { onTemplateListSelectionChanged(e, 0); }
function onAreaTemplateSelectionChanged(e)   { onTemplateListSelectionChanged(e, 1); }

// ================================================================
// 16. 模板详情加载（模板表 + 内容表）
// ================================================================
function loadHourlyTemplateDetail(unitNode, templateNode) {
    loadTemplateTable(unitNode, templateNode,
        'hourlyReportTemplateContainer', 'hourlyReportTemplateTitle',
        'deviceHourlyReportTemplate', 2);
    loadTemplateContentTable(unitNode, templateNode, 2,
        'hourlyReportContentContainer', 'hourlyReportContentTitle',
        'deviceHourlyReportContentConfig');
}

function loadDailyTemplateDetail(unitNode, templateNode) {
    loadTemplateTable(unitNode, templateNode,
        'dailyReportTemplateContainer', 'dailyReportTemplateTitle',
        'deviceDailyReportTemplate', 0);
    loadTemplateContentTable(unitNode, templateNode, 0,
        'dailyReportContentContainer', 'dailyReportContentTitle',
        'deviceDailyReportContentConfig');
}

function loadAreaTemplateDetail(unitNode, templateNode) {
    loadTemplateTable(unitNode, templateNode,
        'areaReportTemplateContainer', 'areaReportTemplateTitle',
        'areaDailyReportTemplate', 1);
    loadTemplateContentTable(unitNode, templateNode, 1,
        'areaReportContentContainer', 'areaReportContentTitle',
        'areaDailyReportContentConfig');
}

// ================================================================
// 17. 通用：加载模板表（Jspreadsheet）
// ================================================================
function loadTemplateTable(unitNode, templateNode, containerId, titleId, titleKey, reportType) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.loadingData + '</div>';

    var titleEl = document.getElementById(titleId);
    if (titleEl) {
        var unitName = unitNode ? (unitNode.text || '') : '';
        var titleText = _loginUserLanguageResource[titleKey] || titleKey;
        titleEl.innerText = (unitName ? (unitName + '/') : '') + titleText;
    }

    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportTemplateData',
        data: {
            reportType: reportType,
            code: templateNode.templateCode,
            calculateType: templateNode.calculateType || 0
        },
        dataType: 'json',
        success: function (result) {
            container.innerHTML = '';

            if (reportType === 2) {
                if (singleWellDailyReportTemplateJspreadsheetHelper &&
                    singleWellDailyReportTemplateJspreadsheetHelper.sheet) {
                    singleWellDailyReportTemplateJspreadsheetHelper.destroy();
                }
                singleWellDailyReportTemplateJspreadsheetHelper =
                    SingleWellDailyReportTemplateJspreadsheetHelper.createNew(containerId, result);
                singleWellDailyReportTemplateJspreadsheetHelper.createTable();

            } else if (reportType === 0) {
                if (singleWellRangeReportTemplateJspreadsheetHelper &&
                    singleWellRangeReportTemplateJspreadsheetHelper.sheet) {
                    singleWellRangeReportTemplateJspreadsheetHelper.destroy();
                }
                singleWellRangeReportTemplateJspreadsheetHelper =
                    SingleWellRangeReportTemplateJspreadsheetHelper.createNew(containerId, result);
                singleWellRangeReportTemplateJspreadsheetHelper.createTable();

            } else if (reportType === 1) {
                if (productionReportTemplateJspreadsheetHelper &&
                    productionReportTemplateJspreadsheetHelper.sheet) {
                    productionReportTemplateJspreadsheetHelper.destroy();
                }
                productionReportTemplateJspreadsheetHelper =
                    ProductionReportTemplateJspreadsheetHelper.createNew(containerId, result);
                productionReportTemplateJspreadsheetHelper.createTable();
            }
        },
        error: function () {
            container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.requestFailed + '</div>';
        }
    });
}

// ================================================================
// 18. 通用：加载模板内容表（Jspreadsheet）
// ================================================================
function loadTemplateContentTable(unitNode, templateNode, reportType, containerId, titleId, titleKey) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.loadingData + '</div>';

    var titleEl = document.getElementById(titleId);
    if (titleEl) {
        var unitName = unitNode ? (unitNode.text || '') : '';
        var titleText = _loginUserLanguageResource[titleKey] || titleKey;
        titleEl.innerText = (unitName ? (unitName + '/') : '') + titleText;
    }

    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
        data: {
            calculateType: unitNode ? (unitNode.calculateType || 0) : 0,
            reportType: reportType,
            unitId: unitNode ? unitNode.id : 0,
            templateCode: templateNode.templateCode,
            classes: unitNode ? unitNode.classes : 1
        },
        dataType: 'json',
        success: function (result) {
            container.innerHTML = '';

            if (reportType === 2) {
                if (singleWellDailyReportTemplateContentJspreadsheetHelper &&
                    singleWellDailyReportTemplateContentJspreadsheetHelper.sheet) {
                    singleWellDailyReportTemplateContentJspreadsheetHelper.destroy();
                }
                singleWellDailyReportTemplateContentJspreadsheetHelper =
                    SingleWellDailyReportTemplateContentJspreadsheetHelper.createNew(containerId);
                _initContentHelperColumns(singleWellDailyReportTemplateContentJspreadsheetHelper, result, 2);
                singleWellDailyReportTemplateContentJspreadsheetHelper.createTable(result.totalRoot);

            } else if (reportType === 0) {
                if (singleWellRangeReportTemplateContentJspreadsheetHelper &&
                    singleWellRangeReportTemplateContentJspreadsheetHelper.sheet) {
                    singleWellRangeReportTemplateContentJspreadsheetHelper.destroy();
                }
                singleWellRangeReportTemplateContentJspreadsheetHelper =
                    SingleWellRangeReportTemplateContentJspreadsheetHelper.createNew(containerId);
                _initContentHelperColumns(singleWellRangeReportTemplateContentJspreadsheetHelper, result, 0);
                singleWellRangeReportTemplateContentJspreadsheetHelper.createTable(result.totalRoot);

            } else if (reportType === 1) {
                if (productionReportTemplateContentJspreadsheetHelper &&
                    productionReportTemplateContentJspreadsheetHelper.sheet) {
                    productionReportTemplateContentJspreadsheetHelper.destroy();
                }
                productionReportTemplateContentJspreadsheetHelper =
                    ProductionReportTemplateContentJspreadsheetHelper.createNew(containerId);
                _initContentHelperColumns(productionReportTemplateContentJspreadsheetHelper, result, 1);
                productionReportTemplateContentJspreadsheetHelper.createTable(result.totalRoot);
            }
        },
        error: function () {
            container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.requestFailed + '</div>';
        }
    });
}

// 内容表通用列初始化（三个内容 Helper 共用）
function _initContentHelperColumns(helper, result, reportType) {
    helper.result = result;
    if (reportType === 1) {
        helper.colHeaders = [
            _loginUserLanguageResource.idx, _loginUserLanguageResource.fiedName,
            _loginUserLanguageResource.dataColumn, _loginUserLanguageResource.unit,
            _loginUserLanguageResource.dataSource, _loginUserLanguageResource.totalType,
            _loginUserLanguageResource.showLevel, _loginUserLanguageResource.prec,
            _loginUserLanguageResource.sumSign, _loginUserLanguageResource.averageSign,
            _loginUserLanguageResource.reportCurve, _loginUserLanguageResource.curveStatType,
            _loginUserLanguageResource.config
        ];
        helper.columns = [
            { data: 'id' }, { data: 'headerName' }, { data: 'itemName' },
            { data: 'unit' }, { data: 'dataSource' }, { data: 'totalType' },
            { data: 'showLevel' }, { data: 'prec' },
            { data: 'sumSign', type: 'checkbox' },
            { data: 'averageSign', type: 'checkbox' },
            { data: 'reportCurveConfShowValue' }, { data: 'curveStatType' },
            { data: 'config', renderer: renderReportUnitContentConfig }
        ];
    } else {
        helper.colHeaders = [
            _loginUserLanguageResource.idx, _loginUserLanguageResource.fiedName,
            _loginUserLanguageResource.dataColumn, _loginUserLanguageResource.unit,
            _loginUserLanguageResource.dataSource, _loginUserLanguageResource.totalType,
            _loginUserLanguageResource.showLevel, _loginUserLanguageResource.prec,
            _loginUserLanguageResource.reportCurve, _loginUserLanguageResource.config
        ];
        helper.columns = [
            { data: 'id' }, { data: 'headerName' }, { data: 'itemName' },
            { data: 'unit' }, { data: 'dataSource' }, { data: 'totalType' },
            { data: 'showLevel' }, { data: 'prec' },
            { data: 'reportCurveConfShowValue' },
            { data: 'config', renderer: renderReportUnitContentConfig }
        ];
    }
}

// ================================================================
// 19. 清空模板表 + 内容表
// ================================================================
function clearTemplateDetailByReportType(reportType) {
    if (reportType === 2) {
        if (singleWellDailyReportTemplateJspreadsheetHelper &&
            singleWellDailyReportTemplateJspreadsheetHelper.sheet) {
            try { singleWellDailyReportTemplateJspreadsheetHelper.destroy(); } catch (e) {}
            singleWellDailyReportTemplateJspreadsheetHelper = null;
        }
        if (singleWellDailyReportTemplateContentJspreadsheetHelper &&
            singleWellDailyReportTemplateContentJspreadsheetHelper.sheet) {
            try { singleWellDailyReportTemplateContentJspreadsheetHelper.destroy(); } catch (e) {}
            singleWellDailyReportTemplateContentJspreadsheetHelper = null;
        }
        setInnerHTML('hourlyReportTemplateContainer', '');
        setInnerHTML('hourlyReportContentContainer', '');
        var t1 = document.getElementById('hourlyReportTemplateTitle');
        if (t1) t1.innerText = _loginUserLanguageResource.deviceHourlyReportTemplate || '';
        var c1 = document.getElementById('hourlyReportContentTitle');
        if (c1) c1.innerText = _loginUserLanguageResource.deviceHourlyReportContentConfig || '';

    } else if (reportType === 0) {
        if (singleWellRangeReportTemplateJspreadsheetHelper &&
            singleWellRangeReportTemplateJspreadsheetHelper.sheet) {
            try { singleWellRangeReportTemplateJspreadsheetHelper.destroy(); } catch (e) {}
            singleWellRangeReportTemplateJspreadsheetHelper = null;
        }
        if (singleWellRangeReportTemplateContentJspreadsheetHelper &&
            singleWellRangeReportTemplateContentJspreadsheetHelper.sheet) {
            try { singleWellRangeReportTemplateContentJspreadsheetHelper.destroy(); } catch (e) {}
            singleWellRangeReportTemplateContentJspreadsheetHelper = null;
        }
        setInnerHTML('dailyReportTemplateContainer', '');
        setInnerHTML('dailyReportContentContainer', '');
        var t2 = document.getElementById('dailyReportTemplateTitle');
        if (t2) t2.innerText = _loginUserLanguageResource.deviceDailyReportTemplate || '';
        var c2 = document.getElementById('dailyReportContentTitle');
        if (c2) c2.innerText = _loginUserLanguageResource.deviceDailyReportContentConfig || '';

    } else if (reportType === 1) {
        if (productionReportTemplateJspreadsheetHelper &&
            productionReportTemplateJspreadsheetHelper.sheet) {
            try { productionReportTemplateJspreadsheetHelper.destroy(); } catch (e) {}
            productionReportTemplateJspreadsheetHelper = null;
        }
        if (productionReportTemplateContentJspreadsheetHelper &&
            productionReportTemplateContentJspreadsheetHelper.sheet) {
            try { productionReportTemplateContentJspreadsheetHelper.destroy(); } catch (e) {}
            productionReportTemplateContentJspreadsheetHelper = null;
        }
        setInnerHTML('areaReportTemplateContainer', '');
        setInnerHTML('areaReportContentContainer', '');
        var t3 = document.getElementById('areaReportTemplateTitle');
        if (t3) t3.innerText = _loginUserLanguageResource.areaDailyReportTemplate || '';
        var c3 = document.getElementById('areaReportContentTitle');
        if (c3) c3.innerText = _loginUserLanguageResource.areaDailyReportContentConfig || '';
    }
}

function setInnerHTML(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

// ================================================================
// 加载报表单元属性（属性 Tab）
// ================================================================
function loadReportUnitProperties(node) {
    if (!node) return;

    var container = document.getElementById('reportUnitPropertiesContainer');
    if (!container) return;
    var root = [];
    if (node.classes === 0) {
        root.push([1, _loginUserLanguageResource.rootNode, _loginUserLanguageResource.unitList]);
    } else if (node.classes === 1) {
        root.push([1, _loginUserLanguageResource.unitName, node.text]);
        root.push([2, _loginUserLanguageResource.calculationType, node.calculateTypeName]);
        root.push([3, _loginUserLanguageResource.sequenceNumber, node.sort]);
    }

    if (reportUnitPropertiesJspreadsheetHelper == null ||
        reportUnitPropertiesJspreadsheetHelper.sheet == undefined) {
        reportUnitPropertiesJspreadsheetHelper = ReportUnitPropertiesJspreadsheetHelper.createNew('reportUnitPropertiesContainer');
        reportUnitPropertiesJspreadsheetHelper.colHeaders = [
            _loginUserLanguageResource.idx,
            _loginUserLanguageResource.variable,
            _loginUserLanguageResource.value
        ];
        reportUnitPropertiesJspreadsheetHelper.columns = [
            { data: 'id' }, { data: 'title' }, { data: 'value' }
        ];
        reportUnitPropertiesJspreadsheetHelper.classes = node.classes;
        reportUnitPropertiesJspreadsheetHelper.createTable(root);
    } else {
        reportUnitPropertiesJspreadsheetHelper.classes = node.classes;
        reportUnitPropertiesJspreadsheetHelper.createTable(root);
    }
}

// ================================================================
// 21. 加载水文井报表配置
// ================================================================
function loadHydrologicalConfig(node) {
    loadHydrologicalReportTemplate(node);
    loadHydrologicalReportContent(node);
}

function loadHydrologicalReportTemplate(node) {
    var container = document.getElementById('hydroReportTemplateContainer');
    if (!container) return;
    container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.loadingData + '</div>';

    var titleEl = document.getElementById('hydroReportTemplateTitle');
    if (titleEl) {
        titleEl.innerText = (node.text ? (node.text + '/') : '') +
            (_loginUserLanguageResource.reportTemplate || 'Report Template');
    }

    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getHydrologicalWellReportTemplateData',
        data: {},
        dataType: 'json',
        success: function (result) {
            container.innerHTML = '';
            if (hydrologicalWellDailyReportTemplateJspreadsheetHelper &&
                hydrologicalWellDailyReportTemplateJspreadsheetHelper.sheet) {
                hydrologicalWellDailyReportTemplateJspreadsheetHelper.destroy();
            }
            hydrologicalWellDailyReportTemplateJspreadsheetHelper =
                HydrologicalWellDailyReportTemplateJspreadsheetHelper.createNew(
                    'hydroReportTemplateContainer', result);
            hydrologicalWellDailyReportTemplateJspreadsheetHelper.createTable();
        },
        error: function () {
            container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.requestFailed + '</div>';
        }
    });
}

function loadHydrologicalReportContent(node) {
    var container = document.getElementById('hydroReportContentContainer');
    if (!container) return;
    container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.loadingData + '</div>';

    var titleEl = document.getElementById('hydroReportContentTitle');
    if (titleEl) {
        titleEl.innerText = (node.text ? (node.text + '/') : '') +
            (_loginUserLanguageResource.reportContentConfig || 'Content Config');
    }

    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getHydrologicalWellReportUnitItemsConfigColInfoData',
        data: {
            calculateType: node.calculateType || 0,
            reportType: 2,
            unitId: node.id,
            classes: node.classes
        },
        dataType: 'json',
        success: function (result) {
            container.innerHTML = '';
            if (hydrologicalWellDailyReportContentJspreadsheetHelper &&
                hydrologicalWellDailyReportContentJspreadsheetHelper.sheet) {
                hydrologicalWellDailyReportContentJspreadsheetHelper.destroy();
            }
            hydrologicalWellDailyReportContentJspreadsheetHelper =
                HydrologicalWellDailyReportContentJspreadsheetHelper.createNew(
                    'hydroReportContentContainer');
            _initContentHelperColumns(hydrologicalWellDailyReportContentJspreadsheetHelper, result, 2);
            hydrologicalWellDailyReportContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        error: function () {
            container.innerHTML = '<div class="empty-msg">' + _loginUserLanguageResource.requestFailed + '</div>';
        }
    });
}

// ================================================================
// 报表模板表格 - 通用工厂
// ================================================================
function _createReportTemplateJspreadsheetHelper(divid, templateData) {
    var helper = {};
    helper.templateData = templateData;
    helper.divid = divid;
    helper.sheet = null;
    helper.data = [];
    helper.container = document.getElementById(divid);

    helper.colWidths = [];
    if (_loginUserLanguage === 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
    else if (_loginUserLanguage === 'en') helper.colWidths = templateData.columnWidths_en || [];
    else if (_loginUserLanguage === 'ru') helper.colWidths = templateData.columnWidths_ru || [];

    helper.getColumnName = function (colIndex) {
        var name = '';
        var n = colIndex;
        while (n >= 0) {
            name = String.fromCharCode((n % 26) + 65) + name;
            n = Math.floor(n / 26) - 1;
        }
        return name;
    };

    helper.initData = function () {
        helper.data = [];
        if (!templateData.header) return;
        for (var i = 0; i < templateData.header.length; i++) {
            var h = templateData.header[i];
            var title = '';
            if (_loginUserLanguage === 'zh_CN') title = h.title_zh_CN;
            else if (_loginUserLanguage === 'en') title = h.title_en;
            else if (_loginUserLanguage === 'ru') title = h.title_ru;
            var row = [];
            for (var j = 0; j < helper.colWidths.length; j++) {
                row.push(title && title[j] !== undefined && title[j] !== null ? title[j] : '');
            }
            helper.data.push(row);
        }
    };

    helper.applyReadOnlyStyles = function () {
        setTimeout(function () {
            if (!helper.sheet) return;
            var d = helper.sheet.getData();
            for (var r = 0; r < d.length; r++) {
                for (var c = 0; c < helper.colWidths.length; c++) {
                    var el = helper.sheet.getCell(c, r);
                    if (!el) continue;
                    el.style.setProperty('color', '#000000', 'important');
                    // 内容超出列宽时自动换行，行高随内容自适应
                    el.style.whiteSpace = 'pre-wrap';
                    el.style.wordBreak = 'break-word';
                    el.style.lineHeight = '1.3';
                    if (templateData.header && templateData.header[r]) {
                        var st = templateData.header[r].tdStyle;
                        if (st) {
                            if (st.fontWeight)      el.style.fontWeight = st.fontWeight;
                            if (st.fontSize)        el.style.fontSize = st.fontSize;
                            if (st.height)          el.style.height = st.height;
                            if (st.backgroundColor) el.style.backgroundColor = st.backgroundColor;
                            if (st.textAlign)       el.style.textAlign = st.textAlign;
                        }
                    }
                }
            }
        }, 100);
    };

    helper.createTable = function () {
        if (!helper.container) return;
        $('#' + helper.divid).empty();
        var element = document.getElementById(helper.divid);
        var cols = [];
        for (var i = 0; i < helper.colWidths.length; i++) {
            cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
        }
        var worksheets = jspreadsheet(element, {
            tableOverflow: true, tableWidth: '100%',
            contextMenu: false,
            onload: function () {
                if (templateData.mergeCells && templateData.mergeCells.length > 0) {
                    templateData.mergeCells.forEach(function (m) {
                        var colName = helper.getColumnName(m.col) + (m.row + 1);
                        var colspan = m.colspan || 1;
                        var rowspan = m.rowspan || 1;
                        if (colspan > 1 || rowspan > 1) {
                            try { helper.sheet.setMerge(colName, colspan, rowspan); }
                            catch (e) { console.warn('merge failed:', colName, e); }
                        }
                    });
                }
                try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
                helper.applyReadOnlyStyles();
                jspFitColumns(helper, helper.sheet, { noShrink: true, padding: 2 });
            },
            worksheets: [{
                data: helper.data, columns: cols,
                allowInsertRow: false, allowInsertColumn: false,
                allowDeleteRow: false, allowDeleteColumn: false,
                columnSorting: false, columnResize: true, rowResize: false
            }]
        });
        helper.sheet = worksheets[0];
        if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
    };

    helper.destroy = function () {
        jspUnbindResize(helper);
        if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
    };
    helper.getData = function () { return helper.data; };    helper.clearContainer = function () { helper.data = []; };
    helper.saveData = function () {};
    helper.initData();
    return helper;
}


// 4 个模板 Helper
var SingleWellRangeReportTemplateJspreadsheetHelper = {
    createNew: function (divid, templateData) {
        return _createReportTemplateJspreadsheetHelper(divid, templateData);
    }
};
var SingleWellDailyReportTemplateJspreadsheetHelper = {
    createNew: function (divid, templateData) {
        return _createReportTemplateJspreadsheetHelper(divid, templateData);
    }
};
var ProductionReportTemplateJspreadsheetHelper = {
    createNew: function (divid, templateData) {
        return _createReportTemplateJspreadsheetHelper(divid, templateData);
    }
};
var HydrologicalWellDailyReportTemplateJspreadsheetHelper = {
    createNew: function (divid, templateData) {
        return _createReportTemplateJspreadsheetHelper(divid, templateData);
    }
};

var SingleWellRangeClasses2ReportTemplateJspreadsheetHelper = {
	    createNew: function (divid, templateData) {
	        return _createReportTemplateJspreadsheetHelper(divid, templateData);
	    }
	};
var ProductionReportTemplateClasses2JspreadsheetHelper = {
	    createNew: function (divid, templateData) {
	        return _createReportTemplateJspreadsheetHelper(divid, templateData);
	    }
	};

// ================================================================
// 报表模板内容表格 - 通用工厂
// ================================================================
function _createReportTemplateContentJspreadsheetHelper(divid) {
    var helper = {};
    helper.divid = divid;
    helper.sheet = null;
    helper.result = null;
    helper._resizeTimer = null;
    helper.colHeaders = [];
    helper.columns = [];
    helper.hiddenColumns = [];

    helper.to2DArray = function (data) {
        var is13 = helper.colHeaders && helper.colHeaders.length === 13;
        return (data || []).map(function (row) {
            if (is13) {
                return [
                    row.id || '', row.headerName || '', row.itemName || '', row.unit || '',
                    row.dataSource || '', row.totalType || '', row.showLevel || '', row.prec || '',
                    row.sumSign || false, row.averageSign || false,
                    row.reportCurveConfShowValue || '', row.curveStatType || '', row.config || ''
                ];
            }
            return [
                row.id || '', row.headerName || '', row.itemName || '', row.unit || '',
                row.dataSource || '', row.totalType || '', row.showLevel || '', row.prec || '',
                row.reportCurveConfShowValue || '', row.config || ''
            ];
        });
    };

    helper.curveRenderer = function (td, value) {
        if (value != null && value !== '') {
            var arr = String(value).split(';');
            if (arr.length === 3) td.style.backgroundColor = '#' + arr[2];
        }
    };

    helper.applyReadOnlyStyles = function () {
        setTimeout(function () {
            if (!helper.sheet) return;
            var d = helper.sheet.getData();
            var colCount = helper.colHeaders.length === 13 ? 13 : 10;
            for (var r = 0; r < d.length; r++) {
                for (var c = 0; c < colCount; c++) {
                    var el = helper.sheet.getCell(c, r);
                    if (el) el.style.setProperty('color', '#000000', 'important');
                }
            }
        }, 100);
    };

    helper.resizeColumnsToFit = function (instance, containerWidth) {
        if (!instance || !containerWidth) return;
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        helper._resizeTimer = setTimeout(function () {
            var is13 = helper.colHeaders.length === 13;
            var base = is13
                ? [50,130,130,60,90,100,70,50,50,50,100,100,60]
                : [50,130,130,70,80,100,70,50,90,60];
            var fixed = 0;
            for (var i = 0; i < base.length - 2; i++) fixed += base[i];
            var avail = containerWidth - fixed - 20;
            if (avail > 140) {
                instance.setWidth(base.length - 2, Math.floor(avail / 2));
                instance.setWidth(base.length - 1, Math.floor(avail / 2));
            }
        }, 50);
    };

    helper.createTable = function (data) {
        $('#' + helper.divid).empty();
        var element = document.getElementById(helper.divid);
        element.style.width = '100%';
        element.style.height = '100%';

        var is13 = helper.colHeaders && helper.colHeaders.length === 13;
        var base = is13
            ? [50,130,130,60,90,100,70,50,50,50,100,100,60]
            : [50,130,130,70,80,100,70,50,90,60];
        var cols = [];
        var curveIdx = is13 ? 10 : 8;
        var configIdx = is13 ? 12 : 9;
        for (var i = 0; i < base.length; i++) {
            var col = { type: 'text', title: helper.colHeaders[i] || '', width: base[i], readOnly: true, align: 'center' };
            // 区域报表(13列)：求和/求平均为 checkbox，曲线类型为 dropdown（对齐 ExtJS）
            if (is13 && (i === 8 || i === 9)) col.type = 'checkbox';
            if (is13 && i === 11) {
                col.type = 'dropdown';
                col.source = [_loginUserLanguageResource.curveStatType_sum, _loginUserLanguageResource.curveStatType_avg];
            }
            if (i === curveIdx) col.render = helper.curveRenderer;
            if (i === configIdx) {
                col.render = function (td, value, x, y) {
                    var valStr = value == null ? '' : String(value);
                    td.innerHTML = "<a href='javascript:void(0)' onclick='onReportUnitContentConfigClick(" + y + "," + x + ")' style='color:#1890ff;text-decoration:none;cursor:pointer;'>" + (_loginUserLanguageResource.config || 'Config') + "...</a>";
                };
            }
            cols.push(col);
        }

        var hiddenRows = (helper.result && helper.result.template && helper.result.template.hiddenColumns) || [];

        var worksheets = jspreadsheet(element, {
            tableOverflow: true, tableWidth: '100%',
            contextMenu: false,
            onload: function () {
                for (var i = 0; i < hiddenRows.length; i++) {
                    try { helper.sheet.hideRow(hiddenRows[i]); } catch (e) {}
                }
                helper.applyReadOnlyStyles();
                jspFitColumns(helper, helper.sheet, { noShrink: true, padding: 2 });
            },
            worksheets: [{
                data: helper.to2DArray(data), columns: cols,
                minDimensions: [base.length, Math.max((data || []).length, 20)],
                defaultRowHeight: 23, freezeColumns: 2,
                allowInsertRow: false, allowInsertColumn: false,
                allowDeleteRow: false, allowDeleteColumn: false,
                columnSorting: true, columnResize: true, rowResize: true
            }]
        });
        helper.sheet = worksheets[0];
        if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
    };

    helper.destroy = function () {
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        jspUnbindResize(helper);
        if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
    };    helper.saveData = function () {};
    helper.clearContainer = function () {};
    helper.loadData = function (data) { helper.createTable(data); };
    return helper;
}


// 内容表 config 列渲染器
function renderReportUnitContentConfig(instance, td, row, col, prop, value, cellProperties) {
    td.innerHTML = "<a href='javascript:void(0)' " +
        "onclick='onReportUnitContentConfigClick(" + row + "," + col + ")' " +
        "style='text-decoration:none;color:#1890ff;'>" +
        (_loginUserLanguageResource.config || 'Config') + "...</a>";
}

// ================================================================
// 点击内容表"配置"链接 —— 打开报表内容配置窗口
// ================================================================
function onReportUnitContentConfigClick(row, col) {
    var reportType = getActiveReportType();
    if (reportType === -1) return;

    var node = _currentReportUnitNode;
    if (!node) {
        mini.alert(_loginUserLanguageResource.checkOne);
        return;
    }

    var classes       = node.classes;
    var unitId        = node.id;
    var unitName      = node.text;
    var calculateType = node.calculateType || 0;
    var unitClasses   = node.unitClasses || 0;

    var templateCode = '';
    if (parseInt(unitClasses) === 0) {
        var grid = getActiveReportTemplateGrid();
        if (grid) {
            var sel = grid.getSelected();
            if (sel) templateCode = sel.templateCode;
        }
    }

    mini.open({
        title: _loginUserLanguageResource.reportContentConfig,
        url: context + '/miniui-app/modules/driverConfig/reportUnitContentConfigWindow.jsp',
        width: '80%',
        height: '90%',
        modal: true,
        allowResize: true,
        maxable: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;
            contentWindow.setData({
                unitId: unitId,
                unitName: unitName,
                calculateType: calculateType,
                classes: classes,
                unitClasses: unitClasses,
                reportType: reportType,
                selectedRow: row,
                selectedCol: col,
                templateCode: templateCode,
                editFlag: editFlag
            });

            contentWindow.parent.refreshReportUnitContentTable = function (reportType, unitClasses) {
                refreshReportUnitContentTable(reportType, unitClasses);
            };
        }
    });
}

// ================================================================
// 供 reportUnitContentConfigWindow.jsp 保存成功后回调
// ================================================================
window.refreshReportUnitContentTable = function (reportType, unitClasses) {
    var node = _currentReportUnitNode;
    if (!node) return;

    var rt = parseInt(reportType);
    var uc = parseInt(unitClasses);

    if (uc === 1) {
        loadHydrologicalReportContent(node);
        return;
    }else if (parseInt(uc) === 2) {
        if (reportType === 1){
        	createAcqAreaContentTable(node);
        }else{
        	createAcqSingleWellContentTable(node);
        }                 
        return;
    }

    var grid = null;
    if (rt === 0) grid = mini.get('dailyTemplateListGrid');
    else if (rt === 1) grid = mini.get('areaTemplateListGrid');
    else if (rt === 2) grid = mini.get('hourlyTemplateListGrid');

    if (!grid) return;
    var sel = grid.getSelected();
    if (!sel) return;

    if (rt === 0) {
        loadTemplateContentTable(node, sel, 0,
            'dailyReportContentContainer', 'dailyReportContentTitle',
            'deviceDailyReportContentConfig');
    } else if (rt === 1) {
        loadTemplateContentTable(node, sel, 1,
            'areaReportContentContainer', 'areaReportContentTitle',
            'areaDailyReportContentConfig');
    } else if (rt === 2) {
        loadTemplateContentTable(node, sel, 2,
            'hourlyReportContentContainer', 'hourlyReportContentTitle',
            'deviceHourlyReportContentConfig');
    }
};

// ================================================================
// 根据当前激活的三级 Tab 返回 reportType
// ================================================================
function getActiveReportType() {
	 var mainTabs = mini.get('reportUnitRightTabs');
	 if (mainTabs) {
	        var activeMain = mainTabs.getActiveTab();
	        if (activeMain && activeMain.name === 'configAcq') {
	            var sub = mini.get('acqReportConfigSubTabs');
	            if (sub) {
	                var activeSub = sub.getActiveTab();
	                if (activeSub && activeSub.name === 'acqAreaReport') return 1;   // 区域
	            }
	            return 0;   // 单井
	        }
	    }
	
	
    var stdSub = mini.get('reportStandardConfigSubTabs');
    if (!stdSub) return -1;
    var stdActive = stdSub.getActiveTab();
    if (!stdActive) return -1;

    if (stdActive.name === 'singleWellReport') {
        var swSub = mini.get('singleWellReportSubTabs');
        if (!swSub) return -1;
        var swActive = swSub.getActiveTab();
        if (!swActive) return -1;
        if (swActive.name === 'hourlyReport') return 2;
        if (swActive.name === 'dailyReport')  return 0;
    } else if (stdActive.name === 'areaReport') {
        var areaSub = mini.get('areaReportSubTabs');
        if (!areaSub) return -1;
        var areaActive = areaSub.getActiveTab();
        if (!areaActive) return -1;
        if (areaActive.name === 'dailyReport') return 1;
    }
    return -1;
}

// 4 个内容 Helper
var SingleWellRangeReportTemplateContentJspreadsheetHelper = {
    createNew: function (divid) { return _createReportTemplateContentJspreadsheetHelper(divid); }
};
var SingleWellDailyReportTemplateContentJspreadsheetHelper = {
    createNew: function (divid) { return _createReportTemplateContentJspreadsheetHelper(divid); }
};
var ProductionReportTemplateContentJspreadsheetHelper = {
    createNew: function (divid) { return _createReportTemplateContentJspreadsheetHelper(divid); }
};
var HydrologicalWellDailyReportContentJspreadsheetHelper = {
    createNew: function (divid) { return _createReportTemplateContentJspreadsheetHelper(divid); }
};

// ================================================================
// 22. 清空全部报表单元数据
// ================================================================
function clearAllReportUnitData() {
    var helperNames = [
        'reportUnitPropertiesJspreadsheetHelper',
        'singleWellRangeReportTemplateJspreadsheetHelper',
        'singleWellRangeReportTemplateContentJspreadsheetHelper',
        'productionReportTemplateJspreadsheetHelper',
        'productionReportTemplateContentJspreadsheetHelper',
        'singleWellDailyReportTemplateJspreadsheetHelper',
        'singleWellDailyReportTemplateContentJspreadsheetHelper',
        'hydrologicalWellDailyReportTemplateJspreadsheetHelper',
        'hydrologicalWellDailyReportContentJspreadsheetHelper'
    ];
    for (var i = 0; i < helperNames.length; i++) {
        var h = window[helperNames[i]];
        if (h && h.sheet) {
            try { h.destroy(); } catch (e) {}
        }
        window[helperNames[i]] = null;
    }

    setInnerHTML('reportUnitPropertiesContainer', '');
    setInnerHTML('hourlyReportTemplateContainer', '');
    setInnerHTML('hourlyReportContentContainer', '');
    setInnerHTML('dailyReportTemplateContainer', '');
    setInnerHTML('dailyReportContentContainer', '');
    setInnerHTML('areaReportTemplateContainer', '');
    setInnerHTML('areaReportContentContainer', '');
    setInnerHTML('hydroReportTemplateContainer', '');
    setInnerHTML('hydroReportContentContainer', '');

    var gridIds = ['hourlyTemplateListGrid', 'dailyTemplateListGrid', 'areaTemplateListGrid'];
    for (var j = 0; j < gridIds.length; j++) {
        var g = mini.get(gridIds[j]);
        if (g) {
            g.setData([]);
            g._columnsSet = false;
        }
    }
}

// ================================================================
// 报表单元属性 - Jspreadsheet Helper
// ================================================================
var ReportUnitPropertiesJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.sheet = null;
        helper.classes = null;
        helper.divid = divid;
        helper.validresult = true;
        helper.colHeaders = [];
        helper.columns = [];
        helper.AllData = [];
        helper._resizeTimer = null;

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                var valueColWidth = containerWidth - 200 - 50 - 5;
                if (valueColWidth < 200) valueColWidth = 200;
                instance.setWidth(2, valueColWidth);
            }, 50);
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        var isReadOnly = false;
                        if (!editFlag || helper.classes === 0) isReadOnly = true;
                        else if (c === 2) isReadOnly = false;
                        else isReadOnly = true;
                        if (helper.classes === 1 && r === 1 && c === 2) isReadOnly = false;
                        el.style.color = '#000000';
                        el.style.backgroundColor = isReadOnly ? 'rgb(245, 245, 245)' : '';
                    }
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableWidth: '100%',
                onload: function () {
                    helper.applyReadOnlyStyles();
                    jspFitColumns(helper, helper.sheet, { fixed: { 1: true }, minWidth: 100 });
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (helper.classes !== 1 || x !== 2 || !editFlag) return oldValue;
                    var col = instance.options.columns[x] || {};
                    if (col.readOnly === true) return oldValue;
                    if (y === 0 && (value === '' || value === null)) return oldValue;
                    if (y === 2 && value !== '' && !isNumber(value)) return oldValue;
                    return;
                },
                worksheets: [{
                    rowHeaders: false, data: data,
                    columns: [
                        { type: 'hidden', title: _loginUserLanguageResource.idx, width: 50, readOnly: true, align: 'center' },
                        { type: 'text', title: _loginUserLanguageResource.variable, width: 200, readOnly: true, align: 'center' },
                        {
                            type: 'text', title: _loginUserLanguageResource.value, width: 400, align: 'center',
                            render: function (td, value, x, y, worksheet) {
                                if (editFlag && helper.classes === 1 && x === 2 && y === 1) {
                                    td.innerHTML = '';
                                    td.style.padding = '0';
                                    var select = document.createElement('select');
                                    select.style.width = '100%'; select.style.height = '100%';
                                    select.style.border = 'none'; select.style.outline = 'none';
                                    select.style.backgroundColor = 'transparent'; select.style.boxSizing = 'border-box';
                                    select.style.fontSize = '13px'; select.style.textAlign = 'center';
                                    select.style.textAlignLast = 'center'; select.style.cursor = 'pointer';
                                    select.style.color = '#000000';
                                    var options = [_loginUserLanguageResource.nothing,
                                        _loginUserLanguageResource.SRPCalculate,
                                        _loginUserLanguageResource.PCPCalculate];
                                    options.forEach(function (opt) {
                                        var option = document.createElement('option');
                                        option.value = opt; option.text = opt;
                                        if (opt === value) option.selected = true;
                                        select.appendChild(option);
                                    });
                                    select.onchange = function () { worksheet.setValueFromCoords(x, y, this.value, true); };
                                    select.onmousedown = function (e) { e.stopPropagation(); };
                                    select.onclick = function (e) { e.stopPropagation(); };
                                    td.appendChild(select);
                                    return;
                                }
                                td.innerHTML = value == null ? '' : value;
                            }
                        }
                    ],
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSorting: false, columnResize: true, rowResize: true, contextMenu: false,
                    cells: function (cell, col, row, prop) {
                        var isReadOnly = false;
                        if (!editFlag || helper.classes === 0) isReadOnly = true;
                        else if (col === 2) isReadOnly = false;
                        else isReadOnly = true;
                        if (helper.classes === 1 && row === 1 && col === 2) isReadOnly = true;
                        return { readOnly: isReadOnly };
                    }
                }]
            });
            helper.sheet = worksheets[0];
            helper.applyReadOnlyStyles();
            jspFitColumns(helper, helper.sheet, { fixed: { 1: true }, minWidth: 100 });
        };

        helper.setData = function (data) {
            if (helper.sheet) { helper.sheet.setData(data); helper.applyReadOnlyStyles(); }
            else helper.createTable(data);
        };
        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            jspUnbindResize(helper);
            if (helper.sheet) { try { jspreadsheet.destroy(helper.sheet); } catch (e) {} helper.sheet = null; }
        };
        helper.saveData = function () {};
        helper.clearContainer = function () { helper.AllData = []; };
        return helper;
    }
};


// ================================================================
// 打开添加报表单元窗口
// ================================================================
function addReportUnitInfo() {
    var deviceTree = mini.get('deviceTypeTree');
    if (!deviceTree) {
        mini.alert(_loginUserLanguageResource.selectDeviceType);
        return;
    }
    var selectedDeviceNode = deviceTree.getSelectedNode();
    if (!selectedDeviceNode) {
        mini.alert(_loginUserLanguageResource.selectDeviceType);
        return;
    }
    var deviceTypeIds = selectedDeviceTypeId || '';

    mini.open({
        title: _loginUserLanguageResource.addReportUnit,
        url: context + '/miniui-app/modules/driverConfig/reportUnitAddWindow.jsp',
        width: 420,
        height: 380,
        modal: true,
        allowResize: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;
            contentWindow.setData({
                deviceTypeIds: deviceTypeIds
            });

            contentWindow.parent._parentRefreshUnitTree = function () {
                refreshReportUnitList();
            };
            contentWindow.parent._parentSetNewObject = function (name, classes) {
                window._newReportUnitObjectName = name;
            };
        }
    });
}

// ================================================================
// 保存报表单元数据
// ================================================================
function SaveReportUnitData() {
    var tree = mini.get('reportUnitList');
    if (!tree) return;

    var selectedNode = tree.getSelectedNode();
    if (!selectedNode) return;
    if (selectedNode.classes !== 1) return;

    var tabs = mini.get('reportUnitRightTabs');
    if (!tabs) return;
    var activeTab = tabs.getActiveTab();
    if (!activeTab) return;

    var saveType = 0;
    if (activeTab.name === 'props') {
        saveType = 0;
    } else if (activeTab.name === 'configStandard' || activeTab.name === 'configHydrological') {
        saveType = 1;
    }

    var saveData = {
        classes: selectedNode.classes,
        id: selectedNode.id,
        unitCode: selectedNode.code || '',
        unitClasses: selectedNode.unitClasses || 0,
        singleWellRangeReportTemplate: selectedNode.singleWellRangeReportTemplate,
        singleWellDailyReportTemplate: selectedNode.singleWellDailyReportTemplate,
        productionReportTemplate: selectedNode.productionReportTemplate
    };

    if (saveType === 0) {
        var helper = reportUnitPropertiesJspreadsheetHelper;
        if (!helper || !helper.sheet) {
            mini.alert(_loginUserLanguageResource.noDataToSave);
            return;
        }

        var propertiesData = helper.sheet.getData();
        saveData.unitName = (propertiesData[0] && propertiesData[0][2]) ? propertiesData[0][2] : '';
        var calcTypeText = (propertiesData[1] && propertiesData[1][2]) ? propertiesData[1][2] : '';
        saveData.calculateType = 0;
        if (calcTypeText === _loginUserLanguageResource.SRPCalculate) {
            saveData.calculateType = 1;
        } else if (calcTypeText === _loginUserLanguageResource.PCPCalculate) {
            saveData.calculateType = 2;
        }
        saveData.sort = (propertiesData[2] && propertiesData[2][2]) ? propertiesData[2][2] : '';
    } else {
        saveData.unitName      = selectedNode.text;
        saveData.calculateType = selectedNode.calculateType;
        saveData.sort          = selectedNode.sort;

        var grid = getActiveReportTemplateGrid();
        if (grid && grid._unitFieldName) {
            var sel = grid.getSelected();
            saveData[grid._unitFieldName] = sel ? sel.templateCode : '';
        }
    }

    SaveModbusProtocolReportUnitData(saveData);
}

// ================================================================
// 根据当前激活的一级/二级/三级 Tab，返回对应的模板列表 grid
// ================================================================
function getActiveReportTemplateGrid() {
    var stdSub = mini.get('reportStandardConfigSubTabs');
    if (!stdSub) return null;
    var stdActive = stdSub.getActiveTab();
    if (!stdActive) return null;

    if (stdActive.name === 'singleWellReport') {
        var swSub = mini.get('singleWellReportSubTabs');
        if (!swSub) return null;
        var swActive = swSub.getActiveTab();
        if (!swActive) return null;
        if (swActive.name === 'hourlyReport') {
            return mini.get('hourlyTemplateListGrid');
        } else if (swActive.name === 'dailyReport') {
            return mini.get('dailyTemplateListGrid');
        }
    } else if (stdActive.name === 'areaReport') {
        var areaSub = mini.get('areaReportSubTabs');
        if (!areaSub) return null;
        var areaActive = areaSub.getActiveTab();
        if (!areaActive) return null;
        if (areaActive.name === 'dailyReport') {
            return mini.get('areaTemplateListGrid');
        }
    }
    return null;
}

// ================================================================
// 提交保存/删除到后端
// ================================================================
function SaveModbusProtocolReportUnitData(saveData) {
    var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.updateWait });
    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/saveProtocolReportUnitData',
        data: { data: JSON.stringify(saveData) },
        dataType: 'json',
        success: function (response) {
            mini.unmask(document.body);
            if (response && response.success) {
                if (saveData.delidslist && saveData.delidslist.length > 0) {
                    _currentReportUnitNode = null;
                    window._newReportUnitObjectName = null;
                    mini.alert(_loginUserLanguageResource.deleteSuccessfully);
                } else {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                }
                refreshReportUnitList();
            } else {
                mini.alert('<font color="red">' + _loginUserLanguageResource.saveFailed + '</font>');
            }
        },
        error: function () {
            mini.unmask(document.body);
            mini.alert(_loginUserLanguageResource.requestFailed);
        }
    });
}

// ================================================================
// 报表单元树 - 右键菜单弹出前
// ================================================================
function onReportUnitTreeBeforeMenu(e) {
    var tree = mini.get('reportUnitList');
    var menu = e.sender;
    var node = tree ? tree.getSelectedNode() : null;

    if (!node || node.classes !== 1) {
        e.cancel = true;
        if (e.htmlEvent) e.htmlEvent.preventDefault();
        return;
    }

    var deleteText = _loginUserLanguageResource.deleteData;
    var el = document.getElementById('reportUnitTreeMenuDeleteText');
    if (el) el.textContent = deleteText;

    var deleteItem = mini.getbyName('delete', menu);
    if (deleteItem) {
        if (!editFlag) {
            deleteItem.disable();
        } else {
            deleteItem.enable();
        }
    }
}

// ================================================================
// 删除报表单元节点
// ================================================================
function deleteReportUnitNode(e) {
    var tree = mini.get('reportUnitList');
    var node = tree ? tree.getSelectedNode() : null;
    if (!node) return;

    var nodeId = node.id;

    mini.confirm(
        _loginUserLanguageResource.confirmDelete,
        _loginUserLanguageResource.confirm,
        function (action) {
            if (action === 'ok') {
                var deleteData = { delidslist: [nodeId] };
                SaveModbusProtocolReportUnitData(deleteData);
            }
        }
    );
}

// ================================================================
// 打开导出报表单元窗口
// ================================================================
function openExportReportUnitWindow() {
    var deviceTree = mini.get('deviceTypeTree');
    if (!deviceTree) {
        mini.alert(_loginUserLanguageResource.selectDeviceType);
        return;
    }
    var selectedNode = deviceTree.getSelectedNode();
    if (!selectedNode) {
        mini.alert(_loginUserLanguageResource.selectDeviceType);
        return;
    }

    var deviceTypeIds = selectedDeviceTypeId || '';

    mini.open({
        title: _loginUserLanguageResource.exportReportUnit,
        url: context + '/miniui-app/modules/driverConfig/exportReportUnitWindow.jsp',
        width: 420,
        height: 600,
        modal: true,
        allowResize: true,
        maxable: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;
            contentWindow.setData({
                deviceTypeIds: deviceTypeIds
            });
        }
    });
}

// ================================================================
// 打开导入报表单元窗口
// ================================================================
function openImportReportUnitWindow() {
    var deviceTree = mini.get('deviceTypeTree');
    if (!deviceTree) return;
    var selectedNode = deviceTree.getSelectedNode();
    if (!selectedNode) return;
    var deviceTypeId = selectedNode.deviceTypeId;
    var deviceTypeName = getNodePath(deviceTree, selectedNode);

    mini.open({
        title: _loginUserLanguageResource.importReportUnit,
        url: context + '/miniui-app/modules/driverConfig/importReportUnitWindow.jsp',
        width: '90%',
        height: '80%',
        modal: true,
        allowResize: true,
        maxable: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;
            contentWindow.setData({
                deviceTypeId: deviceTypeId,
                deviceTypeName: deviceTypeName
            });
            contentWindow.parent.refreshReportUnitList = function () {
                refreshReportUnitList();
            };
        }
    });
}

//================================================================
//采集报表配置
//================================================================
function loadAcqReportConfig(node) {
 if (!node || node.classes !== 1) return;
 var sub = mini.get('acqReportConfigSubTabs');
 if (!sub) return;
 var active = sub.getActiveTab();
 if (!active) return;
 _currentAcqReportSubTab = active.name;

 if (active.name === 'acqSingleWellReport') {
     createAcqSingleWellTemplateTable(node);
     createAcqSingleWellContentTable(node);
 } else if (active.name === 'acqAreaReport') {
     createAcqAreaTemplateTable(node);
     createAcqAreaContentTable(node);
 }
}

//---------- 1. 单井报表 - 模板表 ----------
function createAcqSingleWellTemplateTable(node) {
 if (singleWellRangeClasses2ReportTemplateJspreadsheetHelper != null) {
     if (singleWellRangeClasses2ReportTemplateJspreadsheetHelper.sheet != undefined) {
         singleWellRangeClasses2ReportTemplateJspreadsheetHelper.destroy();
     }
     singleWellRangeClasses2ReportTemplateJspreadsheetHelper = null;
 }

 var calculateType = node.calculateType || 0;
 var unitId = 0, unitName = node.text || '', classes = (node.classes != null) ? node.classes : 0;
 if (classes === 1) unitId = node.id;

 $.ajax({
     type: 'POST',
     url: context + '/acquisitionUnitManagerController/getClasses2ReportTemplateData',
     data: { classes: classes, unitId: unitId, reportType: 0 },
     dataType: 'json',
     success: function (result) {
         var titleEl = document.getElementById('acqSingleWellTemplateTitle');
         if (titleEl) {
             titleEl.innerText = (classes == 0)
                 ? (_loginUserLanguageResource.reportTemplate || 'Report Template')
                 : (unitName + '/' + (_loginUserLanguageResource.reportTemplate || 'Report Template'));
         }
         if (singleWellRangeClasses2ReportTemplateJspreadsheetHelper == null
             || singleWellRangeClasses2ReportTemplateJspreadsheetHelper.sheet == undefined) {
             singleWellRangeClasses2ReportTemplateJspreadsheetHelper = SingleWellRangeClasses2ReportTemplateJspreadsheetHelper.createNew('ReportUnitClasses2SingleWellRangeReportTemplateTableInfoDiv_id',result);
             singleWellRangeClasses2ReportTemplateJspreadsheetHelper.createTable();
         }
     },
     error: function () { mini.alert(_loginUserLanguageResource.ajaxError || 'AJAX Error'); }
 });
}

//---------- 2. 单井报表 - 内容表 ----------
function createAcqSingleWellContentTable(node) {
 if (singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper != null) {
     if (singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.sheet != undefined) {
         singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.destroy();
     }
     singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper = null;
 }

 var calculateType = node.calculateType || 0;
 var unitId = 0, unitName = node.text || '', classes = (node.classes != null) ? node.classes : 0;
 if (classes === 0) {
     if (node.children && node.children.length > 0) unitId = node.children[0].id;
 } else if (classes === 1) {
     unitId = node.id;
 }

 $.ajax({
     type: 'POST',
     url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
     data: { calculateType: calculateType, reportType: 0,
             unitId: unitId, templateCode: '', classes: classes, unitClasses: 2 },
     dataType: 'json',
     success: function (result) {
         var titleEl = document.getElementById('acqSingleWellContentTitle');
         if (titleEl) {
             titleEl.innerText = (classes == 0)
                 ? (_loginUserLanguageResource.deviceDailyReportContentConfig || 'Daily Report Content')
                 : (unitName + '/' + (_loginUserLanguageResource.deviceDailyReportContentConfig || 'Daily Report Content'));
         }
         if (singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper == null
             || singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.sheet == undefined) {
             singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper = SingleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.createNew('ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoDiv_id');
             _initContentHelperColumns(singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper, result, 0);
             singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.createTable(result.totalRoot);
         } else {
             singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.loadData(result.totalRoot);
         }
     },
     error: function () { mini.alert(_loginUserLanguageResource.ajaxError || 'AJAX Error'); }
 });
}

//---------- 3. 区域报表 - 模板表 ----------
function createAcqAreaTemplateTable(node) {
 if (productionReportTemplateClasses2JspreadsheetHelper != null) {
     if (productionReportTemplateClasses2JspreadsheetHelper.sheet != undefined) {
         productionReportTemplateClasses2JspreadsheetHelper.destroy();
     }
     productionReportTemplateClasses2JspreadsheetHelper = null;
 }

 var calculateType = node.calculateType || 0;
 var unitId = 0, unitName = node.text || '', classes = (node.classes != null) ? node.classes : 0;
 if (classes === 1) unitId = node.id;

 $.ajax({
     type: 'POST',
     url: context + '/acquisitionUnitManagerController/getClasses2ReportTemplateData',
     data: { classes: classes, unitId: unitId, reportType: 1 },
     dataType: 'json',
     success: function (result) {
         var titleEl = document.getElementById('acqAreaTemplateTitle');
         if (titleEl) {
             titleEl.innerText = (classes == 0)
                 ? (_loginUserLanguageResource.reportTemplate || 'Report Template')
                 : (unitName + '/' + (_loginUserLanguageResource.reportTemplate || 'Report Template'));
         }
         if (productionReportTemplateClasses2JspreadsheetHelper == null
             || productionReportTemplateClasses2JspreadsheetHelper.sheet == undefined) {
             productionReportTemplateClasses2JspreadsheetHelper = ProductionReportTemplateClasses2JspreadsheetHelper.createNew('ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoDiv_id',result);
             productionReportTemplateClasses2JspreadsheetHelper.createTable();
         }
     },
     error: function () { mini.alert(_loginUserLanguageResource.ajaxError || 'AJAX Error'); }
 });
}

//---------- 4. 区域报表 - 内容表 ----------
function createAcqAreaContentTable(node) {
 if (productionReportTemplateClasses2ContentJspreadsheetHelper != null) {
     if (productionReportTemplateClasses2ContentJspreadsheetHelper.sheet != undefined) {
         productionReportTemplateClasses2ContentJspreadsheetHelper.destroy();
     }
     productionReportTemplateClasses2ContentJspreadsheetHelper = null;
 }

 var calculateType = node.calculateType || 0;
 var unitId = 0, unitName = node.text || '', classes = (node.classes != null) ? node.classes : 0;
 if (classes === 0) {
     if (node.children && node.children.length > 0) unitId = node.children[0].id;
 } else if (classes === 1) {
     unitId = node.id;
 }

 $.ajax({
     type: 'POST',
     url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
     data: { calculateType: calculateType, reportType: 1,
             unitId: unitId, templateCode: '', classes: classes, unitClasses: 2 },
     dataType: 'json',
     success: function (result) {
         var titleEl = document.getElementById('acqAreaContentTitle');
         if (titleEl) {
             titleEl.innerText = (classes == 0)
                 ? (_loginUserLanguageResource.areaDailyReportContentConfig || 'Area Report Content')
                 : (unitName + '/' + (_loginUserLanguageResource.areaDailyReportContentConfig || 'Area Report Content'));
         }
         if (productionReportTemplateClasses2ContentJspreadsheetHelper == null
             || productionReportTemplateClasses2ContentJspreadsheetHelper.sheet == undefined) {
             productionReportTemplateClasses2ContentJspreadsheetHelper = ProductionReportTemplateClasses2ContentJspreadsheetHelper.createNew('ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoDiv_id');
             _initContentHelperColumns(productionReportTemplateClasses2ContentJspreadsheetHelper, result, 1);
             productionReportTemplateClasses2ContentJspreadsheetHelper.createTable(result.totalRoot);
         } else {
             productionReportTemplateClasses2ContentJspreadsheetHelper.loadData(result.totalRoot);
         }
     },
     error: function () { mini.alert(_loginUserLanguageResource.ajaxError || 'AJAX Error'); }
 });
}

//================================================================
//采集报表：单井报表 - 内容表
//================================================================
var SingleWellRangeClasses2ReportTemplateContentJspreadsheetHelper = {
    createNew: function (divid) { return _createReportTemplateContentJspreadsheetHelper(divid); }
};


//================================================================
//采集报表：区域报表 - 内容表
//列定义由 _initContentHelperColumns(helper, result, 1) 提供
//================================================================
var ProductionReportTemplateClasses2ContentJspreadsheetHelper = {
    createNew: function (divid) { return _createReportTemplateContentJspreadsheetHelper(divid); }
};