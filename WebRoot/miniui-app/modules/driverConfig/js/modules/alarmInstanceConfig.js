// ================================================================
// 报警实例配置模块
// ================================================================

// ---------- 状态变量 ----------
var _currentAlarmInstanceProtocolNode = null;
var _currentAlarmInstanceNode = null;
var _selectedAlarmInstanceId = null;

var protocolAlarmInstancePropertiesJspreadsheetHelper = null;

function clearAlarmInstanceRightSide() {
    safeDestroyJspreadsheetHelpers(['protocolAlarmInstancePropertiesJspreadsheetHelper']);

    clearContainers(['alarmInstancePropertiesContainer']);

    _currentAlarmInstanceNode = null;
    _selectedAlarmInstanceId = null;
}

function clearAlarmInstanceListTree() {
    var tree = mini.get('alarmInstanceList');
    if (tree) tree.setData([
        {
            "classes": 0,
            "deviceType": 0,
            "text": _loginUserLanguageResource.instanceList,
            "iconCls": "device",
            "expanded": true,
            "children": []
        }
    ]);
}

// ================================================================
// 1. 协议树事件
// ================================================================
function onAlarmInstanceProtocolTreeBeforeLoad(e) {
    var params = e.params || {};
    if (typeof selectedDeviceTypeId !== 'undefined' && selectedDeviceTypeId) {
        params.deviceTypeIds = selectedDeviceTypeId;
    }
    e.params = params;
}

function onAlarmInstanceProtocolTreeLoad(e) {
    var tree = e.sender;
    var root = tree.getRootNode();
    if (!root) return;

    var targetNode = null;

    if (_selectedProtocolTreeNodeCode) {
        (function find(node) {
            if (node.code === _selectedProtocolTreeNodeCode && node.classes === 1) {
                targetNode = node;
                return true;
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    if (find(node.children[i])) return true;
                }
            }
            return false;
        })(root);
    }

    if (!targetNode) {
        (function collect(node) {
            if (targetNode) return;
            if (node.children && node.children.length > 0) {
                for (var i = 0; i < node.children.length; i++) {
                    collect(node.children[i]);
                    if (targetNode) return;
                }
            } else {
                if (node.classes === 1) targetNode = node;
            }
        })(root);
    }

    if (!targetNode) {
        _currentAlarmInstanceProtocolNode = null;
        _selectedProtocolTreeNodeCode = null;

        clearAlarmInstanceListTree();
        clearAlarmInstanceRightSide();
        return;
    }

    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

function onAlarmInstanceProtocolTreeSelect(e) {
    var node = e.node;
    _currentAlarmInstanceProtocolNode = node;

    if (node && node.classes === 1) {
        _selectedProtocolTreeNodeCode = node.code;
        _selectedAlarmInstanceId = null;
    }

    loadAlarmInstanceList(node);
}

function loadAlarmInstanceList(protocolNode) {
    var tree = mini.get('alarmInstanceList');
    if (!tree) return;

    if (!tree.getUrl()) {
        tree.setUrl(context + '/acquisitionUnitManagerController/modbusAlarmInstanceConfigTreeData');
    }

    tree.load();
}

// ================================================================
// 2. 实例列表树事件
// ================================================================
function onAlarmInstanceListBeforeLoad(e) {
    var params = e.params || {};
    if (_currentAlarmInstanceProtocolNode) {
        if (_currentAlarmInstanceProtocolNode.classes === 1) {
            params.protocol = _currentAlarmInstanceProtocolNode.code;
        } else {
            var protocolList = [];
            if (isNotVal(_currentAlarmInstanceProtocolNode.children)) {
                for (var i = 0; i < _currentAlarmInstanceProtocolNode.children.length; i++) {
                    protocolList.push(_currentAlarmInstanceProtocolNode.children[i].code);
                }
            }
            params.protocol = protocolList.join(",");
        }
    }
    e.params = params;
}

function onAlarmInstanceListLoad(e) {
    var tree = e.sender;
 // ★ 首次加载时设置列
    if (!tree._columnsSet) {
        tree.setColumns([
            {
                field: 'text',
                name: 'taskname',
                header: _loginUserLanguageResource.alarmInstanceList,
                headerAlign: 'left',
                align: 'left',
                width: '70%'
            },
            {
                field: 'deviceCount',
                header: _loginUserLanguageResource.primaryDeviceCount,
                headerAlign: 'center',
                align: 'center',
                width: '30%'
            },
            { field: 'id', visible: false }
        ]);
        tree._columnsSet = true;
    }
    var root = tree.getRootNode();
    if (!root) return;

    var targetNode = null;

    // ★ 1. 高亮新增实例
    if (window._newAlarmInstanceName) {
        (function find(node) {
            if (node.text === window._newAlarmInstanceName && node.classes === 1) {
                targetNode = node;
                return true;
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    if (find(node.children[i])) return true;
                }
            }
            return false;
        })(root);

        if (targetNode) window._newAlarmInstanceName = null;
    }

    // ★ 2. 恢复上次选中
    if (!targetNode && _selectedAlarmInstanceId) {
        (function find(node) {
            if (node.id === _selectedAlarmInstanceId && node.classes === 1) {
                targetNode = node;
                return true;
            }
            if (node.children) {
                for (var i = 0; i < node.children.length; i++) {
                    if (find(node.children[i])) return true;
                }
            }
            return false;
        })(root);
    }

    // ★ 3. 选第一个实例节点
    if (!targetNode) {
        (function collect(node) {
            if (targetNode) return;
            if (node.children && node.children.length > 0) {
                for (var i = 0; i < node.children.length; i++) {
                    collect(node.children[i]);
                    if (targetNode) return;
                }
            } else {
                if (node.classes === 1) targetNode = node;
            }
        })(root);
    }

    if (!targetNode) {
        clearAlarmInstanceRightSide();
        return;
    }

    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

function onAlarmInstanceListSelect(e) {
    var node = e.node;
    if (!node) return;

    _currentAlarmInstanceNode = node;
    _selectedAlarmInstanceId = node.id;

    loadAlarmInstanceProperties(node);
}

// ================================================================
// 3. 加载报警实例属性表
// ================================================================
function loadAlarmInstanceProperties(node) {
    if (!node) return;

    var container = document.getElementById('alarmInstancePropertiesContainer');
    if (!container) return;

    if (protocolAlarmInstancePropertiesJspreadsheetHelper) {
        if (protocolAlarmInstancePropertiesJspreadsheetHelper.sheet) {
            protocolAlarmInstancePropertiesJspreadsheetHelper.destroy();
        }
        protocolAlarmInstancePropertiesJspreadsheetHelper = null;
    }

    // 收集协议列表
    var protocolList = [];
    if (_currentAlarmInstanceProtocolNode) {
        if (_currentAlarmInstanceProtocolNode.classes === 1) {
            protocolList.push(_currentAlarmInstanceProtocolNode.code);
        } else {
            if (isNotVal(_currentAlarmInstanceProtocolNode.children)) {
                for (var i = 0; i < _currentAlarmInstanceProtocolNode.children.length; i++) {
                    protocolList.push(_currentAlarmInstanceProtocolNode.children[i].code);
                }
            }
        }
    }

    var divId = 'alarmInstancePropertiesContainer';
    var mask = mini.mask({
        el: divId,
        cls: 'mini-mask-loading',
        html: _loginUserLanguageResource.loadingData
    });

    $.ajax({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getAlarmUnitList',
        dataType: 'json',
        data: { protocol: protocolList.join(',') },
        success: function (response) {
            mini.unmask(divId);

            var unitList = response.unitList || [];

            var root = [];
            var classes = node.classes;

            if (classes === 0) {
                root.push({
                    id: 1,
                    title: _loginUserLanguageResource.rootNode,
                    value: _loginUserLanguageResource.instanceList
                });
            } else if (classes === 1) {
                root.push({ id: 1, title: _loginUserLanguageResource.instanceName, value: node.text });
                root.push({
                    id: 2,
                    title: _loginUserLanguageResource.alarmUnit,
                    value: (node.protocol || '') + '/' + (node.alarmUnitName || '')
                });
                root.push({ id: 3, title: _loginUserLanguageResource.sequenceNumber, value: node.sort });
            } else if (classes === 2) {
                root.push({ id: 1, title: _loginUserLanguageResource.alarmUnit, value: node.text });
            }

            if (protocolAlarmInstancePropertiesJspreadsheetHelper == null ||
                protocolAlarmInstancePropertiesJspreadsheetHelper.sheet == undefined) {

                protocolAlarmInstancePropertiesJspreadsheetHelper =
                    ProtocolAlarmInstancePropertiesJspreadsheetHelper.createNew('alarmInstancePropertiesContainer');

                protocolAlarmInstancePropertiesJspreadsheetHelper.colHeaders = [
                    _loginUserLanguageResource.idx,
                    _loginUserLanguageResource.variable,
                    _loginUserLanguageResource.value
                ];
                protocolAlarmInstancePropertiesJspreadsheetHelper.columns = [
                    { data: 'id' },
                    { data: 'title' },
                    { data: 'value' }
                ];
                protocolAlarmInstancePropertiesJspreadsheetHelper.classes = classes;
                protocolAlarmInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolAlarmInstancePropertiesJspreadsheetHelper.createTable(root);
            } else {
                protocolAlarmInstancePropertiesJspreadsheetHelper.classes = classes;
                protocolAlarmInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolAlarmInstancePropertiesJspreadsheetHelper.setData(root);
            }
        },
        error: function () {
            mini.unmask(divId);
            mini.alert(_loginUserLanguageResource.requestFailed);
        }
    });
}

//================================================================
//报警实例属性表格 Helper
//================================================================
var ProtocolAlarmInstancePropertiesJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.unitList = [];
        helper.validresult = true;
        helper.AllData = [];
        helper._resizeTimer = null;

        // 编辑权限：实例模块用 loginUserProtocolConfigModuleRight.editFlag == 1（无全局 editFlag）
        helper.isEditMode = function() {
            return (typeof loginUserProtocolConfigModuleRight !== 'undefined'
                && loginUserProtocolConfigModuleRight != null
                && loginUserProtocolConfigModuleRight.editFlag == 1);
        };

        helper.toRows = function(data) {
            return (data || []).map(function(row) {
                row = row || {};
                if (Array.isArray(row)) {
                    return [
                        row[0] != null ? row[0] : '',
                        row[1] != null ? row[1] : '',
                        row[2] != null ? row[2] : ''
                    ];
                }
                return [
                    row.id != null ? row.id : '',
                    row.title != null ? row.title : '',
                    row.value != null ? row.value : ''
                ];
            });
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { fixed: { 1: true }, minWidth: 100 });
        };

        // 只读格/特殊格（下拉、checkbox）阻断库编辑器；字体统一黑字，背景按可编辑态
        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                var isEdit = helper.isEditMode() && helper.classes === 1;
                var special = [1];
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        // 可编辑态值列（含下拉、checkbox 行）统一白底；只读单元格灰底
                        var editable = isEdit && c === 2;
                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                        // 下拉/checkbox 行使用原生控件，仍需阻断库双击编辑器
                        if (!editable || special.indexOf(r) >= 0) {
                            td.ondblclick = function(e) {
                                e = e || window.event;
                                if (e.stopPropagation) e.stopPropagation();
                                if (e.preventDefault) e.preventDefault();
                                return false;
                            };
                        }
                    }
                }
            }, 50);
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = helper.isEditMode() && helper.classes === 1;
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    helper.sheet = worksheets[0];
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5: onbeforechange 返回值会写回；非法时 return oldValue 还原，合法不返回
                onbeforechange: function(instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!isEdit) return oldValue;
                    if (x !== 2) return oldValue;
                    if (y === 0 && (value === undefined || value === null || value === '')) return oldValue;
                    if (y === 1) return;
                    if (y === 2 && !(value === '' || value === null || !isNaN(value))) return oldValue;
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'hidden', title: R.idx, width: 50 },
                        { type: 'text', title: R.variable, width: 200, readOnly: true, align: 'center' },
                        {
                            type: 'text', title: R.value, width: 300, align: 'center',
                            render: function(td, value, x, y, worksheet) {
                                if (x === 2 && isEdit) {
                                    if (y === 1) {
                                        td.innerHTML = '';
                                        td.style.padding = '0';
                                        var select = document.createElement('select');
                                        select.style.width = '100%'; select.style.height = '100%';
                                        select.style.border = 'none'; select.style.outline = 'none';
                                        select.style.backgroundColor = 'transparent'; select.style.boxSizing = 'border-box';
                                        select.style.fontSize = '13px'; select.style.textAlign = 'center';
                                        select.style.textAlignLast = 'center'; select.style.cursor = 'pointer';
                                        select.style.color = '#000000';
                                        helper.unitList.forEach(function(opt) {
                                            var option = document.createElement('option');
                                            option.value = opt; option.text = opt;
                                            if (String(opt) === String(value)) option.selected = true;
                                            select.appendChild(option);
                                        });
                                        select.onchange = function() {
                                            worksheet.setValueFromCoords(x, y, this.value, true);
                                        };
                                        select.onmousedown = function(e) { e.stopPropagation(); };
                                        select.onclick = function(e) { e.stopPropagation(); };
                                        td.appendChild(select);
                                        return;
                                    }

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
                    rowResize: true,
                    contextMenu: false
                }]
            });
            helper.sheet = worksheets[0];
            try { helper.sheet.hideIndex(); } catch (e) {}
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data, hiddenRows) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data, hiddenRows);
            }
        };

        helper.saveData = function() {};
        helper.clearContainer = function() { helper.AllData = []; };
        helper.destroy = function() {
            jspUnbindResize(helper);
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };

        return helper;
    }
};


// ================================================================
// 4. 刷新方法
// ================================================================
function refreshAlarmInstanceProtocolTree() {
    var tree = mini.get('alarmInstanceProtocolTree');
    if (tree) tree.load();
}

function refreshAlarmInstanceList() {
    var tree = mini.get('alarmInstanceList');
    if (tree) tree.load();
}

// ================================================================
// 5. 保存报警实例配置
// ================================================================
function saveAlarmInstanceConfigData() {
    if (!_currentAlarmInstanceNode) {
        mini.alert(_loginUserLanguageResource.checkOne);
        return;
    }

    if (_currentAlarmInstanceNode.classes !== 1) {
        return;
    }

    var helper = protocolAlarmInstancePropertiesJspreadsheetHelper;
    if (!helper || !helper.sheet) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }

    var propertiesData = helper.sheet.getData();
    if (!propertiesData || propertiesData.length < 3) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }

    var node = _currentAlarmInstanceNode;
    var saveData = {};

    saveData.id = node.id;
    saveData.code = node.code;
    saveData.oldName = node.text;
    saveData.name = propertiesData[0][2];
    saveData.alarmUnitId = node.alarmUnitId;
    saveData.alarmUnitName = propertiesData[1][2];
    saveData.sort = propertiesData[2][2];

    saveModbusProtocolAlarmInstanceData(saveData);
}

// ================================================================
// 6. 统一提交函数
// ================================================================
function saveModbusProtocolAlarmInstanceData(saveData) {
    var protocolList = [];
    if (_currentAlarmInstanceProtocolNode) {
        if (_currentAlarmInstanceProtocolNode.classes === 1) {
            protocolList.push(_currentAlarmInstanceProtocolNode.code);
        } else {
            if (isNotVal(_currentAlarmInstanceProtocolNode.children)) {
                for (var i = 0; i < _currentAlarmInstanceProtocolNode.children.length; i++) {
                    protocolList.push(_currentAlarmInstanceProtocolNode.children[i].code);
                }
            }
        }
    }
    var protocolCodes = protocolList.join(',');

    var mask = mini.mask({
        el: document.body,
        html: _loginUserLanguageResource.updateWait
    });

    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/saveProtocolAlarmInstanceData',
        data: {
            data: JSON.stringify(saveData),
            protocolCodes: protocolCodes
        },
        dataType: 'json',
        success: function (response) {
            mini.unmask(document.body);
            if (response && response.success) {
                if (saveData.delidslist && saveData.delidslist.length > 0) {
                    _selectedAlarmInstanceId = null;
                    _currentAlarmInstanceNode = null;
                    mini.alert(_loginUserLanguageResource.deleteSuccessfully);
                } else {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                }
                refreshAlarmInstanceList();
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
// 7. 右键菜单
// ================================================================
function onAlarmInstanceTreeBeforeMenu(e) {
    var tree = mini.get('alarmInstanceList');
    var menu = e.sender;
    var node = tree ? tree.getSelectedNode() : null;

    if (!node || node.classes !== 1) {
        e.cancel = true;
        if (e.htmlEvent) e.htmlEvent.preventDefault();
        return;
    }

    var deleteText = _loginUserLanguageResource.deleteData;
    var el = document.getElementById('alarmInstanceTreeMenuDeleteText');
    if (el) el.textContent = deleteText;

    var deleteItem = mini.getbyName('delete', menu);
    if (deleteItem) {
        if (typeof editFlag === 'undefined' || !editFlag) {
            deleteItem.disable();
        } else {
            deleteItem.enable();
        }
    }
}

function deleteAlarmInstanceNode(e) {
    var tree = mini.get('alarmInstanceList');
    var node = tree ? tree.getSelectedNode() : null;
    if (!node) return;
    if (node.classes !== 1) return;

    mini.confirm(
        _loginUserLanguageResource.confirmDelete,
        _loginUserLanguageResource.confirm,
        function (action) {
            if (action === 'ok') {
                var configInfo = {
                    delidslist: [node.id]
                };
                saveModbusProtocolAlarmInstanceData(configInfo);
            }
        }
    );
}

// ================================================================
// 8. 打开添加报警实例窗口
// ================================================================
function addAlarmInstanceInfo() {
    var deviceTree = mini.get('deviceTypeTree');
    if (!deviceTree) return;
    var selectedDeviceNode = deviceTree.getSelectedNode();
    if (!selectedDeviceNode) {
        mini.alert(_loginUserLanguageResource.selectDeviceType);
        return;
    }
    var deviceTypeIds = selectedDeviceTypeId || '';

    var protocolList = '';
    if (_currentAlarmInstanceProtocolNode) {
        if (_currentAlarmInstanceProtocolNode.classes === 1) {
            protocolList = _currentAlarmInstanceProtocolNode.code || '';
        } else if (_currentAlarmInstanceProtocolNode.classes === 0) {
            var codes = [];
            if (_currentAlarmInstanceProtocolNode.children) {
                for (var i = 0; i < _currentAlarmInstanceProtocolNode.children.length; i++) {
                    codes.push(_currentAlarmInstanceProtocolNode.children[i].code);
                }
            }
            protocolList = codes.join(',');
        }
    }

    mini.open({
        title: _loginUserLanguageResource.addAlarmInstance,
        url: context + '/miniui-app/modules/driverConfig/alarmInstanceAddWindow.jsp',
        width: 500,
        height: 350,
        modal: true,
        allowResize: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;

            contentWindow.setData({
                deviceTypeIds: deviceTypeIds,
                protocolList: protocolList
            });

            contentWindow._parentRefreshInstanceTree = function () {
                refreshAlarmInstanceList();
            };

            contentWindow._parentSetNewInstanceName = function (name) {
                window._newAlarmInstanceName = name;
            };
        }
    });
}

// ================================================================
// 9. 打开导出报警实例窗口
// ================================================================
function openExportAlarmInstanceWindow() {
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
        title: _loginUserLanguageResource.exportAlarmInstance,
        url: context + '/miniui-app/modules/driverConfig/exportAlarmInstanceWindow.jsp',
        width: 450,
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
// 10. 打开导入报警实例窗口
// ================================================================
function openImportAlarmInstanceWindow() {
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

    var deviceTypeId = selectedNode.deviceTypeId;
    var deviceTypeName = getNodePath(deviceTree, selectedNode);

    mini.open({
        title: _loginUserLanguageResource.importAlarmInstance,
        url: context + '/miniui-app/modules/driverConfig/importAlarmInstanceWindow.jsp',
        width: 500,
        height: 700,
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

            contentWindow.parent.refreshAlarmInstanceList = function () {
                refreshAlarmInstanceList();
            };
        }
    });
}