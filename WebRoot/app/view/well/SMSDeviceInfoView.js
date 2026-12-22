//短信设备
var smsDeviceInfoJspreadsheetHelper = null;
Ext.define('AP.view.well.SMSDeviceInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.SMSDeviceInfoView',
    id: 'SMSDeviceInfoView_Id',
    layout: 'fit',
    border: false,
    initComponent: function () {
        var SMSCombStore = new Ext.data.JsonStore({
            pageSize: defaultWellComboxSize,
            fields: [{
                name: "boxkey",
                type: "string"
            }, {
                name: "boxval",
                type: "string"
            }],
            proxy: {
                url: context + '/wellInformationManagerController/loadWellComboxList',
                type: "ajax",
                actionMethods: {
                    read: 'POST'
                },
                reader: {
                    type: 'json',
                    rootProperty: 'list',
                    totalProperty: 'totals'
                }
            },
            autoLoad: true,
            listeners: {
                beforeload: function (store, options) {
                    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
                    var wellName = Ext.getCmp('SMSDeviceListComb_Id').getValue();
                    var new_params = {
                        orgId: leftOrg_Id,
                        deviceType: 300,
                        wellName: wellName
                    };
                    Ext.apply(store.proxy.extraParams, new_params);
                }
            }
        });

        var SMSDeviceCombo = Ext.create(
            'Ext.form.field.ComboBox', {
                fieldLabel: loginUserLanguageResource.deviceName,
                id: "SMSDeviceListComb_Id",
                labelWidth: getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage),
                width: getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage)+110,
                labelAlign: 'left',
                queryMode: 'remote',
                typeAhead: true,
                store: SMSCombStore,
                autoSelect: false,
                editable: true,
                triggerAction: 'all',
                displayField: "boxval",
                valueField: "boxkey",
                pageSize: comboxPagingStatus,
                minChars: 0,
                emptyText: '--'+loginUserLanguageResource.all+'--',
                blankText: '--'+loginUserLanguageResource.all+'--',
                listeners: {
                    expand: function (sm, selections) {
                        SMSDeviceCombo.getStore().loadPage(1); // 加载井下拉框的store
                    },
                    select: function (combo, record, index) {
                        try {
                            CreateAndLoadSMSDeviceInfoTable();
                        } catch (ex) {
                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.dataQueryFailure);
                        }
                    }
                }
            });
        Ext.apply(this, {
            tbar: [{
                id: 'SMSDeviceSelectRow_Id',
                xtype: 'textfield',
                value: 0,
                hidden: true
            }, {
                id: 'SMSDeviceSelectEndRow_Id',
                xtype: 'textfield',
                value: 0,
                hidden: true
            },{
                xtype: 'button',
                text: loginUserLanguageResource.refresh,
                iconCls: 'note-refresh',
                hidden:false,
                handler: function (v, o) {
                	CreateAndLoadSMSDeviceInfoTable();
                }
    		},'-', SMSDeviceCombo, '-', {
                xtype: 'button',
                text: loginUserLanguageResource.search,
                iconCls: 'search',
                hidden: false,
                handler: function (v, o) {
                    CreateAndLoadSMSDeviceInfoTable();
                }
    		}, '-', {
                xtype: 'button',
                text: loginUserLanguageResource.exportData,
                iconCls: 'export',
                hidden: false,
                handler: function (v, o) {
                	var timestamp=new Date().getTime();
                	var key='exportWellInformationData_300_'+timestamp;
                	
                	var maskPanelId='SMSDeviceTablePanel_id';
                	
                	var fields = "";
                    var heads = "";
                    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
                    var wellInformationName = Ext.getCmp('SMSDeviceListComb_Id').getValue();
                    var url = context + '/wellInformationManagerController/exportWellInformationData';
                    for (var i = 0; i < smsDeviceInfoJspreadsheetHelper.colHeaders.length; i++) {
                        fields += smsDeviceInfoJspreadsheetHelper.columns[i].data + ",";
                        heads += smsDeviceInfoJspreadsheetHelper.colHeaders[i] + ","
                    }
                    if (isNotVal(fields)) {
                        fields = fields.substring(0, fields.length - 1);
                        heads = heads.substring(0, heads.length - 1);
                    }

                    var param = "&fields=" + fields 
                    + "&heads=" + URLencode(URLencode(heads)) 
                    + "&orgId=" + leftOrg_Id 
                    + "&deviceType=300&wellInformationName=" + URLencode(URLencode(wellInformationName)) 
                    + "&recordCount=10000" 
                    + "&fileName=" + URLencode(URLencode("短信设备")) 
                    + "&title=" + URLencode(URLencode("短信设备"))
                    + '&key='+key;
                    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
                    openExcelWindow(url + '?flag=true' + param);
                }
    		}, '-', {
                id: 'SMSDeviceTotalCount_Id',
                xtype: 'component',
                hidden: false,
                tpl: loginUserLanguageResource.totalCount + ': {count}',
                style: 'margin-right:15px'
    		}, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.addDevice,
                iconCls: 'add',
                handler: function (v, o) {
                    var selectedOrgName = "";
                    var selectedOrgId = "";
                    var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
                    var count = IframeViewStore.getCount();
                    var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
                    if (IframeViewSelection.length > 0) {
                        selectedOrgName = foreachAndSearchOrgAbsolutePath(IframeViewStore.data.items, IframeViewSelection[0].data.orgId);
                        selectedOrgId = IframeViewSelection[0].data.orgId;
                    } else {
                        if (count > 0) {
                            selectedOrgName = IframeViewStore.getAt(0).data.text;
                            selectedOrgId = IframeViewStore.getAt(0).data.orgId;
                        }
                    }
                    var window = Ext.create("AP.view.well.SMSDeviceInfoWindow", {
                        title: loginUserLanguageResource.addDevice
                    });
                    window.show();
                    Ext.getCmp("smsDeviceWinOgLabel_Id").setHtml(loginUserLanguageResource.owningOrg+"【<font color=red>" + selectedOrgName + "</font>】,"+loginUserLanguageResource.pleaseConfirm+"<br/>&nbsp;");
                    Ext.getCmp("smsDeviceOrg_Id").setValue(selectedOrgId);
                    Ext.getCmp("addFormSMSDevice_Id").show();
                    Ext.getCmp("updateFormSMSDevice_Id").hide();
                    return false;
                }
            }, '-', {
                xtype: 'button',
                id: 'deleteSMSDeviceNameBtn_Id',
                text: loginUserLanguageResource.deleteDevice,
                iconCls: 'delete',
                handler: function (v, o) {
                    var startRow = Ext.getCmp("SMSDeviceSelectRow_Id").getValue();
                    var endRow = Ext.getCmp("SMSDeviceSelectEndRow_Id").getValue();
                    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
                    if (startRow != '' && endRow != '') {
                        startRow = parseInt(startRow);
                        endRow = parseInt(endRow);
                        var deleteInfo = loginUserLanguageResource.confirmDelete;
                        if (startRow == endRow) {
                            deleteInfo = loginUserLanguageResource.confirmDelete;
                        }

                        Ext.Msg.confirm(loginUserLanguageResource.tip, deleteInfo, function (btn) {
                            if (btn == "yes") {
                                for (var i = startRow; i <= endRow; i++) {
                                    var rowdata = smsDeviceInfoJspreadsheetHelper.getRowData(i);
                                    if (rowdata[0] != null && parseInt(rowdata[0]) > 0) {
                                        smsDeviceInfoJspreadsheetHelper.delidslist.push(rowdata[0]);
                                    }
                                }
                                var saveData = {};
                                saveData.updatelist = [];
                                saveData.insertlist = [];
                                saveData.delidslist = smsDeviceInfoJspreadsheetHelper.delidslist;
                                Ext.Ajax.request({
                                    method: 'POST',
                                    url: context + '/wellInformationManagerController/saveWellHandsontableData',
                                    success: function (response) {
                                        rdata = Ext.JSON.decode(response.responseText);
                                        if (rdata.success) {
                                            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
                                            //保存以后重置全局容器
                                            smsDeviceInfoJspreadsheetHelper.clearContainer();
                                            CreateAndLoadSMSDeviceInfoTable();
                                        } else {
                                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                                        }
                                    },
                                    failure: function () {
                                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                                        smsDeviceInfoJspreadsheetHelper.clearContainer();
                                    },
                                    params: {
                                        data: JSON.stringify(saveData),
                                        orgId: leftOrg_Id,
                                        deviceType: 300
                                    }
                                });
                            }
                        });
                    } else {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
                    }
                }
            }, '-', {
                xtype: 'button',
                itemId: 'saveSMSDeviceDataBtnId',
                id: 'saveSMSDeviceDataBtn_Id',
                disabled: false,
                hidden: false,
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function (v, o) {
                    smsDeviceInfoJspreadsheetHelper.saveData();
                }
            }],
            items:[{
            	id: 'SMSDeviceTablePanel_id',
                layout: 'fit',
                html: '<div class="SMSDeviceContainer" style="width:100%;height:100%;overflow:auto;box-sizing:border-box;"><div class="con" id="SMSDeviceTableDiv_id"></div></div>',
                listeners: {
                	resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        if (smsDeviceInfoJspreadsheetHelper != null
                        		&& smsDeviceInfoJspreadsheetHelper.sheet != null) {
                    		smsDeviceInfoJspreadsheetHelper.fitColumns();
                        }
                    }
                }
            }],
            listeners: {
                beforeclose: function (panel, eOpts) {
                    if (smsDeviceInfoJspreadsheetHelper != null) {
                        smsDeviceInfoJspreadsheetHelper.destroy();
                        smsDeviceInfoJspreadsheetHelper = null;
                    }
                },
                beforeDestroy: function (panel, eOpts) {
                    if (smsDeviceInfoJspreadsheetHelper != null) {
                        smsDeviceInfoJspreadsheetHelper.destroy();
                        smsDeviceInfoJspreadsheetHelper = null;
                    }
                }
            }
        })
        this.callParent(arguments);
    }
});

function CreateAndLoadSMSDeviceInfoTable(isNew) {
    if (isNew && smsDeviceInfoJspreadsheetHelper != null) {
        smsDeviceInfoJspreadsheetHelper.destroy();
        smsDeviceInfoJspreadsheetHelper = null;
    }
    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
    var deviceName = Ext.getCmp('SMSDeviceListComb_Id').getValue();
    if(Ext.getCmp("SMSDeviceTablePanel_id")!=undefined){
        Ext.getCmp("SMSDeviceTablePanel_id").el.mask(loginUserLanguageResource.loadingData).show();
	}
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/doWellInformationShow',
        success: function (response) {
            if(Ext.getCmp("SMSDeviceTablePanel_id")!=undefined){
                Ext.getCmp("SMSDeviceTablePanel_id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            var colHeaders = [];
            var columns = [];
            for (var i = 0; i < result.columns.length; i++) {
                var dataIndex = result.columns[i].dataIndex;
                colHeaders.push(result.columns[i].header);
                var cfg = { data: dataIndex };
                if (dataIndex.toUpperCase() === "instanceName".toUpperCase()) {
                    cfg.type = 'dropdown';
                    cfg.strict = true;
                    cfg.source = result.SMSInstanceDropdownData || [];
                } else if (dataIndex.toUpperCase() === "sortNum".toUpperCase()) {
                    cfg.numericCheck = true;
                }
                columns.push(cfg);
            }
            if (smsDeviceInfoJspreadsheetHelper == null || smsDeviceInfoJspreadsheetHelper.sheet == null) {
                smsDeviceInfoJspreadsheetHelper = SMSDeviceInfoJspreadsheetHelper.createNew("SMSDeviceTableDiv_id");
            }
            smsDeviceInfoJspreadsheetHelper.colHeaders = colHeaders;
            smsDeviceInfoJspreadsheetHelper.columns = columns;
            if (result.totalRoot.length == 0) {
                smsDeviceInfoJspreadsheetHelper.hiddenRows = [0];
                smsDeviceInfoJspreadsheetHelper.loadData([{}]);
            } else {
                smsDeviceInfoJspreadsheetHelper.hiddenRows = [];
                smsDeviceInfoJspreadsheetHelper.loadData(result.totalRoot);
            }
            if (smsDeviceInfoJspreadsheetHelper.sheet && smsDeviceInfoJspreadsheetHelper.hiddenRows.length > 0) {
                smsDeviceInfoJspreadsheetHelper.hiddenRows.forEach(function (r) {
                    try { smsDeviceInfoJspreadsheetHelper.sheet.hideRow(r); } catch (e) {}
                });
            }
            if (result.totalRoot.length == 0) {
                Ext.getCmp("SMSDeviceSelectRow_Id").setValue('');
                Ext.getCmp("SMSDeviceSelectEndRow_Id").setValue('');
            } else {
                Ext.getCmp("SMSDeviceSelectRow_Id").setValue(0);
                Ext.getCmp("SMSDeviceSelectEndRow_Id").setValue(0);
            }
            Ext.getCmp("SMSDeviceTotalCount_Id").update({
                count: result.totalCount
            });
        },
        failure: function () {
        	if(Ext.getCmp("SMSDeviceTablePanel_id")!=undefined){
                Ext.getCmp("SMSDeviceTablePanel_id").getEl().unmask();
        	}
            Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
        },
        params: {
        	deviceName: deviceName,
            deviceType: 300,
            recordCount: 50,
            orgId: leftOrg_Id,
            page: 1,
            limit: 10000
        }
    });
};

var SMSDeviceInfoJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true;
        helper.colHeaders = [];
        helper.columns = [];
        helper.fields = [];
        helper.fieldToIndex = {};
        helper.dropdownFields = {};
        helper.hiddenRows = [];
        helper.rows = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;
        helper._observer = null;
        helper._applyingLayout = false;
        helper._programmatic = false;
        helper._saving = false;
        helper._savingAt = 0;

        helper.AllData = {};
        helper.updatelist = [];
        helper.delidslist = [];
        helper.insertlist = [];
        helper.editWellNameList = [];

        var EMPTY = '\u00A0';
        helper.normalize = function (v) {
            if (v === EMPTY) return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.toSource = function (list) {
            var arr = [], hasEmpty = false;
            (list || []).forEach(function (v) {
                if (v === null || v === undefined || v === '' || v === EMPTY) { hasEmpty = true; return; }
                v = String(v);
                if (arr.indexOf(v) < 0) arr.push(v);
            });
            if (hasEmpty || arr.length === 0) arr.unshift(EMPTY);
            return arr;
        };

        helper.rebuildFieldMap = function () {
            helper.fields = [];
            helper.fieldToIndex = {};
            helper.dropdownFields = {};
            for (var i = 0; i < helper.columns.length; i++) {
                var f = String(helper.columns[i].data || '');
                helper.fields.push(f);
                helper.fieldToIndex[f.toLowerCase()] = i;
                if ((helper.columns[i].type || '').toLowerCase() === 'dropdown') helper.dropdownFields[f.toLowerCase()] = true;
            }
        };

        helper.to2DArray = function (data) {
            helper.rebuildFieldMap();
            var rows = (data || []).map(function (row) {
                if (Array.isArray(row)) return row;
                return helper.fields.map(function (f, i) {
                    var v = row[f];
                    if (v === null || v === undefined) v = '';
                    if (helper.dropdownFields[f.toLowerCase()] && (v === '' || v === EMPTY)) v = EMPTY;
                    return v;
                });
            });
            if (rows.length === 0) {
                rows = [ helper.fields.map(function (f) {
                    return helper.dropdownFields[f.toLowerCase()] ? EMPTY : '';
                }) ];
            }
            return rows;
        };

        helper.getData = function () {
            if (!helper.sheet) return [];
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
        helper.getRowObject = function (row) {
            var rowData = helper.getRowData(row);
            var o = {};
            for (var i = 0; i < helper.fields.length; i++) {
                o[helper.fields[i]] = helper.normalize(rowData[i]);
            }
            return o;
        };

        // 复用公共数字可空校验（取单元格方式与旧版一致）
        helper.legacyCheck = function (fn, value, row, col) {
            var ok = true;
            var fake = {
                getCellAt: function (r, c) {
                    return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                },
                columns: helper.columns
            };
            fn(value, function (result) { ok = result; }, row, col, fake);
            return ok;
        };
        helper.isValidField = function (field, value, row, col) {
            var f = String(field || '').toLowerCase();
            if (f === 'sortnum') return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, helper.normalize(value), row, col);
            return true;
        };

        helper.buildColumns = function () {
            var cols = [];
            for (var i = 0; i < helper.fields.length; i++) {
                var field = helper.fields[i];
                var cfg = helper.columns[i] || {};
                var c = {
                    title: helper.colHeaders[i] || field,
                    width: 100,
                    data: field,
                    type: 'text',
                    readOnly: false,
                    render: (function () {
                        return function (td, value, x, y) {
                            helper.renderCell(td, value, x, y);
                        };
                    })()
                };
                if (field.toLowerCase() === 'id') {
                    c.type = 'hidden';
                    c.width = 0;
                    c.readOnly = true;
                } else if ((cfg.type || '').toLowerCase() === 'dropdown') {
                    c.type = 'dropdown';
                    c.autocomplete = true;
                    var src = helper.toSource(cfg.source || []);
                    (helper.rows || []).forEach(function (row) {
                        var v = helper.normalize(row[i]);
                        if (v !== '' && src.indexOf(String(v)) < 0) src.push(String(v));
                    });
                    c.source = src;
                }
                cols.push(c);
            }
            return cols;
        };

        helper.renderCell = function (td, value, x, y) {
            if (!td) return;
            x = parseInt(x, 10);
            y = parseInt(y, 10);
            td.style.setProperty('color', '#000000', 'important');
            td.style.whiteSpace = 'nowrap';
            td.style.overflow = 'hidden';
            td.style.textOverflow = 'ellipsis';
            var field = helper.fields[x];
            var v = helper.normalize(value);
            var bg = '';
            if (helper.dropdownFields[String(field || '').toLowerCase()]) {
                td.classList.add('jss_dropdown');
            } else {
                td.classList.remove('jss_dropdown');
            }
            if (!helper.isValidField(field, v, y, x)) {
                bg = '#f09614';
            }
            td.style.backgroundColor = bg;
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.getData();
                var valid = true;
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        var field = helper.fields[c];
                        var v = helper.normalize(d[r][c]);
                        if (!helper.isValidField(field, v, r, c)) valid = false;
                        helper.renderCell(el, v, c, r);
                    }
                }
                helper.validresult = valid;
            }, 60);
        };

        helper.resolveUsableWidth = function () {
            var container = document.getElementById(helper.divid);
            if (!container) return 0;
            var usable = container.clientWidth;
            if (usable <= 0) return 0;
            var rowHeadW = 0;
            try {
                var rh = helper.sheet.table.querySelector('td.jss_row');
                if (rh && rh.offsetWidth) rowHeadW = rh.offsetWidth;
            } catch (e) {}
            var content = container.querySelector('.jss_content');
            var els = [container];
            if (content) els.push(content);
            for (var i = 0; i < els.length; i++) {
                var cs = window.getComputedStyle(els[i]);
                usable -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
            }
            if (content && content.offsetWidth > content.clientWidth) {
                usable -= (content.offsetWidth - content.clientWidth);
            }
            return Math.floor(usable - rowHeadW - 2);
        };

        helper.fitColumns = function () {
            if (!helper.sheet) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var cols = helper.sheet.options.columns || [];
                if (!helper._fitBase) {
                    helper._fitBase = [];
                    for (var i = 0; i < cols.length; i++) {
                        helper._fitBase[i] = (cols[i].type === 'hidden') ? 0 : (parseInt(cols[i].width, 10) || 100);
                    }
                }
                var visible = [], totalBase = 0;
                for (var j = 0; j < cols.length; j++) {
                    if (cols[j].type === 'hidden') continue;
                    visible.push(j);
                    totalBase += helper._fitBase[j] || 100;
                }
                if (visible.length === 0 || totalBase <= 0) return;
                var avail = helper.resolveUsableWidth();
                if (avail <= 0) return;
                var minWidthOf = function (colIndex) {
                    var title = String(helper.colHeaders[colIndex] || '');
                    var px = 0;
                    for (var k = 0; k < title.length; k++) {
                        px += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(title.charAt(k)) ? 14 : 8;
                    }
                    var min = Math.max(70, px + 28);
                    if (cols[colIndex] && cols[colIndex].type === 'dropdown') min = Math.max(min, 100);
                    return min;
                };
                var widths = [], total = 0;
                for (var n = 0; n < visible.length; n++) {
                    var idx = visible[n];
                    var w = Math.floor(avail * ((helper._fitBase[idx] || 100) / totalBase));
                    var minW = minWidthOf(idx);
                    if (w < minW) w = minW;
                    widths.push({ index: idx, width: w });
                    total += w;
                }
                if (total < avail) {
                    widths[widths.length - 1].width += (avail - total);
                } else if (total > avail) {
                    var scale = avail / total, acc = 0;
                    for (var m = 0; m < widths.length; m++) {
                        var cw = (m === widths.length - 1) ? Math.max(1, avail - acc)
                            : Math.max(1, Math.floor(widths[m].width * scale));
                        acc += cw;
                        widths[m].width = cw;
                    }
                }
                helper._applyingLayout = true;
                try {
                    for (var p = 0; p < widths.length; p++) {
                        var cur = parseInt(cols[widths[p].index].width, 10) || 0;
                        if (Math.abs(cur - widths[p].width) >= 1) {
                            helper.sheet.setWidth(widths[p].index, widths[p].width);
                        }
                    }
                } finally {
                    helper._applyingLayout = false;
                }
            }, 30);
        };

        helper.bindEvents = function (element) {
            $(element).off('.jspSmsSelect');
            $(element).on('mousedown.jspSmsSelect', function (e) {
                var td = $(e.target).closest('td')[0];
                if (!td) return;
                var yAttr = td.getAttribute('data-y');
                if (yAttr === null || yAttr === undefined || yAttr === '') {
                    Ext.getCmp("SMSDeviceSelectRow_Id").setValue('');
                    Ext.getCmp("SMSDeviceSelectEndRow_Id").setValue('');
                    return;
                }
                var y = parseInt(yAttr, 10);
                if (isNaN(y) || y < 0) {
                    Ext.getCmp("SMSDeviceSelectRow_Id").setValue('');
                    Ext.getCmp("SMSDeviceSelectEndRow_Id").setValue('');
                    return;
                }
                Ext.getCmp("SMSDeviceSelectRow_Id").setValue(y);
                Ext.getCmp("SMSDeviceSelectEndRow_Id").setValue(y);
            });
            $(element).on('mouseover.jspSmsSelect', 'td[data-y]', function (e) {
                if (e.buttons !== 1) return;
                var x = parseInt($(this).attr('data-x'), 10);
                var y = parseInt($(this).attr('data-y'), 10);
                if (!isNaN(x) && !isNaN(y) && y >= 0) {
                    Ext.getCmp("SMSDeviceSelectEndRow_Id").setValue(y);
                }
            });
        };

        helper.bindResize = function () {
            var container = document.getElementById(helper.divid);
            if (!container || typeof ResizeObserver !== 'function') return;
            if (helper._observer) {
                try { helper._observer.disconnect(); } catch (e) {}
            }
            helper._observer = new ResizeObserver(function () {
                helper.fitColumns();
            });
            helper._observer.observe(container);
        };

        helper.loadData = function (data) {
            helper.createTable(data);
        };

        helper.createTable = function (data) {
            helper.destroy();
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            helper.rebuildFieldMap();
            helper.rows = helper.to2DArray(data);
            var columns = helper.buildColumns();
            helper._fitBase = null;
            helper._applyingLayout = true;
            var self = helper;
            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: function () { return false; },
                onload: function () {
                    if (!self.sheet && worksheets) self.sheet = worksheets[0];
                    self._applyingLayout = false;
                    self.applyStyles();
                    self.fitColumns();
                    self.bindEvents(element);
                    self.bindResize();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10);
                    y = parseInt(y, 10);
                    var oldValue = instance.getValueFromCoords(x, y);
                    if (self._programmatic || self._applyingLayout) return value;
                    var col = (instance.options && instance.options.columns) ? instance.options.columns[x] : null;
                    if (!col || col.readOnly) return oldValue;
                    var field = self.fields[x];
                    if (self.dropdownFields[String(field || '').toLowerCase()]) {
                        var v = self.normalize(value);
                        if (v !== '' && (col.source || []).indexOf(String(v)) < 0) return oldValue;
                    }
                    return value;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    x = parseInt(x, 10);
                    y = parseInt(y, 10);
                    if (self._programmatic || self._applyingLayout) return;
                    var field = self.fields[x];
                    var nv = self.normalize(value);
                    var ov = self.normalize(oldValue);
                    if (nv === ov) return;
                    var rowdata = self.getRowData(y);
                    if (field === 'wellName') {
                        self.editWellNameList.push({ oldWellName: ov, newWellName: nv });
                    }
                    if (field === 'protocolName' && nv === 'Kafka协议') {
                        var commIdx = self.fieldToIndex['communicationtype'];
                        if (commIdx === undefined) commIdx = 6;
                        var commCol = instance.options && instance.options.columns && instance.options.columns[commIdx];
                        if (commCol) commCol.source = ['modbus-tcp', 'modbus-rtu'];
                    }
                    var recordId = rowdata[0];
                    if (nv !== ov && recordId !== null && recordId !== '' && parseInt(recordId, 10) > 0) {
                        self.updateExpressCount(self.getRowObject(y));
                    }
                    self.applyStyles();
                },
                worksheets: [{
                    data: helper.rows,
                    columns: columns,
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: true,
                    columnResize: true,
                    rowResize: true,
                    columnDrag: false,
                    rowDrag: false
                }]
            });
            helper.sheet = worksheets[0];
            helper._applyingLayout = false;
        };

        helper.destroy = function () {
            if (helper._resizeTimer) { clearTimeout(helper._resizeTimer); helper._resizeTimer = null; }
            if (helper._styleTimer) { clearTimeout(helper._styleTimer); helper._styleTimer = null; }
            if (helper._observer) {
                try { helper._observer.disconnect(); } catch (e) {}
                helper._observer = null;
            }
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspSmsSelect');
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        helper.insertExpressCount = function () {
            var idsdata = helper.getColumnData(0);
            for (var i = 0; i < idsdata.length; i++) {
                if (idsdata[i] == null || idsdata[i] === '' || idsdata[i] < 0) {
                    var rowdata = helper.getRowData(i);
                    if (rowdata != null) {
                        helper.insertlist.push(helper.getRowObject(i));
                    }
                }
            }
            if (helper.insertlist.length != 0) {
                helper.AllData.insertlist = helper.insertlist;
            }
        };

        helper.saveData = function () {
            if (helper._saving && (new Date().getTime() - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = new Date().getTime();
            var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
            helper.insertExpressCount();
            if (JSON.stringify(helper.AllData) != "{}" && helper.validresult) {
                Ext.Ajax.request({
                    method: 'POST',
                    url: context + '/wellInformationManagerController/saveWellHandsontableData',
                    success: function (response) {
                        var rdata = Ext.JSON.decode(response.responseText);
                        helper._saving = false;
                        if (rdata.success) {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                            helper.clearContainer();
                            CreateAndLoadSMSDeviceInfoTable();
                        } else {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                        }
                    },
                    failure: function () {
                        helper._saving = false;
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                        helper.clearContainer();
                    },
                    params: {
                        data: JSON.stringify(helper.AllData),
                        orgId: leftOrg_Id,
                        deviceType: 300
                    }
                });
            } else {
                helper._saving = false;
                if (!helper.validresult) {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.invalidDataType);
                } else {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                }
            }
        };

        helper.editWellName = function () {
            if (helper.editWellNameList.length > 0 && helper.validresult) {
                Ext.Ajax.request({
                    method: 'POST',
                    url: context + '/wellInformationManagerController/editWellName',
                    success: function (response) {
                        var rdata = Ext.JSON.decode(response.responseText);
                        if (rdata.success) {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                            helper.clearContainer();
                            CreateAndLoadSMSDeviceInfoTable();
                        } else {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                        }
                    },
                    failure: function () {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                        helper.clearContainer();
                    },
                    params: {
                        data: JSON.stringify(helper.editWellNameList),
                        deviceType: 300
                    }
                });
            } else {
                if (!helper.validresult) {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.invalidDataType);
                } else {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                }
            }
        };

        helper.delExpressCount = function (ids) {
            $.each(ids, function (index, id) {
                if (id != null) {
                    helper.delidslist.push(id);
                }
            });
            helper.AllData.delidslist = helper.delidslist;
        };

        helper.screening = function () {
            if (helper.updatelist.length != 0 && helper.delidslist.length != 0) {
                for (var i = 0; i < helper.delidslist.length; i++) {
                    for (var j = 0; j < helper.updatelist.length; j++) {
                        if (helper.updatelist[j].id == helper.delidslist[i]) {
                            helper.updatelist.splice(j, 1);
                        }
                    }
                }
                helper.AllData.updatelist = helper.updatelist;
            }
        };

        helper.updateExpressCount = function (data) {
            if (JSON.stringify(data) != "{}") {
                var flag = true;
                $.each(helper.updatelist, function (index, node) {
                    if (node.id == data.id) {
                        flag = false;
                        helper.updatelist[index] = data;
                    }
                });
                flag && helper.updatelist.push(data);
                helper.AllData.updatelist = helper.updatelist;
            }
        };

        helper.clearContainer = function () {
            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];
            helper.editWellNameList = [];
        };

        return helper;
    }
};
