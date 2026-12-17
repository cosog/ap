// ============ 公共：联动防打断 + 剪贴板固定本表 start ============
// onselection 在 mousedown 阶段同步重建联动表会抢走 jspreadsheet.current，
// 导致第一次复制/粘贴/多选失效。统一模式：mousedown 标记、onselection 只记 _pendingRow、
// 文档级 mouseup 收口重建右表并归还焦点；复制文本从 selectedCell 直接拼 TSV，不依赖库 copy()。
// 全局监听只注册一次（flag 共享），keydown 通过 owner.helper 调方法，三张表共用互不干扰。
function jspEnsureProtocolClipboardKeys() {
    if (document.__jspProtocolClipboardKeys) return;
    document.__jspProtocolClipboardKeys = true;
    document.addEventListener('mousedown', function(ev) {
        var o = window.__jspClipboardOwner;
        if (!o || !o.element || o.element.contains(ev.target)) return;
        var $t = (typeof $ === 'function') ? $(ev.target) : null;
        if ($t && ($t.closest('.jss_spreadsheet').length > 0
                || $t.closest('input,textarea,select,[contenteditable]').length > 0)) {
            o.element = null;
        }
    }, true);
    document.addEventListener('keydown', function(ev) {
        var o = window.__jspClipboardOwner;
        if (!o || !o.sheet || !o.helper || !o.element) return;
        if (!document.body.contains(o.element)) return;
        try { jspreadsheet.current = o.sheet; } catch (e) {}
        if (o.sheet.edition && o.sheet.edition[0]) return;
        if (!ev || (!ev.ctrlKey && !ev.metaKey) || ev.altKey || ev.shiftKey) return;
        var key = String(ev.key || '').toLowerCase();
        if (key !== 'c' && key !== 'v' && key !== 'x') return;
        var target = o.sheet;
        if (window.getSelection && String(window.getSelection())) return;
        var sel = target.selectedCell;
        if (!sel) return;
        var col = parseInt(sel[0], 10), row = parseInt(sel[1], 10);
        if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return;
        try { jspreadsheet.current = target; } catch (e) {}
        if (key === 'x') return;
        ev.preventDefault();
        ev.stopPropagation();
        if (key === 'c') { if (o.helper.copyFromCell) o.helper.copyFromCell(target, col, row); }
        else { if (o.helper.pasteToCell) o.helper.pasteToCell(target, col, row); }
    }, true);
}

function jspEnsureProtocolPaneFlush() {
    if (document.__jspPaneFlush) return;
    document.__jspPaneFlush = true;
    document.addEventListener('mouseup', function() {
        var list = window.__jspPaneHelpers || [];
        for (var i = 0; i < list.length; i++) {
            list[i]._mouseDown = false;
            if (list[i].flushRightPane) list[i].flushRightPane();
        }
        var o = window.__jspClipboardOwner;
        if (o && o.helper && o.helper.focusSheet) o.helper.focusSheet();
    }, true);
}

// 给 helper 装载通用交互能力：剪贴板固定本表 + 联动延迟收口。
// reloadFn(row) 为联动右表的重建函数（无联动则传 null）。
function jspAttachProtocolSheet(helper, element, sheet, reloadFn) {
    if (!helper || !element || !sheet) return;
    helper._mouseDown = false;
    helper._pendingRow = null;
    helper._loadedRow = null;
    helper._clipboardText = '';

    helper.getSheetRoot = function() {
        var el = document.getElementById(helper.divid);
        var root = el ? el.querySelector('.jss_spreadsheet') : null;
        if (root) return root;
        var parent = helper.sheet && helper.sheet.parent;
        return (parent && parent.nodeType === 1) ? parent : null;
    };
    helper.focusSheet = function() {
        var root = helper.getSheetRoot();
        if (!root) return;
        try { jspreadsheet.current = helper.sheet; } catch (e) {}
        try { root.focus({ preventScroll: true }); } catch (e) { try { root.focus(); } catch (e2) {} }
    };
    helper.ensureClipboardSelection = function(s, x, y) {
        if (!s) return false;
        var col = parseInt(x, 10), row = parseInt(y, 10);
        if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return false;
        var sel = s.selectedCell;
        if (!sel || col < parseInt(sel[0], 10) || col > parseInt(sel[2], 10)
                || row < parseInt(sel[1], 10) || row > parseInt(sel[3], 10)) {
            s.updateSelectionFromCoords(col, row, col, row);
        }
        try { jspreadsheet.current = s; } catch (e) {}
        return true;
    };
    helper.getSelectionText = function(s) {
        var sel = s.selectedCell;
        if (!sel) return '';
        var x1 = Math.min(parseInt(sel[0], 10), parseInt(sel[2], 10));
        var x2 = Math.max(parseInt(sel[0], 10), parseInt(sel[2], 10));
        var y1 = Math.min(parseInt(sel[1], 10), parseInt(sel[3], 10));
        var y2 = Math.max(parseInt(sel[1], 10), parseInt(sel[3], 10));
        var colsOpt = (s.options && s.options.columns) || [];
        var lines = [];
        for (var r = y1; r <= y2; r++) {
            var cols = [];
            for (var c = x1; c <= x2; c++) {
                // CE v5 的 paste() 会跳过隐藏列（display:none 的列），
                // 复制文本若带上隐藏列的值，粘贴时列数对不上会整体错位（协议项表实证）。
                if (colsOpt[c] && colsOpt[c].type === 'hidden') continue;
                var v = s.getValueFromCoords(c, r);
                v = (v === null || v === undefined) ? '' : String(v);
                if (/[\t\r\n"]/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
                cols.push(v);
            }
            lines.push(cols.join('\t'));
        }
        return lines.join('\r\n');
    };
    helper.execCopy = function(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'readonly');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        try { ta.select(); document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
    };
    helper.copyFromCell = function(s, x, y) {
        if (!helper.ensureClipboardSelection(s, x, y)) return;
        try {
            var text = helper.getSelectionText(s);
            helper._clipboardText = text;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function() {}, function() { helper.execCopy(text); });
            } else { helper.execCopy(text); }
        } catch (e) {}
    };
    helper.pasteToCell = function(s, x, y) {
        if (!helper.ensureClipboardSelection(s, x, y)) return;
        var col = parseInt(x, 10), row = parseInt(y, 10);
        // 粘贴起点若落在隐藏列（如整行选中时 selectedCell[0] 为隐藏列 0），
        // 直接 paste 会把首值写进隐藏列导致错位，跳至下一可见列再粘贴。
        var colsOpt = (s.options && s.options.columns) || [];
        while (colsOpt[col] && colsOpt[col].type === 'hidden') col++;
        var apply = function(text) {
            if (!text) text = helper._clipboardText;
            if (text) s.paste(col, row, text);
        };
        if (navigator.clipboard && navigator.clipboard.readText) {
            navigator.clipboard.readText().then(apply, function() { apply(helper._clipboardText); });
        } else if (window.clipboardData && window.clipboardData.getData) {
            apply(window.clipboardData.getData('text') || helper._clipboardText);
        } else { apply(helper._clipboardText); }
    };

    // 联动延迟：onselection 只记行，mouseup 收口时再重建右表
    helper.scheduleRightPane = function(row) {
        helper._pendingRow = row;
        if (helper._mouseDown) return;
        helper.flushRightPane();
    };
    helper.flushRightPane = function() {
        var row = helper._pendingRow;
        if (row === null || row === undefined) return;
        helper._pendingRow = null;
        if (String(helper._loadedRow) === String(row)) return;
        helper._loadedRow = row;
        if (typeof reloadFn === 'function') reloadFn(row);
    };

    var registry = window.__jspPaneHelpers;
    if (!registry) registry = window.__jspPaneHelpers = [];
    // 移除同容器旧的 helper：helper 被 destroy+createNew 重建后，旧对象不能再留在收口注册表里
    for (var ri = registry.length - 1; ri >= 0; ri--) {
        if (registry[ri] !== helper && registry[ri].divid === helper.divid) registry.splice(ri, 1);
    }
    if (registry.indexOf(helper) === -1) registry.push(helper);
    jspEnsureProtocolPaneFlush();

    var owner = window.__jspClipboardOwner;
    if (!owner) owner = window.__jspClipboardOwner = { element: null, sheet: null, helper: null };
    var state = element.__jspActiveState || (element.__jspActiveState = {});
    state.helper = helper;
    state.sheet = sheet;
    state.markActive = function() { owner.element = element; owner.sheet = sheet; owner.helper = helper; };
    if (!element.__jspClipboardKeys) {
        element.__jspClipboardKeys = true;
        // 监听只绑一次，必须动态读 element.__jspActiveState：
        // 高低字节表每次重新加载都会 destroy + createNew 新的 helper/sheet，
        // 若监听闭包捕获首任 helper/sheet，重建后点击仍指向已销毁的旧对象，复制粘贴就会失效。
        element.addEventListener('mousedown', function() {
            var st = element.__jspActiveState;
            if (!st || !st.helper || !st.helper.sheet) return;
            st.helper._mouseDown = true;
            st.markActive();
        }, true);
        element.addEventListener('focusin', function() {
            var st = element.__jspActiveState;
            if (st && st.helper && st.helper.sheet) st.markActive();
        }, true);
    }
    state.markActive();
    jspEnsureProtocolClipboardKeys();
}

var ProtocolPropertiesJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolPropertiesJspreadsheetHelper = {};
        protocolPropertiesJspreadsheetHelper.divid = divid;
        protocolPropertiesJspreadsheetHelper.sheet = null;
        protocolPropertiesJspreadsheetHelper.classes = null;
        protocolPropertiesJspreadsheetHelper._resizeTimer = null;

        protocolPropertiesJspreadsheetHelper.toRows = function(data) {
            return (data || []).map(function(row) {
                if (Array.isArray(row)) return [row[0] || '', row[1] || '', row[2] || ''];
                return [
                    row.id != null ? row.id : '',
                    row.title != null ? row.title : '',
                    row.value != null ? row.value : ''
                ];
            });
        };

        protocolPropertiesJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(protocolPropertiesJspreadsheetHelper, instance, { fixed: { 0: true, 1: true }, minWidth: 300 });
        };

        protocolPropertiesJspreadsheetHelper.applyStyles = function() {
            var sheet = protocolPropertiesJspreadsheetHelper.sheet;
            if (!sheet) return;
            setTimeout(function() {
                var rows = sheet.getData();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag) && protocolPropertiesJspreadsheetHelper.classes !== 0;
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

        protocolPropertiesJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolPropertiesJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolPropertiesJspreadsheetHelper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag) && protocolPropertiesJspreadsheetHelper.classes !== 0;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                columnHeaderHeight: [30],
                onload: function() {
                    protocolPropertiesJspreadsheetHelper.sheet = worksheets[0];
                    if (protocolPropertiesJspreadsheetHelper.sheet && typeof protocolPropertiesJspreadsheetHelper.sheet.hideIndex === 'function') {
                        protocolPropertiesJspreadsheetHelper.sheet.hideIndex();
                    }
                    protocolPropertiesJspreadsheetHelper.applyStyles();
                    protocolPropertiesJspreadsheetHelper.resizeColumnsToFit(protocolPropertiesJspreadsheetHelper.sheet, element.clientWidth);
                },
                onbeforechange: function(instance, cell, x, y, value) {
                    if (!isEdit) return false;
                    if (x === 0 || x === 1) return false;
                    if (x === 2 && (y === 2 || y === 3)) return false;
                    if (x === 2 && y === 1 && value !== '' && typeof isNumber === 'function' && !isNumber(value)) return false;
                },
                worksheets: [{
                    data: protocolPropertiesJspreadsheetHelper.toRows(data),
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
            protocolPropertiesJspreadsheetHelper.sheet = worksheets[0];
        };

        protocolPropertiesJspreadsheetHelper.setData = function(data) {
            if (protocolPropertiesJspreadsheetHelper.sheet) {
                protocolPropertiesJspreadsheetHelper.sheet.setData(protocolPropertiesJspreadsheetHelper.toRows(data));
                protocolPropertiesJspreadsheetHelper.applyStyles();
            } else {
                protocolPropertiesJspreadsheetHelper.createTable(data);
            }
        };

        protocolPropertiesJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolPropertiesJspreadsheetHelper);
            if (protocolPropertiesJspreadsheetHelper._resizeTimer) clearTimeout(protocolPropertiesJspreadsheetHelper._resizeTimer);
            if (protocolPropertiesJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolPropertiesJspreadsheetHelper.sheet);
                protocolPropertiesJspreadsheetHelper.sheet = null;
            }
        };

        return protocolPropertiesJspreadsheetHelper;
    }
};

var ProtocolItemsConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolItemsConfigJspreadsheetHelper = {};
        protocolItemsConfigJspreadsheetHelper.divid = divid;
        protocolItemsConfigJspreadsheetHelper.sheet = null;
        protocolItemsConfigJspreadsheetHelper.Data = [];
        protocolItemsConfigJspreadsheetHelper.extraData = [];
        protocolItemsConfigJspreadsheetHelper.titleDataMap = new Map();
        protocolItemsConfigJspreadsheetHelper.addressDataMap = new Map();
        protocolItemsConfigJspreadsheetHelper.validresult = true;
        protocolItemsConfigJspreadsheetHelper._baseWidths = null;
        protocolItemsConfigJspreadsheetHelper._resizeTimer = null;
        protocolItemsConfigJspreadsheetHelper._pendingRow = null;
        protocolItemsConfigJspreadsheetHelper._loadedRow = null;
        protocolItemsConfigJspreadsheetHelper._mouseDown = false;
        protocolItemsConfigJspreadsheetHelper._clipboardText = '';

        // 与 ExtJS 版保持一致：11 个可见列，id/highLowByte 单独存 extraData，不再占用隐藏列
        protocolItemsConfigJspreadsheetHelper.COL = {
            title: 0, addr: 1, storeDataType: 2, quantity: 3,
            RWType: 4, acqMode: 5, IFDataType: 6, prec: 7,
            ratio: 8, unit: 9, resolutionMode: 10
        };

        protocolItemsConfigJspreadsheetHelper.extractExtraData = function(data) {
            protocolItemsConfigJspreadsheetHelper.extraData = (data || []).map(function(row) {
                return { id: row.id, highLowByte: row.highLowByte };
            });
        };

        protocolItemsConfigJspreadsheetHelper.getRowExtra = function(rowIndex) {
            return protocolItemsConfigJspreadsheetHelper.extraData[rowIndex] || { id: '', highLowByte: '' };
        };

        protocolItemsConfigJspreadsheetHelper.getPropByColumnIndex = function(col) {
            for (var k in protocolItemsConfigJspreadsheetHelper.COL) {
                if (protocolItemsConfigJspreadsheetHelper.COL[k] == col) return k;
            }
            return null;
        };

        protocolItemsConfigJspreadsheetHelper.to2DArray = function(data) {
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

        protocolItemsConfigJspreadsheetHelper.getData = function() {
            if (!protocolItemsConfigJspreadsheetHelper.sheet) return [];
            var c = protocolItemsConfigJspreadsheetHelper.COL;
            return protocolItemsConfigJspreadsheetHelper.sheet.getData().map(function(row, i) {
                var extra = protocolItemsConfigJspreadsheetHelper.getRowExtra(i);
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

        protocolItemsConfigJspreadsheetHelper.getRowData = function(rowIndex) {
            if (!protocolItemsConfigJspreadsheetHelper.sheet) return {};
            var d = protocolItemsConfigJspreadsheetHelper.sheet.getData();
            var row = d[rowIndex];
            if (!row) return {};
            var c = protocolItemsConfigJspreadsheetHelper.COL;
            var extra = protocolItemsConfigJspreadsheetHelper.getRowExtra(rowIndex);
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

        protocolItemsConfigJspreadsheetHelper.initTitleDataMap = function(data) {
            protocolItemsConfigJspreadsheetHelper.titleDataMap.clear();
            (data || []).forEach(function(row, index) {
                var value = row.title;
                if (value === undefined || value === null || value === '') return;
                if (!protocolItemsConfigJspreadsheetHelper.titleDataMap.has(value)) {
                    protocolItemsConfigJspreadsheetHelper.titleDataMap.set(value, [index]);
                } else {
                    protocolItemsConfigJspreadsheetHelper.titleDataMap.get(value).push(index);
                }
            });
        };

        protocolItemsConfigJspreadsheetHelper.initAddressDataMap = function(data) {
            protocolItemsConfigJspreadsheetHelper.addressDataMap.clear();
            (data || []).forEach(function(row, index) {
                var addr = (row.addr === undefined || row.addr === null) ? '' : (row.addr + '');
                var high = (row.highLowByte === undefined || row.highLowByte === null) ? '' : (row.highLowByte + '');
                var value = (addr !== '' || high !== '') ? addr + '_' + high : '';
                if (!value) return;
                if (!protocolItemsConfigJspreadsheetHelper.addressDataMap.has(value)) {
                    protocolItemsConfigJspreadsheetHelper.addressDataMap.set(value, [index]);
                } else {
                    protocolItemsConfigJspreadsheetHelper.addressDataMap.get(value).push(index);
                }
            });
        };

        protocolItemsConfigJspreadsheetHelper.getDuplicateRowList = function() {
            var list = [];
            protocolItemsConfigJspreadsheetHelper.titleDataMap.forEach(function(indexes) {
                if (indexes.length > 1) indexes.forEach(function(i) { list.push(i); });
            });
            return list;
        };

        protocolItemsConfigJspreadsheetHelper.getAddrDuplicateRowList = function() {
            var list = [];
            protocolItemsConfigJspreadsheetHelper.addressDataMap.forEach(function(indexes) {
                if (indexes.length > 1) indexes.forEach(function(i) { list.push(i); });
            });
            return list;
        };

        protocolItemsConfigJspreadsheetHelper.buildColumns = function() {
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
        protocolItemsConfigJspreadsheetHelper.buildNestedHeaders = function() {
            var R = _loginUserLanguageResource;
            return [[
                { title: '', colspan: 1 },
                { title: R.lowerComputer, colspan: 5 },
                { title: R.upperComputer, colspan: 5 }
            ]];
        };

        protocolItemsConfigJspreadsheetHelper.updateStylesAndMap = function(instance) {
            if (!instance) return;
            setTimeout(function() {
                var data = instance.getData();
                var objData = data.map(function(r, i) {
                    var extra = protocolItemsConfigJspreadsheetHelper.getRowExtra(i);
                    return {
                        title: r[protocolItemsConfigJspreadsheetHelper.COL.title],
                        addr: r[protocolItemsConfigJspreadsheetHelper.COL.addr],
                        highLowByte: extra.highLowByte
                    };
                });
                protocolItemsConfigJspreadsheetHelper.initTitleDataMap(objData);
                protocolItemsConfigJspreadsheetHelper.initAddressDataMap(objData);
                var dupTitles = protocolItemsConfigJspreadsheetHelper.getDuplicateRowList();
                var dupAddrs = protocolItemsConfigJspreadsheetHelper.getAddrDuplicateRowList();
                var isEdit = (typeof editFlag !== 'undefined' && editFlag);
                for (var r = 0; r < data.length; r++) {
                    for (var c = 0; c < 11; c++) {
                        var td = instance.getCell(c, r);
                        if (!td) continue;
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';
                        td.style.backgroundColor = isEdit ? '' : 'rgb(245, 245, 245)';
                        if (c === protocolItemsConfigJspreadsheetHelper.COL.title && dupTitles.indexOf(r) > -1) {
                            td.style.backgroundColor = '#FF4C42';
                        }
                        if (c === protocolItemsConfigJspreadsheetHelper.COL.addr && dupAddrs.indexOf(r) > -1) {
                            td.style.backgroundColor = '#FF4C42';
                        }
                    }
                }
            }, 50);
        };

        // ---- 复制/粘贴固定在本表：右侧联动表会抢走 jspreadsheet.current，
        //      第一次复制/粘贴失效。这里按右键坐标重定位选区并直接读写剪贴板。
        protocolItemsConfigJspreadsheetHelper.ensureClipboardSelection = function(sheet, x, y) {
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

        protocolItemsConfigJspreadsheetHelper.getSheetRoot = function() {
            var el = document.getElementById(protocolItemsConfigJspreadsheetHelper.divid);
            var root = el ? el.querySelector('.jss_spreadsheet') : null;
            if (root) return root;
            var parent = protocolItemsConfigJspreadsheetHelper.sheet && protocolItemsConfigJspreadsheetHelper.sheet.parent;
            return (parent && parent.nodeType === 1) ? parent : null;
        };
        protocolItemsConfigJspreadsheetHelper.focusSheet = function() {
            var root = protocolItemsConfigJspreadsheetHelper.getSheetRoot();
            if (!root) return;
            try { jspreadsheet.current = protocolItemsConfigJspreadsheetHelper.sheet; } catch (e) {}
            try { root.focus({ preventScroll: true }); } catch (e) {
                try { root.focus(); } catch (e2) {}
            }
        };

        protocolItemsConfigJspreadsheetHelper.getSelectionText = function(sheet) {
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

        protocolItemsConfigJspreadsheetHelper.contextMenuHandler = function(worksheet, x, y, e, items, section) {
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
                    item.onclick = function() { protocolItemsConfigJspreadsheetHelper.copyFromCell(protocolItemsConfigJspreadsheetHelper.sheet, x, y); };
                    customItems.push(item);
                } else if (shortcutText.indexOf('ctrl+x') > -1 || shortcutText.indexOf('cmd+x') > -1 || titleText.indexOf('cut') > -1) {
                    item.title = _loginUserLanguageResource.contextMenu_cut || item.title;
                    customItems.push(item);
                } else if (shortcutText.indexOf('ctrl+v') > -1 || shortcutText.indexOf('cmd+v') > -1 || titleText.indexOf('paste') > -1) {
                    item.title = _loginUserLanguageResource.contextMenu_paste || item.title;
                    item.onclick = function() { protocolItemsConfigJspreadsheetHelper.pasteToCell(protocolItemsConfigJspreadsheetHelper.sheet, x, y); };
                    customItems.push(item);
                }
            });
            return customItems;
        };

        protocolItemsConfigJspreadsheetHelper.copyFromCell = function(sheet, x, y) {
            if (!protocolItemsConfigJspreadsheetHelper.ensureClipboardSelection(sheet, x, y)) return;
            try {
                var text = protocolItemsConfigJspreadsheetHelper.getSelectionText(sheet);
                protocolItemsConfigJspreadsheetHelper._clipboardText = text;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(function() {}, function() {
                        protocolItemsConfigJspreadsheetHelper.execCopy(text);
                    });
                } else {
                    protocolItemsConfigJspreadsheetHelper.execCopy(text);
                }
            } catch (e) {}
        };
        protocolItemsConfigJspreadsheetHelper.execCopy = function(text) {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', 'readonly');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            ta.style.top = '0';
            document.body.appendChild(ta);
            try { ta.select(); document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
        };
        protocolItemsConfigJspreadsheetHelper.pasteToCell = function(sheet, x, y) {
            if (!protocolItemsConfigJspreadsheetHelper.ensureClipboardSelection(sheet, x, y)) return;
            var col = parseInt(x, 10);
            var row = parseInt(y, 10);
            var apply = function(text) {
                if (!text) text = protocolItemsConfigJspreadsheetHelper._clipboardText;
                if (text) sheet.paste(col, row, text);
            };
            if (navigator.clipboard && navigator.clipboard.readText) {
                navigator.clipboard.readText().then(apply, function() { apply(protocolItemsConfigJspreadsheetHelper._clipboardText); });
            } else if (window.clipboardData && window.clipboardData.getData) {
                apply(window.clipboardData.getData('text') || protocolItemsConfigJspreadsheetHelper._clipboardText);
            } else {
                apply(protocolItemsConfigJspreadsheetHelper._clipboardText);
            }
        };

        protocolItemsConfigJspreadsheetHelper.bindClipboardKeys = function(element, sheet) {
            if (!element || !sheet) return;
            var owner = window.__jspClipboardOwner;
            if (!owner) owner = window.__jspClipboardOwner = { element: null, sheet: null, helper: null };
            var markActive = function() {
                owner.element = element;
                owner.sheet = sheet;
                owner.helper = protocolItemsConfigJspreadsheetHelper;
            };
            if (!element.__jspClipboardKeys) {
                element.__jspClipboardKeys = true;
                element.addEventListener('mousedown', function() {
                    protocolItemsConfigJspreadsheetHelper._mouseDown = true;
                    markActive();
                }, true);
                element.addEventListener('focusin', markActive, true);
            }
            markActive();
            if (document.__jspItemsClipboardKeys) return;
            document.__jspItemsClipboardKeys = true;
            document.addEventListener('mousedown', function(ev) {
                var o = window.__jspClipboardOwner;
                if (!o || !o.element || o.element.contains(ev.target)) return;
                var $t = $(ev.target);
                if ($t.closest('.jss_spreadsheet').length > 0
                        || $t.closest('input,textarea,select,[contenteditable]').length > 0) {
                    o.element = null;
                }
            }, true);
            document.addEventListener('keydown', function(ev) {
                var o = window.__jspClipboardOwner;
                if (!o || !o.sheet || !o.helper || !o.element) return;
                if (!document.body.contains(o.element)) return;
                try { jspreadsheet.current = o.sheet; } catch (e) {}
                if (o.sheet.edition && o.sheet.edition[0]) return;
                if (!ev || (!ev.ctrlKey && !ev.metaKey) || ev.altKey || ev.shiftKey) return;
                var key = String(ev.key || '').toLowerCase();
                if (key !== 'c' && key !== 'v' && key !== 'x') return;
                var target = o.sheet;
                if (window.getSelection && String(window.getSelection())) return;
                var sel = target.selectedCell;
                if (!sel) return;
                var col = parseInt(sel[0], 10), row = parseInt(sel[1], 10);
                if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return;
                try { jspreadsheet.current = target; } catch (e) {}
                if (key === 'x') return;
                ev.preventDefault();
                ev.stopPropagation();
                if (key === 'c') protocolItemsConfigJspreadsheetHelper.copyFromCell(target, col, row);
                else protocolItemsConfigJspreadsheetHelper.pasteToCell(target, col, row);
            }, true);
        };

        protocolItemsConfigJspreadsheetHelper.scheduleRightPane = function(row) {
            protocolItemsConfigJspreadsheetHelper._pendingRow = row;
            if (protocolItemsConfigJspreadsheetHelper._mouseDown) return;
            protocolItemsConfigJspreadsheetHelper.flushRightPane();
        };

        protocolItemsConfigJspreadsheetHelper.flushRightPane = function() {
            var row = protocolItemsConfigJspreadsheetHelper._pendingRow;
            if (row === null || row === undefined) return;
            protocolItemsConfigJspreadsheetHelper._pendingRow = null;
            if (String(protocolItemsConfigJspreadsheetHelper._loadedRow) === String(row)) return;
            protocolItemsConfigJspreadsheetHelper._loadedRow = row;
            protocolItemsConfigJspreadsheetHelper.loadRightPane(row);
        };

        protocolItemsConfigJspreadsheetHelper.loadRightPane = function(row) {
            if (row < 0) return;
            var data = protocolItemsConfigJspreadsheetHelper.getRowData(row);
            CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(
                getCurrentProtocolCode(), data.title, data.addr, data.highLowByte,
                data.resolutionMode, data.quantity, true
            );
        };

        protocolItemsConfigJspreadsheetHelper.bindRightPaneFlush = function(element) {
            var registry = window.__jspPaneHelpers;
            if (!registry) registry = window.__jspPaneHelpers = [];
            for (var i = 0; i < registry.length; i++) {
                if (registry[i] === protocolItemsConfigJspreadsheetHelper) return;
            }
            registry.push(protocolItemsConfigJspreadsheetHelper);
            if (document.__jspPaneFlush) return;
            document.__jspPaneFlush = true;
            document.addEventListener('mouseup', function() {
                var list = window.__jspPaneHelpers || [];
                for (var i = 0; i < list.length; i++) {
                    list[i]._mouseDown = false;
                    list[i].flushRightPane();
                }
                var o = window.__jspClipboardOwner;
                if (o && o.helper && o.helper.focusSheet) o.helper.focusSheet();
            }, true);
        };

        protocolItemsConfigJspreadsheetHelper.onselectionHandler = function(instance, x1, y1, x2, y2, origin) {
            if (y1 < 0 && y2 < 0) {
                protocolItemsConfigJspreadsheetHelper._pendingRow = null;
                protocolItemsConfigJspreadsheetHelper._loadedRow = null;
                $('#ModbusProtocolAddrMappingItemsSelectRow_Id').val('');
                CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable('', '', '', '', '', '', true);
                return;
            }
            var startRow = Math.min(y1, y2);
            var selectedRow = $('#ModbusProtocolAddrMappingItemsSelectRow_Id').val();
            if (String(selectedRow) === String(startRow)) return;
            $('#ModbusProtocolAddrMappingItemsSelectRow_Id').val(startRow);
            protocolItemsConfigJspreadsheetHelper.scheduleRightPane(startRow);
        };

        protocolItemsConfigJspreadsheetHelper.onchangeHandler = function(instance, cell, col, row, newValue, oldValue) {
            var prop = protocolItemsConfigJspreadsheetHelper.getPropByColumnIndex(col);
            if (!prop) return;
            if (prop === 'title' || prop === 'addr') {
                protocolItemsConfigJspreadsheetHelper.updateStylesAndMap(instance);
            }
            var selectedRow = parseInt($('#ModbusProtocolAddrMappingItemsSelectRow_Id').val() || 0);
            if (String(selectedRow) === String(row)
                    && ['highLowByte', 'resolutionMode', 'quantity'].indexOf(prop) > -1) {
                protocolItemsConfigJspreadsheetHelper._loadedRow = null;
                protocolItemsConfigJspreadsheetHelper.loadRightPane(row);
            }
        };

        protocolItemsConfigJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            // 协议项表列多（11 列，基准总宽 1120）：对齐 ExtJS 版只放不缩——
            // 容器不足时保持基准列宽并出现横向滚动条（不能压成窄列），容器足够宽时等比放大铺满。
            jspFitColumns(protocolItemsConfigJspreadsheetHelper, instance, { noShrink: true, padding: 2 });
        };

        protocolItemsConfigJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolItemsConfigJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolItemsConfigJspreadsheetHelper.divid);
            if (!element) return;
            protocolItemsConfigJspreadsheetHelper._baseWidths = null;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            protocolItemsConfigJspreadsheetHelper.Data = data;
            protocolItemsConfigJspreadsheetHelper.extractExtraData(data);
            var rows = protocolItemsConfigJspreadsheetHelper.to2DArray(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                columnHeaderHeight: [28, 28],
                onload: function() {
                    protocolItemsConfigJspreadsheetHelper.sheet = worksheets[0];
                    protocolItemsConfigJspreadsheetHelper.updateStylesAndMap(worksheets[0]);
                    protocolItemsConfigJspreadsheetHelper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                onchange: function(instance, cell, col, row, value, oldValue) {
                    protocolItemsConfigJspreadsheetHelper.onchangeHandler(instance, cell, col, row, value, oldValue);
                },
                onselection: function(instance, x1, y1, x2, y2, origin) {
                    protocolItemsConfigJspreadsheetHelper.onselectionHandler(instance, x1, y1, x2, y2, origin);
                },
                onundo: function(instance) { protocolItemsConfigJspreadsheetHelper.updateStylesAndMap(instance); },
                onredo: function(instance) { protocolItemsConfigJspreadsheetHelper.updateStylesAndMap(instance); },
                contextMenu: protocolItemsConfigJspreadsheetHelper.contextMenuHandler,
                worksheets: [{
                    data: rows,
                    columns: protocolItemsConfigJspreadsheetHelper.buildColumns(),
                    nestedHeaders: protocolItemsConfigJspreadsheetHelper.buildNestedHeaders(),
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
            protocolItemsConfigJspreadsheetHelper.sheet = worksheets[0];
            protocolItemsConfigJspreadsheetHelper.initTitleDataMap(protocolItemsConfigJspreadsheetHelper.Data);
            protocolItemsConfigJspreadsheetHelper.initAddressDataMap(protocolItemsConfigJspreadsheetHelper.Data);
            // 统一走公共交互装载（与拓展字段两表共用同一套全局监听，避免重复注册）；
            // 公共实现会覆盖本 helper 内嵌的同名方法，逻辑等价，reloadFn 指向原有右表加载。
            jspAttachProtocolSheet(protocolItemsConfigJspreadsheetHelper, element, protocolItemsConfigJspreadsheetHelper.sheet, function(row) {
                protocolItemsConfigJspreadsheetHelper.loadRightPane(row);
            });
            protocolItemsConfigJspreadsheetHelper.updateStylesAndMap(protocolItemsConfigJspreadsheetHelper.sheet);
        };

        protocolItemsConfigJspreadsheetHelper.setData = function(data) {
            protocolItemsConfigJspreadsheetHelper.Data = data;
            protocolItemsConfigJspreadsheetHelper.extractExtraData(data);
            if (!protocolItemsConfigJspreadsheetHelper.sheet) {
                protocolItemsConfigJspreadsheetHelper.createTable(data);
                return;
            }
            protocolItemsConfigJspreadsheetHelper.sheet.setData(protocolItemsConfigJspreadsheetHelper.to2DArray(data));
            protocolItemsConfigJspreadsheetHelper._loadedRow = null;
            protocolItemsConfigJspreadsheetHelper.updateStylesAndMap(protocolItemsConfigJspreadsheetHelper.sheet);
        };

        protocolItemsConfigJspreadsheetHelper.clearContainer = function() {
            protocolItemsConfigJspreadsheetHelper.Data = [];
            protocolItemsConfigJspreadsheetHelper.extraData = [];
            protocolItemsConfigJspreadsheetHelper.titleDataMap.clear();
            protocolItemsConfigJspreadsheetHelper.addressDataMap.clear();
        };

        protocolItemsConfigJspreadsheetHelper.saveData = function() {};

        protocolItemsConfigJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolItemsConfigJspreadsheetHelper);
            if (protocolItemsConfigJspreadsheetHelper._resizeTimer) clearTimeout(protocolItemsConfigJspreadsheetHelper._resizeTimer);
            if (protocolItemsConfigJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolItemsConfigJspreadsheetHelper.sheet);
                protocolItemsConfigJspreadsheetHelper.sheet = null;
            }
            protocolItemsConfigJspreadsheetHelper.Data = [];
            protocolItemsConfigJspreadsheetHelper.extraData = [];
            protocolItemsConfigJspreadsheetHelper.titleDataMap.clear();
            protocolItemsConfigJspreadsheetHelper.addressDataMap.clear();
            protocolItemsConfigJspreadsheetHelper._pendingRow = null;
            protocolItemsConfigJspreadsheetHelper._loadedRow = null;
        };

        return protocolItemsConfigJspreadsheetHelper;
    }
};

var ProtocolItemsMeaningConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolItemsMeaningConfigJspreadsheetHelper = {};
        protocolItemsMeaningConfigJspreadsheetHelper.divid = divid;
        protocolItemsMeaningConfigJspreadsheetHelper.sheet = null;
        protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode = 2;
        protocolItemsMeaningConfigJspreadsheetHelper.Data = [];
        protocolItemsMeaningConfigJspreadsheetHelper.COL = null;
        protocolItemsMeaningConfigJspreadsheetHelper._resizeTimer = null;

        protocolItemsMeaningConfigJspreadsheetHelper.initColumns = function() {
            if (protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode === 0) {
                protocolItemsMeaningConfigJspreadsheetHelper.COL = { title: 0, meaning: 1, value: 2 };
                return [
                    { type: 'text', title: _loginUserLanguageResource.bit, width: 50, readOnly: true, align: 'center' },
                    { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' },
                    { type: 'hidden', title: '', width: 1, readOnly: true }
                ];
            }
            protocolItemsMeaningConfigJspreadsheetHelper.COL = { value: 0, meaning: 1 };
            return [
                { type: 'text', title: _loginUserLanguageResource.value, width: 80, align: 'center' },
                { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' }
            ];
        };

        protocolItemsMeaningConfigJspreadsheetHelper.toRows = function(data) {
            protocolItemsMeaningConfigJspreadsheetHelper.Data = data || [];
            return protocolItemsMeaningConfigJspreadsheetHelper.Data.map(function(row) {
                if (protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode === 0) {
                    return [
                        row.title != null ? row.title : '',
                        row.meaning != null ? row.meaning : '',
                        row.value != null ? row.value : ''
                    ];
                }
                return [row.value != null ? row.value : '', row.meaning != null ? row.meaning : ''];
            });
        };

        protocolItemsMeaningConfigJspreadsheetHelper.getData = function() {
            if (!protocolItemsMeaningConfigJspreadsheetHelper.sheet) return [];
            return protocolItemsMeaningConfigJspreadsheetHelper.sheet.getData().map(function(row) {
                if (protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode === 0) {
                    return { title: row[0], meaning: row[1], value: row[2] };
                }
                return { value: row[0], meaning: row[1] };
            });
        };

        protocolItemsMeaningConfigJspreadsheetHelper.applyStyles = function(cols) {
            var sheet = protocolItemsMeaningConfigJspreadsheetHelper.sheet;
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
                        var readOnly = !isEdit || (protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode === 0 && c === 0);
                        td.style.setProperty('background-color', readOnly ? 'rgb(245,245,245)' : '#ffffff', 'important');
                    }
                }
            }, 50);
        };

        protocolItemsMeaningConfigJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(protocolItemsMeaningConfigJspreadsheetHelper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        protocolItemsMeaningConfigJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolItemsMeaningConfigJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolItemsMeaningConfigJspreadsheetHelper.divid);
            if (!element) return;
            var cols = protocolItemsMeaningConfigJspreadsheetHelper.initColumns();
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var rows = protocolItemsMeaningConfigJspreadsheetHelper.toRows(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onbeforechange: function(instance, cell, col, row, value, oldValue) {
                    if (protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode !== 0 && col === 0) {
                        if (value !== '' && !(typeof isNumber === 'function' && isNumber(value))) return false;
                    }
                },
                onload: function() {
                    protocolItemsMeaningConfigJspreadsheetHelper.sheet = worksheets[0];
                    if (protocolItemsMeaningConfigJspreadsheetHelper.sheet && typeof protocolItemsMeaningConfigJspreadsheetHelper.sheet.hideIndex === 'function') {
                        protocolItemsMeaningConfigJspreadsheetHelper.sheet.hideIndex();
                    }
                    protocolItemsMeaningConfigJspreadsheetHelper.applyStyles(cols);
                    protocolItemsMeaningConfigJspreadsheetHelper.resizeColumnsToFit(worksheets[0], element.clientWidth);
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
                        if (protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode === 0 && col === 0) return { readOnly: true };
                        return {};
                    }
                }]
            });
            protocolItemsMeaningConfigJspreadsheetHelper.sheet = worksheets[0];
        };

        protocolItemsMeaningConfigJspreadsheetHelper.setData = function(data) {
            protocolItemsMeaningConfigJspreadsheetHelper.createTable(data);
        };

        protocolItemsMeaningConfigJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolItemsMeaningConfigJspreadsheetHelper);
            if (protocolItemsMeaningConfigJspreadsheetHelper._resizeTimer) clearTimeout(protocolItemsMeaningConfigJspreadsheetHelper._resizeTimer);
            if (protocolItemsMeaningConfigJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolItemsMeaningConfigJspreadsheetHelper.sheet);
                protocolItemsMeaningConfigJspreadsheetHelper.sheet = null;
            }
        };

        return protocolItemsMeaningConfigJspreadsheetHelper;
    }
};

var ProtocolSwitchingValueBitStatusConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolSwitchingValueBitStatusConfigJspreadsheetHelper = {};
        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.divid = divid;
        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = null;
        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.Data = [];
        protocolSwitchingValueBitStatusConfigJspreadsheetHelper._resizeTimer = null;

        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.toRows = function(data) {
            protocolSwitchingValueBitStatusConfigJspreadsheetHelper.Data = data || [];
            return protocolSwitchingValueBitStatusConfigJspreadsheetHelper.Data.map(function(row) {
                return [row.title || '', row.status || '', row.bitIndex || '', row.value || ''];
            });
        };

        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.getData = function() {
            if (!protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) return [];
            return protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.getData().map(function(row) {
                return { title: row[0], status: row[1], bitIndex: row[2], value: row[3] };
            });
        };

        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.applyStyles = function() {
            var sheet = protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet;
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

        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(protocolSwitchingValueBitStatusConfigJspreadsheetHelper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolSwitchingValueBitStatusConfigJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolSwitchingValueBitStatusConfigJspreadsheetHelper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = worksheets[0];
                    if (protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet && typeof protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.hideIndex === 'function') {
                        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.hideIndex();
                    }
                    protocolSwitchingValueBitStatusConfigJspreadsheetHelper.applyStyles();
                    protocolSwitchingValueBitStatusConfigJspreadsheetHelper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                worksheets: [{
                    data: protocolSwitchingValueBitStatusConfigJspreadsheetHelper.toRows(data),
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
            protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = worksheets[0];
        };

        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.setData = function(data) {
            if (protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) {
                protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.setData(protocolSwitchingValueBitStatusConfigJspreadsheetHelper.toRows(data));
                protocolSwitchingValueBitStatusConfigJspreadsheetHelper.applyStyles();
            } else {
                protocolSwitchingValueBitStatusConfigJspreadsheetHelper.createTable(data);
            }
        };

        protocolSwitchingValueBitStatusConfigJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolSwitchingValueBitStatusConfigJspreadsheetHelper);
            if (protocolSwitchingValueBitStatusConfigJspreadsheetHelper._resizeTimer) clearTimeout(protocolSwitchingValueBitStatusConfigJspreadsheetHelper._resizeTimer);
            if (protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet);
                protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = null;
            }
        };

        return protocolSwitchingValueBitStatusConfigJspreadsheetHelper;
    }
};

var ProtocolExtendedFieldConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolExtendedFieldConfigJspreadsheetHelper = {};
        protocolExtendedFieldConfigJspreadsheetHelper.divid = divid;
        protocolExtendedFieldConfigJspreadsheetHelper.sheet = null;
        protocolExtendedFieldConfigJspreadsheetHelper.Data = [];
        protocolExtendedFieldConfigJspreadsheetHelper.operationList = [];
        protocolExtendedFieldConfigJspreadsheetHelper.additionalConditionsList = [];
        protocolExtendedFieldConfigJspreadsheetHelper._resizeTimer = null;

        protocolExtendedFieldConfigJspreadsheetHelper.COL = {
            id: 0, title: 1, title1: 2, operation: 3, title2: 4,
            prec: 5, ratio: 6, unit: 7, additionalConditions: 8
        };

        protocolExtendedFieldConfigJspreadsheetHelper.toRows = function(data) {
            protocolExtendedFieldConfigJspreadsheetHelper.Data = data || [];
            return protocolExtendedFieldConfigJspreadsheetHelper.Data.map(function(row) {
                return [
                    row.id || '', row.title || '', row.title1 || '', row.operation || '', row.title2 || '',
                    row.prec || '', row.ratio || '', row.unit || '', row.additionalConditions || ''
                ];
            });
        };

        protocolExtendedFieldConfigJspreadsheetHelper.getData = function() {
            if (!protocolExtendedFieldConfigJspreadsheetHelper.sheet) return [];
            var c = protocolExtendedFieldConfigJspreadsheetHelper.COL;
            return protocolExtendedFieldConfigJspreadsheetHelper.sheet.getData().map(function(row) {
                return {
                    id: row[c.id], title: row[c.title], title1: row[c.title1], operation: row[c.operation],
                    title2: row[c.title2], prec: row[c.prec], ratio: row[c.ratio], unit: row[c.unit],
                    additionalConditions: row[c.additionalConditions]
                };
            });
        };

        protocolExtendedFieldConfigJspreadsheetHelper.applyStyles = function() {
            var sheet = protocolExtendedFieldConfigJspreadsheetHelper.sheet;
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

        protocolExtendedFieldConfigJspreadsheetHelper.renderPlaceholder = function(td, value) {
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

        protocolExtendedFieldConfigJspreadsheetHelper.openFieldWindow = function(x, y, fieldType) {
            var tree = mini.get('protocolTree');
            var selectedNode = tree ? tree.getSelectedNode() : null;
            if (!selectedNode || selectedNode.classes != 1) return;
            var value = protocolExtendedFieldConfigJspreadsheetHelper.sheet.getValueFromCoords(x, y);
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
                        if (protocolExtendedFieldConfigJspreadsheetHelper.sheet) {
                            protocolExtendedFieldConfigJspreadsheetHelper.sheet.setValueFromCoords(c, r, selectedValue, true);
                        }
                    };
                }
            });
        };

        protocolExtendedFieldConfigJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(protocolExtendedFieldConfigJspreadsheetHelper, instance, { minWidth: 80 });
        };

        protocolExtendedFieldConfigJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolExtendedFieldConfigJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolExtendedFieldConfigJspreadsheetHelper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            // 读取业务 JS 传入的 columns，提取下拉数据源（operation / additionalConditions）
            var bizColumns = protocolExtendedFieldConfigJspreadsheetHelper.columns || [];
            for (var bi = 0; bi < bizColumns.length; bi++) {
                var bc = bizColumns[bi];
                if (!bc || bc.type !== 'dropdown' || !bc.source) continue;
                if (bc.data === 'operation') protocolExtendedFieldConfigJspreadsheetHelper.operationList = bc.source;
                if (bc.data === 'additionalConditions') protocolExtendedFieldConfigJspreadsheetHelper.additionalConditionsList = bc.source;
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    protocolExtendedFieldConfigJspreadsheetHelper.sheet = worksheets[0];
                    if (protocolExtendedFieldConfigJspreadsheetHelper.sheet && typeof protocolExtendedFieldConfigJspreadsheetHelper.sheet.hideIndex === 'function') {
                        protocolExtendedFieldConfigJspreadsheetHelper.sheet.hideIndex();
                    }
                    protocolExtendedFieldConfigJspreadsheetHelper.applyStyles();
                    protocolExtendedFieldConfigJspreadsheetHelper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                oneditionstart: function(worksheet, cell, x, y) {
                    x = parseInt(x);
                    if (x === 2 || x === 4) {
                        protocolExtendedFieldConfigJspreadsheetHelper.openFieldWindow(x, y, 0);
                        return false;
                    }
                },
                worksheets: [{
                    data: protocolExtendedFieldConfigJspreadsheetHelper.toRows(data),
                    columns: [
                        { type: 'hidden', title: '', width: 1, readOnly: true },
                        { type: 'text', title: R.name, width: 200, align: 'center' },
                        { type: 'text', title: R.dataColumn + '1', width: 200, render: protocolExtendedFieldConfigJspreadsheetHelper.renderPlaceholder },
                        { type: 'dropdown', title: R.fourOperation, width: 80, source: protocolExtendedFieldConfigJspreadsheetHelper.operationList, align: 'center' },
                        { type: 'text', title: R.dataColumn + '2', width: 200, render: protocolExtendedFieldConfigJspreadsheetHelper.renderPlaceholder },
                        { type: 'text', title: R.prec, width: 80, align: 'center' },
                        { type: 'text', title: R.ratio, width: 80, align: 'center' },
                        { type: 'text', title: R.unit, width: 80, align: 'center' },
                        { type: 'dropdown', title: R.additionalConditions, width: 150, source: protocolExtendedFieldConfigJspreadsheetHelper.additionalConditionsList, align: 'center' }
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
            protocolExtendedFieldConfigJspreadsheetHelper.sheet = worksheets[0];
            // 装载公共交互：复制/粘贴固定本表（本表无联动右表，reloadFn 传 null）
            jspAttachProtocolSheet(protocolExtendedFieldConfigJspreadsheetHelper, element, worksheets[0], null);
        };

        protocolExtendedFieldConfigJspreadsheetHelper.setData = function(data) {
            if (protocolExtendedFieldConfigJspreadsheetHelper.sheet) {
                protocolExtendedFieldConfigJspreadsheetHelper.sheet.setData(protocolExtendedFieldConfigJspreadsheetHelper.toRows(data));
                protocolExtendedFieldConfigJspreadsheetHelper.applyStyles();
            } else {
                protocolExtendedFieldConfigJspreadsheetHelper.createTable(data);
            }
        };

        protocolExtendedFieldConfigJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolExtendedFieldConfigJspreadsheetHelper);
            if (protocolExtendedFieldConfigJspreadsheetHelper._resizeTimer) clearTimeout(protocolExtendedFieldConfigJspreadsheetHelper._resizeTimer);
            if (protocolExtendedFieldConfigJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolExtendedFieldConfigJspreadsheetHelper.sheet);
                protocolExtendedFieldConfigJspreadsheetHelper.sheet = null;
            }
        };

        return protocolExtendedFieldConfigJspreadsheetHelper;
    }
};

var ProtocolExtendedFieldHighLowByteConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolExtendedFieldHighLowByteConfigJspreadsheetHelper = {};
        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.divid = divid;
        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet = null;
        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.Data = [];
        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.extraData = [];
        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper._resizeTimer = null;

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.COL = {
            id: 0, title: 1, title1: 2, highLowByte: 3,
            resolutionMode: 4, prec: 5, ratio: 6, unit: 7
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getPropByColumnIndex = function(col) {
            for (var k in protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.COL) {
                if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.COL[k] == col) return k;
            }
            return null;
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.extractExtraData = function(data) {
            protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.extraData = (data || []).map(function(row) {
                return { id: row.id, title1: row.title1 };
            });
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getRowExtra = function(rowIndex) {
            return protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.extraData[rowIndex] || { id: '', title1: '' };
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getRowData = function(rowIndex) {
            if (!protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet) return {};
            var row = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.getData()[rowIndex];
            if (!row) return {};
            var extra = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getRowExtra(rowIndex);
            return {
                id: extra.id, title1: extra.title1,
                title: row[1], highLowByte: row[3], resolutionMode: row[4],
                prec: row[5], ratio: row[6], unit: row[7]
            };
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.toRows = function(data) {
            protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.Data = data || [];
            protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.extractExtraData(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.Data);
            return protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.Data.map(function(row) {
                return [
                    row.id || '', row.title || '', row.title1 || '', row.highLowByte || '',
                    row.resolutionMode || '', row.prec || '', row.ratio || '', row.unit || ''
                ];
            });
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getData = function() {
            if (!protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet) return [];
            var self = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper;
            return self.sheet.getData().map(function(row, index) {
                var extra = self.getRowExtra(index);
                return {
                    id: extra.id, title1: extra.title1,
                    title: row[1], highLowByte: row[3], resolutionMode: row[4],
                    prec: row[5], ratio: row[6], unit: row[7]
                };
            });
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.applyStyles = function() {
            var sheet = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet;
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

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.renderPlaceholder = function(td, value) {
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

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.openFieldWindow = function(x, y) {
            var tree = mini.get('protocolTree');
            var selectedNode = tree ? tree.getSelectedNode() : null;
            if (!selectedNode || selectedNode.classes != 1) return;
            var value = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.getValueFromCoords(x, y);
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
                        if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet) {
                            protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.setValueFromCoords(c, r, selectedValue, true);
                        }
                    };
                }
            });
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.reloadMeaning = function(row) {
            var data = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getRowData(row);
            CreateProtocolExtendedFieldMeaningConfigInfoTable(getCurrentProtocolCode(), data.title, data.resolutionMode, true);
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper, instance, { minWidth: 80 });
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet = worksheets[0];
                    if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet && typeof protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.hideIndex === 'function') {
                        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.hideIndex();
                    }
                    protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.applyStyles();
                    protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                oneditionstart: function(worksheet, cell, x, y) {
                    x = parseInt(x);
                    if (x === 2) {
                        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.openFieldWindow(x, y);
                        return false;
                    }
                },
                onchange: function(instance, cell, col, row, value, oldValue) {
                    var prop = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getPropByColumnIndex(col);
                    var selectedRow = parseInt($('#ProtocolExtendedFieldHighLowByteSelectRow_Id').val() || 0);
                    if (prop === 'resolutionMode' && String(selectedRow) === String(row)) {
                        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.reloadMeaning(row);
                    }
                    if (prop === 'highLowByte' && (value === '\u00A0' || value === '')) {
                        instance.setValueFromCoords(col, row, '', true);
                    }
                },
                onselection: function(instance, x1, y1, x2, y2, origin) {
                    if (y1 < 0 && y2 < 0) {
                        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper._pendingRow = null;
                        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper._loadedRow = null;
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
                    protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.scheduleRightPane(startRow);
                },
                worksheets: [{
                    data: protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.toRows(data),
                    columns: [
                        { type: 'hidden', title: '', width: 1, readOnly: true },
                        { type: 'text', title: R.name, width: 200, align: 'center' },
                        { type: 'text', title: R.dataColumn, width: 200, render: protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.renderPlaceholder },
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
            protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet = worksheets[0];
            // 装载公共交互：复制/粘贴固定本表 + 联动延迟收口（reloadFn 指向含义表重建）
            jspAttachProtocolSheet(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper, element, worksheets[0], function(row) {
                protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.reloadMeaning(row);
            });
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.setData = function(data) {
            if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet) {
                protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.setData(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.toRows(data));
                protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.applyStyles();
            } else {
                protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.createTable(data);
            }
        };

        protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper);
            if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper._resizeTimer) clearTimeout(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper._resizeTimer);
            if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet);
                protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet = null;
            }
        };

        return protocolExtendedFieldHighLowByteConfigJspreadsheetHelper;
    }
};

var ProtocolExtendedFieldMeaningConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolExtendedFieldMeaningConfigJspreadsheetHelper = {};
        protocolExtendedFieldMeaningConfigJspreadsheetHelper.divid = divid;
        protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet = null;
        protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode = 2;
        protocolExtendedFieldMeaningConfigJspreadsheetHelper.Data = [];
        protocolExtendedFieldMeaningConfigJspreadsheetHelper.COL = null;
        protocolExtendedFieldMeaningConfigJspreadsheetHelper._resizeTimer = null;

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.initColumns = function() {
            if (protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode === 0) {
                protocolExtendedFieldMeaningConfigJspreadsheetHelper.COL = { title: 0, meaning: 1, value: 2 };
                return [
                    { type: 'text', title: _loginUserLanguageResource.bit, width: 50, readOnly: true, align: 'center' },
                    { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' },
                    { type: 'hidden', title: '', width: 1, readOnly: true }
                ];
            }
            protocolExtendedFieldMeaningConfigJspreadsheetHelper.COL = { value: 0, meaning: 1 };
            return [
                { type: 'text', title: _loginUserLanguageResource.value, width: 80, align: 'center' },
                { type: 'text', title: _loginUserLanguageResource.meaning, width: 100, align: 'center' }
            ];
        };

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.toRows = function(data) {
            protocolExtendedFieldMeaningConfigJspreadsheetHelper.Data = data || [];
            return protocolExtendedFieldMeaningConfigJspreadsheetHelper.Data.map(function(row) {
                if (protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode === 0) {
                    return [
                        row.title != null ? row.title : '',
                        row.meaning != null ? row.meaning : '',
                        row.value != null ? row.value : ''
                    ];
                }
                return [row.value != null ? row.value : '', row.meaning != null ? row.meaning : ''];
            });
        };

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.getData = function() {
            if (!protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet) return [];
            return protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet.getData().map(function(row) {
                if (protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode === 0) {
                    return { title: row[0], meaning: row[1], value: row[2] };
                }
                return { value: row[0], meaning: row[1] };
            });
        };

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.applyStyles = function(cols) {
            var sheet = protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet;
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
                        var readOnly = !isEdit || (protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode === 0 && c === 0);
                        td.style.setProperty('background-color', readOnly ? 'rgb(245,245,245)' : '#ffffff', 'important');
                    }
                }
            }, 50);
        };

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(protocolExtendedFieldMeaningConfigJspreadsheetHelper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolExtendedFieldMeaningConfigJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolExtendedFieldMeaningConfigJspreadsheetHelper.divid);
            if (!element) return;
            var cols = protocolExtendedFieldMeaningConfigJspreadsheetHelper.initColumns();
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var rows = protocolExtendedFieldMeaningConfigJspreadsheetHelper.toRows(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onbeforechange: function(instance, cell, col, row, value, oldValue) {
                    if (protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode !== 0 && col === 0) {
                        if (value !== '' && !(typeof isNumber === 'function' && isNumber(value))) return false;
                    }
                },
                onload: function() {
                    protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet = worksheets[0];
                    if (protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet && typeof protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet.hideIndex === 'function') {
                        protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet.hideIndex();
                    }
                    protocolExtendedFieldMeaningConfigJspreadsheetHelper.applyStyles(cols);
                    protocolExtendedFieldMeaningConfigJspreadsheetHelper.resizeColumnsToFit(worksheets[0], element.clientWidth);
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
                        if (protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode === 0 && col === 0) return { readOnly: true };
                        return {};
                    }
                }]
            });
            protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet = worksheets[0];
        };

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.setData = function(data) {
            protocolExtendedFieldMeaningConfigJspreadsheetHelper.createTable(data);
        };

        protocolExtendedFieldMeaningConfigJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolExtendedFieldMeaningConfigJspreadsheetHelper);
            if (protocolExtendedFieldMeaningConfigJspreadsheetHelper._resizeTimer) clearTimeout(protocolExtendedFieldMeaningConfigJspreadsheetHelper._resizeTimer);
            if (protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet);
                protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet = null;
            }
        };

        return protocolExtendedFieldMeaningConfigJspreadsheetHelper;
    }
};

var ProtocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper = {
    createNew: function(divid) {
        var protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper = {};
        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.divid = divid;
        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = null;
        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.Data = [];
        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper._resizeTimer = null;

        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.toRows = function(data) {
            protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.Data = data || [];
            return protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.Data.map(function(row) {
                return [row.title || '', row.status || '', row.bitIndex || '', row.value || ''];
            });
        };

        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.getData = function() {
            if (!protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) return [];
            return protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.getData().map(function(row) {
                return { title: row[0], status: row[1], bitIndex: row[2], value: row[3] };
            });
        };

        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.applyStyles = function() {
            var sheet = protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet;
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

        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.resizeColumnsToFit = function(instance, containerWidth) {
            jspFitColumns(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper, instance, { fixed: { 0: true }, minWidth: 100 });
        };

        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.createTable = function(data) {
            $('#' + protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.divid).empty();
            var element = document.getElementById(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.divid);
            if (!element) return;
            var isEdit = (typeof editFlag !== 'undefined' && editFlag);
            var R = _loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                onload: function() {
                    protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = worksheets[0];
                    if (protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet && typeof protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.hideIndex === 'function') {
                        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.hideIndex();
                    }
                    protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.applyStyles();
                    protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                worksheets: [{
                    data: protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.toRows(data),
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
            protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = worksheets[0];
        };

        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.setData = function(data) {
            if (protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) {
                protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet.setData(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.toRows(data));
                protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.applyStyles();
            } else {
                protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.createTable(data);
            }
        };

        protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.destroy = function() {
            jspUnbindResize(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper);
            if (protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper._resizeTimer) clearTimeout(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper._resizeTimer);
            if (protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) {
                jspreadsheet.destroy(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet);
                protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet = null;
            }
        };

        return protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper;
    }
};

// ================================================================
// 以下 Helper 仍为 Handsontable，供 acqUnitConfig / displayUnitConfig 使用，保持原样。
// ================================================================
  var ProtocolConfigAcqUnitPropertiesHandsontableHelper = {
     createNew: function (divid) {
         var helper = {};
         helper.hot = null;
         helper.classes = null;
         helper.type = null;
         helper.divid = divid;
         helper.validresult = true;
         helper.colHeaders = [];
         helper.columns = [];
         helper.AllData = [];

         helper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
             Handsontable.renderers.TextRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
             td.style.whiteSpace = 'nowrap';
             td.style.overflow = 'hidden';
             td.style.textOverflow = 'ellipsis';
         };

         helper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
             Handsontable.renderers.TextRenderer.apply(this, arguments);
             td.style.whiteSpace = 'nowrap';
             td.style.overflow = 'hidden';
             td.style.textOverflow = 'ellipsis';
         };

         helper.createTable = function (data) {
             $('#' + helper.divid).empty();
             var hotElement = document.querySelector('#' + helper.divid);
             helper.hot = new Handsontable(hotElement, {
                 licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
                 theme: 'ht-theme-classic',
                 data: data,
                 colWidths: [1, 5, 5],
                 columns: helper.columns,
                 stretchH: 'all',
                 autoWrapRow: true,
                 rowHeaders: false,
                 colHeaders: helper.colHeaders,
                 columnSorting: true,
                 sortIndicator: true,
                 manualColumnResize: true,
                 manualRowResize: true,
                 filters: true,
                 renderAllRows: true,
                 search: true,
                 contextMenu: {
                     items: {
                         "copy": { name: _loginUserLanguageResource.contextMenu_copy },
                         "cut": { name: _loginUserLanguageResource.contextMenu_cut }
                     }
                 },
                 cells: function (row, col, prop) {
                     var cellProperties = {};
                     var visualRowIndex = this.instance.toVisualRow(row);
                     var visualColIndex = this.instance.toVisualColumn(col);

                     var protocolConfigModuleEditFlag = (typeof editFlag !== 'undefined' && editFlag) ? 1 : 0;
                     if (protocolConfigModuleEditFlag == 1) {
                         if (visualColIndex == 0 || visualColIndex == 1) {
                             cellProperties.editor = false;
                             cellProperties.renderer = helper.addBoldBg;
                         }
                         if (helper.classes === 0 || helper.classes === 1) {
                             cellProperties.editor = false;
                             cellProperties.renderer = helper.addBoldBg;
                         } else if (helper.classes === 2) {
                             if (visualColIndex === 2 && visualRowIndex === 0) {
                                 this.validator = function (val, callback) {
                                     return handsontableDataCheck_NotNull(val, callback, row, col, helper);
                                 };
                             } else if (visualColIndex === 2 && visualRowIndex === 1) {
                                 this.validator = function (val, callback) {
                                     return handsontableDataCheck_Num_Nullable(val, callback, row, col, helper);
                                 };
                             }
                             if (visualColIndex === 2) {
                                 cellProperties.renderer = helper.addCellStyle;
                             }
                         } else if (helper.classes === 3) {
                             if (visualColIndex === 2 && visualRowIndex === 0) {
                                 this.validator = function (val, callback) {
                                     return handsontableDataCheck_NotNull(val, callback, row, col, helper);
                                 };
                             } else if (visualColIndex === 2 && visualRowIndex === 1) {
                                 this.type = 'dropdown';
                                 this.source = [_loginUserLanguageResource.acqGroup, _loginUserLanguageResource.controlGroup];
                                 this.strict = true;
                                 this.allowInvalid = false;
                             } else if (visualColIndex === 2 && (visualRowIndex === 2 || visualRowIndex === 3) && helper.type == 0) {
                                 this.validator = function (val, callback) {
                                     return handsontableDataCheck_Num_Nullable(val, callback, row, col, helper);
                                 };
                                 cellProperties.renderer = helper.addCellStyle;
                             }
                         }
                     } else {
                         cellProperties.editor = false;
                         cellProperties.renderer = helper.addBoldBg;
                     }
                     return cellProperties;
                 },
                 afterOnCellMouseOver: function (event, coords, TD) {
                 }
             });
         };

         helper.saveData = function () {};
         helper.clearContainer = function () {
             helper.AllData = [];
         };
         return helper;
     }
  };

  //================================================================
  //采集单元配置表格 Helper
  //================================================================
  var ProtocolAcqUnitConfigItemsHandsontableHelper = {
     createNew: function (divid) {
         var helper = {};
         helper.hot = null;
         helper.divid = divid;
         helper.validresult = true;
         helper.colHeaders = [];
         helper.columns = [];
         helper.AllData = [];
         helper.hiddenColumns = [];
         helper.colWidths = [];

         helper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
             Handsontable.renderers.TextRenderer.apply(this, arguments);
             td.style.whiteSpace = 'nowrap';
             td.style.overflow = 'hidden';
             td.style.textOverflow = 'ellipsis';
         };

         helper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
             Handsontable.renderers.TextRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
         };

         helper.addReadOnlyBg = function (instance, td, row, col, prop, value, cellProperties) {
             if (cellProperties.type == 'checkbox') {
                 helper.addCheckboxReadOnlyBg(instance, td, row, col, prop, value, cellProperties);
             } else if (cellProperties.type == 'dropdown') {
                 helper.addDropdownReadOnlyBg(instance, td, row, col, prop, value, cellProperties);
             } else {
                 helper.addTextReadOnlyBg(instance, td, row, col, prop, value, cellProperties);
             }
         };

         helper.addCheckboxReadOnlyBg = function (instance, td, row, col, prop, value, cellProperties) {
             Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
         };

         helper.addDropdownReadOnlyBg = function (instance, td, row, col, prop, value, cellProperties) {
             Handsontable.renderers.DropdownRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
             td.style.whiteSpace = 'nowrap';
             td.style.overflow = 'hidden';
             td.style.textOverflow = 'ellipsis';
         };

         helper.addTextReadOnlyBg = function (instance, td, row, col, prop, value, cellProperties) {
             Handsontable.renderers.TextRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
             td.style.whiteSpace = 'nowrap';
             td.style.overflow = 'hidden';
             td.style.textOverflow = 'ellipsis';
         };

         helper.createTable = function (data) {
             $('#' + helper.divid).empty();
             var hotElement = document.querySelector('#' + helper.divid);
             helper.hot = new Handsontable(hotElement, {
                 licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
                 theme: 'ht-theme-classic',
                 data: data,
                 hiddenColumns: {
                     columns: helper.hiddenColumns,
                     indicators: false,
                     copyPasteEnabled: false
                 },
                 colWidths: helper.colWidths,
                 columns: helper.columns,
                 stretchH: 'all',
                 width: '100%',          // 水平方向 100%
                 height: '100%',         // ★ 关键：垂直方向 100%，由父容器决定
                 autoWrapRow: true,
                 rowHeaders: false,
                 colHeaders: helper.colHeaders,
                 columnSorting: true,
                 sortIndicator: true,
                 manualColumnResize: true,
                 manualRowResize: true,
                 filters: true,
                 renderAllRows: true,
                 search: true,
                 contextMenu: {
                     items: {
                         "copy": { name: _loginUserLanguageResource.contextMenu_copy || '复制' },
                         "cut": { name: _loginUserLanguageResource.contextMenu_cut || '剪切' }
                     }
                 },
                 cells: function (row, col, prop) {
                     var cellProperties = {};
                     var visualRowIndex = this.instance.toVisualRow(row);
                     var visualColIndex = this.instance.toVisualColumn(col);

                     var protocolConfigModuleEditFlag = (typeof editFlag !== 'undefined' && editFlag) ? 1 : 0;
                     if (protocolConfigModuleEditFlag == 1) {
                         var selectedItem = _currentAcqUnitNode; // 当前选中的节点
                         if (selectedItem && selectedItem.classes !== 3) {
                             cellProperties.editor = false;
                             cellProperties.renderer = helper.addReadOnlyBg;
                         } else {
                             if (visualColIndex >= 1 && visualColIndex <= 6) {
                                 cellProperties.editor = false;
                                 cellProperties.renderer = helper.addReadOnlyBg;
                             } else if (visualColIndex != 10 && visualColIndex != 12) {
                                 if (helper.columns[visualColIndex].type != 'dropdown' && helper.columns[visualColIndex].type != 'checkbox') {
                                     cellProperties.renderer = helper.addCellStyle;
                                 }
                             }
                         }
                     } else {
                         cellProperties.editor = false;
                         cellProperties.renderer = helper.addReadOnlyBg;
                     }
                     return cellProperties;
                 },
                 beforeChange: function (changes, source) {
                     if (!changes) return true;
                     var protocolConfigModuleEditFlag = (typeof editFlag !== 'undefined' && editFlag) ? 1 : 0;
                     if (protocolConfigModuleEditFlag === 0) {
                         return false;
                     }
                     return true;
                 },
                 afterOnCellMouseOver: function (event, coords, TD) {
                 }
             });
         };

         helper.saveData = function () {};
         helper.clearContainer = function () {
             helper.AllData = [];
         };
         return helper;
     }
  };
  
  var ProtocolDisplayUnitPropertiesHandsontableHelper = {
		    createNew: function(divid) {
		        var helper = {};
		        helper.hot = null;
		        helper.classes = null;
		        helper.divid = divid;
		        helper.validresult = true;
		        helper.colHeaders = [];
		        helper.columns = [];
		        helper.AllData = [];
		        helper.unitList = [];
		        helper.unitIdNameList = [];

		        helper.addBoldBg = function(instance, td, row, col, prop, value, cellProperties) {
		            Handsontable.renderers.TextRenderer.apply(this, arguments);
		            td.style.backgroundColor = 'rgb(245, 245, 245)';
		            td.style.whiteSpace = 'nowrap';
		            td.style.overflow = 'hidden';
		            td.style.textOverflow = 'ellipsis';
		        };

		        helper.addCellStyle = function(instance, td, row, col, prop, value, cellProperties) {
		            Handsontable.renderers.TextRenderer.apply(this, arguments);
		            td.style.whiteSpace = 'nowrap';
		            td.style.overflow = 'hidden';
		            td.style.textOverflow = 'ellipsis';
		        };

		        helper.createTable = function(data) {
		            $('#' + helper.divid).empty();
		            var hotElement = document.querySelector('#' + helper.divid);
		            helper.hot = new Handsontable(hotElement, {
		                licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
		                theme: 'ht-theme-classic',
		                data: data,
		                colWidths: [1, 4, 5],
		                columns: helper.columns,
		                stretchH: 'all',
		                width: '100%',          // 水平方向 100%
		                height: '100%',         // ★ 关键：垂直方向 100%，由父容器决定
		                autoWrapRow: true,
		                rowHeaders: false,
		                colHeaders: helper.colHeaders,
		                columnSorting: true,
		                sortIndicator: true,
		                manualColumnResize: true,
		                manualRowResize: true,
		                filters: true,
		                renderAllRows: true,
		                search: true,
		                contextMenu: {
		                    items: {
		                        "copy": {
		                            name: _loginUserLanguageResource.contextMenu_copy
		                        },
		                        "cut": {
		                            name: _loginUserLanguageResource.contextMenu_cut
		                        }
		                    }
		                },
		                cells: function(row, col, prop) {
		                    var cellProperties = {};
		                    var visualRowIndex = this.instance.toVisualRow(row);
		                    var visualColIndex = this.instance.toVisualColumn(col);

		                    // 权限控制
		                    if (!editFlag) {
		                        cellProperties.editor = false;
		                        cellProperties.renderer = helper.addBoldBg;
		                        return cellProperties;
		                    }

		                    // 根据 classes 控制编辑和渲染
		                    if (helper.classes === 0 || helper.classes === 1) {
		                        cellProperties.editor = false;
		                        cellProperties.renderer = helper.addBoldBg;
		                    } else if (helper.classes === 2) {
		                        if (visualColIndex === 0 || visualColIndex === 1) {
		                            cellProperties.editor = false;
		                            cellProperties.renderer = helper.addBoldBg;
		                        } else {
		                            // 第3列（value列）
		                            if (visualColIndex === 2 && visualRowIndex === 0) {
		                                // 单元名：非空校验
		                                this.validator = function(val, callback) {
		                                    return handsontableDataCheck_NotNull(val, callback, row, col, helper);
		                                };
		                                cellProperties.renderer = helper.addCellStyle;
		                            } else if (visualColIndex === 2 && visualRowIndex === 1) {
		                                // 关联采集单元：下拉框
		                                this.type = 'dropdown';
		                                this.strict = true;
		                                this.allowInvalid = false;
		                                this.source = helper.unitList;
		                            } else if (visualColIndex === 2 && visualRowIndex === 2) {
		                                // 计算类型：下拉框
		                                this.type = 'dropdown';
		                                this.strict = true;
		                                this.allowInvalid = false;
		                                this.source = [_loginUserLanguageResource.nothing, _loginUserLanguageResource.SRPCalculate, _loginUserLanguageResource.PCPCalculate];
		                            } else if (visualColIndex === 2 && visualRowIndex === 3) {
		                                // 序号：可空数字校验
		                                this.validator = function(val, callback) {
		                                    return handsontableDataCheck_Num_Nullable(val, callback, row, col, helper);
		                                };
		                                cellProperties.renderer = helper.addCellStyle;
		                            } else {
		                                cellProperties.renderer = helper.addCellStyle;
		                            }
		                        }
		                    }
		                    return cellProperties;
		                },
		                afterOnCellMouseOver: function(event, coords, TD) {
		                	
		                }
		            });
		        };

		        helper.saveData = function() {};
		        helper.clearContainer = function() {
		            helper.AllData = [];
		        };
		        return helper;
		    }
		};

//================================================================
//采集项配置 Handsontable Helper
//================================================================
var ProtocolDisplayUnitAcqItemsConfigHandsontableHelper = {
   createNew: function(divid) {
       var helper = {};
       helper.hot = null;
       helper.divid = divid;
       helper.validresult = true;
       helper.colHeaders = [];    // 用于 nestedHeaders
       helper.columns = [];
       helper.AllData = [];
       helper.hiddenColumns = [];
       helper.colWidths = [];

       // ---- 自定义渲染器 ----
       // 曲线背景（可编辑）
       helper.addCurveBg = function(instance, td, row, col, prop, value, cellProperties) {
           Handsontable.renderers.TextRenderer.apply(this, arguments);
           if (value != null && value !== '') {
               var arr = (value + '').split(';');
               if (arr.length === 4) {
                   td.style.backgroundColor = '#' + arr[3];
               }
           }
           td.style.whiteSpace = 'nowrap';
           td.style.overflow = 'hidden';
           td.style.textOverflow = 'ellipsis';
       };

       // 曲线背景（只读）
       helper.addReadOnlyCurveBg = function(instance, td, row, col, prop, value, cellProperties) {
           Handsontable.renderers.TextRenderer.apply(this, arguments);
           var bg = 'rgb(245, 245, 245)';
           if (value != null && value !== '') {
               var arr = (value + '').split(';');
               if (arr.length === 4) {
                   bg = '#' + arr[3];
               }
           }
           td.style.backgroundColor = bg;
           td.style.whiteSpace = 'nowrap';
           td.style.overflow = 'hidden';
           td.style.textOverflow = 'ellipsis';
       };

       // 颜色单元格（可编辑）
       helper.addCellBgColor = function(instance, td, row, col, prop, value, cellProperties) {
           Handsontable.renderers.TextRenderer.apply(this, arguments);
           if (value != null && value !== '') {
               td.style.backgroundColor = '#' + value;
           }
           td.style.whiteSpace = 'nowrap';
           td.style.overflow = 'hidden';
           td.style.textOverflow = 'ellipsis';
       };

       // 颜色单元格（只读）
       helper.addReadOnlyCellBgColor = function(instance, td, row, col, prop, value, cellProperties) {
           Handsontable.renderers.TextRenderer.apply(this, arguments);
           if (value != null && value !== '') {
               td.style.backgroundColor = '#' + value;
           } else {
               td.style.backgroundColor = 'rgb(245, 245, 245)';
           }
           td.style.whiteSpace = 'nowrap';
           td.style.overflow = 'hidden';
           td.style.textOverflow = 'ellipsis';
       };

       // 普通文本样式
       helper.addCellStyle = function(instance, td, row, col, prop, value, cellProperties) {
           Handsontable.renderers.TextRenderer.apply(this, arguments);
           td.style.whiteSpace = 'nowrap';
           td.style.overflow = 'hidden';
           td.style.textOverflow = 'ellipsis';
       };

       // ---- 只读背景（统一入口） ----
       helper.addReadOnlyBg = function(instance, td, row, col, prop, value, cellProperties) {
           if (cellProperties.type === 'checkbox') {
               Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
               td.style.backgroundColor = 'rgb(245, 245, 245)';
           } else if (cellProperties.type === 'dropdown') {
               Handsontable.renderers.DropdownRenderer.apply(this, arguments);
               td.style.backgroundColor = 'rgb(245, 245, 245)';
               td.style.whiteSpace = 'nowrap';
               td.style.overflow = 'hidden';
               td.style.textOverflow = 'ellipsis';
           } else {
               Handsontable.renderers.TextRenderer.apply(this, arguments);
               td.style.backgroundColor = 'rgb(245, 245, 245)';
               td.style.whiteSpace = 'nowrap';
               td.style.overflow = 'hidden';
               td.style.textOverflow = 'ellipsis';
           }
       };

       // ---- 创建表格 ----
       helper.createTable = function(data) {
           $('#' + helper.divid).empty();
           var hotElement = document.querySelector('#' + helper.divid);

           // 获取父容器实际宽高（让表格撑满）
           var container = document.getElementById(helper.divid);

           helper.hot = new Handsontable(hotElement, {
               licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
               theme: 'ht-theme-classic',
               data: data,
               hiddenColumns: {
                   columns: helper.hiddenColumns,
                   indicators: false,
                   copyPasteEnabled: false
               },
               colWidths: helper.colWidths,
               columns: helper.columns,
               fixedColumnsStart: 3,
               stretchH: 'all',
               width: '100%', 
               height: '100%',
               autoWrapRow: true,
               rowHeaders: false,
               nestedHeaders: helper.colHeaders,
               columnSorting: true,
               sortIndicator: true,
               manualColumnResize: true,
               manualRowResize: true,
               filters: true,
               renderAllRows: true,
               search: true,
               contextMenu: {
                   items: {
                       "copy": { name: _loginUserLanguageResource.contextMenu_copy },
                       "cut": { name: _loginUserLanguageResource.contextMenu_cut }
                   }
               },
               cells: function(row, col, prop) {
                   var cellProperties = {};
                   var visualRowIndex = this.instance.toVisualRow(row);
                   var visualColIndex = this.instance.toVisualColumn(col);

                   // 权限控制
                   if (!editFlag) {
                       cellProperties.editor = false;
                       // 对特定列使用只读渲染器
                       if (visualColIndex === 12 || visualColIndex === 19) {
                           cellProperties.renderer = helper.addReadOnlyCurveBg;
                       } else if (visualColIndex === 10 || visualColIndex === 11 || visualColIndex === 17 || visualColIndex === 18) {
                           cellProperties.renderer = helper.addReadOnlyCellBgColor;
                       } else {
                           cellProperties.renderer = helper.addReadOnlyBg;
                       }
                       return cellProperties;
                   }

                   // 有编辑权限时
                   // 根据当前选中的节点类型（classes）判断是否可编辑（仅在 classes===2 时可编辑）
                   // 由于当前函数无法直接获取选中节点，我们通过全局变量 _currentDisplayUnitNode 判断
                   var isUnit = (_currentDisplayUnitNode && _currentDisplayUnitNode.classes === 2);
                   if (!isUnit) {
                       cellProperties.editor = false;
                       // 同样应用只读渲染器
                       if (visualColIndex === 12 || visualColIndex === 19) {
                           cellProperties.renderer = helper.addReadOnlyCurveBg;
                       } else if (visualColIndex === 10 || visualColIndex === 11 || visualColIndex === 17 || visualColIndex === 18) {
                           cellProperties.renderer = helper.addReadOnlyCellBgColor;
                       } else {
                           cellProperties.renderer = helper.addReadOnlyBg;
                       }
                       return cellProperties;
                   }

                   // 单元节点（classes===2）下的编辑规则
                   if (prop === 'id' || prop === 'showTitle' || prop === 'dataSource' || prop === 'unit') {
                       cellProperties.editor = false;
                       cellProperties.renderer = helper.addReadOnlyBg;
                   } else if (prop === 'realtimeCurveConfShowValue' || prop === 'historyCurveConfShowValue') {
                       // 曲线显示值
                       cellProperties.renderer = helper.addCurveBg;
                   } else if (prop === 'realtimeColor' || prop === 'realtimeBgColor' || prop === 'historyColor' || prop === 'historyBgColor') {
                       cellProperties.renderer = helper.addCellBgColor;
                   } else if (prop === 'switchingValueShowType') {
                       var resolutionMode = this.instance.getDataAtRowProp(row, 'resolutionMode');
                       if (resolutionMode !== _loginUserLanguageResource.switchingValue) {
                           cellProperties.editor = false;
                           cellProperties.renderer = helper.addReadOnlyBg;
                       } else {
                           cellProperties.renderer = helper.addCellStyle;
                       }
                   } else {
                       if (helper.columns[visualColIndex] && helper.columns[visualColIndex].type !== 'dropdown' &&
                           helper.columns[visualColIndex].type !== 'checkbox') {
                           cellProperties.renderer = helper.addCellStyle;
                       }
                   }
                   return cellProperties;
               },
               beforeChange: function(changes, source) {
                   if (!changes) return true;
                   if (!editFlag) return false;
                   // 可在此添加额外校验
                   return true;
               },
               afterBeginEditing: function (row, column) {
            	    if (!editFlag) return;

            	    var helper = protocolDisplayUnitAcqItemsConfigHandsontableHelper;
            	    if (!helper || !helper.hot) return;

            	    var rowData = helper.hot.getDataAtRow(row);
            	    var realtimeData = rowData[8];  // 索引8: realtimeData
            	    var historyData = rowData[15];  // 索引15: historyData

            	    // 曲线配置列 (12:实时曲线显示值, 19:历史曲线显示值)
            	    if ((realtimeData && column === 12) || (historyData && column === 19)) {
            	        if (_currentDisplayUnitNode && _currentDisplayUnitNode.classes === 2) {
            	            openCurveConfigWindow(row, column, 0); // 0:采集项表
            	        }
            	        return;
            	    }

            	    // 颜色列 (10:实时前景色, 11:实时背景色, 17:历史前景色, 18:历史背景色)
            	    if ((realtimeData && (column === 10 || column === 11)) ||
            	        (historyData && (column === 17 || column === 18))) {
            	        if (_currentDisplayUnitNode && _currentDisplayUnitNode.classes === 2) {
            	            openColorPickerWindow(row, column, 0);
            	        }
            	        return;
            	    }
            	},
            	afterChange: function (changes, source) {
            	    if (!changes) return;
            	    var helper = protocolDisplayUnitAcqItemsConfigHandsontableHelper;
            	    if (!helper || !helper.hot) return;

            	    changes.forEach(([row, prop, oldValue, newValue]) => {
            	        if (source === 'CopyPaste.paste' && (prop === 'realtimeCurveConfShowValue' || prop === 'historyCurveConfShowValue')) {
            	            var configCol = (prop === 'realtimeCurveConfShowValue') ? 21 : 22;
            	            if (newValue && newValue.split(';').length === 4) {
            	                var arr = newValue.split(';');
            	                var groupName = arr[0].replace(_loginUserLanguageResource.curveGroup + ':', '');
            	                var sort = parseInt(arr[1]) || 0;
            	                var yAxisOpposite = arr[2] === _loginUserLanguageResource.right;
            	                var color = arr[3];
            	                var config = {
            	                    groupId: -1,
            	                    groupName: groupName,
            	                    sort: sort,
            	                    lineWidth: 3,
            	                    dashStyle: 'Solid',
            	                    yAxisOpposite: yAxisOpposite,
            	                    color: color
            	                };
            	                helper.hot.setDataAtCell(row, configCol, config);
            	            } else {
            	                helper.hot.setDataAtCell(row, configCol, '');
            	            }
            	        }
            	    });
            	},
               afterOnCellMouseOver: function(event, coords, TD) {
                   if (coords.col >= 0 && coords.row >= 0 &&
                       helper.columns[coords.col] && helper.columns[coords.col].type !== 'checkbox' &&
                       helper.hot && helper.hot.getDataAtCell) {
                       var rawValue = helper.hot.getDataAtCell(coords.row, coords.col);
                       if (rawValue && rawValue.length > 0) {
                           TD.title = rawValue;
                       }
                   }
               }
           });
       };

       helper.saveData = function() {};
       helper.clearContainer = function() {
           helper.AllData = [];
       };
       return helper;
   }
};

//================================================================
//控制项配置 Handsontable Helper
//================================================================
var ProtocolDisplayUnitCtrlItemsConfigHandsontableHelper = {
 createNew: function(divid) {
     var helper = {};
     helper.hot = null;
     helper.divid = divid;
     helper.validresult = true;
     helper.colHeaders = [];
     helper.columns = [];
     helper.AllData = [];
     helper.hiddenColumns = [];
     helper.colWidths = [];

     helper.addCellStyle = function(instance, td, row, col, prop, value, cellProperties) {
         Handsontable.renderers.TextRenderer.apply(this, arguments);
         td.style.whiteSpace = 'nowrap';
         td.style.overflow = 'hidden';
         td.style.textOverflow = 'ellipsis';
     };

     helper.addReadOnlyBg = function(instance, td, row, col, prop, value, cellProperties) {
         if (cellProperties.type === 'checkbox') {
             Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
         } else if (cellProperties.type === 'dropdown') {
             Handsontable.renderers.DropdownRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
             td.style.whiteSpace = 'nowrap';
             td.style.overflow = 'hidden';
             td.style.textOverflow = 'ellipsis';
         } else {
             Handsontable.renderers.TextRenderer.apply(this, arguments);
             td.style.backgroundColor = 'rgb(245, 245, 245)';
             td.style.whiteSpace = 'nowrap';
             td.style.overflow = 'hidden';
             td.style.textOverflow = 'ellipsis';
         }
     };

     helper.createTable = function(data) {
         $('#' + helper.divid).empty();
         var hotElement = document.querySelector('#' + helper.divid);
         var container = document.getElementById(helper.divid);

         helper.hot = new Handsontable(hotElement, {
             licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
             theme: 'ht-theme-classic',
             data: data,
             hiddenColumns: {
                 columns: helper.hiddenColumns,
                 indicators: false,
                 copyPasteEnabled: false
             },
             colWidths: helper.colWidths,
             columns: helper.columns,
             stretchH: 'all',
             width: '100%',
             height: '100%',
             autoWrapRow: true,
             rowHeaders: false,
             colHeaders: helper.colHeaders,
             columnSorting: true,
             sortIndicator: true,
             manualColumnResize: true,
             manualRowResize: true,
             filters: true,
             renderAllRows: true,
             search: true,
             contextMenu: {
                 items: {
                     "copy": { name: _loginUserLanguageResource.contextMenu_copy },
                     "cut": { name: _loginUserLanguageResource.contextMenu_cut }
                 }
             },
             cells: function(row, col, prop) {
                 var cellProperties = {};
                 var visualRowIndex = this.instance.toVisualRow(row);
                 var visualColIndex = this.instance.toVisualColumn(col);

                 if (!editFlag) {
                     cellProperties.editor = false;
                     cellProperties.renderer = helper.addReadOnlyBg;
                     return cellProperties;
                 }

                 var isUnit = (_currentDisplayUnitNode && _currentDisplayUnitNode.classes === 2);
                 if (!isUnit) {
                     cellProperties.editor = false;
                     cellProperties.renderer = helper.addReadOnlyBg;
                     return cellProperties;
                 }

                 // 单元节点下的编辑规则
                 if (visualColIndex >= 1 && visualColIndex <= 3) {
                     cellProperties.editor = false;
                     cellProperties.renderer = helper.addReadOnlyBg;
                 } else if (visualColIndex === 6) {
                     // switchingValueShowType 列，仅当 resolutionMode 为开关量时可编辑
                     var resolutionMode = this.instance.getDataAtRowProp(row, 'resolutionMode');
                     if (resolutionMode !== _loginUserLanguageResource.switchingValue) {
                         cellProperties.editor = false;
                         cellProperties.renderer = helper.addReadOnlyBg;
                     } else {
                         cellProperties.renderer = helper.addCellStyle;
                     }
                 } else {
                     // 其他可编辑列
                     if (helper.columns[visualColIndex] && helper.columns[visualColIndex].type !== 'dropdown' &&
                         helper.columns[visualColIndex].type !== 'checkbox') {
                         cellProperties.renderer = helper.addCellStyle;
                     }
                 }
                 return cellProperties;
             },
             beforeChange: function(changes, source) {
                 if (!changes) return true;
                 if (!editFlag) return false;
                 return true;
             },
             afterOnCellMouseOver: function(event, coords, TD) {
                 if (coords.col >= 0 && coords.row >= 0 &&
                     helper.columns[coords.col] && helper.columns[coords.col].type !== 'checkbox' &&
                     helper.hot && helper.hot.getDataAtCell) {
                     var rawValue = helper.hot.getDataAtCell(coords.row, coords.col);
                     if (rawValue && rawValue.length > 0) {
                         TD.title = rawValue;
                     }
                 }
             }
         });
     };

     helper.saveData = function() {};
     helper.clearContainer = function() {
         helper.AllData = [];
     };
     return helper;
 }
};
