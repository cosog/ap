// ================================================================
// 报表实例配置模块（只有一棵实例树，无协议树）
// ================================================================

// ---------- 状态变量 ----------
var _currentReportInstanceNode = null;
var _selectedReportInstanceId = null;

var protocolReportInstancePropertiesJspreadsheetHelper = null;

function clearReportInstanceRightSide() {
    safeDestroyJspreadsheetHelpers(['protocolReportInstancePropertiesJspreadsheetHelper']);

    clearContainers(['reportInstancePropertiesContainer']);

    _currentReportInstanceNode = null;
    _selectedReportInstanceId = null;
}


// ================================================================
// 1. 实例树事件
// ================================================================

// 报表实例树 beforeload：无额外参数
function onReportInstanceTreeBeforeLoad(e) {
    // 无参
}

function onReportInstanceTreeLoad(e) {
    var tree = e.sender;
 // ★ 首次加载时设置列
    if (!tree._columnsSet) {
        tree.setColumns([
            {
                field: 'text',
                name: 'taskname',
                header: _loginUserLanguageResource.reportInstanceList,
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
    if (window._newReportInstanceName) {
        (function find(node) {
            if (node.text === window._newReportInstanceName && node.classes === 1) {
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
        if (targetNode) window._newReportInstanceName = null;
    }

    // ★ 2. 恢复上次选中
    if (!targetNode && _selectedReportInstanceId) {
        (function find(node) {
            if (node.id === _selectedReportInstanceId && node.classes === 1) {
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
        clearReportInstanceRightSide();
        return;
    }
    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}

function onReportInstanceTreeSelect(e) {
    var node = e.node;
    if (!node) return;

    _currentReportInstanceNode = node;
    _selectedReportInstanceId = node.id;

    loadReportInstanceProperties(node);
}

// 加载实例树
function loadReportInstanceTree() {
    var tree = mini.get('reportInstanceList');
    if (!tree) return;
    if (!tree.getUrl()) {
        tree.setUrl(context + '/acquisitionUnitManagerController/modbusReportInstanceConfigTreeData');
    }
    tree.load();
}

// ================================================================
// 2. 加载报表实例属性表
// ================================================================
function loadReportInstanceProperties(node) {
    if (!node) return;

    var container = document.getElementById('reportInstancePropertiesContainer');
    if (!container) return;

    // 销毁旧表
    if (protocolReportInstancePropertiesJspreadsheetHelper) {
        if (protocolReportInstancePropertiesJspreadsheetHelper.sheet) {
            protocolReportInstancePropertiesJspreadsheetHelper.destroy();
        }
        protocolReportInstancePropertiesJspreadsheetHelper = null;
    }

    var divId = 'reportInstancePropertiesContainer';
    var mask = mini.mask({
        el: divId,
        cls: 'mini-mask-loading',
        html: _loginUserLanguageResource.loadingData
    });

    $.ajax({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitList',
        dataType: 'json',
        success: function (response) {
            mini.unmask(divId);

            var unitList = response.unitList || [];

            var root = [];
            var hiddenRows = [];
            var classes = node.classes;

            if (classes === 0) {
                root.push({
                    id: 1,
                    title: _loginUserLanguageResource.rootNode,
                    value: _loginUserLanguageResource.instanceList
                });
            } else if (classes === 1) {
                // ★ 5 行：中文 / 英文 / 俄文 / 报表单元 / 序号
                // 根据 _loginUserLanguageList 决定每行是否隐藏
                var langList = (typeof _loginUserLanguageList !== 'undefined' && _loginUserLanguageList) ? _loginUserLanguageList : [];

                // 中文
                root.push({ id: 1, title: _loginUserLanguageResource.language_zh_CN, value: node.name_zh_CN });
                if (isExist(langList, 1) === 0) hiddenRows.push(0);

                // 英文
                root.push({ id: 2, title: _loginUserLanguageResource.language_en, value: node.name_en });
                if (isExist(langList, 2) === 0) hiddenRows.push(1);

                // 俄文
                root.push({ id: 3, title: _loginUserLanguageResource.language_ru, value: node.name_ru });
                if (isExist(langList, 3) === 0) hiddenRows.push(2);

                // 报表单元
                root.push({ id: 4, title: _loginUserLanguageResource.reportUnit, value: node.unitName });

                // 序号
                root.push({ id: 5, title: _loginUserLanguageResource.sequenceNumber, value: node.sort });
            } else if (classes === 2) {
                root.push({ id: 1, title: _loginUserLanguageResource.reportUnit, value: node.text });
            }

            if (protocolReportInstancePropertiesJspreadsheetHelper == null ||
                protocolReportInstancePropertiesJspreadsheetHelper.sheet == undefined) {

                protocolReportInstancePropertiesJspreadsheetHelper =
                    ProtocolReportInstancePropertiesJspreadsheetHelper.createNew('reportInstancePropertiesContainer');

                protocolReportInstancePropertiesJspreadsheetHelper.colHeaders = [
                    _loginUserLanguageResource.idx,
                    _loginUserLanguageResource.variable,
                    _loginUserLanguageResource.value
                ];
                protocolReportInstancePropertiesJspreadsheetHelper.columns = [
                    { data: 'id' },
                    { data: 'title' },
                    { data: 'value' }
                ];
                protocolReportInstancePropertiesJspreadsheetHelper.classes = classes;
                protocolReportInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolReportInstancePropertiesJspreadsheetHelper.createTable(root);
            } else {
                protocolReportInstancePropertiesJspreadsheetHelper.classes = classes;
                protocolReportInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolReportInstancePropertiesJspreadsheetHelper.setData(root);
            }

            // 处理隐藏行
            if (protocolReportInstancePropertiesJspreadsheetHelper
                && protocolReportInstancePropertiesJspreadsheetHelper.sheet) {
                var plugin = protocolReportInstancePropertiesJspreadsheetHelper.sheet;
                if (hiddenRows.length > 0) {
                    for (var _hi = 0; _hi < hiddenRows.length; _hi++) { protocolReportInstancePropertiesJspreadsheetHelper.sheet.hideRow(hiddenRows[_hi]); }
                } else {
                    for (var _hr = 0; _hr <= 2; _hr++) {
                        try { protocolReportInstancePropertiesJspreadsheetHelper.sheet.showRow(_hr); } catch (e) {}
                    }
                }
                protocolReportInstancePropertiesJspreadsheetHelper.sheet.updateTable();
            }
        },
        error: function () {
            mini.unmask(divId);
            mini.alert(_loginUserLanguageResource.requestFailed);
        }
    });
}

//================================================================
//报表实例属性表格 Helper
//================================================================
var ProtocolReportInstancePropertiesJspreadsheetHelper = {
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
                var special = [3];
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

        helper.createTable = function(data, hiddenRows) {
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
                    if (y === 3) return;
                    var lang = (typeof loginUserLanguage !== 'undefined' ? String(loginUserLanguage).toUpperCase() : '');
                    if (y === 0 && lang === 'ZH_CN' && (value === undefined || value === null || value === '')) return oldValue;
                    if (y === 1 && lang === 'EN' && (value === undefined || value === null || value === '')) return oldValue;
                    if (y === 2 && lang === 'RU' && (value === undefined || value === null || value === '')) return oldValue;
                    if (y === 4 && !(value === '' || value === null || !isNaN(value))) return oldValue;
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
                                    if (y === 3) {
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
            if (hiddenRows && hiddenRows.length > 0) {
                for (var i = 0; i < hiddenRows.length; i++) {
                    try { helper.sheet.hideRow(parseInt(hiddenRows[i], 10)); } catch (e) {}
                }
            }
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data, hiddenRows) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                var maxRows = helper.sheet.getData().length;
                for (var i = 0; i < maxRows; i++) {
                    try { helper.sheet.showRow(i); } catch (e) {}
                }
                if (hiddenRows && hiddenRows.length > 0) {
                    for (var i = 0; i < hiddenRows.length; i++) {
                        try { helper.sheet.hideRow(parseInt(hiddenRows[i], 10)); } catch (e) {}
                    }
                }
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
// 3. 刷新
// ================================================================
function refreshReportInstanceList() {
    var tree = mini.get('reportInstanceList');
    if (tree) tree.load();
}

// ================================================================
// 4. 保存报表实例配置
// ================================================================
function saveReportInstanceData() {
    if (!_currentReportInstanceNode) {
        mini.alert(_loginUserLanguageResource.checkOne);
        return;
    }
    if (_currentReportInstanceNode.classes !== 1) return;

    var helper = protocolReportInstancePropertiesJspreadsheetHelper;
    if (!helper || !helper.sheet) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }

    var propertiesData = helper.sheet.getData();
    if (!propertiesData || propertiesData.length < 5) {
        mini.alert(_loginUserLanguageResource.noDataToSave);
        return;
    }

    var node = _currentReportInstanceNode;
    var saveData = {};

    saveData.id = node.id;
    saveData.code = node.code;
    saveData.oldName = node.text;
    // ★ 物理行索引固定：0/1/2=名称, 3=报表单元, 4=序号
    saveData.name_zh_CN = propertiesData[0][2];
    saveData.name_en = propertiesData[1][2];
    saveData.name_ru = propertiesData[2][2];
    saveData.unitName = propertiesData[3][2];
    saveData.sort = propertiesData[4][2];

    saveModbusProtocolReportInstanceData(saveData);
}

// ================================================================
// 5. 统一提交函数
// ================================================================
function saveModbusProtocolReportInstanceData(saveData) {
    var mask = mini.mask({
        el: document.body,
        html: _loginUserLanguageResource.updateWait
    });

    $.ajax({
        type: 'POST',
        url: context + '/acquisitionUnitManagerController/saveProtocolReportInstanceData',
        data: { data: JSON.stringify(saveData) },
        dataType: 'json',
        success: function (response) {
            mini.unmask(document.body);
            if (response && response.success) {
                if (saveData.delidslist && saveData.delidslist.length > 0) {
                    _selectedReportInstanceId = null;
                    _currentReportInstanceNode = null;
                    mini.alert(_loginUserLanguageResource.deleteSuccessfully);
                } else {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully);
                }
                refreshReportInstanceList();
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
// 6. 右键菜单
// ================================================================
function onReportInstanceTreeBeforeMenu(e) {
    var tree = mini.get('reportInstanceList');
    var menu = e.sender;
    var node = tree ? tree.getSelectedNode() : null;

    if (!node || node.classes !== 1) {
        e.cancel = true;
        if (e.htmlEvent) e.htmlEvent.preventDefault();
        return;
    }

    var deleteText = _loginUserLanguageResource.deleteData;
    var el = document.getElementById('reportInstanceTreeMenuDeleteText');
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

function deleteReportInstanceNode(e) {
    var tree = mini.get('reportInstanceList');
    var node = tree ? tree.getSelectedNode() : null;
    if (!node) return;
    if (node.classes !== 1) return;

    mini.confirm(
        _loginUserLanguageResource.confirmDelete,
        _loginUserLanguageResource.confirm,
        function (action) {
            if (action === 'ok') {
                var configInfo = { delidslist: [node.id] };
                saveModbusProtocolReportInstanceData(configInfo);
            }
        }
    );
}

// ================================================================
// 7. 打开添加报表实例窗口
// ================================================================
function addReportInstanceInfo() {
    var deviceTree = mini.get('deviceTypeTree');
    if (!deviceTree) return;
    var selectedDeviceNode = deviceTree.getSelectedNode();
    if (!selectedDeviceNode) {
        mini.alert(_loginUserLanguageResource.selectDeviceType);
        return;
    }
    var deviceTypeIds = selectedDeviceTypeId || '';
    var deviceTypeName = getNodePath(deviceTree, selectedDeviceNode);

    mini.open({
        title: _loginUserLanguageResource.addReportInstance,
        url: context + '/miniui-app/modules/driverConfig/reportInstanceAddWindow.jsp',
        width: 500,
        height: 380,
        modal: true,
        allowResize: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;

            contentWindow.setData({
                deviceTypeIds: deviceTypeIds,
                deviceTypeName: deviceTypeName
            });

            contentWindow._parentRefreshInstanceTree = function () {
                refreshReportInstanceList();
            };
            contentWindow._parentSetNewInstanceName = function (name) {
                window._newReportInstanceName = name;
            };
        }
    });
}

// ================================================================
// 8. 打开导出报表实例窗口
// ================================================================
function openExportReportInstanceWindow() {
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
        title: _loginUserLanguageResource.exportReportInstance,
        url: context + '/miniui-app/modules/driverConfig/exportReportInstanceWindow.jsp',
        width: 450,
        height: 600,
        modal: true,
        allowResize: true,
        maxable: true,
        onload: function () {
            var iframe = this.getIFrameEl();
            var contentWindow = iframe.contentWindow;
            contentWindow.setData({ deviceTypeIds: deviceTypeIds });
        }
    });
}

// ================================================================
// 9. 打开导入报表实例窗口
// ================================================================
function openImportReportInstanceWindow() {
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
        title: _loginUserLanguageResource.importReportInstance,
        url: context + '/miniui-app/modules/driverConfig/importReportInstanceWindow.jsp',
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
            contentWindow.parent.refreshReportInstanceList = function () {
                refreshReportInstanceList();
            };
        }
    });
}