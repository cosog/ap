/**
 * 批量添加辅件设备冲突/覆盖数据窗口（Jspreadsheet CE v5）
 */
var batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper = null;

function destroyBatchAddAuxiliaryDeviceOverlayJspHelper() {
    if (batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper != null) {
        batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.destroy();
        batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper = null;
    }
}

Ext.define("AP.view.well.BatchAddAuxiliaryDeviceCollisionDataWindow", {
    extend: 'Ext.window.Window',
    id:'BatchAddAuxiliaryDeviceCollisionDataWindow_Id',
    alias: 'widget.batchAddAuxiliaryDeviceCollisionDataWindow',
    layout: 'fit',
    title:loginUserLanguageResource.dataCollision,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader:true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
    closable: 'sides',
    closeAction: 'destroy',
    maximizable: true,
    minimizable: true,
    width: 1400,
    minWidth: 1400,
    height: 600,
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
        	tbar: [{
                xtype: 'label',
                id: 'batchAddAuxiliaryDeviceCollisionInfoLabel_Id',
                margin: '0 0 0 0',
                html: ''
            },'->',{
                xtype: 'button',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function (v, o) {
                    if(batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper!=null&&batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.sheet!=null){
                        batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.saveData();
                    }else{
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                    }
                }
            }],
            layout: 'border',
            items: [{
            	region: 'center',
            	id:'BatchAddAuxiliaryDeviceOverlayDataPanel_Id',
            	title: '已有记录(<font color=red>继续保存，表中数据将覆盖已有记录</font>)',
            	html: '<div id="BatchAddAuxiliaryDeviceOverlayDataTableDiv_Id" style="width:100%;height:100%;"></div>',
            	listeners: {
            		resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                    	if(batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper!=null&&batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.sheet!=null){
                    		batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.fitColumns(adjWidth);
                    	}
                    }
            	}
            }],
            listeners: {
                beforeclose: function ( panel, eOpts) {
                	destroyBatchAddAuxiliaryDeviceOverlayJspHelper();
                },
                beforeDestroy: function ( panel, eOpts) {
                	destroyBatchAddAuxiliaryDeviceOverlayJspHelper();
                },
                minimize: function (win, opts) {
                    win.collapse();
                }
            }
        });
        me.callParent(arguments);
    }
});

// 列定义来自后端 result.columns，末尾缺 dataInfo 时补冲突信息列
function buildBatchAddAuxiliaryDeviceOverlayColumnDefs(result) {
    var defs = [];
    var list = (result && result.columns) ? result.columns : [];
    var hasDataInfo = false;
    for (var i = 0; i < list.length; i++) {
        var col = list[i] || {};
        if (!isNotVal(col.dataIndex)) continue;
        if (String(col.dataIndex).toUpperCase() === 'DATAINFO') hasDataInfo = true;
        defs.push({
            dataIndex: String(col.dataIndex),
            header: (col.header === null || col.header === undefined) ? '' : String(col.header)
        });
    }
    if (!hasDataInfo) {
        defs.push({
            dataIndex: 'dataInfo',
            header: loginUserLanguageResource.collisionInfo || 'dataInfo'
        });
    }
    return defs;
}

function CreateAndLoadBatchAddAuxiliaryDeviceOverlayDataTable(result) {
    result = result || {};
    if (!document.getElementById('BatchAddAuxiliaryDeviceOverlayDataTableDiv_Id')) return;
    var rows = result.overlayList || [];
    if (batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper == null
            || batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.sheet == null) {
        if (batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper != null) {
            batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.destroy();
            batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper = null;
        }
        batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper = BatchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.createNew("BatchAddAuxiliaryDeviceOverlayDataTableDiv_Id");
        batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.setColumns(buildBatchAddAuxiliaryDeviceOverlayColumnDefs(result));
        batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.loadData(rows);
    } else {
        batchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper.loadData(rows);
    }
};

// 右键菜单：复制 / 粘贴 + 删除行（覆盖表不允许新增行）
function createBatchAddAuxiliaryDeviceOverlayContextMenuHandler(helper) {
    return function (worksheet, x, y, e, items, section) {
        if (section !== 'cell' || !worksheet) return items;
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
            title: loginUserLanguageResource.contextMenu_copy || (copyItem ? copyItem.title : '复制'),
            shortcut: copyItem ? copyItem.shortcut : 'Ctrl+C',
            onclick: function () { helper.copyFromCell(worksheet, x, y); }
        });
        var pasteItem = findNative('paste');
        custom.push({
            title: loginUserLanguageResource.contextMenu_paste || (pasteItem ? pasteItem.title : '粘贴'),
            shortcut: pasteItem ? pasteItem.shortcut : 'Ctrl+V',
            onclick: function () { helper.pasteToCell(worksheet, x, y); }
        });
        var rowIndex = parseInt(y, 10);
        if (!isNaN(rowIndex) && rowIndex >= 0) {
            custom.push({
                title: loginUserLanguageResource.contextMenu_removeRow || '删除行',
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

var BatchAddAuxiliaryDeviceOverlayDataJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true; //数据校验
        helper.colHeaders = [];
        helper.columns = [];
        helper.fields = [];
        helper.fieldToIndex = {};
        helper.items = [];
        helper.colMeta = [];
        helper.rows = [];
        helper.dataLength = 0;
        helper._loading = false;
        helper._styleTimer = null;
        helper._resizeTimer = null;
        helper._saving = false;
        helper._savingAt = 0;

        helper.AllData = {};
        helper.updatelist = [];
        helper.delidslist = [];
        helper.insertlist = [];

        helper.normalize = function (v) {
            if (v === '\u00A0') return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.getBaseWidth = function (dataIndex, hidden) {
            if (hidden) return 0;
            var key = String(dataIndex).toLowerCase();
            if (key === 'name') return 150;
            if (key === 'model') return 120;
            if (key === 'remark') return 180;
            if (key === 'sort') return 80;
            if (key === 'datainfo') return 260;
            return 120;
        };

        // 列定义来自 buildBatchAddAuxiliaryDeviceOverlayColumnDefs：第一列（id）隐藏，dataInfo 只读红字
        helper.setColumns = function (rawColumns) {
            var list = rawColumns || [];
            helper.colHeaders = [];
            helper.columns = [];
            helper.items = [];
            helper.fields = [];
            helper.fieldToIndex = {};
            for (var i = 0; i < list.length; i++) {
                var col = list[i] || {};
                var dataIndex = col.dataIndex;
                if (!isNotVal(dataIndex)) continue;
                dataIndex = String(dataIndex);
                var key = dataIndex.toLowerCase();
                var hidden = (i === 0);
                var isDataInfo = (key === 'datainfo');
                var header = (col.header === null || col.header === undefined) ? '' : String(col.header);
                helper.items.push({
                    dataIndex: dataIndex,
                    hidden: hidden,
                    readOnly: hidden || isDataInfo,
                    title: header,
                    width: helper.getBaseWidth(dataIndex, hidden)
                });
                helper.fields.push(dataIndex);
                helper.fieldToIndex[key] = helper.fields.length - 1;
                helper.colHeaders.push(header);
            }
        };

        helper.getDropdownSource = function (key) {
            if (key === 'type') return ['泵辅件', '管辅件'];
            return null;
        };

        helper.hasData = function () {
            if (helper.sheet == null) return false;
            var d = helper.sheet.getData();
            return d != null && d.length > 0;
        };
        helper.getData = function () {
            if (helper.sheet == null) return [];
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

        helper.isCellReadOnly = function (col, row) {
            col = parseInt(col, 10);
            if (isNaN(col) || col < 0 || col >= helper.items.length) return true;
            var item = helper.items[col];
            return item.hidden === true || item.readOnly === true;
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
            if (String(field).toLowerCase() === 'sort') {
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
            return rows;
        };

        attachAuxiliaryJspClipboard(helper);

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.colMeta.length; c++) {
                        var meta = helper.colMeta[c];
                        if (!meta || meta.hidden) continue;
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        if (meta.dataInfo) {
                            el.style.setProperty('color', '#ff0000', 'important');
                            var kids = el.getElementsByTagName('*');
                            for (var t = 0; t < kids.length; t++) {
                                kids[t].style.setProperty('color', '#ff0000', 'important');
                            }
                            el.style.backgroundColor = '';
                            continue;
                        }
                        el.style.setProperty('color', '#000000', 'important');
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', '#000000', 'important');
                        }
                        var ro = helper.isCellReadOnly(c, r);
                        if (ro) el.classList.add('readonly');
                        else el.classList.remove('readonly');
                        if (meta.dropdown) el.classList.add('jss_dropdown');
                        else el.classList.remove('jss_dropdown');
                        var bg = ro ? 'rgb(245, 245, 245)' : '';
                        var val = helper.normalize(d[r][c]);
                        if (!ro && !helper.isValidField(helper.fields[c], val, r, c)) {
                            bg = '#f09614';
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 80);
        };

        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitAuxiliaryJspColumns(helper, helper.sheet, containerWidth);
        };

        helper.buildColumns = function () {
            var cols = [];
            helper.colMeta = [];
            for (var i = 0; i < helper.items.length; i++) {
                var item = helper.items[i];
                var key = String(item.dataIndex).toLowerCase();
                var c = {
                    title: item.title,
                    width: item.width,
                    readOnly: item.hidden || item.readOnly
                };
                if (item.hidden) {
                    c.type = 'hidden';
                    c.width = 0;
                    c.readOnly = true;
                } else if (key === 'datainfo') {
                    // 冲突信息：只读红字，等价原实现的 editor:false + addBoldBg
                    c.type = 'text';
                    c.readOnly = true;
                    c.render = function (td, value) {
                        if (!td) return;
                        var text = (value === null || value === undefined) ? '' : String(value);
                        td.textContent = text;
                        td.style.color = '#ff0000';
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';
                    };
                } else if (key === 'type') {
                    c.type = 'dropdown';
                    var src = helper.getDropdownSource(key) || [];
                    src = src.slice(0);
                    var rows = helper.rows || [];
                    for (var ri = 0; ri < rows.length; ri++) {
                        var v = helper.normalize(rows[ri][i]);
                        if (v !== '' && src.indexOf(String(v)) < 0) src.push(String(v));
                    }
                    c.source = src;
                } else {
                    c.type = 'text';
                }
                cols.push(c);
                helper.colMeta.push({
                    key: key,
                    type: c.type,
                    hidden: item.hidden,
                    dropdown: key === 'type',
                    dataInfo: key === 'datainfo',
                    readOnly: item.hidden || item.readOnly
                });
            }
            helper.columns = cols;
            return cols;
        };

        helper.bindEvents = function (element) {
            $(element).off('.jspAuxOverlaySelect');
            $(element).on('mousedown.jspAuxOverlaySelect', 'td[data-y]', function (e) {
                if (!helper.sheet) return;
                if (!helper.sheet.edition || !helper.sheet.edition[0]) {
                    helper.focusSheet();
                }
            });
        };

        helper.createTable = function (rows) {
            $('#' + helper.divid).empty();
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
                    contextMenu: createBatchAddAuxiliaryDeviceOverlayContextMenuHandler(helper),
                    onload: function () {
                        if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets && worksheets.length) {
                            helper.sheet = worksheets[0];
                        }
                        if (!helper.sheet) return;
                        helper.fitColumns(element.clientWidth);
                        helper.applyStyles();
                    },
                    onundo: function () { self.applyStyles(); },
                    onredo: function () { self.applyStyles(); },
                    ondeleterow: function () { self.applyStyles(); },
                    onbeforechange: function (instance, cell, x, y, value) {
                        if (helper._loading) return value;
                        var colIdx = parseInt(x, 10);
                        var rowIdx = parseInt(y, 10);
                        if (helper.isCellReadOnly(colIdx, rowIdx)) {
                            return instance.getValueFromCoords(colIdx, rowIdx);
                        }
                        var meta = helper.colMeta[colIdx];
                        var oldValue = instance.getValueFromCoords(colIdx, rowIdx);
                        if (meta && meta.dropdown) {
                            var v = helper.normalize(value);
                            var colOpts = instance.options.columns[colIdx] || {};
                            var opts = colOpts.source || [];
                            if (v !== '' && v !== helper.normalize(oldValue) && opts.indexOf(String(v)) < 0) {
                                return oldValue;
                            }
                        }
                        return value;
                    },
                    onchange: function (instance, cell, x, y, value, oldValue) {
                        if (helper._loading) return;
                        helper.applyStyles();
                    },
                    worksheets: [{
                        data: rows,
                        columns: columns,
                        defaultRowHeight: 23,
                        freezeColumns: 0,
                        allowInsertRow: false,
                        allowManualInsertRow: false,
                        allowInsertColumn: false,
                        allowDeleteRow: true,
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
            helper.bindEvents(element);
            helper.bindClipboardKeys(element, helper.sheet);
            bindAuxiliaryJspTooltip(helper, element);
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            helper.rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(helper.rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.setData(helper.rows);
                } finally {
                    helper._loading = false;
                }
            }
            helper.applyStyles();
            helper.fitColumns();
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspAuxOverlaySelect');
            var owner = window.__jspAuxClipboardOwner;
            if (owner && owner.helper === helper) {
                owner.element = null;
                owner.sheet = null;
                owner.helper = null;
            }
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        // 保存覆盖数据（isCheckout=0 表示继续保存覆盖已有记录）
        helper.saveData = function () {
            if (helper.sheet == null) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }
            var now = new Date().getTime();
            if (helper._saving && (now - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = now;

            var isCheckout = 0;
            var saveDate = { updatelist: [] };
            var allData = helper.getData();
            var nameIdx = helper.fieldToIndex['name'];
            if (nameIdx === undefined) nameIdx = 1;
            for (var i = 0; i < allData.length; i++) {
                var row = allData[i];
                if (isNotVal(row[nameIdx])) {
                    var record = {};
                    for (var j = 0; j < helper.fields.length; j++) {
                        var cellVal = row[j];
                        record[helper.fields[j]] = (cellVal === null || cellVal === undefined) ? '' : String(cellVal);
                    }
                    record.id = i;
                    saveDate.updatelist.push(record);
                }
            }
            if (saveDate.updatelist.length == 0) {
                helper._saving = false;
                helper._savingAt = 0;
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }
            Ext.Ajax.request({
                method: 'POST',
                url: context + '/wellInformationManagerController/batchAddAuxiliaryDevice',
                success: function (response) {
                    helper._saving = false;
                    helper._savingAt = 0;
                    CreateAndLoadAuxiliaryDeviceInfoTable();
                    var rdata = null;
                    try { rdata = Ext.JSON.decode(response.responseText); } catch (e) { rdata = null; }
                    if (rdata != null && rdata.success && rdata.overlayCount == 0) {
                        var win = Ext.getCmp("BatchAddAuxiliaryDeviceCollisionDataWindow_Id");
                        if (win != null) win.close();
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                        helper.clearContainer();
                    } else if (rdata != null && rdata.success && rdata.overlayCount > 0) {
                        CreateAndLoadBatchAddAuxiliaryDeviceOverlayDataTable(rdata);
                    } else {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                    }
                },
                failure: function () {
                    helper._saving = false;
                    helper._savingAt = 0;
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                },
                callback: function () {
                    helper._saving = false;
                    helper._savingAt = 0;
                },
                params: {
                    data: JSON.stringify(saveDate),
                    isCheckout: isCheckout
                }
            });
        };

        helper.clearContainer = function () {
            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];
        };

        return helper;
    }
};
