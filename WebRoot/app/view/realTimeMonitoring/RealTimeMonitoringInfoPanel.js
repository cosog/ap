var deviceRealTimeMonitoringDataJspreadsheetHelper=null;
var realtimeStatTabItems=[{
	title:loginUserLanguageResource.workType,
	layout: 'fit',
	closable:false,
	closeAction:'hide',
	id:'RealTimeMonitoringFESdiagramResultStatGraphPanel_Id',
//	hidden: !moduleContentConfig.realTimeMonitoring.FESDiagramResultData,
//	iconCls: (!moduleContentConfig.realTimeMonitoring.FESDiagramResultData)?null:'check3',
	iconCls: 'check3',
	autoScroll: true,
	items:[{
		xtype: 'panel',
        layout: 'fit',
        minHeight: otherCardMinHeight,   // 图表最小可视高度
        autoScroll: false,                // 禁止内部滚动
        border: false,
        html: '<div id="RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id" style="width:100%;height:100%;"></div>',
    	listeners: {
            resize: function (abstractcomponent, adjWidth, adjHeight, options) {
            	if(isNotVal($("#RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id"))){
            		if ($("#RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id").highcharts() != undefined) {
//            			highchartsResize("RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id");
            			var chart = $("#RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id").highcharts();
            			var series = chart.series[0];
                        var data = series.data.map(function(point) {
                        	return point.options;
                        });
                        var title = chart.title.textStr;
                        var name = series.name;
                        var colors = [];
                        chart.destroy();
                        ShowRealTimeMonitoringFESDiagramResultStatPieOrColChat(title, "RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id", name, data, colors);
                    }else{
                    	var toolTip=Ext.getCmp("RealTimeMonitoringFESdiagramResultStatGraphPanelPieToolTip_Id");
                    	if(!isNotVal(toolTip)){
                    		Ext.create('Ext.tip.ToolTip', {
                                id:'RealTimeMonitoringFESdiagramResultStatGraphPanelPieToolTip_Id',
                        		target: 'RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id',
                                html: loginUserLanguageResource.statPieChartToolTip
                            });
                    	}
                    }
            	}
            }
        }
	}]
},{
	title:loginUserLanguageResource.commStatus,
	layout: 'fit',
	closable:false,
//	iconCls: (!moduleContentConfig.realTimeMonitoring.FESDiagramResultData)?'check3':null,
	id:'RealTimeMonitoringStatGraphPanel_Id',
	autoScroll: true,
	items:[{
		xtype: 'panel',
        layout: 'fit',
        minHeight: otherCardMinHeight,   // 图表最小可视高度
        autoScroll: false,                // 禁止内部滚动
        border: false,
        html: '<div id="RealTimeMonitoringStatGraphPanelPieDiv_Id" style="width:100%;height:100%;"></div>',
    	listeners: {
            resize: function (abstractcomponent, adjWidth, adjHeight, options) {
            	if(isNotVal($("#RealTimeMonitoringStatGraphPanelPieDiv_Id"))){
            		if ($("#RealTimeMonitoringStatGraphPanelPieDiv_Id").highcharts() != undefined) {
//            			highchartsResize("RealTimeMonitoringStatGraphPanelPieDiv_Id");
            			
            			
            			var chart = $("#RealTimeMonitoringStatGraphPanelPieDiv_Id").highcharts();
            			var series = chart.series[0];
                        var data = series.data.map(function(point) {
                        	return point.options;
                        });
                        var title = chart.title.textStr;
                        var name = series.name;
                        var colors = [];
                        chart.destroy();
                        ShowRealTimeMonitoringStatPieOrColChat(title, "RealTimeMonitoringStatGraphPanelPieDiv_Id", name, data, colors);
            		}else{
                    	var toolTip=Ext.getCmp("RealTimeMonitoringStatGraphPanelPieToolTip_Id");
                    	if(!isNotVal(toolTip)){
                    		Ext.create('Ext.tip.ToolTip', {
                                id:'RealTimeMonitoringStatGraphPanelPieToolTip_Id',
                        		target: 'RealTimeMonitoringStatGraphPanelPieDiv_Id',
                                html: loginUserLanguageResource.statPieChartToolTip
                            });
                    	}
                    }
            	}
            }
        }
	}]
},{
	title:loginUserLanguageResource.runStatus,
	layout: 'fit',
	closable:false,
	id:'RealTimeMonitoringRunStatusStatGraphPanel_Id',
	autoScroll: true,
	items:[{
		xtype: 'panel',
        layout: 'fit',
        minHeight: otherCardMinHeight,   // 图表最小可视高度
        autoScroll: false,                // 禁止内部滚动
        border: false,
        html: '<div id="RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id" style="width:100%;height:100%;"></div>',
    	listeners: {
            resize: function (abstractcomponent, adjWidth, adjHeight, options) {
            	if(isNotVal($("#RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id"))){
            		if ($("#RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id").highcharts() != undefined) {
//            			highchartsResize("RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id");
            			
            			var chart = $("#RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id").highcharts();
            			var series = chart.series[0];
                        var data = series.data.map(function(point) {
                        	return point.options;
                        });
                        var title = chart.title.textStr;
                        var name = series.name;
                        var colors = [];
                        chart.destroy();
                        ShowRealTimeMonitoringRunStatusStatPieOrColChat(title, "RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id", name, data, colors);
            		}else{
                    	var toolTip=Ext.getCmp("RealTimeMonitoringRunStatusStatGraphPanelPieToolTip_Id");
                    	if(!isNotVal(toolTip)){
                    		Ext.create('Ext.tip.ToolTip', {
                                id:'RealTimeMonitoringRunStatusStatGraphPanelPieToolTip_Id',
                        		target: 'RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id',
                                html: loginUserLanguageResource.statPieChartToolTip
                            });
                    	}
                    }
            	}
            }
        }
	}]
},{
	title:loginUserLanguageResource.numStatus,
	layout: 'fit',
	closable:false,
	id:'RealTimeMonitoringNumStatusStatGraphPanel_Id',
	autoScroll: true,
	items:[{
		xtype: 'panel',
        layout: 'fit',
        minHeight: otherCardMinHeight,   // 图表最小可视高度
        autoScroll: false,                // 禁止内部滚动
        border: false,
    	html: '<div id="RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id" style="width:100%;height:100%;"></div>',
    	listeners: {
            resize: function (abstractcomponent, adjWidth, adjHeight, options) {
            	if(isNotVal($("#RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id"))){
            		if ($("#RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id").highcharts() != undefined) {
//            			highchartsResize("RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id");
            			
            			var chart = $("#RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id").highcharts();
            			var series = chart.series[0];
                        var data = series.data.map(function(point) {
                        	return point.options;
                        });
                        var title = chart.title.textStr;
                        var name = series.name;
                        var colors = [];
                        chart.destroy();
                        ShowRealTimeMonitoringNumStatusStatPieOrColChat(title, "RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id", name, data, colors);
            		}else{
                    	var toolTip=Ext.getCmp("RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id");
                    	if(!isNotVal(toolTip)){
                    		Ext.create('Ext.tip.ToolTip', {
                                id:'RealTimeMonitoringNumStatusStatGraphPanelPieToolTip_Id',
                        		target: 'RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id',
                                html: loginUserLanguageResource.statPieChartToolTip
                            });
                    	}
                    }
            	}
            }
        }
	}]
}
//,{
//	title:loginUserLanguageResource.deviceType,
//	layout: 'fit',
//	hidden: true,
//	id:'RealTimeMonitoringDeviceTypeStatGraphPanel_Id',
//	html: '<div id="RealTimeMonitoringDeviceTypeStatPieDiv_Id" style="width:100%;height:100%;"></div>',
//	listeners: {
//        resize: function (abstractcomponent, adjWidth, adjHeight, options) {
//        	if(isNotVal($("#RealTimeMonitoringStatGraphPanelPieDiv_Id"))){
//        		if ($("#RealTimeMonitoringDeviceTypeStatPieDiv_Id").highcharts() != undefined) {
//        			highchartsResize("RealTimeMonitoringDeviceTypeStatPieDiv_Id");
//        		}else{
//                	var toolTip=Ext.getCmp("RealTimeMonitoringDeviceTypeStatPieToolTip_Id");
//                	if(!isNotVal(toolTip)){
//                		Ext.create('Ext.tip.ToolTip', {
//                            id:'RealTimeMonitoringDeviceTypeStatPieToolTip_Id',
//                    		target: 'RealTimeMonitoringDeviceTypeStatPieDiv_Id',
//                            html: loginUserLanguageResource.statPieChartToolTip
//                        });
//                	}
//                }
//        	}
//        }
//    }
//}
];

var realtimeCurveAndTableTabPanelItems=[{
	title:loginUserLanguageResource.sceneModel,
	id:"RealTimeMonitoringSceneModelTabPanel_Id",
	layout: 'fit'
},{
    title: loginUserLanguageResource.wellboreAnalysis,
    margin: '0 0 0 0',
    padding: 0,
    autoScroll: false,
    scrollable: false,
    id: 'RealTimeMonitoringFSDiagramAnalysisTabPanel_Id',
    //iconCls: 'check3',
    layout: {
        type: 'vbox',
        pack: 'start',
        align: 'stretch'
    },
    items: [{
        border: false,
        margin: '0 0 0 0',
        flex: 1,
        // ★★★ 关键修改1：启用滚动 ★★★
        autoScroll: true,
        layout: {
            type: 'vbox',
            pack: 'start',
            align: 'stretch'
        },
        items: [{
            // —— 第一个 hbox ——
            border: false,
            flex: 1,
            // ★★★ 关键修改2：设置最小高度 ★★★
            minHeight: dynamometerCardMinHeight,
            layout: {
                type: 'hbox',
                pack: 'start',
                align: 'stretch'
            },
            items: [{
                border: true,
                layout: 'fit',
                margin: '0 0 0 0',
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleWellboreDetailsDiv1_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleWellboreDetailsDiv1_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleWellboreDetailsDiv1_id");
                        }
                    }
                }
            }, {
                border: true,
                layout: 'fit',
                margin: '0 0 0 1',
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleWellboreDetailsDiv2_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleWellboreDetailsDiv2_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleWellboreDetailsDiv2_id");
                        }
                    }
                }
            }]
        }, {
            // —— 第二个 hbox ——
            border: false,
            flex: 1,
            // ★★★ 关键修改2：设置最小高度（可与上面不同） ★★★
            minHeight: dynamometerCardMinHeight,
            margin: '1 0 0 0',
            layout: {
                type: 'hbox',
                pack: 'start',
                align: 'stretch'
            },
            items: [{
                border: true,
                layout: 'fit',
                margin: '0 0 0 0',
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleWellboreDetailsDiv3_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleWellboreDetailsDiv3_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleWellboreDetailsDiv3_id");
                        }
                    }
                }
            }, {
                border: true,
                layout: 'fit',
                margin: '0 0 0 1',
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleWellboreDetailsDiv4_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleWellboreDetailsDiv4_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleWellboreDetailsDiv4_id");
                        }
                    }
                }
            }]
        }]
    }]
},{
    title: loginUserLanguageResource.surfaceAnalysis,
    margin: '0 0 0 0',
    padding: 0,
    autoScroll: false,
    scrollable: false,
    id: 'RealTimeMonitoringFSDiagramAnalysisSurfaceTabPanel_Id',
    // hidden: !moduleContentConfig.realTimeMonitoring.FESDiagramResultData,  // 保留原注释
    layout: {
        type: 'vbox',
        pack: 'start',
        align: 'stretch'
    },
    items: [{
        // ★ 新增包裹层：启用滚动，承载最小高度逻辑
        border: false,
        margin: '0 0 0 0',
        flex: 1,
        autoScroll: true,
        layout: {
            type: 'vbox',
            pack: 'start',
            align: 'stretch'
        },
        items: [{
            // —— 第一行 hbox ——
            border: false,
            flex: 1,
            minHeight: dynamometerCardMinHeight,      // 最小高度
            margin: '0 0 0 0',              // 无上边距
            layout: {
                type: 'hbox',
                pack: 'start',
                align: 'stretch'
            },
            items: [{
                border: true,
                layout: 'fit',
                margin: '0 0 0 0',          // 左边距0
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleSurfaceDetailsDiv1_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleSurfaceDetailsDiv1_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleSurfaceDetailsDiv1_id");
                        }
                    }
                }
            }, {
                border: true,
                layout: 'fit',
                margin: '0 0 0 1',          // 左边距1px（分隔线）
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleSurfaceDetailsDiv2_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleSurfaceDetailsDiv2_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleSurfaceDetailsDiv2_id");
                        }
                    }
                }
            }]
        }, {
            // —— 第二行 hbox ——
            border: false,
            flex: 1,
            minHeight: dynamometerCardMinHeight,      // 最小高度
            margin: '1 0 0 0',              // 上边距1px，与第一行分隔
            layout: {
                type: 'hbox',
                pack: 'start',
                align: 'stretch'
            },
            items: [{
                border: true,
                layout: 'fit',
                margin: '0 0 0 0',          // 左边距0（去掉了原 margin-top）
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleSurfaceDetailsDiv3_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleSurfaceDetailsDiv3_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleSurfaceDetailsDiv3_id");
                        }
                    }
                }
            }, {
                border: true,
                layout: 'fit',
                margin: '0 0 0 1',          // 左边距1px
                flex: 1,
                align: 'stretch',
                html: '<div id="FSDiagramAnalysisSingleSurfaceDetailsDiv4_id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (abstractcomponent, adjWidth, adjHeight, options) {
                        if ($("#FSDiagramAnalysisSingleSurfaceDetailsDiv4_id").highcharts() != undefined) {
                            highchartsResize("FSDiagramAnalysisSingleSurfaceDetailsDiv4_id");
                        }
                    }
                }
            }]
        }]
    }]
},{
	title:loginUserLanguageResource.trendCurve,
	id:"RealTimeMonitoringCurveTabPanel_Id",
	layout: 'border',
//	iconCls: (!moduleContentConfig.realTimeMonitoring.FESDiagramResultData)?'check3':null,
	items: [{
		region: 'center',
		layout: 'fit',
		autoScroll: true,
		border: false,
		id:"realTimeMonitoringCurveContent",
		html: '<div id="realTimeMonitoringCurveContainer" class="hbox" style="width:100%;height:100%;display:flex;flex-wrap:wrap;align-content:flex-start;"></div>',
		listeners: {
            resize: function (abstractcomponent, adjWidth, adjHeight, options) {
            	var container=$('#realTimeMonitoringCurveContainer');
    			if(container!=undefined && container.length>0){
    				var containerChildren=container[0].children;
    				if(containerChildren!=undefined && containerChildren.length>0){
    					for(var i=0;i<containerChildren.length;i++){
    						var chart = $("#"+containerChildren[i].id).highcharts(); 
    						if(isNotVal(chart)){
    							highchartsResize(containerChildren[i].id);
    						}
    					}
    				}
    			}
            }
        }
	}]
},{
	title:loginUserLanguageResource.dynamicData,
	id:"RealTimeMonitoringTableTabPanel_Id",
	layout: 'border',
    border: false,
    tbar:[{
    	xtype: 'label',
    	html: loginUserLanguageResource.viewCurveOrTableData,
    	style: {
            marginLeft: '10px',
            fontSize: '11px',
            fontFamily: 'tahoma,arial,verdana,sans-serif',
            color: '#333333'
        }
    },'->',{
         xtype: 'button',
         text: loginUserLanguageResource.exportData,
         iconCls: 'export',
         hidden:false,
         handler: function (v, o) {
				var selectRow= Ext.getCmp("RealTimeMonitoringInfoDeviceListSelectRow_Id").getValue();
				var gridPanel=Ext.getCmp("RealTimeMonitoringListGridPanel_Id");
				gridPanel.getSelectionModel().getSelection()
				if(isNotVal(gridPanel)&&gridPanel.getSelectionModel().getSelection().length>0){
					var selectedItem=gridPanel.getSelectionModel().getSelection()[0];
					exportDeviceRealTimeMonitoringData(selectedItem.data.id,selectedItem.data.deviceName,selectedItem.data.calculateType);
				}
         }
    }],
    items: [{
    	region: 'center',
    	header: false,
    	id: "RealTimeMonitoringInfoDataPanel_Id",
    	layout: 'fit',
    	autoScroll: true,
    	scrollable: true,
    	html:'<div class="RealTimeMonitoringInfoDataTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="RealTimeMonitoringInfoDataTableInfoDiv_id" style="width:100%;height:100%;"></div></div>',
    	listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            	if(deviceRealTimeMonitoringDataJspreadsheetHelper!=null
            			&& deviceRealTimeMonitoringDataJspreadsheetHelper.sheet!=null){
            		deviceRealTimeMonitoringDataJspreadsheetHelper.fitColumns(width);
            	}
            }
        }
    }]
}];

var RealTimeMonitoringRightTabPanelItems=[{
	title:loginUserLanguageResource.deviceControl,
	border: false,
	iconCls: 'check3',
    layout: 'border',
    hideMode:'offsets',
    id:'RealTimeMonitoringRightControlAndVideoPanel',
    items: [{
    	region: 'north',
    	layout: 'fit',
    	height: 220,
    	id:'RealTimeMonitoringRightVideoPanel1',
    	hidden:true,
    	collapsible: true, // 是否折叠
    	header: false,
        split: true, // 竖折叠条
        autoRender:true,
        html: '<div id="RealTimeMonitoringRightVideoDiv1_Id" style="width:100%;height:100%;"></div>',
        listeners: {
        	resize: function (abstractcomponent, adjWidth, adjHeight, options) {
        		if(Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection().length>0){
        			if(videoPlayrHelper.player1!=null){
                		var isFullScreen = isBrowserFullScreen();
                		if(!isFullScreen){
            				var recordData=Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection()[0].data;
                			createVideo(0,recordData,1,true);
            			}
            		}
        		}
        	}
        }
    },{
    	region: 'center',
    	layout: 'border',
    	items: [{
    		region: 'north',
        	layout: 'fit',
        	height: 220,
        	id:'RealTimeMonitoringRightVideoPanel2',
        	hidden:true,
        	collapsible: true, // 是否折叠
        	header: false,
            split: true, // 竖折叠条
            autoRender:true,
            html: '<div id="RealTimeMonitoringRightVideoDiv2_Id" style="width:100%;height:100%;"></div>',
            listeners: {
            	resize: function (abstractcomponent, adjWidth, adjHeight, options) {
            		if(Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection().length>0){
            			if(videoPlayrHelper.player2!=null){
                    		var isFullScreen = isBrowserFullScreen();
                    		if(!isFullScreen){
                				var recordData=Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection()[0].data;
                    			createVideo(0,recordData,2,true);
                			}
                		}
            		}
            	}
            }
    	},{
    		region: 'center',
            id: 'RealTimeMonitoringRightControlPanel',
            border: false,
            layout: 'fit'
//            autoScroll: true,
//            scrollable: true
    	}]
    }]
},{
	title:loginUserLanguageResource.deviceInformation,
	layout: 'border',
	id:'RealTimeMonitoringRightDeviceInfoPanel',
	items:[{
		region: 'center',
		id: 'RealTimeMonitoringRightDeviceAddInfoPanel',
		title:loginUserLanguageResource.additionalInformation,
        border: false,
        layout: 'fit'
	},{
		region: 'south',
		id: 'RealTimeMonitoringRightAuxiliaryDeviceInfoPanel',
		title:loginUserLanguageResource.auxiliaryDevice,
		height: '50%',
		border: false,
        layout: 'fit',
        split: true,
        hidden: false,
        collapsible: true
	}]
}];

Ext.define("AP.view.realTimeMonitoring.RealTimeMonitoringInfoPanel", {
    extend: 'Ext.panel.Panel',
    alias: 'widget.realTimeMonitoringInfoPanel',
    id: 'RealTimeMonitoringInfoPanel_Id',
    layout: 'fit',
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
                    var deviceName = Ext.getCmp('RealTimeMonitoringDeviceListComb_Id').getValue();
                    var new_params = {
                        orgId: leftOrg_Id,
                        deviceType: getDeviceTypeFromTabId("RealTimeMonitoringTabPanel"),
                        deviceName: deviceName
                    };
                    Ext.apply(store.proxy.extraParams,new_params);
                }
            }
        });
        
        var deviceCombo = Ext.create(
                'Ext.form.field.ComboBox', {
                    fieldLabel: loginUserLanguageResource.deviceName,
                    id: "RealTimeMonitoringDeviceListComb_Id",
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
                        	Ext.getCmp("RealTimeMonitoringInfoDeviceListSelectRow_Id").setValue(-1);
                        	Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getStore().loadPage(1);
                        }
                    }
                });
        
        Ext.applyIf(me, {
            items: [{
                border: false,
                layout: 'border',
                items:[{
                	region: 'center',
                	layout: 'border',
                	border: false,
                	items:[{
                        region: 'center',
                        layout: 'border',
                        id:'RealTimeMonitoringCenterPanel_Id',
                        border: false,
                        items:[{
                        	region: 'center',
                        	title:loginUserLanguageResource.deviceOverview,
                        	id:'RealTimeMonitoringInfoDeviceListPanel_Id',
                            border: false,
                            layout: 'fit',
                            tbar:[{
                            	id: 'RealTimeMonitoringInfoDeviceListSelectRow_Id',
                            	xtype: 'textfield',
                                value: -1,
                                hidden: true
                             },{
                            	id: 'RealTimeMonitoringStatSelectFESdiagramResult_Id',
                            	xtype: 'textfield',
                                value: '',
                                hidden: true
                             },{
                            	id: 'RealTimeMonitoringStatSelectCommStatus_Id',
                            	xtype: 'textfield',
                                value: '',
                                hidden: true
                             },{
                            	id: 'RealTimeMonitoringStatSelectRunStatus_Id',
                            	xtype: 'textfield',
                                value: '',
                                hidden: true
                             },{
                            	id: 'RealTimeMonitoringStatSelectNumStatus_Id',
                            	xtype: 'textfield',
                                value: '',
                                hidden: true
                             },{
                            	id: 'RealTimeMonitoringStatSelectDeviceType_Id',
                            	xtype: 'textfield',
                                value: '',
                                hidden: true
                             },{
                                 id: 'RealTimeMonitoringColumnStr_Id',
                                 xtype: 'textfield',
                                 value: '',
                                 hidden: true
                             },{
                                 id: 'rodStressChart_ShowMaxRodStress_Id',
                                 xtype: 'textfield',
                                 value: '0',
                                 hidden: true
                             },{
                                 id: 'rodStressChart_ShowRodStressRange_Id',
                                 xtype: 'textfield',
                                 value: '0',
                                 hidden: true
                             },{
                                 xtype: 'button',
                                 text: loginUserLanguageResource.refresh,
                                 iconCls: 'note-refresh',
                                 hidden:false,
                                 handler: function (v, o) {
                                	 realTimeDataRefresh();
                        		}
                     		},'-',deviceCombo,'-', {
                                 xtype: 'button',
                                 text: loginUserLanguageResource.exportData,
                                 iconCls: 'export',
                                 hidden:false,
                                 handler: function (v, o) {
//                                	 Ext.MessageBox.alert('', '');
                                	 var orgId = Ext.getCmp('leftOrg_Id').getValue();
                                	 var deviceName = Ext.getCmp('RealTimeMonitoringDeviceListComb_Id').getValue();
                                	 var FESdiagramResultStatValue=Ext.getCmp("RealTimeMonitoringStatSelectFESdiagramResult_Id").getValue();
                                 	 var commStatusStatValue=Ext.getCmp("RealTimeMonitoringStatSelectCommStatus_Id").getValue();
                                 	 var runStatusStatValue=Ext.getCmp("RealTimeMonitoringStatSelectRunStatus_Id").getValue();
                                 	 var numStatusStatValue=Ext.getCmp("RealTimeMonitoringStatSelectNumStatus_Id").getValue();
                                 	 var deviceTypeStatValue=Ext.getCmp("RealTimeMonitoringStatSelectDeviceType_Id").getValue();
                                	 var deviceType=getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
                                	 
                                	 var dictDeviceType=deviceType;
                                	 if(dictDeviceType.includes(",")){
                                		 dictDeviceType=getDeviceTypeFromTabId_first("RealTimeMonitoringTabPanel");
                                 	 }
                                	 
                                	 var fileName=loginUserLanguageResource.realtimeMonitoringExpFileName;
                                	 var title=loginUserLanguageResource.realtimeMonitoringExpFileName;
                                	 var columnStr=Ext.getCmp("RealTimeMonitoringColumnStr_Id").getValue();
                                	 exportRealTimeMonitoringDataExcel(orgId,deviceType,deviceName,dictDeviceType,FESdiagramResultStatValue,commStatusStatValue,runStatusStatValue,numStatusStatValue,deviceTypeStatValue,fileName,title,columnStr);
                                 }
                             }, '->', {
                             	xtype: 'button',
                                text:loginUserLanguageResource.showHistory,
                                tooltip:loginUserLanguageResource.showHistoryBtnTooltip,
                                handler: function (v, o) {
                                	var selectRow= Ext.getCmp("RealTimeMonitoringInfoDeviceListSelectRow_Id").getValue();
                            		var gridPanel=Ext.getCmp("RealTimeMonitoringListGridPanel_Id");
                            		if(isNotVal(gridPanel)){
                            			var record=gridPanel.getStore().getAt(selectRow);
                            			gotoDeviceHistory(record.data.id,record.data.deviceName,record.data.deviceType);
                            		}
                                }
                            }]
                        },{
                        	region: 'south',
                        	split: true,
                            collapsible: true,
                        	height: '50%',
                        	xtype: 'tabpanel',
                        	id:'RealTimeMonitoringStatTabPanel',
//                        	activeTab: (!moduleContentConfig.realTimeMonitoring.FESDiagramResultData)?1:0,
                        	activeTab:0,
                            header: false,
                            closable:true,
                			closeAction:'hide',
                    		tabPosition: 'top',
//                    		hidden:statTabHide,
//                    		items: realtimeStatTabItems,
                    		hidden:true,
                    		items:[],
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
                					if(newCard.id=="RealTimeMonitoringFESdiagramResultStatGraphPanel_Id"){
                						loadAndInitFESdiagramResultStat(true);
                					}else if(newCard.id=="RealTimeMonitoringStatGraphPanel_Id"){
                						loadAndInitCommStatusStat(true);
                					}else if(newCard.id=="RealTimeMonitoringRunStatusStatGraphPanel_Id"){
                						loadAndInitRunStatusStat(true);
                					}else if(newCard.id=="RealTimeMonitoringNumStatusStatGraphPanel_Id"){
                						loadAndInitNumStatusStat(true);
                					}else if(newCard.id=="RealTimeMonitoringDeviceTypeStatGraphPanel_Id"){
                						loadAndInitDeviceTypeStat(true);
                					}
                					Ext.getCmp('RealTimeMonitoringDeviceListComb_Id').setValue('');
            						Ext.getCmp('RealTimeMonitoringDeviceListComb_Id').setRawValue('');
            						
//            						Ext.getCmp('RealTimeMonitoringListGridPanel_Id').getStore().loadPage(1);
            						refreshRealtimeDeviceListDataByPage(parseInt(Ext.getCmp("selectedDeviceId_global").getValue()),0,Ext.getCmp('RealTimeMonitoringListGridPanel_Id'),'AP.store.realTimeMonitoring.RealTimeMonitoringWellListStore');
                				}
                			}
                        }]
                    },{
                    	region: 'east',
                        width: '60%',
                        split: true,
                        collapsible: true,
                        xtype: 'tabpanel',
                		id:"RealTimeMonitoringCurveAndTableTabPanel",
//                		activeTab: (!moduleContentConfig.realTimeMonitoring.FESDiagramResultData)?2:0,
                		activeTab:0,
                		border: false,
                		tabPosition: 'top',
//                		items: realtimeCurveAndTableTabPanelItems,
                		items:[],
//                		hidden:true,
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
            					var selectRow= Ext.getCmp("RealTimeMonitoringInfoDeviceListSelectRow_Id").getValue();
            					var gridPanel=Ext.getCmp("RealTimeMonitoringListGridPanel_Id");
            					
            					if(isNotVal(gridPanel)&&gridPanel.getSelectionModel().getSelection().length>0){
            						if(newCard.id=="RealTimeMonitoringSceneModelTabPanel_Id"){
                						var selectedItem=gridPanel.getSelectionModel().getSelection()[0];
                						CreateDeviceSceneModel(selectedItem.data.id,selectedItem.data.deviceName,getDeviceTypeFromTabId("RealTimeMonitoringTabPanel"),selectedItem.data.calculateType);
                					}else if(newCard.id=="RealTimeMonitoringCurveTabPanel_Id"){
            							deviceRealtimeMonitoringCurve(0);
                					}else if(newCard.id=="RealTimeMonitoringTableTabPanel_Id"){
                						var selectedItem=gridPanel.getSelectionModel().getSelection()[0];
                            			CreateDeviceRealTimeMonitoringDataTable(selectedItem.data.id,selectedItem.data.deviceName,getDeviceTypeFromTabId("RealTimeMonitoringTabPanel"),selectedItem.data.calculateType);
                					}else{
                						Ext.create('AP.store.realTimeMonitoring.SingleFESDiagramDetailsChartsStore');
                					}
            					}
            				},
            				beforeCollapse: function (panel, eOpts) {
                            	var container=$('#realTimeMonitoringCurveContainer');
    		        			if(container!=undefined && container.length>0){
    		        				var containerChildren=container[0].children;
    		        				if(containerChildren!=undefined && containerChildren.length>0){
    		        					for(var i=0;i<containerChildren.length;i++){
    		        						$("#"+containerChildren[i].id).hide(); 
    		        					}
    		        				}
    		        			}
                            },
                            expand: function (panel, eOpts) {
                            	var container=$('#realTimeMonitoringCurveContainer');
    		        			if(container!=undefined && container.length>0){
    		        				var containerChildren=container[0].children;
    		        				if(containerChildren!=undefined && containerChildren.length>0){
    		        					for(var i=0;i<containerChildren.length;i++){
    		        						$("#"+containerChildren[i].id).show(); 
    		        					}
    		        				}
    		        			}
                            }
                		}
                	}]
                },{
                	region: 'east',
                	width: '18%',
                	xtype: 'tabpanel',
                	id:"RealTimeMonitoringRightTabPanel",
            		activeTab: 0,
            		border: false,
            		split: true,
                    collapsible: true,
                    header: false,
            		tabPosition: 'top',
//            		items: RealTimeMonitoringRightTabPanelItems,
//            		hidden:true,
            		items:[],
            		listeners: {
            			beforetabchange ( tabPanel, newCard, oldCard, eOpts ) {
            				if(oldCard!=undefined){
            					oldCard.setIconCls(null);
            				}
            				if(newCard!=undefined){
            					newCard.setIconCls('check3');
            				}
            			},
            			tabchange: function (tabPanel, newCard, oldCard,obj) {
                    		if(newCard.id=="RealTimeMonitoringRightControlAndVideoPanel"){
                            	if(Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection().length>0){
                            		createVideo(0,Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection()[0].data);
                            		var controlGridPanel=Ext.getCmp("RealTimeMonitoringControlDataGridPanel_Id");
                        			if(isNotVal(controlGridPanel)){
                        				controlGridPanel.getStore().load();
                        			}else{
                        				Ext.create('AP.store.realTimeMonitoring.RealTimeMonitoringDeviceControlStore');
                        			}
                            	}else{
                            		var videoPanel1=Ext.getCmp("RealTimeMonitoringRightVideoPanel1");
                            		var videoPanel2=Ext.getCmp("RealTimeMonitoringRightVideoPanel2");
                            		if(videoPlayrHelper.player1!=null && videoPlayrHelper.player1.pluginStatus.state.play){
                            			videoPlayrHelper.player1.stop();
                            		}
                            		if(videoPlayrHelper.player2!=null && videoPlayrHelper.player2.pluginStatus.state.play){
                            			videoPlayrHelper.player2.stop();
                            		}
                            		videoPanel1.hide();
                            		videoPanel2.hide();
                            		Ext.getCmp("RealTimeMonitoringRightControlPanel").removeAll();
                            	}
                    		}else{
                    			if(videoPlayrHelper.player1!=null && videoPlayrHelper.player1.pluginStatus.state.play){
                    				videoPlayrHelper.player1.stop();
                    			}
                    			if(videoPlayrHelper.player2!=null && videoPlayrHelper.player2.pluginStatus.state.play){
                    				videoPlayrHelper.player2.stop();
                    			}
                    			
                    			if(newCard.id=="RealTimeMonitoringRightDeviceInfoPanel"){
                    				if(Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection().length>0){
                    					Ext.create('AP.store.realTimeMonitoring.RealTimeMonitoringAddInfoStore');
                    				}
                    			}
                    		}
                        }
                    }
                }]
                
//                items: [{}, {
//                	region: 'east',
//                    width: '68%',
//                    id:'RealTimeMonitoringEastPanel_Id',
//                    autoScroll: false,
//                    split: true,
//                    collapsible: true,
//                    layout: 'border',
//                    header: false,
//                    items:[{},{}],
//                    listeners: {
//                        
//                    }
//                }]
            }]
        });
        me.callParent(arguments);
    }
});

function viewItemRealTimeCurve(itemName, itemValue, cellInfo) {
    var curveWin = Ext.create('AP.view.realTimeMonitoring.ItemRealtimeCurveWindow');
    curveWin.on('afterrender', function () {
        Ext.getCmp('RealtimeCurveItemName_Id').setValue(itemName);
        Ext.getCmp('RealtimeCurveItemCode_Id').setValue(cellInfo.column);
        Ext.getCmp('RealtimeCurveItemType_Id').setValue(cellInfo.type);
        Ext.getCmp('RealtimeCurveItemResolutionMode_Id').setValue(cellInfo.resolutionMode);

        // ★ 新增：可选写入设备信息（来自场景模型标注双击）
        //   若 cellInfo 里没有这些字段，则保持空 → 窗口内部会回退到实时表选中行（旧行为）
        var devIdField = Ext.getCmp('RealtimeCurveDeviceId_Id');
        if (devIdField) devIdField.setValue(cellInfo.deviceId != null ? cellInfo.deviceId : '');

        var devNameField = Ext.getCmp('RealtimeCurveDeviceName_Id');
        if (devNameField) devNameField.setValue(cellInfo.deviceName != null ? cellInfo.deviceName : '');

        var calcTypeField = Ext.getCmp('RealtimeCurveCalculateType_Id');
        if (calcTypeField) calcTypeField.setValue(cellInfo.calculateType != null ? cellInfo.calculateType : '');
    }, { single: true });
    curveWin.show();
}

/**
 * 打开"实时数据表"窗口
 *
 * ★ 若 cellInfo.fromSceneModelAnnotation 为真（从场景模型标注双击进入），
 *   窗口标题改为"动态数据 - 设备名.数据项"，与从动态数据表双击进入的场景做区分。
 *
 * ★ 同时把 cellInfo 里的设备信息写入窗口隐藏字段，
 *   否则 CreateItemRealtimeDataTable 会回退到概览表选中行，用错设备查询数据。
 */
function viewItemRealTimeDataTable(itemName, itemValue, cellInfo) {
    var dataWin = Ext.create('AP.view.realTimeMonitoring.ItemRealtimeDataWindow');

    // ★ 根据来源区分窗口标题
    if (cellInfo && cellInfo.fromSceneModelAnnotation) {
        var devName = isNotVal(cellInfo.deviceName) ? cellInfo.deviceName
                    : (isNotVal(cellInfo.deviceId)   ? cellInfo.deviceId : '');
        var titleText = loginUserLanguageResource.dynamicData;
        if (isNotVal(devName)) {
            titleText = titleText + ' - ' + devName + "." + itemName;
        }
        try { dataWin.setTitle(titleText); } catch (e) {}
    }

    dataWin.on('afterrender', function() {
        Ext.getCmp('RealtimeDataItemName_Id').setValue(itemName);
        Ext.getCmp('RealtimeDataItemCode_Id').setValue(cellInfo.column);
        Ext.getCmp('RealtimeDataItemType_Id').setValue(cellInfo.type);
        Ext.getCmp('RealtimeDataItemResolutionMode_Id').setValue(cellInfo.resolutionMode);

        if ((cellInfo.type == 0 || cellInfo.type == 5) && cellInfo.resolutionMode == 0) {
            Ext.getCmp('RealtimeDataItemBitIndex_Id').setValue(cellInfo.bitIndex);
        } else {
            Ext.getCmp('RealtimeDataItemBitIndex_Id').setValue('');
        }

        // ★★★ 新增：写入设备信息到窗口隐藏字段
        //   _resolveItemRealtimeDeviceInfo 优先读这些字段；
        //   为空时才回退到实时表选中行（旧路径）。
        //   这一步是修复"双击标注后查询的是概览表选中设备"的关键。
        var devIdField = Ext.getCmp('RealtimeDataDeviceId_Id');
        if (devIdField) devIdField.setValue(cellInfo.deviceId != null ? cellInfo.deviceId : '');

        var devNameField = Ext.getCmp('RealtimeDataDeviceName_Id');
        if (devNameField) devNameField.setValue(cellInfo.deviceName != null ? cellInfo.deviceName : '');

        var calcTypeField = Ext.getCmp('RealtimeDataCalculateType_Id');
        if (calcTypeField) calcTypeField.setValue(cellInfo.calculateType != null ? cellInfo.calculateType : '');
    }, { single: true });

    dataWin.show();
}

function viewDeviceRealTimeMonitoringData(row,col){
	if(deviceRealTimeMonitoringDataJspreadsheetHelper!=null && deviceRealTimeMonitoringDataJspreadsheetHelper.sheet!=null && row>0){
		if(col%2==1){
			col=(col-1)/2;
		}else{
			col=col/2;
		}
		
		var cellInfo=null;
		for(var i=0;i<deviceRealTimeMonitoringDataJspreadsheetHelper.CellInfo.length;i++){
			if(deviceRealTimeMonitoringDataJspreadsheetHelper.CellInfo[i].row==row && deviceRealTimeMonitoringDataJspreadsheetHelper.CellInfo[i].col==col){
				cellInfo=deviceRealTimeMonitoringDataJspreadsheetHelper.CellInfo[i];
			}
		}
		if(cellInfo!=null){
			var itemName=deviceRealTimeMonitoringDataJspreadsheetHelper.sheet.getValueFromCoords(col*2,row);
			var itemValue=deviceRealTimeMonitoringDataJspreadsheetHelper.sheet.getValueFromCoords(col*2+1,row);
			var info=itemName+':'+itemValue;
			if(cellInfo.type==0){
				if(cellInfo.resolutionMode==2){
					info+=',采集数据量';
					if(cellInfo.columnDataType.toUpperCase()!='string'.toUpperCase() && isNumber(itemValue)){
						viewItemRealTimeCurve(itemName,itemValue,cellInfo);
					}else{
						viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
					}
				}else if(cellInfo.resolutionMode==0){
					info+=',采集开关量';
					viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
				}else if(cellInfo.resolutionMode==1){
					info+=',采集枚举量';
					viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
				}
			}else if(cellInfo.type==1){
				info+=',计算项';
				if(isNumByCalculateItemCode(cellInfo.column)){
					viewItemRealTimeCurve(itemName,itemValue,cellInfo);
				}else{
					viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
				}
//				if(isNumber(itemValue)){
//					viewItemRealTimeCurve(itemName,itemValue,cellInfo);
//				}else{
//					viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
//				}
			}else if(cellInfo.type==3){
				info+=',录入项';
				if(isNumber(itemValue)){
					viewItemRealTimeCurve(itemName,itemValue,cellInfo);
				}else{
					viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
				}
			}else if(cellInfo.type==5){
				if(cellInfo.resolutionMode==2){
					info+=',协议拓展项数据量';
					if(isNumber(itemValue)){
						viewItemRealTimeCurve(itemName,itemValue,cellInfo);
					}else{
						viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
					}
				}else if(cellInfo.resolutionMode==0){
					info+=',协议拓展项开关量';
					viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
				}else if(cellInfo.resolutionMode==1){
					info+=',协议拓展项枚举量';
					viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
				}else if(cellInfo.resolutionMode==7){
					info+=',协议拓展项数值运算项';
					if(isNumber(itemValue)){
						viewItemRealTimeCurve(itemName,itemValue,cellInfo);
					}else{
						viewItemRealTimeDataTable(itemName,itemValue,cellInfo);
					}
				}	
			}
			console.log(info);
		}
	}
	
}

function CreateDeviceSceneModel(deviceId, deviceName, deviceType, calculateType){
	var panelId = "RealTimeMonitoringSceneModelTabPanel_Id";
    var panel = Ext.getCmp(panelId);
    if (!panel) return;

    // 清空原有内容
    panel.removeAll(true);

    // 只传 deviceId，是否有配置由后端判断
    var scenePanel = Ext.create('AP.view.realTimeMonitoring.RealTimeMonitoringSceneModelPanel', {
        deviceId: deviceId,
        deviceName: deviceName
    });

    panel.add(scenePanel);
}

function CreateDeviceRealTimeMonitoringDataTable(deviceId,deviceName,deviceType,calculateType){
	if(deviceRealTimeMonitoringDataJspreadsheetHelper!=null){
		if(deviceRealTimeMonitoringDataJspreadsheetHelper.destroy!=undefined){
			deviceRealTimeMonitoringDataJspreadsheetHelper.destroy();
		}
		deviceRealTimeMonitoringDataJspreadsheetHelper=null;
	}
	
	if(Ext.getCmp("RealTimeMonitoringInfoDataPanel_Id")!=undefined){
		Ext.getCmp("RealTimeMonitoringInfoDataPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/realTimeMonitoringController/getDeviceRealTimeMonitoringData',
		success:function(response) {
			if(isNotVal(Ext.getCmp("RealTimeMonitoringInfoDataPanel_Id"))){
				Ext.getCmp("RealTimeMonitoringInfoDataPanel_Id").getEl().unmask();
            }
			try{
				var result =  Ext.JSON.decode(response.responseText);
				var totalRoot = result.totalRoot || [];
				if(deviceRealTimeMonitoringDataJspreadsheetHelper==null || deviceRealTimeMonitoringDataJspreadsheetHelper.sheet==null){
					deviceRealTimeMonitoringDataJspreadsheetHelper = DeviceRealTimeMonitoringDataJspreadsheetHelper.createNew("RealTimeMonitoringInfoDataTableInfoDiv_id");
					deviceRealTimeMonitoringDataJspreadsheetHelper.CellInfo=result.CellInfo || [];
					if(totalRoot.length==0){
						var emptyRows=[];
						for(var i=0;i<30;i++){emptyRows.push({});}
						deviceRealTimeMonitoringDataJspreadsheetHelper.sourceData=emptyRows;
						deviceRealTimeMonitoringDataJspreadsheetHelper.createTable(emptyRows);
					}else{
						deviceRealTimeMonitoringDataJspreadsheetHelper.sourceData=totalRoot;
						deviceRealTimeMonitoringDataJspreadsheetHelper.createTable(totalRoot);
					}
				}else{
					deviceRealTimeMonitoringDataJspreadsheetHelper.CellInfo=result.CellInfo || [];
					deviceRealTimeMonitoringDataJspreadsheetHelper.sourceData=totalRoot;
					deviceRealTimeMonitoringDataJspreadsheetHelper.loadData(totalRoot);
				}
			}catch(e){
				console.error(e);
			}
		},
		failure:function(){
			var panel=Ext.getCmp("RealTimeMonitoringInfoDataPanel_Id");
			if(panel!=undefined){
				panel.getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			deviceId:deviceId,
			deviceName:deviceName,
			deviceType:deviceType,
			calculateType:calculateType
        }
	});
};

function fitRealTimeMonitoringJspColumns(helper, instance, containerWidth) {
	if (!helper || !instance) return;
	if (!containerWidth) {
		var container = document.getElementById(helper.divid);
		if (container) {
			containerWidth = container.clientWidth;
			if ((!containerWidth || containerWidth <= 0) && container.parentNode) {
				containerWidth = container.parentNode.clientWidth;
			}
		}
	}
	if (!containerWidth || containerWidth <= 0) return;
	if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	helper._resizeTimer = setTimeout(function () {
		if (!helper.sheet || helper.sheet !== instance) return;
		var cols = instance.options.columns || [];
		var visible = [];
		var totalBase = 0;
		for (var i = 0; i < cols.length; i++) {
			if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
			var baseW = parseInt(cols[i]._baseWidth, 10) || parseInt(cols[i].width, 10) || 100;
			visible.push({ index: i, baseWidth: baseW });
			totalBase += baseW;
		}
		if (visible.length === 0 || totalBase <= 0) return;
		var rowHeadW = 0;
		try {
			var rh = instance.table.querySelector('td.jss_row');
			if (rh && rh.offsetWidth) rowHeadW = rh.offsetWidth;
		} catch (e) {}
		var avail = containerWidth - rowHeadW - 5;
		if (avail <= 0) return;
		var widths = [];
		var total = 0;
		for (var j = 0; j < visible.length; j++) {
			var nw = Math.floor(avail * (visible[j].baseWidth / totalBase));
			if (nw < 20) nw = 20;
			widths.push(nw);
			total += nw;
		}
		if (total < avail) {
			widths[widths.length - 1] += (avail - total);
		}
		for (var k = 0; k < visible.length; k++) {
			try {
				instance.setWidth(visible[k].index, widths[k]);
			} catch (e2) {}
		}
	}, 40);
}

function bindRealTimeMonitoringJspTooltip(helper, element) {
	$(element).off('.jspRealtimeDataTip');
	$(element).on('mouseover.jspRealtimeDataTip', 'td[data-y]', function (e) {
		var x = parseInt($(this).attr('data-x'), 10);
		var y = parseInt($(this).attr('data-y'), 10);
		if (isNaN(x) || isNaN(y) || !helper.sheet) return;
		var rawValue = helper.sheet.getValueFromCoords(x, y);
		if (helper.normalize) rawValue = helper.normalize(rawValue);
		if (!isNotVal(rawValue)) return;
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
		if (!isNotVal(td.tip)) {
			td.tip = Ext.create('Ext.tip.ToolTip', {
				target: e.target,
				maxWidth: 900,
				html: showValue
			});
			if (helper._tips) helper._tips.push(td.tip);
		} else {
			td.tip.setHtml(showValue);
		}
	});
}

var DeviceRealTimeMonitoringDataJspreadsheetHelper = {
		createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.validresult=true;//数据校验
	        helper.colHeaders=[];
	        helper.columns=[];
	        helper.fields=['name1','value1','name2','value2','name3','value3'];
	        helper.CellInfo=[];
	        helper.sourceData=[];
	        helper._loading=false;
	        helper._allowChange=false;
	        helper._resizeTimer=null;
	        helper._tips=[];

	        helper.normalize = function (v) {
	            if (v === '\u00A0') return '';
	            return (v === null || v === undefined) ? '' : v;
	        };

	        helper.to2DArray = function (data) {
	            var list = data || [];
	            var rows = [];
	            for (var i = 0; i < list.length; i++) {
	                var row = list[i] || {};
	                var arr = [];
	                if (Array.isArray(row)) {
	                    for (var j = 0; j < helper.fields.length; j++) {
	                        arr.push(helper.normalize(row[j]));
	                    }
	                } else {
	                    for (var k = 0; k < helper.fields.length; k++) {
	                        arr.push(helper.normalize(row[helper.fields[k]]));
	                    }
	                }
	                rows.push(arr);
	            }
	            if (rows.length === 0) {
	                for (var n = 0; n < 30; n++) {
	                    rows.push(['', '', '', '', '', '']);
	                }
	            }
	            return rows;
	        };

	        helper.renderCell = function (td, value, x, y) {
	            if (!td) return;
	            x = parseInt(x, 10);
	            y = parseInt(y, 10);
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';
	            td.style.textAlign = 'center';
	            td.style.color = '#000000';
	            td.style.backgroundColor = '';
	            td.style.fontWeight = '';
	            td.style.fontStyle = '';
	            td.style.fontSize = '';
	            td.style.border = '';
	            td.style.height = '';
	            if (y == 0) {
	                td.style.fontSize = '20px';
	                td.style.height = '40px';
	            }
	            if (y % 2 == 1 && y > 0) {
	                td.style.backgroundColor = '#f5f5f5';
	            }
	            var AlarmShowStyle = null;
	            try {
	                var styleCmp = Ext.getCmp("AlarmShowStyle_Id");
	                if (styleCmp && isNotVal(styleCmp.getValue())) {
	                    AlarmShowStyle = Ext.JSON.decode(styleCmp.getValue());
	                }
	            } catch (e) {}
	            for (var i = 0; i < helper.CellInfo.length; i++) {
	                var info = helper.CellInfo[i];
	                if (isNotVal(info.realtimeColor)) {
	                    var row2 = info.row;
	                    var col2 = info.col * 2;
	                    if (y == row2 && x == col2) {
	                        td.style.color = '#' + info.realtimeColor;
	                    }
	                }
	                if (isNotVal(info.realtimeBgColor)) {
	                    var row2b = info.row;
	                    var col2b = info.col * 2;
	                    if (y == row2b && x == col2b) {
	                        td.style.backgroundColor = '#' + info.realtimeBgColor;
	                    }
	                }
	                if (info.alarmLevel >= 0) {
	                    var row2c = info.row;
	                    var col2c = info.col * 2 + 1;
	                    if (y == row2c && x == col2c) {
	                        var cellAlarmLevel = info.alarmLevel;
	                        var cellTriggerAlarm = info.triggerAlarm;
	                        var cellSuppressStatus = info.suppressStatus;
	                        var cellPendingDelay = info.pendingDelay;
	                        var isPersisting = false;
	                        if (cellSuppressStatus == 2) {
	                            cellAlarmLevel = 0;
	                        } else if (cellPendingDelay === true) {
	                            cellAlarmLevel = 0;
	                        } else if (cellTriggerAlarm === false && cellAlarmLevel > 0) {
	                            isPersisting = true;
	                        }
	                        if (isPersisting) {
	                            var backgroundColor = '000000';
	                            if (AlarmShowStyle && AlarmShowStyle.Data) {
	                                if (cellAlarmLevel == 100) {
	                                    backgroundColor = AlarmShowStyle.Data.FirstLevel.BackgroundColor;
	                                } else if (cellAlarmLevel == 200) {
	                                    backgroundColor = AlarmShowStyle.Data.SecondLevel.BackgroundColor;
	                                } else if (cellAlarmLevel == 300) {
	                                    backgroundColor = AlarmShowStyle.Data.ThirdLevel.BackgroundColor;
	                                }
	                            }
	                            var persistBg = color16ToRgba('#' + backgroundColor, 0.15);
	                            td.style.backgroundColor = persistBg;
	                            if (AlarmShowStyle && AlarmShowStyle.Data && AlarmShowStyle.Data.Normal) {
	                                td.style.color = '#' + AlarmShowStyle.Data.Normal.Color;
	                            }
	                            td.style.border = '1px dashed #ccc';
	                            td.style.fontStyle = 'italic';
	                            td.style.fontWeight = 'normal';
	                        } else {
	                            if (cellAlarmLevel > 0) {
	                                td.style.fontWeight = 'bold';
	                            }
	                            if (AlarmShowStyle && AlarmShowStyle.Data) {
	                                if (cellAlarmLevel == 0) {
	                                    if (AlarmShowStyle.Data.Normal.Opacity != 0) {
	                                        td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.Normal.BackgroundColor, AlarmShowStyle.Data.Normal.Opacity);
	                                    }
	                                    td.style.color = '#' + AlarmShowStyle.Data.Normal.Color;
	                                } else if (cellAlarmLevel == 100) {
	                                    if (AlarmShowStyle.Data.FirstLevel.Opacity != 0) {
	                                        td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.FirstLevel.BackgroundColor, AlarmShowStyle.Data.FirstLevel.Opacity);
	                                    }
	                                    td.style.color = '#' + AlarmShowStyle.Data.FirstLevel.Color;
	                                } else if (cellAlarmLevel == 200) {
	                                    if (AlarmShowStyle.Data.SecondLevel.Opacity != 0) {
	                                        td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.SecondLevel.BackgroundColor, AlarmShowStyle.Data.SecondLevel.Opacity);
	                                    }
	                                    td.style.color = '#' + AlarmShowStyle.Data.SecondLevel.Color;
	                                } else if (cellAlarmLevel == 300) {
	                                    if (AlarmShowStyle.Data.ThirdLevel.Opacity != 0) {
	                                        td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.ThirdLevel.BackgroundColor, AlarmShowStyle.Data.ThirdLevel.Opacity);
	                                    }
	                                    td.style.color = '#' + AlarmShowStyle.Data.ThirdLevel.Color;
	                                }
	                            }
	                        }
	                    }
	                }
	            }
	        };

	        helper.buildColumns = function () {
	            var cols = [];
	            for (var i = 0; i < helper.fields.length; i++) {
	                cols.push({
	                    type: 'text',
	                    title: '',
	                    name: helper.fields[i],
	                    width: (i % 2 === 0) ? 120 : 80,
	                    _baseWidth: (i % 2 === 0) ? 30 : 20,
	                    readOnly: true,
	                    align: 'center',
	                    render: (function () {
	                        return function (td, value, x, y) {
	                            helper.renderCell(td, value, x, y);
	                        };
	                    })()
	                });
	            }
	            helper.columns = cols;
	            return cols;
	        };

	        helper.destroyTips = function () {
	            if (!helper._tips) return;
	            for (var i = 0; i < helper._tips.length; i++) {
	                try {
	                    if (helper._tips[i] && !helper._tips[i].isDestroyed) {
	                        helper._tips[i].destroy();
	                    }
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
	                if (typeof helper.sheet.hideIndex === 'function') {
	                    helper.sheet.hideIndex();
	                }
	            } catch (e2) {}
	            try {
	                var mergeCells = helper.sheet.options && helper.sheet.options.mergeCells;
	                if (!mergeCells || !mergeCells['A1']) {
	                    helper.sheet.setMerge('A1', 6, 1);
	                }
	            } catch (e3) {}
                
                try {
                	if (helper.sheet && typeof helper.sheet.resetSelection === 'function') {
                		helper.sheet.resetSelection();
                	}
                } catch(e) {}
	        };

	        helper.getSheetRoot = function () {
	            var el = document.getElementById(helper.divid);
	            if (!el) return null;
	            return el.querySelector('.jss_spreadsheet') || el;
	        };

	        helper.focusSheet = function () {
	            var sheet = helper.sheet;
	            if (!sheet) return;
	            try { jspreadsheet.current = sheet; } catch (e) {}
	            var root = sheet.element || helper.getSheetRoot();
	            if (!root) return;
	            try { root.focus({ preventScroll: true }); } catch (e) {
	                try { root.focus(); } catch (e2) {}
	            }
	        };

	        helper.getSelectionText = function (sheet) {
	            if (!sheet || !sheet.selectedCell) return '';
	            var sel = sheet.selectedCell;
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

	        helper.copySelection = function () {
	            var sheet = helper.sheet;
	            if (!sheet) return;
	            var text = helper.getSelectionText(sheet);
	            if (!text) return;
	            if (navigator.clipboard && navigator.clipboard.writeText) {
	                try {
	                    navigator.clipboard.writeText(text);
	                    return;
	                } catch (e) {}
	            }
	            var ta = document.createElement('textarea');
	            ta.value = text;
	            ta.setAttribute('readonly', 'readonly');
	            ta.style.position = 'fixed';
	            ta.style.left = '-9999px';
	            ta.style.top = '0';
	            document.body.appendChild(ta);
	            try {
	                ta.select();
	                document.execCommand('copy');
	            } catch (e2) {}
	            document.body.removeChild(ta);
	        };

	        helper.bindEvents = function (element) {
	            $(element).off('.jspRealtimeDataEvents');
	            $(element).on('dblclick.jspRealtimeDataEvents', 'td[data-y]', function (e) {
	                if (!helper.sheet) return;
	                var x = parseInt($(this).attr('data-x'), 10);
	                var y = parseInt($(this).attr('data-y'), 10);
	                if (isNaN(x) || isNaN(y)) return;
	                viewDeviceRealTimeMonitoringData(y, x);
	            });
	            $(element).on('mousedown.jspRealtimeDataEvents', 'td[data-y]', function (e) {
	                if (!helper.sheet) return;
	                if (!helper.sheet.edition
	                        || !helper.sheet.edition[0]) {
	                    helper.focusSheet();
	                }
	            });
	            if (!element.__jspRealtimeDataKeys) {
	                element.__jspRealtimeDataKeys = true;
	                element.addEventListener('keydown', function (ev) {
	                    if (!ev || (!ev.ctrlKey && !ev.metaKey) || ev.altKey || ev.shiftKey) return;
	                    var key = String(ev.key || '').toLowerCase();
	                    if (key !== 'c') return;
	                    var sheet = helper.sheet;
	                    if (!sheet || (sheet.edition && sheet.edition[0])) return;
	                    if (window.getSelection && String(window.getSelection())) return;
	                    if (!sheet.selectedCell) return;
	                    ev.preventDefault();
	                    ev.stopPropagation();
	                    helper.copySelection();
	                }, true);
	            }
	            bindRealTimeMonitoringJspTooltip(helper, element);
	        };

	        helper.fitColumns = function (containerWidth) {
	            if (!helper.sheet) return;
	            fitRealTimeMonitoringJspColumns(helper, helper.sheet, containerWidth);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            var columns = helper.buildColumns();
	            var rows = helper.to2DArray(data);
	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                contextMenu: function () { return false; },
	                onload: function () {
	                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
	                        helper.sheet = worksheets[0];
	                    }
	                    helper.applyLayout(element);
	                    helper.bindEvents(element);
	                    helper.fitColumns(element.clientWidth);
	                },
	                onbeforechange: function (instance, cell, x, y, value) {
	                    if (helper._allowChange) return value;
	                    return instance.getValueFromCoords(x, y);
	                },
	                worksheets: [{
	                    data: rows,
	                    columns: columns,
	                    defaultRowHeight: 23,
	                    rows: [{ height: 40 }],
	                    minDimensions: [6, 1],
	                    allowInsertRow: false,
	                    allowManualInsertRow: false,
	                    allowInsertColumn: false,
	                    allowDeleteRow: false,
	                    allowDeleteColumn: false,
	                    columnSorting: false,
	                    columnResize: false,
	                    rowResize: false,
	                    columnDrag: false,
	                    rowDrag: false
	                }]
	            });
	            helper.sheet = worksheets[0];
	        };

	        helper.loadData = function (data) {
	            if (!helper.sheet) return;
	            var rows = helper.to2DArray(data);
	            helper.destroyTips();
	            helper._loading = true;
	            try {
	                helper.sheet.setData(rows);
	            } catch (e) {
	                console.error(e);
	            } finally {
	                helper._loading = false;
	            }
	            helper.applyLayout();
	            helper.fitColumns();
	        };

	        helper.setTitleCell = function (value) {
	            if (!helper.sheet) return;
	            helper._allowChange = true;
	            try {
	                helper.sheet.setValueFromCoords(0, 0, value, true);
	            } catch (e) {
	            } finally {
	                helper._allowChange = false;
	            }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) {
	                clearTimeout(helper._resizeTimer);
	            }
	            helper._resizeTimer = null;
	            helper.destroyTips();
	            var element = document.getElementById(helper.divid);
	            if (element) {
	                $(element).off('.jspRealtimeDataTip').off('.jspRealtimeDataEvents');
	            }
	            if (helper.sheet) {
	                try {
	                    jspreadsheet.destroy(helper.sheet);
	                } catch (e) {}
	                helper.sheet = null;
	            }
	        };

	        return helper;
	    }
};
function realTimeMonitoringCurve(item){
	var gridPanel=Ext.getCmp("RealTimeMonitoringListGridPanel_Id")
	var deviceName="";
	if(isNotVal(gridPanel)){
		deviceName=gridPanel.getSelectionModel().getSelection()[0].data.wellName;
		
		Ext.Ajax.request({
			method:'POST',
			url:context + '/realTimeMonitoringController/getRealTimeCurveData',
			success:function(response) {
				var result =  Ext.JSON.decode(response.responseText);
			    var data = result.list;
			    var tickInterval = 1;
			    tickInterval = Math.floor(data.length / 2) + 1;
			    if(tickInterval<100){
			    	tickInterval=100;
			    }
//			    tickInterval=1000;
//			    if(){
//			    	
//			    }
			    var title = result.deviceName  + result.item + loginUserLanguageResource.curve;
			    var xTitle=loginUserLanguageResource.acqTime;
			    var yTitle=result.item;
			    if(isNotVal(result.unit)){
			    	yTitle+='('+result.unit+')';
			    }
			    var legendName = [result.item];
			    var series = "[";
			    for (var i = 0; i < legendName.length; i++) {
			        series += "{\"name\":\"" + legendName[i] + "\",";
			        series += "\"data\":[";
			        for (var j = 0; j < data.length; j++) {
			            if (i == 0) {
			            	series += "[" + Date.parse(data[j].acqTime.replace(/-/g, '/')) + "," + data[j].value + "]";
			            }else if(i == 1){
			            	series += "[" + Date.parse(data[j].acqTime.replace(/-/g, '/')) + "," + data[j].value2 + "]";
			            }
			            if (j != data.length - 1) {
			                series += ",";
			            }
			        }
			        series += "]}";
			        if (i != legendName.length - 1) {
			            series += ",";
			        }
			    }
			    series += "]";
			    
			    var ser = Ext.JSON.decode(series);
			    var color = ['#800000', // 红
			       '#008C00', // 绿
			       '#000000', // 黑
			       '#0000FF', // 蓝
			       '#F4BD82', // 黄
			       '#FF00FF' // 紫
			     ];
			    initTimeAndDataCurveChartFn(ser, tickInterval, "realTimeMonitoringCurveDiv_Id", title, '', xTitle, yTitle, color,false,'%H:%M:%S');
			},
			failure:function(){
				Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
			},
			params: {
				deviceName:deviceName,
				item:item,
				deviceType:getDeviceTypeFromTabId("RealTimeMonitoringTabPanel")
	        }
		});
	}
}

function renderControlBtn(btn,btnIndex){
	var record = btn.up().getWidgetRecord();
	
	var item = record.data.item;
    var itemcode = record.data.itemcode;
    var isControl = record.data.isControl;
    var commStatus = record.data.commStatus;
    var resolutionMode = record.data.resolutionMode;
    var itemMeaning = record.data.itemMeaning;
	
    var text = "";
    var hand = false;
    if (commStatus > 0 && isControl == 1) {
        hand = false;
    } else {
        hand = true;
    }
    text = loginUserLanguageResource.set;
	
    if(resolutionMode == 1 && itemMeaning.length == 1) {
    	if(btnIndex==0){
    		btn.setText(itemMeaning[0][1]);
        	btn.setTooltip(itemMeaning[0][1]);
//        	btn.setWidth(128);
    	}else{
    		btn.setHidden(true);
    	}
    }else if(resolutionMode == 1 && itemMeaning.length == 2){
    	if(btnIndex==0){
    		btn.setText(itemMeaning[0][1]);
        	btn.setTooltip(itemMeaning[0][1]);
    	}else if(btnIndex==1){
    		btn.setText(itemMeaning[1][1]);
        	btn.setTooltip(itemMeaning[1][1]);
    	}else{
    		btn.setHidden(true);
    	}
    }else if(resolutionMode == 1 && itemMeaning.length == 3){
    	if(btnIndex==0){
    		btn.setText(itemMeaning[0][1]);
        	btn.setTooltip(itemMeaning[0][1]);
    	}else if(btnIndex==1){
    		btn.setText(itemMeaning[1][1]);
        	btn.setTooltip(itemMeaning[1][1]);
    	}else if(btnIndex==2){
    		btn.setText(itemMeaning[2][1]);
        	btn.setTooltip(itemMeaning[2][1]);
    	}
    }else if(resolutionMode == 0 && itemMeaning.length > 0){
    	var switchingOpenValue=loginUserLanguageResource.switchingOpenValue;
    	var switchingCloseValue=loginUserLanguageResource.switchingCloseValue;
    	
    	for(var i = 0; i < itemMeaning.length; i++){
    		if(itemMeaning[i][0]==1 && isNotVal(itemMeaning[i][1]) ){
    			switchingOpenValue=itemMeaning[i][1];
    		}else if(itemMeaning[i][0]==0 && isNotVal(itemMeaning[i][1]) ){
    			switchingCloseValue=itemMeaning[i][1];
    		}
    	}
    	if(btnIndex==0){
    		btn.setText(switchingOpenValue);
        	btn.setTooltip(switchingOpenValue);
    	}else if(btnIndex==1){
    		btn.setText(switchingCloseValue);
        	btn.setTooltip(switchingCloseValue);
    	}
    }else{
    	if(btnIndex==0){
    		btn.setText(text);
        	btn.setTooltip(text);
//        	btn.setWidth(128);
    	}else{
    		btn.setHidden(true);
    	}
    }
    btn.setDisabled(hand);
//    btn.setDisabled(false);
}

function controlBtnHandler(btn,btnIndex,showButtonCount){
	var selection=Ext.getCmp("RealTimeMonitoringListGridPanel_Id").getSelectionModel().getSelection();
	if(selection.length>0){
		var record = btn.up().getWidgetRecord();
		
		var text=btn.getText();
		var deviceName = record.data.deviceName;
	    var deviceId = record.data.deviceId;
		
		var item = record.data.item;
	    var itemcode = record.data.itemcode;
	    var isControl = record.data.isControl;
	    var commStatus = record.data.commStatus;
	    var resolutionMode = record.data.resolutionMode;
	    var itemMeaning = record.data.itemMeaning;
//	    var bitIndex = record.data.bitIndex;
	    
	    
	    var quantity = record.data.quantity;
		
	    var all_loading = new Ext.LoadMask({msg: loginUserLanguageResource.commandSending+'...',target: Ext.getBody().component});
	    
	    if(resolutionMode == 1 && itemMeaning.length <= showButtonCount) {
	    	var tipInfo=loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font>";
	    	tipInfo+="</br>"+item+":<font color=red>"+text+"</font>";
	    	tipInfo+="</br>"+loginUserLanguageResource.confirmOperation;
	    	
	    	Ext.Msg.confirm(loginUserLanguageResource.tip, tipInfo, function (btn) {
	    	    if (btn == "yes") {
	    	    	all_loading.show();
	                Ext.Ajax.request({
	                    url: context + '/realTimeMonitoringController/deviceControlOperationWhitoutPass',
	                    method: "POST",
//	                    timeout: 3000, // 3秒超时
	                    params: {
	                        deviceId: deviceId,
	                        deviceName: deviceName,
	                        controlType: itemcode,
	                        quantity: quantity,
	                        controlValue: itemMeaning[btnIndex][0]
	                    },
	                    success: function (response, action) {
	                        all_loading.hide();
	                        var data = Ext.decode(response.responseText);
	                        if (data.success == true && data.flag == false) {
	                            Ext.MessageBox.show({
	                                title: loginUserLanguageResource.tip,
	                                msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "</font>",
	                                icon: Ext.MessageBox.INFO,
	                                buttons: Ext.Msg.OK,
	                                fn: function () {
	                                    window.location.href = context + "/login";
	                                }
	                            });
	                        } else if (data.flag == true && data.error == false) {
	                            Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + data.msg + "</font>");
	                        } else if (data.flag == true && data.error == true) {
	                            Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + data.msg + "</font>");
	                        }
	                    },
	                    failure: function (response, options) {
	                        all_loading.hide();
	                        if (response.timedout) {
	                        	Ext.Msg.alert('请求超时!');
	                        } else {
	                        	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
	                        }
	                    }
	                });
	    	    }
	    	});
        }else if(resolutionMode == 0 && itemMeaning.length > 0 && itemMeaning.length <= showButtonCount){
        	var tipInfo=loginUserLanguageResource.deviceName+':'+deviceName;
	    	tipInfo+="</br>"+item;
	    	tipInfo+="</br>"+text;
	    	tipInfo+="</br>"+loginUserLanguageResource.confirmOperation;
        	
	    	Ext.Msg.confirm(loginUserLanguageResource.tip, tipInfo, function (btn) {
	    	    if (btn == "yes") {
	    	    	var bitIndex = itemMeaning[btnIndex].bitIndex;
	            	var controlValue = itemMeaning[btnIndex].value;
	                all_loading.show();
	                Ext.Ajax.request({
	                    url: context + '/realTimeMonitoringController/deviceControlOperationWhitoutPass',
	                    method: "POST",
	                    params: {
	                        deviceId: deviceId,
	                        deviceName: deviceName,
	                        controlType: itemcode,
	                        bitIndex: bitIndex,
	                        quantity: quantity,
	                        controlValue: controlValue
	                    },
	                    success: function (response, action) {
	                        all_loading.hide();
	                        var data = Ext.decode(response.responseText);
	                        if (data.success == true && data.flag == false) {
	                            Ext.MessageBox.show({
	                                title: loginUserLanguageResource.tip,
	                                msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "</font>",
	                                icon: Ext.MessageBox.INFO,
	                                buttons: Ext.Msg.OK,
	                                fn: function () {
	                                    window.location.href = context + "/login";
	                                }
	                            });
	                        } else if (data.flag == true && data.error == false) {
	                            Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + data.msg + "</font>");
	                        } else if (data.flag == true && data.error == true) {
	                            Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + data.msg + "</font>");
	                        }
	                    },
	                    failure: function () {
	                        all_loading.hide();
	                        Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
	                    }
	                });
	    	    }
	    	});
	    }else{
	    	if(btnIndex==0){
                Ext.MessageBox.msgButtons['yes'].text = "<img   style=\"border:0;position:absolute;right:50px;top:1px;\"  src=\'" + context + "/images/zh_CN/accept.png'/>&nbsp;&nbsp;&nbsp;"+loginUserLanguageResource.confirm;
                Ext.MessageBox.msgButtons['no'].text = "<img   style=\"border:0;position:absolute;right:50px;top:1px;\"  src=\'" + context + "/images/zh_CN/cancel.png'/>&nbsp;&nbsp;&nbsp;"+loginUserLanguageResource.cancel;

                var win_Obj = Ext.getCmp("DeviceControlCheckPassWindow_Id")
                if (win_Obj != undefined) {
                    win_Obj.destroy();
                }
                var DeviceControlCheckPassWindow = Ext.create("AP.view.realTimeMonitoring.DeviceControlCheckPassWindow", {
                    title: loginUserLanguageResource.deviceControl
                });
                var resolutionModeName='';
                if(resolutionMode==0){
                	resolutionModeName=loginUserLanguageResource.switchingValue;
                }else if(resolutionMode==1){
                	resolutionModeName=loginUserLanguageResource.enumValue;
                }else if(resolutionMode==2){
                	resolutionModeName=loginUserLanguageResource.numericValue;
                }
                
                var showInfo=loginUserLanguageResource.controlItem+':<font color=red>'+record.data.itemName+'</font>';
                if(resolutionMode==2){
                	showInfo+='&nbsp;&nbsp;';
                	showInfo+=loginUserLanguageResource.unit+":<font color=red>"+(isNotVal(record.data.unit)?record.data.unit:" ")+'</font>'
                }
                if(resolutionMode==1 || resolutionMode==0){
                	Ext.getCmp("DeviceControlConfirmBtn_Id").hide();
                	Ext.getCmp("DeviceControlDataUplinkBtn_Id").hide();
                }
                
                Ext.getCmp("DeviceControlShowInfo_Id").setHtml(showInfo);
                
                
                Ext.getCmp("DeviceControlDeviceName_Id").setValue(deviceName);
                Ext.getCmp("DeviceControlDeviceId_Id").setValue(deviceId);
                Ext.getCmp("DeviceControlDeviceType_Id").setValue(getDeviceTypeFromTabId("RealTimeMonitoringTabPanel"));

                Ext.getCmp("DeviceControlType_Id").setValue(record.data.itemcode);
                Ext.getCmp("DeviceControlShowType_Id").setValue(resolutionMode);
                Ext.getCmp("DeviceControlStoreDataType_Id").setValue(record.data.storeDataType);
                Ext.getCmp("DeviceControlQuantity_Id").setValue(record.data.quantity);
                
                Ext.getCmp("DeviceControlItemName_Id").setValue(record.data.itemName);
                Ext.getCmp("DeviceControlItemUnit_Id").setValue(isNotVal(record.data.unit)?record.data.unit:"");

                Ext.getCmp("DeviceControlShowType_Id").setValue(2);
                if (resolutionMode == 1 && itemMeaning.length > 0) {
                    Ext.getCmp("DeviceControlShowType_Id").setValue(resolutionMode);
                    Ext.getCmp("DeviceControlItemMeaning_Id").setValue(JSON.stringify(itemMeaning));
                    var data = [];
                    for (var k = 0; k < itemMeaning.length; k++) {
                        data.push(itemMeaning[k]);
                    }
                    var controlTypeStore = new Ext.data.SimpleStore({
                        autoLoad: false,
                        fields: ['boxkey', 'boxval'],
                        data: data
                    });
                }else if (resolutionMode == 0 && itemMeaning.length > 0) {
                	Ext.getCmp("DeviceControlShowType_Id").setValue(resolutionMode);
                }
                DeviceControlCheckPassWindow.show();
            }
	    }
	}
}