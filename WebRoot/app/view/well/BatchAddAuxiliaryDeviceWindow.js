var batchAddAuxiliaryDeviceJspreadsheetHelper=null;
var batchAddAuxiliaryDeviceLoadSeq=0;

function destroyBatchAddAuxiliaryDeviceJspHelper(){
	batchAddAuxiliaryDeviceLoadSeq++;
	if(batchAddAuxiliaryDeviceJspreadsheetHelper!=null){
		batchAddAuxiliaryDeviceJspreadsheetHelper.destroy();
		batchAddAuxiliaryDeviceJspreadsheetHelper=null;
	}
}

Ext.define("AP.view.well.BatchAddAuxiliaryDeviceWindow", {
    extend: 'Ext.window.Window',
    id:'BatchAddAuxiliaryDeviceWindow_Id',
    alias: 'widget.batchAddAuxiliaryDeviceWindow',
    layout: 'fit',
    title:loginUserLanguageResource.batchAdd,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader:true,
    closable: 'sides',
    closeAction: 'destroy',
    maximizable: true,
    minimizable: true,
    width: 1200,
    minWidth: 1200,
    height: 600,
    draggable: true,
    modal: true,
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
        	tbar: [{
                xtype: 'label',
                id: 'batchAddAuxiliaryDeviceWinOgLabel_Id',
                margin: '0 0 0 0',
                html: ''
            },{
                xtype: "hidden",
                fieldLabel: loginUserLanguageResource.deviceType,
                id: 'batchAddAuxiliaryDeviceType_Id',
                value: ''
            },{
                xtype: "hidden",
                fieldLabel: loginUserLanguageResource.deviceType,
                id: 'batchAddAuxiliaryDeviceOrg_Id',
                value: ''
            },'->',{
                xtype: 'button',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function (v, o) {
                    if(batchAddAuxiliaryDeviceJspreadsheetHelper!=null){
                        batchAddAuxiliaryDeviceJspreadsheetHelper.saveData();
                    }else{
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                    }
                }
            }],
            layout: 'border',
            items: [{
            	region: 'center',
            	html: '<div id="BatchAddAuxiliaryDeviceTableDiv_Id" style="width:100%;height:100%;"></div>',
            	listeners: {
            		resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                    	if(batchAddAuxiliaryDeviceJspreadsheetHelper!=null&&batchAddAuxiliaryDeviceJspreadsheetHelper.sheet!=null){
                    		batchAddAuxiliaryDeviceJspreadsheetHelper.fitColumns(adjWidth);
                    	}else{
                    		CreateAndLoadBatchAddAuxiliaryDeviceTable();
                    	}
                    }
            	}
            }],
            listeners: {
                beforeclose: function ( panel, eOpts) {
                	destroyBatchAddAuxiliaryDeviceJspHelper();
                },
                beforeDestroy: function ( panel, eOpts) {
                	destroyBatchAddAuxiliaryDeviceJspHelper();
                },
                minimize: function (win, opts) {
                    win.collapse();
                }
            }
        });
        me.callParent(arguments);
    }
});
function CreateAndLoadBatchAddAuxiliaryDeviceTable(isNew) {
	if(isNew){
		destroyBatchAddAuxiliaryDeviceJspHelper();
	}
    var seq = ++batchAddAuxiliaryDeviceLoadSeq;
    var orgId = Ext.getCmp('batchAddAuxiliaryDeviceOrg_Id').getValue();
    var deviceType = Ext.getCmp('batchAddAuxiliaryDeviceType_Id').getValue();
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getBatchAddAuxiliaryDeviceTableInfo',
        success: function (response) {
            if (seq !== batchAddAuxiliaryDeviceLoadSeq) return;
            if (document.getElementById("BatchAddAuxiliaryDeviceTableDiv_Id") == null) return;
            var result = null;
            try { result = Ext.JSON.decode(response.responseText); } catch (e) { result = null; }
            if (result == null) {
                Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
                return;
            }
            var rows = result.totalRoot || [];
            var columns = result.columns || [];
            if (batchAddAuxiliaryDeviceJspreadsheetHelper == null || batchAddAuxiliaryDeviceJspreadsheetHelper.sheet == null) {
                if (batchAddAuxiliaryDeviceJspreadsheetHelper != null) {
                    batchAddAuxiliaryDeviceJspreadsheetHelper.destroy();
                    batchAddAuxiliaryDeviceJspreadsheetHelper = null;
                }
                batchAddAuxiliaryDeviceJspreadsheetHelper = BatchAddAuxiliaryDeviceJspreadsheetHelper.createNew("BatchAddAuxiliaryDeviceTableDiv_Id");
                batchAddAuxiliaryDeviceJspreadsheetHelper.setColumns(columns);
                batchAddAuxiliaryDeviceJspreadsheetHelper.loadData(rows);
            } else {
            	batchAddAuxiliaryDeviceJspreadsheetHelper.loadData(rows);
            }
        },
        failure: function () {
            if (seq !== batchAddAuxiliaryDeviceLoadSeq) return;
            Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
        },
        params: {
            recordCount: 50
        }
    });
};

var BatchAddAuxiliaryDeviceJspreadsheetHelper = {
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

        // 批量添加窗口不再需要类型列，jspreadsheet 版本直接剔除该列
        helper.isSkippedField = function (dataIndex) {
            return String(dataIndex).toUpperCase() === 'TYPE';
        };
        helper.isReadOnlyField = function (dataIndex) {
            return false;
        };
        helper.isDataInfoField = function (dataIndex) {
            return false;
        };
        helper.getBaseWidth = function (dataIndex, hidden) {
            if (hidden) return 0;
            var key = String(dataIndex).toLowerCase();
            if (key === 'name') return 150;
            if (key === 'model') return 120;
            if (key === 'remark') return 180;
            if (key === 'sort') return 80;
            return 120;
        };

        helper.setColumns = function (rawColumns) {
            var list = rawColumns;
            if (typeof list === 'string') {
                try { list = Ext.JSON.decode(list); } catch (e) { list = []; }
            }
            if (!list) list = [];
            helper.colHeaders = [];
            helper.columns = [];
            helper.fields = [];
            helper.fieldToIndex = {};
            helper.items = [];
            for (var i = 0; i < list.length; i++) {
                var col = list[i] || {};
                var dataIndex = col.dataIndex;
                if (!isNotVal(dataIndex)) continue;
                dataIndex = String(dataIndex);
                if (helper.isSkippedField(dataIndex)) continue;
                var hidden = (i === 0);
                var readOnly = hidden || helper.isReadOnlyField(dataIndex);
                var header = (col.header === null || col.header === undefined) ? '' : String(col.header);
                var cfg = {
                    type: hidden ? 'hidden' : 'text',
                    title: header,
                    width: helper.getBaseWidth(dataIndex, hidden),
                    readOnly: readOnly
                };
                helper.columns.push(cfg);
                helper.colHeaders.push(header);
                helper.fields.push(dataIndex);
                helper.fieldToIndex[dataIndex.toLowerCase()] = helper.fields.length - 1;
                helper.items.push({ dataIndex: dataIndex, hidden: hidden, readOnly: readOnly });
            }
        };

        helper.getRuntimeColumns = function () {
            var out = [];
            for (var i = 0; i < helper.columns.length; i++) {
                var c = helper.columns[i];
                out.push({
                    type: c.type,
                    title: c.title,
                    width: c.width,
                    readOnly: c.readOnly
                });
            }
            return out;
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

        helper.getSheetRoot = function () {};
        helper.focusSheet = function () {};
        attachAuxiliaryJspClipboard(helper);

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        var isDataInfo = helper.isDataInfoField(helper.fields[c]);
                        var color = isDataInfo ? '#ff0000' : '#000000';
                        el.style.setProperty('color', color, 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', color, 'important');
                        }
                        var ro = helper.isCellReadOnly(c, r);
                        if (ro) el.classList.add('readonly');
                        else el.classList.remove('readonly');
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

        helper.bindEvents = function (element) {
            $(element).off('.jspAuxBatchSelect');
            // 点击单元格后保持本表焦点，便于方向键/复制粘贴
            $(element).on('mousedown.jspAuxBatchSelect', 'td[data-y]', function (e) {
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
            var columns = helper.getRuntimeColumns();
            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: createAuxiliaryJspContextMenuHandler(helper, {
                    canRowOps: function () { return true; }
                }),
                columnHeaderHeight: [30],
                onload: function () {
                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                        helper.sheet = worksheets[0];
                    }
                    helper.fitColumns(element.clientWidth);
                    helper.applyStyles();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    if (helper._loading) return value;
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (helper.isCellReadOnly(colIdx, rowIdx)) {
                        return instance.getValueFromCoords(colIdx, rowIdx);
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
                    allowInsertRow: true,
                    allowManualInsertRow: true,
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
            helper.sheet = worksheets[0];
            helper.bindEvents(element);
            helper.bindClipboardKeys(element, helper.sheet);
            bindAuxiliaryJspTooltip(helper, element);
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            var rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.setData(rows);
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
            if (element) $(element).off('.jspAuxBatchSelect').off('.jspAuxTip');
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

        //保存数据
        helper.saveData = function () {
            if (helper.sheet == null) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }
            var now = new Date().getTime();
            if (helper._saving && (now - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = now;

            var isCheckout=1;
            var saveDate={};
            saveDate.updatelist=[];
            var allData=helper.getData();
            var nameIdx=helper.fieldToIndex['name'];
            if(nameIdx===undefined) nameIdx=1;
            for(var i=0;i<allData.length;i++){
                var row=allData[i];
            	if(isNotVal(row[nameIdx])){
            		var record={};
            		for (var j = 0; j < helper.fields.length; j++) {
                        var cellVal=row[j];
                        record[helper.fields[j]]=(cellVal===null||cellVal===undefined)?'':String(cellVal);
                    }
                    record.id=i;
                    saveDate.updatelist.push(record);
            	}
            }
            if(saveDate.updatelist.length==0){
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
                    var win=Ext.getCmp("BatchAddAuxiliaryDeviceWindow_Id");
                    if(win!=null) win.close();
                    CreateAndLoadAuxiliaryDeviceInfoTable();
                	var rdata=null;
                	try { rdata=Ext.JSON.decode(response.responseText); } catch (e) { rdata=null; }
                	if (rdata!=null&&rdata.success&&rdata.overlayCount==0) {
                    	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                        helper.clearContainer();
                    }else if(rdata!=null&&rdata.success&&rdata.overlayCount>0){
                    	var window = Ext.create("AP.view.well.BatchAddAuxiliaryDeviceCollisionDataWindow", {
                            title: '异常数据处理'
                        });
                        window.show();
                        CreateAndLoadBatchAddAuxiliaryDeviceOverlayDataTable(rdata);
                    } else {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                    }
                },
                failure: function () {
                    helper._saving = false;
                    helper._savingAt = 0;
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                    helper.clearContainer();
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
