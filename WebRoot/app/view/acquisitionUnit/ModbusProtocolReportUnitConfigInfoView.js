var protocolReportUnitPropertiesJspreadsheetHelper = null;

var singleWellDailyReportTemplateJspreadsheetHelper = null;
var singleWellDailyReportContentJspreadsheetHelper = null;

var singleWellRangeReportTemplateJspreadsheetHelper = null;
var singleWellRangeReportTemplateContentJspreadsheetHelper = null;

var productionReportTemplateJspreadsheetHelper = null;
var productionReportTemplateContentJspreadsheetHelper = null;

var hydrologicalWellDailyReportTemplateJspreadsheetHelper = null;
var hydrologicalWellDailyReportContentJspreadsheetHelper = null;

var singleWellRangeClasses2ReportTemplateJspreadsheetHelper = null;
var singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper = null;

var productionReportTemplateClasses2JspreadsheetHelper = null;
var productionReportTemplateClasses2ContentJspreadsheetHelper = null;

Ext.define('AP.view.acquisitionUnit.ModbusProtocolReportUnitConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolReportUnitConfigInfoView',
    layout: "fit",
    id: 'modbusProtocolReportUnitConfigInfoViewId',
    border: false,
    initComponent: function () {
        var me = this;
        var ModbusProtocolReportUnitClasses0ConfigInfoView=Ext.create('AP.view.acquisitionUnit.ModbusProtocolReportUnitClasses0ConfigInfoView');
//        var ModbusProtocolReportUnitClasses1ConfigInfoView=Ext.create('AP.view.acquisitionUnit.ModbusProtocolReportUnitClasses1ConfigInfoView');
        Ext.apply(me, {
            items: [{
                tbar: [{
                    id: 'ModbusProtocolReportUnitConfigSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ReportUnitTreeSelectUnitId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ReportUnitTreeSelectUnitClasses_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    id: 'AddNewReportUnitName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                }, {
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden: false,
                    handler: function (v, o) {
                        var treeGridPanel = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id");
                        if (isNotVal(treeGridPanel)) {
                            treeGridPanel.getStore().load();
                        } else {
                            Ext.create('AP.store.acquisitionUnit.ModbusProtocolReportUnitTreeInfoStore');
                        }
                    }
        		}, '->', {
                    xtype: 'button',
                    text: loginUserLanguageResource.addReportUnit,
                    disabled: loginUserProtocolConfigModuleRight.editFlag != 1,
                    iconCls: 'add',
                    handler: function (v, o) {
                        addReportUnitInfo();
                    }
        		}, "-", {
                    xtype: 'button',
                    text: loginUserLanguageResource.save,
                    disabled: loginUserProtocolConfigModuleRight.editFlag != 1,
                    iconCls: 'save',
                    handler: function (v, o) {
                        SaveReportUnitData();
                    }
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolReportUnitWindow");
                        window.show();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.importData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'import',
        			handler: function (v, o) {
        				var selectedDeviceTypeName="";
        				var selectedDeviceTypeId="";
        				var tabTreeStore = Ext.getCmp("ProtocolConfigTabTreeGridView_Id").getStore();
        				var count=tabTreeStore.getCount();
        				var tabTreeSelection = Ext.getCmp("ProtocolConfigTabTreeGridView_Id").getSelectionModel().getSelection();
        				var rec=null;
        				if (tabTreeSelection.length > 0) {
        					rec=tabTreeSelection[0];
        					selectedDeviceTypeName=foreachAndSearchTabAbsolutePath(tabTreeStore.data.items,tabTreeSelection[0].data.deviceTypeId);
        					selectedDeviceTypeId=tabTreeSelection[0].data.deviceTypeId;
        				} else {
        					if(count>0){
        						rec=orgTreeStore.getAt(0);
        						selectedDeviceTypeName=orgTreeStore.getAt(0).data.text;
        						selectedDeviceTypeId=orgTreeStore.getAt(0).data.deviceTypeId;
        					}
        				}
        				var window = Ext.create("AP.view.acquisitionUnit.ImportReportUnitWindow");
                        window.show();
        				Ext.getCmp("ImportReportUnitWinTabLabel_Id").setHtml("单元将导入到【<font color=red>"+selectedDeviceTypeName+"</font>】标签下,"+loginUserLanguageResource.pleaseConfirm+"<br/>&nbsp;");
//        			    Ext.getCmp("ImportAlarmUnitWinTabLabel_Id").show();
        			    
        			    Ext.getCmp('ImportReportUnitWinDeviceType_Id').setValue(selectedDeviceTypeId);
        				
        			}
                }],
                layout: "border",
                items: [{
                	region: 'west',
                    width: '20%',
                    title: loginUserLanguageResource.reportUnitConfig,
                    layout: 'fit',
                    id: "ModbusProtocolReportUnitConfigPanel_Id",
                    border: false,
                	collapsible: true,
                    split: true
                },{
                	region: 'center',
                	border: false,
                	header: false,
                	xtype: 'tabpanel',
                    id:"ReportUnitConfigRightTabPanel_Id",
                    activeTab: 1,
                    tabBar:{
                		items: [{
                            xtype: 'tbfill'
                        },{
                        	xtype: 'label',
                        	id: 'ReportUnitConfigInformationLabel_Id',
                        	hidden:true,
                        	html: ''
                        },{
                        	xtype: 'label',
                        	hidden:false,
                        	html: '&nbsp;'
                        }]
                	},
                    items:[{
                    	id:"ReportUnitPropertiesConfigRightTabPanel_Id",
                    	title:loginUserLanguageResource.properties,
                    	layout: 'fit',
                        html: '<div class="ModbusProtocolReportUnitPropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolReportUnitPropertiesTableInfoDiv_id"></div></div>',
                        listeners: {
                            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            	if (protocolReportUnitPropertiesJspreadsheetHelper && protocolReportUnitPropertiesJspreadsheetHelper.sheet) {
                                    //传入选定容器的实时宽度，减去 2px 边框余量
                                    protocolReportUnitPropertiesJspreadsheetHelper.resizeColumnsToFit(
                                        protocolReportUnitPropertiesJspreadsheetHelper.sheet, 
                                        width - 2
                                    );
                                }
                            }
                        }
                    },{
                    	id:"ModbusProtocolReportUnitReportTemplateTabPanel_Id",
                    	border: false,
                        title:loginUserLanguageResource.config,
                        iconCls: 'check3',
                        layout: "fit"
//                        items: [ModbusProtocolReportUnitClasses0ConfigInfoView]
                    }],
                    listeners: {
                    	beforetabchange ( tabPanel, newCard, oldCard, eOpts ) {
                    		if(oldCard!=undefined){
                    			oldCard.setIconCls(null);
                    		}
                    		if(newCard!=undefined){
                    			newCard.setIconCls('check3');
                    		}
            			},
            			tabchange: function (tabPanel, newCard, oldCard, obj) {
            				var record= Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
                        	if(newCard.id=="ReportUnitPropertiesConfigRightTabPanel_Id"){
                        		CreateProtocolReportUnitPropertiesInfoTable(record.data);
                        	}else if(newCard.id=="ModbusProtocolReportUnitReportTemplateTabPanel_Id"){
                        		if(record.data.classes == 1){
                        			var tabPanel = Ext.getCmp("ReportUnitConfigRightTabPanel_Id");
                            		var showInfo=tabPanel.getActiveTab().title;
                            		if(isNotVal(record.data.text)){
                            			showInfo="【<font color=red>"+record.data.text+"</font>】"+showInfo+"&nbsp;"
                            		}
                            		Ext.getCmp("ReportUnitConfigInformationLabel_Id").setHtml(showInfo);
                            	    Ext.getCmp("ReportUnitConfigInformationLabel_Id").show();
                        		}
                        		
                        		var selectedUnitCode='';
                            	var selectedUnitId=0;
                            	if(record.data.classes==0){
                            		if(isNotVal(record.data.children) && record.data.children.length>0){
                            			selectedUnitCode=record.data.children[0].code;
                            			selectedUnitId=record.data.children[0].id;
                            		}
                            	}else if(record.data.classes==1){
                            		selectedUnitCode=record.data.code;
                            		selectedUnitId=record.data.id;
                            	}
                            	
                            	var tabPanel = Ext.getCmp("ModbusProtocolReportUnitReportConfigPanel_Id");
                				var activeId = tabPanel.getActiveTab().id;
                				if(activeId=="ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id"){
                					var singleWellReportActiveId=Ext.getCmp("ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id").getActiveTab().id;
                					if(singleWellReportActiveId=='ModbusProtocolReportUnitSingleWellDailyReportTemplatePanel_Id'){
                						var ReportUnitSingleWellDailyReportTemplateListGridPanel=Ext.getCmp("ReportUnitSingleWellDailyReportTemplateListGridPanel_Id");
                                    	if (isNotVal(ReportUnitSingleWellDailyReportTemplateListGridPanel)) {
                                    		ReportUnitSingleWellDailyReportTemplateListGridPanel.getStore().load();
                                    	}else{
                                    		Ext.create('AP.store.acquisitionUnit.ModbusProtocolSingleWellDailyReportTemplateStore')
                                    	}
                                    	
                					}else if(singleWellReportActiveId=='ModbusProtocolReportUnitSingleWellRangeReportTemplatePanel_Id'){
                						var ReportUnitSingleWellRangeReportTemplateListGridPanel=Ext.getCmp("ReportUnitSingleWellRangeReportTemplateListGridPanel_Id");
                                    	if (isNotVal(ReportUnitSingleWellRangeReportTemplateListGridPanel)) {
                                    		ReportUnitSingleWellRangeReportTemplateListGridPanel.getStore().load();
                                    	}else{
                                    		Ext.create('AP.store.acquisitionUnit.ModbusProtocolSingleWellRangeReportTemplateStore')
                                    	}
                					}
                				}else if(activeId=="ModbusProtocolReportUnitProductionReportTemplatePanel_Id"){
                					var ReportUnitProductionReportTemplateListGridPanel=Ext.getCmp("ReportUnitProductionReportTemplateListGridPanel_Id");
                                	if (isNotVal(ReportUnitProductionReportTemplateListGridPanel)) {
                                		ReportUnitProductionReportTemplateListGridPanel.getStore().load();
                                	}else{
                                		Ext.create('AP.store.acquisitionUnit.ModbusProtocolProductionReportTemplateStore')
                                	}
                				}
                        	}
                        }
                    }
                }]
            }]
        });
        this.callParent(arguments);
    }
});

function CreateSingleWellRangeReportTemplateInfoTable(name, calculateType, code) {
    if (singleWellRangeReportTemplateJspreadsheetHelper != null) {
        singleWellRangeReportTemplateJspreadsheetHelper.destroy();
        singleWellRangeReportTemplateJspreadsheetHelper = null;
    }
    if (Ext.getCmp("ReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id")
            .el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportTemplateData',
        success: function (response) {
            if (Ext.getCmp("ReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.getCmp("ReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id")
                .setTitle(name + '/' + loginUserLanguageResource.deviceDailyReportTemplate);
            var result = Ext.JSON.decode(response.responseText);

            singleWellRangeReportTemplateJspreadsheetHelper =
                SingleWellRangeReportTemplateJspreadsheetHelper.createNew(
                    "ReportUnitSingleWellRangeReportTemplateTableInfoDiv_id",
                    "ReportUnitSingleWellRangeReportTemplateTableInfoContainer",
                    result);
            singleWellRangeReportTemplateJspreadsheetHelper.createTable();
        },
        failure: function () {
            if (Ext.getCmp("ReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            reportType: 0,
            calculateType: calculateType,
            code: code
        }
    });
}

var SingleWellRangeReportTemplateJspreadsheetHelper = {
    createNew: function (divid, containerid, templateData) {
        var helper = {};
        helper.divid = divid;
        helper.containerid = containerid;
        helper.sheet = null;
        helper.templateData = templateData;
        helper.data = [];
        helper.colWidths = [];

        if (loginUserLanguage == 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
        else if (loginUserLanguage == 'en') helper.colWidths = templateData.columnWidths_en || [];
        else if (loginUserLanguage == 'ru') helper.colWidths = templateData.columnWidths_ru || [];

        // 数字列索引 -> Excel 列名
        helper.getColumnName = function (colIndex) {
            var name = '';
            var n = colIndex;
            while (n >= 0) {
                name = String.fromCharCode((n % 26) + 65) + name;
                n = Math.floor(n / 26) - 1;
            }
            return name;
        };

        helper.initData = function () {
            if (templateData.header != undefined) {
                for (var i = 0; i < templateData.header.length; i++) {
                    var titles;
                    if (loginUserLanguage == 'zh_CN') titles = templateData.header[i].title_zh_CN;
                    else if (loginUserLanguage == 'en') titles = templateData.header[i].title_en;
                    else if (loginUserLanguage == 'ru') titles = templateData.header[i].title_ru;

                    var row = [];
                    for (var j = 0; j < helper.colWidths.length; j++) {
                        row.push(titles && titles[j] !== undefined && titles[j] !== null ? titles[j] : '');
                    }
                    helper.data.push(row);
                }
            }
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.colWidths.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        // 内容超出列宽时自动换行，行高随内容自适应
                        el.style.whiteSpace = 'pre-wrap';
                        el.style.wordBreak = 'break-word';
                        el.style.lineHeight = '1.3';

                        if (templateData.header && templateData.header[r]) {
                            var tdStyle = templateData.header[r].tdStyle;
                            if (tdStyle) {
                                if (tdStyle.fontWeight) el.style.fontWeight = tdStyle.fontWeight;
                                if (tdStyle.fontSize) el.style.fontSize = tdStyle.fontSize;
                                if (tdStyle.backgroundColor) el.style.backgroundColor = tdStyle.backgroundColor;
                                if (tdStyle.textAlign) el.style.textAlign = tdStyle.textAlign;
                                if (tdStyle.height) el.style.height = tdStyle.height;
                            }
                        }
                    }
                }
            }, 100);
        };

        helper.createTable = function () {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var cols = [];
            for (var i = 0; i < helper.colWidths.length; i++) {
                cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    if (templateData.mergeCells && templateData.mergeCells.length > 0) {
                        templateData.mergeCells.forEach(function (m) {
                            var colName = helper.getColumnName(m.col) + (m.row + 1);
                            var colspan = m.colspan || 1;
                            var rowspan = m.rowspan || 1;
                            if (colspan > 1 || rowspan > 1) {
                                try {
                                    helper.sheet.setMerge(colName, colspan, rowspan);
                                } catch (e) {
                                    console.warn('日报模板合并失败:', colName, e);
                                }
                            }
                        });
                    }
                    try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
                    helper.applyReadOnlyStyles();
                },
                worksheets: [{
                    data: helper.data,
                    columns: cols,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSort: false,
                    columnResize: true,
                    rowResize: false,
                    cells: function (cell, col, row, prop) {
                        return { readOnly: true };
                    }
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.destroy = function () {
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };

        helper.initData();
        return helper;
    }
};

function CreateSingleWellDailyReportTemplateInfoTable(name, calculateType, code) {
	if (singleWellDailyReportTemplateJspreadsheetHelper != null) {
        singleWellDailyReportTemplateJspreadsheetHelper.destroy();
        singleWellDailyReportTemplateJspreadsheetHelper = null;
    }
    if(Ext.getCmp("ReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id")!=undefined){
        Ext.getCmp("ReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportTemplateData',
        success: function (response) {
            if(Ext.getCmp("ReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id")!=undefined){
                Ext.getCmp("ReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id").getEl().unmask();
        	}
            Ext.getCmp("ReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id").setTitle(name+'/'+loginUserLanguageResource.deviceHourlyReportTemplate);
            var result = Ext.JSON.decode(response.responseText);
            
            singleWellDailyReportTemplateJspreadsheetHelper = ProtocolReportUnitTemplateJspreadsheetHelper.createNew("ReportUnitSingleWellDailyReportTemplateTableInfoDiv_id", "ReportUnitSingleWellDailyReportTemplateTableInfoContainer", result);
            singleWellDailyReportTemplateJspreadsheetHelper.createTable();
        },
        failure: function () {
        	if(Ext.getCmp("ReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id")!=undefined){
                Ext.getCmp("ReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id").getEl().unmask();
        	}
            Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
        },
        params: {
            reportType: 2,
            calculateType: calculateType,
            code: code
        }
    });
}

var ProtocolReportUnitTemplateJspreadsheetHelper = {
	    createNew: function (divid, containerid, templateData) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.templateData = templateData;
	        helper.data = [];
	        helper.colWidths = [];

	        if (loginUserLanguage == 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN;
	        else if (loginUserLanguage == 'en') helper.colWidths = templateData.columnWidths_en;
	        else if (loginUserLanguage == 'ru') helper.colWidths = templateData.columnWidths_ru;

	        // 将数字列索引转换为 Excel 列名（0 -> A, 1 -> B, ...）
	        helper.getColumnName = function(colIndex) {
	            var name = '';
	            var n = colIndex;
	            while (n >= 0) {
	                name = String.fromCharCode((n % 26) + 65) + name;
	                n = Math.floor(n / 26) - 1;
	            }
	            return name;
	        };

	        helper.initData = function () {
	            if (templateData.header != undefined) {
	                for (var i = 0; i < templateData.header.length; i++) {
	                    var titles;
	                    if (loginUserLanguage == 'zh_CN') titles = templateData.header[i].title_zh_CN;
	                    else if (loginUserLanguage == 'en') titles = templateData.header[i].title_en;
	                    else if (loginUserLanguage == 'ru') titles = templateData.header[i].title_ru;

	                    var row = [];
	                    for (var j = 0; j < helper.colWidths.length; j++) {
	                        row.push(titles && titles[j] !== undefined && titles[j] !== null ? titles[j] : '');
	                    }
	                    helper.data.push(row);
	                }
	            }
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < helper.colWidths.length; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        el.style.setProperty('color', '#000000', 'important');
	                        // 内容超出列宽时自动换行，行高随内容自适应
	                        el.style.whiteSpace = 'pre-wrap';
	                        el.style.wordBreak = 'break-word';
	                        el.style.lineHeight = '1.3';
	                        
	                        if (templateData.header && templateData.header[r]) {
	                            var tdStyle = templateData.header[r].tdStyle;
	                            if (tdStyle) {
	                                if (tdStyle.fontWeight) el.style.fontWeight = tdStyle.fontWeight;
	                                if (tdStyle.fontSize) el.style.fontSize = tdStyle.fontSize;
	                                if (tdStyle.backgroundColor) el.style.backgroundColor = tdStyle.backgroundColor;
	                                if (tdStyle.textAlign) el.style.textAlign = tdStyle.textAlign;
	                                if (tdStyle.height) el.style.height = tdStyle.height;
	                            }
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function () {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);

	            var cols = [];
	            for (var i = 0; i < helper.colWidths.length; i++) {
	                cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
	            }

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    //使用官方 setMerge 方法逐项合并
	                    if (templateData.mergeCells && templateData.mergeCells.length > 0) {
	                        templateData.mergeCells.forEach(function (m) {
	                            var colName = helper.getColumnName(m.col) + (m.row + 1);
	                            var colspan = m.colspan || 1;
	                            var rowspan = m.rowspan || 1;
	                            if (colspan > 1 || rowspan > 1) {
	                                try {
	                                    helper.sheet.setMerge(colName, colspan, rowspan);
	                                } catch(e) {
	                                    console.warn('合并失败:', colName, e);
	                                }
	                            }
	                        });
	                    }
	                    try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: helper.data,
	                    columns: cols,
//	                    minDimensions: [helper.colWidths.length, 3],
	                    allowInsertRow: false, 
	                    allowInsertColumn: false,
	                    allowDeleteRow: false, 
	                    allowDeleteColumn: false,
	                    columnSort: false, 
	                    columnResize: true, 
	                    rowResize: false,
	                    cells: function (cell, col, row, prop) {
	                        return { readOnly: true };
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	        };

	        helper.destroy = function () {
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };

	        helper.initData();
	        return helper;
	    }
	};

function renderReportUnitContentConfig(instance, td, row, col, prop, value, cellProperties) {
    td.innerHTML = "<a href='#' onclick=reportUnitContentConfig(" + row + "," + col + "," + value + ")><span>"+loginUserLanguageResource.config+"..."+"</span></a>";
}

function reportUnitContentConfig(row, col, value) {
	var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	if(protocolConfigModuleEditFlag==1){
	    var reportType = getReportType();
	    var calculateType = 0;
	    var unitId = 0;
	    var unitName = '';
	    var classes = 0;
	    var reportTemplateListGridPanel="";
	    var unitClasses=0;
	    
	    if(reportType==0){
	    	reportTemplateListGridPanel="ReportUnitSingleWellRangeReportTemplateListGridPanel_Id";
	    }else if(reportType==1){
	    	reportTemplateListGridPanel="ReportUnitProductionReportTemplateListGridPanel_Id";
	    }else if(reportType==2){
	    	reportTemplateListGridPanel="ReportUnitSingleWellDailyReportTemplateListGridPanel_Id";
	    }
	    
	    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
	    if (reportUnitConfigTreeSelection.length > 0) {
	        var record = reportUnitConfigTreeSelection[0];
	        classes = record.data.classes;
	        
	        
	        if (classes == 0) {
	            if (isNotVal(record.data.children) && record.data.children.length > 0) {
	                unitId = record.data.children[0].id;
	                unitName = record.data.children[0].text;
	                unitClasses = record.data.children[0].unitClasses;
	            }
	        } else if (classes == 1) {
	            unitId = record.data.id;
	            unitName = record.data.text;
	            unitClasses = record.data.unitClasses;
	        }
	        calculateType = record.data.calculateType;
	    }

	    
	    var templateCode = "";
	    if(unitClasses==0){
	    	var templateSelection = Ext.getCmp(reportTemplateListGridPanel).getSelectionModel().getSelection();
	        if (templateSelection.length > 0) {
	            templateCode = templateSelection[0].data.templateCode;
	        }
	    }
	    

	    var window = Ext.create("AP.view.acquisitionUnit.ReportUnitContentConfigWindow", {
	        title: loginUserLanguageResource.reportContentConfig
	    });

	    Ext.getCmp("ReportUnitContentConfig_Classes").setValue(classes);
	    Ext.getCmp("ReportUnitContentConfig_UnitId").setValue(unitId);
	    Ext.getCmp("ReportUnitContentConfig_UnitName").setValue(unitName);
	    
	    Ext.getCmp("ReportUnitContentConfig_UnitClasses").setValue(unitClasses);
	    

	    Ext.getCmp("ReportUnitContentConfig_ReportType").setValue(reportType);
	    Ext.getCmp("ReportUnitContentConfig_CalculateType").setValue(calculateType);
	    Ext.getCmp("ReportUnitContentConfig_SelectedRow").setValue(row);
	    Ext.getCmp("ReportUnitContentConfig_SelectedCol").setValue(col);
	    Ext.getCmp("ReportUnitContentConfig_TemplateCode").setValue(templateCode);

	    window.show();
	}
}

function CreateSingleWellRangeReportTotalItemsInfoTable() {
    if (singleWellRangeReportTemplateContentJspreadsheetHelper != null) {
        singleWellRangeReportTemplateContentJspreadsheetHelper.destroy();
        singleWellRangeReportTemplateContentJspreadsheetHelper = null;
    }

    if (Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id")
            .el.mask(loginUserLanguageResource.updateWait + '...').show();
    }

    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 0) {
            if (isNotVal(record.data.children) && record.data.children.length > 0) {
                unitId = record.data.children[0].id;
            }
        } else if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }

    var templateSelection = Ext.getCmp("ReportUnitSingleWellRangeReportTemplateListGridPanel_Id").getSelectionModel().getSelection();
    var templateCode = "";
    if (templateSelection.length > 0) {
        templateCode = templateSelection[0].data.templateCode;
    }

    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            if (classes == 0) {
                Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id")
                    .setTitle(loginUserLanguageResource.deviceDailyReportContentConfig);
            } else {
                Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id")
                    .setTitle(unitName + '/' + loginUserLanguageResource.deviceDailyReportContentConfig);
            }

            singleWellRangeReportTemplateContentJspreadsheetHelper =
                SingleWellRangeReportTemplateContentJspreadsheetHelper.createNew(
                    "ReportUnitSingleWellRangeReportContentConfigTableInfoDiv_id");
            singleWellRangeReportTemplateContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
            if (Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            calculateType: calculateType,
            reportType: 0,
            unitId: unitId,
            templateCode: templateCode,
            classes: classes
        }
    });
}

var SingleWellRangeReportTemplateContentJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper._resizeTimer = null;

        helper.to2DArray = function (data) {
            return data.map(function (row) {
                return [
                    row.id || '', row.headerName || '', row.itemName || '', row.unit || '',
                    row.dataSource || '', row.totalType || '', row.showLevel || '', row.prec || '',
                    row.reportCurveConfShowValue || '', row.config || ''
                ];
            });
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 10; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 100);
        };

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                // 前 8 列固定宽度与下方 columns 定义一致
                var fixedWidths = 50 + 150 + 150 + 80 + 90 + 120 + 80 + 60;
                var availableWidth = containerWidth - fixedWidths - 20;
                if (availableWidth > 190) {
                    instance.setWidth(8, Math.floor(availableWidth / 2));
                    instance.setWidth(9, Math.floor(availableWidth / 2));
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    helper.applyReadOnlyStyles();
                },
                worksheets: [{
                    rowHeaders: false,
                    data: helper.to2DArray(data),
                    columns: [
                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, align: 'center', readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.fiedName, width: 150, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.dataSource, width: 90, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.totalType, width: 120, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.showLevel, width: 80, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.prec, width: 60, readOnly: true },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.reportCurve,
                            width: 110,
                            readOnly: true,
                            render: function (td, value) {
                                if (value != null && value !== '') {
                                    var arr = String(value).split(';');
                                    if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
                                }
                            }
                        },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.config,
                            width: 80,
                            readOnly: true,
                            render: function (td, value, x, y) {
                                var valStr = value == null ? '' : String(value);
                                td.innerHTML = "<a href='javascript:void(0)' onclick=\"reportUnitContentConfig(" + y + "," + x + ",'" + valStr + "')\" style='color:#0066cc; text-decoration:underline; cursor:pointer;'>" + loginUserLanguageResource.config + "...</a>";
                                td.style.textAlign = 'center';
                            }
                        }
                    ],
                    minDimensions: [10, Math.max(data.length, 20)],
                    defaultRowHeight: 23,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: true, columnResize: true, rowResize: true,
                    cells: function (cell, col, row, prop) {
                        return { readOnly: true };
                    }
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            helper.applyReadOnlyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
        return helper;
    }
};

function CreateSingleWellDailyReportTotalItemsInfoTable() {
	if(singleWellDailyReportContentJspreadsheetHelper!=null){
		singleWellDailyReportContentJspreadsheetHelper.destroy();
		singleWellDailyReportContentJspreadsheetHelper=null;
	}
	
	if(Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
    
    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 0) {
            if (isNotVal(record.data.children) && record.data.children.length > 0) {
                unitId = record.data.children[0].id;
            }
        } else if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }

    var templateSelection = Ext.getCmp("ReportUnitSingleWellDailyReportTemplateListGridPanel_Id").getSelectionModel().getSelection();
    var templateCode = "";
    if (templateSelection.length > 0) {
        templateCode = templateSelection[0].data.templateCode;
    }
    
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitTotalItemsConfigColInfoData',
        success: function (response) {
            if(Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id")!=undefined){
                Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (classes == 0) {
                Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").setTitle(loginUserLanguageResource.deviceHourlyReportContentConfig);
            } else {
                Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").setTitle(unitName + '/'+loginUserLanguageResource.deviceHourlyReportContentConfig);
            }
            
            singleWellDailyReportContentJspreadsheetHelper = ProtocolReportUnitContentJspreadsheetHelper.createNew("ReportUnitSingleWellDailyReportContentConfigTableInfoDiv_id");
            singleWellDailyReportContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
        	if(Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id")!=undefined){
                Ext.getCmp("ReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").getEl().unmask();
        	}
            Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
        },
        params: {
            calculateType: calculateType,
            reportType: 2,
            unitId: unitId,
            templateCode: templateCode,
            classes: classes
        }
    });
};

var ProtocolReportUnitContentJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '', row.headerName || '', row.itemName || '', row.unit || '',
	                    row.dataSource || '', row.totalType || '', row.showLevel || '', row.prec || '',
	                    row.reportCurveConfShowValue || '', row.config || ''
	                ];
	            });
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 10; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        //强制黑色字体
	                        el.style.setProperty('color', '#000000', 'important');
	                        
	                        //恢复只读列的灰色背景
	                        if (c < 8) {
//	                            el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var fixedWidths = 50 + 150 + 150 + 80 + 90 + 120 + 80 + 60; 
	                var availableWidth = containerWidth - fixedWidths - 20;
	                if (availableWidth > 190) {
	                    instance.setWidth(8, Math.floor(availableWidth / 2));
	                    instance.setWidth(9, Math.floor(availableWidth / 2));
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    rowHeaders: false,
	                    data: helper.to2DArray(data),
	                    columns: [
	                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, align: 'center', readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.fiedName, width: 150, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.dataSource, width: 90 , readOnly: true},
	                        { type: 'text', title: loginUserLanguageResource.totalType, width: 120, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.showLevel, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.prec, width: 60 , readOnly: true},
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.reportCurve, 
	                            width: 110, 
	                            readOnly: true,
	                            render: function(td, value) {
	                                if (value != null && value !== '') {
	                                    var arr = value.split(';');
	                                    if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
	                                }
	                            }
	                        },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.config, 
	                            width: 80,
	                            readOnly: true,
	                            render: function(td, value, x, y) {
	                                var valStr = value == null ? '' : String(value);
	                                td.innerHTML = "<a href='javascript:void(0)' onclick=\"reportUnitContentConfig(" + y + "," + x + ",'" + valStr + "')\" style='color:#0066cc; text-decoration:underline; cursor:pointer;'>" + loginUserLanguageResource.config + "...</a>";
	                                td.style.textAlign = 'center';
	                            }
	                        }
	                    ],
	                    minDimensions: [10, Math.max(data.length, 20)],
	                    defaultRowHeight: 23, 
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        return { readOnly: true };
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateProtocolReportUnitPropertiesInfoTable(data) {
    var root = [];
    
    if (data.classes == 0) {
        root.push([1, loginUserLanguageResource.rootNode, loginUserLanguageResource.unitList]);
    } else if (data.classes == 1) {
    	var tabPanel = Ext.getCmp("ReportUnitConfigRightTabPanel_Id");
    	var showInfo=tabPanel.getActiveTab().title;
    	if(isNotVal(data.text)){
    		showInfo="【<font color=red>"+data.text+"</font>】"+showInfo+"&nbsp;"
    	}
    	Ext.getCmp("ReportUnitConfigInformationLabel_Id").setHtml(showInfo);
        Ext.getCmp("ReportUnitConfigInformationLabel_Id").show();
    	
        root.push([1, loginUserLanguageResource.unitName, data.text]);
        root.push([2, loginUserLanguageResource.calculationType, data.calculateTypeName]);
        root.push([3, loginUserLanguageResource.sequenceNumber, data.sort]);
    }

    if (protocolReportUnitPropertiesJspreadsheetHelper == null) {
        protocolReportUnitPropertiesJspreadsheetHelper = ProtocolReportUnitPropertiesJspreadsheetHelper.createNew("ModbusProtocolReportUnitPropertiesTableInfoDiv_id");
        protocolReportUnitPropertiesJspreadsheetHelper.classes = data.classes;
        protocolReportUnitPropertiesJspreadsheetHelper.createTable(root);
    } else {
        protocolReportUnitPropertiesJspreadsheetHelper.classes = data.classes;
        protocolReportUnitPropertiesJspreadsheetHelper.setData(root);
        protocolReportUnitPropertiesJspreadsheetHelper.createTable(root); // 结构可能改变，重建一次确保最新
    }
};

var ProtocolReportUnitPropertiesJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper._resizeTimer = null;

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                // ✅ 减去: 第1列宽(200) + 行号宽(50) + 滚动条/边框安全余量(5)
	                var fixedWidth = 200 + 50 + 5; 
	                var valueColWidth = containerWidth - fixedWidth;
	                
	                // 保证最小宽度，防止拖拽过窄时变形
	                if (valueColWidth < 200) {
	                    valueColWidth = 200; 
	                }
	                
	                instance.setWidth(2, valueColWidth);
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        var isReadOnly = false;
	                        
	                        if (editFlag !== 1 || helper.classes === 0) {
	                            isReadOnly = true;
	                        } else if (c === 2) {
	                            isReadOnly = false; // 只有第2列可编辑
	                        } else {
	                            isReadOnly = true;
	                        }
	                        
	                        // 计算类型行（r=1, c=2），有原生下拉框接管，保持白底
	                        if (helper.classes === 1 && r === 1 && c === 2) {
	                            isReadOnly = false;
	                        }

	                        el.style.color = '#000000';
	                        el.style.backgroundColor = isReadOnly ? 'rgb(245, 245, 245)' : '';
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                onload: function () { helper.applyReadOnlyStyles(); },
	                // ✅ 校验规则：名称必填，序号必须为数字
	                onbeforechange: function (instance, cell, x, y, value, oldValue) {
	                    if (helper.classes === 1 && x === 2) {
	                        if (y === 0 && (value === '' || value === null)) {
	                            return false; // 名称不能为空
	                        }
	                        if (y === 2 && value !== '' && !isNumber(value)) {
	                            return false; // 序号必须是数字
	                        }
	                    }
	                },
	                worksheets: [{
	                    rowHeaders: false,
	                    data: data,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50, readOnly: true, align: 'center' },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true, align: 'center' },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.value, 
	                            width: 400, 
	                            align: 'center',
	                            render: function(td, value, x, y, worksheet) {
	                                // classes == 1 且是第 1 行（计算类型），直接渲染原生下拉框
	                                if (editFlag === 1 && helper.classes === 1 && x === 2 && y === 1) {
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
	                                    
	                                    var options = [loginUserLanguageResource.nothing, loginUserLanguageResource.SRPCalculate, loginUserLanguageResource.PCPCalculate];
	                                    options.forEach(function(opt) {
	                                        var option = document.createElement('option'); 
	                                        option.value = opt; 
	                                        option.text = opt;
	                                        if (opt === value) option.selected = true;
	                                        select.appendChild(option);
	                                    });
	                                    
	                                    select.onchange = function() { worksheet.setValueFromCoords(x, y, this.value, true); };
	                                    select.onmousedown = function(e) { e.stopPropagation(); };
	                                    select.onclick = function(e) { e.stopPropagation(); };
	                                    td.appendChild(select);
	                                    return;
	                                }
	                                td.innerHTML = value;
	                            }
	                        }
	                    ],
	                    allowInsertRow: false, allowInsertColumn: false, allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true, contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        var isReadOnly = false;
	                        if (editFlag !== 1 || helper.classes === 0) {
	                            isReadOnly = true;
	                        } else if (col === 2) {
	                            isReadOnly = false;
	                        } else {
	                            isReadOnly = true;
	                        }
	                        
	                        // 计算类型行使用原生下拉框接管，禁用默认文本框
	                        if (helper.classes === 1 && row === 1 && col === 2) {
	                            isReadOnly = true; 
	                        }
	                        return { readOnly: isReadOnly };
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) { helper.sheet.setData(data); helper.applyReadOnlyStyles(); } 
	            else { helper.createTable(data); }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateProductionReportTemplateInfoTable(name, calculateType, code) {
    if (productionReportTemplateJspreadsheetHelper != null) {
        productionReportTemplateJspreadsheetHelper.destroy();
        productionReportTemplateJspreadsheetHelper = null;
    }
    if (Ext.getCmp("ModbusProtocolReportUnitProductionTemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ModbusProtocolReportUnitProductionTemplateTableInfoPanel_Id")
            .el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportTemplateData',
        success: function (response) {
            if (Ext.getCmp("ModbusProtocolReportUnitProductionTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolReportUnitProductionTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.getCmp("ModbusProtocolReportUnitProductionTemplateTableInfoPanel_Id")
                .setTitle(name + '/' + loginUserLanguageResource.areaDailyReportTemplate);
            var result = Ext.JSON.decode(response.responseText);

            productionReportTemplateJspreadsheetHelper =
                ProductionReportTemplateJspreadsheetHelper.createNew(
                    "ModbusProtocolReportUnitProductionTemplateTableInfoDiv_id",
                    "ModbusProtocolReportUnitProductionTemplateTableInfoContainer",
                    result);
            productionReportTemplateJspreadsheetHelper.createTable();
        },
        failure: function () {
            if (Ext.getCmp("ModbusProtocolReportUnitProductionTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolReportUnitProductionTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            reportType: 1,
            name: name,
            calculateType: calculateType,
            code: code
        }
    });
}

var ProductionReportTemplateJspreadsheetHelper = {
    createNew: function (divid, containerid, templateData) {
        var helper = {};
        helper.divid = divid;
        helper.containerid = containerid;
        helper.sheet = null;
        helper.templateData = templateData;
        helper.data = [];
        helper.colWidths = [];

        if (loginUserLanguage == 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
        else if (loginUserLanguage == 'en') helper.colWidths = templateData.columnWidths_en || [];
        else if (loginUserLanguage == 'ru') helper.colWidths = templateData.columnWidths_ru || [];

        helper.getColumnName = function (colIndex) {
            var name = '';
            var n = colIndex;
            while (n >= 0) {
                name = String.fromCharCode((n % 26) + 65) + name;
                n = Math.floor(n / 26) - 1;
            }
            return name;
        };

        helper.initData = function () {
            if (templateData.header != undefined) {
                for (var i = 0; i < templateData.header.length; i++) {
                    var titles;
                    if (loginUserLanguage == 'zh_CN') titles = templateData.header[i].title_zh_CN;
                    else if (loginUserLanguage == 'en') titles = templateData.header[i].title_en;
                    else if (loginUserLanguage == 'ru') titles = templateData.header[i].title_ru;

                    var row = [];
                    for (var j = 0; j < helper.colWidths.length; j++) {
                        row.push(titles && titles[j] !== undefined && titles[j] !== null ? titles[j] : '');
                    }
                    helper.data.push(row);
                }
            }
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.colWidths.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        // 内容超出列宽时自动换行，行高随内容自适应
                        el.style.whiteSpace = 'pre-wrap';
                        el.style.wordBreak = 'break-word';
                        el.style.lineHeight = '1.3';

                        if (templateData.header && templateData.header[r]) {
                            var tdStyle = templateData.header[r].tdStyle;
                            if (tdStyle) {
                                if (tdStyle.fontWeight) el.style.fontWeight = tdStyle.fontWeight;
                                if (tdStyle.fontSize) el.style.fontSize = tdStyle.fontSize;
                                if (tdStyle.backgroundColor) el.style.backgroundColor = tdStyle.backgroundColor;
                                if (tdStyle.textAlign) el.style.textAlign = tdStyle.textAlign;
                                if (tdStyle.height) el.style.height = tdStyle.height;
                            }
                        }
                    }
                }
            }, 100);
        };

        helper.createTable = function () {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var cols = [];
            for (var i = 0; i < helper.colWidths.length; i++) {
                cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    if (templateData.mergeCells && templateData.mergeCells.length > 0) {
                        templateData.mergeCells.forEach(function (m) {
                            var colName = helper.getColumnName(m.col) + (m.row + 1);
                            var colspan = m.colspan || 1;
                            var rowspan = m.rowspan || 1;
                            if (colspan > 1 || rowspan > 1) {
                                try {
                                    helper.sheet.setMerge(colName, colspan, rowspan);
                                } catch (e) {
                                    console.warn('区域报表模板合并失败:', colName, e);
                                }
                            }
                        });
                    }
                    try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
                    helper.applyReadOnlyStyles();
                },
                worksheets: [{
                    data: helper.data,
                    columns: cols,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSort: false,
                    columnResize: true,
                    rowResize: false,
                    cells: function (cell, col, row, prop) {
                        return { readOnly: true };
                    }
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.destroy = function () {
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };

        helper.initData();
        return helper;
    }
};

function CreateproductionReportTotalItemsInfoTable(calculateType, unitId, unitName, classes) {
    if (productionReportTemplateContentJspreadsheetHelper != null) {
        productionReportTemplateContentJspreadsheetHelper.destroy();
        productionReportTemplateContentJspreadsheetHelper = null;
    }
    if (Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id")
            .el.mask(loginUserLanguageResource.updateWait + '...').show();
    }

    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 0) {
            if (isNotVal(record.data.children) && record.data.children.length > 0) {
                unitId = record.data.children[0].id;
            }
        } else if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }

    var templateSelection = Ext.getCmp("ReportUnitProductionReportTemplateListGridPanel_Id").getSelectionModel().getSelection();
    var templateCode = "";
    if (templateSelection.length > 0) {
        templateCode = templateSelection[0].data.templateCode;
    }

    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            if (classes == 0) {
                Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id")
                    .setTitle(loginUserLanguageResource.areaDailyReportContentConfig);
            } else {
                Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id")
                    .setTitle(unitName + '/' + loginUserLanguageResource.areaDailyReportContentConfig);
            }

            productionReportTemplateContentJspreadsheetHelper =
                ProductionReportTemplateContentJspreadsheetHelper.createNew(
                    "ModbusProtocolProductionReportUnitContentConfigTableInfoDiv_id");
            productionReportTemplateContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
            if (Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolProductionReportUnitContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            calculateType: calculateType,
            reportType: 1,
            unitId: unitId,
            templateCode: templateCode,
            classes: classes
        }
    });
}

var ProductionReportTemplateContentJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper._resizeTimer = null;

        helper.to2DArray = function (data) {
            return data.map(function (row) {
                return [
                    row.id || '',
                    row.headerName || '',
                    row.itemName || '',
                    row.unit || '',
                    row.dataSource || '',
                    row.totalType || '',
                    row.showLevel || '',
                    row.prec || '',
                    row.sumSign || false,
                    row.averageSign || false,
                    row.reportCurveConfShowValue || '',
                    row.curveStatType || '',
                    row.config || ''
                ];
            });
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 13; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 100);
        };

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                // 前 10 列固定宽度（0-9），剩余宽度平分给第 10、11、12 列
                // 50+150+150+60+90+120+80+60+50+50 = 860
                var fixedWidths = 50 + 150 + 150 + 60 + 90 + 120 + 80 + 60 + 50 + 50;
                var availableWidth = containerWidth - fixedWidths - 20;
                if (availableWidth > 280) {
                    var avg = Math.floor(availableWidth / 3);
                    instance.setWidth(10, avg);
                    instance.setWidth(11, avg);
                    instance.setWidth(12, avg);
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    helper.applyReadOnlyStyles();
                },
                worksheets: [{
                    rowHeaders: false,
                    data: helper.to2DArray(data),
                    columns: [
                        { type: 'text',     title: loginUserLanguageResource.idx,            width: 50,  align: 'center', readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.fiedName,       width: 150, readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.dataColumn,     width: 150, readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.unit,           width: 60,  readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.dataSource,     width: 90,  readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.totalType,      width: 120, readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.showLevel,      width: 80,  readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.prec,           width: 60,  readOnly: true },
                        { type: 'checkbox', title: loginUserLanguageResource.sumSign,        width: 50,  readOnly: true },
                        { type: 'checkbox', title: loginUserLanguageResource.averageSign,    width: 50,  readOnly: true },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.reportCurve,
                            width: 110,
                            readOnly: true,
                            render: function (td, value) {
                                if (value != null && value !== '') {
                                    var arr = String(value).split(';');
                                    if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
                                }
                            }
                        },
                        {
                            type: 'dropdown',
                            title: loginUserLanguageResource.curveStatType,
                            width: 110,
                            readOnly: true,
                            source: [
                                loginUserLanguageResource.curveStatType_sum,
                                loginUserLanguageResource.curveStatType_avg
                            ]
                        },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.config,
                            width: 60,
                            readOnly: true,
                            render: function (td, value, x, y) {
                                var valStr = value == null ? '' : String(value);
                                td.innerHTML = "<a href='javascript:void(0)' onclick=\"reportUnitContentConfig(" + y + "," + x + ",'" + valStr + "')\" style='color:#0066cc; text-decoration:underline; cursor:pointer;'>" + loginUserLanguageResource.config + "...</a>";
                                td.style.textAlign = 'center';
                            }
                        }
                    ],
                    minDimensions: [13, Math.max(data.length, 20)],
                    defaultRowHeight: 23,
                    freezeColumns: 2,   // 固定前 2 列
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: true, columnResize: true, rowResize: true,
                    cells: function (cell, col, row, prop) {
                        return { readOnly: true };
                    }
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            helper.applyReadOnlyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
        return helper;
    }
};

function SaveReportUnitData() {
    var reportUnitTreeSelectedRow = Ext.getCmp("ModbusProtocolReportUnitConfigSelectRow_Id").getValue();
    if (reportUnitTreeSelectedRow != '') {
        var selectedItem = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getStore().getAt(reportUnitTreeSelectedRow);
        
        if (selectedItem.data.classes == 1) { //选中的是单元
        	var saveType=0;
			if(Ext.getCmp("ReportUnitConfigRightTabPanel_Id").getActiveTab().id=='ReportUnitPropertiesConfigRightTabPanel_Id'){
				saveType=0;
			}else if(Ext.getCmp("ReportUnitConfigRightTabPanel_Id").getActiveTab().id=='ModbusProtocolReportUnitReportTemplateTabPanel_Id'){
				saveType=1;
			}
        	
			var reportUnitProperties = {};
			reportUnitProperties.classes = selectedItem.data.classes;
            reportUnitProperties.id = selectedItem.data.id;
            reportUnitProperties.unitClasses = selectedItem.data.unitClasses;
            reportUnitProperties.unitCode = selectedItem.data.code;
			
            reportUnitProperties.singleWellRangeReportTemplate = selectedItem.data.singleWellRangeReportTemplate;
	         reportUnitProperties.singleWellDailyReportTemplate = selectedItem.data.singleWellDailyReportTemplate;
	         reportUnitProperties.productionReportTemplate = selectedItem.data.productionReportTemplate;
            
			if(saveType==0){
				var propertiesData = protocolReportUnitPropertiesJspreadsheetHelper.sheet.getData();
				 reportUnitProperties.unitName = isNotVal(propertiesData[0][2])?propertiesData[0][2]:"";
				 reportUnitProperties.calculateType = 0;
				 if (propertiesData[1][2] == loginUserLanguageResource.SRPCalculate) {
					 reportUnitProperties.calculateType = 1;
				 } else if (propertiesData[1][2] == loginUserLanguageResource.PCPCalculate) {
					 reportUnitProperties.calculateType = 2;
		         }
		         reportUnitProperties.sort = isNotVal(propertiesData[2][2])?propertiesData[2][2]:"";
			}else if(saveType==1){
				reportUnitProperties.unitName=selectedItem.data.text;
				reportUnitProperties.calculateType=selectedItem.data.calculateType;
				reportUnitProperties.sort=selectedItem.data.sort;
				
				var tabPanel = Ext.getCmp("ModbusProtocolReportUnitReportConfigPanel_Id");
	            var activeId = tabPanel.getActiveTab().id;
	            if (activeId == "ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id") {
	                var singleWellReportActiveId = Ext.getCmp("ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id").getActiveTab().id;
	                if (singleWellReportActiveId == 'ModbusProtocolReportUnitSingleWellDailyReportTemplatePanel_Id') {
	                    var templateSelection = Ext.getCmp("ReportUnitSingleWellDailyReportTemplateListGridPanel_Id").getSelectionModel().getSelection();
	                    if (templateSelection.length > 0) {
	                        reportUnitProperties.singleWellDailyReportTemplate = templateSelection[0].data.templateCode;
	                    }else{
	                    	reportUnitProperties.singleWellDailyReportTemplate="";
	                    }
	                } else if (singleWellReportActiveId == 'ModbusProtocolReportUnitSingleWellRangeReportTemplatePanel_Id') {
	                    var templateSelection = Ext.getCmp("ReportUnitSingleWellRangeReportTemplateListGridPanel_Id").getSelectionModel().getSelection();
	                    if (templateSelection.length > 0) {
	                        reportUnitProperties.singleWellRangeReportTemplate = templateSelection[0].data.templateCode;
	                    }else{
	                    	reportUnitProperties.singleWellRangeReportTemplate = "";
	                    }
	                }
	            } else if (activeId == "ModbusProtocolReportUnitProductionReportTemplatePanel_Id") {
	                var templateSelection = Ext.getCmp("ReportUnitProductionReportTemplateListGridPanel_Id").getSelectionModel().getSelection();
	                if (templateSelection.length > 0) {
	                    reportUnitProperties.productionReportTemplate = templateSelection[0].data.templateCode;
	                }else{
	                	reportUnitProperties.productionReportTemplate="";
	                }
	            }
			}
            
            SaveModbusProtocolReportUnitData(reportUnitProperties);
        }
    }
};

function SaveModbusProtocolReportUnitData(saveData) {
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/saveProtocolReportUnitData',
        success: function (response) {
            data = Ext.JSON.decode(response.responseText);
            if (data.success) {
                if (saveData.delidslist != undefined && saveData.delidslist.length > 0) {
                    Ext.getCmp("ModbusProtocolReportUnitConfigSelectRow_Id").setValue(0);
                    Ext.getCmp("ReportUnitTreeSelectUnitId_Id").setValue(0);
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
                }else{
                	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                }
                Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getStore().load();
            } else {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
        },
        failure: function () {
            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
        },
        params: {
            data: JSON.stringify(saveData),
        }
    });
}


var grantReportUnitContentItemsPermission2 = function (unitId, reportType, calculateType, sort, itemsConfigData) {
    var addUrl = context + '/acquisitionUnitManagerController/grantReportUnitContentItemsPermission';
    // 添加条件
    var saveData = {};
    saveData.itemList = [];
    Ext.MessageBox.msgButtons['ok'].text = "<img   style=\"border:0;position:absolute;right:50px;top:1px;\"  src=\'" + context + "/images/zh_CN/accept.png'/>&nbsp;&nbsp;&nbsp;"+loginUserLanguageResource.confirm;
    if (!isNotVal(unitId)) {
        return false
    }
    Ext.Array.each(itemsConfigData, function (name, index, countriesItSelf) {
        if ((itemsConfigData[index][0] + '') === 'true') {
            var item = {};
            item.matrix = '0,0,0';
            if (reportType == 0) {
                item.itemName = itemsConfigData[index][2];
                item.totalType = 0;
                item.dataSource = itemsConfigData[index][4];
                item.itemShowLevel = itemsConfigData[index][6];
                item.itemSort = sort;

                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(itemsConfigData[index][8]) && isNotVal(itemsConfigData[index][9])) {
                    reportCurveConfig = itemsConfigData[index][9];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }


                item.reportCurveConf = reportCurveConfigStr;

                item.itemCode = itemsConfigData[index][10];
                item.dataType = itemsConfigData[index][11];

                if (item.dataType == 2) {
                    item.itemPrec = itemsConfigData[index][8];

                    if (item.dataSource == loginUserLanguageResource.acquisition) {
                        if (itemsConfigData[index][5] == loginUserLanguageResource.maxValue) {
                            item.totalType = 1;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.minValue) {
                            item.totalType = 2;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.avgValue) {
                            item.totalType = 3;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.newestValue) {
                            item.totalType = 4;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.oldestValue) {
                            item.totalType = 5;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                            item.totalType = 6;
                        }
                    }
                }
            } else if (reportType == 2) {
                item.itemName = itemsConfigData[index][2];
                item.totalType = 0;
                item.dataSource = itemsConfigData[index][4];
                item.itemShowLevel = itemsConfigData[index][6];
                item.itemSort = itemsConfigData[index][7];

                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(itemsConfigData[index][9]) && isNotVal(itemsConfigData[index][10])) {
                    reportCurveConfig = itemsConfigData[index][10];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }


                item.reportCurveConf = reportCurveConfigStr;

                item.itemCode = itemsConfigData[index][11];
                item.dataType = itemsConfigData[index][12];

                if (item.dataType == 2) {
                    item.itemPrec = itemsConfigData[index][8];

                    if (item.dataSource == loginUserLanguageResource.acquisition) {
                        if (itemsConfigData[index][5] == loginUserLanguageResource.maxValue) {
                            item.totalType = 1;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.minValue) {
                            item.totalType = 2;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.avgValue) {
                            item.totalType = 3;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.newestValue) {
                            item.totalType = 4;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.oldestValue) {
                            item.totalType = 5;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                            item.totalType = 6;
                        }
                    }
                }
            } else if (reportType == 1) {
                item.itemName = itemsConfigData[index][2];

                item.totalType = 0;
                item.dataSource = itemsConfigData[index][4];
                item.itemShowLevel = itemsConfigData[index][6];
                item.itemSort = itemsConfigData[index][7];

                item.sumSign = '0';
                if ((itemsConfigData[index][9] + '') === 'true') {
                    item.sumSign = '1';
                }

                item.averageSign = '0';
                if ((itemsConfigData[index][10] + '') === 'true') {
                    item.averageSign = '1';
                }

                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(itemsConfigData[index][11]) && isNotVal(itemsConfigData[index][13])) {
                    reportCurveConfig = itemsConfigData[index][13];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }


                item.reportCurveConf = reportCurveConfigStr;

                item.curveStatType = itemsConfigData[index][12];
                if (itemsConfigData[index][12] == loginUserLanguageResource.curveStatType_sum) {
                    item.curveStatType = '1';
                } else if (itemsConfigData[index][12] == loginUserLanguageResource.curveStatType_avg) {
                    item.curveStatType = '2';
                } else if (itemsConfigData[index][12] == loginUserLanguageResource.curveStatType_max) {
                    item.curveStatType = '3';
                } else if (itemsConfigData[index][12] == loginUserLanguageResource.curveStatType_min) {
                    item.curveStatType = '4';
                }

                item.itemCode = itemsConfigData[index][14];
                item.dataType = itemsConfigData[index][15] + "";

                if (item.dataType == 2) {
                    item.itemPrec = itemsConfigData[index][8];

                    if (item.dataSource == loginUserLanguageResource.acquisition) {
                        if (itemsConfigData[index][5] == loginUserLanguageResource.maxValue) {
                            item.totalType = 1;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.minValue) {
                            item.totalType = 2;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.avgValue) {
                            item.totalType = 3;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.newestValue) {
                            item.totalType = 4;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.oldestValue) {
                            item.totalType = 5;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                            item.totalType = 6;
                        }
                    }
                }
            }
            saveData.itemList.push(item);
        }
    });
    Ext.Ajax.request({
        url: addUrl,
        method: "POST",
        params: {
            unitId: unitId,
            reportType: reportType,
            calculateType: calculateType,
            sort: sort,
            saveData: JSON.stringify(saveData)
        },
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            if (result.msg == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                if (reportType == 0) {
                    CreateReportUnitContentConfigColInfoTable();
                    CreateReportUnitContentConfigTable();
                    CreateSingleWellRangeReportTotalItemsInfoTable();
                } else if (reportType == 1) {

                } else if (reportType == 2) {

                }


            }
            if (result.msg == false) {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>SORRY！" + loginUserLanguageResource.saveFailed + "</font>");
            }
        },
        failure: function () {
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + " </font>】:" + loginUserLanguageResource.contactAdmin);
        }
    });
    return false;
}


var grantReportTotalCalItemsPermission = function (calculateType) {
    var reportUnitTreeSelectedRow = Ext.getCmp("ModbusProtocolReportUnitConfigSelectRow_Id").getValue();
    var reportType = 0;
    var calItemsData = null;
    var tabPanel = Ext.getCmp("ModbusProtocolReportUnitReportConfigPanel_Id");
    var activeId = tabPanel.getActiveTab().id;
    if (activeId == "ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id") {
        var singleWellReportActiveId = Ext.getCmp("ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id").getActiveTab().id;
        if (singleWellReportActiveId == 'ModbusProtocolReportUnitSingleWellDailyReportTemplatePanel_Id') {
            if (singleWellDailyReportContentJspreadsheetHelper == null || singleWellDailyReportContentJspreadsheetHelper.sheet == null || reportUnitTreeSelectedRow == '') {
                return false;
            }
            reportType = 2;
            calItemsData = singleWellDailyReportContentJspreadsheetHelper.sheet.getData();
        } else if (singleWellReportActiveId == 'ModbusProtocolReportUnitSingleWellRangeReportTemplatePanel_Id') {
            if (singleWellRangeReportTemplateContentJspreadsheetHelper == null || singleWellRangeReportTemplateContentJspreadsheetHelper.sheet == null || reportUnitTreeSelectedRow == '') {
                return false;
            }
            reportType = 0;
            calItemsData = singleWellRangeReportTemplateContentJspreadsheetHelper.sheet.getData();
        }
    } else if (activeId == "ModbusProtocolReportUnitProductionReportTemplatePanel_Id") {
        if (productionReportTemplateContentJspreadsheetHelper == null || productionReportTemplateContentJspreadsheetHelper.sheet == null || reportUnitTreeSelectedRow == '') {
            return false;
        }
        reportType = 1;
        calItemsData = productionReportTemplateContentJspreadsheetHelper.sheet.getData();
    }

    var selectedItem = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getStore().getAt(reportUnitTreeSelectedRow);
    var addUrl = context + '/acquisitionUnitManagerController/grantTotalCalItemsToReportUnitPermission';

    // 添加条件
    var saveData = {};
    saveData.itemList = [];
    Ext.MessageBox.msgButtons['ok'].text = "<img   style=\"border:0;position:absolute;right:50px;top:1px;\"  src=\'" + context + "/images/zh_CN/accept.png'/>&nbsp;&nbsp;&nbsp;"+loginUserLanguageResource.confirm;

    var unitId = selectedItem.data.id;
    if (!isNotVal(unitId)) {
        return false
    }

    Ext.Array.each(calItemsData, function (name, index, countriesItSelf) {
        if ((calItemsData[index][0] + '') === 'true') {
            var item = {};
            item.matrix = '0,0,0';
            if (reportType == 0) {
                item.itemName = calItemsData[index][2];
                item.totalType = 0;
                item.dataSource = calItemsData[index][4];
                item.itemShowLevel = calItemsData[index][6];
                item.itemSort = calItemsData[index][7];

                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(calItemsData[index][9]) && isNotVal(calItemsData[index][10])) {
                    reportCurveConfig = calItemsData[index][10];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }


                item.reportCurveConf = reportCurveConfigStr;

                item.itemCode = calItemsData[index][11];
                item.dataType = calItemsData[index][12];

                if (item.dataType == 2) {
                    item.itemPrec = calItemsData[index][8];

                    if (item.dataSource == loginUserLanguageResource.acquisition) {
                        if (calItemsData[index][5] == loginUserLanguageResource.maxValue) {
                            item.totalType = 1;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.minValue) {
                            item.totalType = 2;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.avgValue) {
                            item.totalType = 3;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.newestValue) {
                            item.totalType = 4;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.oldestValue) {
                            item.totalType = 5;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                            item.totalType = 6;
                        }
                    }
                }
            } else if (reportType == 2) {
                item.itemName = calItemsData[index][2];
                item.totalType = 0;
                item.dataSource = calItemsData[index][4];
                item.itemShowLevel = calItemsData[index][6];
                item.itemSort = calItemsData[index][7];

                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(calItemsData[index][9]) && isNotVal(calItemsData[index][10])) {
                    reportCurveConfig = calItemsData[index][10];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }


                item.reportCurveConf = reportCurveConfigStr;

                item.itemCode = calItemsData[index][11];
                item.dataType = calItemsData[index][12];

                if (item.dataType == 2) {
                    item.itemPrec = calItemsData[index][8];

                    if (item.dataSource == loginUserLanguageResource.acquisition) {
                        if (calItemsData[index][5] == loginUserLanguageResource.maxValue) {
                            item.totalType = 1;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.minValue) {
                            item.totalType = 2;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.avgValue) {
                            item.totalType = 3;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.newestValue) {
                            item.totalType = 4;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.oldestValue) {
                            item.totalType = 5;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                            item.totalType = 6;
                        }
                    }
                }
            } else if (reportType == 1) {
                item.itemName = calItemsData[index][2];

                item.totalType = 0;
                item.dataSource = calItemsData[index][4];
                item.itemShowLevel = calItemsData[index][6];
                item.itemSort = calItemsData[index][7];

                item.sumSign = '0';
                if ((calItemsData[index][9] + '') === 'true') {
                    item.sumSign = '1';
                }

                item.averageSign = '0';
                if ((calItemsData[index][10] + '') === 'true') {
                    item.averageSign = '1';
                }

                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(calItemsData[index][11]) && isNotVal(calItemsData[index][13])) {
                    reportCurveConfig = calItemsData[index][13];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }


                item.reportCurveConf = reportCurveConfigStr;

                item.curveStatType = calItemsData[index][12];
                if (calItemsData[index][12] == loginUserLanguageResource.curveStatType_sum) {
                    item.curveStatType = '1';
                } else if (calItemsData[index][12] == loginUserLanguageResource.curveStatType_avg) {
                    item.curveStatType = '2';
                } else if (calItemsData[index][12] == loginUserLanguageResource.curveStatType_max) {
                    item.curveStatType = '3';
                } else if (calItemsData[index][12] == loginUserLanguageResource.curveStatType_min) {
                    item.curveStatType = '4';
                }

                item.itemCode = calItemsData[index][14];
                item.dataType = calItemsData[index][15] + "";

                if (item.dataType == 2) {
                    item.itemPrec = calItemsData[index][8];

                    if (item.dataSource == loginUserLanguageResource.acquisition) {
                        if (calItemsData[index][5] == loginUserLanguageResource.maxValue) {
                            item.totalType = 1;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.minValue) {
                            item.totalType = 2;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.avgValue) {
                            item.totalType = 3;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.newestValue) {
                            item.totalType = 4;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.oldestValue) {
                            item.totalType = 5;
                        } else if (calItemsData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                            item.totalType = 6;
                        }
                    }
                }
            }
            saveData.itemList.push(item);
        }
    });
    Ext.Ajax.request({
        url: addUrl,
        method: "POST",
        params: {
            unitId: unitId,
            reportType: reportType,
            calculateType: calculateType,
            saveData: JSON.stringify(saveData)
        },
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            if (result.msg == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            }
            if (result.msg == false) {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>SORRY！" + loginUserLanguageResource.saveFailed + "</font>");
            }
        },
        failure: function () {
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + " </font>】:" + loginUserLanguageResource.contactAdmin);
        }
    });
    return false;
}

function getReportType() {
    var reportType = 0;
    
    var unitClasses = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 1) {
        	unitClasses = record.data.unitClasses;
        	calculateType = record.data.calculateType;
            unitName = record.data.text;
            classes = record.data.classes;
        }
    }
    
    if(unitClasses==0){
    	var tabPanel = Ext.getCmp("ModbusProtocolReportUnitReportConfigPanel_Id");
        if(tabPanel!=undefined){
        	var activeId = tabPanel.getActiveTab().id;
            if (activeId == "ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id") {
                var singleWellReportActiveId = Ext.getCmp("ModbusProtocolReportUnitSingleWellReportTemplatePanel_Id").getActiveTab().id;
                if (singleWellReportActiveId == 'ModbusProtocolReportUnitSingleWellDailyReportTemplatePanel_Id') {
                    reportType = 2;
                } else if (singleWellReportActiveId == 'ModbusProtocolReportUnitSingleWellRangeReportTemplatePanel_Id') {
                    reportType = 0;
                }
            } else if (activeId == "ModbusProtocolReportUnitProductionReportTemplatePanel_Id") {
                reportType = 1;
            }
        }
    }else if(unitClasses==2){
    	var tabPanel = Ext.getCmp("ModbusProtocolReportUnitClasses2ReportConfigPanel_Id");
        if(tabPanel!=undefined){
        	var activeId = tabPanel.getActiveTab().id;
            if (activeId == "ModbusProtocolReportUnitClasses2SingleWellReportTemplatePanel_Id") {
            	 reportType = 0;
            } else if (activeId == "ModbusProtocolReportUnitClasses2ProductionReportTemplatePanel_Id") {
                reportType = 1;
            }
        }
    }
    
    
    
    return reportType;
}



function CreateHydrologicalWellDailyReportTemplateInfoTable() {
    if (hydrologicalWellDailyReportTemplateJspreadsheetHelper != null) {
        hydrologicalWellDailyReportTemplateJspreadsheetHelper.destroy();
        hydrologicalWellDailyReportTemplateJspreadsheetHelper = null;
    }

    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }

    if (Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id")
            .el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getHydrologicalWellReportTemplateData',
        success: function (response) {
            if (Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id").getEl().unmask();
            }
            if (classes == 0) {
                Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id")
                    .setTitle(loginUserLanguageResource.reportTemplate);
            } else {
                Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id")
                    .setTitle(unitName + '/' + loginUserLanguageResource.reportTemplate);
            }
            var result = Ext.JSON.decode(response.responseText);

            hydrologicalWellDailyReportTemplateJspreadsheetHelper =
                HydrologicalWellReportTemplateJspreadsheetHelper.createNew(
                    "ReportUnitClasses1TemplateTableInfoDiv_id",
                    "ReportUnitClasses1TemplateTableInfoContainer",
                    result);
            hydrologicalWellDailyReportTemplateJspreadsheetHelper.createTable();
        },
        failure: function () {
            if (Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses1TemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {}
    });
}

var HydrologicalWellReportTemplateJspreadsheetHelper = {
	    createNew: function (divid, containerid, templateData) {
	        var helper = {};
	        helper.divid = divid;
	        helper.containerid = containerid;
	        helper.sheet = null;
	        helper.templateData = templateData;
	        helper.data = [];
	        helper.colWidths = [];

	        if (loginUserLanguage == 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
	        else if (loginUserLanguage == 'en') helper.colWidths = templateData.columnWidths_en || [];
	        else if (loginUserLanguage == 'ru') helper.colWidths = templateData.columnWidths_ru || [];

	        helper.getColumnName = function (colIndex) {
	            var name = '';
	            var n = colIndex;
	            while (n >= 0) {
	                name = String.fromCharCode((n % 26) + 65) + name;
	                n = Math.floor(n / 26) - 1;
	            }
	            return name;
	        };

	        helper.initData = function () {
	            if (templateData.header != undefined) {
	                for (var i = 0; i < templateData.header.length; i++) {
	                    var titles;
	                    if (loginUserLanguage == 'zh_CN') titles = templateData.header[i].title_zh_CN;
	                    else if (loginUserLanguage == 'en') titles = templateData.header[i].title_en;
	                    else if (loginUserLanguage == 'ru') titles = templateData.header[i].title_ru;

	                    var row = [];
	                    for (var j = 0; j < helper.colWidths.length; j++) {
	                        row.push(titles && titles[j] !== undefined && titles[j] !== null ? titles[j] : '');
	                    }
	                    helper.data.push(row);
	                }
	            }
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < helper.colWidths.length; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        el.style.setProperty('color', '#000000', 'important');
	                        // 内容超出列宽时自动换行，行高随内容自适应
	                        el.style.whiteSpace = 'pre-wrap';
	                        el.style.wordBreak = 'break-word';
	                        el.style.lineHeight = '1.3';

	                        if (templateData.header && templateData.header[r]) {
	                            var tdStyle = templateData.header[r].tdStyle;
	                            if (tdStyle) {
	                                if (tdStyle.fontWeight) el.style.fontWeight = tdStyle.fontWeight;
	                                if (tdStyle.fontSize) el.style.fontSize = tdStyle.fontSize;
	                                if (tdStyle.backgroundColor) el.style.backgroundColor = tdStyle.backgroundColor;
	                                if (tdStyle.textAlign) el.style.textAlign = tdStyle.textAlign;
	                                if (tdStyle.height) el.style.height = tdStyle.height;
	                            }
	                        }
	                    }
	                }
	            }, 100);
	        };

	        // 仅处理宽度按比例铺满，不处理高度
	        helper.resize = function (sheet, width) {
	            if (!sheet || !width) return;
	            var cols = sheet.options.columns;
	            var totalWidth = 0;
	            for (var i = 0; i < cols.length; i++) totalWidth += (cols[i].width || 0);
	            
	            // 如果容器宽度大于原表总宽度，则按比例拉伸
	            if (totalWidth > 0 && width > totalWidth + 2) {
	                var ratio = (width - 2) / totalWidth;
	                for (var i = 0; i < cols.length; i++) {
	                    sheet.setWidth(i, Math.floor((cols[i].width || 0) * ratio));
	                }
	            }
	        };

	        helper.createTable = function () {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            element.style.width = '100%';
	            // 不设置 element.style.height = '100%'

	            var containerWidth = element.parentNode ? element.parentNode.clientWidth : 0;

	            var cols = [];
	            for (var i = 0; i < helper.colWidths.length; i++) {
	                cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
	            }

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableWidth: '100%',
	                // tableHeight 去除，让它随内容自适应高度
	                contextMenu: false,
	                onload: function () {
	                    if (templateData.mergeCells && templateData.mergeCells.length > 0) {
	                        templateData.mergeCells.forEach(function (m) {
	                            var colName = helper.getColumnName(m.col) + (m.row + 1);
	                            var colspan = m.colspan || 1;
	                            var rowspan = m.rowspan || 1;
	                            if (colspan > 1 || rowspan > 1) {
	                                try {
	                                    helper.sheet.setMerge(colName, colspan, rowspan);
	                                } catch (e) {
	                                    console.warn('水文井模板合并失败:', colName, e);
	                                }
	                            }
	                        });
	                    }
	                    try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
	                    helper.applyReadOnlyStyles();
	                    // 初始化时拉伸一次宽度
	                    if (containerWidth > 0) {
	                        helper.resize(helper.sheet, containerWidth);
	                    }
	                },
	                worksheets: [{
	                    data: helper.data, // 仅使用真实数据行
	                    columns: cols,
	                    allowInsertRow: false,
	                    allowInsertColumn: false,
	                    allowDeleteRow: false,
	                    allowDeleteColumn: false,
	                    columnSort: false,
	                    columnResize: true,
	                    rowResize: false,
	                    cells: function (cell, col, row, prop) {
	                        return { readOnly: true };
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	        };

	        helper.destroy = function () {
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };

	        helper.initData();
	        return helper;
	    }
	};

function CreateHydrologicalWellDailyReportConfigItemsInfoTable() {
    if (hydrologicalWellDailyReportContentJspreadsheetHelper != null) {
        hydrologicalWellDailyReportContentJspreadsheetHelper.destroy();
        hydrologicalWellDailyReportContentJspreadsheetHelper = null;
    }

    if (Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id")
            .el.mask(loginUserLanguageResource.updateWait + '...').show();
    }

    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }

    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getHydrologicalWellReportUnitItemsConfigColInfoData',
        success: function (response) {
            if (Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            if (classes == 0) {
                Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id")
                    .setTitle(loginUserLanguageResource.reportContentConfig);
            } else {
                Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id")
                    .setTitle(unitName + '/' + loginUserLanguageResource.reportContentConfig);
            }

            hydrologicalWellDailyReportContentJspreadsheetHelper =
                HydrologicalWellReportContentJspreadsheetHelper.createNew(
                    "ReportUnitClasses1ContentConfigTableInfoDiv_id");
            hydrologicalWellDailyReportContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
            if (Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses1ContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            calculateType: calculateType,
            reportType: 2,
            unitId: unitId,
            classes: classes
        }
    });
}

var HydrologicalWellReportContentJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper._resizeTimer = null;

        helper.to2DArray = function (data) {
            return data.map(function (row) {
                return [
                    row.id || '',
                    row.headerName || '',
                    row.itemName || '',
                    row.unit || '',
                    row.dataSource || '',
                    row.totalType || '',   // 保留在数据中，稍后 hideColumn(5) 隐藏
                    row.showLevel || '',
                    row.prec || '',
                    row.reportCurveConfShowValue || '',
                    row.config || ''
                ];
            });
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 10; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 100);
        };

        // 隐藏 totalType 列（索引 5），保留列索引不变 → config 列 x 仍为 9
        helper.hideTotalTypeColumn = function () {
            if (!helper.sheet) return;
            try {
                if (typeof helper.sheet.hideColumn === 'function') {
                    helper.sheet.hideColumn(5);
                }
            } catch (e) {
                console.warn('隐藏 totalType 列失败:', e);
            }
        };

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                // 第 5 列 totalType 被隐藏（宽度按 0 计算）
                // 可见列宽之和：50+150+150+80+90+80+60 = 660（不含 totalType 120 和 reportCurve 110、config 80）
                var fixedVisibleWidths = 50 + 150 + 150 + 80 + 90 + 80 + 60;
                var availableWidth = containerWidth - fixedVisibleWidths - 5;
                if (availableWidth > 190) {
                    instance.setWidth(8, Math.floor(availableWidth / 2));  // reportCurveConfShowValue
                    instance.setWidth(9, Math.floor(availableWidth / 2));  // config
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    helper.hideTotalTypeColumn();
                    helper.applyReadOnlyStyles();
                },
                worksheets: [{
                    rowHeaders: false,
                    data: helper.to2DArray(data),
                    columns: [
                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, align: 'center', readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.fiedName, width: 150, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.dataSource, width: 90, readOnly: true },
                        // 第 5 列 totalType，保留但 hideColumn(5) 隐藏
                        { type: 'text', title: loginUserLanguageResource.totalType, width: 120, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.showLevel, width: 80, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.prec, width: 60, readOnly: true },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.reportCurve,
                            width: 110,
                            readOnly: true,
                            render: function (td, value) {
                                if (value != null && value !== '') {
                                    var arr = String(value).split(';');
                                    if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
                                }
                            }
                        },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.config,
                            width: 80,
                            readOnly: true,
                            render: function (td, value, x, y) {
                                var valStr = value == null ? '' : String(value);
                                td.innerHTML = "<a href='javascript:void(0)' onclick=\"reportUnitContentConfig(" + y + "," + x + ",'" + valStr + "')\" style='color:#0066cc; text-decoration:underline; cursor:pointer;'>" + loginUserLanguageResource.config + "...</a>";
                                td.style.textAlign = 'center';
                            }
                        }
                    ],
                    minDimensions: [10, Math.max(data.length, 20)],
                    defaultRowHeight: 23,
                    freezeColumns: 2,   // 固定前 2 列
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: true, columnResize: true, rowResize: true,
                    cells: function (cell, col, row, prop) {
                        return { readOnly: true };
                    }
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            helper.hideTotalTypeColumn();
            helper.applyReadOnlyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
        return helper;
    }
};

function CreateClasses2ReportTemplateInfoTable() {
	var tabPanel=Ext.getCmp("ModbusProtocolReportUnitClasses2ReportConfigPanel_Id");
	var activeId = tabPanel.getActiveTab().id;
	if(activeId=='ModbusProtocolReportUnitClasses2SingleWellReportTemplatePanel_Id'){
		CreateClasses2SingleWellRangeReportTemplateInfoTable();
	}else if(activeId=='ModbusProtocolReportUnitClasses2ProductionReportTemplatePanel_Id'){
		CreateClasses2ProductionDailyReportTemplateInfoTable();
	}
}

function CreateClasses2SingleWellRangeReportTemplateInfoTable() {
    if (singleWellRangeClasses2ReportTemplateJspreadsheetHelper != null) {
        singleWellRangeClasses2ReportTemplateJspreadsheetHelper.destroy();
        singleWellRangeClasses2ReportTemplateJspreadsheetHelper = null;
    }
    
    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }
    
    if (Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getClasses2ReportTemplateData',
        success: function (response) {
            if (Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id").getEl().unmask();
            }
            if (classes == 0) {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id").setTitle(loginUserLanguageResource.reportTemplate);
            } else {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id").setTitle(unitName + '/' + loginUserLanguageResource.reportTemplate);
            }
            var result = Ext.JSON.decode(response.responseText);
            
            singleWellRangeClasses2ReportTemplateJspreadsheetHelper = 
                SingleWellRangeClasses2ReportTemplateJspreadsheetHelper.createNew(
                    "ReportUnitClasses2SingleWellRangeReportTemplateTableInfoDiv_id", 
                    "ReportUnitClasses2SingleWellRangeReportTemplateTableInfoContainer", 
                    result);
            singleWellRangeClasses2ReportTemplateJspreadsheetHelper.createTable();
        },
        failure: function () {
            if (Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            classes: classes,
            unitId: unitId,
            reportType: 0
        }
    });
}

var SingleWellRangeClasses2ReportTemplateJspreadsheetHelper = {
    createNew: function (divid, containerid, templateData) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.templateData = templateData;
        helper.data = [];
        helper.colWidths = [];
        helper.hiddenColumns = templateData.hiddenColumns || [];

        if (loginUserLanguage == 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
        else if (loginUserLanguage == 'en') helper.colWidths = templateData.columnWidths_en || [];
        else if (loginUserLanguage == 'ru') helper.colWidths = templateData.columnWidths_ru || [];

        helper.getColumnName = function (colIndex) {
            var name = '';
            var n = colIndex;
            while (n >= 0) {
                name = String.fromCharCode((n % 26) + 65) + name;
                n = Math.floor(n / 26) - 1;
            }
            return name;
        };

        helper.initData = function () {
            if (templateData.header != undefined) {
                for (var i = 0; i < templateData.header.length; i++) {
                    var titles;
                    if (loginUserLanguage == 'zh_CN') titles = templateData.header[i].title_zh_CN;
                    else if (loginUserLanguage == 'en') titles = templateData.header[i].title_en;
                    else if (loginUserLanguage == 'ru') titles = templateData.header[i].title_ru;

                    var row = [];
                    for (var j = 0; j < helper.colWidths.length; j++) {
                        row.push(titles && titles[j] !== undefined && titles[j] !== null ? titles[j] : '');
                    }
                    helper.data.push(row);
                }
            }
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.colWidths.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        // 内容超出列宽时自动换行，行高随内容自适应
                        el.style.whiteSpace = 'pre-wrap';
                        el.style.wordBreak = 'break-word';
                        el.style.lineHeight = '1.3';
                        if (templateData.header && templateData.header[r]) {
                            var tdStyle = templateData.header[r].tdStyle;
                            if (tdStyle) {
                                if (tdStyle.fontWeight) el.style.fontWeight = tdStyle.fontWeight;
                                if (tdStyle.fontSize) el.style.fontSize = tdStyle.fontSize;
                                if (tdStyle.backgroundColor) el.style.backgroundColor = tdStyle.backgroundColor;
                                if (tdStyle.textAlign) el.style.textAlign = tdStyle.textAlign;
                                if (tdStyle.height) el.style.height = tdStyle.height;
                            }
                        }
                    }
                }
            }, 100);
        };

        // 宽度按比例铺满（排除隐藏列）
        helper.resize = function (sheet, width) {
            if (!sheet || !width) return;
            var cols = sheet.options.columns;
            var hiddenSet = {};
            for (var k = 0; k < helper.hiddenColumns.length; k++) hiddenSet[helper.hiddenColumns[k]] = true;

            var visibleTotalWidth = 0;
            for (var i = 0; i < cols.length; i++) {
                if (!hiddenSet[i]) visibleTotalWidth += (cols[i].width || 0);
            }
            
            if (visibleTotalWidth > 0 && width > visibleTotalWidth + 2) {
                var ratio = (width - 2) / visibleTotalWidth;
                for (var i = 0; i < cols.length; i++) {
                    if (!hiddenSet[i]) {
                        sheet.setWidth(i, Math.floor((cols[i].width || 0) * ratio));
                    }
                }
            }
        };

        helper.createTable = function () {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            element.style.width = '100%';
            var containerWidth = element.parentNode ? element.parentNode.clientWidth : 0;

            var cols = [];
            for (var i = 0; i < helper.colWidths.length; i++) {
                cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    // 隐藏指定列
                    for (var k = 0; k < helper.hiddenColumns.length; k++) {
                        try { helper.sheet.hideColumn(helper.hiddenColumns[k]); } catch(e){}
                    }
                    // 合并单元格
                    if (templateData.mergeCells && templateData.mergeCells.length > 0) {
                        templateData.mergeCells.forEach(function (m) {
                            var colName = helper.getColumnName(m.col) + (m.row + 1);
                            var colspan = m.colspan || 1;
                            var rowspan = m.rowspan || 1;
                            if (colspan > 1 || rowspan > 1) {
                                try { helper.sheet.setMerge(colName, colspan, rowspan); } catch (e) {}
                            }
                        });
                    }
                    try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
                    helper.applyReadOnlyStyles();
                    if (containerWidth > 0) helper.resize(helper.sheet, containerWidth);
                },
                worksheets: [{
                    data: helper.data,
                    columns: cols,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: false, columnResize: true, rowResize: false,
                    cells: function (cell, col, row, prop) { return { readOnly: true }; }
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.destroy = function () {
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };

        helper.initData();
        return helper;
    }
};

function CreateClasses2ProductionDailyReportTemplateInfoTable() {
    if (productionReportTemplateClasses2JspreadsheetHelper != null) {
        productionReportTemplateClasses2JspreadsheetHelper.destroy();
        productionReportTemplateClasses2JspreadsheetHelper = null;
    }
    
    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }
    
    if (Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getClasses2ReportTemplateData',
        success: function (response) {
            if (Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id").getEl().unmask();
            }
            if (classes == 0) {
                Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id").setTitle(loginUserLanguageResource.reportTemplate);
            } else {
                Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id").setTitle(unitName + '/' + loginUserLanguageResource.reportTemplate);
            }
            var result = Ext.JSON.decode(response.responseText);
            
            productionReportTemplateClasses2JspreadsheetHelper = 
                ProductionReportTemplateClasses2JspreadsheetHelper.createNew(
                    "ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoDiv_id", 
                    "ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoContainer", 
                    result);
            productionReportTemplateClasses2JspreadsheetHelper.createTable();
        },
        failure: function () {
            if (Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolReportUnitClasses2ProductionTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            classes: classes,
            unitId: unitId,
            reportType: 1
        }
    });
}

var ProductionReportTemplateClasses2JspreadsheetHelper = {
    createNew: function (divid, containerid, templateData) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.templateData = templateData;
        helper.data = [];
        helper.colWidths = [];
        helper.hiddenColumns = templateData.hiddenColumns || [];

        if (loginUserLanguage == 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
        else if (loginUserLanguage == 'en') helper.colWidths = templateData.columnWidths_en || [];
        else if (loginUserLanguage == 'ru') helper.colWidths = templateData.columnWidths_ru || [];

        helper.getColumnName = function (colIndex) {
            var name = '';
            var n = colIndex;
            while (n >= 0) {
                name = String.fromCharCode((n % 26) + 65) + name;
                n = Math.floor(n / 26) - 1;
            }
            return name;
        };

        helper.initData = function () {
            if (templateData.header != undefined) {
                for (var i = 0; i < templateData.header.length; i++) {
                    var titles;
                    if (loginUserLanguage == 'zh_CN') titles = templateData.header[i].title_zh_CN;
                    else if (loginUserLanguage == 'en') titles = templateData.header[i].title_en;
                    else if (loginUserLanguage == 'ru') titles = templateData.header[i].title_ru;

                    var row = [];
                    for (var j = 0; j < helper.colWidths.length; j++) {
                        row.push(titles && titles[j] !== undefined && titles[j] !== null ? titles[j] : '');
                    }
                    helper.data.push(row);
                }
            }
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.colWidths.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        // 内容超出列宽时自动换行，行高随内容自适应
                        el.style.whiteSpace = 'pre-wrap';
                        el.style.wordBreak = 'break-word';
                        el.style.lineHeight = '1.3';
                        if (templateData.header && templateData.header[r]) {
                            var tdStyle = templateData.header[r].tdStyle;
                            if (tdStyle) {
                                if (tdStyle.fontWeight) el.style.fontWeight = tdStyle.fontWeight;
                                if (tdStyle.fontSize) el.style.fontSize = tdStyle.fontSize;
                                if (tdStyle.backgroundColor) el.style.backgroundColor = tdStyle.backgroundColor;
                                if (tdStyle.textAlign) el.style.textAlign = tdStyle.textAlign;
                                if (tdStyle.height) el.style.height = tdStyle.height;
                            }
                        }
                    }
                }
            }, 100);
        };

        // 宽度按比例铺满（排除隐藏列）
        helper.resize = function (sheet, width) {
            if (!sheet || !width) return;
            var cols = sheet.options.columns;
            var hiddenSet = {};
            for (var k = 0; k < helper.hiddenColumns.length; k++) hiddenSet[helper.hiddenColumns[k]] = true;

            var visibleTotalWidth = 0;
            for (var i = 0; i < cols.length; i++) {
                if (!hiddenSet[i]) visibleTotalWidth += (cols[i].width || 0);
            }
            
            if (visibleTotalWidth > 0 && width > visibleTotalWidth + 2) {
                var ratio = (width - 2) / visibleTotalWidth;
                for (var i = 0; i < cols.length; i++) {
                    if (!hiddenSet[i]) {
                        sheet.setWidth(i, Math.floor((cols[i].width || 0) * ratio));
                    }
                }
            }
        };

        helper.createTable = function () {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            element.style.width = '100%';
            var containerWidth = element.parentNode ? element.parentNode.clientWidth : 0;

            var cols = [];
            for (var i = 0; i < helper.colWidths.length; i++) {
                cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    // 隐藏指定列
                    for (var k = 0; k < helper.hiddenColumns.length; k++) {
                        try { helper.sheet.hideColumn(helper.hiddenColumns[k]); } catch(e){}
                    }
                    // 合并单元格
                    if (templateData.mergeCells && templateData.mergeCells.length > 0) {
                        templateData.mergeCells.forEach(function (m) {
                            var colName = helper.getColumnName(m.col) + (m.row + 1);
                            var colspan = m.colspan || 1;
                            var rowspan = m.rowspan || 1;
                            if (colspan > 1 || rowspan > 1) {
                                try { helper.sheet.setMerge(colName, colspan, rowspan); } catch (e) {}
                            }
                        });
                    }
                    try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
                    helper.applyReadOnlyStyles();
                    if (containerWidth > 0) helper.resize(helper.sheet, containerWidth);
                },
                worksheets: [{
                    data: helper.data,
                    columns: cols,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: false, columnResize: true, rowResize: false,
                    cells: function (cell, col, row, prop) { return { readOnly: true }; }
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.destroy = function () {
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };

        helper.initData();
        return helper;
    }
};

function CreateClasses2ReportContentInfoTable() {
	var tabPanel=Ext.getCmp("ModbusProtocolReportUnitClasses2ReportConfigPanel_Id");
	var activeId = tabPanel.getActiveTab().id;
	if(activeId=='ModbusProtocolReportUnitClasses2SingleWellReportTemplatePanel_Id'){
		CreateClasses2SingleWellRangeReportContentInfoTable();
	}else if(activeId=='ModbusProtocolReportUnitClasses2ProductionReportTemplatePanel_Id'){
		CreateClasses2ProductionDailyReportContentInfoTable();
	}
}

function CreateClasses2SingleWellRangeReportContentInfoTable() {
    if (singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper != null) {
        singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.destroy();
        singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper = null;
    }
    if (Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }

    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 0) {
            if (isNotVal(record.data.children) && record.data.children.length > 0) {
                unitId = record.data.children[0].id;
            }
        } else if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }

    var templateCode = "";

    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            if (classes == 0) {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id").setTitle(loginUserLanguageResource.deviceDailyReportContentConfig);
            } else {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id").setTitle(unitName + '/' + loginUserLanguageResource.deviceDailyReportContentConfig);
            }
            
            singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper = 
                SingleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.createNew(
                    "ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoDiv_id");
            // 将模板信息（含隐藏行配置）传给 content helper
            singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.templateData = result.template;
            singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
            if (Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitClasses2SingleWellRangeReportContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            calculateType: calculateType,
            reportType: 0,
            unitId: unitId,
            templateCode: templateCode,
            classes: classes,
            unitClasses: 2
        }
    });
}

var SingleWellRangeClasses2ReportTemplateContentJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.templateData = null;
        helper._resizeTimer = null;

        helper.to2DArray = function (data) {
            return data.map(function (row) {
                return [
                    row.id || '', row.headerName || '', row.itemName || '', row.unit || '',
                    row.dataSource || '', row.totalType || '', row.showLevel || '', row.prec || '',
                    row.reportCurveConfShowValue || '', row.config || ''
                ];
            });
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 10; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 100);
        };

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                var fixedWidths = 50 + 150 + 150 + 80 + 90 + 120 + 80 + 60;
                var availableWidth = containerWidth - fixedWidths - 20;
                if (availableWidth > 190) {
                    instance.setWidth(8, Math.floor(availableWidth / 2));
                    instance.setWidth(9, Math.floor(availableWidth / 2));
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            element.style.width = '100%';
            element.style.height = '100%';

            var containerWidth = element.parentNode ? element.parentNode.clientWidth : 0;
            var containerHeight = element.parentNode ? element.parentNode.clientHeight : 0;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, 
                tableHeight: '100%', 
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    // 隐藏行处理：兼容原代码用 templateData.hiddenColumns 当作 hiddenRows 的写法
                    if (helper.templateData && helper.templateData.hiddenColumns) {
                        for (var i = 0; i < helper.templateData.hiddenColumns.length; i++) {
                            try { helper.sheet.hideRow(helper.templateData.hiddenColumns[i]); } catch (e) {}
                        }
                    }
                    helper.applyReadOnlyStyles();
                    if (containerHeight > 0) {
                        // 如果希望内容表高度铺满，取消注释下一行
                        // helper.sheet.setHeight(containerHeight - 2); 
                    }
                    if (containerWidth > 0) {
                        helper.resizeColumnsToFit(helper.sheet, containerWidth);
                    }
                },
                worksheets: [{
                    rowHeaders: false,
                    data: helper.to2DArray(data),
                    columns: [
                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, align: 'center', readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.fiedName, width: 150, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.dataSource, width: 90, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.totalType, width: 120, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.showLevel, width: 80, readOnly: true },
                        { type: 'text', title: loginUserLanguageResource.prec, width: 60, readOnly: true },
                        {
                            type: 'text', title: loginUserLanguageResource.reportCurve, width: 110, readOnly: true,
                            render: function (td, value) {
                                if (value != null && value !== '') {
                                    var arr = String(value).split(';');
                                    if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
                                }
                            }
                        },
                        {
                            type: 'text', title: loginUserLanguageResource.config, width: 80, readOnly: true,
                            render: function (td, value, x, y) {
                                var valStr = value == null ? '' : String(value);
                                td.innerHTML = "<a href='javascript:void(0)' onclick=\"reportUnitContentConfig(" + y + "," + x + ",'" + valStr + "')\" style='color:#0066cc; text-decoration:underline; cursor:pointer;'>" + loginUserLanguageResource.config + "...</a>";
                                td.style.textAlign = 'center';
                            }
                        }
                    ],
                    minDimensions: [10, Math.max(data.length, 20)],
                    defaultRowHeight: 23,
                    freezeColumns: 2,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: true, columnResize: true, rowResize: true,
                    cells: function (cell, col, row, prop) { return { readOnly: true }; }
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
        return helper;
    }
};

function CreateClasses2ProductionDailyReportContentInfoTable(calculateType, unitId, unitName, classes) {
    if (productionReportTemplateClasses2ContentJspreadsheetHelper != null) {
        productionReportTemplateClasses2ContentJspreadsheetHelper.destroy();
        productionReportTemplateClasses2ContentJspreadsheetHelper = null;
    }
    if (Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    
    var calculateType = 0;
    var unitId = 0;
    var unitName = '';
    var classes = 0;
    var reportUnitConfigTreeSelection = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection();
    if (reportUnitConfigTreeSelection.length > 0) {
        var record = reportUnitConfigTreeSelection[0];
        if (record.data.classes == 0) {
            if (isNotVal(record.data.children) && record.data.children.length > 0) {
                unitId = record.data.children[0].id;
            }
        } else if (record.data.classes == 1) {
            unitId = record.data.id;
        }
        calculateType = record.data.calculateType;
        unitName = record.data.text;
        classes = record.data.classes;
    }

    var templateCode = "";
    
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            if (classes == 0) {
                Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id").setTitle(loginUserLanguageResource.areaDailyReportContentConfig);
            } else {
                Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id").setTitle(unitName + '/' + loginUserLanguageResource.areaDailyReportContentConfig);
            }
            
            productionReportTemplateClasses2ContentJspreadsheetHelper = 
                ProductionReportTemplateClasses2ContentJspreadsheetHelper.createNew(
                    "ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoDiv_id");
            // 传入 template 用于处理隐藏行
            productionReportTemplateClasses2ContentJspreadsheetHelper.templateData = result.template;
            productionReportTemplateClasses2ContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
            if (Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("ModbusProtocolProductionReportUnitClasses2ContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            calculateType: calculateType,
            reportType: 1,
            unitId: unitId,
            templateCode: templateCode,
            classes: classes,
            unitClasses: 2
        }
    });
}

var ProductionReportTemplateClasses2ContentJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.templateData = null;
        helper._resizeTimer = null;

        helper.to2DArray = function (data) {
            return data.map(function (row) {
                return [
                    row.id || '',
                    row.headerName || '',
                    row.itemName || '',
                    row.unit || '',
                    row.dataSource || '',
                    row.totalType || '',
                    row.showLevel || '',
                    row.prec || '',
                    row.sumSign || false,
                    row.averageSign || false,
                    row.reportCurveConfShowValue || '',
                    row.curveStatType || '',
                    row.config || ''
                ];
            });
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < 13; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 100);
        };

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                // 前 10 列固定宽度
                // 50+150+150+60+90+120+80+60+50+50 = 860
                var fixedWidths = 860;
                var availableWidth = containerWidth - fixedWidths - 20;
                if (availableWidth > 280) {
                    var avg = Math.floor(availableWidth / 3);
                    instance.setWidth(10, avg); // reportCurveConfShowValue
                    instance.setWidth(11, avg); // curveStatType
                    instance.setWidth(12, avg); // config
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            element.style.width = '100%';
            element.style.height = '100%';

            var containerWidth = element.parentNode ? element.parentNode.clientWidth : 0;
            var containerHeight = element.parentNode ? element.parentNode.clientHeight : 0;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, 
                tableHeight: '100%', 
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    // 隐藏行处理
                    if (helper.templateData && helper.templateData.hiddenColumns) {
                        for (var i = 0; i < helper.templateData.hiddenColumns.length; i++) {
                            try { helper.sheet.hideRow(helper.templateData.hiddenColumns[i]); } catch (e) {}
                        }
                    }
                    helper.applyReadOnlyStyles();
                    if (containerHeight > 0) {
                        helper.sheet.setHeight(containerHeight - 2);
                    }
                    if (containerWidth > 0) {
                        helper.resizeColumnsToFit(helper.sheet, containerWidth);
                    }
                },
                worksheets: [{
                    rowHeaders: false,
                    data: helper.to2DArray(data),
                    columns: [
                        { type: 'text',     title: loginUserLanguageResource.idx,            width: 50,  align: 'center', readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.fiedName,       width: 150, readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.dataColumn,     width: 150, readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.unit,           width: 60,  readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.dataSource,     width: 90,  readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.totalType,      width: 120, readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.showLevel,      width: 80,  readOnly: true },
                        { type: 'text',     title: loginUserLanguageResource.prec,           width: 60,  readOnly: true },
                        { type: 'checkbox', title: loginUserLanguageResource.sumSign,        width: 50,  readOnly: true },
                        { type: 'checkbox', title: loginUserLanguageResource.averageSign,    width: 50,  readOnly: true },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.reportCurve,
                            width: 110,
                            readOnly: true,
                            render: function (td, value) {
                                if (value != null && value !== '') {
                                    var arr = String(value).split(';');
                                    if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
                                }
                            }
                        },
                        {
                            type: 'dropdown',
                            title: loginUserLanguageResource.curveStatType,
                            width: 110,
                            readOnly: true,
                            source: [
                                loginUserLanguageResource.curveStatType_sum,
                                loginUserLanguageResource.curveStatType_avg
                            ]
                        },
                        {
                            type: 'text',
                            title: loginUserLanguageResource.config,
                            width: 60,
                            readOnly: true,
                            render: function (td, value, x, y) {
                                var valStr = value == null ? '' : String(value);
                                td.innerHTML = "<a href='javascript:void(0)' onclick=\"reportUnitContentConfig(" + y + "," + x + ",'" + valStr + "')\" style='color:#0066cc; text-decoration:underline; cursor:pointer;'>" + loginUserLanguageResource.config + "...</a>";
                                td.style.textAlign = 'center';
                            }
                        }
                    ],
                    minDimensions: [13, Math.max(data.length, 20)],
                    defaultRowHeight: 23,
                    freezeColumns: 2,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: true, columnResize: true, rowResize: true,
                    cells: function (cell, col, row, prop) { return { readOnly: true }; }
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
        return helper;
    }
};