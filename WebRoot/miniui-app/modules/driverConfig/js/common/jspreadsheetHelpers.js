var ProtocolPropertiesJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper._resizeTimer = null;

        helper.toRows = function(data) {
            return (data || []).map(function(row) {
                if (Array.isArray(row)) return [row[0] || '', row[1] || '', row[2] || ''];
                return [
                    row.id != null ? row.id : '',
                    row.title != null ? row.title : '',
                    row.value != null ? row.value : ''
                ];
            });
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance, { fixed: { 0: true, 1: true }, minWidth: 300 });
        };

        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag) && helper.classes !== 0;
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var td = sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        var editable = isEdit && c === 2 && (r === 0 || r === 1);
                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                        if (!editable) {
                            // 第三层防御：阻断只读单元格的双击弹窗
                            td.ondblclick = function(e) {
                                e.stopPropagation();
                                e.preventDefault();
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
            var isEdit = (typeof editFlag !== 'undefined' && editFlag) && helper.classes !== 0;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                columnHeaderHeight: [30],
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles();
                    helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
                },
                onbeforechange: function(instance, cell, x, y, value) {
                    if (!isEdit) return false;
                    if (x === 0 || x === 1) return false;
                    if (x === 2 && (y === 2 || y === 3)) return false;
                    if (x === 2 && y === 1 && value !== '' && typeof isNumber === 'function' && !isNumber(value)) return false;
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'text', title: _loginUserLanguageResource.idx, width: 50, readOnly: true, align: 'center' },
                        { type: 'text', title: _loginUserLanguageResource.variable, width: 200, readOnly: true, align: 'center' },
                        { type: 'text', title: _loginUserLanguageResource.value, width: 300, align: 'center' }
                    ],
                    minDimensions: [3, Math.max((data || []).length, 1)],
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        if (col === 2 && (row === 0 || row === 1)) return { readOnly: false };
                        return { readOnly: true };
                    }
                }]
            });
            helper.sheet = worksheets[0];
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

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

var ProtocolItemsConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.Data = [];
        helper.extraData = [];
        helper.titleDataMap = new Map();
        helper.addressDataMap = new Map();
        helper.validresult = true;
        helper._baseWidths = null;
        helper._resizeTimer = null;
        helper._pendingRow = null;
        helper._loadedRow = null;
        helper._mouseDown = false;
        helper._clipboardText = '';

        // 与 ExtJS 版保持一致：11 个可见列，id/highLowByte 单独存 extraData，不再占用隐藏列
        helper.COL = {
            title: 0, addr: 1, storeDataType: 2, quantity: 3,
            RWType: 4, acqMode: 5, IFDataType: 6, prec: 7,
            ratio: 8, unit: 9, resolutionMode: 10
        };

        helper.extractExtraData = function(data) {
            helper.extraData = (data || []).map(function(row) {
                return { id: row.id, highLowByte: row.highLowByte };
            });
        };

        helper.getRowExtra = function(rowIndex) {
            return helper.extraData[rowIndex] || { id: '', highLowByte: '' };
        };

        helper.getPropByColumnIndex = function(col) {
            for (var k in helper.COL) {
                if (helper.COL[k] == col) return k;
            }
            return null;
        };

        helper.to2DArray = function(data) {
            return (data || []).map(function(row) {
                return [
                    row.title || '',
                    row.addr || '',
                    row.storeDataType || '',
                    row.quantity || '',
                    row.RWType || '',
                    row.acqMode || '',
                    row.IFDataType || '',
                    row.prec || '',
                    row.ratio || '',
                    row.unit || '',
                    row.resolutionMode || ''
                ];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            var c = helper.COL;
            return helper.sheet.getData().map(function(row, i) {
                var extra = helper.getRowExtra(i);
                return {
                    id: extra.id,
                    highLowByte: extra.highLowByte,
                    title: row[c.title],
                    addr: row[c.addr],
                    storeDataType: row[c.storeDataType],
                    quantity: row[c.quantity],
                    RWType: row[c.RWType],
                    acqMode: row[c.acqMode],
                    IFDataType: row[c.IFDataType],
                    prec: row[c.prec],
                    ratio: row[c.ratio],
                    unit: row[c.unit],
                    resolutionMode: row[c.resolutionMode]
                };
            });
        };

        helper.getRowData = function(rowIndex) {
            if (!helper.sheet) return {};
            var d = helper.sheet.getData();
            var row = d[rowIndex];
            if (!row) return {};
            var c = helper.COL;
            var extra = helper.getRowExtra(rowIndex);
            return {
                id: extra.id,
                highLowByte: extra.highLowByte,
                title: row[c.title],
                addr: row[c.addr],
                storeDataType: row[c.storeDataType],
                quantity: row[c.quantity],
                RWType: row[c.RWType],
                acqMode: row[c.acqMode],
                IFDataType: row[c.IFDataType],
                prec: row[c.prec],
                ratio: row[c.ratio],
                unit: row[c.unit],
                resolutionMode: row[c.resolutionMode]
            };
        };

        helper.initTitleDataMap = function(data) {
            helper.titleDataMap.clear();
            (data || []).forEach(function(row, index) {
                var value = row.title;
                if (value === undefined || value === null || value === '') return;
                if (!helper.titleDataMap.has(value)) {
                    helper.titleDataMap.set(value, [index]);
                } else {
                    helper.titleDataMap.get(value).push(index);
                }
            });
        };

        helper.initAddressDataMap = function(data) {
            helper.addressDataMap.clear();
            (data || []).forEach(function(row, index) {
                var addr = (row.addr === undefined || row.addr === null) ? '' : (row.addr + '');
                var high = (row.highLowByte === undefined || row.highLowByte === null) ? '' : (row.highLowByte + '');
                var value = (addr !== '' || high !== '') ? addr + '_' + high : '';
                if (!value) return;
                if (!helper.addressDataMap.has(value)) {
                    helper.addressDataMap.set(value, [index]);
                } else {
                    helper.addressDataMap.get(value).push(index);
                }
            });
        };

        helper.getDuplicateRowList = function() {
            var list = [];
            helper.titleDataMap.forEach(function(indexes) {
                if (indexes.length > 1) indexes.forEach(function(i) { list.push(i); });
            });
            return list;
        };

        helper.getAddrDuplicateRowList = function() {
            var list = [];
            helper.addressDataMap.forEach(function(indexes) {
                if (indexes.length > 1) indexes.forEach(function(i) { list.push(i); });
            });
            return list;
        };

        helper.buildColumns = function() {
            var R = _loginUserLanguageResource;
            return [
                { type: 'text', title: R.name, width: 200 },
                { type: 'text', title: R.startAddress, width: 90 },
                { type: 'dropdown', title: R.storeDataType, width: 100, source: ['bit', 'byte', 'int16', 'uint16', 'int32', 'uint32', 'float32', 'float64', 'bcd'] },
                { type: 'text', title: R.quantity, width: 80 },
                { type: 'dropdown', title: R.RWType, width: 90, source: [R.readOnly, R.writeOnly, R.readWrite] },
                { type: 'dropdown', title: R.acqMode, width: 90, source: [R.activeAcqModel, R.passiveAcqModel] },
                { type: 'dropdown', title: R.IFDataType, width: 100, source: ['bool', 'int', 'float32', 'float64', 'string'] },
                { type: 'text', title: R.prec, width: 80 },
                { type: 'text', title: R.ratio, width: 80 },
                { type: 'text', title: R.unit, width: 80 },
                { type: 'dropdown', title: R.resolutionMode, width: 130, source: [R.switchingValue, R.enumValue, R.numericValue] }
            ];
        };

        // CE v5 的 nestedHeaders  colspan 只按可见列折算：title(1)+lower(5)+upper(5)=11
        helper.buildNestedHeaders = function() {
            var R = _loginUserLanguageResource;
            return [[
                { title: '', colspan: 1 },
                { title: R.lowerComputer, colspan: 5 },
                { title: R.upperComputer, colspan: 5 }
            ]];
        };

        helper.updateStylesAndMap = function(instance) {
            if (!instance) return;
            setTimeout(function() {
                var data = instance.getData();
                var objData = data.map(function(r, i) {
                    var extra = helper.getRowExtra(i);
                    return {
                        title: r[helper.COL.title],
                        addr: r[helper.COL.addr],
                        highLowByte: extra.highLowByte
                    };
                });
                helper.initTitleDataMap(objData);
                helper.initAddressDataMap(objData);
                var dupTitles = helper.getDuplicateRowList();
                var dupAddrs = helper.getAddrDuplicateRowList();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < data.length; r++) {
                    for (var c = 0; c < 11; c++) {
                        var td = instance.getCell(c, r);
                        if (!td) continue;
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';
                        td.style.backgroundColor = isEdit ? '' : 'rgb(245, 245, 245)';
                        // 起始地址/数量/精度/倍率：可为空，非空必须是数字，非法值标橙
                        if (isEdit && (c === helper.COL.addr
                                || c === helper.COL.quantity
                                || c === helper.COL.prec
                                || c === helper.COL.ratio)) {
                            var checkValue = data[r][c];
                            if (checkValue !== undefined && checkValue !== null && checkValue !== '') {
                                var checkValid = true;
                                jspreadsheetDataCheck_Num_Nullable(checkValue, function (result) { checkValid = result; }, r, c, helper);
                                if (!checkValid) td.style.backgroundColor = '#f09614';
                            }
                        }
                        if (c === helper.COL.title && dupTitles.indexOf(r) > -1) {
                            td.style.backgroundColor = '#FF4C42';
                        }
                        if (c === helper.COL.addr && dupAddrs.indexOf(r) > -1) {
                            td.style.backgroundColor = '#FF4C42';
                        }
                    }
                }
            }, 50);
        };

        helper.contextMenuHandler = function(worksheet, x, y, e, items, section) {
            if (section !== 'cell') return items;
            var customItems = [];
            var normalizeText = function(v) { return String(v == null ? '' : v).replace(/\s+/g, '').toLowerCase(); };
            (items || []).forEach(function(item) {
                var titleText = normalizeText(item.title);
                var shortcutText = normalizeText(item.shortcut);
                if (item.title === 'Insert a new row before' || item.title === 'Insert row before') {
                    item.title = _loginUserLanguageResource.contextMenu_insertRowAbove || item.title;
                    customItems.push(item);
                } else if (item.title === 'Insert a new row after' || item.title === 'Insert row after') {
                    item.title = _loginUserLanguageResource.contextMenu_insertRowBelow || item.title;
                    customItems.push(item);
                } else if (item.title === 'Delete selected rows' || item.title === 'Remove row') {
                    item.title = _loginUserLanguageResource.contextMenu_removeRow || item.title;
                    customItems.push(item);
                } else if (shortcutText.indexOf('ctrl+c') > -1 || shortcutText.indexOf('cmd+c') > -1 || titleText.indexOf('copy') > -1) {
                    item.title = _loginUserLanguageResource.contextMenu_copy || item.title;
                    item.onclick = function() { helper.copyFromCell(helper.sheet, x, y); };
                    customItems.push(item);
                } else if (shortcutText.indexOf('ctrl+x') > -1 || shortcutText.indexOf('cmd+x') > -1 || titleText.indexOf('cut') > -1) {
                    item.title = _loginUserLanguageResource.contextMenu_cut || item.title;
                    customItems.push(item);
                } else if (shortcutText.indexOf('ctrl+v') > -1 || shortcutText.indexOf('cmd+v') > -1 || titleText.indexOf('paste') > -1) {
                    item.title = _loginUserLanguageResource.contextMenu_paste || item.title;
                    item.onclick = function() { helper.pasteToCell(helper.sheet, x, y); };
                    customItems.push(item);
                }
            });
            return customItems;
        };

        helper.loadRightPane = function(row) {
            if (row < 0) return;
            var data = helper.getRowData(row);
            CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(
                getCurrentProtocolCode(), data.title, data.addr, data.highLowByte,
                data.resolutionMode, data.quantity, true
            );
        };

        helper.onselectionHandler = function(instance, x1, y1, x2, y2, origin) {
            if (y1 < 0 && y2 < 0) {
                helper._pendingRow = null;
                helper._loadedRow = null;
                $('#ModbusProtocolAddrMappingItemsSelectRow_Id').val('');
                CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable('', '', '', '', '', '', true);
                return;
            }
            var startRow = Math.min(y1, y2);
            var selectedRow = $('#ModbusProtocolAddrMappingItemsSelectRow_Id').val();
            if (String(selectedRow) === String(startRow)) return;
            $('#ModbusProtocolAddrMappingItemsSelectRow_Id').val(startRow);
            helper.scheduleRightPane(startRow);
        };

        helper.onchangeHandler = function(instance, cell, col, row, newValue, oldValue) {
            var prop = helper.getPropByColumnIndex(col);
            if (!prop) return;
            if (prop === 'title' || prop === 'addr' || prop === 'quantity' || prop === 'prec' || prop === 'ratio') {
                helper.updateStylesAndMap(instance);
            }
            var selectedRow = parseInt($('#ModbusProtocolAddrMappingItemsSelectRow_Id').val() || 0);
            if (String(selectedRow) === String(row)
                    && ['highLowByte', 'resolutionMode', 'quantity'].indexOf(prop) > -1) {
                helper._loadedRow = null;
                helper.loadRightPane(row);
            }
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            // 协议项表列多（11 列，基准总宽 1120）：对齐 ExtJS 版只放不缩——
            // 容器不足时保持基准列宽并出现横向滚动条（不能压成窄列），容器足够宽时等比放大铺满。
            jspFitColumns(helper, instance, { noShrink: true, padding: 2 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            helper._baseWidths = null;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            helper.Data = data;
            helper.extractExtraData(data);
            var rows = helper.to2DArray(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                columnHeaderHeight: [28, 28],
                onload: function() {
                    helper.sheet = worksheets[0];
                    helper.updateStylesAndMap(worksheets[0]);
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                onchange: function(instance, cell, col, row, value, oldValue) {
                    helper.onchangeHandler(instance, cell, col, row, value, oldValue);
                },
                onselection: function(instance, x1, y1, x2, y2, origin) {
                    helper.onselectionHandler(instance, x1, y1, x2, y2, origin);
                },
                onundo: function(instance) { helper.updateStylesAndMap(instance); },
                onredo: function(instance) { helper.updateStylesAndMap(instance); },
                contextMenu: helper.contextMenuHandler,
                worksheets: [{
                    data: rows,
                    columns: helper.buildColumns(),
                    nestedHeaders: helper.buildNestedHeaders(),
                    minDimensions: [11, Math.max(rows.length, 100)],
                    defaultRowHeight: 23,
                    allowInsertRow: isEdit,
                    allowInsertColumn: isEdit,
                    allowDeleteRow: isEdit,
                    allowDeleteColumn: isEdit,
                    columnSorting: true,
                    columnResize: true,
                    rowResize: true,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        return {};
                    }
                }]
            });
            helper.sheet = worksheets[0];
            helper.initTitleDataMap(helper.Data);
            helper.initAddressDataMap(helper.Data);
            // 统一走公共交互装载（与拓展字段两表共用同一套全局监听，避免重复注册）；
            // 公共实现会覆盖本 helper 内嵌的同名方法，逻辑等价，reloadFn 指向原有右表加载。
            jspAttachProtocolSheet(helper, element, helper.sheet, function(row) {
                helper.loadRightPane(row);
            });
            helper.updateStylesAndMap(helper.sheet);
        };

        helper.setData = function(data) {
            helper.Data = data;
            helper.extractExtraData(data);
            if (!helper.sheet) {
                helper.createTable(data);
                return;
            }
            helper.sheet.setData(helper.to2DArray(data));
            helper._loadedRow = null;
            helper.updateStylesAndMap(helper.sheet);
        };

        helper.clearContainer = function() {
            helper.Data = [];
            helper.extraData = [];
            helper.titleDataMap.clear();
            helper.addressDataMap.clear();
        };

        helper.saveData = function() {};

        helper.destroy = function() {
            jspUnbindResize(helper);
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
            helper.Data = [];
            helper.extraData = [];
            helper.titleDataMap.clear();
            helper.addressDataMap.clear();
            helper._pendingRow = null;
            helper._loadedRow = null;
        };

        return helper;
    }
};

var ProtocolItemsMeaningConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.itemResolutionMode = 2;
        helper.Data = [];
        helper.COL = null;
        helper._resizeTimer = null;

        helper.initColumns = function() {
            if (helper.itemResolutionMode === 0) {
                helper.COL = { title: 0, meaning: 1, value: 2 };
                return [
                    { type: 'text', title: _loginUserLanguageResource.bit, width: 50, readOnly: true, align: 'center' },
                    { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' },
                    { type: 'hidden', title: '', width: 1, readOnly: true }
                ];
            }
            helper.COL = { value: 0, meaning: 1 };
            return [
                { type: 'text', title: _loginUserLanguageResource.value, width: 80, align: 'center' },
                { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' }
            ];
        };

        helper.toRows = function(data) {
            helper.Data = data || [];
            return helper.Data.map(function(row) {
                if (helper.itemResolutionMode === 0) {
                    return [
                        row.title != null ? row.title : '',
                        row.meaning != null ? row.meaning : '',
                        row.value != null ? row.value : ''
                    ];
                }
                return [row.value != null ? row.value : '', row.meaning != null ? row.meaning : ''];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function(row) {
                if (helper.itemResolutionMode === 0) {
                    return { title: row[0], meaning: row[1], value: row[2] };
                }
                return { value: row[0], meaning: row[1] };
            });
        };

        helper.applyStyles = function(cols) {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < cols.length; c++) {
                        if (cols[c].type === 'hidden') continue;
                        var td = sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        var readOnly = !isEdit || (helper.itemResolutionMode === 0 && c === 0);
                        td.style.setProperty('background-color', readOnly ? 'rgb(245,245,245)' : '#ffffff', 'important');
                    }
                }
            }, 50);
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var cols = helper.initColumns();
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var rows = helper.toRows(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onbeforechange: function(instance, cell, col, row, value, oldValue) {
                    if (helper.itemResolutionMode !== 0 && col === 0) {
                        if (value !== '' && !(typeof isNumber === 'function' && isNumber(value))) return false;
                    }
                },
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles(cols);
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                worksheets: [{
                    data: rows,
                    columns: cols,
                    minDimensions: [cols.length, Math.max(rows.length, 50)],
                    defaultRowHeight: 23,
                    allowInsertRow: isEdit,
                    allowInsertColumn: false,
                    allowDeleteRow: isEdit,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        if (helper.itemResolutionMode === 0 && col === 0) return { readOnly: true };
                        return {};
                    }
                }]
            });
            helper.sheet = worksheets[0];
        };

        helper.setData = function(data) {
            helper.createTable(data);
        };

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

var ProtocolSwitchingValueBitStatusConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.Data = [];
        helper._resizeTimer = null;

        helper.toRows = function(data) {
            helper.Data = data || [];
            return helper.Data.map(function(row) {
                return [row.title || '', row.status || '', row.bitIndex || '', row.value || ''];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function(row) {
                return { title: row[0], status: row[1], bitIndex: row[2], value: row[3] };
            });
        };

        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < rows.length; r++) {
                    var td = sheet.getCell(0, r);
                    if (td) {
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
                    }
                    var td1 = sheet.getCell(1, r);
                    if (td1) {
                        td1.style.setProperty('color', '#000000', 'important');
                        td1.style.textAlign = 'center';
                        td1.style.setProperty('background-color', isEdit ? '#ffffff' : 'rgb(245,245,245)', 'important');
                    }
                }
            }, 50);
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'text', title: R.bit + '/' + R.value, width: 80, readOnly: true, align: 'center' },
                        { type: 'text', title: R.switchingValuStatus, width: 100, align: 'center' },
                        { type: 'hidden', title: '', width: 1 },
                        { type: 'hidden', title: '', width: 1 }
                    ],
                    minDimensions: [4, Math.max((data || []).length, 20)],
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        if (col === 0) return { readOnly: true };
                        return {};
                    }
                }]
            });
            helper.sheet = worksheets[0];
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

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

var ProtocolExtendedFieldConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.Data = [];
        helper.operationList = [];
        helper.additionalConditionsList = [];
        helper._resizeTimer = null;

        helper.COL = {
            id: 0, title: 1, title1: 2, operation: 3, title2: 4,
            prec: 5, ratio: 6, unit: 7, additionalConditions: 8
        };

        helper.toRows = function(data) {
            helper.Data = data || [];
            return helper.Data.map(function(row) {
                return [
                    row.id || '', row.title || '', row.title1 || '', row.operation || '', row.title2 || '',
                    row.prec || '', row.ratio || '', row.unit || '', row.additionalConditions || ''
                ];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            var c = helper.COL;
            return helper.sheet.getData().map(function(row) {
                return {
                    id: row[c.id], title: row[c.title], title1: row[c.title1], operation: row[c.operation],
                    title2: row[c.title2], prec: row[c.prec], ratio: row[c.ratio], unit: row[c.unit],
                    additionalConditions: row[c.additionalConditions]
                };
            });
        };

        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 1; c < 9; c++) {
                        var td = sheet.getCell(c, r);
                        if (!td) continue;
                        // c=2/c=4 为字段占位列，灰字提示由 renderPlaceholder 控制，不覆盖
                        if (c !== 2 && c !== 4) td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.setProperty('background-color', isEdit ? '#ffffff' : 'rgb(245,245,245)', 'important');
                    }
                }
            }, 50);
        };

        helper.renderPlaceholder = function(td, value) {
            td.style.textAlign = 'center';
            if (value === '' || value === null || value === undefined) {
                td.style.color = 'gray';
                td.style.fontStyle = 'italic';
                td.innerHTML = (_loginUserLanguageResource.doubleClickCellTip || 'Double click') + '...';
            } else {
                td.style.setProperty('color', '#000000', 'important');
                td.style.fontStyle = '';
                td.innerHTML = value;
            }
        };

        helper.openFieldWindow = function(x, y, fieldType) {
            var tree = mini.get('protocolTree');
            var selectedNode = tree ? tree.getSelectedNode() : null;
            if (!selectedNode || selectedNode.classes != 1) return;
            var value = helper.sheet.getValueFromCoords(x, y);
            mini.open({
                title: _loginUserLanguageResource.config,
                url: context + '/miniui-app/modules/driverConfig/protocolExtendedFieldSelectWindow.jsp',
                width: 600,
                height: 800,
                modal: true,
                allowResize: true,
                onload: function() {
                    var contentWindow = this.getIFrameEl().contentWindow;
                    contentWindow.setData({
                        protocolCode: selectedNode.code || '',
                        row: y,
                        col: x,
                        fieldType: fieldType,
                        currentValue: value || ''
                    });
                    contentWindow.parent.setExtendedFieldValue = function(r, c, selectedValue) {
                        if (helper.sheet) {
                            helper.sheet.setValueFromCoords(c, r, selectedValue, true);
                        }
                    };
                }
            });
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance, { minWidth: 80 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            // 读取业务 JS 传入的 columns，提取下拉数据源（operation / additionalConditions）
            var bizColumns = helper.columns || [];
            for (var bi = 0; bi < bizColumns.length; bi++) {
                var bc = bizColumns[bi];
                if (!bc || bc.type !== 'dropdown' || !bc.source) continue;
                if (bc.data === 'operation') helper.operationList = bc.source;
                if (bc.data === 'additionalConditions') helper.additionalConditionsList = bc.source;
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                oneditionstart: function(worksheet, cell, x, y) {
                    x = parseInt(x);
                    if (x === 2 || x === 4) {
                        helper.openFieldWindow(x, y, 0);
                        return false;
                    }
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'hidden', title: '', width: 1, readOnly: true },
                        { type: 'text', title: R.name, width: 200, align: 'center' },
                        { type: 'text', title: R.dataColumn + '1', width: 200, render: helper.renderPlaceholder },
                        { type: 'dropdown', title: R.fourOperation, width: 80, source: helper.operationList, align: 'center' },
                        { type: 'text', title: R.dataColumn + '2', width: 200, render: helper.renderPlaceholder },
                        { type: 'text', title: R.prec, width: 80, align: 'center' },
                        { type: 'text', title: R.ratio, width: 80, align: 'center' },
                        { type: 'text', title: R.unit, width: 80, align: 'center' },
                        { type: 'dropdown', title: R.additionalConditions, width: 150, source: helper.additionalConditionsList, align: 'center' }
                    ],
                    minDimensions: [9, Math.max((data || []).length, 50)],
                    defaultRowHeight: 23,
                    allowInsertRow: isEdit,
                    allowInsertColumn: false,
                    allowDeleteRow: isEdit,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        return {};
                    }
                }]
            });
            helper.sheet = worksheets[0];
            // 装载公共交互：复制/粘贴固定本表（本表无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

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

var ProtocolExtendedFieldHighLowByteConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.Data = [];
        helper.extraData = [];
        helper._resizeTimer = null;

        helper.COL = {
            id: 0, title: 1, title1: 2, highLowByte: 3,
            resolutionMode: 4, prec: 5, ratio: 6, unit: 7
        };

        helper.getPropByColumnIndex = function(col) {
            for (var k in helper.COL) {
                if (helper.COL[k] == col) return k;
            }
            return null;
        };

        helper.extractExtraData = function(data) {
            helper.extraData = (data || []).map(function(row) {
                return { id: row.id, title1: row.title1 };
            });
        };

        helper.getRowExtra = function(rowIndex) {
            return helper.extraData[rowIndex] || { id: '', title1: '' };
        };

        helper.getRowData = function(rowIndex) {
            if (!helper.sheet) return {};
            var row = helper.sheet.getData()[rowIndex];
            if (!row) return {};
            var extra = helper.getRowExtra(rowIndex);
            return {
                id: extra.id, title1: extra.title1,
                title: row[1], highLowByte: row[3], resolutionMode: row[4],
                prec: row[5], ratio: row[6], unit: row[7]
            };
        };

        helper.toRows = function(data) {
            helper.Data = data || [];
            helper.extractExtraData(helper.Data);
            return helper.Data.map(function(row) {
                return [
                    row.id || '', row.title || '', row.title1 || '', row.highLowByte || '',
                    row.resolutionMode || '', row.prec || '', row.ratio || '', row.unit || ''
                ];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            var self = helper;
            return self.sheet.getData().map(function(row, index) {
                var extra = self.getRowExtra(index);
                return {
                    id: extra.id, title1: extra.title1,
                    title: row[1], highLowByte: row[3], resolutionMode: row[4],
                    prec: row[5], ratio: row[6], unit: row[7]
                };
            });
        };

        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 1; c < 8; c++) {
                        var td = sheet.getCell(c, r);
                        if (!td) continue;
                        // c=2 为字段占位列，灰字提示由 renderPlaceholder 控制，不覆盖
                        if (c !== 2) td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.setProperty('background-color', isEdit ? '#ffffff' : 'rgb(245,245,245)', 'important');
                    }
                }
            }, 50);
        };

        helper.renderPlaceholder = function(td, value) {
            td.style.textAlign = 'center';
            if (value === '' || value === null || value === undefined) {
                td.style.color = 'gray';
                td.style.fontStyle = 'italic';
                td.innerHTML = (_loginUserLanguageResource.doubleClickCellTip || 'Double click') + '...';
            } else {
                td.style.setProperty('color', '#000000', 'important');
                td.style.fontStyle = '';
                td.innerHTML = value;
            }
        };

        helper.openFieldWindow = function(x, y) {
            var tree = mini.get('protocolTree');
            var selectedNode = tree ? tree.getSelectedNode() : null;
            if (!selectedNode || selectedNode.classes != 1) return;
            var value = helper.sheet.getValueFromCoords(x, y);
            mini.open({
                title: _loginUserLanguageResource.config,
                url: context + '/miniui-app/modules/driverConfig/protocolExtendedFieldSelectWindow.jsp',
                width: 600,
                height: 800,
                modal: true,
                allowResize: true,
                onload: function() {
                    var contentWindow = this.getIFrameEl().contentWindow;
                    contentWindow.setData({
                        protocolCode: selectedNode.code || '',
                        row: y,
                        col: x,
                        fieldType: 1,
                        currentValue: value || ''
                    });
                    contentWindow.parent.setExtendedFieldValue = function(r, c, selectedValue) {
                        if (helper.sheet) {
                            helper.sheet.setValueFromCoords(c, r, selectedValue, true);
                        }
                    };
                }
            });
        };

        helper.reloadMeaning = function(row) {
            var data = helper.getRowData(row);
            CreateProtocolExtendedFieldMeaningConfigInfoTable(getCurrentProtocolCode(), data.title, data.resolutionMode, true);
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance, { minWidth: 80 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                oneditionstart: function(worksheet, cell, x, y) {
                    x = parseInt(x);
                    if (x === 2) {
                        helper.openFieldWindow(x, y);
                        return false;
                    }
                },
                onchange: function(instance, cell, col, row, value, oldValue) {
                    var prop = helper.getPropByColumnIndex(col);
                    var selectedRow = parseInt($('#ProtocolExtendedFieldHighLowByteSelectRow_Id').val() || 0);
                    if (prop === 'resolutionMode' && String(selectedRow) === String(row)) {
                        helper.reloadMeaning(row);
                    }
                    if (prop === 'highLowByte' && (value === '\u00A0' || value === '')) {
                        instance.setValueFromCoords(col, row, '', true);
                    }
                },
                onselection: function(instance, x1, y1, x2, y2, origin) {
                    if (y1 < 0 && y2 < 0) {
                        helper._pendingRow = null;
                        helper._loadedRow = null;
                        $('#ProtocolExtendedFieldHighLowByteSelectRow_Id').val('');
                        CreateProtocolExtendedFieldMeaningConfigInfoTable('', '', '', true);
                        return;
                    }
                    var startRow = Math.min(y1, y2);
                    var selectedRowBefore = $('#ProtocolExtendedFieldHighLowByteSelectRow_Id').val();
                    if (String(selectedRowBefore) === String(startRow)) return;
                    $('#ProtocolExtendedFieldHighLowByteSelectRow_Id').val(startRow);
                    // 约定第109条：mousedown 阶段只记行，mouseup 收口时再重建含义表，
                    // 避免同步重建抢走 jspreadsheet.current 导致首次复制/粘贴/多选失效。
                    helper.scheduleRightPane(startRow);
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'hidden', title: '', width: 1, readOnly: true },
                        { type: 'text', title: R.name, width: 200, align: 'center' },
                        { type: 'text', title: R.dataColumn, width: 200, render: helper.renderPlaceholder },
                        { type: 'dropdown', title: R.highLowByte, width: 80, source: ['\u00A0', R.highByte, R.lowByte], align: 'center' },
                        { type: 'dropdown', title: R.resolutionMode, width: 80, source: [R.switchingValue, R.enumValue, R.numericValue], align: 'center' },
                        { type: 'text', title: R.prec, width: 80, align: 'center' },
                        { type: 'text', title: R.ratio, width: 80, align: 'center' },
                        { type: 'text', title: R.unit, width: 80, align: 'center' }
                    ],
                    minDimensions: [8, Math.max((data || []).length, 50)],
                    defaultRowHeight: 23,
                    allowInsertRow: isEdit,
                    allowInsertColumn: false,
                    allowDeleteRow: isEdit,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        return {};
                    }
                }]
            });
            helper.sheet = worksheets[0];
            // 装载公共交互：复制/粘贴固定本表 + 联动延迟收口（reloadFn 指向含义表重建）
            jspAttachProtocolSheet(helper, element, worksheets[0], function(row) {
                helper.reloadMeaning(row);
            });
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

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

var ProtocolExtendedFieldMeaningConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.itemResolutionMode = 2;
        helper.Data = [];
        helper.COL = null;
        helper._resizeTimer = null;

        helper.initColumns = function() {
            if (helper.itemResolutionMode === 0) {
                helper.COL = { title: 0, meaning: 1, value: 2 };
                return [
                    { type: 'text', title: _loginUserLanguageResource.bit, width: 50, readOnly: true, align: 'center' },
                    { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' },
                    { type: 'hidden', title: '', width: 1, readOnly: true }
                ];
            }
            helper.COL = { value: 0, meaning: 1 };
            return [
                { type: 'text', title: _loginUserLanguageResource.value, width: 80, align: 'center' },
                { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' }
            ];
        };

        helper.toRows = function(data) {
            helper.Data = data || [];
            return helper.Data.map(function(row) {
                if (helper.itemResolutionMode === 0) {
                    return [
                        row.title != null ? row.title : '',
                        row.meaning != null ? row.meaning : '',
                        row.value != null ? row.value : ''
                    ];
                }
                return [row.value != null ? row.value : '', row.meaning != null ? row.meaning : ''];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function(row) {
                if (helper.itemResolutionMode === 0) {
                    return { title: row[0], meaning: row[1], value: row[2] };
                }
                return { value: row[0], meaning: row[1] };
            });
        };

        helper.applyStyles = function(cols) {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < cols.length; c++) {
                        if (cols[c].type === 'hidden') continue;
                        var td = sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        var readOnly = !isEdit || (helper.itemResolutionMode === 0 && c === 0);
                        td.style.setProperty('background-color', readOnly ? 'rgb(245,245,245)' : '#ffffff', 'important');
                    }
                }
            }, 50);
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var cols = helper.initColumns();
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var rows = helper.toRows(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onbeforechange: function(instance, cell, col, row, value, oldValue) {
                    if (helper.itemResolutionMode !== 0 && col === 0) {
                        if (value !== '' && !(typeof isNumber === 'function' && isNumber(value))) return false;
                    }
                },
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles(cols);
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                worksheets: [{
                    data: rows,
                    columns: cols,
                    minDimensions: [cols.length, Math.max(rows.length, 50)],
                    defaultRowHeight: 23,
                    allowInsertRow: isEdit,
                    allowInsertColumn: false,
                    allowDeleteRow: isEdit,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        if (helper.itemResolutionMode === 0 && col === 0) return { readOnly: true };
                        return {};
                    }
                }]
            });
            helper.sheet = worksheets[0];
        };

        helper.setData = function(data) {
            helper.createTable(data);
        };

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

var ProtocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.Data = [];
        helper._resizeTimer = null;

        helper.toRows = function(data) {
            helper.Data = data || [];
            return helper.Data.map(function(row) {
                return [row.title || '', row.status || '', row.bitIndex || '', row.value || ''];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function(row) {
                return { title: row[0], status: row[1], bitIndex: row[2], value: row[3] };
            });
        };

        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < rows.length; r++) {
                    var td = sheet.getCell(0, r);
                    if (td) {
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
                    }
                    var td1 = sheet.getCell(1, r);
                    if (td1) {
                        td1.style.setProperty('color', '#000000', 'important');
                        td1.style.textAlign = 'center';
                        td1.style.setProperty('background-color', isEdit ? '#ffffff' : 'rgb(245,245,245)', 'important');
                    }
                }
            }, 50);
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'text', title: R.bit + '/' + R.value, width: 80, readOnly: true, align: 'center' },
                        { type: 'text', title: R.switchingValuStatus, width: 100, align: 'center' },
                        { type: 'hidden', title: '', width: 1 },
                        { type: 'hidden', title: '', width: 1 }
                    ],
                    minDimensions: [4, Math.max((data || []).length, 20)],
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false,
                    cells: function(cell, col, row, prop) {
                        if (!isEdit) return { readOnly: true };
                        if (col === 0) return { readOnly: true };
                        return {};
                    }
                }]
            });
            helper.sheet = worksheets[0];
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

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
// 采控单元配置相关 Helper（Jspreadsheet CE v5）
// ================================================================
var ProtocolConfigAcqUnitPropertiesJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.type = null;
        helper.validresult = true;
        helper.AllData = [];
        helper._resizeTimer = null;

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

        helper.isEditableMode = function() {
            return (typeof editFlag !== 'undefined' && editFlag)
                && helper.classes !== 0
                && helper.classes !== 1;
        };

        // 值列铺满剩余宽度：行号列约 50 + 变量列 200 固定，其余全给值列
        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { fixed: { 1: true }, minWidth: 100 });
        };

        // 只读灰底/可编辑白底；只读格与组类型下拉格阻断双击进入库编辑器；
        // 强制纯黑字（覆盖库 readonly 灰字 CSS）
        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                var isEdit = helper.isEditableMode();
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        var editable = isEdit && c === 2;
                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                        if (!editable || (helper.classes === 3 && r === 1)) {
                            // 只读格 / 组类型下拉格（由原生 select 交互）阻断库编辑器
                            td.ondblclick = function(e) {
                                e = e || window.event;
                                e.stopPropagation();
                                e.preventDefault();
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
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    helper.sheet = worksheets[0];
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function(instance, cell, x, y, value) {
                    // CE v5 通过元素/复选框调用 setValue 时 x、y 为字符串，先归一为数字再做列/行判断
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!isEdit) return oldValue;
                    if (x !== 2) return oldValue;
                    if (helper.classes === 0
                            || helper.classes === 1) return oldValue;
                    if (helper.classes === 2) {
                        if (y === 0 && (value === undefined || value === null || value === '')) return oldValue;
                        if (y === 1 && !(value === '' || value === null || !isNaN(value))) return oldValue;
                    } else if (helper.classes === 3) {
                        if (y === 0 && (value === undefined || value === null || value === '')) return oldValue;
                        if (y === 1 && value !== R.acqGroup && value !== R.controlGroup) return oldValue;
                        if (helper.type == 0 && (y === 2 || y === 3)
                                && !(value === '' || value === null || !isNaN(value))) return oldValue;
                    }
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'hidden', title: R.idx, width: 50 },
                        { type: 'text', title: R.variable, width: 200, readOnly: true, align: 'center' },
                        {
                            type: 'text',
                            title: R.value,
                            width: 300,
                            align: 'center',
                            render: function(td, value, x, y, worksheet) {
                                if (helper.classes === 3 && y === 1 && isEdit) {
                                    // 组类型行：原生 select 所见即所得（采集组/控制组）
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
                                    var options = [R.acqGroup, R.controlGroup];
                                    for (var i = 0; i < options.length; i++) {
                                        var option = document.createElement('option');
                                        option.value = options[i];
                                        option.text = options[i];
                                        if (options[i] === value) option.selected = true;
                                        select.appendChild(option);
                                    }
                                    select.onchange = function() {
                                        worksheet.setValueFromCoords(x, y, this.value, true);
                                    };
                                    select.onmousedown = function(e) {
                                        e.stopPropagation();
                                    };
                                    select.onclick = function(e) {
                                        e.stopPropagation();
                                    };
                                    td.appendChild(select);
                                } else {
                                    td.innerHTML = (value === null || value === undefined) ? '' : value;
                                }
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
            // 装载公共交互：复制/粘贴固定本表（无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.saveData = function() {};
        helper.clearContainer = function() {
            helper.AllData = [];
        };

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

var ProtocolAcqUnitConfigItemsJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.type = null;
        helper.validresult = true;
        helper.AllData = [];
        helper._resizeTimer = null;

        // 12 列：勾选/序号/名称/起始地址/读写类型/单位/分辨率/位序号/日累加/日累加列/标题/高低字节
        helper.to2DArray = function(data) {
            return (data || []).map(function(row) {
                row = row || {};
                if (Array.isArray(row)) {
                    return row.slice(0, 12);
                }
                return [
                    row.checked === true || row.checked === 'true' || row.checked == 1 ? 1 : 0,
                    row.id || '',
                    row.showTitle || '',
                    row.addr || '',
                    row.RWType || '',
                    row.unit || '',
                    row.resolutionMode || '',
                    row.bitIndex || '',
                    row.dailyTotalCalculate === true || row.dailyTotalCalculate === 'true' || row.dailyTotalCalculate == 1 ? 1 : 0,
                    row.dailyTotalCalculateName || '',
                    row.title || '',
                    row.highLowByte || ''
                ];
            });
        };

        // 列定义与隐藏列（对齐 ExtJS 版 ProtocolAcqUnitConfigItemsJspreadsheetHelper.buildColumns）
        helper.buildColumns = function(isEdit) {
            var R = _loginUserLanguageResource;
            var canEdit = !!isEdit && helper.classes === 3;
            var cols = [
                { type: 'checkbox', title: ' ', width: 40, readOnly: !canEdit }, // 0
                { type: 'text', title: R.idx, width: 50, readOnly: true }, // 1
                { type: 'text', title: R.name, width: 200, readOnly: true }, // 2
                { type: 'text', title: R.startAddress, width: 70, readOnly: true }, // 3
                { type: 'text', title: R.RWType, width: 90, readOnly: true }, // 4
                { type: 'text', title: R.unit, width: 90, readOnly: true }, // 5
                { type: 'text', title: R.resolutionMode, width: 90, readOnly: true }, // 6
                { type: 'text', title: '', width: 90, readOnly: true }, // 7
                { type: 'checkbox', title: R.dailyCalculate, width: 90, readOnly: !canEdit }, // 8
                { type: 'text', title: R.dailyCalculateColumn, width: 90, readOnly: !canEdit }, // 9
                { type: 'text', title: '', width: 90, readOnly: true }, // 10
                { type: 'text', title: '', width: 90, readOnly: true }  // 11
            ];

            var hideIndex = [];
            if (helper.classes == 3 && helper.type == 0) {
                hideIndex = [3, 4, 5, 6, 7, 10, 11];
            } else if (helper.classes == 3 && helper.type == 1) {
                hideIndex = [3, 4, 5, 6, 7, 8, 9, 10, 11];
            } else {
                hideIndex = [0, 3, 4, 5, 6, 7, 8, 9, 10, 11];
                cols[2].width = 240;
            }
            for (var i = 0; i < hideIndex.length; i++) cols[hideIndex[i]].type = 'hidden';
            return cols;
        };

        // 列宽自适应：0/1 固定宽，其余可见列按基准宽度等比缩放（对齐 ExtJS 旧实现分配规则）
        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { fixed: { 0: true, 1: true }, minWidth: 80 });
        };

        // 仅编辑态且 classes==3 时 0/8/9 列白底可编辑，其余灰底只读；强制纯黑字覆盖库 readonly 灰字
        helper.applyStyles = function() {
            var sheet = helper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                if (!helper.sheet) return;
                var cols = helper.sheet.options.columns || [];
                var rows = helper.sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag) && helper.classes === 3;
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < cols.length; c++) {
                        if (cols[c] && cols[c].type === 'hidden') continue;
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        var editable = isEdit && (c === 0 || c === 8 || c === 9);
                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                    }
                }
            }, 50);
        };

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                        helper.sheet.hideIndex();
                    }
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function(instance, cell, x, y, value) {
                    // CE v5 通过元素/复选框调用 setValue 时 x、y 为字符串，先归一为数字再做列/行判断
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!isEdit || helper.classes != 3) return oldValue;
                    if (x !== 0 && x !== 8 && x !== 9) return oldValue;
                },
                worksheets: [{
                    data: helper.to2DArray(data),
                    columns: helper.buildColumns(isEdit),
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: true,
                    columnResize: true,
                    rowResize: true,
                    contextMenu: false
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
                helper.sheet.hideIndex();
            }
            // 装载公共交互：复制/粘贴固定本表（无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.saveData = function() {};
        helper.clearContainer = function() {
            helper.AllData = [];
        };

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
// 显示单元配置相关 Helper（Jspreadsheet CE v5）
// ================================================================

// 显示单元 - 属性表（列：hidden idx / 变量 / 值）
var ProtocolDisplayUnitPropertiesJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper._isEdit = false;
        helper.unitList = [];
        helper.unitIdNameList = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;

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

        helper.readEditFlag = function() {
            return (typeof editFlag !== 'undefined')
                && (editFlag === true || editFlag === 1 || editFlag === '1');
        };

        helper.isEditMode = function() {
            return helper.readEditFlag() && helper.classes == 2;
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { fixed: { 1: true }, minWidth: 100 });
        };

        helper.isCellEditableText = function(x, y) {
            return helper.isEditMode() && x === 2 && (y === 0 || y === 3 || y === 4);
        };

        helper.isCellSelect = function(x, y) {
            return helper.isEditMode() && x === 2 && (y === 1 || y === 2);
        };

        helper.applyStyles = function() {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function() {
                helper._styleTimer = null;
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        if (c !== 0) {
                            td.style.whiteSpace = 'nowrap';
                            td.style.overflow = 'hidden';
                            td.style.textOverflow = 'ellipsis';
                        }
                        var editable = helper.isCellEditableText(c, r);
                        var selectable = helper.isCellSelect(c, r);
                        var bg = (editable || selectable) ? '#ffffff' : 'rgb(245,245,245)';
                        td.style.setProperty('background-color', bg, 'important');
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

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var R = _loginUserLanguageResource;
            helper._isEdit = helper.readEditFlag();

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function(instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!helper.isEditMode()) return oldValue;
                    if (x !== 2 || y < 0 || y > 4) return oldValue;
                    if (y === 0) {
                        if (value === null || value === undefined || ('' + value).replace(/^\s+|\s+$/g, '') === '') return oldValue;
                    } else if (y === 1) {
                        if (value === null || value === undefined || ('' + value) === '') return oldValue;
                        var list = helper.unitList || [];
                        if (list.length > 0) {
                            var matched = false;
                            for (var i = 0; i < list.length; i++) {
                                if (('' + list[i]) === ('' + value)) { matched = true; break; }
                            }
                            if (!matched) return oldValue;
                        }
                    } else if (y === 2) {
                        var opts = [R.nothing, R.SRPCalculate, R.PCPCalculate];
                        if (opts.indexOf('' + value) < 0) return oldValue;
                    } else if (y === 3) {
                        if (!(value === '' || value === null || value === undefined || !isNaN(value))) return oldValue;
                    }
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'hidden', title: R.idx, width: 1, readOnly: true, align: 'center' },
                        { type: 'text', title: R.variable, width: 200, readOnly: true, align: 'center' },
                        {
                            type: 'text',
                            title: R.value,
                            width: 400,
                            align: 'center',
                            render: function(td, value, x, y, worksheet) {
                                if (helper.isCellSelect(x, y)) {
                                    var options = (y === 1) ? (helper.unitList || []) : [R.nothing, R.SRPCalculate, R.PCPCalculate];
                                    options = (options || []).slice();
                                    if (value !== null && value !== undefined && value !== '') {
                                        var found = false;
                                        for (var k = 0; k < options.length; k++) {
                                            if (('' + options[k]) === ('' + value)) { found = true; break; }
                                        }
                                        if (!found) options.unshift(value);
                                    }
                                    td.innerHTML = '';
                                    td.style.padding = '0';
                                    td.style.textAlign = 'center';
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
                                    for (var oi = 0; oi < options.length; oi++) {
                                        var option = document.createElement('option');
                                        option.value = options[oi];
                                        option.text = options[oi];
                                        if (('' + options[oi]) === ('' + value)) option.selected = true;
                                        select.appendChild(option);
                                    }
                                    select.onchange = function() {
                                        worksheet.setValueFromCoords(x, y, this.value, true);
                                    };
                                    select.onmousedown = function(e) { e.stopPropagation(); };
                                    select.onclick = function(e) { e.stopPropagation(); };
                                    select.ondblclick = function(e) { if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true; if (e.preventDefault) e.preventDefault(); return false; };
                                    td.appendChild(select);
                                    return;
                                }
                                td.style.padding = '';
                                td.textContent = (value === null || value === undefined) ? '' : value;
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
            // 装载公共交互：复制/粘贴固定本表（无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper.sheet.setData(helper.toRows(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.saveData = function() {};
        helper.clearContainer = function() {};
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

// ================================================================
// 显示单元 - 采集项配置表（15 列，未展示字段存 extraData）
// ================================================================
var ProtocolDisplayUnitAcqItemsConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.extraData = [];
        helper._isEdit = false;
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.COL = {
            idx: 0, showTitle: 1, dataSource: 2, unit: 3, showLevel: 4,
            realtimeData: 5, realtimeSort: 6, realtimeColor: 7, realtimeBgColor: 8, realtimeCurveConfShowValue: 9,
            historyData: 10, historySort: 11, historyColor: 12, historyBgColor: 13, historyCurveConfShowValue: 14,
            switchingValueShowType: 15
        };

        helper.val = function(v) {
            return (v === null || v === undefined) ? '' : v;
        };
        helper.isTruthy = function(v) {
            return v === true || v === 1 || v === '1' || v === 'true';
        };
        helper.readEditFlag = function() {
            return (typeof editFlag !== 'undefined')
                && (editFlag === true || editFlag === 1 || editFlag === '1');
        };
        helper.isEditMode = function() {
            return helper.readEditFlag() && helper.classes == 2;
        };

        helper.to2DArray = function(data) {
            data = data || [];
            helper.extraData = data.map(function(row) {
                row = row || {};
                return {
                    checked: row.checked, id: row.id,
                    realtimeOverview: row.realtimeOverview, realtimeOverviewSort: row.realtimeOverviewSort,
                    historyOverview: row.historyOverview, historyOverviewSort: row.historyOverviewSort,
                    realtimeCurveConf: row.realtimeCurveConf, historyCurveConf: row.historyCurveConf,
                    resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte,
                    bitIndex: row.bitIndex, type: row.type, code: row.code, title: row.title
                };
            });
            return data.map(function(row) {
                row = row || {};
                return [
                    helper.val(row.id),
                    helper.val(row.showTitle), helper.val(row.dataSource), helper.val(row.unit), helper.val(row.showLevel),
                    row.realtimeData ? 1 : 0, helper.val(row.realtimeSort), helper.val(row.realtimeColor), helper.val(row.realtimeBgColor), helper.val(row.realtimeCurveConfShowValue),
                    row.historyData ? 1 : 0, helper.val(row.historySort), helper.val(row.historyColor), helper.val(row.historyBgColor), helper.val(row.historyCurveConfShowValue),
                    helper.val(row.switchingValueShowType)
                ];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            var sheetData = helper.sheet.getData();
            return sheetData.map(function(row, i) {
                var extra = helper.extraData[i] || {};
                return {
                    idx: row[0], showTitle: row[1], dataSource: row[2], unit: row[3], showLevel: row[4],
                    realtimeData: helper.isTruthy(row[5]), realtimeSort: row[6], realtimeColor: row[7], realtimeBgColor: row[8], realtimeCurveConfShowValue: row[9],
                    historyData: helper.isTruthy(row[10]), historySort: row[11], historyColor: row[12], historyBgColor: row[13], historyCurveConfShowValue: row[14],
                    switchingValueShowType: row[15],
                    checked: extra.checked, id: extra.id, realtimeOverview: extra.realtimeOverview, realtimeOverviewSort: extra.realtimeOverviewSort,
                    historyOverview: extra.historyOverview, historyOverviewSort: extra.historyOverviewSort,
                    realtimeCurveConf: extra.realtimeCurveConf, historyCurveConf: extra.historyCurveConf,
                    resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
                    bitIndex: extra.bitIndex, type: extra.type, code: extra.code, title: extra.title
                };
            });
        };

        helper.getRowData = function(rowIndex) {
            var d = helper.getData();
            return d[rowIndex] || {};
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { fixed: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true, 11: true, 12: true, 13: true, 14: true, 15: true }, minWidth: 200 });
        };

        helper.applyCellBackground = function(td, x, y, worksheet) {
            if (!td) return;
            var editable = false;
            try {
                var ws = worksheet || helper.sheet;
                var data = (ws && typeof ws.getData === 'function') ? ws.getData() : [];
                editable = helper.isCellEditable(x, y, data[y] || []);
            } catch (e) {}
            td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
        };

        helper.colorRenderer = function(td, value, x, y, worksheet) {
            var s = (value === null || value === undefined) ? '' : ('' + value);
            if (s.length > 0) {
                td.style.setProperty('background-color', '#' + s, 'important');
            } else {
                helper.applyCellBackground(td, x, y, worksheet);
            }
        };

        helper.curveRenderer = function(td, value, x, y, worksheet) {
            var s = (value === null || value === undefined) ? '' : ('' + value);
            var arr = s.split(';');
            if (s !== '' && arr.length === 4) {
                td.style.setProperty('background-color', '#' + arr[3], 'important');
            } else {
                helper.applyCellBackground(td, x, y, worksheet);
            }
        };

        helper.isCellEditable = function(x, y, row) {
            if (!helper.isEditMode()) return false;
            row = row || [];
            var resolutionMode = (helper.extraData[y] || {}).resolutionMode;
            if (x === 4 || x === 5 || x === 10) return true;
            if (x === 6 || x === 7 || x === 8 || x === 9) return helper.isTruthy(row[5]);
            if (x === 11 || x === 12 || x === 13 || x === 14) return helper.isTruthy(row[10]);
            if (x === 15) return resolutionMode == _loginUserLanguageResource.switchingValue;
            return false;
        };

        helper.buildColumns = function() {
            var R = _loginUserLanguageResource;
            var canEdit = helper.isEditMode();
            var readOnly = !canEdit;
            return [
                { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                { type: 'text', title: R.name, width: 200, readOnly: true, align: 'center' },
                { type: 'text', title: R.dataSource, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.showLevel, width: 80, readOnly: true, align: 'center' },
                { type: 'checkbox', title: R.dynamicData, width: 60, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.columnSort, width: 80, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.foregroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.backgroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.curveConfig, width: 180, readOnly: readOnly, align: 'center', render: helper.curveRenderer },
                { type: 'checkbox', title: R.historyData, width: 100, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.columnSort, width: 80, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.foregroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.backgroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.curveConfig, width: 180, readOnly: readOnly, align: 'center', render: helper.curveRenderer },
                { type: 'dropdown', title: R.showName, width: 100, readOnly: readOnly, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
            ];
        };

        helper.applyStyles = function() {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function() {
                helper._styleTimer = null;
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                for (var r = 0; r < rows.length; r++) {
                    var row = rows[r] || [];
                    for (var c = 0; c < 16; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';

                        var editable = helper.isCellEditable(c, r, row);
                        var isSpecial = (c === 7 || c === 8 || c === 12 || c === 13 || c === 9 || c === 14);
                        var val = row[c];
                        var hasSpecialBg = isSpecial && val !== null && val !== undefined && val !== '';
                        if (!hasSpecialBg) {
                            td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                        }
                        var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                        if (chk) chk.disabled = !editable;

                        if (editable) {
                            if (td.classList) td.classList.remove('readonly');
                            td.ondblclick = null;
                            if (isSpecial) {
                                (function(col, rowIndex) {
                                    td.ondblclick = function(e) {
                                        e = e || window.event;
                                        if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                        if (e.preventDefault) e.preventDefault();
                                        if (col === 9 || col === 14) {
                                            if (typeof openCurveConfigWindow === 'function') openCurveConfigWindow(rowIndex, col, 0);
                                        } else {
                                            if (typeof openColorPickerWindow === 'function') openColorPickerWindow(rowIndex, col, 0);
                                        }
                                        return false;
                                    };
                                })(c, r);
                            }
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

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var R = _loginUserLanguageResource;
            helper._isEdit = helper.readEditFlag();
            var sheetData = helper.to2DArray(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function(instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!helper.isEditMode()) return oldValue;
                    var row = instance.options.data[y] || [];
                    if (x === 5 || x === 10) return;
                    if (x === 4) return;
                    if (x === 6 || x === 7 || x === 8 || x === 9) {
                        if (!helper.isTruthy(row[5])) return oldValue;
                        return;
                    }
                    if (x === 11 || x === 12 || x === 13 || x === 14) {
                        if (!helper.isTruthy(row[10])) return oldValue;
                        return;
                    }
                    if (x === 15) {
                        var resolutionMode = (helper.extraData[y] || {}).resolutionMode;
                        if (resolutionMode != R.switchingValue) return oldValue;
                        var allowed = [R.meaning, R.dataColumn + '/' + R.meaning];
                        if (allowed.indexOf('' + value) < 0) return oldValue;
                        return;
                    }
                    return oldValue;
                },
                onchange: function(instance, cell, x, y, value, oldValue) {
                    x = parseInt(x, 10);
                    if (x === 5 || x === 10) helper.applyStyles();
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
                    columns: helper.buildColumns(),
                    nestedHeaders: [[
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: R.realtimeMonitoring, colspan: 5 },
                        { title: R.historyQuery, colspan: 5 },
                        { title: '', colspan: 1 }
                    ]],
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
            // 装载公共交互：复制/粘贴固定本表（无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper._isEdit = helper.readEditFlag();
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.saveData = function() {};
        helper.clearContainer = function() {};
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

// ================================================================
// 显示单元 - 控制项配置表（7 列，未展示字段存 extraData）
// ================================================================
var ProtocolDisplayUnitCtrlItemsConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.extraData = [];
        helper._isEdit = false;
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.COL = { checked: 0, id: 1, showTitle: 2, unit: 3, showLevel: 4, realtimeSort: 5, switchingValueShowType: 6 };

        helper.val = function(v) {
            return (v === null || v === undefined) ? '' : v;
        };
        helper.isTruthy = function(v) {
            return v === true || v === 1 || v === '1' || v === 'true';
        };
        helper.readEditFlag = function() {
            return (typeof editFlag !== 'undefined')
                && (editFlag === true || editFlag === 1 || editFlag === '1');
        };
        helper.isEditMode = function() {
            return helper.readEditFlag() && helper.classes == 2;
        };

        helper.to2DArray = function(data) {
            data = data || [];
            helper.extraData = data.map(function(row) {
                row = row || {};
                return { resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte, bitIndex: row.bitIndex, title: row.title };
            });
            return data.map(function(row) {
                row = row || {};
                return [
                    row.checked ? 1 : 0, helper.val(row.id), helper.val(row.showTitle), helper.val(row.unit),
                    helper.val(row.showLevel), helper.val(row.realtimeSort), helper.val(row.switchingValueShowType)
                ];
            });
        };

        helper.getData = function() {
            if (!helper.sheet) return [];
            var sheetData = helper.sheet.getData();
            return sheetData.map(function(row, i) {
                var extra = helper.extraData[i] || {};
                return {
                    checked: helper.isTruthy(row[0]), id: row[1], showTitle: row[2], unit: row[3],
                    showLevel: row[4], realtimeSort: row[5], switchingValueShowType: row[6],
                    resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
                    bitIndex: extra.bitIndex, title: extra.title
                };
            });
        };

        helper.getRowData = function(rowIndex) {
            var d = helper.getData();
            return d[rowIndex] || {};
        };

        helper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(helper, instance || helper.sheet, { fixed: { 0: true, 1: true, 3: true, 4: true, 5: true, 6: true }, minWidth: 140 });
        };

        helper.isCellEditable = function(x, y) {
            if (!helper.isEditMode()) return false;
            if (x === 0 || x === 4 || x === 5) return true;
            if (x === 6) {
                var extra = helper.extraData[y] || {};
                return extra.resolutionMode == _loginUserLanguageResource.switchingValue;
            }
            return false;
        };

        helper.buildColumns = function() {
            var R = _loginUserLanguageResource;
            var canEdit = helper.isEditMode();
            var readOnly = !canEdit;
            return [
                { type: 'checkbox', title: ' ', width: 40, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                { type: 'text', title: R.name, width: 140, readOnly: true, align: 'center' },
                { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.showLevel, width: 100, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.columnSort, width: 100, readOnly: readOnly, align: 'center' },
                { type: 'dropdown', title: R.showName, width: 120, readOnly: readOnly, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
            ];
        };

        helper.applyStyles = function() {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function() {
                helper._styleTimer = null;
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < 7; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';
                        var editable = helper.isCellEditable(c, r);
                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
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

        helper.createTable = function(data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var R = _loginUserLanguageResource;
            helper._isEdit = helper.readEditFlag();
            var sheetData = helper.to2DArray(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function() {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function(instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!helper.isEditMode()) return oldValue;
                    if (x === 0 || x === 4 || x === 5) return;
                    if (x === 6) {
                        var extra = helper.extraData[y] || {};
                        if (extra.resolutionMode != R.switchingValue) return oldValue;
                        var allowed = [R.meaning, R.dataColumn + '/' + R.meaning];
                        if (allowed.indexOf('' + value) < 0) return oldValue;
                        return;
                    }
                    return oldValue;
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
                    columns: helper.buildColumns(),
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
            // 装载公共交互：复制/粘贴固定本表（无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(helper, element, worksheets[0], null);
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function(data) {
            if (helper.sheet) {
                helper._isEdit = helper.readEditFlag();
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.saveData = function() {};
        helper.clearContainer = function() {};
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
