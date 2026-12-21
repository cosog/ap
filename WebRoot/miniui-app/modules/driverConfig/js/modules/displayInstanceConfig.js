// ================================================================
// 显示实例配置模块
// ================================================================

// ---------- 状态变量 ----------
var _currentDisplayInstanceProtocolNode = null;
var _currentDisplayInstanceNode = null;
var _selectedDisplayInstanceId = null;

var protocolDisplayInstancePropertiesJspreadsheetHelper = null;

function clearDisplayInstanceRightSide() {
    safeDestroyJspreadsheetHelpers(['protocolDisplayInstancePropertiesJspreadsheetHelper']);

    clearContainers(['displayInstancePropertiesContainer']);

    _currentDisplayInstanceNode = null;
    _selectedDisplayInstanceId = null;
}

function clearDisplayInstanceListTree() {
    var tree = mini.get('displayInstanceList');
    if (tree) tree.setData([
        {
            "classes": 0,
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
function onDisplayInstanceProtocolTreeBeforeLoad(e) {
    var params = e.params || {};
    if (typeof selectedDeviceTypeId !== 'undefined' && selectedDeviceTypeId) {
        params.deviceTypeIds = selectedDeviceTypeId;
    }
    e.params = params;
}

function onDisplayInstanceProtocolTreeLoad(e) {
    var tree = e.sender;
    var root = tree.getRootNode();
    if (!root) return;

    var targetNode = null;

    // 优先恢复上次选中的协议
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

    // 否则选第一个协议节点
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
        _currentDisplayInstanceProtocolNode = null;
        _selectedProtocolTreeNodeCode = null;

        clearDisplayInstanceListTree();
        clearDisplayInstanceRightSide();
        return;
    }

    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

function onDisplayInstanceProtocolTreeSelect(e) {
    var node = e.node;
    _currentDisplayInstanceProtocolNode = node;

    if (node && node.classes === 1) {
        _selectedProtocolTreeNodeCode = node.code;
        _selectedDisplayInstanceId = null;
    }

    loadDisplayInstanceList(node);
}

function loadDisplayInstanceList(protocolNode) {
    var tree = mini.get('displayInstanceList');
    if (!tree) return;

    if (!tree.getUrl()) {
        tree.setUrl(context + '/acquisitionUnitManagerController/modbusDisplayInstanceConfigTreeData');
    }

    tree.load();
}

// ================================================================
// 2. 实例列表树事件
// ================================================================
function onDisplayInstanceListBeforeLoad(e) {
    var params = e.params || {};
    if (_currentDisplayInstanceProtocolNode) {
        if (_currentDisplayInstanceProtocolNode.classes === 1) {
            params.protocol = _currentDisplayInstanceProtocolNode.code;
        } else {
            var protocolList = [];
            if (isNotVal(_currentDisplayInstanceProtocolNode.children)) {
                for (var i = 0; i < _currentDisplayInstanceProtocolNode.children.length; i++) {
                    protocolList.push(_currentDisplayInstanceProtocolNode.children[i].code);
                }
            }
            params.protocol = protocolList.join(",");
        }
    }
    e.params = params;
}

function onDisplayInstanceListLoad(e) {
    var tree = e.sender;
 // ★ 首次加载时设置列
    if (!tree._columnsSet) {
        tree.setColumns([
            {
                field: 'text',
                name: 'taskname',
                header: _loginUserLanguageResource.displayInstanceList,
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
    if (window._newDisplayInstanceName) {
        (function find(node) {
            if (node.text === window._newDisplayInstanceName && node.classes === 1) {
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

        if (targetNode) window._newDisplayInstanceName = null;
    }

    // ★ 2. 恢复上次选中
    if (!targetNode && _selectedDisplayInstanceId) {
        (function find(node) {
            if (node.id === _selectedDisplayInstanceId && node.classes === 1) {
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
        clearDisplayInstanceRightSide();
        return;
    }
    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

function onDisplayInstanceListSelect(e) {
    var node = e.node;
    if (!node) return;

    _currentDisplayInstanceNode = node;
    _selectedDisplayInstanceId = node.id;

    loadDisplayInstanceProperties(node);
}

// ================================================================
// 3. 加载显示实例属性表
// ================================================================
function loadDisplayInstanceProperties(node) {
    if (!node) return;

    var container = document.getElementById('displayInstancePropertiesContainer');
    if (!container) return;

    if (protocolDisplayInstancePropertiesJspreadsheetHelper) {
        if (protocolDisplayInstancePropertiesJspreadsheetHelper.sheet) {
            protocolDisplayInstancePropertiesJspreadsheetHelper.destroy();
        }
        protocolDisplayInstancePropertiesJspreadsheetHelper = null;
    }

    // 收集协议列表
    var protocolList = [];
    if (_currentDisplayInstanceProtocolNode) {
        if (_currentDisplayInstanceProtocolNode.classes === 1) {
            protocolList.push(_currentDisplayInstanceProtocolNode.code);
        } else {
            if (isNotVal(_currentDisplayInstanceProtocolNode.children)) {
                for (var i = 0; i < _currentDisplayInstanceProtocolNode.children.length; i++) {
                    protocolList.push(_currentDisplayInstanceProtocolNode.children[i].code);
                }
            }
        }
    }

    var divId = 'displayInstancePropertiesContainer';
    var mask = mini.mask({
        el: divId,
        cls: 'mini-mask-loading',
        html: _loginUserLanguageResource.loadingData
    });

    $.ajax({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getDisplayUnitList',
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
                    title: _loginUserLanguageResource.displayUnit,
                    value: (node.protocol || '') + '/' + (node.displayUnitName || '')
                });
                root.push({ id: 3, title: _loginUserLanguageResource.sequenceNumber, value: node.sort });
            } else if (classes === 2) {
                root.push({ id: 1, title: _loginUserLanguageResource.displayUnit, value: node.text });
            }

            if (protocolDisplayInstancePropertiesJspreadsheetHelper == null ||
                protocolDisplayInstancePropertiesJspreadsheetHelper.sheet == undefined) {

                protocolDisplayInstancePropertiesJspreadsheetHelper =
                    ProtocolDisplayInstancePropertiesJspreadsheetHelper.createNew('displayInstancePropertiesContainer');

                protocolDisplayInstancePropertiesJspreadsheetHelper.colHeaders = [
                    _loginUserLanguageResource.idx,
                    _loginUserLanguageResource.variable,
                    _loginUserLanguageResource.value
                ];
                protocolDisplayInstancePropertiesJspreadsheetHelper.columns = [
                    { data: 'id' },
                    { data: 'title' },
                    { data: 'value' }
                ];
                protocolDisplayInstancePropertiesJspreadsheetHelper.classes = classes;
                protocolDisplayInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolDisplayInstancePropertiesJspreadsheetHelper.createTable(root);
            } else {
                protocolDisplayInstancePropertiesJspreadsheetHelper.classes = classes;
                protocolDisplayInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolDisplayInstancePropertiesJspreadsheetHelper.setData(root);
            }
        },
        error: function () {
            mini.unmask(divId);
            mini.alert(_loginUserLanguageResource.requestFailed);
        }
    });
}

//================================================================
//显示实例属性表格 Helper
//================================================================
var ProtocolDisplayInstancePropertiesJspreadsheetHelper = {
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
function refreshDisplayInstanceProtocolTree() {
    var tree = mini.get('displayInstanceProtocolTree');
    if (tree) tree.load();
}

function refreshDisplayInstanceList() {
    var tree = mini.get('displayInstanceList');
    if (tree) tree.load();
}

// ================================================================
// 5. 保存显示实例配置
// ================================================================
function saveDisplayInstanceConfigData() {
    if (!_currentDisplayInstanceNode) {
        mini.alert(_loginUserLanguageResource.checkOne);
        return;
    }

    if (_currentDisplayInstanceNode.classes !== 1) {
        return;
    }

    var helper = protocolDisplayInstancePropertiesJspreadsheetHelper;
    if (!helper || !helper.sheet) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }

    var propertiesData = helper.sheet.getData();
    if (!propertiesData || propertiesData.length < 3) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }

    var node = _currentDisplayInstanceNode;
    var saveData = {};

    saveData.id = node.id;
    saveData.code = node.code;
    saveData.oldName = node.text;
    saveData.name = propertiesData[0][2];
    saveData.displayUnitId = node.displayUnitId;
    saveData.displayUnitName = propertiesData[1][2];
    saveData.sort = propertiesData[2][2];

    saveModbusProtocolDisplayInstanceData(saveData);
}

// ================================================================
// 6. 统一提交函数
// ================================================================
function saveModbusProtocolDisplayInstanceData(saveData) {
    var protocolList = [];
    if (_currentDisplayInstanceProtocolNode) {
        if (_currentDisplayInstanceProtocolNode.classes === 1) {
            protocolList.push(_currentDisplayInstanceProtocolNode.code);
        } else {
            if (isNotVal(_currentDisplayInstanceProtocolNode.children)) {
                for (var i = 0; i < _currentDisplayInstanceProtocolNode.children.length; i++) {
                    protocolList.push(_currentDisplayInstanceProtocolNode.children[i].code);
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
        url: context + '/acquisitionUnitManagerController/saveProtocolDisplayInstanceData',
        data: {
            data: JSON.stringify(saveData),
            protocolCodes: protocolCodes
        },
        dataType: 'json',
        success: function (response) {
            mini.unmask(document.body);
            if (response && response.success) {
                if (saveData.delidslist && saveData.delidslist.length > 0) {
                    _selectedDisplayInstanceId = null;
                    _currentDisplayInstanceNode = null;
                    mini.alert(_loginUserLanguageResource.deleteSuccessfully);
                } else {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                }
                refreshDisplayInstanceList();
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
function onDisplayInstanceTreeBeforeMenu(e) {
    var tree = mini.get('displayInstanceList');
    var menu = e.sender;
    var node = tree ? tree.getSelectedNode() : null;

    if (!node || node.classes !== 1) {
        e.cancel = true;
        if (e.htmlEvent) e.htmlEvent.preventDefault();
        return;
    }

    var deleteText = _loginUserLanguageResource.deleteData;
    var el = document.getElementById('displayInstanceTreeMenuDeleteText');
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

function deleteDisplayInstanceNode(e) {
    var tree = mini.get('displayInstanceList');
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
                saveModbusProtocolDisplayInstanceData(configInfo);
            }
        }
    );
}

// ================================================================
// 8. 打开添加显示实例窗口
// ================================================================
function addDisplayInstanceInfo() {
    var deviceTree = mini.get('deviceTypeTree');
    if (!deviceTree) return;
    var selectedDeviceNode = deviceTree.getSelectedNode();
    if (!selectedDeviceNode) {
        mini.alert(_loginUserLanguageResource.selectDeviceType);
        return;
    }
    var deviceTypeIds = selectedDeviceTypeId || '';

    var protocolList = '';
    if (_currentDisplayInstanceProtocolNode) {
        if (_currentDisplayInstanceProtocolNode.classes === 1) {
            protocolList = _currentDisplayInstanceProtocolNode.code || '';
        } else if (_currentDisplayInstanceProtocolNode.classes === 0) {
            var codes = [];
            if (_currentDisplayInstanceProtocolNode.children) {
                for (var i = 0; i < _currentDisplayInstanceProtocolNode.children.length; i++) {
                    codes.push(_currentDisplayInstanceProtocolNode.children[i].code);
                }
            }
            protocolList = codes.join(',');
        }
    }

    mini.open({
        title: _loginUserLanguageResource.addDisplayInstance,
        url: context + '/miniui-app/modules/driverConfig/displayInstanceAddWindow.jsp',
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
                refreshDisplayInstanceList();
            };

            contentWindow._parentSetNewInstanceName = function (name) {
                window._newDisplayInstanceName = name;
            };
        }
    });
}

// ================================================================
// 9. 打开导出显示实例窗口
// ================================================================
function openExportDisplayInstanceWindow() {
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
        title: _loginUserLanguageResource.exportDisplayInstance,
        url: context + '/miniui-app/modules/driverConfig/exportDisplayInstanceWindow.jsp',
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
// 10. 打开导入显示实例窗口
// ================================================================
function openImportDisplayInstanceWindow() {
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
        title: _loginUserLanguageResource.importDisplayInstance,
        url: context + '/miniui-app/modules/driverConfig/importDisplayInstanceWindow.jsp',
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

            contentWindow.parent.refreshDisplayInstanceList = function () {
                refreshDisplayInstanceList();
            };
        }
    });
}