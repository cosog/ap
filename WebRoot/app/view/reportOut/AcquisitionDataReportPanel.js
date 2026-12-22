var singleWellAcquisitionDataReportJspreadsheetHelper=null;
var productionAcquisitionDataReportJspreadsheetHelper=null;
Ext.define("AP.view.reportOut.AcquisitionDataReportPanel", {
    extend: 'Ext.panel.Panel',
    alias: 'widget.AcquisitionDataReportPanel',
    layout: 'fit',
    id: 'AcquisitionDataReportPanel_Id',
    border: false,
    initComponent: function () {
    	var me = this;
    	
    	var deviceCombStore = new Ext.data.JsonStore({
        	pageSize:defaultWellComboxSize,
            fields: [{
                name: "boxkey",
                type: "string"
            }, {
                name: "boxval",
                type: "string"
            }],
            proxy: {
            	url: context + '/reportDataMamagerController/loadAcquisitionDataReportDeviceComboxList',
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
                    var deviceName = Ext.getCmp('AcquisitionDataReportPanelDeviceListCombo_Id').getValue();
                    var new_params = {
                        orgId: leftOrg_Id,
                        deviceName: deviceName
                    };
                    Ext.apply(store.proxy.extraParams,new_params);
                }
            }
        });
        
        var deviceCombo = Ext.create(
                'Ext.form.field.ComboBox', {
                    fieldLabel: loginUserLanguageResource.deviceName,
                    id: "AcquisitionDataReportPanelDeviceListCombo_Id",
                    labelWidth: getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage),
                    width: (getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage)+110),
                    labelAlign: 'left',
                    queryMode: 'remote',
                    typeAhead: true,
                    store: deviceCombStore,
                    autoSelect: false,
                    editable: true,
                    triggerAction: 'all',
                    displayField: "boxval",
                    valueField: "boxkey",
                    pageSize:comboxPagingStatus,
                    minChars:0,
                    emptyText: '--'+loginUserLanguageResource.all+'--',
                    blankText: '--'+loginUserLanguageResource.all+'--',
                    listeners: {
                        expand: function (sm, selections) {
                            deviceCombo.getStore().loadPage(1); // 加载井下拉框的store
                        },
                        select: function (combo, record, index) {
                        	Ext.getCmp("SingleWellAcquisitionDataReportDeviceListSelectRow_Id").setValue(-1);
                        	Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getStore().load();
                        }
                    }
                });
    	
    	
    	
    	Ext.apply(me, {
        	items: [{
        		xtype: 'tabpanel',
        		id:"AcquisitionDataReportTabPanel",
        		activeTab: 0,
        		border: false,
        		tabPosition: 'left',
        		items: [{
    				title: loginUserLanguageResource.singleDeviceReport,
    				id:'SingleWellAcquisitionDataReportTabPanel_Id',
    				iconCls: 'check3',
    				tbar: [{
    	                xtype: 'button',
    	                text: loginUserLanguageResource.refresh,
    	                iconCls: 'note-refresh',
    	                hidden:false,
    	                handler: function (v, o) {
    	                	var gridPanel = Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id");
    	        			if (isNotVal(gridPanel)) {
    	        				gridPanel.getStore().load();
    	        			}else{
    	        				Ext.create('AP.store.reportOut.SingleWellAcquisitionDataReportWellListStore');
    	        			}
    	                }
    	    		},'-',deviceCombo,'-', {
    	                xtype: 'datefield',
    	                anchor: '100%',
    	                fieldLabel: loginUserLanguageResource.date,
    	                labelWidth: getLabelWidth(loginUserLanguageResource.date,loginUserLanguage),
    	                width: (getLabelWidth(loginUserLanguageResource.date,loginUserLanguage)+100),
    	                format: 'Y-m-d',
    	                editable:false,
    	                id: 'SingleWellAcquisitionDataReportStartDate_Id',
    	                listeners: {
    	                	select: function (combo, record, index) {
//    	                        try {
//    	                        	CreateSingleWellAcquisitionDataReportTable();
//    	                        	CreateSingleWellAcquisitionDataReportCurve();
//    	                        } catch (ex) {
//    	                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.dataQueryFailure);
//    	                        }
    	                    }
    	                }
    	            },{
    	                xtype: 'datefield',
    	                anchor: '100%',
    	                hidden: false,
    	                fieldLabel: loginUserLanguageResource.timeTo,
    	                labelWidth: getLabelWidth(loginUserLanguageResource.timeTo,loginUserLanguage),
    	                width: getLabelWidth(loginUserLanguageResource.timeTo,loginUserLanguage)+95,
    	                format: 'Y-m-d',
    	                editable:false,
    	                id: 'SingleWellAcquisitionDataReportEndDate_Id',
    	                value: new Date(),
    	                listeners: {
    	                	select: function (combo, record, index) {
//    	                        try {
//    	                        	CreateSingleWellAcquisitionDataReportTable();
//    	                        	CreateSingleWellAcquisitionDataReportCurve();
//    	                        } catch (ex) {
//    	                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.dataQueryFailure);
//    	                        }
    	                    }
    	                }
    	            },'-',{
    	                xtype: 'button',
    	                text: loginUserLanguageResource.search,
    	                iconCls: 'search',
    	                hidden:false,
    	                handler: function (v, o) {
    	                	CreateSingleWellAcquisitionDataReportTable();
    	                	CreateSingleWellAcquisitionDataReportCurve();
    	                }
    	    		},'-',{
    	                xtype: 'button',
    	                text: loginUserLanguageResource.bulkExportData,
    	                iconCls: 'export',
    	                handler: function (v, o) {
    	                	batchExportSingleWellAcquisitionDataReportData();
    	                }
    	            },'->',{
                        xtype: 'button',
                        text: loginUserLanguageResource.comparativeAnalysis,
                        iconCls: 'wellboreTrajectory',
                        hidden: !showComparativeAnalysis,
                        handler: function (v, o) {
                        	var ComparativeAnalysisWindow = Ext.create("AP.view.reportOut.DailyDataComparativeAnalysisWindow");
                        	ComparativeAnalysisWindow.show();
                		}
            		},{
    	            	id: 'SingleWellAcquisitionDataReportDeviceListSelectRow_Id',
    	            	xtype: 'textfield',
    	                value: -1,
    	                hidden: true
    	             }],
    	            layout: 'border',
    	            border: false,
    	            items: [{
    	            	region: 'west',
    	            	width: '20%',
    	            	title: loginUserLanguageResource.deviceList,
    	            	id: 'SingleWellAcquisitionDataReportWellListPanel_Id',
    	            	collapsible: true, // 是否可折叠
    	                collapsed:false,//是否折叠
    	                split: true, // 竖折叠条
    	            	layout: "fit"
    	            },{
    	            	region: 'center',
    	            	layout:'border',
                    	border: false,
                    	items:[{
                    		region:'north',
                    		height:'50%',
                    		layout:'fit',
                    		title:loginUserLanguageResource.reportCurve,
                    		collapsible: true, // 是否可折叠
                            collapsed:false,//是否折叠
                            split: true, // 竖折叠条
                            id:'SingleWellAcquisitionDataReportCurvePanel_id',
                            autoScroll: true,
                            items:[{
                            	layout: 'fit',
                                minHeight: otherCardMinHeight,   // 图表最小可视高度
                                autoScroll: false,                // 禁止内部滚动
                                border: false,html: '<div id="SingleWellAcquisitionDataReportCurveDiv_Id" style="width:100%;height:100%;"></div>',
                                listeners: {
                                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                                        if ($("#SingleWellAcquisitionDataReportCurveDiv_Id").highcharts() != undefined) {
                                        	highchartsResize("SingleWellAcquisitionDataReportCurveDiv_Id");
                                        }
                                    }
                                }
                            }]
                    	},{
                    		region: 'center',
                    		title:loginUserLanguageResource.reportData,
                            layout: "fit",
                            autoScroll: true,
                        	scrollable: true,
                        	id:'SingleWellAcquisitionDataReportPanel_id',
                        	tbar:['->',{
                                xtype: 'button',
                                text: loginUserLanguageResource.exportData,
                                iconCls: 'export',
                                handler: function (v, o) {
                                	ExportSingleWellAcquisitionDataReportData();
                                }
                            },'-',{
                                xtype: 'button',
                                text: loginUserLanguageResource.save,
                                iconCls: 'save',
                                disabled: loginUserRoleReportEdit!=1,
                                handler: function (v, o) {
                                	singleWellAcquisitionDataReportJspreadsheetHelper.saveData();
                                }
                            },'-', {
                                id: 'SingleWellAcquisitionDataReportTotalCount_Id',
                                xtype: 'component',
                                tpl: loginUserLanguageResource.totalCount + ': {count}',
                                style: 'margin-right:15px'
                            }],
                            html:'<div class="SingleWellAcquisitionDataReportContainer" style="width:100%;height:100%;"><div class="con" id="SingleWellAcquisitionDataReportDiv_id"></div></div>',
                            listeners: {
                            	resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            		if(singleWellAcquisitionDataReportJspreadsheetHelper!=null && singleWellAcquisitionDataReportJspreadsheetHelper.sheet!=null){
                            			singleWellAcquisitionDataReportJspreadsheetHelper.fitColumns(width);
                            		}
                            	}
                            }
                    	}]
    	            }]
    			},{
    				title: loginUserLanguageResource.areaReport,
    				id:'ProductionAcquisitionDataReportTabPanel_Id',
    				layout: "border",
    				border: false,
    				tbar: [{
    	                xtype: 'button',
    	                text: loginUserLanguageResource.refresh,
    	                iconCls: 'note-refresh',
    	                hidden:false,
    	                handler: function (v, o) {
    	                	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setValue("");
                        	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setRawValue("");
                        	CreateProductionAcquisitionDataReportTable();
                        	CreateProductionAcquisitionDataReportCurve();
    	                }
    	    		},'-', {
    	                xtype: 'datefield',
    	                anchor: '100%',
    	                fieldLabel: loginUserLanguageResource.date,
    	                labelWidth: getLabelWidth(loginUserLanguageResource.date,loginUserLanguage),
    	                width: (getLabelWidth(loginUserLanguageResource.date,loginUserLanguage)+100),
    	                format: 'Y-m-d',
    	                editable:false,
    	                id: 'ProductionAcquisitionDataReportStartDate_Id',
//    	                value: new Date(),
    	                listeners: {
    	                	select: function (combo, record, index) {
//    	                        try {
//    	                        	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setValue("");
//    	                        	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setRawValue("");
//    	                        	CreateProductionAcquisitionDataReportTable();
//    	                        	CreateProductionAcquisitionDataReportCurve();
//    	                        } catch (ex) {
//    	                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.dataQueryFailure);
//    	                        }
    	                    }
    	                }
    	            },{
    	                xtype: 'datefield',
    	                anchor: '100%',
    	                hidden: false,
    	                fieldLabel: loginUserLanguageResource.timeTo,
    	                labelWidth: getLabelWidth(loginUserLanguageResource.timeTo,loginUserLanguage),
    	                width: getLabelWidth(loginUserLanguageResource.timeTo,loginUserLanguage)+95,
    	                format: 'Y-m-d',
    	                editable:false,
    	                id: 'ProductionAcquisitionDataReportEndDate_Id',
    	                value: new Date(),
    	                listeners: {
    	                	select: function (combo, record, index) {
//    	                        try {
//    	                        	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setValue("");
//    	                        	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setRawValue("");
//    	                        	CreateProductionAcquisitionDataReportTable();
//    	                        	CreateProductionAcquisitionDataReportCurve();
//    	                        } catch (ex) {
//    	                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.dataQueryFailure);
//    	                        }
    	                    }
    	                }
    	            },'-',{
    	                xtype: 'button',
    	                text: loginUserLanguageResource.search,
    	                iconCls: 'search',
    	                hidden:false,
    	                handler: function (v, o) {
    	                	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setValue("");
    	                	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setRawValue("");
    	                	CreateProductionAcquisitionDataReportTable();
    	                	CreateProductionAcquisitionDataReportCurve();
    	                }
    	    		},{
    	            	id: 'ProductionAcquisitionDataReportInstanceListSelectRow_Id',
    	            	xtype: 'textfield',
    	                value: -1,
    	                hidden: true
    	            }],
    	            items:[{
                		region:'north',
                		height:'50%',
                		layout:'fit',
                		title:loginUserLanguageResource.reportCurve,
                		collapsible: true, // 是否可折叠
                        collapsed:false,//是否折叠
                        split: true, // 竖折叠条
                        border: false,
                        id:'ProductionAcquisitionDataReportCurvePanel_id',
                        autoScroll: true,
                        items:[{
                        	layout: 'fit',
                            minHeight: otherCardMinHeight,   // 图表最小可视高度
                            autoScroll: false,                // 禁止内部滚动
                            border: false,
                            html: '<div id="ProductionAcquisitionDataReportCurveDiv_Id" style="width:100%;height:100%;"></div>',
                            listeners: {
                                resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                                    if ($("#ProductionAcquisitionDataReportCurveDiv_Id").highcharts() != undefined) {
                                    	highchartsResize("ProductionAcquisitionDataReportCurveDiv_Id");
                                    }
                                }
                            }
                        }]
                	},{
                		region: 'center',
                		title:loginUserLanguageResource.reportData,
                        layout: "fit",
                        autoScroll: true,
                    	scrollable: true,
                    	id:'ProductionAcquisitionDataReportPanel_id',
                        border: false,
                        tbar:[{
                            xtype: 'button',
                            text: loginUserLanguageResource.forward,
                            iconCls: 'forward',
                            id:'ProductionAcquisitionDataReportForwardBtn_Id',
                            handler: function (v, o) {
                            	var str = Ext.getCmp("ProductionAcquisitionDataReportDate_Id").rawValue;
                            	var startDate = new Date(Date.parse(str .replace(/-/g, '/')));
                            	var day=-1;
                            	var value = startDate.getTime();
                            	value += day * (24 * 3600 * 1000);
                            	var endDate = new Date(value);
                            	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setValue(endDate);
                            	CreateProductionAcquisitionDataReportTable();
                            }
                        },'-',{
                            xtype: 'datefield',
                            anchor: '100%',
                            hidden: false,
                            editable:false,
                            readOnly:true,
                            width: 90,
                            format: 'Y-m-d',
                            editable:false,
                            id: 'ProductionAcquisitionDataReportDate_Id',
                            listeners: {
                            	change ( thisField, newValue, oldValue, eOpts )  {
                            		var startDateStr=Ext.getCmp("ProductionAcquisitionDataReportStartDate_Id").rawValue;
                            		var endDateStr=Ext.getCmp("ProductionAcquisitionDataReportEndDate_Id").rawValue;
                            		var reportDateStr=Ext.getCmp("ProductionAcquisitionDataReportDate_Id").rawValue;
                            		
                            		var startDate = new Date(Date.parse(startDateStr .replace(/-/g, '/'))).getTime();
                            		var endDate = new Date(Date.parse(endDateStr .replace(/-/g, '/'))).getTime();
                            		var reportDate = new Date(Date.parse(reportDateStr .replace(/-/g, '/'))).getTime();
                            		
                            		
                            		if(reportDate>startDate){
                            			Ext.getCmp("ProductionAcquisitionDataReportForwardBtn_Id").enable();
                            		}else{
                            			Ext.getCmp("ProductionAcquisitionDataReportForwardBtn_Id").disable();
                            		}
                            		
                            		if(reportDate<endDate){
                            			Ext.getCmp("ProductionAcquisitionDataReportBackwardsBtn_Id").enable();
                            		}else{
                            			Ext.getCmp("ProductionAcquisitionDataReportBackwardsBtn_Id").disable();
                            		}
                            	}
                            }
                        },'-',{
                            xtype: 'button',
                            text: loginUserLanguageResource.backward,
                            id:'ProductionAcquisitionDataReportBackwardsBtn_Id',
                            iconCls: 'backwards',
                            handler: function (v, o) {
                            	var str = Ext.getCmp("ProductionAcquisitionDataReportDate_Id").rawValue;
                            	var startDate = new Date(Date.parse(str .replace(/-/g, '/')));
                            	var day=1;
                            	var value = startDate .getTime();
                            	value += day * (24 * 3600 * 1000);
                            	var endDate = new Date(value);
                            	Ext.getCmp("ProductionAcquisitionDataReportDate_Id").setValue(endDate);
                            	CreateProductionAcquisitionDataReportTable();
                            }
                        },'->', {
                            xtype: 'button',
                            text: loginUserLanguageResource.exportData,
                            iconCls: 'export',
                            handler: function (v, o) {
                            	var timestamp=new Date().getTime();
                            	var key='exportProductionAcquisitionDataReportData'+timestamp;
                            	
                            	var selectedOrgName="";
                            	var selectedOrgId="";
                            	var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
                            	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
                            	var count=IframeViewStore.getCount();
                            	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
                            	if (IframeViewSelection.length > 0) {
                            		selectedOrgName=IframeViewSelection[0].data.text;
                            		selectedOrgId=IframeViewSelection[0].data.orgId;
                            	} else {
                            		if(count>0){
                            			selectedOrgName=IframeViewStore.getAt(0).data.text;
                            			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
                            		}
                            	}
                            	
                            	var orgId = Ext.getCmp('leftOrg_Id').getValue();
                                var startDate = Ext.getCmp('ProductionAcquisitionDataReportStartDate_Id').rawValue;
                                var endDate = Ext.getCmp('ProductionAcquisitionDataReportEndDate_Id').rawValue;
                                var reportDate = Ext.getCmp('ProductionAcquisitionDataReportDate_Id').rawValue;
                            	
                            	var url=context + '/reportDataMamagerController/exportProductionAcquisitionDataReportData?deviceType='+deviceType
                            	+'&reportType=1'
                            	+'&selectedOrgName='+URLencode(URLencode(selectedOrgName))
                            	+'&startDate='+startDate
                            	+'&endDate='+endDate
                            	+'&reportDate='+reportDate
                            	+'&orgId='+orgId
                            	+'&key='+key;
                            	exportDataMask(key,"AcquisitionDataReportPanel_Id",loginUserLanguageResource.loadingData);
                            	document.location.href = url;
                            }
                        },'-',{
                            xtype: 'button',
                            text: loginUserLanguageResource.bulkExportData,
                            iconCls: 'export',
                            hidden:true,
                            handler: function (v, o) {
                            	var timestamp=new Date().getTime();
                            	var key='batchExportProductionAcquisitionDataReportData'+timestamp;
                            	
                            	var selectedOrgName="";
                            	var selectedOrgId="";
                            	var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
                            	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
                            	var count=IframeViewStore.getCount();
                            	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
                            	if (IframeViewSelection.length > 0) {
                            		selectedOrgName=IframeViewSelection[0].data.text;
                            		selectedOrgId=IframeViewSelection[0].data.orgId;
                            	} else {
                            		if(count>0){
                            			selectedOrgName=IframeViewStore.getAt(0).data.text;
                            			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
                            		}
                            	}
                            	
                            	var orgId = Ext.getCmp('leftOrg_Id').getValue();
                                var startDate = Ext.getCmp('ProductionAcquisitionDataReportStartDate_Id').rawValue;
                                var endDate = Ext.getCmp('ProductionAcquisitionDataReportEndDate_Id').rawValue;
                                var reportDate = Ext.getCmp('ProductionAcquisitionDataReportDate_Id').rawValue;
                            	
                            	var url=context + '/reportDataMamagerController/batchExportProductionAcquisitionDataReportData?deviceType='+deviceType
                            	+'&reportType=1'
                            	+'&selectedOrgName='+URLencode(URLencode(selectedOrgName))
                            	+'&startDate='+startDate
                            	+'&endDate='+endDate
                            	+'&reportDate='+reportDate
                            	+'&orgId='+orgId
                            	+'&key='+key;
                            	//exportDataMask(key,"AcquisitionDataReportPanel_Id",loginUserLanguageResource.loadingData);
                            	//document.location.href = url;
                            }
                        },'-', {
                            xtype: 'button',
                            text: loginUserLanguageResource.save,
                            iconCls: 'save',
                            disabled: loginUserRoleReportEdit!=1,
                            handler: function (v, o) {
                            	productionAcquisitionDataReportJspreadsheetHelper.saveData();
                            }
                        },'-', {
                            id: 'ProductionAcquisitionDataReportTotalCount_Id',
                            xtype: 'component',
                            tpl: loginUserLanguageResource.totalCount + ': {count}',
                            style: 'margin-right:15px'
                        }],
                        html:'<div class="ProductionAcquisitionDataReportContainer" style="width:100%;height:100%;"><div class="con" id="ProductionAcquisitionDataReportDiv_id"></div></div>',
                        listeners: {
                        	resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            		if(productionAcquisitionDataReportJspreadsheetHelper!=null && productionAcquisitionDataReportJspreadsheetHelper.sheet!=null){
                            			productionAcquisitionDataReportJspreadsheetHelper.fitColumns(width);
                            		}
                            	}
                        }
                	}]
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
        			tabchange: function (tabPanel, newCard,oldCard, obj) {
        				Ext.getCmp("bottomTab_Id").setValue(newCard.id); 
        				if(newCard.id=="SingleWellAcquisitionDataReportTabPanel_Id"){
        					Ext.getCmp('AcquisitionDataReportPanelDeviceListCombo_Id').setRawValue('');
        					Ext.getCmp('AcquisitionDataReportPanelDeviceListCombo_Id').setValue('');
        					var gridPanel = Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id");
        					if (isNotVal(gridPanel)) {
        						gridPanel.getStore().load();
        					}else{
        						Ext.create('AP.store.reportOut.SingleWellAcquisitionDataReportWellListStore');
        					}
        				}else if(newCard.id=="ProductionAcquisitionDataReportTabPanel_Id"){
        					CreateProductionAcquisitionDataReportTable();
        					CreateProductionAcquisitionDataReportCurve();
        				}
        			}
        		}
            }]
        });
        me.callParent(arguments);
    }
});

function CreateSingleWellAcquisitionDataReportTable(){
	var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var startDate = Ext.getCmp('SingleWellAcquisitionDataReportStartDate_Id').rawValue;
    var endDate = Ext.getCmp('SingleWellAcquisitionDataReportEndDate_Id').rawValue;
    
    var deviceName='';
    var deviceId=0;
    var calculateType=0;
    var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
    var selectRow= Ext.getCmp("SingleWellAcquisitionDataReportDeviceListSelectRow_Id").getValue();
    if(Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection().length>0){
    	deviceName=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
    	deviceId=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
    	calculateType=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.calculateType;
    }
    
    if(Ext.getCmp("SingleWellAcquisitionDataReportPanel_id")!=undefined){
        Ext.getCmp("SingleWellAcquisitionDataReportPanel_id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/reportDataMamagerController/getSingleWellAcquisitionDataRangeReportData',
		success:function(response) {
			if(Ext.getCmp("SingleWellAcquisitionDataReportPanel_id")!=undefined){
				Ext.getCmp("SingleWellAcquisitionDataReportPanel_id").getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);
			
			var startDate=Ext.getCmp('SingleWellAcquisitionDataReportStartDate_Id');
            if(startDate.rawValue==''||null==startDate.rawValue){
            	startDate.setValue(result.startDate);
            }
            var endDate=Ext.getCmp('SingleWellAcquisitionDataReportEndDate_Id');
            if(endDate.rawValue==''||null==endDate.rawValue){
            	endDate.setValue(result.endDate);
            }
            
			if(singleWellAcquisitionDataReportJspreadsheetHelper!=null){
				if(typeof singleWellAcquisitionDataReportJspreadsheetHelper.destroy === 'function'){
					singleWellAcquisitionDataReportJspreadsheetHelper.destroy();
				}
				singleWellAcquisitionDataReportJspreadsheetHelper=null;
			}
			if(result.success){
				singleWellAcquisitionDataReportJspreadsheetHelper = SingleWellAcquisitionDataReportJspreadsheetHelper.createNew("SingleWellAcquisitionDataReportDiv_id","SingleWellAcquisitionDataReportContainer",result.template,result.data,result.columns);
					singleWellAcquisitionDataReportJspreadsheetHelper.createTable();
			}else{
				$("#SingleWellAcquisitionDataReportDiv_id").html('');
			}
			
			Ext.getCmp("SingleWellAcquisitionDataReportTotalCount_Id").update({count: result.data.length});
		},
		failure:function(){
			if(Ext.getCmp("SingleWellAcquisitionDataReportPanel_id")!=undefined){
				Ext.getCmp("SingleWellAcquisitionDataReportPanel_id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			orgId: orgId,
			deviceId:deviceId,
			deviceName: deviceName,
			calculateType: calculateType,
			startDate: startDate,
			endDate: endDate,
			reportType: 0,
            deviceType:deviceType
        }
	});
};


function buildReportOutJspreadsheetHelper(helper, eventNamespace, saveConfig) {
    saveConfig = saveConfig || {};
    helper.sheet = null;
    helper._resizeTimer = null;
    helper._tips = [];
    helper._loading = false;
    helper._applyingLayout = false;
    helper.data = [];
    helper.sourceData = [];
    helper.columnCount = 0;
    helper.editData = helper.editData || {};
    helper.contentUpdateList = helper.contentUpdateList || [];
    helper.colWidths = [];
    helper.columns = helper.columns || [];

    if (loginUserLanguage == 'zh_CN') helper.colWidths = helper.templateData.columnWidths_zh_CN || [];
    else if (loginUserLanguage == 'en') helper.colWidths = helper.templateData.columnWidths_en || [];
    else if (loginUserLanguage == 'ru') helper.colWidths = helper.templateData.columnWidths_ru || [];

    // 隐藏列：模板声明的若干列 + 末尾追加的 recordId 列，统一按 jspreadsheet 的 type:'hidden' 处理。
    helper.hiddenColumns = [];
    var tplHidden = helper.templateData.hiddenColumns || [];
    for (var hi = 0; hi < tplHidden.length; hi++) {
        var hx = parseInt(tplHidden[hi], 10);
        if (!isNaN(hx) && hx >= 0 && helper.hiddenColumns.indexOf(hx) < 0) helper.hiddenColumns.push(hx);
    }

    helper.getColumnName = function (colIndex) {
        var name = '';
        var n = colIndex;
        while (n >= 0) {
            name = String.fromCharCode((n % 26) + 65) + name;
            n = Math.floor(n / 26) - 1;
        }
        return name;
    };

    helper.isEditable = function (x, y) {
        if (helper.maxEditableRow != null && y >= helper.maxEditableRow) return false;
        var ranges = helper.templateData && helper.templateData.editable;
        if (!ranges || !ranges.length) return false;
        for (var i = 0; i < ranges.length; i++) {
            if (y >= ranges[i].startRow && y <= ranges[i].endRow
                    && x >= ranges[i].startColumn && x <= ranges[i].endColumn) {
                return true;
            }
        }
        return false;
    };

    helper.initData = function () {
        helper.data = [];
        helper.sourceData = [];
        var headers = helper.templateData.header || [];
        for (var i = 0; i < headers.length; i++) {
            var titles;
            if (loginUserLanguage == 'zh_CN') titles = headers[i].title_zh_CN;
            else if (loginUserLanguage == 'en') titles = headers[i].title_en;
            else if (loginUserLanguage == 'ru') titles = headers[i].title_ru;
            else titles = headers[i].title_zh_CN;
            titles = (titles || []).slice();
            titles.push('');
            helper.columnCount = titles.length;
            helper.data.push(titles.slice());
            helper.sourceData.push(titles.slice());
        }
        // 末尾 recordId 隐藏列（原版在 initData 里 push columnCount-1）
        if (helper.hiddenColumns.indexOf(helper.columnCount - 1) < 0) {
            helper.hiddenColumns.push(helper.columnCount - 1);
        }
        var content = helper.contentData || [];
        for (var r = 0; r < content.length; r++) {
            var row = [];
            for (var c = 0; c < content[r].length; c++) row.push(content[r][c]);
            helper.data.push(row);
            helper.sourceData.push(row.slice());
        }
        var stats = helper.statData || [];
        for (var s = 0; s < stats.length; s++) {
            var statRow = [];
            for (var k = 0; k < stats[s].length; k++) statRow.push(stats[s][k]);
            helper.data.push(statRow);
            helper.sourceData.push(statRow.slice());
        }
        for (var y = 0; y < helper.data.length; y++) {
            while (helper.data[y].length < helper.columnCount) {
                helper.data[y].push('');
                helper.sourceData[y].push('');
            }
            if (y < headers.length) continue;
            for (var x = 0; x < helper.columnCount; x++) {
                if (helper.isEditable(x, y)) continue;
                var value = helper.data[y][x];
                if (typeof value === 'string' && value.length > 12) {
                    helper.data[y][x] = value.substring(0, 11) + '...';
                }
            }
        }
    };

    helper.renderCell = function (td, value, x, y) {
        if (!td) return;
        x = parseInt(x, 10);
        y = parseInt(y, 10);
        var headers = helper.templateData.header || [];
        if (y < headers.length) {
            // 表头单元格内容超出列宽时自动换行，行高随内容自适应
            td.style.whiteSpace = 'pre-wrap';
            td.style.wordBreak = 'break-word';
            td.style.lineHeight = '1.3';
            td.style.overflow = 'visible';
            td.style.textOverflow = 'clip';
        } else {
            td.style.whiteSpace = 'nowrap';
            td.style.overflow = 'hidden';
            td.style.textOverflow = 'ellipsis';
        }
        td.style.color = '#000000';
        td.style.backgroundColor = '';
        td.style.fontWeight = '';
        td.style.fontSize = '';
        td.style.height = '';
        td.style.textAlign = 'center';
        var header = headers[y];
        if (header && isNotVal(header.tdStyle)) {
            var st = header.tdStyle;
            if (isNotVal(st.fontWeight)) td.style.fontWeight = st.fontWeight;
            if (isNotVal(st.fontSize)) td.style.fontSize = st.fontSize;
            if (isNotVal(st.height)) td.style.height = st.height;
            if (isNotVal(st.color)) td.style.color = st.color;
            if (isNotVal(st.backgroundColor)) td.style.backgroundColor = st.backgroundColor;
        } else if (helper.isEditable(x, y)) {
            td.style.color = '#ff0000';
        }
    };

    helper.buildColumns = function () {
        var cols = [];
        var n = Math.max(helper.columnCount, helper.colWidths.length, helper.columns.length);
        var allowed = { text: 1, numeric: 1, checkbox: 1, dropdown: 1, autocomplete: 1 };
        for (var i = 0; i < n; i++) {
            var conf = helper.columns[i] || {};
            var type = (helper.hiddenColumns.indexOf(i) >= 0) ? 'hidden' : (allowed[conf.type] ? conf.type : 'text');
            var width = parseInt(helper.colWidths[i], 10) || 100;
            cols.push({
                type: type,
                title: '',
                name: 'c' + i,
                width: width,
                _baseWidth: width,
                align: 'center',
                readOnly: false,
                render: (function () {
                    return function (td, value, x, y) {
                        helper.renderCell(td, value, x, y);
                    };
                })()
            });
        }
        return cols;
    };

    helper.applyRowHeights = function () {
        var heights = helper.templateData.rowHeights;
        if (!helper.sheet || heights == null) return;
        if (Array.isArray(heights)) {
            for (var i = 0; i < heights.length && i < helper.data.length; i++) {
                var h = parseInt(heights[i], 10);
                if (h > 0) {
                    try { helper.sheet.setHeight(i, h); } catch (e) {}
                }
            }
        } else {
            var h2 = parseInt(heights, 10);
            if (h2 > 0) {
                for (var r = 0; r < helper.data.length; r++) {
                    try { helper.sheet.setHeight(r, h2); } catch (e2) {}
                }
            }
        }
    };

    // 锁定顶部/底部行：委托给 CommUtils.js 的公共函数。
    helper.applyFrozenRows = function () {
        var tpl = helper.templateData || {};
        applyJspFrozenRows(helper.sheet, helper.divid, tpl.fixedRowsTop, tpl.fixedRowsBottom);
    };

    helper.applyReadOnly = function () {
        if (!helper.sheet) return;
        for (var y = 0; y < helper.data.length; y++) {
            for (var x = 0; x < helper.columnCount; x++) {
                if (helper.hiddenColumns.indexOf(x) >= 0) continue;
                var td = helper.sheet.getCell(x, y);
                if (!td) continue;
                try {
                    helper.sheet.setReadOnly(td, !helper.isEditable(x, y));
                } catch (e) {}
            }
        }
    };

    helper.destroyTips = function () {
        for (var i = 0; i < helper._tips.length; i++) {
            try {
                if (helper._tips[i] && !helper._tips[i].isDestroyed) helper._tips[i].destroy();
            } catch (e) {}
        }
        helper._tips = [];
    };

    helper.applyLayout = function (element) {
        if (!element) element = document.getElementById(helper.divid);
        if (!element || !helper.sheet) return;
        try {
            var thead = element.querySelector('.jss_worksheet thead');
            if (thead) thead.style.display = 'none';
        } catch (e) {}
        try {
            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        } catch (e2) {}
        var merges = helper.templateData.mergeCells || [];
        helper._applyingLayout = true;
        try {
            for (var i = 0; i < merges.length; i++) {
                var m = merges[i];
                var colspan = parseInt(m.colspan, 10) || 1;
                var rowspan = parseInt(m.rowspan, 10) || 1;
                if (colspan <= 1 && rowspan <= 1) continue;
                try {
                    helper.sheet.setMerge(helper.getColumnName(parseInt(m.col, 10)) + (parseInt(m.row, 10) + 1), colspan, rowspan);
                } catch (e3) {
                    console.warn('report merge failed:', m, e3);
                }
            }
        } finally {
            helper._applyingLayout = false;
        }
        helper.applyRowHeights();
        helper.applyFrozenRows();
        helper.applyReadOnly();
        try {
            if (typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection();
        } catch (e4) {}
    };

    helper.bindEvents = function (element) {
        $(element).off('.' + eventNamespace);
        $(element).on('mouseover.' + eventNamespace, 'td[data-y]', function (e) {
            var x = parseInt($(this).attr('data-x'), 10);
            var y = parseInt($(this).attr('data-y'), 10);
            if (isNaN(x) || isNaN(y) || !helper.sheet) return;
            var headers = helper.templateData.header || [];
            if (y < headers.length) return;
            var rawValue = helper.sourceData[y] && helper.sourceData[y][x];
            if (rawValue === null || rawValue === undefined || rawValue === '') return;
            var showValue = String(rawValue);
            var rowChar = 90;
            if (showValue.length > rowChar) {
                var arr = [];
                var index = 0;
                while (index < showValue.length) {
                    arr.push(showValue.slice(index, index += rowChar));
                }
                showValue = arr.join('<br>');
            }
            var td = this;
            if (!td.tip) {
                td.tip = Ext.create('Ext.tip.ToolTip', {
                    target: e.target,
                    maxWidth: rowChar * 10,
                    html: showValue
                });
            } else {
                td.tip.setHtml(showValue);
            }
        });
    };

    helper.fitColumns = function (containerWidth) {
        if (!helper.sheet) return;
        if (!containerWidth) {
            var container = document.getElementById(helper.divid);
            if (container) containerWidth = container.clientWidth;
        }
        if (!containerWidth || containerWidth <= 0) return;
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        helper._resizeTimer = setTimeout(function () {
            if (!helper.sheet) return;
            var cols = helper.sheet.options.columns || [];
            var visible = [];
            var totalBase = 0;
            for (var i = 0; i < cols.length; i++) {
                if (cols[i].type === 'hidden') continue;
                var baseW = parseInt(cols[i]._baseWidth, 10) || parseInt(cols[i].width, 10) || 100;
                visible.push({ index: i, baseWidth: baseW });
                totalBase += baseW;
            }
            if (!visible.length || totalBase <= 0) return;
            var avail = containerWidth - 5;
            if (avail <= totalBase) return;
            var widths = [];
            var total = 0;
            for (var j = 0; j < visible.length; j++) {
                var w = Math.floor(visible[j].baseWidth * avail / totalBase);
                if (w < 20) w = 20;
                widths.push(w);
                total += w;
            }
            if (total < avail) widths[widths.length - 1] += (avail - total);
            for (var k = 0; k < visible.length; k++) {
                try { helper.sheet.setWidth(visible[k].index, widths[k]); } catch (e) {}
            }
        }, 40);
    };

    helper.createTable = function () {
        $('#' + helper.divid).empty();
        var element = document.getElementById(helper.divid);
        if (!element) return;
        helper.destroyTips();
        var cols = helper.buildColumns();
        var worksheets = jspreadsheet(element, {
            tableOverflow: true,
            tableHeight: '100%',
            tableWidth: '100%',
            contextMenu: false,
            onload: function () {
                if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                    helper.sheet = worksheets[0];
                }
                helper.applyLayout(element);
                helper.bindEvents(element);
                helper.fitColumns(element.clientWidth);
            },
            onbeforechange: function (instance, cell, x, y, value) {
                if (helper._applyingLayout) return value;
                if (helper._loading) return value;
                if (!helper.isEditable(x, y)) return instance.getValueFromCoords(x, y);
                return value;
            },
            onchange: function (instance, cell, x, y, value) {
                if (helper._applyingLayout || helper._loading || !helper.isEditable(x, y)) return;
                var oldValue = helper.sourceData[y] && helper.sourceData[y][x];
                if (oldValue === value) return;
                if (!helper.sourceData[y]) helper.sourceData[y] = [];
                helper.sourceData[y][x] = value;
                var rowdata = instance.getData()[y] || [];
                var column = helper.columns[x];
                var editCellInfo = {
                    editRow: y,
                    editCol: x,
                    column: column,
                    recordId: rowdata[rowdata.length - 1],
                    oldValue: oldValue,
                    newValue: value,
                    header: y < (helper.templateData.header || []).length
                };
                var exists = false;
                for (var i = 0; i < helper.contentUpdateList.length; i++) {
                    if (helper.contentUpdateList[i].editRow === y && helper.contentUpdateList[i].editCol === x) {
                        helper.contentUpdateList[i].newValue = value;
                        exists = true;
                        break;
                    }
                }
                if (!exists) helper.contentUpdateList.push(editCellInfo);
            },
            worksheets: [{
                data: helper.data,
                columns: cols,
                minDimensions: [cols.length, Math.max(helper.data.length, 1)],
                defaultRowHeight: 23,
                allowInsertRow: false,
                allowManualInsertRow: false,
                allowInsertColumn: false,
                allowDeleteRow: false,
                allowDeleteColumn: false,
                columnSorting: false,
                columnResize: true,
                rowResize: true,
                columnDrag: false,
                rowDrag: false
            }]
        });
        helper.sheet = worksheets[0];
    };

    helper.destroy = function () {
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        helper._resizeTimer = null;
        helper.destroyTips();
        var element = document.getElementById(helper.divid);
        if (element) $(element).off('.' + eventNamespace);
        if (helper.sheet) {
            try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
            helper.sheet = null;
        }
    };

    helper.clearContainer = function () {
        helper.editData = {};
        helper.contentUpdateList = [];
    };

    helper.saveData = function () {
        if (!helper.contentUpdateList.length) {
            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
            return;
        }
        helper.editData.contentUpdateList = helper.contentUpdateList;
        var params = saveConfig.getParams ? saveConfig.getParams() : {};
        params.data = JSON.stringify(helper.editData);
        Ext.Ajax.request({
            method: 'POST',
            url: context + '/reportDataMamagerController/' + saveConfig.url,
            success: function (response) {
                var rdata = Ext.JSON.decode(response.responseText);
                if (rdata.success) {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                    helper.clearContainer();
                    if (saveConfig.reload) saveConfig.reload();
                } else {
                    helper.clearContainer();
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                }
            },
            failure: function () {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
            },
            params: params
        });
    };

    helper.initData();
    return helper;
}

var SingleWellAcquisitionDataReportJspreadsheetHelper = {
    createNew: function (divId, containerid, templateData, contentData, columns) {
        var helper = {
            divid: divId,
            containerid: containerid,
            templateData: templateData,
            contentData: contentData,
            columns: columns
        };
        return buildReportOutJspreadsheetHelper(helper, 'jspSingleWellAcqReportTip', {
            url: 'saveSingleWellRangeDailyReportData',
            getParams: function () {
                var deviceName = '';
                var deviceId = 0;
                var deviceType = getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
                var gridPanel = Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id");
                if (gridPanel && gridPanel.getSelectionModel().getSelection().length > 0) {
                    var record = gridPanel.getSelectionModel().getSelection()[0].data;
                    deviceName = record.deviceName;
                    deviceId = record.id;
                }
                return { deviceId: deviceId, deviceName: deviceName, deviceType: deviceType };
            },
            reload: function () {
                CreateSingleWellAcquisitionDataReportTable();
                CreateSingleWellAcquisitionDataReportCurve();
            }
        });
    }
};

var ProductionAcquisitionDataReportJspreadsheetHelper = {
    createNew: function (divId, containerid, templateData, contentData, statData, columns) {
        var helper = {
            divid: divId,
            containerid: containerid,
            templateData: templateData,
            contentData: contentData,
            statData: statData,
            columns: columns
        };
        helper.maxEditableRow = (templateData.header || []).length + (contentData || []).length;
        return buildReportOutJspreadsheetHelper(helper, 'jspProductionAcqReportTip', {
            url: 'saveSingleWellRangeDailyReportData',
            getParams: function () {
                return { deviceType: 1 };
            },
            reload: function () {
                CreateProductionAcquisitionDataReportTable();
                CreateProductionAcquisitionDataReportCurve();
            }
        });
    }
};

function CreateSingleWellAcquisitionDataReportCurve(){
	var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var startDate = Ext.getCmp('SingleWellAcquisitionDataReportStartDate_Id').rawValue;
    var endDate = Ext.getCmp('SingleWellAcquisitionDataReportEndDate_Id').rawValue;
    
    var deviceName='';
    var deviceId=0;
    var calculateType=0;
    var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
    var selectRow= Ext.getCmp("SingleWellAcquisitionDataReportDeviceListSelectRow_Id").getValue();
    if(Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection().length>0){
    	deviceName=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
    	deviceId=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
    	calculateType=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.calculateType;
    }
    
    if(Ext.getCmp("SingleWellAcquisitionDataReportCurvePanel_id")!=undefined){
        Ext.getCmp("SingleWellAcquisitionDataReportCurvePanel_id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/reportDataMamagerController/getSingleWellRangeReportCurveData',
		success:function(response) {
			if(Ext.getCmp("SingleWellAcquisitionDataReportCurvePanel_id")!=undefined){
				Ext.getCmp("SingleWellAcquisitionDataReportCurvePanel_id").getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);
			
			var startDate=Ext.getCmp('SingleWellAcquisitionDataReportStartDate_Id');
            if(startDate.rawValue==''||null==startDate.rawValue){
            	startDate.setValue(result.startDate);
            }
            var endDate=Ext.getCmp('SingleWellAcquisitionDataReportEndDate_Id');
            if(endDate.rawValue==''||null==endDate.rawValue){
            	endDate.setValue(result.endDate);
            }
            
		    var data = result.list;
		    var graphicSet=result.graphicSet;
		    var timeFormat='%m-%d';
		    var defaultColors=["#7cb5ec", "#434348", "#90ed7d", "#f7a35c", "#8085e9", "#f15c80", "#e4d354", "#2b908f", "#f45b5b", "#91e8e1"];
		    var tickInterval = 1;
		    tickInterval = Math.floor(data.length / 10) + 1;
		    if(tickInterval<100){
		    	tickInterval=100;
		    }
		    var title = result.deviceName+ (loginUserLanguage.toUpperCase()=='ZH_CN'?"":" ") + loginUserLanguageResourceFirstLower.dailyReportCurve;
		    var legendName =result.curveItems;
		    var curveConf=result.curveConf;
		    var color=[];
		    var color_l=[];
		    var color_r=[];
		    var color_all=[];
		    for(var i=0;i<curveConf.length;i++){
		    	var singleColor=defaultColors[i%defaultColors.length];
		    	if(curveConf[i].color!=''){
		    		singleColor='#'+curveConf[i].color;
		    	}
		    	color.push(singleColor);
		    	
		    	if(curveConf[i].yAxisOpposite){
		    		color_r.push(singleColor);
		    	}else{
		    		color_l.push(singleColor);
		    	}
		    }
		    
		    var series = [];
		    var series_l=[];
		    var series_r=[];
		    var yAxis= [];
		    var yAxis_l= [];
		    var yAxis_r= [];
		   		    
		    for (var i = 0; i < legendName.length; i++) {
		        var maxValue=null;
		        var minValue=null;
		        var allPositive=true;//全部是非负数
		        var allNegative=true;//全部是负值
		        
		        var singleSeries={};
		        singleSeries.name=legendName[i];
		        singleSeries.type='spline';
		        singleSeries.lineWidth=curveConf[i].lineWidth;
		        singleSeries.dashStyle=curveConf[i].dashStyle;
		        singleSeries.marker={enabled: false};
		        singleSeries.yAxis=i;
		        singleSeries.data=[];
		        for (var j = 0; j < data.length; j++) {
		        	var pointData=[];
		        	pointData.push(Date.parse(data[j].calDate.replace(/-/g, '/')));
		        	pointData.push(data[j].data[i]);
		        	singleSeries.data.push(pointData);
		        	if(parseFloat(data[j].data[i])<0){
		            	allPositive=false;
		            }else if(parseFloat(data[j].data[i])>=0){
		            	allNegative=false;
		            }
		        }
		        if(curveConf[i].yAxisOpposite){
		        	series_r.push(singleSeries);
		        }else{
		        	series_l.push(singleSeries);
		        }
		        
		        var opposite=curveConf[i].yAxisOpposite;
		        if(allNegative){
		        	maxValue=0;
		        }else if(allPositive){
		        	minValue=0;
		        }
		        if(JSON.stringify(graphicSet) != "{}" && isNotVal(graphicSet.Report) ){
			    	for(var j=0;j<graphicSet.Report.length;j++){
			    		if(graphicSet.Report[j].itemCode!=undefined && graphicSet.Report[j].itemCode.toUpperCase()==result.curveItemCodes[i].toUpperCase()){
			    			if(isNotVal(graphicSet.Report[j].yAxisMaxValue)){
					    		maxValue=parseFloat(graphicSet.Report[j].yAxisMaxValue);
					    	}
					    	if(isNotVal(graphicSet.Report[j].yAxisMinValue)){
					    		minValue=parseFloat(graphicSet.Report[j].yAxisMinValue);
					    	}
					    	break;
			    		}
			    	}
			    }
		        
		        var singleAxis={
		        		max:maxValue,
		        		min:minValue,
		        		title: {
		                    text: legendName[i],
		                    style: {
		                        color: color[i],
		                    }
		                },
		                labels: {
		                	style: {
		                        color: color[i],
		                    }
		                },
		                opposite:opposite,
		                lineWidth: 1,      // Y 轴主线宽度
			        	tickWidth: 1,      // 刻度线宽度
		                tickLength: 5     // 刻度线长度（可选）
		                
		          };
		        if(curveConf[i].yAxisOpposite){
		        	yAxis_r.push(singleAxis);
		        }else{
		        	yAxis_l.push(singleAxis);
		        }
		        
		    }
		    for(var i=yAxis_l.length-1;i>=0;i--){
		    	yAxis.push(yAxis_l[i]);
		    }
		    for(var i=0;i<yAxis_r.length;i++){
		    	yAxis.push(yAxis_r[i]);
		    }
		    
		    for(var i=0;i<series_l.length;i++){
		    	series_l[i].yAxis=series_l.length-1-i;
		    	series.push(series_l[i]);
		    }
		    for(var i=0;i<series_r.length;i++){
		    	series_r[i].yAxis=series_l.length+i;
		    	series.push(series_r[i]);
		    }
		    
		    for(var i=0;i<color_l.length;i++){
		    	color_all.push(color_l[i]);
		    }
		    for(var i=0;i<color_r.length;i++){
		    	color_all.push(color_r[i]);
		    }
		    initSingleWellAcquisitionDataReportCurveChartFn(series, tickInterval, 'SingleWellAcquisitionDataReportCurveDiv_Id', title, '', '', yAxis, color_all,true,timeFormat);
		},
		failure:function(){
			if(Ext.getCmp("SingleWellAcquisitionDataReportCurvePanel_id")!=undefined){
				Ext.getCmp("SingleWellAcquisitionDataReportCurvePanel_id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			orgId: orgId,
			deviceId:deviceId,
			deviceName: deviceName,
			calculateType: calculateType,
			startDate: startDate,
			endDate: endDate,
			reportType: 0,
            deviceType:deviceType,
            unitClasses:2
        }
	});
};

function initSingleWellAcquisitionDataReportCurveChartFn(series, tickInterval, divId, title, subtitle, xtitle, yAxis, color,legend,timeFormat) {
	if($("#"+divId)!=undefined && $("#"+divId)[0]!=undefined){
	    var mychart = new Highcharts.Chart({
	        chart: {
	            renderTo: divId,
	            type: 'spline',
	            shadow: false,
	            borderWidth: 0,
	            zoomType: 'xy',
	            zooming: {
                    mouseWheel: {
                        enabled: false
                    }
                }
	        },
	        time: {
	            timezoneOffset: new Date().getTimezoneOffset()   // 用户本地时区
	        },
	        credits: {
	            enabled: false
	        },
	        title: {
	            text: title,
	            style: {
	            	fontSize: chartTitleFontSize
	            }
	        },
	        subtitle: {
	            text: subtitle
	        },
	        colors: color,
	        xAxis: {
	            type: 'datetime',
	            title: {
	                text: xtitle
	            },
//	            tickInterval: tickInterval,
	            tickPixelInterval:tickInterval,
	            labels: {
	                formatter: function () {
	                	return this.axis.chart.time.dateFormat(timeFormat, this.value);
	                },
	                autoRotation:true,//自动旋转
	                rotation: -45 //倾斜度，防止数量过多显示不全  
//	                step: 2
	            }
	        },
	        yAxis: yAxis,
	        tooltip: {
	            crosshairs: true, //十字准线
	            shared: true,
	            style: {
	                color: '#333333',
	                fontSize: '12px',
	                padding: '8px'
	            },
	            dateTimeLabelFormats: {
	                millisecond: '%Y-%m-%d %H:%M:%S.%L',
	                second: '%Y-%m-%d %H:%M:%S',
	                minute: '%Y-%m-%d %H:%M',
	                hour: '%Y-%m-%d %H',
	                day: '%Y-%m-%d',
	                week: '%m-%d',
	                month: '%Y-%m',
	                year: '%Y'
	            }
	        },
	        exporting: {
	            enabled: true,
	            filename: title,
	            fallbackToExportServer: false,
	            sourceWidth: $("#"+divId)[0].offsetWidth,
	            sourceHeight: $("#"+divId)[0].offsetHeight,
	            menuItemDefinitions: {
	                chartConfig: {
        				text: loginUserLanguageResource.diagramSet,
        				onclick: function() {
        					var window = Ext.create("AP.view.reportOut.ReportCurveSetWindow", {
                                title: loginUserLanguageResource.reportDiagramSet,
                                unitClasses: 2
                            });
                            window.show();
        				}
        			}
	            },
	            buttons: {
	    	    	contextButton: {
	    	    		menuItems: [
	    	    			'viewFullscreen',
	    	    			'printChart',
	    	    			'separator',
	    	    			'downloadPNG',
	    	    			'downloadJPEG',
	    	    			'downloadSVG',
	    	    			'separator',
	    	    			'downloadXLS',
	    	    			'separator',
	    	    			'chartConfig'
	    	    			]
	    	    		}
	    	    }
	        },
	        plotOptions: {
	            spline: {
//	                lineWidth: 1,
	                fillOpacity: 0.3,
	                marker: {
	                    enabled: true,
	                    radius: 3, //曲线点半径，默认是4
	                    //                            symbol: 'triangle' ,//曲线点类型："circle", "square", "diamond", "triangle","triangle-down"，默认是"circle"
	                    states: {
	                        hover: {
	                            enabled: true,
	                            radius: 6
	                        }
	                    }
	                },
	                shadow: true,
	                events: {
	                	legendItemClick: function(e){
//	                		alert("第"+this.index+"个图例被点击，是否可见："+!this.visible);
//	                		return true;
	                	}
	                }
	            }
	        },
	        legend: {
	            layout: 'horizontal',//horizontal水平 vertical 垂直
	            align: 'center',  //left，center 和 right
	            verticalAlign: 'bottom',//top，middle 和 bottom
	            enabled: legend,
	            borderWidth: 0,
	            itemHiddenStyle: {
	                textDecoration: 'none'
	            }
	        },
	        series: series
	    });
	}
};

function CreateProductionAcquisitionDataReportTable(){
	var selectedOrgName="";
	var selectedOrgId="";
	var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
	var count=IframeViewStore.getCount();
	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
	if (IframeViewSelection.length > 0) {
		selectedOrgName=IframeViewSelection[0].data.text;
		selectedOrgId=IframeViewSelection[0].data.orgId;
	} else {
		if(count>0){
			selectedOrgName=IframeViewStore.getAt(0).data.text;
			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
		}
	}
	
	var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var startDate = Ext.getCmp('ProductionAcquisitionDataReportStartDate_Id').rawValue;
    var endDate = Ext.getCmp('ProductionAcquisitionDataReportEndDate_Id').rawValue;
    var reportDate = Ext.getCmp('ProductionAcquisitionDataReportDate_Id').rawValue;
    
    
    
    if(Ext.getCmp("ProductionAcquisitionDataReportPanel_id")!=undefined){
        Ext.getCmp("ProductionAcquisitionDataReportPanel_id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/reportDataMamagerController/getProductionAcquisitionDataDailyReportData',
		success:function(response) {
			if(Ext.getCmp("ProductionAcquisitionDataReportPanel_id")!=undefined){
				Ext.getCmp("ProductionAcquisitionDataReportPanel_id").getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);
			
			var startDate=Ext.getCmp('ProductionAcquisitionDataReportStartDate_Id');
            if(startDate.rawValue==''||null==startDate.rawValue){
            	startDate.setValue(result.startDate);
            }
            var endDate=Ext.getCmp('ProductionAcquisitionDataReportEndDate_Id');
            if(endDate.rawValue==''||null==endDate.rawValue){
            	endDate.setValue(result.endDate);
            }
            var reportDate = Ext.getCmp('ProductionAcquisitionDataReportDate_Id');
            if(reportDate.rawValue==''||null==reportDate.rawValue){
            	reportDate.setValue(result.reportDate);
            }
			if(productionAcquisitionDataReportJspreadsheetHelper!=null){
				if(typeof productionAcquisitionDataReportJspreadsheetHelper.destroy === 'function'){
					productionAcquisitionDataReportJspreadsheetHelper.destroy();
				}
				productionAcquisitionDataReportJspreadsheetHelper=null;
			}
			if(result.success){
				productionAcquisitionDataReportJspreadsheetHelper = ProductionAcquisitionDataReportJspreadsheetHelper.createNew("ProductionAcquisitionDataReportDiv_id","ProductionAcquisitionDataReportContainer",result.template,result.data,result.statData,result.columns);
					productionAcquisitionDataReportJspreadsheetHelper.createTable();
			}else{
				$("#ProductionAcquisitionDataReportDiv_id").html('');
			}
			
			Ext.getCmp("ProductionAcquisitionDataReportTotalCount_Id").update({count: result.data.length});
		},
		failure:function(){
			if(Ext.getCmp("ProductionAcquisitionDataReportPanel_id")!=undefined){
				Ext.getCmp("ProductionAcquisitionDataReportPanel_id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			orgId: orgId,
			selectedOrgName: selectedOrgName,
			startDate: startDate,
			endDate: endDate,
			reportDate: reportDate,
			reportType: 1,
            deviceType:deviceType
        }
	});
};


function CreateProductionAcquisitionDataReportCurve(){
	var selectedOrgName="";
	var selectedOrgId="";
	var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
	var count=IframeViewStore.getCount();
	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
	if (IframeViewSelection.length > 0) {
		selectedOrgName=IframeViewSelection[0].data.text;
		selectedOrgId=IframeViewSelection[0].data.orgId;
	} else {
		if(count>0){
			selectedOrgName=IframeViewStore.getAt(0).data.text;
			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
		}
	}
	
	var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var startDate = Ext.getCmp('ProductionAcquisitionDataReportStartDate_Id').rawValue;
    var endDate = Ext.getCmp('ProductionAcquisitionDataReportEndDate_Id').rawValue;
    
    if(Ext.getCmp("ProductionAcquisitionDataReportCurvePanel_id")!=undefined){
        Ext.getCmp("ProductionAcquisitionDataReportCurvePanel_id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/reportDataMamagerController/getProductionAcquisitionDataDailyReportCurveData',
		success:function(response) {
			if(Ext.getCmp("ProductionAcquisitionDataReportCurvePanel_id")!=undefined){
				Ext.getCmp("ProductionAcquisitionDataReportCurvePanel_id").getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);
			
			var startDate=Ext.getCmp('ProductionAcquisitionDataReportStartDate_Id');
            if(startDate.rawValue==''||null==startDate.rawValue){
            	startDate.setValue(result.startDate);
            }
            var endDate=Ext.getCmp('ProductionAcquisitionDataReportEndDate_Id');
            if(endDate.rawValue==''||null==endDate.rawValue){
            	endDate.setValue(result.endDate);
            }
            
		    var data = result.list;
		    var graphicSet=result.graphicSet;
		    var timeFormat='%m-%d';
		    var defaultColors=["#7cb5ec", "#434348", "#90ed7d", "#f7a35c", "#8085e9", "#f15c80", "#e4d354", "#2b908f", "#f45b5b", "#91e8e1"];
		    var tickInterval = 1;
		    tickInterval = Math.floor(data.length / 10) + 1;
		    if(tickInterval<100){
		    	tickInterval=100;
		    }
		    var title = result.selectedOrgName+ (loginUserLanguage.toUpperCase()=='ZH_CN'?"":" ") + loginUserLanguageResourceFirstLower.dailyReportCurve;
		    var xTitle=loginUserLanguageResource.date;
		    var legendName =result.curveItems;
		    var curveConf=result.curveConf;
		    var color=[];
		    var color_l=[];
		    var color_r=[];
		    var color_all=[];
		    for(var i=0;i<curveConf.length;i++){
		    	var singleColor=defaultColors[i%defaultColors.length];
		    	if(curveConf[i].color!=''){
		    		singleColor='#'+curveConf[i].color;
		    	}
		    	color.push(singleColor);
		    	
		    	if(curveConf[i].yAxisOpposite){
		    		color_r.push(singleColor);
		    	}else{
		    		color_l.push(singleColor);
		    	}
		    }
		    
		    var series = [];
		    var series_l=[];
		    var series_r=[];
		    var yAxis= [];
		    var yAxis_l= [];
		    var yAxis_r= [];
		   		    
		    for (var i = 0; i < legendName.length; i++) {
		        var maxValue=null;
		        var minValue=null;
		        var allPositive=true;//全部是非负数
		        var allNegative=true;//全部是负值
		        
		        var singleSeries={};
		        singleSeries.name=legendName[i];
		        singleSeries.type='spline';
		        singleSeries.lineWidth=curveConf[i].lineWidth;
		        singleSeries.dashStyle=curveConf[i].dashStyle;
		        singleSeries.marker={enabled: false};
		        singleSeries.yAxis=i;
		        singleSeries.data=[];
		        for (var j = 0; j < data.length; j++) {
		        	var pointData=[];
		        	pointData.push(Date.parse(data[j].calDate.replace(/-/g, '/')));
		        	pointData.push(data[j].data[i]);
		        	singleSeries.data.push(pointData);
		        	if(parseFloat(data[j].data[i])<0){
		            	allPositive=false;
		            }else if(parseFloat(data[j].data[i])>=0){
		            	allNegative=false;
		            }
		        }
		        if(curveConf[i].yAxisOpposite){
		        	series_r.push(singleSeries);
		        }else{
		        	series_l.push(singleSeries);
		        }
		        
		        var opposite=curveConf[i].yAxisOpposite;
		        if(allNegative){
		        	maxValue=0;
		        }else if(allPositive){
		        	minValue=0;
		        }
		        if(JSON.stringify(graphicSet) != "{}" && isNotVal(graphicSet.History) ){
			    	for(var j=0;j<graphicSet.History.length;j++){
			    		if(graphicSet.History[j].itemCode!=undefined && graphicSet.History[j].itemCode.toUpperCase()==result.curveItemCodes[i].toUpperCase()){
			    			if(isNotVal(graphicSet.History[j].yAxisMaxValue)){
					    		maxValue=parseFloat(graphicSet.History[j].yAxisMaxValue);
					    	}
					    	if(isNotVal(graphicSet.History[j].yAxisMinValue)){
					    		minValue=parseFloat(graphicSet.History[j].yAxisMinValue);
					    	}
					    	break;
			    		}
			    	}
			    }
		        
		        var singleAxis={
		        		max:maxValue,
		        		min:minValue,
		        		title: {
		                    text: legendName[i],
		                    style: {
		                        color: color[i],
		                    }
		                },
		                labels: {
		                	style: {
		                        color: color[i],
		                    }
		                },
		                opposite:opposite,
		                lineWidth: 1,      // Y 轴主线宽度
			        	tickWidth: 1,      // 刻度线宽度
		                tickLength: 5     // 刻度线长度（可选）
		          };
		        if(curveConf[i].yAxisOpposite){
		        	yAxis_r.push(singleAxis);
		        }else{
		        	yAxis_l.push(singleAxis);
		        }
		        
		    }
		    for(var i=yAxis_l.length-1;i>=0;i--){
		    	yAxis.push(yAxis_l[i]);
		    }
		    for(var i=0;i<yAxis_r.length;i++){
		    	yAxis.push(yAxis_r[i]);
		    }
		    
		    for(var i=0;i<series_l.length;i++){
		    	series_l[i].yAxis=series_l.length-1-i;
		    	series.push(series_l[i]);
		    }
		    for(var i=0;i<series_r.length;i++){
		    	series_r[i].yAxis=series_l.length+i;
		    	series.push(series_r[i]);
		    }
		    
		    for(var i=0;i<color_l.length;i++){
		    	color_all.push(color_l[i]);
		    }
		    for(var i=0;i<color_r.length;i++){
		    	color_all.push(color_r[i]);
		    }
		    initProductionAcquisitionDataReportCurveChartFn(series, tickInterval, 'ProductionAcquisitionDataReportCurveDiv_Id', title, '', '', yAxis, color_all,true,timeFormat);
		},
		failure:function(){
			if(Ext.getCmp("ProductionAcquisitionDataReportCurvePanel_id")!=undefined){
				Ext.getCmp("ProductionAcquisitionDataReportCurvePanel_id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			orgId: orgId,
			selectedOrgName: selectedOrgName,
			startDate: startDate,
			endDate: endDate,
			reportType: 1,
            deviceType: deviceType,
            unitClasses:2
        }
	});
};

function initProductionAcquisitionDataReportCurveChartFn(series, tickInterval, divId, title, subtitle, xtitle, yAxis, color,legend,timeFormat) {
	if($("#"+divId)!=undefined && $("#"+divId)[0]!=undefined){
	    var mychart = new Highcharts.Chart({
	        chart: {
	            renderTo: divId,
	            type: 'spline',
	            shadow: false,
	            borderWidth: 0,
	            zoomType: 'xy',
	            zooming: {
                    mouseWheel: {
                        enabled: false
                    }
                }
	        },
	        time: {
	            timezoneOffset: new Date().getTimezoneOffset()   // 用户本地时区
	        },
	        credits: {
	            enabled: false
	        },
	        title: {
	            text: title,
	            style: {
	            	fontSize: chartTitleFontSize
	            }
	        },
	        subtitle: {
	            text: subtitle
	        },
	        colors: color,
	        xAxis: {
	            type: 'datetime',
	            title: {
	                text: xtitle
	            },
//	            tickInterval: tickInterval,
	            tickPixelInterval:tickInterval,
	            labels: {
	                formatter: function () {
	                	return this.axis.chart.time.dateFormat(timeFormat, this.value);
	                },
	                autoRotation:true,//自动旋转
	                rotation: -45 //倾斜度，防止数量过多显示不全  
//	                step: 2
	            }
	        },
	        yAxis: yAxis,
	        tooltip: {
	            crosshairs: true, //十字准线
	            shared: true,
	            style: {
	                color: '#333333',
	                fontSize: '12px',
	                padding: '8px'
	            },
	            dateTimeLabelFormats: {
	                millisecond: '%Y-%m-%d %H:%M:%S.%L',
	                second: '%Y-%m-%d %H:%M:%S',
	                minute: '%Y-%m-%d %H:%M',
	                hour: '%Y-%m-%d %H',
	                day: '%Y-%m-%d',
	                week: '%m-%d',
	                month: '%Y-%m',
	                year: '%Y'
	            }
	        },
	        exporting: {
	            enabled: true,
	            filename: title,
	            fallbackToExportServer: false,
	            sourceWidth: $("#"+divId)[0].offsetWidth,
	            sourceHeight: $("#"+divId)[0].offsetHeight,
	            buttons: {
	    	    	contextButton: {
	    	    		menuItems: [
	    	    			'viewFullscreen',
	    	    			'printChart',
	    	    			'separator',
	    	    			'downloadPNG',
	    	    			'downloadJPEG',
	    	    			'downloadSVG',
	    	    			'separator',
	    	    			'downloadCSV',
	    	    			'downloadXLS'
	    	    			]
	    	    		}
	    	    }
	        },
	        plotOptions: {
	            spline: {
//	                lineWidth: 1,
	                fillOpacity: 0.3,
	                marker: {
	                    enabled: true,
	                    radius: 3, //曲线点半径，默认是4
	                    //                            symbol: 'triangle' ,//曲线点类型："circle", "square", "diamond", "triangle","triangle-down"，默认是"circle"
	                    states: {
	                        hover: {
	                            enabled: true,
	                            radius: 6
	                        }
	                    }
	                },
	                shadow: true,
	                events: {
	                	legendItemClick: function(e){
//	                		alert("第"+this.index+"个图例被点击，是否可见："+!this.visible);
//	                		return true;
	                	}
	                }
	            }
	        },
	        legend: {
	            layout: 'horizontal',//horizontal水平 vertical 垂直
	            align: 'center',  //left，center 和 right
	            verticalAlign: 'bottom',//top，middle 和 bottom
	            enabled: legend,
	            borderWidth: 0,
	            itemHiddenStyle: {
	                textDecoration: 'none'
	            }
	        },
	        series: series
	    });
	}
};

function ExportSingleWellAcquisitionDataReportData(){
	var timestamp=new Date().getTime();
	var key='ExportSingleWellAcquisitionDataReportData'+timestamp;
	
	var leftOrg_Id = obtainParams('leftOrg_Id');
	var deviceName = Ext.getCmp('AcquisitionDataReportPanelDeviceListCombo_Id').getValue();
	var startDate = Ext.getCmp('SingleWellAcquisitionDataReportStartDate_Id').rawValue;
	var endDate = Ext.getCmp('SingleWellAcquisitionDataReportEndDate_Id').rawValue;

	var deviceName='';
	var deviceId=0;
	var calculateType=0;
	var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
	var selectRow= Ext.getCmp("SingleWellAcquisitionDataReportDeviceListSelectRow_Id").getValue();
	if(Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection().length>0){
		deviceName=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
		deviceId=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
		calculateType=Ext.getCmp("SingleWellAcquisitionDataReportDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.calculateType;
	}

	var url=context + '/reportDataMamagerController/exportSingleWellAcquisitionDataReportData?deviceType='+deviceType
	+'&reportType=0'
	+'&calculateType='+calculateType
	+'&deviceName='+URLencode(URLencode(deviceName))
	+'&deviceId='+deviceId
	+'&startDate='+startDate
	+'&endDate='+endDate
	+'&orgId='+leftOrg_Id
	+'&key='+key;
	exportDataMask(key,"AcquisitionDataReportPanel_Id",loginUserLanguageResource.loadingData);
	document.location.href = url;
}

function batchExportSingleWellAcquisitionDataReportData(){
	var timestamp=new Date().getTime();
	var key='batchExportSingleWellAcquisitionDataReportData'+timestamp;
	
	var leftOrg_Id = obtainParams('leftOrg_Id');
	var deviceName = Ext.getCmp('AcquisitionDataReportPanelDeviceListCombo_Id').getValue();
	var deviceType=getDeviceTypeFromTabId("AcquisitionDataReportRootTabPanel");
	var deviceTypeName=getTabPanelActiveName("AcquisitionDataReportRootTabPanel");
	
	
	
	var startDate = Ext.getCmp('SingleWellAcquisitionDataReportStartDate_Id').rawValue;
	var endDate = Ext.getCmp('SingleWellAcquisitionDataReportEndDate_Id').rawValue;

	var url=context + '/reportDataMamagerController/batchExportSingleWellAcquisitionDataReportData?deviceType='+deviceType
	+'&reportType=0'
	+'&deviceName='+URLencode(URLencode(deviceName))
	+'&deviceTypeName='+URLencode(URLencode(deviceTypeName))
	+'&startDate='+startDate
	+'&endDate='+endDate
	+'&orgId='+leftOrg_Id
	+'&key='+key;
	exportDataMask(key,"AcquisitionDataReportPanel_Id",loginUserLanguageResource.loadingData);
	document.location.href = url;
}