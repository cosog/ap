// ================================================================
// 报警单元配置模块
// ================================================================

// 全局 Helper 变量
var protocolConfigAlarmUnitPropertiesJspreadsheetHelper = null;
var protocolAlarmUnitConfigNumItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigEnumItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = null;

// 报警单元状态变量
var _currentAlarmProtocolNode = null;
var _currentAlarmUnitNode = null;
var _selectedAlarmUnitId = null;
var _selectedAlarmUnitClasses = null;

// 新增报警单元后高亮标记（由添加窗口设置）
var _newAlarmUnitObjectName = null;
var _newAlarmUnitObjectClasses = null;

function clearAlarmUnitRightSide() {
    safeDestroyJspreadsheetHelpers([
        'protocolConfigAlarmUnitPropertiesJspreadsheetHelper',
        'protocolAlarmUnitConfigNumItemsJspreadsheetHelper',
        'protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper',
        'protocolAlarmUnitConfigEnumItemsJspreadsheetHelper',
        'protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper',
        'protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper',
        'protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper'
    ]);

    clearContainers([
        'alarmUnitPropertiesContainer',
        'alarmFESTableDiv_id',
        'alarmCommTableDiv_id',
        'alarmRunTableDiv_id',
        'alarmNumericTableDiv_id',
        'alarmEnumTableDiv_id',
        'alarmSwitchTableDiv_id'
    ]);

    var enumGrid = mini.get('alarmEnumItemsGrid');
    if (enumGrid) enumGrid.setData([]);
    var switchGrid = mini.get('alarmSwitchItemsGrid');
    if (switchGrid) switchGrid.setData([]);

    var tabs = mini.get('alarmUnitRightTabs');
    if (tabs) {
        var propsTab  = tabs.getTab('props');
        var configTab = tabs.getTab('config');
        if (propsTab)  tabs.updateTab(propsTab,  { visible: false });
        if (configTab) tabs.updateTab(configTab, { visible: false });
    }

    _currentAlarmUnitNode = null;
    _selectedAlarmUnitId = null;
    _selectedAlarmUnitClasses = null;
}

function clearAlarmUnitListTree() {
    var tree = mini.get('alarmUnitList');
    if (tree) tree.setData([
        {
            "classes": 0,
            "text":  _loginUserLanguageResource.unitList,
            "deviceType": 0,
            "iconCls": "device",
            "expanded": true,
            "children": []
        }
    ]);
}

// ================================================================
// 1. 报警单元 - 协议树事件
// ================================================================

function onAlarmProtocolTreeBeforeLoad(e) {
    var params = e.params || {};
    if (selectedDeviceTypeId) {
        params.deviceTypeIds = selectedDeviceTypeId;
    }
    e.params = params;
}

function onAlarmProtocolTreeLoad(e) {
    var tree = e.sender;
    var root = tree.getRootNode();
    if (!root) return;

    var targetNode = null;

    if (_selectedProtocolTreeNodeCode) {
        function findNode(node) {
            if (node.code === _selectedProtocolTreeNodeCode && node.classes === 1) {
                targetNode = node;
                return true;
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    if (findNode(node.children[i])) return true;
                }
            }
            return false;
        }
        findNode(root);
    }

    if (!targetNode) {
        var protocolNodes = [];
        function collect(node) {
            if (node.children && node.children.length > 0) {
                for (var i = 0; i < node.children.length; i++) collect(node.children[i]);
            } else {
                if (node.classes == 1) protocolNodes.push(node);
            }
        }
        collect(root);
        if (protocolNodes.length > 0) targetNode = protocolNodes[0];
    }

    if (!targetNode) {
        _currentAlarmProtocolNode = null;
        _selectedProtocolTreeNodeCode = null;

        clearAlarmUnitListTree();
        clearAlarmUnitRightSide();
        return;
    }

    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

function onAlarmProtocolTreeSelect(e) {
    var node = e.node;
    _currentAlarmProtocolNode = node;
    if (node && node.classes === 1) {
        _selectedProtocolTreeNodeCode = node.code;
        _newAlarmUnitObjectName = null;
        _newAlarmUnitObjectClasses = null;
    }
    loadAlarmUnitList(node);
}

function loadAlarmUnitList(protocolNode) {
    var tree = mini.get('alarmUnitList');
    if (!tree) return;
    if (!tree.getUrl()) {
        tree.setUrl(context + '/acquisitionUnitManagerController/modbusProtocolAlarmUnitTreeData');
    }
    tree.load();
}

// ================================================================
// 2. 报警单元列表树事件
// ================================================================

function onAlarmUnitListBeforeLoad(e) {
    var params = e.params || {};
    if (_currentAlarmProtocolNode) {
        if (_currentAlarmProtocolNode.classes == 1) {
            params.protocol = _currentAlarmProtocolNode.code;
        } else {
            var protocolList = [];
            if (isNotVal(_currentAlarmProtocolNode.children)) {
                for (var i = 0; i < _currentAlarmProtocolNode.children.length; i++) {
                    protocolList.push(_currentAlarmProtocolNode.children[i].code);
                }
            }
            params.protocol = protocolList.join(",");
        }
    }
    e.params = params;
}

function onAlarmUnitListLoad(e) {
    var tree = e.sender;
    var root = tree.getRootNode();
    if (!root) return;

    var targetNode = null;

    // 1. 处理新增对象高亮（优先）
    if (_newAlarmUnitObjectName && _newAlarmUnitObjectClasses !== null) {
        function findNewNode(node) {
            if (node.text === _newAlarmUnitObjectName && node.classes === _newAlarmUnitObjectClasses) {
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
        if (targetNode) {
            _newAlarmUnitObjectName = null;
            _newAlarmUnitObjectClasses = null;
        }
    }

    // 2. 如果没有新增高亮，按记录的 ID 恢复
    if (!targetNode && _selectedAlarmUnitId && _selectedAlarmUnitClasses) {
        function findById(node) {
            if (node.id === _selectedAlarmUnitId && node.classes === _selectedAlarmUnitClasses) {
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

    // 3. 若都没有，选第一个报警单元（classes === 3）
    if (!targetNode) {
        function collect(node) {
            if (targetNode) return;
            if (node.children && node.children.length > 0) {
                for (var i = 0; i < node.children.length; i++) {
                    collect(node.children[i]);
                    if (targetNode) return;
                }
            } else {
                if (node.classes === 3) {
                    targetNode = node;
                }
            }
        }
        collect(root);
    }

    if (!targetNode) {
        clearAlarmUnitRightSide();
        return;
    }

    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

/**
 * 报警单元列表选中事件（清理重复代码）
 */
function onAlarmUnitListSelect(e) {
    var node = e.node;
    if (!node) return;
    _currentAlarmUnitNode = node;
    _selectedAlarmUnitId = node.id;
    _selectedAlarmUnitClasses = node.classes;

    var tabs = mini.get('alarmUnitRightTabs');
    if (!tabs) return;

    var propsTab = tabs.getTab('props');
    var configTab = tabs.getTab('config');
    if (!propsTab || !configTab) return;

    var classes = node.classes;

    // 根/协议节点：隐藏所有
    if (classes === 0 || classes === 1) {
        tabs.updateTab(propsTab, { visible: false });
        tabs.updateTab(configTab, { visible: false });
        return;
    }

    // 报警单元（classes === 3）：显示两个 Tab
    if (classes === 3) {
        tabs.updateTab(propsTab, { visible: true });
        tabs.updateTab(configTab, { visible: true });

        // 默认激活配置 Tab，与 ExtJS 一致
        var active = tabs.getActiveTab();
        if (!active) {
            tabs.activeTab('config');
        } else if (active.name === 'props') {
            loadAlarmUnitProperties(node);
        } else {
            loadAlarmUnitConfig(node);
        }
    }
}

// ================================================================
// 3. Tab 切换事件
// ================================================================

function onAlarmUnitDetailTabChanged(e) {
    if (isInitializing) return;
    if (!_currentAlarmUnitNode) return;
    var tabs = e.sender;
    var active = tabs.getActiveTab();
    if (!active) return;
    var tabName = active.name; // 'props' 或 'config'
    if (tabName === 'props') {
        loadAlarmUnitProperties(_currentAlarmUnitNode);
    } else if (tabName === 'config') {
        loadAlarmUnitConfig(_currentAlarmUnitNode);
    }
}

function onAlarmConfigSubTabChanged(e) {
    if (isInitializing) return;
    if (!_currentAlarmUnitNode) return;
    var tabs = e.sender;
    var active = tabs.getActiveTab();
    if (!active) return;
    loadAlarmUnitConfig(_currentAlarmUnitNode);
}

// ================================================================
// 4. 加载报警单元属性（完整实现）
// ================================================================
function loadAlarmUnitProperties(node) {
    var container = document.getElementById('alarmUnitPropertiesContainer');
    if (!container) return;

    if (protocolConfigAlarmUnitPropertiesJspreadsheetHelper) {
        protocolConfigAlarmUnitPropertiesJspreadsheetHelper.destroy();
        protocolConfigAlarmUnitPropertiesJspreadsheetHelper = null;
    }

    var root = [];
    var classes = node.classes;
    if (classes === 0) {
        root.push({ id: 1, title: _loginUserLanguageResource.rootNode, value: _loginUserLanguageResource.unitList });
    } else if (classes === 1) {
        root.push({ id: 1, title: _loginUserLanguageResource.protocolName, value: node.text });
    } else if (classes === 3) {
        root.push({ id: 1, title: _loginUserLanguageResource.unitName, value: node.text || '' });
        root.push({ id: 2, title: _loginUserLanguageResource.calculationType, value: node.calculateTypeName });
        root.push({ id: 3, title: _loginUserLanguageResource.sequenceNumber, value: node.sort });
        root.push({ id: 4, title: _loginUserLanguageResource.remark, value: node.remark });
    }

    protocolConfigAlarmUnitPropertiesJspreadsheetHelper = ProtocolConfigAlarmUnitPropertiesJspreadsheetHelper.createNew('alarmUnitPropertiesContainer');
    protocolConfigAlarmUnitPropertiesJspreadsheetHelper.classes = classes;
    protocolConfigAlarmUnitPropertiesJspreadsheetHelper.createTable(root);
}

// 5. 加载报警单元配置（按激活的报警类型子标签分发）
// ================================================================
function loadAlarmUnitConfig(node) {
    if (!node || node.classes !== 3) return;

    var subTabs = mini.get('alarmConfigSubTabs');
    if (!subTabs) return;

    var activeSub = subTabs.getActiveTab();
    if (!activeSub) return;
    var subName = activeSub.name; // fes / comm / run / numeric / enum / switching

    var protocol = node.protocol || '';
    var classes = node.classes || 3;
    var code = node.code || '';
    var calculateType = node.calculateType !== undefined ? node.calculateType : 0;

    switch (subName) {
        case 'fes':
            loadAlarmFESConfig(protocol, classes, code, calculateType);
            break;
        case 'comm':
            loadAlarmCommConfig(protocol, classes, code);
            break;
        case 'run':
            loadAlarmRunConfig(protocol, classes, code);
            break;
        case 'numeric':
            loadAlarmNumericConfig(protocol, classes, code, calculateType);
            break;
        case 'enum':
            loadAlarmEnumConfig(protocol, classes, code, calculateType);
            break;
        case 'switching':
            loadAlarmSwitchConfig(protocol, classes, code, calculateType);
            break;
    }
}

// ================================================================
// 6. 各报警类型配置加载
// ================================================================
function loadAlarmFESConfig(protocolCode, classes, code, calculateType) {
    var helper = protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper;
    if (helper) { helper.destroy(); protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = null; }
    var container = document.getElementById('alarmFESTableDiv_id');
    if (!container) return;
    var mask = mini.mask({ el: 'alarmFESTableDiv_id', html: _loginUserLanguageResource.loadingData });
    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getModbusProtocolFESDiagramConditionsAlarmItemsConfigData',
        data: { protocolCode: protocolCode, classes: classes, code: code, calculateType: calculateType },
        dataType: 'json',
        success: function(result) {
            mini.unmask('alarmFESTableDiv_id');
            var data = result.totalRoot || [];
            protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = ProtocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.createNew('alarmFESTableDiv_id');
            protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.classes = classes;
            protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.createTable(data);
        },
        error: function() { mini.unmask('alarmFESTableDiv_id'); mini.alert(_loginUserLanguageResource.requestFailed); }
    });
}

function loadAlarmCommConfig(protocolName, classes, code) {
    var helper = protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper;
    if (helper) { helper.destroy(); protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = null; }
    var container = document.getElementById('alarmCommTableDiv_id');
    if (!container) return;
    var mask = mini.mask({ el: 'alarmCommTableDiv_id', html: _loginUserLanguageResource.loadingData });
    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getModbusProtocolCommStatusAlarmItemsConfigData',
        data: { protocolName: protocolName, classes: classes, code: code },
        dataType: 'json',
        success: function(result) {
            mini.unmask('alarmCommTableDiv_id');
            var data = result.totalRoot || [];
            protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = ProtocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.createNew('alarmCommTableDiv_id');
            protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.classes = classes;
            protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.createTable(data);
        },
        error: function() { mini.unmask('alarmCommTableDiv_id'); mini.alert(_loginUserLanguageResource.requestFailed); }
    });
}

function loadAlarmRunConfig(protocolName, classes, code) {
    var helper = protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper;
    if (helper) { helper.destroy(); protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = null; }
    var container = document.getElementById('alarmRunTableDiv_id');
    if (!container) return;
    var mask = mini.mask({ el: 'alarmRunTableDiv_id', html: _loginUserLanguageResource.loadingData });
    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getModbusProtocolRunStatusAlarmItemsConfigData',
        data: { protocolName: protocolName, classes: classes, code: code },
        dataType: 'json',
        success: function(result) {
            mini.unmask('alarmRunTableDiv_id');
            var data = result.totalRoot || [];
            protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = ProtocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.createNew('alarmRunTableDiv_id');
            protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.classes = classes;
            protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.createTable(data);
        },
        error: function() { mini.unmask('alarmRunTableDiv_id'); mini.alert(_loginUserLanguageResource.requestFailed); }
    });
}

function loadAlarmNumericConfig(protocolCode, classes, code, calculateType) {
    var helper = protocolAlarmUnitConfigNumItemsJspreadsheetHelper;
    if (helper) { helper.destroy(); protocolAlarmUnitConfigNumItemsJspreadsheetHelper = null; }
    var container = document.getElementById('alarmNumericTableDiv_id');
    if (!container) return;
    var mask = mini.mask({ el: 'alarmNumericTableDiv_id', html: _loginUserLanguageResource.loadingData });
    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getModbusProtocolNumAlarmItemsConfigData',
        data: { protocolCode: protocolCode, classes: classes, code: code, calculateType: calculateType },
        dataType: 'json',
        success: function(result) {
            mini.unmask('alarmNumericTableDiv_id');
            var data = result.totalRoot || [];
            protocolAlarmUnitConfigNumItemsJspreadsheetHelper = ProtocolAlarmUnitConfigNumItemsJspreadsheetHelper.createNew('alarmNumericTableDiv_id');
            protocolAlarmUnitConfigNumItemsJspreadsheetHelper.classes = classes;
            protocolAlarmUnitConfigNumItemsJspreadsheetHelper.createTable(data);
        },
        error: function() { mini.unmask('alarmNumericTableDiv_id'); mini.alert(_loginUserLanguageResource.requestFailed); }
    });
}

function loadAlarmEnumConfig(protocolCode, classes, unitCode, itemAddr, itemHighLowByte, itemTitle, itemCode) {
	// 1. 加载上方列表（枚举量项）
    loadAlarmEnumOrSwitchItemsGrid('enum', protocolCode,unitCode, 1, function() {
        // 2. 选中行后加载下方 Jspreadsheet 由 grid 选中事件处理
    });
}
function loadAlarmSwitchConfig(protocolCode, classes, unitCode, itemAddr, itemHighLowByte, itemTitle, itemCode) {
	loadAlarmEnumOrSwitchItemsGrid('switch', protocolCode,unitCode, 0, function() {
        // 详情由 grid 选中事件处理
    });
}

/**
 * 加载枚举量/开关量列表（上方 mini-datagrid）
 * @param {string} type 'enum' | 'switch'
 * @param {string} protocolCode 协议编码
 * @param {number} resolutionMode 1（枚举量）/ 0（开关量）
 * @param {function} callback 加载完成后的回调
 */
function loadAlarmEnumOrSwitchItemsGrid(type, protocolCode, unitCode, resolutionMode, callback) {
    var gridId = (type === 'enum') ? 'alarmEnumItemsGrid' : 'alarmSwitchItemsGrid';
    var grid = mini.get(gridId);
    if (!grid) return;

    // ★ 每次调用都更新参数，供事件处理器读取（不重新绑定事件）
    grid._alarmType = type;
    grid._alarmProtocolCode = protocolCode;
    grid._alarmUnitCode = unitCode;
    grid._alarmResolutionMode = resolutionMode;

    // ★ 只在首次调用时绑定事件，避免重复绑定
    if (!grid._alarmEventsBound) {
        grid._alarmEventsBound = true;

        // 设置 URL 和基础属性
        grid.setUrl(context + '/acquisitionUnitManagerController/getProtocolEnumOrSwitchItemsConfigData');
        grid.set({
            idField: 'id',
            dataField: 'totalRoot',
            totalField: 'totalCount',
            showPager: false,
            style: 'width:100%;height:100%;'
        });

        // load 事件：动态设置列 + 默认选中第一行
        grid.on('load', function(e) {
            var rawData = e.result;
            var data = e.data;
            var columnsData = (rawData && rawData.columns) ? rawData.columns : [];
            if (columnsData.length > 0) {
                grid.setColumns(convertToMiniuiColumns(columnsData));
            }
            // 默认选中第一行（会触发 selectionchanged，进而加载下方详情）
            if (data && data.length > 0) {
                grid.select(0);
            }
        });

        // selectionchanged：根据当前参数加载下方详情
        grid.on('selectionchanged', function(e) {
            var records = grid.getSelecteds();
            if (!records || records.length === 0) return;
            var record = records[0];

            // ★ 从 grid 上读当前参数（每次调用 loadAlarmEnumOrSwitchItemsGrid 时已被更新）
            var curType = grid._alarmType;
            var curProtocolCode = grid._alarmProtocolCode;
            var curUnitCode = grid._alarmUnitCode;

            if (curType === 'enum') {
                loadAlarmEnumItemsDetail(curProtocolCode, 1, curUnitCode, record);
            } else {
                loadAlarmSwitchItemsDetail(curProtocolCode, 0, curUnitCode, record);
            }
        });

        // beforeload：从 grid 上读参数注入请求
        grid.on('beforeload', function(e) {
            var params = e.params || {};
            params.protocolCode = grid._alarmProtocolCode;
            params.resolutionMode = grid._alarmResolutionMode;
            e.params = params;
        });
    }

    // ★ 触发加载（此时参数已更新，事件处理器读到的就是最新参数）
    grid.load();
}

/**
 * 将 ExtJS 的 columns 数据转成 miniui datagrid 的列
 */
function convertToMiniuiColumns(columnsData) {
    var cols = [];
    for (var i = 0; i < columnsData.length; i++) {
        var c = columnsData[i];
        var col = {
            field: c.dataIndex,
            header: c.header,
            headerAlign: 'center',
            align: 'center'
        };
        if (c.width) col.width = c.width;
        if (c.hidden) col.visible = false;
        
        if (col.field === 'id') {
            col.type = 'indexcolumn';
            col.width = 50;
            col.header = _loginUserLanguageResource.idx;
            delete col.field;
        }
        
        cols.push(col);
    }
    return cols;
}

/**
 * 加载枚举量报警详情（下方 Jspreadsheet）
 */
function loadAlarmEnumItemsDetail(protocolCode, resolutionMode, unitCode, record) {
    var helper = protocolAlarmUnitConfigEnumItemsJspreadsheetHelper;
    if (helper) { helper.destroy(); protocolAlarmUnitConfigEnumItemsJspreadsheetHelper = null; }
    var container = document.getElementById('alarmEnumTableDiv_id');
    if (!container) return;
    var itemAddr = record.addr || '';
    var itemHighLowByte = record.highLowByte || '';
    var itemTitle = record.title || '';
    var itemCode = record.itemCode || '';
    var mask = mini.mask({ el: 'alarmEnumTableDiv_id', html: _loginUserLanguageResource.loadingData });
    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getModbusProtocolEnumAlarmItemsConfigData',
        data: {
            protocolCode: protocolCode, classes: 3, unitCode: unitCode,
            itemAddr: itemAddr, itemHighLowByte: itemHighLowByte,
            itemResolutionMode: resolutionMode, itemTitle: itemTitle, itemCode: itemCode
        },
        dataType: 'json',
        success: function(result) {
            mini.unmask('alarmEnumTableDiv_id');
            var data = result.totalRoot || [];
            protocolAlarmUnitConfigEnumItemsJspreadsheetHelper = ProtocolAlarmUnitConfigEnumItemsJspreadsheetHelper.createNew('alarmEnumTableDiv_id');
            protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.classes = 3;
            protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.createTable(data);
        },
        error: function() { mini.unmask('alarmEnumTableDiv_id'); mini.alert(_loginUserLanguageResource.requestFailed); }
    });
}

function loadAlarmSwitchItemsDetail(protocolCode, resolutionMode, unitCode, record) {
    var helper = protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper;
    if (helper) { helper.destroy(); protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = null; }
    var container = document.getElementById('alarmSwitchTableDiv_id');
    if (!container) return;
    var itemAddr = record.addr || '';
    var itemHighLowByte = record.highLowByte || '';
    var itemTitle = record.title || '';
    var itemCode = record.itemCode || '';
    var mask = mini.mask({ el: 'alarmSwitchTableDiv_id', html: _loginUserLanguageResource.loadingData });
    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/getModbusProtocolEnumAlarmItemsConfigData',
        data: {
            protocolCode: protocolCode, classes: 3, unitCode: unitCode,
            itemAddr: itemAddr, itemHighLowByte: itemHighLowByte,
            itemResolutionMode: resolutionMode, itemTitle: itemTitle, itemCode: itemCode
        },
        dataType: 'json',
        success: function(result) {
            mini.unmask('alarmSwitchTableDiv_id');
            var data = result.totalRoot || [];
            protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = ProtocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.createNew('alarmSwitchTableDiv_id');
            protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.classes = 3;
            protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.createTable(data);
        },
        error: function() { mini.unmask('alarmSwitchTableDiv_id'); mini.alert(_loginUserLanguageResource.requestFailed); }
    });
}

//================================================================
// 报警单元 Jspreadsheet Helper（数值/工况/通信/运行/枚举/开关）
//================================================================
function _alarmVal(v) { return (v === null || v === undefined) ? '' : v; }

function _alarmCreateUnitJspreadsheetHelper(options) {
    var helper = {};
    helper.divid = options.divid;
    helper.sheet = null;
    helper.classes = null;
    helper.extraData = [];
    helper.columns = options.columns;
    helper.readOnlyEnd = options.readOnlyEnd || 0;
    helper.fields = options.fields;
    helper.extraKeys = options.extraKeys || [];
    helper.emailCols = options.emailCols || [];
    helper.validateRules = options.validate || {};
    helper._resizeTimer = null;
    helper._styleTimer = null;

    helper.isTruthy = function(v) { return v === true || v === 1 || v === '1' || v === 'true'; };
    helper.isEmailEnabled = function() {
        return (typeof emailEnable !== 'undefined') && (emailEnable === true || emailEnable === 1 || emailEnable === '1' || emailEnable === 'true');
    };
    helper.readEditFlag = function() {
        return (typeof editFlag !== 'undefined') && (editFlag === true || editFlag === 1 || editFlag === '1');
    };
    helper.isEditMode = function() { return helper.readEditFlag() && helper.classes == 3; };

    helper.to2DArray = function(data) {
        data = data || [];
        helper.extraData = data.map(function(row) {
            row = row || {};
            var extra = {};
            for (var i = 0; i < helper.extraKeys.length; i++) extra[helper.extraKeys[i]] = row[helper.extraKeys[i]];
            extra.id = row.id;
            if (options.extraOf) options.extraOf(extra, row);
            return extra;
        });
        return data.map(function(row) {
            row = row || {};
            var out = [];
            for (var i = 0; i < helper.fields.length; i++) {
                var f = helper.fields[i];
                out.push(f === 'checked' ? (row.checked ? 1 : 0) : _alarmVal(row[f]));
            }
            return out;
        });
    };

    helper.getData = function() {
        if (!helper.sheet) return [];
        return helper.sheet.getData().map(function(row, i) {
            var item = {};
            var extra = helper.extraData[i] || {};
            for (var j = 0; j < helper.fields.length; j++) {
                var f = helper.fields[j];
                item[f] = (f === 'checked') ? helper.isTruthy(row[j]) : row[j];
            }
            for (var k = 0; k < helper.extraKeys.length; k++) item[helper.extraKeys[k]] = extra[helper.extraKeys[k]];
            item.id = extra.id;
            if (options.dataOf) options.dataOf(item, extra);
            return item;
        });
    };

    helper.buildColumns = function() {
        var cols = [];
        var emailOn = helper.isEmailEnabled();
        for (var i = 0; i < options.columns.length; i++) {
            var c = {};
            for (var k in options.columns[i]) c[k] = options.columns[i][k];
            if (helper.emailCols.indexOf(i) >= 0 && !emailOn) c.type = 'hidden';
            c.readOnly = !helper.isEditMode() || (i >= 1 && i <= helper.readOnlyEnd);
            cols.push(c);
        }
        return cols;
    };

    helper.isCellEditable = function(x, y) {
        if (!helper.isEditMode()) return false;
        if (x === 0) return true;
        if (x >= 1 && x <= helper.readOnlyEnd) return false;
        if (!helper.isEmailEnabled() && helper.emailCols.indexOf(x) >= 0) return false;
        return true;
    };

    helper.applyStyles = function() {
        if (helper._styleTimer) clearTimeout(helper._styleTimer);
        helper._styleTimer = setTimeout(function() {
            helper._styleTimer = null;
            if (!helper.sheet) return;
            var rows = helper.sheet.getData();
            var emailOn = helper.isEmailEnabled();
            for (var r = 0; r < rows.length; r++) {
                for (var c = 0; c < helper.fields.length; c++) {
                    if (!emailOn && helper.emailCols.indexOf(c) >= 0) continue;
                    var td = helper.sheet.getCell(c, r);
                    if (!td) continue;
                    var editable = helper.isCellEditable(c, r);
                    td.style.setProperty('color', '#000000', 'important');
                    td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                    td.style.textAlign = 'center';
                    td.style.whiteSpace = 'nowrap';
                    td.style.overflow = 'hidden';
                    td.style.textOverflow = 'ellipsis';
                    var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                    if (chk) chk.disabled = !editable;
                    if (editable) {
                        if (td.classList) td.classList.remove('readonly');
                        td.ondblclick = null;
                    } else {
                        if (td.classList) td.classList.add('readonly');
                        td.ondblclick = function(e) {
                            e = e || window.event;
                            if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                            if (e.preventDefault) e.preventDefault();
                            return false;
                        };
                    }
                }
            }
        }, 50);
    };

    helper.validateCell = function(x, y, value) {
        var rule = helper.validateRules[x];
        if (!rule) return;
        setTimeout(function() {
            if (rule === 'num') jspreadsheetDataCheck_Num(value, function() {}, y, x, helper);
            else if (rule === 'numNullable') jspreadsheetDataCheck_Num_Nullable(value, function() {}, y, x, helper);
            else if (rule === 'notNull') jspreadsheetDataCheck_NotNull(value, function() {}, y, x, helper);
        }, 90);
    };

    helper.resizeColumnsToFit = function(instance) {
        jspFitColumns(helper, instance || helper.sheet, { fixed: { 0: true, 1: true }, minWidth: 60 });
    };

    helper.createTable = function(data) {
        $('#' + helper.divid).empty();
        var element = document.getElementById(helper.divid);
        if (!element) return;
        var sheetData = helper.to2DArray(data);
        var cols = [];
        var emailEnabled = helper.isEmailEnabled();
        for (var i = 0; i < helper.columns.length; i++) {
            var c = {};
            for (var k in helper.columns[i]) c[k] = helper.columns[i][k];
            if (helper.emailCols.indexOf(i) >= 0 && !emailEnabled) c.type = 'hidden';
            if (i === 0) c.readOnly = !helper.isEditMode();
            else if (i >= 1 && i <= helper.readOnlyEnd) c.readOnly = true;
            else c.readOnly = !helper.isEditMode();
            cols.push(c);
        }
        if (options.sourceOf) options.sourceOf(helper, cols);

        var worksheets = jspreadsheet(element, {
            tableOverflow: true,
            tableWidth: '100%',
            contextMenu: false,
            onload: function() {
                helper.sheet = worksheets[0];
                if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                helper.applyStyles();
                helper.resizeColumnsToFit(worksheets[0]);
            },
            onbeforechange: function(instance, cell, x, y, value) {
                x = parseInt(x, 10); y = parseInt(y, 10);
                var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                if (oldValue === null || oldValue === undefined) oldValue = '';
                if (!helper.isEditMode()) return oldValue;
                if (!helper.isCellEditable(x, y)) return oldValue;
                var col = helper.columns[x] || {};
                if (col.type === 'dropdown' && col.source && col.source.length > 0 && col.source.indexOf('' + value) < 0) return oldValue;
                return;
            },
            onchange: function(instance, cell, x, y, value) {
                x = parseInt(x, 10);
                helper.applyStyles();
                if (helper.validateRules[x]) helper.validateRules[x](value, helper, x, y);
                if (options.onChange) options.onChange(helper, x, y, value);
            },
            onsort: function(instance, column, order, rows) {
                if (!rows || !helper.extraData) return;
                var next = [];
                for (var i = 0; i < rows.length; i++) next.push(helper.extraData[rows[i]]);
                helper.extraData = next;
                helper.applyStyles();
            },
            worksheets: [{
                data: sheetData,
                columns: cols,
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
        if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        jspAttachProtocolSheet(helper, element, worksheets[0], null);
        helper.applyStyles();
        helper.resizeColumnsToFit(helper.sheet);
    };

    helper.setData = function(data) {
        if (helper.sheet) {
            helper.sheet.setData(helper.to2DArray(data));
            helper.applyStyles();
        } else {
            helper.createTable(data);
        }
    };

    helper.destroy = function() {
        jspUnbindResize(helper);
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        if (helper._styleTimer) clearTimeout(helper._styleTimer);
        if (helper.sheet) {
            jspreadsheet.destroy(helper.sheet);
            helper.sheet = null;
        }
    };

    return helper;
}

var ProtocolConfigAlarmUnitPropertiesJspreadsheetHelper = {
    createNew: function(divid) {
        var R = _loginUserLanguageResource;
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.extraData = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.readEditFlag = function() {
            return (typeof editFlag !== 'undefined') && (editFlag === true || editFlag === 1 || editFlag === '1');
        };
        helper.isEditMode = function() { return helper.readEditFlag() && helper.classes == 3; };
        helper.getSelectOptions = function() { return [R.nothing, R.SRPCalculate, R.PCPCalculate]; };

        helper.to2DArray = function(data) {
            data = data || [];
            helper.extraData = data.map(function(row) {
                row = row || {};
                return { id: row.id, title: row.title, value: row.value };
            });
            return data.map(function(row) {
                row = row || {};
                return [row.id, row.title, _alarmVal(row.value)];
            });
        };

        helper.getData = function() {
            return helper.sheet ? helper.sheet.getData() : [];
        };

        helper.isValueEditable = function(x, y) {
            return helper.isEditMode() && x === 2 && y >= 0 && y <= 3;
        };

        helper.isValueValid = function(x, y, value) {
            if (!helper.isValueEditable(x, y)) return false;
            var text = (value === null || value === undefined) ? '' : String(value);
            if (y === 0) return text.replace(/^\s+|\s+$/g, '') !== '';
            if (y === 1) return helper.getSelectOptions().indexOf(text) >= 0;
            if (y === 2) return text.replace(/^\s+|\s+$/g, '') === '' || !isNaN(text);
            return true;
        };

        helper.applyStyles = function() {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function() {
                helper._styleTimer = null;
                if (!helper.sheet) return;
                var data = helper.sheet.getData();
                for (var r = 0; r < data.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        var editable = helper.isValueEditable(c, r);
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                        td.style.textAlign = 'center';
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';
                        if (editable) {
                            if (td.classList) td.classList.remove('readonly');
                            td.ondblclick = null;
                        } else {
                            if (td.classList) td.classList.add('readonly');
                            td.ondblclick = function(e) {
                                e = e || window.event;
                                if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                if (e.preventDefault) e.preventDefault();
                                return false;
                            };
                        }
                    }
                }
            }, 50);
        };

        helper.resizeColumnsToFit = function(instance) {
            jspFitColumns(helper, instance || helper.sheet, { fixed: { 0: true, 1: true }, minWidth: 100 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var sheetData = helper.to2DArray(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onbeforechange: function(instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!helper.isValueValid(x, y, value)) return oldValue;
                    return;
                },
                onchange: function(instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    helper.applyStyles();
                    if (!helper.isEditMode() || x !== 2) return;
                    if (y === 0) jspreadsheetDataCheck_NotNull(value, function() {}, y, x, helper);
                    else if (y === 2) jspreadsheetDataCheck_Num_Nullable(value, function() {}, y, x, helper);
                },
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0]);
                },
                worksheets: [{
                    data: sheetData,
                    columns: [
                        { type: 'hidden', title: R.idx, width: 80, readOnly: true, align: 'center' },
                        { type: 'text', title: R.variable, width: 200, readOnly: true, align: 'center' },
                        {
                            type: 'text',
                            title: R.value,
                            width: 400,
                            align: 'center',
                            readOnly: true,
                            render: function(td, value, x, y, worksheet) {
                                if (helper.isEditMode() && x === 2 && y === 1) {
                                    td.innerHTML = '';
                                    td.style.padding = '0';
                                    var select = document.createElement('select');
                                    select.style.width = '100%';
                                    select.style.height = '100%';
                                    select.style.border = 'none';
                                    select.style.outline = 'none';
                                    select.style.backgroundColor = 'transparent';
                                    select.style.boxSizing = 'border-box';
                                    select.style.fontSize = '13px';
                                    select.style.textAlign = 'center';
                                    select.style.textAlignLast = 'center';
                                    select.style.cursor = 'pointer';
                                    select.style.color = '#000000';
                                    var options = helper.getSelectOptions();
                                    for (var i = 0; i < options.length; i++) {
                                        var option = document.createElement('option');
                                        option.value = options[i];
                                        option.text = options[i];
                                        if (options[i] === value) option.selected = true;
                                        select.appendChild(option);
                                    }
                                    select.onchange = function() { worksheet.setValueFromCoords(x, y, this.value, true); };
                                    select.onmousedown = function(e) { if (e && e.stopPropagation) e.stopPropagation(); };
                                    select.onclick = function(e) { if (e && e.stopPropagation) e.stopPropagation(); };
                                    td.appendChild(select);
                                    return;
                                }
                                td.innerHTML = (value === null || value === undefined) ? '' : value;
                            }
                        }
                    ],
                    defaultRowHeight: 23,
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
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.destroy = function() {
            jspUnbindResize(helper);
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };

        return helper;
    }
};

function _alarmNum(value, helper, x, y) { jspreadsheetDataCheck_Num(value, function() {}, y, x, helper); }
function _alarmNumNullable(value, helper, x, y) { jspreadsheetDataCheck_Num_Nullable(value, function() {}, y, x, helper); }

var ProtocolAlarmUnitConfigNumItemsJspreadsheetHelper = {
    createNew: function(divid) {
        var R = _loginUserLanguageResource;
        var levels = [R.normal, R.alarmLevel1, R.alarmLevel2, R.alarmLevel3];
        var yesno = [R.yes, R.no];
        return _alarmCreateUnitJspreadsheetHelper({
            divid: divid, readOnlyEnd: 4,
            fields: ['checked','id','title','unit','dataSource','upperLimit','lowerLimit','hystersis','delay','retriggerTime','alarmLevel','isSendMessage','isSendMail'],
            extraKeys: ['addr','code','type'],
            emailCols: [11,12],
            validate: { 5: _alarmNumNullable, 6: _alarmNumNullable, 7: _alarmNumNullable, 8: _alarmNumNullable, 9: _alarmNumNullable },
            columns: [
                { type: 'checkbox', title: ' ', width: 40 },
                { type: 'text', title: R.idx, width: 50 },
                { type: 'text', title: R.name, width: 140 },
                { type: 'text', title: R.unit, width: 80 },
                { type: 'text', title: R.dataSource, width: 80 },
                { type: 'text', title: R.upperLimit, width: 80 },
                { type: 'text', title: R.lowerLimit, width: 80 },
                { type: 'text', title: R.hystersis, width: 80 },
                { type: 'text', title: R.delay + '(s)', width: 100 },
                { type: 'text', title: R.retriggerTime + '(s)', width: 100 },
                { type: 'dropdown', title: R.alarmLevel, width: 100, source: levels },
                { type: 'dropdown', title: R.isSendMessage, width: 100, source: yesno },
                { type: 'dropdown', title: R.isSendEmail, width: 100, source: yesno }
            ]
        });
    }
};

var ProtocolAlarmUnitConfigEnumItemsJspreadsheetHelper = {
    createNew: function(divid) {
        var R = _loginUserLanguageResource;
        return _alarmCreateUnitJspreadsheetHelper({
            divid: divid, readOnlyEnd: 3,
            fields: ['checked','id','value','meaning','delay','retriggerTime','alarmLevel','isSendMessage','isSendMail'],
            extraKeys: [],
            emailCols: [7,8],
            validate: { 2: _alarmNum, 4: _alarmNumNullable, 5: _alarmNumNullable },
            columns: [
                { type: 'checkbox', title: ' ', width: 40 },
                { type: 'text', title: R.idx, width: 50 },
                { type: 'text', title: R.value, width: 50 },
                { type: 'text', title: R.meaning, width: 120 },
                { type: 'text', title: R.delay + '(s)', width: 100 },
                { type: 'text', title: R.retriggerTime + '(s)', width: 100 },
                { type: 'dropdown', title: R.alarmLevel, width: 120, source: [R.normal, R.alarmLevel1, R.alarmLevel2, R.alarmLevel3] },
                { type: 'dropdown', title: R.isSendMessage, width: 120, source: [R.yes, R.no] },
                { type: 'dropdown', title: R.isSendEmail, width: 120, source: [R.yes, R.no] }
            ]
        });
    }
};

var ProtocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = {
    createNew: function(divid) {
        var R = _loginUserLanguageResource;
        return _alarmCreateUnitJspreadsheetHelper({
            divid: divid, readOnlyEnd: 3,
            fields: ['checked','id','bitIndex','meaning','value','delay','retriggerTime','alarmLevel','isSendMessage','isSendMail'],
            extraKeys: ['status0','status1'],
            emailCols: [8,9],
            validate: { 2: _alarmNum, 5: _alarmNumNullable, 6: _alarmNumNullable },
            extraOf: function(extra, row) { extra.allOptions = []; },
            sourceOf: function(helper, cols) {
                // 全量选项：仅用于渲染器把单元格值匹配成文字，避免已选值显示空白
                var list = [];
                helper.extraData.forEach(function(item) {
                    var s1 = item.status1 ? String(item.status1).trim() : '';
                    var s0 = item.status0 ? String(item.status0).trim() : '';
                    if (s1 !== '' && list.indexOf(s1) < 0) list.push(s1);
                    if (s0 !== '' && list.indexOf(s0) < 0) list.push(s0);
                });
                cols[4].source = list;
                // 双击时只展示当前行的 status0/status1，与 ExtJS 版 getDropdownFilter 保持一致
                cols[4].filter = function(instance, cell, column, row, source) {
                    var extra = helper.extraData[row] || {};
                    var options = [];
                    var s1 = extra.status1 ? String(extra.status1).trim() : '';
                    var s0 = extra.status0 ? String(extra.status0).trim() : '';
                    if (s1 !== '' && s1 !== '&nbsp;') options.push(s1);
                    if (s0 !== '' && s0 !== '&nbsp;') options.push(s0);
                    return options;
                };
            },
            columns: [
                { type: 'checkbox', title: ' ', width: 40 },
                { type: 'text', title: R.idx, width: 50 },
                { type: 'text', title: R.bit, width: 50 },
                { type: 'text', title: R.meaning, width: 120 },
                { type: 'dropdown', title: R.switchItemAlarmValue, width: 150, source: [] },
                { type: 'text', title: R.delay + '(s)', width: 100 },
                { type: 'text', title: R.retriggerTime + '(s)', width: 100 },
                { type: 'dropdown', title: R.alarmLevel, width: 120, source: [R.normal, R.alarmLevel1, R.alarmLevel2, R.alarmLevel3] },
                { type: 'dropdown', title: R.isSendMessage, width: 120, source: [R.yes, R.no] },
                { type: 'dropdown', title: R.isSendEmail, width: 120, source: [R.yes, R.no] }
            ],
            onChange: function(helper, x) { if (x === 4) helper.applyStyles(); }
        });
    }
};

function _alarmSimpleHelper(divid, withCodeValue, withCodeOnly) {
    var R = _loginUserLanguageResource;
    var fields = withCodeOnly
        ? ['checked','id','title','delay','retriggerTime','alarmLevel','isSendMessage','isSendMail']
        : ['checked','id','title','delay','retriggerTime','alarmLevel','isSendMessage','isSendMail'];
    var extraKeys = withCodeOnly ? ['code'] : ['code','value'];
    return _alarmCreateUnitJspreadsheetHelper({
        divid: divid, readOnlyEnd: 2,
        fields: fields,
        extraKeys: extraKeys,
        emailCols: [6,7],
        validate: { 3: _alarmNumNullable, 4: _alarmNumNullable },
        dataOf: withCodeOnly ? function(item, extra) { item.value = extra.code; } : null,
        columns: [
            { type: 'checkbox', title: ' ', width: 40 },
            { type: 'text', title: R.idx, width: 50 },
            { type: 'text', title: R.name, width: 80 },
            { type: 'text', title: R.delay + '(s)', width: 100 },
            { type: 'text', title: R.retriggerTime + '(s)', width: 100 },
            { type: 'dropdown', title: R.alarmLevel, width: 120, source: [R.normal, R.alarmLevel1, R.alarmLevel2, R.alarmLevel3] },
            { type: 'dropdown', title: R.isSendMessage, width: 120, source: [R.yes, R.no] },
            { type: 'dropdown', title: R.isSendEmail, width: 120, source: [R.yes, R.no] }
        ]
    });
}

var ProtocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = {
    createNew: function(divid) { return _alarmSimpleHelper(divid, false, true); }
};
var ProtocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = {
    createNew: function(divid) { return _alarmSimpleHelper(divid, true, false); }
};
var ProtocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = {
    createNew: function(divid) { return _alarmSimpleHelper(divid, true, false); }
};

// 7. 刷新
// ================================================================
function refreshAlarmUnitProtocolTree() {
    var tree = mini.get('alarmUnitProtocolTree');
    if (tree) tree.load();
}

function refreshAlarmUnitList() {
    var tree = mini.get('alarmUnitList');
    if (tree) tree.load();
}

function alarmItemsSelectAll() {
    var helper = null;
    var subTabs = mini.get('alarmConfigSubTabs');
    if (!subTabs) return;
    var activeSub = subTabs.getActiveTab();
    if (!activeSub) return;
    var subName = activeSub.name;
    if (subName === 'fes') helper = protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper;
    else if (subName === 'comm') helper = protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper;
    else if (subName === 'run') helper = protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper;
    else if (subName === 'numeric') helper = protocolAlarmUnitConfigNumItemsJspreadsheetHelper;
    else if (subName === 'enum') helper = protocolAlarmUnitConfigEnumItemsJspreadsheetHelper;
    else if (subName === 'switching') helper = protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper;
    if (!helper || !helper.sheet) return;
    var rowCount = helper.sheet.getData().length;
    for (var i = 0; i < rowCount; i++) helper.sheet.setValueFromCoords(0, i, 1, true);
    if (helper.applyStyles) helper.applyStyles();
}

function alarmItemsDeselectAll() {
    var helper = null;
    var subTabs = mini.get('alarmConfigSubTabs');
    if (!subTabs) return;
    var activeSub = subTabs.getActiveTab();
    if (!activeSub) return;
    var subName = activeSub.name;
    if (subName === 'fes') helper = protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper;
    else if (subName === 'comm') helper = protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper;
    else if (subName === 'run') helper = protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper;
    else if (subName === 'numeric') helper = protocolAlarmUnitConfigNumItemsJspreadsheetHelper;
    else if (subName === 'enum') helper = protocolAlarmUnitConfigEnumItemsJspreadsheetHelper;
    else if (subName === 'switching') helper = protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper;
    if (!helper || !helper.sheet) return;
    var rowCount = helper.sheet.getData().length;
    for (var i = 0; i < rowCount; i++) helper.sheet.setValueFromCoords(0, i, 0, true);
    if (helper.applyStyles) helper.applyStyles();
}

function addAlarmUnitInfo() {
    var deviceTree = mini.get('deviceTypeTree');
    if (!deviceTree) {
        return;
    }
    var selectedDeviceNode = deviceTree.getSelectedNode();
    if (!selectedDeviceNode) {
        return;
    }
    var deviceTypeIds = selectedDeviceTypeId || '';

    // 获取当前选中的报警协议节点（可能为协议或目录）
    var protocolTree = mini.get('alarmUnitProtocolTree');
    var selectedProtocolNode = protocolTree ? protocolTree.getSelectedNode() : null;
    var protocolList = '';
    if (selectedProtocolNode) {
        if (selectedProtocolNode.classes === 1) {
            protocolList = selectedProtocolNode.code || '';
        } else if (selectedProtocolNode.classes === 0) {
            // 目录节点：收集所有子协议节点的 code
            var codes = [];
            function collect(node) {
                if (node.children && node.children.length > 0) {
                    for (var i = 0; i < node.children.length; i++) collect(node.children[i]);
                } else {
                    if (node.classes === 1 && node.code) codes.push(node.code);
                }
            }
            collect(selectedProtocolNode);
            protocolList = codes.join(',');
        }
    }

    mini.open({
        title: _loginUserLanguageResource.addAlarmUnit,
        url: context + '/miniui-app/modules/driverConfig/alarmUnitAddWindow.jsp',
        width: 450,
        height: 420,
        modal: true,
        allowResize: true,
        onload: function() {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;
            contentWindow.setData({
                deviceTypeIds: deviceTypeIds,
                protocolList: protocolList
            });
            // 暴露刷新父页面报警单元列表树的函数
            contentWindow.parent._parentRefreshUnitTree = function() {
            	refreshAlarmUnitList();
            };
            // 暴露设置新增对象高亮的函数
            contentWindow.parent._parentSetNewObject = function(name, classes) {
                window._newAlarmUnitObjectName = name;
                window._newAlarmUnitObjectClasses = classes;
            };
        },
        ondestroy: function(action) {
            // 新增后已在子窗口回调中刷新树
        }
    });
}

//================================================================
//保存报警单元数据
//================================================================
function SaveModbusProtocolAlarmUnitConfigTreeData() {
 var tree = mini.get('alarmUnitList');
 if (!tree) return;

 var selectedNode = tree.getSelectedNode();
 if (!selectedNode) return;

 // 只对报警单元（classes === 3）保存
 if (selectedNode.classes !== 3) return;

 var tabs = mini.get('alarmUnitRightTabs');
 if (!tabs) return;
 var activeTab = tabs.getActiveTab();
 if (!activeTab) return;
 var activeName = activeTab.name; // 'props' 或 'config'

 if (activeName === 'props') {
     // 保存属性
     saveAlarmUnitProperties(tree, selectedNode);
 } else if (activeName === 'config') {
     // 保存配置：根据当前激活的报警类型子标签
     grantAlarmItemsPermission(tree, selectedNode);
 }
}

//================================================================
//保存报警单元属性
//================================================================
function saveAlarmUnitProperties(tree, node) {
    var helper = protocolConfigAlarmUnitPropertiesJspreadsheetHelper;
    if (!helper || !helper.sheet) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }
    var propertiesData = helper.sheet.getData();
    var unitName = propertiesData[0] && propertiesData[0][2] ? propertiesData[0][2] : '';
    var calcTypeText = propertiesData[1] && propertiesData[1][2] ? propertiesData[1][2] : '';
    var sort = propertiesData[2] && propertiesData[2][2] ? propertiesData[2][2] : '';
    var remark = propertiesData[3] && propertiesData[3][2] ? propertiesData[3][2] : '';
    var calculateType = 0;
    if (calcTypeText === _loginUserLanguageResource.SRPCalculate) calculateType = 1;
    else if (calcTypeText === _loginUserLanguageResource.PCPCalculate) calculateType = 2;
    SaveModbusProtocolAlarmUnitConfigData({
        id: node.id,
        unitCode: node.code || '',
        unitName: unitName,
        oldUnitName: node.text || '',
        protocol: node.protocol || '',
        calculateType: calculateType,
        sort: sort,
        remark: remark
    });
}

//保存报警单元属性到后端
//================================================================
function SaveModbusProtocolAlarmUnitConfigData(saveData) {
 var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.updateWait });
 $.ajax({
     type: 'POST',
     url: context + '/acquisitionUnitManagerController/saveModbusProtocolAlarmUnitData',
     data: { data: JSON.stringify(saveData) },
     dataType: 'json',
     success: function(response) {
         mini.unmask(document.body);
         if (response.success) {
             if (saveData.delidslist && saveData.delidslist.length > 0) {
                 _selectedAlarmUnitId = null;
                 _selectedAlarmUnitClasses = null;
                 mini.alert(_loginUserLanguageResource.deleteSuccessfully);
             } else {
                 mini.alert(_loginUserLanguageResource.savedSuccessfully);
             }
             refreshAlarmUnitList();
         } else {
             mini.alert('<font color="red">' + _loginUserLanguageResource.saveFailed + '</font>');
         }
     },
     error: function() {
         mini.unmask(document.body);
         mini.alert(_loginUserLanguageResource.requestFailed);
     }
 });
}
//================================================================
//7. 右键菜单事件
//================================================================

function onAlarmUnitTreeBeforeMenu(e) {
 var tree = mini.get('alarmUnitList');
 var menu = e.sender;
 var node = tree.getSelectedNode();
 if (!node || node.classes !== 3) {
     e.cancel = true;
     e.htmlEvent.preventDefault();
     return;
 }
 var deleteText = _loginUserLanguageResource.deleteData;
 document.getElementById('displayUnitTreeMenuDeleteText').textContent = deleteText;
 var deleteItem = mini.getbyName('delete', menu);
 if (!editFlag) {
     deleteItem.disable();
 } else {
     deleteItem.enable();
 }
}

//================================================================
//删除显示单元节点
//================================================================
function deleteAlarmUnitNode(e) {
var tree = mini.get('alarmUnitList');
var node = tree.getSelectedNode();
if (!node) {
   return;
}

var nodeId = node.id;
var nodeText = node.text;

// 确认删除
mini.confirm(
   _loginUserLanguageResource.confirmDelete,
   _loginUserLanguageResource.confirm,
   function(action) {
       if (action === 'ok') {
           // 构造删除数据
           var deleteData = {
               delidslist: [nodeId]
           };
           SaveModbusProtocolAlarmUnitConfigData(deleteData);
       }
   }
);
}

//================================================================
//保存报警项配置（配置 Tab 下各报警类型）
//================================================================
function grantAlarmItemsPermission(tree, node) {
    var subTabs = mini.get('alarmConfigSubTabs');
    if (!subTabs) return;
    var activeSub = subTabs.getActiveTab();
    if (!activeSub) return;
    var subName = activeSub.name;
    var saveData = {
        id: node.id, unitCode: node.code || '', unitName: node.text || '',
        oldUnitName: node.text || '', protocol: node.protocol || '', alarmItems: []
    };
    var helper = null;
    if (subName === 'numeric') {
        helper = protocolAlarmUnitConfigNumItemsJspreadsheetHelper;
        saveData.resolutionMode = 2;
        collectNumericItems(helper, saveData);
    } else if (subName === 'switching') {
        helper = protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper;
        saveData.resolutionMode = 0;
        collectSwitchItems(tree, helper, saveData);
    } else if (subName === 'enum') {
        helper = protocolAlarmUnitConfigEnumItemsJspreadsheetHelper;
        saveData.resolutionMode = 1;
        collectEnumItems(tree, helper, saveData);
    } else if (subName === 'comm') {
        helper = protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper;
        saveData.resolutionMode = 3;
        collectCommStatusItems(helper, saveData);
    } else if (subName === 'run') {
        helper = protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper;
        saveData.resolutionMode = 6;
        collectRunStatusItems(helper, saveData);
    } else if (subName === 'fes') {
        helper = protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper;
        saveData.resolutionMode = 4;
        collectFESItems(helper, saveData);
    }
    if (!helper || !helper.sheet) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }
    grantAlarmItemsToPermission(saveData);
}

function _alarmNeedSave(item, mode, extraCheck) {
    if (item.alarmSign == 1 || isNotVal(item.delay) || isNotVal(item.retriggerTime) || isNotVal(item.alarmLevel)) return true;
    if (mode === 2) {
        return isNotVal(item.upperLimit) || isNotVal(item.lowerLimit) || isNotVal(item.hystersis) || isNotVal(item.isSendMessage) || isNotVal(item.isSendMail);
    }
    if (mode === 0) return item.isSendMessage == _loginUserLanguageResource.yes || item.isSendMail == _loginUserLanguageResource.yes;
    return isNotVal(item.isSendMessage) || isNotVal(item.isSendMail);
}

function collectNumericItems(helper, saveData) {
    var rows = helper.getData();
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var item = {
            alarmSign: r.checked ? 1 : 0, itemName: r.title, upperLimit: r.upperLimit,
            lowerLimit: r.lowerLimit, hystersis: r.hystersis, delay: r.delay,
            retriggerTime: r.retriggerTime, alarmLevel: r.alarmLevel,
            isSendMessage: r.isSendMessage, isSendMail: r.isSendMail,
            itemCode: r.code, type: r.type
        };
        if (item.type == 2) item.itemAddr = r.addr;
        if (_alarmNeedSave(item, 2)) saveData.alarmItems.push(item);
    }
}

function _alarmSelectedRecord(gridId) {
    var grid = mini.get(gridId);
    if (!grid) return null;
    var records = grid.getSelecteds();
    return (records && records.length > 0) ? records[0] : null;
}

function collectSwitchItems(tree, helper, saveData) {
    var record = _alarmSelectedRecord('alarmSwitchItemsGrid');
    if (!record) return;
    saveData.alarmItemName = record.title || '';
    saveData.alarmItemAddr = record.addr || '';
    saveData.alarmItemCode = record.itemCode || '';
    saveData.alarmItemHighLowByte = record.highLowByte || '';
    var rows = helper.getData();
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var item = {
            bitIndex: r.bitIndex, itemName: record.title || '', itemAddr: record.addr || '',
            itemCode: record.itemCode || '',
            value: (r.status1 != null && r.value == r.status1) ? 1 : 0,
            alarmSign: r.checked ? 1 : 0, delay: r.delay, retriggerTime: r.retriggerTime,
            alarmLevel: r.alarmLevel, isSendMessage: r.isSendMessage, isSendMail: r.isSendMail,
            type: saveData.resolutionMode
        };
        if (_alarmNeedSave(item, 0)) saveData.alarmItems.push(item);
    }
}

function collectEnumItems(tree, helper, saveData) {
    var record = _alarmSelectedRecord('alarmEnumItemsGrid');
    if (!record) return;
    saveData.alarmItemName = record.title || '';
    saveData.alarmItemAddr = record.addr || '';
    saveData.alarmItemCode = record.itemCode || '';
    var rows = helper.getData();
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var item = {
            itemName: record.title || '', itemAddr: record.addr || '', itemCode: record.itemCode || '',
            alarmSign: r.checked ? 1 : 0, value: r.value, delay: r.delay,
            retriggerTime: r.retriggerTime, alarmLevel: r.alarmLevel,
            isSendMessage: r.isSendMessage, isSendMail: r.isSendMail, type: saveData.resolutionMode
        };
        if (_alarmNeedSave(item, 1)) saveData.alarmItems.push(item);
    }
}

function collectCommStatusItems(helper, saveData) {
    var rows = helper.getData();
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var item = {
            alarmSign: r.checked ? 1 : 0, itemName: r.title, delay: r.delay,
            retriggerTime: r.retriggerTime, alarmLevel: r.alarmLevel,
            isSendMessage: r.isSendMessage, isSendMail: r.isSendMail,
            itemCode: r.code, value: r.value, type: saveData.resolutionMode
        };
        if (_alarmNeedSave(item, 3)) saveData.alarmItems.push(item);
    }
}

function collectRunStatusItems(helper, saveData) {
    var rows = helper.getData();
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var item = {
            alarmSign: r.checked ? 1 : 0, itemName: r.title, delay: r.delay,
            retriggerTime: r.retriggerTime, alarmLevel: r.alarmLevel,
            isSendMessage: r.isSendMessage, isSendMail: r.isSendMail,
            itemCode: r.code, value: r.value, type: saveData.resolutionMode
        };
        if (_alarmNeedSave(item, 6)) saveData.alarmItems.push(item);
    }
}

function collectFESItems(helper, saveData) {
    var rows = helper.getData();
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var item = {
            alarmSign: r.checked ? 1 : 0, itemName: r.title, delay: r.delay,
            retriggerTime: r.retriggerTime, alarmLevel: r.alarmLevel,
            isSendMessage: r.isSendMessage, isSendMail: r.isSendMail,
            itemCode: r.code, value: r.code, type: saveData.resolutionMode
        };
        if (_alarmNeedSave(item, 4)) saveData.alarmItems.push(item);
    }
}

//提交报警项权限到后端
//================================================================
function grantAlarmItemsToPermission(saveData) {
 var mask = mini.mask({ el: document.body, html: _loginUserLanguageResource.updateWait });
 $.ajax({
     type: 'POST',
     url: context + '/acquisitionUnitManagerController/grantAlarmItemsToAlarmUnitPermission',
     data: { data: JSON.stringify(saveData) },
     dataType: 'json',
     success: function(response) {
         mini.unmask(document.body);
         if (response.success) {
             if (saveData.delidslist && saveData.delidslist.length > 0) {
                 _selectedAlarmUnitId = null;
                 _selectedAlarmUnitClasses = null;
                 mini.alert(_loginUserLanguageResource.deleteSuccessfully);
             } else {
                 mini.alert(_loginUserLanguageResource.savedSuccessfully);
             }
             refreshAlarmUnitList();
         } else {
             mini.alert('<font color="red">' + _loginUserLanguageResource.saveFailed + '</font>');
         }
     },
     error: function() {
         mini.unmask(document.body);
         mini.alert(_loginUserLanguageResource.requestFailed);
     }
 });
}

//================================================================
//打开导出报警单元窗口
//================================================================
function openExportAlarmUnitWindow() {
 var deviceTree = mini.get('deviceTypeTree');
 if (!deviceTree) {
     return;
 }
 var selectedNode = deviceTree.getSelectedNode();
 if (!selectedNode) {
     return;
 }
 var deviceTypeIds = selectedDeviceTypeId || '';

 mini.open({
     title: _loginUserLanguageResource.exportAlarmUnit,
     url: context + '/miniui-app/modules/driverConfig/exportAlarmUnitWindow.jsp',
     width: 420,
     height: 600,
     modal: true,
     allowResize: true,
     maxable: true,
     onload: function() {
         var iframe = this.getIFrameEl();
         var contentWindow = iframe.contentWindow;
         contentWindow.setData({
             deviceTypeIds: deviceTypeIds
         });
     }
 });
}

//================================================================
//打开导入报警单元窗口
//================================================================
function openImportAlarmUnitWindow() {
 var deviceTree = mini.get('deviceTypeTree');
 if (!deviceTree) return;
 var selectedNode = deviceTree.getSelectedNode();
 if (!selectedNode) return;
 var deviceTypeId = selectedNode.deviceTypeId;
 var deviceTypeName = getNodePath(deviceTree, selectedNode);

 mini.open({
     title: _loginUserLanguageResource.importAlarmUnit,
     url: context + '/miniui-app/modules/driverConfig/importAlarmUnitWindow.jsp',
     width: '90%',
     height: '80%',
     modal: true,
     allowResize: true,
     maxable: true,
     onload: function() {
         var iframe = this.getIFrameEl();
         var contentWindow = iframe.contentWindow;
         contentWindow.setData({
             deviceTypeId: deviceTypeId,
             deviceTypeName: deviceTypeName
         });
         // 暴露刷新父页面报警单元列表树的函数
         contentWindow.parent.refreshAlarmUnitList = function() {
        	 refreshAlarmUnitList();
         };
     }
 });
}

//================================================================
//打开报警颜色配置窗口
//================================================================
function openAlarmColorSelectWindow() {
 mini.open({
     title: _loginUserLanguageResource.alarmAlertSettings,
     url: context + '/miniui-app/modules/driverConfig/alarmColorSelectWindow.jsp',
     width: 1000,
     height: 560,
     modal: true,
     allowResize: true,
     maxable: true,
     onload: function() {
         // 数据加载由子窗口内部完成
     }
 });
}