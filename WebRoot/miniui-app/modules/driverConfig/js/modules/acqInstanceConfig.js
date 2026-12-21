// ================================================================
// 采控实例配置模块
// ================================================================

// ---------- 状态变量 ----------
var _currentAcqInstanceProtocolNode = null;   // 当前选中的协议节点
var _currentAcqInstanceNode = null;           // 当前选中的实例节点
var _selectedAcqInstanceId = null;            // 上次选中的实例 ID（用于恢复）

var protocolConfigInstancePropertiesJspreadsheetHelper = null;

function clearAcqInstanceRightSide() {
    safeDestroyJspreadsheetHelpers(['protocolConfigInstancePropertiesJspreadsheetHelper']);

    clearContainers(['acqInstancePropertiesContainer']);

    _currentAcqInstanceNode = null;
    _selectedAcqInstanceId = null;
}

function clearAcqInstanceListTree() {
    var tree = mini.get('acqInstanceList');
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

/**
 * 协议树加载前：附加设备类型 ID 参数
 * 对应原 store: ModbusProtocolAcqInstanceProtocolTreeInfoStore.beforeload
 */
function onAcqInstanceProtocolTreeBeforeLoad(e) {
    var params = e.params || {};
    if (typeof selectedDeviceTypeId !== 'undefined' && selectedDeviceTypeId) {
        params.deviceTypeIds = selectedDeviceTypeId;
    }
    e.params = params;
}

/**
 * 协议树加载完成：自动选中第一个协议或上次选中的协议
 */
function onAcqInstanceProtocolTreeLoad(e) {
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

    // 否则选第一个协议节点（classes === 1）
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
        _currentAcqInstanceProtocolNode = null;
        _selectedProtocolTreeNodeCode = null;

        clearAcqInstanceListTree();
        clearAcqInstanceRightSide();
        return;
    }

    setTimeout(function () { tree.selectNode(targetNode); }, 50);

}

/**
 * 协议树节点选中：加载对应的实例列表
 */
function onAcqInstanceProtocolTreeSelect(e) {
    var node = e.node;
    _currentAcqInstanceProtocolNode = node;

    if (node && node.classes === 1) {
        // 记录选中的协议 code
        _selectedProtocolTreeNodeCode = node.code;
        // 清空实例选中状态
        _selectedAcqInstanceId = null;
    }

    loadAcqInstanceList(node);
}

/**
 * 加载实例列表树
 */
function loadAcqInstanceList(protocolNode) {
    var tree = mini.get('acqInstanceList');
    if (!tree) return;

    // 设置 URL（首次）
    if (!tree.getUrl()) {
        tree.setUrl(context + '/acquisitionUnitManagerController/modbusInstanceConfigTreeData');
    }

    tree.load();
}

// ================================================================
// 2. 实例列表树事件
// ================================================================

/**
 * 实例列表加载前：附加协议参数
 * 对应原 store: ModbusProtocolInstanceTreeInfoStore.beforeload
 */
function onAcqInstanceListBeforeLoad(e) {
    var params = e.params || {};
    if (_currentAcqInstanceProtocolNode) {
        if (_currentAcqInstanceProtocolNode.classes === 1) {
            params.protocol = _currentAcqInstanceProtocolNode.code;
        } else {
            // 目录节点：收集所有子协议 code
            var protocolList = [];
            if (isNotVal(_currentAcqInstanceProtocolNode.children)) {
                for (var i = 0; i < _currentAcqInstanceProtocolNode.children.length; i++) {
                    protocolList.push(_currentAcqInstanceProtocolNode.children[i].code);
                }
            }
            params.protocol = protocolList.join(",");
        }
    }
    e.params = params;
}

/**
 * 实例列表加载完成：自动选中第一个实例或上次选中的实例
 */
function onAcqInstanceListLoad(e) {
    var tree = e.sender;
    
 // ★ 首次加载时设置列
    if (!tree._columnsSet) {
        tree.setColumns([
            {
                field: 'text',
                name: 'taskname',
                header: _loginUserLanguageResource.acqInstanceList,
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

    // ★ 1. 优先高亮新增的实例（名称匹配 + classes === 1）
    if (window._newAcqInstanceName) {
        (function find(node) {
            if (node.text === window._newAcqInstanceName && node.classes === 1) {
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

        if (targetNode) {
            window._newAcqInstanceName = null; // 清除标记
        }
    }

    // ★ 2. 若没有新增高亮，按之前选中的实例 ID 恢复
    if (!targetNode && _selectedAcqInstanceId) {
        (function find(node) {
            if (node.id === _selectedAcqInstanceId && node.classes === 1) {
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

    // ★ 3. 若无目标，则选第一个实例节点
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
        clearAcqInstanceRightSide();
        return;
    }

    setTimeout(function () { tree.selectNode(targetNode); }, 50);
}
/**
 * 实例列表节点选中：显示实例属性
 */
function onAcqInstanceListSelect(e) {
    var node = e.node;
    if (!node) return;

    _currentAcqInstanceNode = node;
    _selectedAcqInstanceId = node.id;

    loadAcqInstanceProperties(node);
}

//================================================================
//加载采控实例属性表
//================================================================
function loadAcqInstanceProperties(node) {
 if (!node) return;

 var container = document.getElementById('acqInstancePropertiesContainer');
 if (!container) return;

 // 销毁旧表格
 if (protocolConfigInstancePropertiesJspreadsheetHelper) {
     if (protocolConfigInstancePropertiesJspreadsheetHelper.sheet) {
         protocolConfigInstancePropertiesJspreadsheetHelper.destroy();
     }
     protocolConfigInstancePropertiesJspreadsheetHelper = null;
 }

 // ★ 收集协议列表（从选中的协议树节点获取）
 var protocolList = [];
 if (_currentAcqInstanceProtocolNode) {
     if (_currentAcqInstanceProtocolNode.classes === 1) {
         protocolList.push(_currentAcqInstanceProtocolNode.code);
     } else {
         if (isNotVal(_currentAcqInstanceProtocolNode.children)) {
             for (var i = 0; i < _currentAcqInstanceProtocolNode.children.length; i++) {
                 protocolList.push(_currentAcqInstanceProtocolNode.children[i].code);
             }
         }
     }
 }
 
 var divId='acqInstancePropertiesContainer';
 var mask = mini.mask({
     el: divId,
     cls: 'mini-mask-loading',
     html: _loginUserLanguageResource.loadingData
 });

 // ★ 请求采集单元列表（用于下拉框）
 $.ajax({
     method: 'POST',
     url: context + '/acquisitionUnitManagerController/getAcqUnitList',
     dataType: 'json',
     data: { protocol: protocolList.join(',') },
     success: function (response) {
    	 mini.unmask(divId);
    	 
    	 var unitList = response.unitList || [];
         var unitIdNameList = response.unitIdNameList || [];

         var root = [];
         var hiddenRows = [];
         var classes = node.classes;

         // ---- 构建表格数据 ----
         if (classes === 0) {
             root.push({
                 id: 1,
                 title: _loginUserLanguageResource.rootNode,
                 value: _loginUserLanguageResource.instanceList
             });
         } else if (classes === 1) {
             // 实例节点
             root.push({ id: 1, title: _loginUserLanguageResource.instanceName, value: node.text });
             root.push({
                 id: 2,
                 title: _loginUserLanguageResource.acqUnit,
                 value: (node.protocol || '') + '/' + (node.unitName || '')
             });
             root.push({ id: 3, title: _loginUserLanguageResource.acqProtocolType, value: node.acqProtocolType });

             var acqProtocolType = node.acqProtocolType || '';
             if (acqProtocolType.indexOf('private-') === 0) {
                 hiddenRows = [4, 5, 6, 7, 8, 9, 10, 11];
             }

             root.push({ id: 4, title: _loginUserLanguageResource.ctrlProtocolType, value: node.ctrlProtocolType });
             root.push({
                 id: 5,
                 title: _loginUserLanguageResource.signInPrefixSuffixHex,
                 value: parseInt(node.signInPrefixSuffixHex) === 1
             });
             root.push({ id: 6, title: _loginUserLanguageResource.signInPrefix + '(HEX/ASC)', value: node.signInPrefix });
             root.push({ id: 7, title: _loginUserLanguageResource.signInSuffix + '(HEX/ASC)', value: node.signInSuffix });
             root.push({
                 id: 8,
                 title: _loginUserLanguageResource.signInIDHex,
                 value: parseInt(node.signInIDHex) === 1
             });
             root.push({
                 id: 9,
                 title: _loginUserLanguageResource.heartbeatPrefixSuffixHex,
                 value: parseInt(node.heartbeatPrefixSuffixHex) === 1
             });
             root.push({ id: 10, title: _loginUserLanguageResource.heartbeatPrefix + '(HEX/ASC)', value: node.heartbeatPrefix });
             root.push({ id: 11, title: _loginUserLanguageResource.heartbeatSuffix + '(HEX/ASC)', value: node.heartbeatSuffix });
             root.push({
                 id: 12,
                 title: _loginUserLanguageResource.packetSendInterval + '(ms)',
                 value: node.packetSendInterval
             });

             // ★ 序号 id 根据隐藏行数动态调整
             var sortId = 13;
             if (hiddenRows.length > 0) {
                 sortId = 13 - hiddenRows.length;
             }
             root.push({ id: sortId, title: _loginUserLanguageResource.sequenceNumber, value: node.sort });

         } else if (classes === 2) {
             // 采集单元节点
             root.push({ id: 1, title: _loginUserLanguageResource.acqUnit, value: node.text });
         }

         // ---- 创建 / 复用 Helper ----
         if (protocolConfigInstancePropertiesJspreadsheetHelper == null
             || protocolConfigInstancePropertiesJspreadsheetHelper.sheet == undefined) {

             protocolConfigInstancePropertiesJspreadsheetHelper =
                 ProtocolConfigInstancePropertiesJspreadsheetHelper.createNew('acqInstancePropertiesContainer');

             protocolConfigInstancePropertiesJspreadsheetHelper.colHeaders = [
                 _loginUserLanguageResource.idx,
                 _loginUserLanguageResource.variable,
                 _loginUserLanguageResource.value
             ];
             protocolConfigInstancePropertiesJspreadsheetHelper.columns = [
                 { data: 'id' },
                 { data: 'title' },
                 { data: 'value' }
             ];
             protocolConfigInstancePropertiesJspreadsheetHelper.classes = classes;
             protocolConfigInstancePropertiesJspreadsheetHelper.unitList = unitList;
             protocolConfigInstancePropertiesJspreadsheetHelper.unitIdNameList = unitIdNameList;
             protocolConfigInstancePropertiesJspreadsheetHelper.createTable(root);

         } else {
             protocolConfigInstancePropertiesJspreadsheetHelper.classes = classes;
             protocolConfigInstancePropertiesJspreadsheetHelper.unitList = unitList;
             protocolConfigInstancePropertiesJspreadsheetHelper.unitIdNameList = unitIdNameList;
             protocolConfigInstancePropertiesJspreadsheetHelper.setData(root);
         }

         // ---- 处理隐藏行 ----
         if (protocolConfigInstancePropertiesJspreadsheetHelper
             && protocolConfigInstancePropertiesJspreadsheetHelper.sheet) {
             var plugin = protocolConfigInstancePropertiesJspreadsheetHelper.sheet;
             if (hiddenRows.length > 0) {
                 for (var _hi = 0; _hi < hiddenRows.length; _hi++) { protocolConfigInstancePropertiesJspreadsheetHelper.sheet.hideRow(hiddenRows[_hi]); }
             } else {
                 for (var _hi = 0; _hi < hiddenRows.length; _hi++) { protocolConfigInstancePropertiesJspreadsheetHelper.sheet.showRow(hiddenRows[_hi]); }
             }
             protocolConfigInstancePropertiesJspreadsheetHelper.sheet.updateTable();
         }
     },
     error: function () {
    	 mini.unmask(divId);
         mini.alert(_loginUserLanguageResource.requestFailed);
     }
 });
}


// ================================================================
// 刷新方法
// ================================================================
function refreshAcqInstanceProtocolTree() {
    var tree = mini.get('acqInstanceProtocolTree');
    if (tree) tree.load();
}

function refreshAcqInstanceList() {
    var tree = mini.get('acqInstanceList');
    if (tree) tree.load();
}

//================================================================
//采控实例属性表格 Helper
//================================================================
var ProtocolConfigInstancePropertiesJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.unitList = [];
        helper.validresult = true;
        helper.AllData = [];
        helper._resizeTimer = null;
        helper.unitIdNameList = [];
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
                var special = [1, 2, 3, 4, 7, 8];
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
                    if (y === 0 && (value === undefined || value === null || value === '')) return oldValue; // 实例名称非空
                    if (y === 2 || y === 3) return; // 协议类型下拉由原生 select 写回
                    if ((y === 11 || y === 12) && !(value === '' || value === null || !isNaN(value))) return oldValue; // 数字列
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
                                    if (y === 2) {
                                        td.innerHTML = '';
                                        td.style.padding = '0';
                                        var select = document.createElement('select');
                                        select.style.width = '100%'; select.style.height = '100%';
                                        select.style.border = 'none'; select.style.outline = 'none';
                                        select.style.backgroundColor = 'transparent'; select.style.boxSizing = 'border-box';
                                        select.style.fontSize = '13px'; select.style.textAlign = 'center';
                                        select.style.textAlignLast = 'center'; select.style.cursor = 'pointer';
                                        select.style.color = '#000000';
                                        ['modbus-tcp', 'modbus-rtu', 'private-kd93', 'private-lq1000', 'private-g771'].forEach(function(opt) {
                                            var option = document.createElement('option');
                                            option.value = opt; option.text = opt;
                                            if (String(opt) === String(value)) option.selected = true;
                                            select.appendChild(option);
                                        });
                                        select.onchange = function() {
                                            worksheet.setValueFromCoords(x, y, this.value, true);
                                            var pv = this.value;
                                            var isPrivate = (String(pv).indexOf('private-') === 0);
                                            for (var k = 4; k <= 11; k++) {
                                                try { isPrivate ? worksheet.hideRow(k) : worksheet.showRow(k); } catch (e) {}
                                            }
                                            worksheet.setValueFromCoords(0, 12, isPrivate ? 5 : 13, true);
                                            helper.applyStyles();
                                            helper.resizeColumnsToFit(worksheet, element.clientWidth);
                                        };
                                        select.onmousedown = function(e) { e.stopPropagation(); };
                                        select.onclick = function(e) { e.stopPropagation(); };
                                        td.appendChild(select);
                                        return;
                                    }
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
                                        ['modbus-tcp', 'modbus-rtu'].forEach(function(opt) {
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
                                    if (y === 4 || y === 7 || y === 8) {
                                        td.innerHTML = '';
                                        td.style.textAlign = 'center';
                                        var checkbox = document.createElement('input');
                                        checkbox.type = 'checkbox';
                                        checkbox.checked = (value == true || value == 'true' || value == 1);
                                        checkbox.style.cursor = 'pointer';
                                        checkbox.onchange = function() {
                                            worksheet.setValueFromCoords(x, y, this.checked, true);
                                        };
                                        checkbox.onmousedown = function(e) { e.stopPropagation(); };
                                        td.appendChild(checkbox);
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


//================================================================
//打开"添加采控实例"窗口
//================================================================
function addAcqInstanceInfo() {
 var deviceTree = mini.get('deviceTypeTree');
 if (!deviceTree) return;
 var selectedDeviceNode = deviceTree.getSelectedNode();
 if (!selectedDeviceNode) {
     mini.alert(_loginUserLanguageResource.selectDeviceType);
     return;
 }
 var deviceTypeIds = selectedDeviceTypeId || '';

 // 收集当前选中的协议 code（用于过滤采集单元树）
 var protocolList = '';
 if (_currentAcqInstanceProtocolNode) {
     if (_currentAcqInstanceProtocolNode.classes === 1) {
         protocolList = _currentAcqInstanceProtocolNode.code || '';
     } else if (_currentAcqInstanceProtocolNode.classes === 0) {
         var codes = [];
         if (_currentAcqInstanceProtocolNode.children) {
             for (var i = 0; i < _currentAcqInstanceProtocolNode.children.length; i++) {
                 codes.push(_currentAcqInstanceProtocolNode.children[i].code);
             }
         }
         protocolList = codes.join(',');
     }
 }

 mini.open({
     title: _loginUserLanguageResource.addAcqInstance,
     url: context + '/miniui-app/modules/driverConfig/acqInstanceAddWindow.jsp',
     width: 520,
     height: 650,
     modal: true,
     allowResize: true,
     onload: function () {
         var iframe = this.getIFrameEl();
         var contentWindow = iframe.contentWindow;

         contentWindow.setData({
             deviceTypeIds: deviceTypeIds,
             protocolList: protocolList
         });

         // 刷新实例列表树（新增成功后回调）
         contentWindow._parentRefreshInstanceTree = function () {
             refreshAcqInstanceList();
         };

         // 新增成功后，将实例名称告知父页面，用于树加载后高亮
         contentWindow._parentSetNewInstanceName = function (name) {
             window._newAcqInstanceName = name;
         };
     },
     ondestroy: function (action) {
         // 新增成功时已在子窗口中回调刷新
     }
 });
}

//================================================================
//保存采控实例配置
//================================================================
function saveAcqInstanceConfigData() {
 if (!_currentAcqInstanceNode) {
     mini.alert(_loginUserLanguageResource.checkOne);
     return;
 }

 // 只处理实例节点（classes === 1）
 if (_currentAcqInstanceNode.classes !== 1) {
     return;
 }

 var helper = protocolConfigInstancePropertiesJspreadsheetHelper;
 if (!helper || !helper.sheet) {
     mini.alert(_loginUserLanguageResource.noDataToSave);
     return;
 }

 // ★ 关键：getData() 返回的始终是完整数据（包含被隐藏的行）
 var propertiesData = helper.sheet.getData();
 if (!propertiesData || propertiesData.length < 13) {
     mini.alert(_loginUserLanguageResource.noDataToSave);
     return;
 }

 var node = _currentAcqInstanceNode;
 var saveData = {};

 // ---- 节点基础信息 ----
 saveData.id = node.id;
 saveData.code = node.code;
 saveData.oldName = node.text;
 saveData.protocol = node.protocol;
 saveData.protocolDeviceTypeAllPath = node.protocolDeviceTypeAllPath;

 // ---- 属性表逐行读取----
 saveData.name = propertiesData[0][2];               // 实例名称
 saveData.unitId = node.unitId;                      // 采集单元 ID（取自节点）
 saveData.unitName = propertiesData[1][2];           // 采集单元名称
 saveData.acqProtocolType = propertiesData[2][2];    // 采集协议类型
 saveData.ctrlProtocolType = propertiesData[3][2];   // 控制协议类型

 // 复选框：true → 1，其余 → 0
 saveData.signInPrefixSuffixHex = (propertiesData[4][2] === true) ? 1 : 0;
 saveData.signInPrefix = propertiesData[5][2];
 saveData.signInSuffix = propertiesData[6][2];
 saveData.signInIDHex = (propertiesData[7][2] === true) ? 1 : 0;
 saveData.heartbeatPrefixSuffixHex = (propertiesData[8][2] === true) ? 1 : 0;
 saveData.heartbeatPrefix = propertiesData[9][2];
 saveData.heartbeatSuffix = propertiesData[10][2];
 saveData.packetSendInterval = propertiesData[11][2];
 saveData.sort = propertiesData[12][2];

 // 提交
 saveModbusProtocolAcqInstanceData(saveData);
}

//================================================================
//统一提交函数
//================================================================
function saveModbusProtocolAcqInstanceData(saveData) {
 // 收集当前协议列表（用于后端定位数据）
 var protocolList = [];
 if (_currentAcqInstanceProtocolNode) {
     if (_currentAcqInstanceProtocolNode.classes === 1) {
         protocolList.push(_currentAcqInstanceProtocolNode.code);
     } else {
         if (isNotVal(_currentAcqInstanceProtocolNode.children)) {
             for (var i = 0; i < _currentAcqInstanceProtocolNode.children.length; i++) {
                 protocolList.push(_currentAcqInstanceProtocolNode.children[i].code);
             }
         }
     }
 }
 var protocols = protocolList.join(',');

 var mask = mini.mask({
     el: document.body,
     html: _loginUserLanguageResource.updateWait
 });

 $.ajax({
     type: 'POST',
     url: context + '/acquisitionUnitManagerController/saveProtocolInstanceData',
     data: {
         data: JSON.stringify(saveData),
         protocols: protocols
     },
     dataType: 'json',
     success: function (response) {
         mini.unmask(document.body);

         if (response && response.success) {
             // 删除 vs 保存：区分提示
             if (saveData.delidslist && saveData.delidslist.length > 0) {
                 _selectedAcqInstanceId = null;
                 _currentAcqInstanceNode = null;
                 mini.alert(_loginUserLanguageResource.deleteSuccessfully);
             } else {
                 mini.alert(_loginUserLanguageResource.savedSuccessfully);
             }
             // 刷新实例列表
             refreshAcqInstanceList();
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

//================================================================
//右键菜单：打开前事件
//================================================================
function onAcqInstanceTreeBeforeMenu(e) {
 var tree = mini.get('acqInstanceList');
 var menu = e.sender;
 var node = tree ? tree.getSelectedNode() : null;

 // 只对实例节点（classes === 1）显示菜单
 if (!node || node.classes !== 1) {
     e.cancel = true;
     if (e.htmlEvent) e.htmlEvent.preventDefault();
     return;
 }

 // 菜单文字国际化
 var deleteText = _loginUserLanguageResource.deleteData;
 var el = document.getElementById('acqInstanceTreeMenuDeleteText');
 if (el) el.textContent = deleteText;

 // 权限控制
 var deleteItem = mini.getbyName('delete', menu);
 if (deleteItem) {
     if (typeof editFlag === 'undefined' || !editFlag) {
         deleteItem.disable();
     } else {
         deleteItem.enable();
     }
 }
}

//================================================================
//删除采控实例节点
//================================================================
function deleteAcqInstanceNode(e) {
 var tree = mini.get('acqInstanceList');
 var node = tree ? tree.getSelectedNode() : null;
 if (!node) return;
 if (node.classes !== 1) return;

 mini.confirm(
     _loginUserLanguageResource.confirmDelete,
     _loginUserLanguageResource.confirm,
     function (action) {
         if (action === 'ok') {
             var configInfo = {
                 name: node.text,
                 deviceType: node.deviceType,
                 protocol: node.protocol,
                 protocolDeviceTypeAllPath: node.protocolDeviceTypeAllPath,
                 delidslist: [node.id]
             };
             saveModbusProtocolAcqInstanceData(configInfo);
         }
     }
 );
}

//================================================================
//打开"导出采控实例"窗口
//================================================================
function openExportAcqInstanceWindow() {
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
     title: _loginUserLanguageResource.exportAcqInstance,
     url: context + '/miniui-app/modules/driverConfig/exportAcqInstanceWindow.jsp',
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

//================================================================
//打开"导入采控实例"窗口
//================================================================
function openImportAcqInstanceWindow() {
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
     title: _loginUserLanguageResource.importAcqInstance,
     url: context + '/miniui-app/modules/driverConfig/importAcqInstanceWindow.jsp',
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

         // 暴露刷新父页面实例列表树的函数
         contentWindow.parent.refreshAcqInstanceList = function () {
        	 refreshAcqInstanceList();
         };
     }
 });
}