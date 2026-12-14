var deviceInfoHandsontableHelper = null;
var productionHandsontableHelper = null;
// 抽油机信息表已由 Handsontable 改造为 Jspreadsheet；旧变量保留空声明以兼容其他文件的历史引用
var pumpingInfoHandsontableHelper = null;
var pumpingInfoJspreadsheetHelper = null;
var devicePumpingUnitPRTFJspreadsheetHelper = null;
var devicePumpingUnitDetailedInformationJspreadsheetHelper=null;


var videoInfoJspreadsheetHelper = null;

var deviceAuxiliaryDeviceInfoJspreadsheetHelper = null;
var deviceAdditionalInfoJspreadsheetHelper = null;

var fsDiagramConstructionJspreadsheetHelper = null;
var deviceSystemParameterJspreadsheetHelper = null;

var deviceIntelligentFrequencyConversionJspreadsheetHelper = null;
var deviceInterlockProtectionJspreadsheetHelper = null;
var deviceDiagramFilteringJspreadsheetHelper = null;

var deviceSceneModelInfoJspreadsheetHelper = null;
var deviceCBMParametersInfoJspreadsheetHelper = null;

var deviceCalculateDataTabPanelItems=[{
	title:loginUserLanguageResource.wellboreData,
	id:'DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id',
	iconCls: 'check3',
	tbar:[{
        xtype: 'radiogroup',
        fieldLabel: loginUserLanguageResource.calculationType,
        labelWidth: getLabelWidth(loginUserLanguageResource.calculationType,loginUserLanguage),
        id: 'DeviceCalculateDataType_Id',
        hidden:true,
        cls: 'x-check-group-alt',
        items: [
            {boxLabel: loginUserLanguageResource.SRPCalculate,name: 'deviceCalculateDataType',width: getLabelWidth(loginUserLanguageResource.SRPCalculate,loginUserLanguage)+20, inputValue: 1},
            {boxLabel: loginUserLanguageResource.PCPCalculate,name: 'deviceCalculateDataType',width: getLabelWidth(loginUserLanguageResource.PCPCalculate,loginUserLanguage)+20, inputValue: 2},
            {boxLabel: loginUserLanguageResource.nothing,name: 'deviceCalculateDataType',width: getLabelWidth(loginUserLanguageResource.nothing,loginUserLanguage)+20, inputValue: 0}
        ],
        listeners: {
        	change: function (radiogroup, newValue, oldValue, eOpts) {
				var deviceId=0;
				var deviceName='';
				var applicationScenarios=0;
				var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
				if(isNotVal(DeviceSelectRow)){
					var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
    	        	if(deviceInfoHandsontableData.length>0){
    	        		deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
    	        		deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
    	        		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
    	        		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
	        				applicationScenarios=1;
	        			}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
	        				applicationScenarios=2;
	        			}
    	        	}
				}
				CreateAndLoadProductionDataTable(deviceId,deviceName,applicationScenarios,true);
          	}
        }
    },'->',{
		xtype: 'button',
		text:loginUserLanguageResource.downlink,
		iconCls: 'downlink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceProductionDataDownlink();
		}
	},'-',{
		xtype: 'button',
		text:loginUserLanguageResource.uplink,
		iconCls: 'uplink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceProductionDataUplink();
		}
	}],
	html: '<div class="AdditionalInfoContainer" style="width:100%;height:100%;"><div class="con" id="AdditionalInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (productionHandsontableHelper != null 
        			&& productionHandsontableHelper.hot != null 
        			&& productionHandsontableHelper.hot != undefined
        			&& typeof productionHandsontableHelper.hot.updateSettings === 'function') {
        		var newWidth=width;
        		var newHeight=height-23-1;//减去工具条高度
        		var header=thisPanel.getHeader();
        		if(header){
        			newHeight=newHeight-header.lastBox.height-2;
        		}
        		productionHandsontableHelper.hot.updateSettings({
        			width:newWidth,
        			height:newHeight
        		});
            }
        }
    }
},{
	title:loginUserLanguageResource.pumpingUnitData,
	id:'PumpingInfoPanel_Id',
    layout: 'border',
    tbar:['->',{
		xtype: 'button',
		text:loginUserLanguageResource.downlink,
		iconCls: 'downlink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			devicePumpingUnitDataDownlink();
		}
	},'-',{
		xtype: 'button',
		text:loginUserLanguageResource.uplink,
		iconCls: 'uplink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			devicePumpingUnitDataUplink();
		}
	}],
    items: [{
    	region: 'center',
		border:false,
		layout: 'border',
		items: [{
			region: 'center',
			border:false,
			title:loginUserLanguageResource.pumpingUnitData,
			id:'DevicePumpingUnitPanel_Id',
        	layout: 'fit',
        	autoScroll: true,
            scrollable: true,
			html: '<div class="PumpingInfoContainer" style="width:100%;height:100%;"><div class="con" id="PumpingInfoTableDiv_id"></div></div>',
            listeners: {
                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                	if (pumpingInfoJspreadsheetHelper != null && pumpingInfoJspreadsheetHelper.sheet) {
                		pumpingInfoJspreadsheetHelper.resizeColumnsToFit(
                			pumpingInfoJspreadsheetHelper.sheet, width);
                    }
                }
            }
		},{
			region: 'east',
			width: '50%',
			title: loginUserLanguageResource.detailedInformation,
			split: true,
        	collapsible: true,
        	layout: 'fit',
        	autoScroll: true,
            scrollable: true,
        	id:'DevicePumpingUnitDetailedInformationPanel_Id',
        	html: '<div class="DevicePumpingUnitDetailedInformationContainer" style="width:100%;height:100%;"><div class="con" id="DevicePumpingUnitDetailedInformationTableDiv_id"></div></div>',
        	listeners: {
                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                	if (devicePumpingUnitDetailedInformationJspreadsheetHelper && devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet) {
                        devicePumpingUnitDetailedInformationJspreadsheetHelper.resizeColumnsToFit(
                            devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet, width);
                    }
                }
            }
		}]
    },{
		region: 'south',
		height: '55%',
		title: loginUserLanguageResource.pumpingUnitPRTF,
		split: true,
    	collapsible: true,
    	id:'DevicePumpingUnitPRTFPanel_Id',
    	layout: 'fit',
    	autoScroll: true,
        scrollable: true,
    	hidden: false,
    	html: '<div class="DevicePumpingUnitPRTFContainer" style="width:100%;height:100%;"><div class="con" id="DevicePumpingUnitPRTFTableDiv_id"></div></div>',
    	listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            	if (devicePumpingUnitPRTFJspreadsheetHelper && devicePumpingUnitPRTFJspreadsheetHelper.sheet) {
                    devicePumpingUnitPRTFJspreadsheetHelper.resizeColumnsToFit(
                        devicePumpingUnitPRTFJspreadsheetHelper.sheet, width);
                }
            }
        }
	}]
}];

var deviceAdditionalInformationTabPanelItems=[{
	title:loginUserLanguageResource.additionalInformation,
	id:'DeviceAdditionalInfoPanel_Id',
	iconCls: 'check3',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
//	hidden: !moduleContentConfig.primaryDevice.additionalInformation,
	html: '<div class="DeviceAdditionalInfoContainer" style="width:100%;height:100%;"><div class="con" id="DeviceAdditionalInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceAdditionalInfoJspreadsheetHelper != null && deviceAdditionalInfoJspreadsheetHelper.sheet != null) {
        		deviceAdditionalInfoJspreadsheetHelper.resizeColumnsToFit(deviceAdditionalInfoJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.auxiliaryDevice,
	id:'DeviceAuxiliaryDevicePanel_Id',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
//	hidden: !moduleContentConfig.primaryDevice.auxiliaryDevice,
	html: '<div class="DeviceAuxiliaryDeviceContainer" style="width:100%;height:100%;"><div class="con" id="DeviceAuxiliaryDeviceTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceAuxiliaryDeviceInfoJspreadsheetHelper && deviceAuxiliaryDeviceInfoJspreadsheetHelper.sheet) {
                deviceAuxiliaryDeviceInfoJspreadsheetHelper.resizeColumnsToFit(
                    deviceAuxiliaryDeviceInfoJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.videoConfig,
	id:'DeviceVideoInfoPanel_Id',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
//	hidden: !moduleContentConfig.primaryDevice.videoConfig,
	tbar:['->',{
        xtype: 'button',
        text: loginUserLanguageResource.editVideoKey,
        iconCls: 'save',
        disabled: loginUserRoleVideoKeyEdit!=1,
        handler: function (v, o) {
        	var VideoKeyInfoWindow = Ext.create("AP.view.well.VideoKeyInfoWindow");
        	VideoKeyInfoWindow.show();
        }
    }],
	html: '<div class="VideoInfoContainer" style="width:100%;height:100%;"><div class="con" id="VideoInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (videoInfoJspreadsheetHelper && videoInfoJspreadsheetHelper.sheet) {
                videoInfoJspreadsheetHelper.resizeColumnsToFit(videoInfoJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.calculateDataConfig,
	xtype: 'tabpanel',
	id:'DeviceCalculateDataInfoPanel_Id',
	activeTab: 0,
//	hidden: !moduleContentConfig.primaryDevice.calculateDataConfig,
	items: deviceCalculateDataTabPanelItems,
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
			var deviceId=0;
			var deviceName='';
			var applicationScenarios=0;
    		var calculateType=0;
			var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
			if(isNotVal(DeviceSelectRow)){
				var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	        	if(deviceInfoHandsontableData.length>0){
	        		deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
	        		deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
	        		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
	        		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
        				applicationScenarios=1;
        			}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
        				applicationScenarios=2;
        			}
	            	var deviceTabInstance= deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceTabInstance');
	        		var deviceTabInstanceInfo=getDeviceTabInstanceInfo(deviceTabInstance);
	        		calculateType=deviceTabInstanceInfo.calculateType;
	        	}
			}
			CreateDeviceAdditionalInformationTable(deviceId,deviceName,applicationScenarios,calculateType);
		},
		afterrender: function (panel, eOpts) {
			
		}
	}
},{
	title:loginUserLanguageResource.fsDiagramConstruction,
	id:'DeviceFSDiagramConstructionInfoPanel_Id',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
//	hidden: !moduleContentConfig.primaryDevice.FSDiagramConstruction,
	tbar:['->',{
		xtype: 'button',
		text:loginUserLanguageResource.downlink,
		iconCls: 'downlink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceFSDiagramConstructionDataDownlink();
		}
	},'-',{
		xtype: 'button',
		text:loginUserLanguageResource.uplink,
		iconCls: 'uplink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceFSDiagramConstructionDataUplink();
		}
	}],
	html: '<div class="DeviceFSDiagramConstructionInfoContainer" style="width:100%;height:100%;"><div class="con" id="DeviceFSDiagramConstructionInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (fsDiagramConstructionJspreadsheetHelper && fsDiagramConstructionJspreadsheetHelper.sheet) {
        		fsDiagramConstructionJspreadsheetHelper.resizeColumnsToFit(
        				fsDiagramConstructionJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.systemParameterConfiguration,
	id:'DeviceSystemParameterConfigurationInfoPanel_Id',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
//	hidden: !moduleContentConfig.primaryDevice.systemParameterConfiguration,
	tbar:['->',{
		xtype: 'button',
		text:loginUserLanguageResource.downlink,
		iconCls: 'downlink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceSystemParameterDataDownlink();
		}
	},'-',{
		xtype: 'button',
		text:loginUserLanguageResource.uplink,
		iconCls: 'uplink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceSystemParameterDataUplink();
		}
	}],
	html: '<div class="DeviceSystemParameterConfigurationInfoContainer" style="width:100%;height:100%;"><div class="con" id="DeviceSystemParameterConfigurationInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceSystemParameterJspreadsheetHelper && deviceSystemParameterJspreadsheetHelper.sheet) {
        		deviceSystemParameterJspreadsheetHelper.resizeColumnsToFit(
        				deviceSystemParameterJspreadsheetHelper.sheet, width);
            }
        }
    }
	
},{
	title:loginUserLanguageResource.intelligentFrequencyConversion,
	id:'DeviceIntelligentFrequencyConversionInfoPanel_Id',
	hidden:false,
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
	tbar:['->',{
		xtype: 'button',
		text:loginUserLanguageResource.downlink,
		iconCls: 'downlink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceIntelligentFrequencyConversionDataDownlink();
		}
	},'-',{
		xtype: 'button',
		text:loginUserLanguageResource.uplink,
		iconCls: 'uplink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceIntelligentFrequencyConversionDataUplink();
		}
	}],
	html: '<div class="DeviceIntelligentFrequencyConversionConfigurationInfoContainer" style="width:100%;height:100%;"><div class="con" id="DeviceIntelligentFrequencyConversionInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceIntelligentFrequencyConversionJspreadsheetHelper && deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet) {
                deviceIntelligentFrequencyConversionJspreadsheetHelper.resizeColumnsToFit(
                    deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.interlockProtection,
	id:'DeviceInterlockProtectionInfoPanel_Id',
	hidden:false,
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
	tbar:['->',{
		xtype: 'button',
		text:loginUserLanguageResource.downlink,
		iconCls: 'downlink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceInterlockProtectionDataDownlink();
		}
	},'-',{
		xtype: 'button',
		text:loginUserLanguageResource.uplink,
		iconCls: 'uplink',
		disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
		handler: function (v, o) {
			deviceInterlockProtectionDataUplink();
		}
	}],
	html: '<div class="DeviceInterlockProtectionConfigurationInfoContainer" style="width:100%;height:100%;"><div class="con" id="DeviceInterlockProtectionInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceInterlockProtectionJspreadsheetHelper && deviceInterlockProtectionJspreadsheetHelper.sheet) {
                deviceInterlockProtectionJspreadsheetHelper.resizeColumnsToFit(
                    deviceInterlockProtectionJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.diagramFiltering,
	id:'DeviceDiagramFilteringInfoPanel_Id',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
	html: '<div class="DeviceDiagramFilteringInfoContainer" style="width:100%;height:100%;"><div class="con" id="DeviceDiagramFilteringInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceDiagramFilteringJspreadsheetHelper && deviceDiagramFilteringJspreadsheetHelper.sheet) {
                deviceDiagramFilteringJspreadsheetHelper.resizeColumnsToFit(
                    deviceDiagramFilteringJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.sceneModel,
	id:'DeviceSceneModelInfoPanel_Id',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
	html: '<div class="DeviceSceneModelContainer" style="width:100%;height:100%;"><div class="con" id="DeviceSceneModelTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceSceneModelInfoJspreadsheetHelper && deviceSceneModelInfoJspreadsheetHelper.sheet) {
                deviceSceneModelInfoJspreadsheetHelper.resizeColumnsToFit(
                    deviceSceneModelInfoJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.CBMParameters,
	id:'DeviceCBMParametersInfoPanel_Id',
	layout: 'fit',
	autoScroll: true,
    scrollable: true,
	html: '<div class="DeviceCBMParametersInfoContainer" style="width:100%;height:100%;"><div class="con" id="DeviceCBMParametersInfoTableDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (deviceCBMParametersInfoJspreadsheetHelper && deviceCBMParametersInfoJspreadsheetHelper.sheet) {
                deviceCBMParametersInfoJspreadsheetHelper.resizeColumnsToFit(
                    deviceCBMParametersInfoJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.intelligentIntermissiveOilDrawing,
	id:'DeviceIntelligentIntermissiveOilDrawingInfoPanel_Id',
	hidden:true
}];

Ext.define('AP.view.well.DeviceInfoPanel', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.deviceInfoPanel',
    id: 'DeviceInfoPanel_Id',
    layout: 'fit',
    border: false,
    initComponent: function () {
        var deviceListCombStore = new Ext.data.JsonStore({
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
                    var deviceName='';
                    if(isNotVal(Ext.getCmp('deviceListComb_Id'))){
                    	deviceName = Ext.getCmp('deviceListComb_Id').getValue();
                    }
                    
                    var new_params = {
                        orgId: leftOrg_Id,
                        deviceType: getDeviceTypeFromTabId("DeviceManagerTabPanel"),
                        deviceName: deviceName
                    };
                    Ext.apply(store.proxy.extraParams, new_params);
                }
            }
        });

        var deviceListDeviceCombo = Ext.create(
            'Ext.form.field.ComboBox', {
                fieldLabel: loginUserLanguageResource.deviceName,
                id: "deviceListComb_Id",
                labelWidth: getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage),
                width: (getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage)+110),
                labelAlign: 'left',
                queryMode: 'remote',
                typeAhead: true,
                store: deviceListCombStore,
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
                    	deviceListDeviceCombo.getStore().loadPage(1); // 加载井下拉框的store
                    },
                    select: function (combo, record, index) {
                        try {
                        	Ext.getCmp('signInIdListComb_Id').setValue('');
                            CreateAndLoadDeviceInfoTable();
                        } catch (ex) {
                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.dataQueryFailure);
                        }
                    }
                }
            });
        
        var signInIdListCombStore = new Ext.data.JsonStore({
            pageSize: defaultWellComboxSize,
            fields: [{
                name: "boxkey",
                type: "string"
            }, {
                name: "boxval",
                type: "string"
            }],
            proxy: {
                url: context + '/wellInformationManagerController/loadSignInIdComboxList',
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
                    var deviceName='';
                    if(isNotVal(Ext.getCmp('deviceListComb_Id'))){
                    	deviceName = Ext.getCmp('deviceListComb_Id').getValue();
                    }
                    var signInId='';
                    if(isNotVal(Ext.getCmp('signInIdListComb_Id'))){
                    	signInId = Ext.getCmp('signInIdListComb_Id').getValue();
                    }
                    
                    var new_params = {
                        orgId: leftOrg_Id,
                        deviceType: getDeviceTypeFromTabId("DeviceManagerTabPanel"),
                        deviceName: deviceName,
                        signInId:signInId
                    };
                    Ext.apply(store.proxy.extraParams, new_params);
                }
            }
        });

        var signInIdListDeviceCombo = Ext.create(
            'Ext.form.field.ComboBox', {
                fieldLabel: loginUserLanguageResource.signInId,
                id: "signInIdListComb_Id",
                labelWidth: getLabelWidth(loginUserLanguageResource.signInId,loginUserLanguage),
                width: (getLabelWidth(loginUserLanguageResource.signInId,loginUserLanguage)+110),
                labelAlign: 'left',
                queryMode: 'remote',
                typeAhead: true,
                store: signInIdListCombStore,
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
                    	signInIdListDeviceCombo.getStore().loadPage(1); // 加载井下拉框的store
                    },
                    select: function (combo, record, index) {
                        try {
                            CreateAndLoadDeviceInfoTable();
                        } catch (ex) {
                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.dataQueryFailure);
                        }
                    }
                }
            });
        
        Ext.apply(this, {
            tbar: [{
                xtype: 'button',
                text: loginUserLanguageResource.refresh,
                iconCls: 'note-refresh',
                hidden:false,
                handler: function (v, o) {
                	CreateAndLoadDeviceInfoTable();
                }
    		},'-',deviceListDeviceCombo,'-',signInIdListDeviceCombo,{
                id: 'DeviceSelectRow_Id',
                xtype: 'textfield',
                value: 0,
                hidden: true
            },{
                id: 'DeviceSelectEndRow_Id',
                xtype: 'textfield',
                value: 0,
                hidden: true
            }, '-', {
                xtype: 'button',
                text: loginUserLanguageResource.search,
                iconCls: 'search',
                hidden: false,
                handler: function (v, o) {
                    CreateAndLoadDeviceInfoTable();
                }
            },'-',{
                id: 'DeviceTotalCount_Id',
                xtype: 'component',
                hidden: false,
                tpl: loginUserLanguageResource.totalCount + ': {count}',
                style: 'margin-right:15px'
            },'->', {
    			xtype: 'button',
                text: loginUserLanguageResource.addDevice,
                iconCls: 'add',
                disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
                handler: function (v, o) {
                	var deviceTypes=getDeviceTypeFromTabId("DeviceManagerTabPanel");
                	var deviceTypeName=getTabPanelActiveName("DeviceManagerTabPanel");
                	var selectedOrgName="";
                	var selectedOrgId="";
                	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
            		var count=IframeViewStore.getCount();
                	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
                	if (IframeViewSelection.length > 0) {
                		selectedOrgName=foreachAndSearchOrgAbsolutePath(IframeViewStore.data.items,IframeViewSelection[0].data.orgId);
                		selectedOrgId=IframeViewSelection[0].data.orgId;
                		
                	} else {
                		if(count>0){
                			selectedOrgName=IframeViewStore.getAt(0).data.text;
                			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
                		}
                	}
                	
                	var window = Ext.create("AP.view.well.DeviceInfoWindow", {
                        title: loginUserLanguageResource.addDevice
                    });
                    window.show();
                    Ext.getCmp("deviceWinOgLabel_Id").setHtml(loginUserLanguageResource.owningOrg+"【<font color=red>"+selectedOrgName+"</font>】,"+loginUserLanguageResource.pleaseConfirm+"<br/>&nbsp;");
                    
                    if(isNumber(deviceTypes)){
                    	Ext.getCmp("addDeviceType_Id").setValue(deviceTypes);
                    }
                    Ext.getCmp("addDeviceOrg_Id").setValue(selectedOrgId);
                    Ext.getCmp("addFormDevice_Id").show();
                    Ext.getCmp("updateFormDevice_Id").hide();
                    return false;
    			}
    		}, '-',{
    			xtype: 'button',
    			id: 'deleteDeviceNameBtn_Id',
    			text: loginUserLanguageResource.deleteDevice,
    			iconCls: 'delete',
    			disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
    			handler: function (v, o) {
    				var startRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
    				var endRow= Ext.getCmp("DeviceSelectEndRow_Id").getValue();
    				var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
    				if(startRow!='' && endRow!=''){
    					startRow=parseInt(startRow);
    					endRow=parseInt(endRow);
    					
    					var delidslist=[];
    					var delDeviceNameList=[];
		            	for(var i=startRow;i<=endRow;i++){
    						var deviceId= deviceInfoHandsontableHelper.hot.getDataAtRowProp(i,'id');
    						var deviceName= deviceInfoHandsontableHelper.hot.getDataAtRowProp(i,'deviceName');
    						if (deviceId != null && parseInt(deviceId)>0) {
    		                    delidslist.push(deviceId);
    		                    delDeviceNameList.push(deviceName);
    		                }
    					}
    					var saveData={};
    	            	saveData.updatelist=[];
    	            	saveData.insertlist=[];
    	            	saveData.delidslist=delidslist;
    	            	if(saveData.delidslist.length>0){
    	            		var deleteInfo=loginUserLanguageResource.confirmDelete;
        					if(saveData.delidslist.length==1){
        						deleteInfo=loginUserLanguageResource.deviceName+":<font color=red>"+delDeviceNameList[0]+"</font>" 
        							+"</br>"+loginUserLanguageResource.confirmDelete;
        					}else{
        						deleteInfo=loginUserLanguageResource.sparseRecordCount+":<font color=red>"+saveData.delidslist.length+"</font>" 
    							+"</br>"+loginUserLanguageResource.confirmDelete;
        					}
        					
        					Ext.Msg.confirm(loginUserLanguageResource.tip, deleteInfo, function (btn) {
        			            if (btn == "yes") {
        			            	Ext.Ajax.request({
        	    	                    method: 'POST',
        	    	                    url: context + '/wellInformationManagerController/saveWellHandsontableData',
        	    	                    success: function (response) {
        	    	                        rdata = Ext.JSON.decode(response.responseText);
        	    	                        if (rdata.success) {
        	    	                        	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
        	    	                            //保存以后重置全局容器
        	    	                            deviceInfoHandsontableHelper.clearContainer();
        	    	                            Ext.getCmp("DeviceSelectRow_Id").setValue(0);
        	    	                        	Ext.getCmp("DeviceSelectEndRow_Id").setValue(0);
        	    	                            CreateAndLoadDeviceInfoTable();
        	    	                        } else {
        	    	                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
        	    	                        }
        	    	                    },
        	    	                    failure: function () {
        	    	                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
        	    	                        deviceInfoHandsontableHelper.clearContainer();
        	    	                    },
        	    	                    params: {
        	    	                        data: JSON.stringify(saveData),
        	    	                        orgId: leftOrg_Id,
        	    	                        deviceType: getDeviceTypeFromTabId("DeviceManagerTabPanel")
        	    	                    }
        	    	                });
        			            }
        			        });
    	            	}else{
    	            		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.checkOne);
    	            	}
    				}else{
    					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.checkOne);
    				}
    			}
    		},"-", {
                xtype: 'button',
                itemId: 'saveDeviceDataBtnId',
                id: 'saveDeviceDataBtn_Id',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
                handler: function (v, o) {
                    deviceInfoHandsontableHelper.saveData();
                }
            },"-",{
    			xtype: 'button',
                text: loginUserLanguageResource.batchAdd,
                iconCls: 'batchAdd',
                hidden: false,
                disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
                handler: function (v, o) {
                	var deviceType=getDeviceTypeFromTabId("DeviceManagerTabPanel");
                	var deviceTypeName=getTabPanelActiveName("DeviceManagerTabPanel");
                	
                	
                	var selectedOrgName="";
                	var selectedOrgId="";
                	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
            		var count=IframeViewStore.getCount();
                	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
                	if (IframeViewSelection.length > 0) {
                		selectedOrgName=foreachAndSearchOrgAbsolutePath(IframeViewStore.data.items,IframeViewSelection[0].data.orgId);
                		selectedOrgId=IframeViewSelection[0].data.orgId;
                	} else {
                		if(count>0){
                			selectedOrgName=IframeViewStore.getAt(0).data.text;
                			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
                		}
                	}
                	
                	var window = Ext.create("AP.view.well.BatchAddDeviceWindow", {
                        title: loginUserLanguageResource.batchAdd
                    });
                    Ext.getCmp("batchAddDeviceWinOrgLabel_Id").setHtml(loginUserLanguageResource.owningOrg+"【<font color=red>"+selectedOrgName+"</font>】,"+loginUserLanguageResource.pleaseConfirm);
                    Ext.getCmp("batchAddDeviceType_Id").setValue(deviceType);
                    Ext.getCmp("batchAddDeviceOrg_Id").setValue(selectedOrgId);
                    window.show();
                    return false;
    			}
    		},{
    			xtype: 'button',
    			text:'excel导入',
    			iconCls: 'upload',
    			hidden:true,
    			disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
    			handler: function (v, o) {
    				var deviceType=getDeviceTypeFromTabId("DeviceManagerTabPanel");
    				var selectedOrgName="";
                	var selectedOrgId="";
                	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
            		var count=IframeViewStore.getCount();
                	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
                	if (IframeViewSelection.length > 0) {
                		selectedOrgName=foreachAndSearchOrgAbsolutePath(IframeViewStore.data.items,IframeViewSelection[0].data.orgId);
                		selectedOrgId=IframeViewSelection[0].data.orgId;
                	} else {
                		if(count>0){
                			selectedOrgName=IframeViewStore.getAt(0).data.text;
                			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
                		}
                	}
    				
    				var window = Ext.create("AP.view.well.ExcelImportDeviceWindow", {
                        title: '设备导入'
                    });
    				Ext.getCmp("excelImportDeviceWinOgLabel_Id").setHtml(loginUserLanguageResource.owningOrg+"【<font color=red>"+selectedOrgName+"</font>】,"+loginUserLanguageResource.pleaseConfirm);
                    Ext.getCmp("excelImportDeviceType_Id").setValue(deviceType);
                    Ext.getCmp("excelImportDeviceOrg_Id").setValue(selectedOrgId);
                    window.show();
    			}
    		},'-', {
    			xtype: 'button',
    			text:loginUserLanguageResource.deviceOrgChange,
    			iconCls: 'move',
    			disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
    			handler: function (v, o) {
    				var deviceType=getDeviceTypeFromTabId("DeviceManagerTabPanel");
    				var window = Ext.create("AP.view.well.DeviceOrgChangeWindow", {
                        title: loginUserLanguageResource.deviceOrgChange
                    });
                    window.show();
                    Ext.getCmp('DeviceOrgChangeWinDeviceType_Id').setValue(deviceType);
                    Ext.create("AP.store.well.DeviceOrgChangeDeviceListStore");
                    Ext.create("AP.store.well.DeviceOrgChangeOrgListStore");
                    Ext.create("AP.store.well.DeviceTypeChangeDeviceTypeListStore");
    			}
    		},'-',{
                xtype: 'button',
                text: loginUserLanguageResource.exportData,
                disabled:loginUserDeviceManagerModuleRight.editFlag!=1,
                iconCls: 'export',
                hidden: false,
                handler: function (v, o) {
                	exportDeviceCompleteData();
                }
            }],
            layout: 'border',
            items: [{
            	region: 'center',
        		title:loginUserLanguageResource.deviceList,
        		header: true,
        		layout: 'fit',
        		id:'DeviceTablePanel_id',
            	html: '<div class="DeviceContainer" style="width:100%;height:100%;"><div class="con" id="DeviceTableDiv_id" style="width:100%;height:100%;"></div></div>',
                listeners: {
                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                    	if (deviceInfoHandsontableHelper != null 
                    			&& deviceInfoHandsontableHelper.hot != null 
                    			&& deviceInfoHandsontableHelper.hot != undefined
                    			&& typeof deviceInfoHandsontableHelper.hot.updateSettings === 'function') {
                    		var newWidth=width;
                    		var newHeight=height;
                    		var header=thisPanel.getHeader();
                    		if(header){
                    			newHeight=newHeight-header.lastBox.height-2;
                    		}
                        	deviceInfoHandsontableHelper.hot.updateSettings({
                    			width:newWidth,
                    			height:newHeight
                    		});
                        }
                    }
                }
            },{
            	region: 'east',
            	width: '50%',
            	split: true,
            	collapsible: true,
            	header:false,
//            	hidden:!moduleContentConfig.primaryDevice.deviceExtendInformation,
            	xtype: 'tabpanel',
            	id:'DeviceAdditionalInformationTabpanel_Id',
            	activeTab: 0,
            	tabBar:{
            		items: [{
                        xtype: 'tbfill'
                    },{
                    	xtype: 'label',
                    	id: 'DeviceAdditionalInformationLabel_Id',
                    	hidden:false,
//                    	minWidth: 500,
                    	html: '',
                    	style: {
                            display: 'flex',
                            alignItems: 'center',  // 底部对齐flex-end
                            height: '100%'
                        }
                    },{
                    	xtype: 'label',
                    	hidden:false,
                    	html: '&nbsp;'
                    }]
            	},
//            	items: deviceAdditionalInformationTabPanelItems,
            	items:[],
        		hidden:true,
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
        				var deviceId=0;
        				var deviceName='';
        				var applicationScenarios=0;
    	        		var calculateType=0;
    	        		var deviceTabInstance='';
    	        		var deviceTabInstanceInfo={};
        				var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
        				if(isNotVal(DeviceSelectRow)){
        					var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
            	        	if(deviceInfoHandsontableData.length>0){
            	        		deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
            	        		deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
            	        		
            	        		deviceTabInstance= deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceTabInstance');
            	        		deviceTabInstanceInfo=getDeviceTabInstanceInfo(deviceTabInstance);
            	        		calculateType=deviceTabInstanceInfo.calculateType;
            	        		
            	        		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
            	        		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
        	        				applicationScenarios=1;
        	        			}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
        	        				applicationScenarios=2;
        	        			}
            	        	}
        				}
        				if(newCard.id=="DeviceCalculateDataInfoPanel_Id"){
        					updateDeviceAdditionalInformationTabPaneContent(deviceTabInstanceInfo);
        				}
        				
        				CreateDeviceAdditionalInformationTable(deviceId,deviceName,applicationScenarios,calculateType);
        			},
        			afterrender: function (panel, eOpts) {
        				
        			}
        		}
            }],
            listeners: {
                beforeclose: function (panel, eOpts) {
                	
                }
            }
        })
        this.callParent(arguments);
    }
});

function CreateDeviceAdditionalInformationTable(deviceId,deviceName,applicationScenarios,calculateType,isNew){
	var tabPanel = Ext.getCmp("DeviceAdditionalInformationTabpanel_Id");
	var activeId=tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:'';
	var showInfo=tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().title:'';
	var rawShowInfo=tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().title:'';;
	
	if(isNotVal(deviceName)){
		showInfo="【<font color=red>"+deviceName+"</font>】"+showInfo+"&nbsp;";
		rawShowInfo="【"+deviceName+"】"+rawShowInfo;
	}
	Ext.getCmp("DeviceAdditionalInformationLabel_Id").setHtml(showInfo);
    Ext.getCmp("DeviceAdditionalInformationLabel_Id").setWidth(getLabelWidth(rawShowInfo,loginUserLanguage));
	
	if(activeId=='DeviceAdditionalInfoPanel_Id'){
		CreateAndLoadDeviceAdditionalInfoTable(deviceId,deviceName,isNew);
	}else if(activeId=='DeviceAuxiliaryDevicePanel_Id'){
		CreateAndLoadDeviceAuxiliaryDeviceInfoTable(deviceId,deviceName,calculateType,isNew);
	}else if(activeId=='DeviceVideoInfoPanel_Id'){
		CreateAndLoadVideoInfoTable(deviceId,deviceName,isNew);
	}else if(activeId=='DeviceCalculateDataInfoPanel_Id'){
		var calculateDataActiveId=Ext.getCmp("DeviceCalculateDataInfoPanel_Id").getActiveTab().id;
		if(calculateDataActiveId=='DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id'){
			var deviceCalculateDataType=Ext.getCmp("DeviceCalculateDataType_Id").getValue().deviceCalculateDataType;
			if(calculateType!=deviceCalculateDataType){
				Ext.getCmp('DeviceCalculateDataType_Id').setValue({deviceCalculateDataType:calculateType});
			}else{
				CreateAndLoadProductionDataTable(deviceId,deviceName,applicationScenarios,isNew);
			}
		}else if(calculateDataActiveId=='PumpingInfoPanel_Id'){
			CreateAndLoadPumpingInfoTable(deviceId,deviceName,applicationScenarios,isNew);
			CreatePumpingUnitDetailedInformationTable();
			CreateAndLoadDevicePumpingUnitPTFTable();
		}
	}else if(activeId=='DeviceFSDiagramConstructionInfoPanel_Id'){
		CreateAndLoadFSDiagramConstructionDataTable(deviceId,deviceName,applicationScenarios,isNew);
	}else if(activeId=='DeviceIntelligentFrequencyConversionInfoPanel_Id'){
		CreateAndLoadDeviceIntelligentFrequencyConversionTable(deviceId,deviceName,applicationScenarios,isNew);
	}else if(activeId=='DeviceInterlockProtectionInfoPanel_Id'){
		CreateAndLoadDeviceInterlockProtectionTable(deviceId,deviceName,applicationScenarios,isNew);
	}else if(activeId=='DeviceIntelligentIntermissiveOilDrawingInfoPanel_Id'){
		
	}else if(activeId=='DeviceSystemParameterConfigurationInfoPanel_Id'){
		CreateAndLoadDeviceSystemParameterTable(deviceId,deviceName,applicationScenarios,isNew);
	}else if(activeId=='DeviceDiagramFilteringInfoPanel_Id'){
		CreateAndLoadDeviceDiagramFilteringTable(deviceId,deviceName,applicationScenarios,isNew);
	}else if(activeId=='DeviceSceneModelInfoPanel_Id'){
		CreateAndLoadDeviceSceneModelInfoTable(deviceId,deviceName,calculateType,isNew);
	}else if(activeId=='DeviceCBMParametersInfoPanel_Id'){
		CreateAndLoadCBMParametersTable(deviceId,deviceName,calculateType,isNew);
	}
}

function getDeviceCalculateType(deviceId){
	var calculateType=0;
	Ext.Ajax.request({
		method:'POST',
		async:false,
		url:context + '/wellInformationManagerController/getDeviceCalculateType',
		success:function(response) {
			calculateType = Ext.JSON.decode(response.responseText).calculateType;
		},
		failure:function(){
		},
		params: {
            deviceId:deviceId
        }
	});
	return calculateType;
}

function getApplicationScenariosType(deviceId){
	var applicationScenarios=0;
	Ext.Ajax.request({
		method:'POST',
		async :  false,
		url:context + '/wellInformationManagerController/getApplicationScenariosType',
		success:function(response) {
			applicationScenarios = Ext.JSON.decode(response.responseText).applicationScenarios;
		},
		failure:function(){
		},
		params: {
            deviceId:deviceId
        }
	});
	return applicationScenarios;
}

function getDeviceAdditionalInformationType(){
	var type=-1;
	var tabPanel = Ext.getCmp("DeviceAdditionalInformationTabpanel_Id");
	var activeId=tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:"";
	if(activeId=='DeviceAdditionalInfoPanel_Id'){
		type=0;
	}else if(activeId=='DeviceAuxiliaryDevicePanel_Id'){
		type=1;
	}else if(activeId=='DeviceVideoInfoPanel_Id'){
		type=2;
	}else if(activeId=='DeviceCalculateDataInfoPanel_Id'){
		var calculateDataActiveId=Ext.getCmp("DeviceCalculateDataInfoPanel_Id").getActiveTab().id;
		if(calculateDataActiveId=='DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id'){
			type=31;
		}else if(calculateDataActiveId=='PumpingInfoPanel_Id'){
			type=32;
		}
	}else if(activeId=='DeviceFSDiagramConstructionInfoPanel_Id'){
		type=4;
	}else if(activeId=='DeviceIntelligentFrequencyConversionInfoPanel_Id'){
		type=5;
	}else if(activeId=='DeviceIntelligentIntermissiveOilDrawingInfoPanel_Id'){
		type=6;
	}else if(activeId=='DeviceSystemParameterConfigurationInfoPanel_Id'){
		type=7;
	}else if(activeId=='DeviceInterlockProtectionInfoPanel_Id'){
		type=8;
	}else if(activeId=='DeviceDiagramFilteringInfoPanel_Id'){
		type=9;
	}else if(activeId=='DeviceSceneModelInfoPanel_Id'){
		type=10;
	}else if(activeId=='DeviceCBMParametersInfoPanel_Id'){
		type=11;
	}
	return type;
}

function customDateRenderer(instance, td, row, col, prop, value, cellProperties) {
    // 先让 Handsontable 默认渲染器处理基础内容
    Handsontable.renderers.TextRenderer.apply(this, arguments);
    
    // 检查值是否有效
    if (value && typeof value === 'string') {
        // 方法1：用 JavaScript 原生的 Date 对象
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            td.innerText = `${year}-${month}-${day}`; // 显示为 YYYY-MM-DD
            // 也可用 td.innerText = `${year}/${month}/${day}`; // 显示为 YYYY/MM/DD
        }
        
        // 方法2：用 moment.js 作为后备（如果你坚持用旧方式）
        // if (typeof moment === 'function') {
        //     const formattedDate = moment(value).format('YYYY-MM-DD');
        //     if (formattedDate !== 'Invalid date') {
        //         td.innerText = formattedDate;
        //     }
        // }
    }
}

function CreateAndLoadDeviceInfoTable(isNew) {
	if(isNew&&deviceInfoHandsontableHelper!=null){
		if (deviceInfoHandsontableHelper.hot != undefined) {
			deviceInfoHandsontableHelper.hot.destroy();
		}
		deviceInfoHandsontableHelper = null;
	}
	if(Ext.getCmp("DeviceTablePanel_id")!=undefined){
		var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
	    var deviceType=getDeviceTypeFromTabId("DeviceManagerTabPanel");
	    var dictDeviceType=deviceType;
		if(dictDeviceType.includes(",")){
			dictDeviceType=getDeviceTypeFromTabId_first("DeviceManagerTabPanel");
		}
	    var deviceName = Ext.getCmp('deviceListComb_Id').getValue();
	    var signInId = Ext.getCmp('signInIdListComb_Id').getValue();
	    
	    
	    if(Ext.getCmp("DeviceTablePanel_id")!=undefined){
		    Ext.getCmp("DeviceTablePanel_id").el.mask(loginUserLanguageResource.loadingData).show();
    	}
	    Ext.Ajax.request({
	        method: 'POST',
	        url: context + '/wellInformationManagerController/doWellInformationShow',
	        success: function (response) {
	        	if(Ext.getCmp("DeviceTablePanel_id")!=undefined){
		        	Ext.getCmp("DeviceTablePanel_id").getEl().unmask();
	        	}
	        	var result = Ext.JSON.decode(response.responseText);
	        	var fixedColumnsStart=0;
	            if (deviceInfoHandsontableHelper == null || deviceInfoHandsontableHelper.hot == null || deviceInfoHandsontableHelper.hot == undefined) {
	                deviceInfoHandsontableHelper = DeviceInfoHandsontableHelper.createNew("DeviceTableDiv_id");
	                deviceInfoHandsontableHelper.dataLength=result.totalCount;
	                var colHeaders = "[";
	                var columns = "[";

	                for (var i = 0; i < result.columns.length; i++) {
	                    colHeaders += "'" + result.columns[i].header + "'";
	                    if (result.columns[i].dataIndex.toUpperCase() === "id".toUpperCase() || result.columns[i].dataIndex.toUpperCase() === "deviceName".toUpperCase()) {
	                    	fixedColumnsStart++;
	                    }
	                    
	                    
	                    if (result.columns[i].dataIndex.toUpperCase() === "orgName".toUpperCase()) {
	                        columns += "{data:'" + result.columns[i].dataIndex + "',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Org(val, callback,this.row, this.col,deviceInfoHandsontableHelper);}}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "liftingTypeName".toUpperCase()) {
	                        if (pcpHidden) {
	                            columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:['抽油机井']}";
	                        } else {
	                            columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:['抽油机井', '螺杆泵井']}";
	                        }
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "deviceTypeName".toUpperCase()) {
	                        var source = "[";
	                        for (var j = 0; j < result.deviceTypeDropdownData.length; j++) {
	                            source += "\'" + result.deviceTypeDropdownData[j] + "\'";
	                            if (j < result.deviceTypeDropdownData.length - 1) {
	                                source += ",";
	                            }
	                        }
	                        source += "]";
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:" + source + "}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "deviceTabInstance".toUpperCase()) {
	                        var source = "[";
	                        for (var j = 0; j < result.tabInstanceDropdownData.length; j++) {
	                            source += "\'" + result.tabInstanceDropdownData[j] + "\'";
	                            if (j < result.tabInstanceDropdownData.length - 1) {
	                                source += ",";
	                            }
	                        }
	                        source += "]";
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:" + source + "}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "instanceName".toUpperCase()) {
	                        var source = "[";
	                        for (var j = 0; j < result.instanceDropdownData.length; j++) {
	                            source += "\'" + result.instanceDropdownData[j] + "\'";
	                            if (j < result.instanceDropdownData.length - 1) {
	                                source += ",";
	                            }
	                        }
	                        source += "]";
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:" + source + "}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "displayInstanceName".toUpperCase()) {
	                        var source = "[";
	                        for (var j = 0; j < result.displayInstanceDropdownData.length; j++) {
	                            source += "\'" + result.displayInstanceDropdownData[j] + "\'";
	                            if (j < result.displayInstanceDropdownData.length - 1) {
	                                source += ",";
	                            }
	                        }
	                        source += "]";
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:" + source + "}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "reportInstanceName".toUpperCase()) {
	                        var source = "[";
	                        for (var j = 0; j < result.reportInstanceDropdownData.length; j++) {
	                            source += "\'" + result.reportInstanceDropdownData[j] + "\'";
	                            if (j < result.reportInstanceDropdownData.length - 1) {
	                                source += ",";
	                            }
	                        }
	                        source += "]";
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:" + source + "}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "alarmInstanceName".toUpperCase()) {
	                        var source = "[";
	                        for (var j = 0; j < result.alarmInstanceDropdownData.length; j++) {
	                            source += "\'" + result.alarmInstanceDropdownData[j] + "\'";
	                            if (j < result.alarmInstanceDropdownData.length - 1) {
	                                source += ",";
	                            }
	                        }
	                        source += "]";
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:" + source + "}";
	                    }else if (result.columns[i].dataIndex.toUpperCase() === "applicationScenariosName".toUpperCase()) {
	                        var source = "[";
	                        for (var j = 0; j < result.applicationScenariosDropdownData.length; j++) {
	                            source += "\'" + result.applicationScenariosDropdownData[j] + "\'";
	                            if (j < result.applicationScenariosDropdownData.length - 1) {
	                                source += ",";
	                            }
	                        }
	                        source += "]";
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:" + source + "}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "statusName".toUpperCase()) {
	                    	columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:['"+loginUserLanguageResource.enable+"', '"+loginUserLanguageResource.disable+"']}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "tcpType".toUpperCase()) {
	                    	columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:['', 'TCP Client','TCP Server']}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "sortNum".toUpperCase() 
	                    		||result.columns[i].dataIndex.toUpperCase() === "slave".toUpperCase()
	                    		||result.columns[i].dataIndex.toUpperCase() === "peakDelay".toUpperCase()) {
	                        columns += "{data:'" + result.columns[i].dataIndex + "',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num_Nullable(val, callback,this.row, this.col,deviceInfoHandsontableHelper);}}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "ipPort".toUpperCase()) {
	                    	columns += "{data:'" + result.columns[i].dataIndex + "',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_IpPort_Nullable(val, callback,this.row, this.col,deviceInfoHandsontableHelper);}}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "commissioningDate".toUpperCase()) {
//	                    	columns += "{data:'" + result.columns[i].dataIndex + "',type:'date',dateFormat: 'YYYY-MM-DD'}";
	                    	columns += "{data:'" + result.columns[i].dataIndex + "',type:'intl-date',dateFormat: {year:'numeric', month:'2-digit', day:'2-digit'}, locale: 'sv-SE'}";
//	                    	columns += "{data:'" + result.columns[i].dataIndex + "',type:'intl-date',renderer: customDateRenderer}";
	                    } else if (result.columns[i].dataIndex.toUpperCase() === "calculateTypeName".toUpperCase()) {
	                    	columns += "{data:'" + result.columns[i].dataIndex + "',type:'dropdown',strict:true,allowInvalid:false,source:['"+loginUserLanguageResource.nothing+"','"+loginUserLanguageResource.SRPCalculate+"', '"+loginUserLanguageResource.PCPCalculate+"']}";
	                    }  else {
	                        columns += "{data:'" + result.columns[i].dataIndex + "'}";
	                    }
	                    if (i < result.columns.length - 1) {
	                        colHeaders += ",";
	                        columns += ",";
	                    }
	                }
	                colHeaders += "]";
	                columns += "]";
	                deviceInfoHandsontableHelper.colHeaders = Ext.JSON.decode(colHeaders);
	                deviceInfoHandsontableHelper.columns = Ext.JSON.decode(columns);
	                deviceInfoHandsontableHelper.fixedColumnsStart=fixedColumnsStart;
	                if(result.totalRoot.length==0){
	                	deviceInfoHandsontableHelper.hiddenRows = [0];
	                	deviceInfoHandsontableHelper.createTable([{}]);
	                }else{
	                	deviceInfoHandsontableHelper.hiddenRows = [];
	                	deviceInfoHandsontableHelper.createTable(result.totalRoot);
	                }
	            } else {
	            	deviceInfoHandsontableHelper.hot.deselectCell();
	            	deviceInfoHandsontableHelper.dataLength=result.totalCount;
	            	if(result.totalRoot.length==0){
	            		deviceInfoHandsontableHelper.hiddenRows = [0];
	            		deviceInfoHandsontableHelper.hot.loadData([{}]);
	            	}else{
	            		deviceInfoHandsontableHelper.hiddenRows = [];
	            		deviceInfoHandsontableHelper.hot.loadData(result.totalRoot);
	            	}
	            }
	            if(deviceInfoHandsontableHelper.hiddenRows.length>0){
	            	const plugin = deviceInfoHandsontableHelper.hot.getPlugin('hiddenRows');
	            	plugin.hideRows(deviceInfoHandsontableHelper.hiddenRows);
	            }
	            if(result.totalRoot.length==0){
	            	Ext.getCmp("DeviceSelectRow_Id").setValue('');
	            	Ext.getCmp("DeviceSelectEndRow_Id").setValue('');
	            	deviceInfoHandsontableHelper.hot.selectCell(0,'deviceName');
	            	
	            	updateDeviceAdditionalInformationTabPaneContent({});
	            	CreateDeviceAdditionalInformationTable(0,'',0,0);
	            }else{
	            	var selectedDeviceId=parseInt(Ext.getCmp("selectedDeviceId_global").getValue());
	            	var selectRow=0;
	            	for(var i=0;i<result.totalRoot.length;i++){
	            		if(result.totalRoot[i].id==selectedDeviceId){
	            			selectRow=i;
	            			break;
	            		}
	            	}
	            	Ext.getCmp("DeviceSelectRow_Id").setValue(selectRow);
	            	deviceInfoHandsontableHelper.hot.selectCell(selectRow,'deviceName');
	        		
	        		var recordId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(selectRow,'id');
	            	var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(selectRow,'deviceName');
	            	
	            	var deviceTabInstance= deviceInfoHandsontableHelper.hot.getDataAtRowProp(selectRow,'deviceTabInstance');
	        		var deviceTabInstanceInfo=getDeviceTabInstanceInfo(deviceTabInstance);
	        		var calculateType=deviceTabInstanceInfo.calculateType;
	            	
	            	var applicationScenarios=0;
	            	var applicationScenariosName= deviceInfoHandsontableHelper.hot.getDataAtRowProp(selectRow,'applicationScenariosName');
	            	if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
	    				applicationScenarios=1;
	    			}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
	    				applicationScenarios=2;
	    			}
	            	
	            	var combDeviceName=Ext.getCmp('deviceListComb_Id').getValue();
	        		if(combDeviceName!=''){
	            		Ext.getCmp("selectedDeviceId_global").setValue(recordId);
	        		}
	        		updateDeviceAdditionalInformationTabPaneContent(deviceTabInstanceInfo);
	        		CreateDeviceAdditionalInformationTable(recordId,deviceName,applicationScenarios,calculateType);
	            }
	            
	            Ext.getCmp("DeviceTotalCount_Id").update({
	                count: result.totalCount
	            });
	            
	            deviceInfoHandsontableHelper.initSignInIdAndSlaveMap(result.totalRoot);
	            
	            deviceInfoHandsontableHelper.hot.render();
	        },
	        failure: function () {
	        	if(Ext.getCmp("DeviceTablePanel_id")!=undefined){
		        	Ext.getCmp("DeviceTablePanel_id").getEl().unmask();
	        	}
	        	Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
	        },
	        params: {
	        	deviceName: deviceName,
	        	signInId : signInId,
	            deviceType: deviceType,
	            dictDeviceType: dictDeviceType,
	            recordCount: 50,
	            orgId: leftOrg_Id,
	            page: 1,
	            limit: 10000
	        }
	    });
    }
};

var DeviceInfoHandsontableHelper = {
    createNew: function (divid) {
        var deviceInfoHandsontableHelper = {};
        deviceInfoHandsontableHelper.hot = null;
        deviceInfoHandsontableHelper.divid = divid;
        deviceInfoHandsontableHelper.validresult = true; //数据校验
        deviceInfoHandsontableHelper.colHeaders = [];
        deviceInfoHandsontableHelper.columns = [];
        deviceInfoHandsontableHelper.dataLength = 0;
        deviceInfoHandsontableHelper.hiddenRows = [];

        deviceInfoHandsontableHelper.AllData = {};
        deviceInfoHandsontableHelper.updatelist = [];
        deviceInfoHandsontableHelper.delidslist = [];
        deviceInfoHandsontableHelper.insertlist = [];
        deviceInfoHandsontableHelper.editWellNameList = [];
        
        deviceInfoHandsontableHelper.fixedColumnsStart=0;
        
        deviceInfoHandsontableHelper.signInIdAndSlaveMap=new Map();
        
        
        deviceInfoHandsontableHelper.initSignInIdAndSlaveMap= function (data){
        	deviceInfoHandsontableHelper.signInIdAndSlaveMap.clear();
            data.forEach((row, index) => {
                const signInId = row.signInId;
                const slave = row.slave;
                if ( (row.signInId==undefined || !signInId) || (row.slave==undefined || !slave)   ) return;
                
                var value=signInId+"_"+slave;
                if (!deviceInfoHandsontableHelper.signInIdAndSlaveMap.has(value)) {
                    deviceInfoHandsontableHelper.signInIdAndSlaveMap.set(value, [index]);
                } else {
                    deviceInfoHandsontableHelper.signInIdAndSlaveMap.get(value).push(index);
                }
            });
        }
        
        deviceInfoHandsontableHelper.getDuplicateCount= function(){
        	var duplicateCount = 0;
        	for (const [value, indexes] of deviceInfoHandsontableHelper.signInIdAndSlaveMap.entries()) {
                if (indexes.length > 1) {
                    duplicateCount += indexes.length;
                }
            }
        	return duplicateCount;
        }
        
        deviceInfoHandsontableHelper.getDuplicateRowList= function(){
        	var duplicateList = [];
        	for (const [value, indexes] of deviceInfoHandsontableHelper.signInIdAndSlaveMap.entries()) {
                if (indexes.length > 1) {
                	for(var i=0;i<indexes.length;i++){
                		duplicateList.push(indexes[i]);
                	}
                }
            }
        	return duplicateList;
        }
        
        

        deviceInfoHandsontableHelper.addColBg = function (instance, td, row, col, prop, value, cellProperties) {
            Handsontable.renderers.TextRenderer.apply(this, arguments);
            td.style.backgroundColor = 'rgb(242, 242, 242)';
        }
        
        deviceInfoHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
        	if(cellProperties.type=='checkbox'){
        		deviceInfoHandsontableHelper.addCheckboxCellStyle(instance, td, row, col, prop, value, cellProperties);
        	}else if(cellProperties.type=='dropdown'){
        		deviceInfoHandsontableHelper.addDropdownCellStyle(instance, td, row, col, prop, value, cellProperties);
        	}else{
        		deviceInfoHandsontableHelper.addTextCellStyle(instance, td, row, col, prop, value, cellProperties);
        	}
        	
        	if (prop === 'instanceName') {
                if (!isNotVal(value)) {
                	td.style.backgroundColor = '#FF4C42';
                }
            }else if (prop === 'tcpType') {
                if (!isNotVal(value)) {
                	td.style.backgroundColor = '#FF4C42';
                }
            }else if (prop === 'deviceTabInstance') {
                if (!isNotVal(value)) {
                	td.style.backgroundColor = '#FF4C42';
                }
            }
        	
        	if(isNotVal(deviceInfoHandsontableHelper.hot)){
        		if (prop === 'signInId') {
                    // 检查重复
                	var slave=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'slave');
                	var tcpType=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'tcpType');
                	if(!isNotVal(tcpType) || tcpType.toUpperCase()=='TCP Server'.toUpperCase()){
                		td.style.backgroundColor = 'rgb(245, 245, 245)';
                	}
                	if(isNotVal(value) && isNotVal(slave)){
                		var checkValue=value+"_"+slave;
                        if (checkValue && deviceInfoHandsontableHelper.signInIdAndSlaveMap.has(checkValue)) {
                            const rows = deviceInfoHandsontableHelper.signInIdAndSlaveMap.get(checkValue);
                            if (rows!=undefined && rows.length > 1 && rows.includes(row)) {
                                td.style.backgroundColor = '#FF4C42';
                            }
                        }
                	}
                }else if (prop === 'slave') {
                    // 检查重复
                	var signInId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'signInId');
                	if(isNotVal(value) && isNotVal(signInId)){
                		var checkValue=signInId+"_"+value;
                        if (checkValue && deviceInfoHandsontableHelper.signInIdAndSlaveMap.has(checkValue)) {
                            const rows = deviceInfoHandsontableHelper.signInIdAndSlaveMap.get(checkValue);
                            if (rows!=undefined && rows.length > 1 && rows.includes(row)) {
                                td.style.backgroundColor = '#FF4C42';
                            }
                        }
                	}
                }else if (prop === 'ipPort') {
                    // 检查重复
                	var tcpType=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'tcpType');
                	if(!isNotVal(tcpType) || tcpType.toUpperCase()=='TCP Client'.toUpperCase()){
                		td.style.backgroundColor = 'rgb(245, 245, 245)';
                	}
                }
        	}
        }
        
        deviceInfoHandsontableHelper.addCheckboxCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
            Handsontable.renderers.CheckboxRenderer.apply(this, arguments);//CheckboxRenderer TextRenderer NumericRenderer
        }
        
        deviceInfoHandsontableHelper.addDropdownCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
            Handsontable.renderers.DropdownRenderer.apply(this, arguments);//CheckboxRenderer TextRenderer NumericRenderer
            td.style.whiteSpace='nowrap'; //文本不换行
        	td.style.overflow='hidden';//超出部分隐藏
        	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
        }
        
        deviceInfoHandsontableHelper.addTextCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
            Handsontable.renderers.TextRenderer.apply(this, arguments);
            td.style.whiteSpace='nowrap'; //文本不换行
        	td.style.overflow='hidden';//超出部分隐藏
        	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
        }
        

        deviceInfoHandsontableHelper.createTable = function (data) {
            $('#' + deviceInfoHandsontableHelper.divid).empty();
            var hotElement = document.querySelector('#' + deviceInfoHandsontableHelper.divid);
            deviceInfoHandsontableHelper.hot = new Handsontable(hotElement, {
            	licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
        		theme: 'ht-theme-classic',
            	data: data,
                hiddenColumns: {
                    columns: [0],
                    indicators: false,
                    copyPasteEnabled: false
                },
                hiddenRows: {
                    rows: [],
                    indicators: false,
                    copyPasteEnabled: false
                },
                columns: deviceInfoHandsontableHelper.columns,
                fixedColumnsStart:deviceInfoHandsontableHelper.fixedColumnsStart,
                stretchH: 'all', //延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
                rowHeaders: true, //显示行头
                colHeaders: deviceInfoHandsontableHelper.colHeaders, //显示列头
                columnSorting: true, //允许排序
                allowInsertRow:false,
                sortIndicator: true,
                manualColumnResize: true, //当值为true时，允许拖动，当为false时禁止拖动
                manualRowResize: true, //当值为true时，允许拖动，当为false时禁止拖动
                filters: true,
                renderAllRows: true,
                search: true,
                outsideClickDeselects:false,
                contextMenu: {
                    items: {
                        "copy": {
                            name: loginUserLanguageResource.contextMenu_copy
                        },
                        "cut": {
                            name: loginUserLanguageResource.contextMenu_cut
                        }
                    }
                },
                cells: function (row, col, prop) {
                    var cellProperties = {};
                    var visualRowIndex = this.instance.toVisualRow(row);
                    var visualColIndex = this.instance.toVisualColumn(col);
                    
                    var colConfig = deviceInfoHandsontableHelper.columns[col];
                    var colType = colConfig.type || 'text'; 
                    
                    var DeviceManagerModuleEditFlag=parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
                    if(DeviceManagerModuleEditFlag==1){
                    	if(deviceInfoHandsontableHelper.dataLength==0){
                        	cellProperties.editor = false;
                        }else{
                        	if(prop.toUpperCase() === "allPath".toUpperCase() || prop.toUpperCase() === "productionDataUpdateTime".toUpperCase()){
                        		cellProperties.editor = false;
                        	}else if(prop.toUpperCase() === "deviceTypeName".toUpperCase()){
                        		var deviceTypes=getDeviceTypeFromTabId("DeviceManagerTabPanel");
                        		if(isNumber(deviceTypes)){
                        			cellProperties.editor = false;
                        		}
                        	}else if(prop.toUpperCase() === "signInId".toUpperCase() || prop.toUpperCase() === "ipPort".toUpperCase()){
                    			var tcpType=this.instance.getDataAtRowProp(row, 'tcpType');
                    			if(tcpType=='' || tcpType==null){
                    				cellProperties.editor = colType;
                    			}else{
                    				if(prop.toUpperCase() === "signInId".toUpperCase()){
                    					if(tcpType.toUpperCase() === "TCP Client".toUpperCase() || tcpType.toUpperCase() === "TCPClient".toUpperCase()){
                    						cellProperties.editor = colType;
                    					}else{
                    						cellProperties.editor = false;
                    					}
                    				}else if(prop.toUpperCase() === "ipPort".toUpperCase()){
                    					if(tcpType.toUpperCase() === "TCP Server".toUpperCase() || tcpType.toUpperCase() === "TCPServer".toUpperCase()){
                    						cellProperties.editor = colType;
                    					}else{
                    						cellProperties.editor = false;
                    					}
                    				}
                    			}
                    		}else if(prop.toUpperCase() === "displayInstanceName".toUpperCase()){
                        		
                        	}else if(prop.toUpperCase() === "alarmInstanceName".toUpperCase()){
                        		
                        	}
                        	cellProperties.renderer = deviceInfoHandsontableHelper.addCellStyle;
                        }
                    }else{
                    	cellProperties.editor = false;
                    	cellProperties.renderer = deviceInfoHandsontableHelper.addCellStyle;
                    }
                    return cellProperties;
                },
                afterSelectionEnd : function (row,column,row2,column2, preventScrolling,selectionLayerLevel) {
                	if(row<0 && row2<0){//只选中表头
                		Ext.getCmp("DeviceSelectRow_Id").setValue('');
                    	Ext.getCmp("DeviceSelectEndRow_Id").setValue('');
                    	updateDeviceAdditionalInformationTabPaneContent({});
                    	CreateDeviceAdditionalInformationTable(0,'',0,0);
                	}else{
                		if(row<0){
                    		row=0;
                    	}
                    	if(row2<0){
                    		row2=0;
                    	}
                    	var startRow=row;
                    	var endRow=row2;
                    	if(row>row2){
                    		startRow=row2;
                        	endRow=row;
                    	}
                    	var selectedRow=Ext.getCmp("DeviceSelectRow_Id").getValue();
                    	if(selectedRow!=startRow){
                    		Ext.getCmp("DeviceSelectRow_Id").setValue(startRow);
                        	Ext.getCmp("DeviceSelectEndRow_Id").setValue(endRow);
                        	var recordId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(startRow,'id');
                        	var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(startRow,'deviceName');
                        	
                        	var deviceTabInstance= deviceInfoHandsontableHelper.hot.getDataAtRowProp(startRow,'deviceTabInstance');
        	        		var deviceTabInstanceInfo=getDeviceTabInstanceInfo(deviceTabInstance);
        	        		var calculateType=deviceTabInstanceInfo.calculateType;
                        	
                        	var applicationScenarios=0;
                        	var applicationScenariosName= deviceInfoHandsontableHelper.hot.getDataAtRowProp(startRow,'applicationScenariosName');
                        	if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
    	        				applicationScenarios=1;
    	        			}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
    	        				applicationScenarios=2;
    	        			}
                        	
                        	updateDeviceAdditionalInformationTabPaneContent(deviceTabInstanceInfo);
                        	CreateDeviceAdditionalInformationTable(recordId,deviceName,applicationScenarios,calculateType);
                        	Ext.getCmp("selectedDeviceId_global").setValue(recordId);
                    	}else{
                    		Ext.getCmp("DeviceSelectRow_Id").setValue(startRow);
                        	Ext.getCmp("DeviceSelectEndRow_Id").setValue(endRow);
                    	}
                	}
                },
                afterDestroy: function () {
                },
                beforeRemoveRow: function (index, amount) {
                    var ids = [];
                    //封装id成array传入后台
                    if (amount != 0) {
                        for (var i = index; i < amount + index; i++) {
                            var rowdata = deviceInfoHandsontableHelper.hot.getDataAtRow(i);
                            ids.push(rowdata[0]);
                        }
                        deviceInfoHandsontableHelper.delExpressCount(ids);
                        deviceInfoHandsontableHelper.screening();
                    }
                },
                afterChange: function (changes, source) {
                    //params 参数 1.column num , 2,id, 3,oldvalue , 4.newvalue
                    if (changes != null) {
                    	var addInfoReload=false;
                        for (var i = 0; i < changes.length; i++) {
                            var params = [];
                            var row = changes[i][0]; //行号码
                            var prop=changes[i][1];
                            var rowdata = deviceInfoHandsontableHelper.hot.getDataAtRow(row);
                            var recordId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'id');
                            params.push(recordId);
                            params.push(prop);
                            params.push(changes[i][2]);
                            params.push(changes[i][3]);

                            //仅当单元格发生改变的时候,id!=null,说明是更新
                            if (params[2] != params[3] && params[0] != null && params[0] > 0) {
                                var data = "{";
                                for (var j = 0; j < deviceInfoHandsontableHelper.columns.length; j++) {
                                    data += deviceInfoHandsontableHelper.columns[j].data + ":'" + rowdata[j] + "'";
                                    if (j < deviceInfoHandsontableHelper.columns.length - 1) {
                                        data += ","
                                    }
                                }
                                data += "}"
                                deviceInfoHandsontableHelper.updateExpressCount(Ext.JSON.decode(data));
                                
                                if(params[1] == "applicationScenariosName"){
                                	var additionalInformationType=getDeviceAdditionalInformationType();
                                	if(additionalInformationType==31 && productionHandsontableHelper != null && productionHandsontableHelper.hot != null && productionHandsontableHelper.hot != undefined){
                            			const plugin = productionHandsontableHelper.hot.getPlugin('hiddenRows');
                                    	var hiddenRows=[0,3,9,10];
                                    	if(params[3] == loginUserLanguageResource.applicationScenarios0){
                                    		plugin.hideRows(hiddenRows);
                                    		productionHandsontableHelper.hot.setDataAtCell(4,1,loginUserLanguageResource.coalSeamDepth+'(m)');
                                    		productionHandsontableHelper.hot.setDataAtCell(5,1,loginUserLanguageResource.coalSeamTemperature+'(℃)');
                                    		productionHandsontableHelper.hot.setDataAtCell(6,1,loginUserLanguageResource.tubingPressure_cbm+'(MPa)');
                                    	}else{
                                    		plugin.showRows(hiddenRows);
                                    		productionHandsontableHelper.hot.setDataAtCell(4,1,loginUserLanguageResource.reservoirDepth+'(m)');
                                    		productionHandsontableHelper.hot.setDataAtCell(5,1,loginUserLanguageResource.reservoirTemperature+'(℃)');
                                    		productionHandsontableHelper.hot.setDataAtCell(6,1,loginUserLanguageResource.tubingPressure+'(MPa)');
                                    	}
                                    	productionHandsontableHelper.hot.render();
                            		}
                                }else if(params[1] == "deviceTabInstance"){
                                	var deviceTabInstanceInfo=getDeviceTabInstanceInfo(params[3]);
                                	updateDeviceAdditionalInformationTabPaneContent(deviceTabInstanceInfo);
                                	
                                	var additionalInformationType=getDeviceAdditionalInformationType();
                                	if(additionalInformationType==31){
                                		var calculateType=deviceTabInstanceInfo.calculateType;
                                		var deviceCalculateDataType=Ext.getCmp("DeviceCalculateDataType_Id").getValue().deviceCalculateDataType;
                            			if(calculateType!=deviceCalculateDataType){
                            				Ext.getCmp('DeviceCalculateDataType_Id').setValue({deviceCalculateDataType:calculateType});
                            			}else{
                            				CreateAndLoadProductionDataTable(deviceId,deviceName,applicationScenarios,isNew);
                            			}
                            		}
                                }else if(params[1] == "instanceName"){
                                	var newAcqInstanceInfo = getInstanceUnitAndProtocol(params[3], 1, 0);
                                	var oldAcqInstanceInfo = getInstanceUnitAndProtocol(params[2], 1, 0);
                                	
                                	if(oldAcqInstanceInfo.protocolCode!=newAcqInstanceInfo.protocolCode){
                                		deviceInfoHandsontableHelper.hot.setDataAtRowProp(row,'displayInstanceName','');
                                		deviceInfoHandsontableHelper.hot.setDataAtRowProp(row,'alarmInstanceName','');
        	                    	}else{
        	                    		if(oldAcqInstanceInfo.acqUnitId!=newAcqInstanceInfo.acqUnitId){
        	                    			deviceInfoHandsontableHelper.hot.setDataAtRowProp(row,'displayInstanceName','');
            	                    	}
        	                    	}
                                }else if(params[1] == "signInId"){
                                	let needUpdateMap = false;
                                	var oldValue=params[2];
                                	var newValue=params[3];
                                	
                                	var slave=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'slave');
                                	
                                	if (oldValue && deviceInfoHandsontableHelper.signInIdAndSlaveMap.has(oldValue+"_"+slave)) {
    	                                const rows = deviceInfoHandsontableHelper.signInIdAndSlaveMap.get(oldValue+"_"+slave);
    	                                const index = rows.indexOf(row);
    	                                if (index !== -1) {
    	                                    rows.splice(index, 1);
    	                                    if (rows.length === 0) {
    	                                        deviceInfoHandsontableHelper.signInIdAndSlaveMap.delete(oldValue+"_"+slave);
    	                                    }
    	                                }
    	                            }

    	                            // 添加新值到映射
    	                            if (newValue) {
    	                                if (!deviceInfoHandsontableHelper.signInIdAndSlaveMap.has(newValue+"_"+slave)) {
    	                                    deviceInfoHandsontableHelper.signInIdAndSlaveMap.set(newValue+"_"+slave, [row]);
    	                                } else {
    	                                    const rows = deviceInfoHandsontableHelper.signInIdAndSlaveMap.get(newValue+"_"+slave);
    	                                    if (!rows.includes(row)) {
    	                                        rows.push(row);
    	                                    }
    	                                }
    	                            }
    	                            if (oldValue !== newValue) {
    	                            	needUpdateMap = true;
    	                            }
    	                            
    	                            if(needUpdateMap){
    	    	                		deviceInfoHandsontableHelper.hot.render();
    	    	                	}
                                }else if(params[1] == "slave"){
                                	let needUpdateMap = false;
                                	var oldValue=params[2];
                                	var newValue=params[3];
                                	
                                	var signInId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'signInId');
                                	
                                	if (oldValue && deviceInfoHandsontableHelper.signInIdAndSlaveMap.has(signInId+"_"+oldValue)) {
    	                                const rows = deviceInfoHandsontableHelper.signInIdAndSlaveMap.get(signInId+"_"+oldValue);
    	                                const index = rows.indexOf(row);
    	                                if (index !== -1) {
    	                                    rows.splice(index, 1);
    	                                    if (rows.length === 0) {
    	                                        deviceInfoHandsontableHelper.signInIdAndSlaveMap.delete(signInId+"_"+oldValue);
    	                                    }
    	                                }
    	                            }

    	                            // 添加新值到映射
    	                            if (newValue) {
    	                                if (!deviceInfoHandsontableHelper.signInIdAndSlaveMap.has(signInId+"_"+newValue)) {
    	                                    deviceInfoHandsontableHelper.signInIdAndSlaveMap.set(signInId+"_"+newValue, [row]);
    	                                } else {
    	                                    const rows = deviceInfoHandsontableHelper.signInIdAndSlaveMap.get(signInId+"_"+newValue);
    	                                    if (!rows.includes(row)) {
    	                                        rows.push(row);
    	                                    }
    	                                }
    	                            }
    	                            if (oldValue !== newValue) {
    	                            	needUpdateMap = true;
    	                            }
    	                            
    	                            if(needUpdateMap){
    	    	                		deviceInfoHandsontableHelper.hot.render();
    	    	                	}
                                }
                            }
                        }
                    }
                },
                afterBeginEditing: function(row, col) {
                	if(deviceInfoHandsontableHelper.columns[col].data.toUpperCase()=='displayInstanceName'.toUpperCase()){
                		var acqInstanceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'instanceName');
                		var acqInstanceInfo=getInstanceUnitAndProtocol(acqInstanceName,1,0);
                		const displayInstanceListSource = acqInstanceInfo.displayInstanceList || [];
                		deviceInfoHandsontableHelper.hot.setCellMeta(row, col, 'source', displayInstanceListSource);
                	}else if(deviceInfoHandsontableHelper.columns[col].data.toUpperCase()=='alarmInstanceName'.toUpperCase()){
                		var acqInstanceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(row,'instanceName');
                		var acqInstanceInfo=getInstanceUnitAndProtocol(acqInstanceName,1,0);
                		const alarmInstanceListSource = acqInstanceInfo.alarmInstanceList || [];
                		deviceInfoHandsontableHelper.hot.setCellMeta(row, col, 'source', alarmInstanceListSource);
                	}
                },
                afterOnCellMouseOver: function(event, coords, TD){
                	if(coords.col>=0 && coords.row>=0 && deviceInfoHandsontableHelper!=null&&deviceInfoHandsontableHelper.hot!=''&&deviceInfoHandsontableHelper.hot!=undefined && deviceInfoHandsontableHelper.hot.getDataAtCell!=undefined){
                		var rawValue=deviceInfoHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
                		if(isNotVal(rawValue)){
            				var showValue=rawValue;
        					var rowChar=90;
        					var maxWidth=rowChar*10;
        					if(rawValue.length>rowChar){
        						showValue='';
        						let arr = [];
        						let index = 0;
        						while(index<rawValue.length){
        							arr.push(rawValue.slice(index,index +=rowChar));
        						}
        						for(var i=0;i<arr.length;i++){
        							showValue+=arr[i];
        							if(i<arr.length-1){
        								showValue+='<br>';
        							}
        						}
        					}
            				if(!isNotVal(TD.tip)){
            					var height=28;
            					TD.tip = Ext.create('Ext.tip.ToolTip', {
	                			    target: event.target,
	                			    maxWidth:maxWidth,
	                			    html: showValue,
	                			    listeners: {
	                			    	hide: function (thisTip, eOpts) {
	                                	},
	                                	close: function (thisTip, eOpts) {
	                                	}
	                                }
	                			});
            				}else{
            					TD.tip.setHtml(showValue);
            				}
            			}
                	}
                }
            });
        }
        //插入的数据的获取
        deviceInfoHandsontableHelper.insertExpressCount = function () {
            var idsdata = deviceInfoHandsontableHelper.hot.getDataAtCol(0); //所有的id
            for (var i = 0; i < idsdata.length; i++) {
                //id=null时,是插入数据,此时的i正好是行号
                if (idsdata[i] == null || idsdata[i] < 0) {
                    //获得id=null时的所有数据封装进data
                    var rowdata = deviceInfoHandsontableHelper.hot.getDataAtRow(i);
                    //var collength = hot.countCols();
                    if (rowdata != null) {
                        var data = "{";
                        for (var j = 0; j < deviceInfoHandsontableHelper.columns.length; j++) {
                            data += deviceInfoHandsontableHelper.columns[j].data + ":'" + rowdata[j] + "'";
                            if (j < deviceInfoHandsontableHelper.columns.length - 1) {
                                data += ","
                            }
                        }
                        data += "}"
                        deviceInfoHandsontableHelper.insertlist.push(Ext.JSON.decode(data));
                    }
                }
            }
            if (deviceInfoHandsontableHelper.insertlist.length != 0) {
                deviceInfoHandsontableHelper.AllData.insertlist = deviceInfoHandsontableHelper.insertlist;
            }
        }
        //保存数据
        deviceInfoHandsontableHelper.saveData = function () {
        	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
        	if(deviceInfoHandsontableData.length>0){
        		var leftOrg_Name=Ext.getCmp("leftOrg_Name").getValue();
            	var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
            	var deviceType=getDeviceTypeFromTabId("DeviceManagerTabPanel");
            	var additionalInformationType=getDeviceAdditionalInformationType();
                //插入的数据的获取
                deviceInfoHandsontableHelper.insertExpressCount();
                //获取设备ID
                var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
                
                var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
        		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
        		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
        		var applicationScenarios=0;
        		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
    				applicationScenarios=1;
    			}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
    				applicationScenarios=2;
    			}
            	
            	var deviceAdditionalInformationData={};
            	deviceAdditionalInformationData.deviceId=deviceId;
            	deviceAdditionalInformationData.type=additionalInformationType;
            	deviceAdditionalInformationData.data="";
            	if(additionalInformationType==0){
            		var additionalInfoList=[];
            		if(deviceAdditionalInfoJspreadsheetHelper!=null && deviceAdditionalInfoJspreadsheetHelper.sheet!=undefined){
                		var additionalInfoData=deviceAdditionalInfoJspreadsheetHelper.getData();
                    	Ext.Array.each(additionalInfoData, function (name, index, countriesItSelf) {
                            if (isNotVal(additionalInfoData[index][1])) {
                            	var additionalInfo={};
                            	additionalInfo.itemName=additionalInfoData[index][1];
                            	additionalInfo.itemValue=isNotVal(additionalInfoData[index][2])?additionalInfoData[index][2]:"";
                            	additionalInfo.itemUnit=isNotVal(additionalInfoData[index][3])?additionalInfoData[index][3]:"";
                            	additionalInfo.overview=additionalInfoData[index][4]?1:0;
                            	additionalInfo.overviewSort=isNumber(additionalInfoData[index][5])?additionalInfoData[index][5]:"";
                            	
                            	additionalInfoList.push(additionalInfo);
                            }
                        });
                	}
            		if(additionalInfoList.length>0){
            			deviceAdditionalInformationData.data=JSON.stringify(additionalInfoList);
            		}
            	}else if(additionalInformationType==1){
            		auxiliaryDevice=[];
                	if (deviceAuxiliaryDeviceInfoJspreadsheetHelper != null && deviceAuxiliaryDeviceInfoJspreadsheetHelper.sheet != undefined) {
                	    var auxiliaryDeviceData = deviceAuxiliaryDeviceInfoJspreadsheetHelper.getData();
                	    Ext.Array.each(auxiliaryDeviceData, function (name, index, countriesItSelf) {
                	        if (auxiliaryDeviceData[index][0] == 1 || auxiliaryDeviceData[index][0] === true) {
                	            var auxiliaryDeviceId = auxiliaryDeviceData[index][7];
                	            auxiliaryDevice.push(auxiliaryDeviceId);
                	        }
                	    });
                	}
                	if(auxiliaryDevice.length>0){
            			deviceAdditionalInformationData.data=JSON.stringify(auxiliaryDevice);
            		}
            	}else if(additionalInformationType==2){
            		//视频信息
            	    var videoUrl1 = '';
            	    var videoUrl2 = '';
            	    var videoKeyName1 = '';
            	    var videoKeyName2 = '';
            	    
            	    if (videoInfoJspreadsheetHelper != null && videoInfoJspreadsheetHelper.sheet != undefined) {
            	        // 获取 Jspreadsheet 的数据
            	        var videoInfoHandsontableData = videoInfoJspreadsheetHelper.getData();
            	        
            	        if (videoInfoHandsontableData.length > 0) {
            	            videoUrl1 = videoInfoHandsontableData[0][2];
            	            videoKeyName1 = videoInfoHandsontableData[0][3];
            	        }
            	        if (videoInfoHandsontableData.length > 1) {
            	            videoUrl2 = videoInfoHandsontableData[1][2];
            	            videoKeyName2 = videoInfoHandsontableData[1][3];
            	        }
            	    }
            	    var videoInfoList = [];
            	    videoInfoList.push(videoUrl1);
            	    videoInfoList.push(videoUrl2);
            	    videoInfoList.push(videoKeyName1);
            	    videoInfoList.push(videoKeyName2);
            	    deviceAdditionalInformationData.data = JSON.stringify(videoInfoList);
            	}else if(additionalInformationType==31){
            		var deviceCalculateDataType=Ext.getCmp("DeviceCalculateDataType_Id").getValue().deviceCalculateDataType;
            		if(deviceCalculateDataType==1){//指定为功图计算
            			//生产数据
                        var deviceProductionData={};
                        var manualInterventionResultName=loginUserLanguageResource.noIntervention;
                        var FESDiagramSrcName='';
                        if(productionHandsontableHelper!=null && productionHandsontableHelper.hot!=undefined){
                    		var productionHandsontableData=productionHandsontableHelper.hot.getData();
                    		deviceProductionData.FluidPVT={};
                    		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[0][2]))){
                    			deviceProductionData.FluidPVT.CrudeOilDensity=parseFloat(productionHandsontableData[0][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[1][2]))){
                    			deviceProductionData.FluidPVT.WaterDensity=parseFloat(productionHandsontableData[1][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[2][2]))){
                    			deviceProductionData.FluidPVT.NaturalGasRelativeDensity=parseFloat(productionHandsontableData[2][2]);
                    		}
                    		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[3][2]))){
                    			deviceProductionData.FluidPVT.SaturationPressure=parseFloat(productionHandsontableData[3][2]);
                    		}
                    		
                    		deviceProductionData.Reservoir={};
                    		if(isNumber(parseFloat(productionHandsontableData[4][2]))){
                    			deviceProductionData.Reservoir.Depth=parseFloat(productionHandsontableData[4][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[5][2]))){
                    			deviceProductionData.Reservoir.Temperature=parseFloat(productionHandsontableData[5][2]);
                    		}
                    		
                    		deviceProductionData.Production={};
                    		if(isNumber(parseFloat(productionHandsontableData[6][2]))){
                    			deviceProductionData.Production.TubingPressure=parseFloat(productionHandsontableData[6][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[7][2]))){
                    			deviceProductionData.Production.CasingPressure=parseFloat(productionHandsontableData[7][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[8][2]))){
                    			deviceProductionData.Production.WellHeadTemperature=parseFloat(productionHandsontableData[8][2]);
                    		}
                    		
                    		if(applicationScenarios==0){
                    			deviceProductionData.Production.WaterCut=100;
                    		}else if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[9][2]))){
                    			deviceProductionData.Production.WaterCut=parseFloat(productionHandsontableData[9][2]);
                    		}else if(applicationScenarios==2 && isNumber(parseFloat(productionHandsontableData[9][2]))){
                    			deviceProductionData.Production.WaterCut=parseFloat(productionHandsontableData[9][2]);
                    		}
                    		
                    		if(isNumber(parseFloat(productionHandsontableData[10][2]))){
                    			deviceProductionData.Production.ProductionGasOilRatio=parseFloat(productionHandsontableData[10][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[11][2]))){
                    			deviceProductionData.Production.ProducingfluidLevel=parseFloat(productionHandsontableData[11][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[12][2]))){
                    			deviceProductionData.Production.PumpSettingDepth=parseFloat(productionHandsontableData[12][2]);
                    		}
                    		
                    		deviceProductionData.Pump={};
                    		deviceProductionData.Pump.PumpType='T';
                    		
                    		var BarrelType=productionHandsontableData[13][2];
                    		if(productionHandsontableData[13][2]==loginUserLanguageResource.barrelType_L){
                    			BarrelType='L';
                    		}else if(productionHandsontableData[13][2]==loginUserLanguageResource.barrelType_H){
                    			BarrelType='H';
                    		}
                    		if(isNotVal(BarrelType)){
                    			deviceProductionData.Pump.BarrelType=BarrelType;
                    		}
                    		if(isNumber(parseInt(productionHandsontableData[14][2]))){
                    			deviceProductionData.Pump.PumpGrade=parseInt(productionHandsontableData[14][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[15][2]))){
                    			deviceProductionData.Pump.PumpBoreDiameter=parseFloat(productionHandsontableData[15][2])*0.001;
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[16][2]))){
                    			deviceProductionData.Pump.PumpBoreDiameter2=parseFloat(productionHandsontableData[16][2])*0.001;
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[17][2]))){
                    			deviceProductionData.Pump.PlungerLength=parseFloat(productionHandsontableData[17][2]);
                    		}
                    		
                    		deviceProductionData.TubingString={};
                    		deviceProductionData.TubingString.EveryTubing=[];
                    		var EveryTubing={};
                    		if(isNumber(parseFloat(productionHandsontableData[18][2]))){
                    			EveryTubing.InsideDiameter=parseFloat(productionHandsontableData[18][2])*0.001;
                    		}
                    		deviceProductionData.TubingString.EveryTubing.push(EveryTubing);
                    		
                    		deviceProductionData.CasingString={};
                    		deviceProductionData.CasingString.EveryCasing=[];
                    		var EveryCasing={};
                    		if(isNumber(parseFloat(productionHandsontableData[19][2]))){
                    			EveryCasing.InsideDiameter=parseFloat(productionHandsontableData[19][2])*0.001;
                    		}
                    		deviceProductionData.CasingString.EveryCasing.push(EveryCasing);
                    		
                    		deviceProductionData.RodString={};
                    		deviceProductionData.RodString.EveryRod=[];
                    		
                    		if(isNotVal(productionHandsontableData[20][2]) 
                    				&& isNotVal(productionHandsontableData[21][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[22][2])) 
                    				&& (productionHandsontableData[23][2]=='' || isNumber(parseFloat(productionHandsontableData[23][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[24][2]))){
                    			var Rod1={};
                    			if(isNotVal(productionHandsontableData[20][2])){
                        			if(productionHandsontableData[20][2]==loginUserLanguageResource.rodStringTypeValue1){
                        				Rod1.Type=1;
                        			}else if(productionHandsontableData[20][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod1.Type=2;
                        			}else if(productionHandsontableData[20][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod1.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[21][2])){
                        			Rod1.Grade=productionHandsontableData[21][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[22][2]))){
                        			Rod1.OutsideDiameter=parseFloat(productionHandsontableData[22][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[23][2]))){
                        			Rod1.InsideDiameter=parseFloat(productionHandsontableData[23][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[24][2]))){
                        			Rod1.Length=parseFloat(productionHandsontableData[24][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod1);
                    		}
                    		
                    		if(isNotVal(productionHandsontableData[25][2]) 
                    				&& isNotVal(productionHandsontableData[26][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[27][2])) 
                    				&& (productionHandsontableData[28][2]=='' || isNumber(parseFloat(productionHandsontableData[28][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[29][2]))){
                    			var Rod2={};
                    			if(isNotVal(productionHandsontableData[25][2])){
                    				if(productionHandsontableData[25][2]==loginUserLanguageResource.rodStringTypeValue1){
                    					Rod2.Type=1;
                        			}else if(productionHandsontableData[25][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod2.Type=2;
                        			}else if(productionHandsontableData[25][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod2.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[26][2])){
                        			Rod2.Grade=productionHandsontableData[26][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[27][2]))){
                        			Rod2.OutsideDiameter=parseFloat(productionHandsontableData[27][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[28][2]))){
                        			Rod2.InsideDiameter=parseFloat(productionHandsontableData[28][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[29][2]))){
                        			Rod2.Length=parseFloat(productionHandsontableData[29][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod2);
                    		}
                    		
                    		if(isNotVal(productionHandsontableData[30][2]) 
                    				&& isNotVal(productionHandsontableData[31][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[32][2])) 
                    				&& (productionHandsontableData[33][2]=='' || isNumber(parseFloat(productionHandsontableData[33][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[34][2]))){
                    			var Rod3={};
                        		if(isNotVal(productionHandsontableData[30][2])){
                        			if(productionHandsontableData[30][2]==loginUserLanguageResource.rodStringTypeValue1){
                        				Rod3.Type=1;
                        			}else if(productionHandsontableData[30][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod3.Type=2;
                        			}else if(productionHandsontableData[30][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod3.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[31][2])){
                        			Rod3.Grade=productionHandsontableData[31][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[32][2]))){
                        			Rod3.OutsideDiameter=parseFloat(productionHandsontableData[32][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[33][2]))){
                        			Rod3.InsideDiameter=parseFloat(productionHandsontableData[33][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[34][2]))){
                        			Rod3.Length=parseFloat(productionHandsontableData[34][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod3);
                    		}
                    		
                    		if(isNotVal(productionHandsontableData[35][2]) 
                    				&& isNotVal(productionHandsontableData[36][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[37][2])) 
                    				&& (productionHandsontableData[38][2]=='' || isNumber(parseFloat(productionHandsontableData[38][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[39][2]))){
                    			var Rod4={};
                        		if(isNotVal(productionHandsontableData[35][2])){
                        			if(productionHandsontableData[35][2]==loginUserLanguageResource.rodStringTypeValue1){
                        				Rod4.Type=1;
                        			}else if(productionHandsontableData[35][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod4.Type=2;
                        			}else if(productionHandsontableData[35][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod4.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[36][2])){
                        			Rod4.Grade=productionHandsontableData[36][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[37][2]))){
                        			Rod4.OutsideDiameter=parseFloat(productionHandsontableData[37][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[38][2]))){
                        			Rod4.InsideDiameter=parseFloat(productionHandsontableData[38][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[39][2]))){
                        			Rod4.Length=parseFloat(productionHandsontableData[39][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod4);
                    		}
                    		
                    		
                    		deviceProductionData.ManualIntervention={};
                    		manualInterventionResultName=isNotVal(productionHandsontableData[40][2])?productionHandsontableData[40][2]:'';
                    		if(isNumber(parseFloat(productionHandsontableData[41][2]))){
                    			deviceProductionData.ManualIntervention.NetGrossRatio=parseFloat(productionHandsontableData[41][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[42][2]))){
                    			deviceProductionData.ManualIntervention.NetGrossValue=parseFloat(productionHandsontableData[42][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[43][2]))){
                    			deviceProductionData.ManualIntervention.LevelCorrectValue=parseFloat(productionHandsontableData[43][2]);
                    		}
                    		
                    		deviceProductionData.FESDiagram={};
                    		deviceProductionData.FESDiagram.Src=0;
                    		FESDiagramSrcName=isNotVal(productionHandsontableData[44][2])?productionHandsontableData[44][2]:'';
                    	}
                        
                        
                        
                        var productionInfoList=[];
                        productionInfoList.push(deviceCalculateDataType);
                		productionInfoList.push(JSON.stringify(deviceProductionData));
                		productionInfoList.push(manualInterventionResultName);
                		productionInfoList.push(applicationScenarios);
                		productionInfoList.push(FESDiagramSrcName);
                        deviceAdditionalInformationData.data=JSON.stringify(productionInfoList);
            		}else if(deviceCalculateDataType==2){//指定为转速计产
            			var deviceProductionData={};
                        if(productionHandsontableHelper!=null && productionHandsontableHelper.hot!=undefined){
                    		var productionHandsontableData=productionHandsontableHelper.hot.getData();
                    		deviceProductionData.FluidPVT={};
                    		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[0][2]))){
                    			deviceProductionData.FluidPVT.CrudeOilDensity=parseFloat(productionHandsontableData[0][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[1][2]))){
                    			deviceProductionData.FluidPVT.WaterDensity=parseFloat(productionHandsontableData[1][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[2][2]))){
                    			deviceProductionData.FluidPVT.NaturalGasRelativeDensity=parseFloat(productionHandsontableData[2][2]);
                    		}
                    		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[3][2]))){
                    			deviceProductionData.FluidPVT.SaturationPressure=parseFloat(productionHandsontableData[3][2]);
                    		}
                    		
                    		deviceProductionData.Reservoir={};
                    		if(isNumber(parseFloat(productionHandsontableData[4][2]))){
                    			deviceProductionData.Reservoir.Depth=parseFloat(productionHandsontableData[4][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[5][2]))){
                    			deviceProductionData.Reservoir.Temperature=parseFloat(productionHandsontableData[5][2]);
                    		}
                    		
                    		deviceProductionData.Production={};
                    		if(isNumber(parseFloat(productionHandsontableData[6][2]))){
                    			deviceProductionData.Production.TubingPressure=parseFloat(productionHandsontableData[6][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[7][2]))){
                    			deviceProductionData.Production.CasingPressure=parseFloat(productionHandsontableData[7][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[8][2]))){
                    			deviceProductionData.Production.WellHeadTemperature=parseFloat(productionHandsontableData[8][2]);
                    		}
                    		if(applicationScenarios==0){
                    			deviceProductionData.Production.WaterCut=100;
                    		}else if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[9][2]))){
                    			deviceProductionData.Production.WaterCut=parseFloat(productionHandsontableData[9][2]);
                    		}else if(applicationScenarios==2 && isNumber(parseFloat(productionHandsontableData[9][2]))){
                    			deviceProductionData.Production.WaterCut=parseFloat(productionHandsontableData[9][2]);
                    		}
                    		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[10][2]))){
                    			deviceProductionData.Production.ProductionGasOilRatio=parseFloat(productionHandsontableData[10][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[11][2]))){
                    			deviceProductionData.Production.ProducingfluidLevel=parseFloat(productionHandsontableData[11][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[12][2]))){
                    			deviceProductionData.Production.PumpSettingDepth=parseFloat(productionHandsontableData[12][2]);
                    		}
                    		
                    		deviceProductionData.Pump={};
                    		if(isNumber(parseFloat(productionHandsontableData[13][2]))){
                    			deviceProductionData.Pump.BarrelLength=parseFloat(productionHandsontableData[13][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[14][2]))){
                    			deviceProductionData.Pump.BarrelSeries=parseFloat(productionHandsontableData[14][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[15][2]))){
                    			deviceProductionData.Pump.RotorDiameter=parseFloat(productionHandsontableData[15][2])*0.001;
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[16][2]))){
                    			deviceProductionData.Pump.QPR=parseFloat(productionHandsontableData[16][2])*0.001*0.001;
                    		}
                    		
                    		
                    		
                    		deviceProductionData.TubingString={};
                    		deviceProductionData.TubingString.EveryTubing=[];
                    		var EveryTubing={};
                    		if(isNumber(parseFloat(productionHandsontableData[17][2]))){
                    			EveryTubing.InsideDiameter=parseFloat(productionHandsontableData[17][2])*0.001;
                    		}
                    		deviceProductionData.TubingString.EveryTubing.push(EveryTubing);
                    		
                    		deviceProductionData.CasingString={};
                    		deviceProductionData.CasingString.EveryCasing=[];
                    		var EveryCasing={};
                    		if(isNumber(parseFloat(productionHandsontableData[18][2]))){
                    			EveryCasing.InsideDiameter=parseFloat(productionHandsontableData[18][2])*0.001;
                    		}
                    		deviceProductionData.CasingString.EveryCasing.push(EveryCasing);
                    		
                    		deviceProductionData.RodString={};
                    		deviceProductionData.RodString.EveryRod=[];
                    		
                    		if(isNotVal(productionHandsontableData[19][2]) 
                    				&& isNotVal(productionHandsontableData[20][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[21][2])) 
                    				&& (productionHandsontableData[22][2]=='' || isNumber(parseFloat(productionHandsontableData[22][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[23][2]))){
                    			var Rod1={};
                    			if(isNotVal(productionHandsontableData[19][2])){
                        			if(productionHandsontableData[19][2]==loginUserLanguageResource.rodStringTypeValue1){
                        				Rod1.Type=1;
                        			}else if(productionHandsontableData[19][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod1.Type=2;
                        			}else if(productionHandsontableData[19][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod1.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[20][2])){
                        			Rod1.Grade=productionHandsontableData[20][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[21][2]))){
                        			Rod1.OutsideDiameter=parseFloat(productionHandsontableData[21][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[22][2]))){
                        			Rod1.InsideDiameter=parseFloat(productionHandsontableData[22][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[23][2]))){
                        			Rod1.Length=parseFloat(productionHandsontableData[23][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod1);
                    		}
                    		
                    		if(isNotVal(productionHandsontableData[24][2]) 
                    				&& isNotVal(productionHandsontableData[25][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[26][2])) 
                    				&& (productionHandsontableData[27][2]=='' || isNumber(parseFloat(productionHandsontableData[27][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[28][2]))){
                    			var Rod2={};
                    			if(isNotVal(productionHandsontableData[24][2])){
                    				if(productionHandsontableData[24][2]==loginUserLanguageResource.rodStringTypeValue1){
                    					Rod2.Type=1;
                        			}else if(productionHandsontableData[24][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod2.Type=2;
                        			}else if(productionHandsontableData[24][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod2.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[25][2])){
                        			Rod2.Grade=productionHandsontableData[25][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[26][2]))){
                        			Rod2.OutsideDiameter=parseFloat(productionHandsontableData[26][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[27][2]))){
                        			Rod2.InsideDiameter=parseFloat(productionHandsontableData[27][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[28][2]))){
                        			Rod2.Length=parseFloat(productionHandsontableData[28][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod2);
                    		}
                    		
                    		if(isNotVal(productionHandsontableData[29][2]) 
                    				&& isNotVal(productionHandsontableData[30][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[31][2])) 
                    				&& (productionHandsontableData[32][2]=='' || isNumber(parseFloat(productionHandsontableData[32][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[33][2]))){
                    			var Rod3={};
                        		if(isNotVal(productionHandsontableData[29][2])){
                        			if(productionHandsontableData[29][2]==loginUserLanguageResource.rodStringTypeValue1){
                        				Rod3.Type=1;
                        			}else if(productionHandsontableData[29][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod3.Type=2;
                        			}else if(productionHandsontableData[29][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod3.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[30][2])){
                        			Rod3.Grade=productionHandsontableData[30][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[31][2]))){
                        			Rod3.OutsideDiameter=parseFloat(productionHandsontableData[31][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[32][2]))){
                        			Rod3.InsideDiameter=parseFloat(productionHandsontableData[32][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[33][2]))){
                        			Rod3.Length=parseFloat(productionHandsontableData[33][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod3);
                    		}
                    		
                    		if(isNotVal(productionHandsontableData[34][2]) 
                    				&& isNotVal(productionHandsontableData[35][2]) 
                    				&& isNumber(parseFloat(productionHandsontableData[36][2])) 
                    				&& (productionHandsontableData[37][2]=='' || isNumber(parseFloat(productionHandsontableData[37][2])) )
                    				&& isNumber(parseFloat(productionHandsontableData[38][2]))){
                    			var Rod4={};
                        		if(isNotVal(productionHandsontableData[34][2])){
                        			if(productionHandsontableData[34][2]==loginUserLanguageResource.rodStringTypeValue1){
                        				Rod4.Type=1;
                        			}else if(productionHandsontableData[34][2]==loginUserLanguageResource.rodStringTypeValue2){
                        				Rod4.Type=2;
                        			}else if(productionHandsontableData[34][2]==loginUserLanguageResource.rodStringTypeValue3){
                        				Rod4.Type=3;
                        			}
                        		}
                        		if(isNotVal(productionHandsontableData[35][2])){
                        			Rod4.Grade=productionHandsontableData[35][2];
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[36][2]))){
                        			Rod4.OutsideDiameter=parseFloat(productionHandsontableData[36][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[37][2]))){
                        			Rod4.InsideDiameter=parseFloat(productionHandsontableData[37][2])*0.001;
                        		}
                        		if(isNumber(parseFloat(productionHandsontableData[38][2]))){
                        			Rod4.Length=parseFloat(productionHandsontableData[38][2]);
                        		}
                        		deviceProductionData.RodString.EveryRod.push(Rod4);
                    		}
                    		deviceProductionData.ManualIntervention={};
                    		if(isNumber(parseFloat(productionHandsontableData[39][2]))){
                    			deviceProductionData.ManualIntervention.NetGrossRatio=parseFloat(productionHandsontableData[39][2]);
                    		}
                    		if(isNumber(parseFloat(productionHandsontableData[40][2]))){
                    			deviceProductionData.ManualIntervention.NetGrossValue=parseFloat(productionHandsontableData[40][2]);
                    		}
                    	}
                        var productionInfoList=[];
                        productionInfoList.push(deviceCalculateDataType);
                		productionInfoList.push(JSON.stringify(deviceProductionData));
                		productionInfoList.push(applicationScenarios);
                        deviceAdditionalInformationData.data=JSON.stringify(productionInfoList);
            		}else{
            			var productionInfoList=[];
                        productionInfoList.push(deviceCalculateDataType);
                        productionInfoList.push(applicationScenarios);
                        deviceAdditionalInformationData.data=JSON.stringify(productionInfoList);
            		}
            	}else if(additionalInformationType==32){
                    //抽油机详情
                    var balanceInfo={};
                    var manufacturer = '';
                    var model = '';
                    var stroke='';
                    
                    if(pumpingInfoJspreadsheetHelper!=null && pumpingInfoJspreadsheetHelper.sheet!=null){
                    	manufacturer = pumpingInfoJspreadsheetHelper.getValueByCode('manufacturer');
                        model = pumpingInfoJspreadsheetHelper.getValueByCode('model');
                        stroke = pumpingInfoJspreadsheetHelper.getValueByCode('stroke');
                    	var pumpingInfoHandsontableData=pumpingInfoJspreadsheetHelper.getData();
                    	
                    	
                    	balanceInfo.EveryBalance=[];
                    	for(var i=6;i<pumpingInfoHandsontableData.length;i++){
                    		if( (isNotVal(pumpingInfoHandsontableData[i][1]) && isNumber(pumpingInfoHandsontableData[i][1])) || (isNotVal(pumpingInfoHandsontableData[i][2])  && isNumber(pumpingInfoHandsontableData[i][2]))){
                        		var EveryBalance={};
                        		if(isNotVal(pumpingInfoHandsontableData[i][1]) && isNumber(pumpingInfoHandsontableData[i][1])){
                        			EveryBalance.Position=pumpingInfoHandsontableData[i][1];
                        		}
                        		if(isNotVal(pumpingInfoHandsontableData[i][2])  && isNumber(pumpingInfoHandsontableData[i][2])){
                        			EveryBalance.Weight=pumpingInfoHandsontableData[i][2];
                        		}
                        		balanceInfo.EveryBalance.push(EveryBalance);
                        	}
                    	}
                    }
                    
                    var productionInfoList=[];
            		productionInfoList.push(manufacturer);
            		productionInfoList.push(model);
            		productionInfoList.push(stroke);
            		productionInfoList.push(JSON.stringify(balanceInfo));
                    deviceAdditionalInformationData.data=JSON.stringify(productionInfoList);
            	}else if(additionalInformationType==4){
            		var FSDiagramConstructionData={};
            		if (fsDiagramConstructionJspreadsheetHelper != null && fsDiagramConstructionJspreadsheetHelper.sheet != undefined) {
            			var tableData = fsDiagramConstructionJspreadsheetHelper.getData();
            	        for (var i = 0; i < tableData.length; i++) {
            	        	var itemCode = tableData[i][3]; // 3 是 itemCode
            	            var itemValue = tableData[i][2]; // 2 是 itemValue
            				if(itemCode.toUpperCase()=="boardDataSource".toUpperCase()){
            					if(itemValue==loginUserLanguageResource.boardDataSource1){
                    				FSDiagramConstructionData.boardDataSource=1;
                    			}else if(itemValue==loginUserLanguageResource.boardDataSource2){
                    				FSDiagramConstructionData.boardDataSource=2;
                    			}else if(itemValue==loginUserLanguageResource.boardDataSource3){
                    				FSDiagramConstructionData.boardDataSource=3;
                    			}
            				}else if(itemCode.toUpperCase()=="crankDIInitAngle".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.CrankDIInitAngle=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="interpolationCNT".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.InterpolationCNT=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="surfaceSystemEfficiency".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.SurfaceSystemEfficiency=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="wattTimes".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.WattTimes=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="iTimes".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.ITimes=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="fsDiagramTimes".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.FSDiagramTimes=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="fsDiagramLeftTimes".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.FSDiagramLeftTimes=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="fsDiagramRightTimes".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.FSDiagramRightTimes=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="leftPercent".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.LeftPercent=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="rightPercent".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.RightPercent=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="positiveXWatt".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.PositiveXWatt=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="negativeXWatt".toUpperCase()){
            					if(isNumber(parseFloat(itemValue))){
                    				FSDiagramConstructionData.NegativeXWatt=parseFloat(itemValue);
                        		}
            				}else if(itemCode.toUpperCase()=="PRTFSrc".toUpperCase()){
            					if(itemValue==loginUserLanguageResource.PRTFSrc1){
                    				FSDiagramConstructionData.PRTFSrc=1;
                    			}else if(itemValue==loginUserLanguageResource.PRTFSrc2){
                    				FSDiagramConstructionData.PRTFSrc=2;
                    			}
            				}
            			}
            		}
            		
            		deviceAdditionalInformationData.data=JSON.stringify(FSDiagramConstructionData);
            	}else if(additionalInformationType==5){
            		var frequencyConversionData={};
            		if (deviceIntelligentFrequencyConversionJspreadsheetHelper != null && deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet != undefined) {
            	        //直接从 Jspreadsheet 获取数据
            	        var frequencyConversionHandsontableData = deviceIntelligentFrequencyConversionJspreadsheetHelper.getData();
                    	
                    	frequencyConversionData.FullnessCoefficientModel={};
                    	frequencyConversionData.FullnessCoefficientModel.Enable=frequencyConversionHandsontableData[0][4]?1:0;
                    	
                    	frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling={};
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[1][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FullnessCoefficientLimit=parseFloat(frequencyConversionHandsontableData[1][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[2][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FrequencyUpperLimit=parseFloat(frequencyConversionHandsontableData[2][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[3][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StepSize=parseFloat(frequencyConversionHandsontableData[3][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[4][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StabilityDuration=parseFloat(frequencyConversionHandsontableData[4][4]);
                		}
                    	
                    	frequencyConversionData.FullnessCoefficientModel.FrequencyReduction={};
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[5][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FullnessCoefficientLimit=parseFloat(frequencyConversionHandsontableData[5][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[6][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FrequencyLowerLimit=parseFloat(frequencyConversionHandsontableData[6][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[7][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StepSize=parseFloat(frequencyConversionHandsontableData[7][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[8][4]))){
                    		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StabilityDuration=parseFloat(frequencyConversionHandsontableData[8][4]);
                		}
                    	
                    	frequencyConversionData.RodStressModel={};
                    	frequencyConversionData.RodStressModel.Enable=frequencyConversionHandsontableData[9][4]?1:0;
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[10][4]))){
                    		frequencyConversionData.RodStressModel.MaxRodStressRatio=parseFloat(frequencyConversionHandsontableData[10][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[11][4]))){
                    		frequencyConversionData.RodStressModel.RodStressRangeRatio=parseFloat(frequencyConversionHandsontableData[11][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[12][4]))){
                    		frequencyConversionData.RodStressModel.FrequencyLowerLimit=parseFloat(frequencyConversionHandsontableData[12][4]);
                		}
                    	if(isNumber(parseFloat(frequencyConversionHandsontableData[13][4]))){
                    		frequencyConversionData.RodStressModel.StepSize=parseFloat(frequencyConversionHandsontableData[13][4]);
                		}
                    	
                    	frequencyConversionData.FSDiagramWorkTypeEnable={};
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1201=frequencyConversionHandsontableData[14][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1202=frequencyConversionHandsontableData[15][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1203=frequencyConversionHandsontableData[16][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1204=frequencyConversionHandsontableData[17][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1205=frequencyConversionHandsontableData[18][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1206=frequencyConversionHandsontableData[19][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1207=frequencyConversionHandsontableData[20][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1208=frequencyConversionHandsontableData[21][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1209=frequencyConversionHandsontableData[22][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1210=frequencyConversionHandsontableData[23][4]?1:0;
                    	
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1212=frequencyConversionHandsontableData[24][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1213=frequencyConversionHandsontableData[25][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1214=frequencyConversionHandsontableData[26][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1215=frequencyConversionHandsontableData[27][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1216=frequencyConversionHandsontableData[28][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1217=frequencyConversionHandsontableData[29][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1218=frequencyConversionHandsontableData[30][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1219=frequencyConversionHandsontableData[31][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1220=frequencyConversionHandsontableData[32][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1221=frequencyConversionHandsontableData[33][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1222=frequencyConversionHandsontableData[34][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1223=frequencyConversionHandsontableData[35][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1224=frequencyConversionHandsontableData[36][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1225=frequencyConversionHandsontableData[37][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1226=frequencyConversionHandsontableData[38][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1227=frequencyConversionHandsontableData[39][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1230=frequencyConversionHandsontableData[40][4]?1:0;
                    	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1232=frequencyConversionHandsontableData[41][4]?1:0;
            		}
            		deviceAdditionalInformationData.data=JSON.stringify(frequencyConversionData);
            	}else if(additionalInformationType==8){
            		var interlockProtectionData={};
            		if(deviceInterlockProtectionJspreadsheetHelper != null && deviceInterlockProtectionJspreadsheetHelper.sheet != undefined){
            			var interlockProtectionHandsontableData = deviceInterlockProtectionJspreadsheetHelper.getData();
                    	interlockProtectionData.Enable=interlockProtectionHandsontableData[0][3]?1:0;
                    	
                    	interlockProtectionData.FSDiagramWorkTypeEnable={};
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1201=interlockProtectionHandsontableData[1][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1202=interlockProtectionHandsontableData[2][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1203=interlockProtectionHandsontableData[3][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1204=interlockProtectionHandsontableData[4][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1205=interlockProtectionHandsontableData[5][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1206=interlockProtectionHandsontableData[6][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1207=interlockProtectionHandsontableData[7][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1208=interlockProtectionHandsontableData[8][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1209=interlockProtectionHandsontableData[9][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1210=interlockProtectionHandsontableData[10][3]?1:0;
                    	
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1212=interlockProtectionHandsontableData[11][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1213=interlockProtectionHandsontableData[12][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1214=interlockProtectionHandsontableData[13][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1215=interlockProtectionHandsontableData[14][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1216=interlockProtectionHandsontableData[15][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1217=interlockProtectionHandsontableData[16][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1218=interlockProtectionHandsontableData[17][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1219=interlockProtectionHandsontableData[18][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1220=interlockProtectionHandsontableData[19][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1221=interlockProtectionHandsontableData[20][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1222=interlockProtectionHandsontableData[21][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1223=interlockProtectionHandsontableData[22][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1224=interlockProtectionHandsontableData[23][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1225=interlockProtectionHandsontableData[24][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1226=interlockProtectionHandsontableData[25][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1227=interlockProtectionHandsontableData[26][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1230=interlockProtectionHandsontableData[27][3]?1:0;
                    	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1232=interlockProtectionHandsontableData[28][3]?1:0;
            		}
            		deviceAdditionalInformationData.data=JSON.stringify(interlockProtectionData);
            	}else if (additionalInformationType == 9) {
            	    var DiagramFilteringData = {};
            	    if (deviceDiagramFilteringJspreadsheetHelper != null && deviceDiagramFilteringJspreadsheetHelper.sheet != undefined) {
            	        // 获取 Jspreadsheet 的二维数据
            	        var tableData = deviceDiagramFilteringJspreadsheetHelper.getData();
            	        
            	        for (var i = 0; i < tableData.length; i++) {
            	            // 第 3 列是 itemCode，第 2 列是 itemValue
            	            var itemCode = tableData[i][3];
            	            var itemValue = tableData[i][2];
            	            
            	            if (itemCode && typeof itemCode === 'string') {
            	                if (itemCode.toUpperCase() == "fTimes".toUpperCase()) {
            	                    if (isNumber(parseInt(itemValue))) {
            	                        DiagramFilteringData.FTimes = parseInt(itemValue);
            	                    }
            	                } else if (itemCode.toUpperCase() == "iTimes".toUpperCase()) {
            	                    if (isNumber(parseInt(itemValue))) {
            	                        DiagramFilteringData.ITimes = parseInt(itemValue);
            	                    }
            	                } else if (itemCode.toUpperCase() == "wattTimes".toUpperCase()) {
            	                    if (isNumber(parseInt(itemValue))) {
            	                        DiagramFilteringData.WattTimes = parseInt(itemValue);
            	                    }
            	                }
            	            }
            	        }
            	    }
            	    deviceAdditionalInformationData.data = JSON.stringify(DiagramFilteringData);
            	}else if(additionalInformationType==10){
            		var selectedModelId = 0;
            	    if (deviceSceneModelInfoJspreadsheetHelper && deviceSceneModelInfoJspreadsheetHelper.sheet) {
            	        var sheetData = deviceSceneModelInfoJspreadsheetHelper.sheet.getData();
            	        for (var i = 0; i < sheetData.length; i++) {
            	            // 判断第一列是否选中（兼容 1/true/'1'/'true'）
            	            if (sheetData[i][0] == 1 || sheetData[i][0] === true || sheetData[i][0] == '1' || sheetData[i][0] === 'true') {
            	                selectedModelId = sheetData[i][3]; // 提取隐藏的 modelId
            	                break;
            	            }
            	        }
            	    }
            	    deviceAdditionalInformationData.data = selectedModelId;
            	}else if (additionalInformationType == 11) {
            	    var CBMParameters = {};
            	    if (deviceCBMParametersInfoJspreadsheetHelper != null && deviceCBMParametersInfoJspreadsheetHelper.sheet != undefined) {
            	        // 【核心修改】使用 Jspreadsheet 获取数据
            	        var tableData = deviceCBMParametersInfoJspreadsheetHelper.getData();
            	        
            	        // 按照原逻辑提取数据，注意索引位置
            	        CBMParameters.Block = tableData[0] ? tableData[0][2] : '';
            	        CBMParameters.WellCategory = tableData[1] ? tableData[1][2] : '';
            	        CBMParameters.WellType = tableData[2] ? tableData[2][2] : '';
            	        CBMParameters.ProductionInterval = tableData[3] ? tableData[3][2] : '';
            	        CBMParameters.CompletedInterval = tableData[4] ? tableData[4][2] : '';
            	        CBMParameters.DewateringMethod = tableData[5] ? tableData[5][2] : '';
            	        
            	        if (isNumber(parseFloat(tableData[6] ? tableData[6][2] : ''))) {
            	            CBMParameters.Screen = parseFloat(tableData[6][2]);
            	        }
            	        if (isNumber(parseFloat(tableData[7] ? tableData[7][2] : ''))) {
            	            CBMParameters.PumpBoreDiameter = parseFloat(tableData[7][2]);
            	        }
            	        if (isNumber(parseFloat(tableData[8] ? tableData[8][2] : ''))) {
            	            CBMParameters.PumpSettingDepth = parseFloat(tableData[8][2]);
            	        }
            	        if (isNumber(parseFloat(tableData[9] ? tableData[9][2] : ''))) {
            	            CBMParameters.PressureGaugeDepth = parseFloat(tableData[9][2]);
            	        }
            	        if (isNumber(parseFloat(tableData[10] ? tableData[10][2] : ''))) {
            	            CBMParameters.CoalSeamRoofDepth = parseFloat(tableData[10][2]);
            	        }
            	        if (isNumber(parseFloat(tableData[11] ? tableData[11][2] : ''))) {
            	            CBMParameters.CoalSeamFloorDepth = parseFloat(tableData[11][2]);
            	        }
            	    }
            	    deviceAdditionalInformationData.data = JSON.stringify(CBMParameters);
            	}
            	
            	Ext.Ajax.request({
                    method: 'POST',
                    url: context + '/wellInformationManagerController/saveWellHandsontableData',
                    success: function (response) {
                        rdata = Ext.JSON.decode(response.responseText);
                        if (rdata.success) {
                        	var saveInfo=loginUserLanguageResource.savedSuccessfully;
                        	if(rdata.collisionCount>0){//数据冲突
                        		saveInfo=loginUserLanguageResource.savedSuccessfully+":"+rdata.successCount+','+loginUserLanguageResource.saveFailed+':<font color="red">'+rdata.collisionCount+'</font>';
                        		for(var i=0;i<rdata.list.length;i++){
                        			saveInfo+='<br/><font color="red"> '+rdata.list[i]+'</font>';
                        		}
                        	}
                        	Ext.MessageBox.alert(loginUserLanguageResource.tip, saveInfo);
                            if(rdata.successCount>0){
                            	deviceInfoHandsontableHelper.clearContainer();
                            	CreateAndLoadDeviceInfoTable();
                            }
                        } else {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                        }
                    },
                    failure: function () {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                        deviceInfoHandsontableHelper.clearContainer();
                    },
                    params: {
                    	deviceId: deviceId,
                    	data: JSON.stringify(deviceInfoHandsontableHelper.AllData),
                    	deviceAdditionalInformationData: JSON.stringify(deviceAdditionalInformationData),
                        orgId: leftOrg_Id,
                        deviceType: deviceType
                    }
                });
        	}else{
        		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
        	}
        }

        //修改井名
        deviceInfoHandsontableHelper.editWellName = function () {
            //插入的数据的获取
            if (deviceInfoHandsontableHelper.editWellNameList.length > 0 && deviceInfoHandsontableHelper.validresult) {
                Ext.Ajax.request({
                    method: 'POST',
                    url: context + '/wellInformationManagerController/editWellName',
                    success: function (response) {
                        rdata = Ext.JSON.decode(response.responseText);
                        if (rdata.success) {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                            deviceInfoHandsontableHelper.clearContainer();
                            CreateAndLoadDeviceInfoTable();
                        } else {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                        }
                    },
                    failure: function () {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                        deviceInfoHandsontableHelper.clearContainer();
                    },
                    params: {
                        data: JSON.stringify(deviceInfoHandsontableHelper.editWellNameList),
                        deviceType:getDeviceTypeFromTabId("DeviceManagerTabPanel")
                    }
                });
            } else {
                if (!deviceInfoHandsontableHelper.validresult) {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.invalidDataType);
                } else {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                }
            }
        }


        //删除的优先级最高
        deviceInfoHandsontableHelper.delExpressCount = function (ids) {
            //传入的ids.length不可能为0
            $.each(ids, function (index, id) {
                if (id != null) {
                    deviceInfoHandsontableHelper.delidslist.push(id);
                }
            });
            deviceInfoHandsontableHelper.AllData.delidslist = deviceInfoHandsontableHelper.delidslist;
        }

        //updatelist数据更新
        deviceInfoHandsontableHelper.screening = function () {
            if (deviceInfoHandsontableHelper.updatelist.length != 0 && deviceInfoHandsontableHelper.delidslist.lentgh != 0) {
                for (var i = 0; i < deviceInfoHandsontableHelper.delidslist.length; i++) {
                    for (var j = 0; j < deviceInfoHandsontableHelper.updatelist.length; j++) {
                        if (deviceInfoHandsontableHelper.updatelist[j].id == deviceInfoHandsontableHelper.delidslist[i]) {
                            //更新updatelist
                            deviceInfoHandsontableHelper.updatelist.splice(j, 1);
                        }
                    }
                }
                //把updatelist封装进AllData
                deviceInfoHandsontableHelper.AllData.updatelist = deviceInfoHandsontableHelper.updatelist;
            }
        }

        //更新数据
        deviceInfoHandsontableHelper.updateExpressCount = function (data) {
            if (JSON.stringify(data) != "{}") {
                var flag = true;
                //判断记录是否存在,更新数据     
                $.each(deviceInfoHandsontableHelper.updatelist, function (index, node) {
                    if (node.id == data.id) {
                        //此记录已经有了
                        flag = false;
                        //用新得到的记录替换原来的,不用新增
                        deviceInfoHandsontableHelper.updatelist[index] = data;
                    }
                });
                flag && deviceInfoHandsontableHelper.updatelist.push(data);
                //封装
                deviceInfoHandsontableHelper.AllData.updatelist = deviceInfoHandsontableHelper.updatelist;
            }
        }

        deviceInfoHandsontableHelper.clearContainer = function () {
            deviceInfoHandsontableHelper.AllData = {};
            deviceInfoHandsontableHelper.updatelist = [];
            deviceInfoHandsontableHelper.delidslist = [];
            deviceInfoHandsontableHelper.insertlist = [];
            deviceInfoHandsontableHelper.editWellNameList = [];
        }

        return deviceInfoHandsontableHelper;
    }
};

function CreateAndLoadProductionDataTable(deviceId,deviceName,applicationScenarios,isNew){
	var deviceCalculateDataType=Ext.getCmp("DeviceCalculateDataType_Id").getValue().deviceCalculateDataType;
	
	if(productionHandsontableHelper!=null){
		if(productionHandsontableHelper.hot!=undefined){
			productionHandsontableHelper.hot.destroy();
		}
		productionHandsontableHelper=null;
	}
	if(deviceCalculateDataType!=0){
		if(Ext.getCmp("DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id")!=undefined){
			Ext.getCmp("DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
    	}
		Ext.Ajax.request({
			method:'POST',
			url:context + '/wellInformationManagerController/getDeviceProductionDataInfo',
			success:function(response) {
				if(Ext.getCmp("DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id")!=undefined){
					Ext.getCmp("DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id").getEl().unmask();
		    	}
				var result =  Ext.JSON.decode(response.responseText);
				
				if(productionHandsontableHelper==null || productionHandsontableHelper.hot==undefined){
					productionHandsontableHelper = ProductionHandsontableHelper.createNew("AdditionalInfoTableDiv_id");
					productionHandsontableHelper.resultList = result.resultNameList;
					productionHandsontableHelper.FESdiagramSrcList=result.FESdiagramSrcList;
					var colHeaders="['"+loginUserLanguageResource.idx+"','"+loginUserLanguageResource.variable+"','"+loginUserLanguageResource.value+"','','"+loginUserLanguageResource.downlinkStatus+"','"+loginUserLanguageResource.uplinkStatus+"']";
					var columns="[{data:'id'}," 
						+"{data:'itemName'}," 
						+"{data:'itemValue',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num_Nullable(val, callback,this.row, this.col,productionHandsontableHelper);}}," 
						+"{data:'itemCode'}," 
						+"{data:'downlinkStatus'}," 
						+"{data:'uplinkStatus'}" 
						+"]";
					productionHandsontableHelper.colHeaders=Ext.JSON.decode(colHeaders);
					productionHandsontableHelper.columns=Ext.JSON.decode(columns);
					productionHandsontableHelper.deviceCalculateDataType=deviceCalculateDataType;
					if(result.totalRoot.length==0){
						productionHandsontableHelper.createTable([{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]);
					}else{
						productionHandsontableHelper.pumpGrade=result.totalRoot[13].itemValue;
						productionHandsontableHelper.createTable(result.totalRoot);
					}
				}else{
					productionHandsontableHelper.deviceCalculateDataType=deviceCalculateDataType;
					productionHandsontableHelper.resultList = result.resultNameList;
					productionHandsontableHelper.FESdiagramSrcList=result.FESdiagramSrcList;
					if(result.totalRoot.length==0){
						productionHandsontableHelper.hot.loadData([{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]);
					}else{
						productionHandsontableHelper.hot.loadData(result.totalRoot);
					}
				}
				
				var hiddenRows=[0,3,9,10];
				const plugin = productionHandsontableHelper.hot.getPlugin('hiddenRows');
				if(applicationScenarios==0){
            		plugin.hideRows(hiddenRows);
            		productionHandsontableHelper.hot.setDataAtCell(4,1,loginUserLanguageResource.coalSeamDepth+'(m)');
            		productionHandsontableHelper.hot.setDataAtCell(5,1,loginUserLanguageResource.coalSeamTemperature+'(℃)');
            		productionHandsontableHelper.hot.setDataAtCell(6,1,loginUserLanguageResource.tubingPressure_cbm+'(MPa)');
            	}else{
            		plugin.showRows(hiddenRows);
            		productionHandsontableHelper.hot.setDataAtCell(4,1,loginUserLanguageResource.reservoirDepth+'(m)');
            		productionHandsontableHelper.hot.setDataAtCell(5,1,loginUserLanguageResource.reservoirTemperature+'(℃)');
            		productionHandsontableHelper.hot.setDataAtCell(6,1,loginUserLanguageResource.tubingPressure+'(MPa)');
            	}
				
				
	        	productionHandsontableHelper.hot.render();
			},
			failure:function(){
				if(Ext.getCmp("DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id")!=undefined){
					Ext.getCmp("DeviceFSDiagramOrRPMCalculateDataInfoPanel_Id").getEl().unmask();
		    	}
				Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
			},
			params: {
				deviceId:deviceId,
				deviceCalculateDataType:deviceCalculateDataType,
				deviceType:getDeviceTypeFromTabId("DeviceManagerTabPanel")
	        }
		});
	}else{
		
	}
};

var ProductionHandsontableHelper = {
	    createNew: function (divid) {
	        var productionHandsontableHelper = {};
	        productionHandsontableHelper.hot = null;
	        productionHandsontableHelper.divid = divid;
	        productionHandsontableHelper.colHeaders = [];
	        productionHandsontableHelper.columns = [];
	        productionHandsontableHelper.resultList = [];
	        productionHandsontableHelper.FESdiagramSrcList = [];
	        productionHandsontableHelper.pumpGrade = '';
	        productionHandsontableHelper.deviceCalculateDataType = '';
	        
	        productionHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	        }
	        
	        productionHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        productionHandsontableHelper.addUplinkStatusCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            if(isNotVal(productionHandsontableHelper.hot)){
	            	var itemValue=productionHandsontableHelper.hot.getDataAtRowProp(row,'itemValue');
		            if(isNotVal(value)){
		            	if (value === loginUserLanguageResource.uplinkFailed) {
		            	    td.style.backgroundColor = 'rgb(245, 245, 245)';
		            	}else if (value === loginUserLanguageResource.noUplink) {
		            	    td.style.backgroundColor = 'rgb(245, 245, 245)';
		            	}else{
		            		if(isNumber(itemValue) && isNumber(value)){
		            			if(parseFloat(itemValue)==parseFloat(value)){
		            				td.style.backgroundColor = 'rgb(245, 245, 245)';
		            			}else{
		            				td.style.backgroundColor = "#f09614";
		            			}
		            		}else{
		            			if(itemValue==value){
		            				td.style.backgroundColor = 'rgb(245, 245, 245)';
		            			}else{
		            				td.style.backgroundColor = "#f09614";
		            			}
		            		}
		            	}
		            }else{
		            	td.innerHTML='';
		            	td.style.backgroundColor = 'rgb(245, 245, 245)';
		            }
	            }else{
	            	td.style.backgroundColor = 'rgb(245, 245, 245)';
	            }
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }

	        productionHandsontableHelper.createTable = function (data) {
	            $('#' + productionHandsontableHelper.divid).empty();
	            var hotElement = document.querySelector('#' + productionHandsontableHelper.divid);
	            productionHandsontableHelper.hot = new Handsontable(hotElement, {
	            	licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	            	data: data,
	            	colWidths: [50,100,100],
	                hiddenColumns: {
	                    columns: [0,3,4,5],
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	                hiddenRows: {
	                    rows: [],
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	                columns: productionHandsontableHelper.columns,
	                stretchH: 'all', //延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: false, //显示行头
	                colHeaders: productionHandsontableHelper.colHeaders, //显示列头
	                columnSorting: true, //允许排序
	                sortIndicator: true,
	                manualColumnResize: true, //当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize: true, //当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                contextMenu: {
	                    items: {
	                        "copy": {
	                            name: loginUserLanguageResource.contextMenu_copy
	                        },
	                        "cut": {
	                            name: loginUserLanguageResource.contextMenu_cut
	                        }
	                    }
	                }, 
	                cells: function (row, col, prop) {
	                    var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    var DeviceManagerModuleEditFlag=parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                    var deviceCalculateDataType=Ext.getCmp("DeviceCalculateDataType_Id").getValue().deviceCalculateDataType;
	                    
	                    if(DeviceManagerModuleEditFlag==1){
	                    	if (visualColIndex !=2 && visualColIndex !=5) {
								cellProperties.editor = false;
								cellProperties.renderer = productionHandsontableHelper.addCellStyle;
			                }else if (visualColIndex ==5) {
								cellProperties.editor = false;
								cellProperties.renderer = productionHandsontableHelper.addUplinkStatusCellStyle;
			                }
		                    
		                    if (visualColIndex === 2 && visualRowIndex===13 && deviceCalculateDataType==1) {
		                    	this.type = 'dropdown';
		                    	this.source = ['',loginUserLanguageResource.barrelType_H,loginUserLanguageResource.barrelType_L];
		                    	this.strict = true;
		                    	this.allowInvalid = false;
		                    }
		                    
		                    if (visualColIndex === 2 && visualRowIndex===14 && deviceCalculateDataType==1) {
		                    	var barrelType='';
		                    	if(isNotVal(productionHandsontableHelper.hot)){
		                    		barrelType=productionHandsontableHelper.hot.getDataAtCell(13,2);
		                    	}else{
		                    		barrelType=productionHandsontableHelper.pumpGrade;
		                    	}
		                    	var pumpGradeList=['','1','2','3','4','5'];
		                    	if(barrelType===loginUserLanguageResource.barrelType_L){
		                    		pumpGradeList=['','1','2','3'];
		                    	}
		                    	this.type = 'dropdown';
		                    	this.source = pumpGradeList;
		                    	this.strict = true;
		                    	this.allowInvalid = false;
		                    }
		                    
		                    if(deviceCalculateDataType==1){
		                    	if (visualColIndex === 2 && (visualRowIndex===20 || visualRowIndex===25||visualRowIndex===30||visualRowIndex===35)) {
			                    	this.type = 'dropdown';
			                    	this.source = ['',loginUserLanguageResource.rodStringTypeValue1,loginUserLanguageResource.rodStringTypeValue2,loginUserLanguageResource.rodStringTypeValue3];
			                    	this.strict = true;
			                    	this.allowInvalid = false;
			                    }
			                    
			                    if (visualColIndex === 2 && (visualRowIndex===21 || visualRowIndex===26||visualRowIndex===31||visualRowIndex===36)) {
			                    	this.type = 'dropdown';
			                    	this.source = ['','A','B','C','K','D','KD','HL','HY'];
			                    	this.strict = true;
			                    	this.allowInvalid = false;
			                    }
		                    }else{
		                    	if (visualColIndex === 2 && (visualRowIndex===19 || visualRowIndex===24||visualRowIndex===29||visualRowIndex===34)) {
			                    	this.type = 'dropdown';
			                    	this.source = ['',loginUserLanguageResource.rodStringTypeValue1,loginUserLanguageResource.rodStringTypeValue2,loginUserLanguageResource.rodStringTypeValue3];
			                    	this.strict = true;
			                    	this.allowInvalid = false;
			                    }
			                    
			                    if (visualColIndex === 2 && (visualRowIndex===20 || visualRowIndex===25||visualRowIndex===30||visualRowIndex===35)) {
			                    	this.type = 'dropdown';
			                    	this.source = ['','A','B','C','K','D','KD','HL','HY'];
			                    	this.strict = true;
			                    	this.allowInvalid = false;
			                    }
		                    }
		                    
		                    
		                    if (visualColIndex === 2 && visualRowIndex===40 && deviceCalculateDataType==1) {
		                    	this.type = 'dropdown';
		                    	this.source = productionHandsontableHelper.resultList;
		                    	this.strict = true;
		                    	this.allowInvalid = false;
		                    }
		                    
		                    if (visualColIndex === 2 && visualRowIndex===44 && deviceCalculateDataType==1) {
		                    	this.type = 'dropdown';
		                    	this.source = productionHandsontableHelper.FESdiagramSrcList;
		                    	this.strict = true;
		                    	this.allowInvalid = false;
		                    }
	                    }else{
	                    	cellProperties.editor = false;
	                    	if (visualColIndex !=2) {
	                    		cellProperties.renderer = productionHandsontableHelper.addCellStyle;
	                    	}
	                    }
	                    return cellProperties;
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && productionHandsontableHelper!=null&&productionHandsontableHelper.hot!=''&&productionHandsontableHelper.hot!=undefined && productionHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=productionHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
	                		if(isNotVal(rawValue)){
                				var showValue=rawValue;
            					var rowChar=90;
            					var maxWidth=rowChar*10;
            					if(rawValue.length>rowChar){
            						showValue='';
            						let arr = [];
            						let index = 0;
            						while(index<rawValue.length){
            							arr.push(rawValue.slice(index,index +=rowChar));
            						}
            						for(var i=0;i<arr.length;i++){
            							showValue+=arr[i];
            							if(i<arr.length-1){
            								showValue+='<br>';
            							}
            						}
            					}
                				if(!isNotVal(TD.tip)){
                					var height=28;
                					TD.tip = Ext.create('Ext.tip.ToolTip', {
		                			    target: event.target,
		                			    maxWidth:maxWidth,
		                			    html: showValue,
		                			    listeners: {
		                			    	hide: function (thisTip, eOpts) {
		                                	},
		                                	close: function (thisTip, eOpts) {
		                                	}
		                                }
		                			});
                				}else{
                					TD.tip.setHtml(showValue);
                				}
                			}
	                	}
	                }
	            });
	        }
	        return productionHandsontableHelper;
	    }
	};

function CreateAndLoadPumpingInfoTable(deviceId,deviceName,applicationScenarios,isNew){
	// 抽油机信息表：Handsontable -> Jspreadsheet CE v5
	if(pumpingInfoJspreadsheetHelper!=null){
		pumpingInfoJspreadsheetHelper.destroy();
		pumpingInfoJspreadsheetHelper=null;
	}
	if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
		Ext.getCmp("PumpingInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		async :  false,
		url:context + '/wellInformationManagerController/getDevicePumpingInfo',
		success:function(response) {
			if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
				Ext.getCmp("PumpingInfoPanel_Id").getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);

			pumpingInfoJspreadsheetHelper = PumpingInfoJspreadsheetHelper.createNew("PumpingInfoTableDiv_id");
			// 级联数据源：冲程全集、平衡块全集、厂家/型号树
			pumpingInfoJspreadsheetHelper.strokeList = result.strokeArrStr || [];
			pumpingInfoJspreadsheetHelper.balanceWeightList = result.balanceInfoArrStr || [];
			pumpingInfoJspreadsheetHelper.pumpingUnitList = result.pumpingUnitList || [];

			// 表格固定 14 行，与 itemCode(positionAndWeight1~8) 及下行状态比对行保持一致
			var data = result.totalRoot;
			if(!data || data.length==0){
				data = [];
				for(var i=0;i<14;i++){ data.push({}); }
			}
			pumpingInfoJspreadsheetHelper.createTable(data);
		},
		failure:function(){
			if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
				Ext.getCmp("PumpingInfoPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			deviceId:deviceId,
			deviceType: getDeviceTypeFromTabId("DeviceManagerTabPanel"),
			auxiliaryDeviceType: getDeviceTypeFromTabId_first("DeviceManagerTabPanel")
        }
	});
};

/**
 * 抽油机信息表 Jspreadsheet CE v5 Helper
 * ---------------------------------------------------------------------------
 * 数据契约（totalRoot，14 行，行号 y 从 0 开始）：
 *   y=0  名称(deviceName)       —— 隐藏行
 *   y=1  厂家(manufacturer)     —— col2 下拉：厂家列表
 *   y=2  规格型号(model)        —— col2 下拉：当前厂家下的型号
 *   y=3  冲程(stroke)           —— col2 下拉：当前型号下的冲程
 *   y=4  平衡块信息(balanceInfo) —— col1+col2 合并单元格
 *   y=5  位置/重量表头(positionAndWeight)
 *   y=6~13 位置/重量数据        —— col1 文本可编辑（位置）、col2 下拉（重量）
 *
 * 二维数组列布局，保证存盘取值零改动：
 *   col0=id(hidden), col1=itemValue1, col2=itemValue2(下拉/值),
 *   col3=itemCode(hidden), col4=downlinkStatus(hidden), col5=uplinkStatus
 *   => 存盘代码 data[i][1]=itemValue1(位置)、data[i][2]=itemValue2(重量/值) 语义不变
 */
var PumpingInfoJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.columnsConfig = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;
        helper._cascading = false;
        // 级联数据源
        helper.strokeList = [];
        helper.balanceWeightList = [];
        helper.pumpingUnitList = [];

        // ---------- 数据转换：对象 -> 二维数组 ----------
        helper.to2DArray = function (data) {
            return (data || []).map(function (row) {
                return [
                    row.id !== undefined && row.id !== null ? row.id : '',   // 0 id
                    row.itemValue1 !== undefined && row.itemValue1 !== null ? row.itemValue1 : '', // 1 itemValue1（位置）
                    row.itemValue2 !== undefined && row.itemValue2 !== null ? row.itemValue2 : '', // 2 itemValue2（值）
                    row.itemCode || '',                                       // 3 itemCode
                    row.downlinkStatus || '',                                 // 4 downlinkStatus
                    row.uplinkStatus || ''                                    // 5 uplinkStatus
                ];
            });
        };

        // getData 存盘/状态回写直接调用
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData();
        };

        // 按 itemCode(col3) 定位行，返回其值列 col2（供存盘/联动按编码取值）
        helper.getValueByCode = function (code) {
            if (!helper.sheet) return '';
            var d = helper.sheet.getData();
            var target = String(code).toUpperCase();
            for (var r = 0; r < d.length; r++) {
                if (String(d[r][3]).toUpperCase() === target) {
                    return d[r][2] === undefined || d[r][2] === null ? '' : d[r][2];
                }
            }
            return '';
        };


        // 下拉显示用的"全集"：jspreadsheet CE v5 的 getDropDownValue 只显示存在于
        // columns[x].source 中的值。值列 col2 混合了厂家/型号/冲程/重量四类值，
        // 因此 source 必须取全部可能值，才能让后端已有值正常显示；编辑时用 filter 按行收窄。
        helper.getAllOptions = function () {
            var set = {};
            var push = function (v) {
                if (v !== null && v !== undefined && String(v) !== '') set[String(v)] = true;
            };
            var i, j, k, pu, m;
            for (i = 0; i < helper.pumpingUnitList.length; i++) {
                pu = helper.pumpingUnitList[i];
                push(pu.manufacturer);
                if (pu.modelList) {
                    for (j = 0; j < pu.modelList.length; j++) {
                        m = pu.modelList[j];
                        push(m.model);
                        if (m.stroke) for (k = 0; k < m.stroke.length; k++) push(m.stroke[k]);
                        if (m.balanceWeight) for (k = 0; k < m.balanceWeight.length; k++) push(m.balanceWeight[k]);
                    }
                }
            }
            if (helper.strokeList) for (i = 0; i < helper.strokeList.length; i++) push(helper.strokeList[i]);
            if (helper.balanceWeightList) for (i = 0; i < helper.balanceWeightList.length; i++) push(helper.balanceWeightList[i]);
            var arr = [];
            for (var key in set) { if (set.hasOwnProperty(key)) arr.push(key); }
            return arr.length ? arr : ['\u00A0'];
        };

        // ---------- 级联数据源解析 ----------
        helper.findManufacturer = function (name) {
            for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                if (helper.pumpingUnitList[i].manufacturer === name) return helper.pumpingUnitList[i];
            }
            return null;
        };
        helper.findModel = function (manufacturerName, modelName) {
            var m = helper.findManufacturer(manufacturerName);
            if (!m) return null;
            for (var i = 0; i < m.modelList.length; i++) {
                if (m.modelList[i].model === modelName) return m.modelList[i];
            }
            return null;
        };

        // 厂家/型号/冲程在值列 col2，行 1/2/3（与联动表读取坐标保持一致）
        helper.currentManufacturer = function () {
            if (!helper.sheet) return '';
            return helper.sheet.getValueFromCoords(2, 1) || '';
        };
        helper.currentModel = function () {
            if (!helper.sheet) return '';
            return helper.sheet.getValueFromCoords(2, 2) || '';
        };

        helper.getManufacturerOptions = function () {
            var list = [];
            for (var i = 0; i < helper.pumpingUnitList.length; i++) {
                list.push(helper.pumpingUnitList[i].manufacturer);
            }
            return list.length ? list : [''];
        };
        helper.getModelOptions = function () {
            var list = [];
            var m = helper.findManufacturer(helper.currentManufacturer());
            if (m) {
                for (var i = 0; i < m.modelList.length; i++) list.push(m.modelList[i].model);
            }
            return list.length ? list : [''];
        };
        helper.getStrokeOptions = function () {
            var list = [];
            var model = helper.findModel(helper.currentManufacturer(), helper.currentModel());
            if (model && model.stroke) {
                for (var i = 0; i < model.stroke.length; i++) list.push(String(model.stroke[i]));
            }
            return list.length ? list : [''];
        };
        helper.getBalanceWeightOptions = function () {
            var list = [];
            var model = helper.findModel(helper.currentManufacturer(), helper.currentModel());
            if (model && model.balanceWeight) {
                for (var i = 0; i < model.balanceWeight.length; i++) list.push(String(model.balanceWeight[i]));
            }
            return list.length ? list : [''];
        };

        // 按行号返回下拉选项（列级 filter 回调调用）
        helper.getOptionsForRow = function (y) {
            y = parseInt(y, 10);
            if (y === 1) return helper.getManufacturerOptions();
            if (y === 2) return helper.getModelOptions();
            if (y === 3) return helper.getStrokeOptions();
            if (y >= 6 && y <= 13) return helper.getBalanceWeightOptions();
            return [''];
        };

        // ---------- 比例铺满 ----------
        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance) return;
            if (!containerWidth) {
                var container = document.getElementById(helper.divid);
                if (container && container.parentNode) containerWidth = container.parentNode.clientWidth;
                else if (container) containerWidth = container.clientWidth;
            }
            if (!containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                var cols = instance.options.columns;
                var visibleCols = [], totalBaseWidth = 0;
                for (var i = 0; i < cols.length; i++) {
                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
                    var baseW = cols[i].width || 100;
                    visibleCols.push({ index: i, baseWidth: baseW });
                    totalBaseWidth += baseW;
                }
                var availableWidth = containerWidth - 5;
                if (availableWidth <= 0 || totalBaseWidth <= 0 || visibleCols.length === 0) return;
                var allocatedWidth = 0;
                for (var j = 0; j < visibleCols.length; j++) {
                    var item = visibleCols[j];
                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
                    if (j === visibleCols.length - 1) newWidth = availableWidth - allocatedWidth;
                    else allocatedWidth += newWidth;
                    try { instance.setWidth(item.index, newWidth); } catch (e) {}
                }
            }, 50);
        };

        // ---------- 只读灰底 + 上行状态比对着色 ----------
        helper.applyReadOnlyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
                for (var r = 0; r < d.length; r++) {
                    var itemValue1 = d[r][1]; // 位置
                    var itemValue2 = d[r][2]; // 重量/值
                    for (var c = 0; c < 6; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        // 只读单元格字体保持黑色（CSS .readonly 会把字色设为 rgba(0,0,0,.3)）
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var childEls = el.getElementsByTagName('*');
                        for (var i = 0; i < childEls.length; i++) {
                            childEls[i].style.setProperty('color', '#000000', 'important');
                        }

                        // 位置列 col1：编辑态下仅 y=6~13 可编辑，其余位置单元格锁定
                        var isEditablePositionCell = (editFlag === 1 && c === 1 && r >= 6 && r <= 13);
                        if (c === 1) {
                            helper.sheet.setReadOnly(el, !isEditablePositionCell);
                        }

                        // 值列 col2：编辑态下 y=1/2/3/6~13 为可编辑下拉，其余灰底
                        var isEditableValueCell = (editFlag === 1 && c === 2 &&
                            (r === 1 || r === 2 || r === 3 || (r >= 6 && r <= 13)));
                        var isEditableCell = isEditablePositionCell || isEditableValueCell;
                        var bg = isEditableCell ? '' : 'rgb(245, 245, 245)';

                        // 位置/冲程/重量允许输入但非法数值高亮，等价旧 validator(allowInvalid)
                        if (editFlag === 1 && (
                                (c === 1 && r >= 6 && r <= 13) ||
                                (c === 2 && (r === 3 || (r >= 6 && r <= 13))))) {
                            var rawValue = (c === 1) ? itemValue1 : itemValue2;
                            var normalizedValue = (rawValue === null || rawValue === undefined) ? '' : String(rawValue).replace(/^\s+|\s+$/g, '');
                            if (normalizedValue !== '' && !isNumber(normalizedValue)) {
                                bg = '#f09614';
                            }
                        }

                        // 只读值单元格（如 y=5 位置/重量表头行）：恢复原始值显示 + 去下拉三角 + 阻止双击展开
                        // 根因：col2 整列 type:'dropdown'，CE v5 的 getDropDownValue 只显示存在于 source 中的值，
                        //       导致"重量(kN)"这类非下拉表头值空白；下拉列单元格会被加 jss_dropdown class 显示三角。
                        if (c === 2 && !isEditableCell) {
                            el.classList.remove('jss_dropdown'); // 去掉下拉小三角
                            el.classList.add('readonly');        // 阻止双击展开下拉编辑器
                            // 合并单元格（如 y=4 平衡块信息）：合并后 getCell(2,y) 指向的是主单元格
                            // （col1），真实值在 d[y][1]，用 col2 的空值覆盖会清空"平衡块信息"文字。
                            if (el.getAttribute('data-merged') !== 'true') {
                                var rawValue = d[r][2];
                                var showValue = (rawValue === null || rawValue === undefined) ? '' : String(rawValue);
                                if (el.textContent !== showValue) el.textContent = showValue; // 恢复原始显示值
                            }
                        }

                        // 上行状态列 col5 比对着色
                        if (c === 5) {
                            var status = d[r][5];
                            if (isNotVal(status)) {
                                var noCompare = (status === loginUserLanguageResource.uplinkFailed ||
                                    status === loginUserLanguageResource.noUplink) ||
                                    (r >= 6 && r <= 13 && (
                                        status === loginUserLanguageResource.uplinkFailed + '/' + loginUserLanguageResource.uplinkFailed ||
                                        status === loginUserLanguageResource.noUplink + '/' + loginUserLanguageResource.noUplink));
                                if (!noCompare) {
                                    var isMatch = false;
                                    if (r === 3) {
                                        if (isNumber(itemValue2) && isNumber(status)) {
                                            isMatch = (parseFloat(itemValue2) == parseFloat(status));
                                        } else {
                                            isMatch = (itemValue2 == status);
                                        }
                                    } else if (r >= 6 && r <= 13) {
                                        var arr = String(status).split('/');
                                        if (arr.length === 2 && isNumber(itemValue1) && isNumber(itemValue2)) {
                                            isMatch = (parseFloat(itemValue1) == parseFloat(arr[0]) &&
                                                       parseFloat(itemValue2) == parseFloat(arr[1]));
                                        }
                                    }
                                    bg = isMatch ? 'rgb(245, 245, 245)' : '#f09614';
                                }
                            }
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 100);
        };

        // ---------- 级联清空（值列 col2） ----------
        helper.clearValues = function (rows) {
            if (!helper.sheet) return;
            for (var i = 0; i < rows.length; i++) {
                helper.sheet.setValueFromCoords(2, rows[i], '', true);
            }
        };

        // ---------- 建表 ----------
        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;

            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
            var isEdit = (editFlag === 1);
            var sheetData = helper.to2DArray(data);

            // 6 列：0 id(hidden) / 1 变量 / 2 值(dropdown) / 3 itemCode(hidden) / 4 下行状态(hidden) / 5 上行状态(hidden)
            // 关键：col2 的 source 用"全集"，因为 CE v5 的 getDropDownValue 只显示存在于 source 中的值；
            //      再用原生 filter 在打开下拉时按行收窄为 厂家/型号/冲程/重量，实现级联。
            var columns = [
                { type: 'hidden', title: loginUserLanguageResource.idx, width: 50, readOnly: true },                 // 0 id
                // 位置列：编辑态下仅 y=6~13 由 applyReadOnlyStyles 单独解除只读
                { type: 'text', title: loginUserLanguageResource.variable, width: 120, readOnly: !isEdit },      // 1 itemValue1（位置）
                {
                    type: 'dropdown', title: loginUserLanguageResource.value, width: 120, readOnly: !isEdit,        // 2 itemValue2
                    source: helper.getAllOptions(),
                    filter: function (element, cell, x, y, source) {
                        return helper.getOptionsForRow(y);
                    },
                    // 按单元格渲染（CE v5 原生 render 回调）：
                    // 只有 y=1/2/3/6~13 且编辑态才是真下拉；其余行（如 y=5 位置/重量表头）
                    // 直接显示原始值、去掉下拉三角、标记为 readonly（阻止双击展开）。
                    render: function (td, value, x, y, instance) {
                        var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
                        var isDropdownRow = (y === 1 || y === 2 || y === 3 || (y >= 6 && y <= 13));
                        var canEdit = (editFlag === 1 && isDropdownRow);
                        if (!td) return;
                        // 合并单元格的主单元格（如 y=4 平衡块信息，data-merged=true）：
                        // 这里的 value 是 col2 的空值，覆盖会清空主单元格文字，直接跳过。
                        if (td.getAttribute && td.getAttribute('data-merged') === 'true') return;
                        if (canEdit) {
                            td.classList.remove('readonly');
                            return; // 保持原生下拉渲染
                        }
                        td.classList.remove('jss_dropdown'); // 去掉下拉小三角
                        td.classList.add('readonly');        // 阻止双击展开下拉编辑器
                        var showValue = (value === null || value === undefined) ? '' : String(value);
                        if (td.textContent !== showValue) td.textContent = showValue; // 恢复原始显示值
                    }
                },
                { type: 'hidden', title: 'Code', width: 0, readOnly: true },                                        // 3 itemCode
                { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },    // 4 downlinkStatus（默认隐藏）
                { type: 'hidden', title: loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true }       // 5 uplinkStatus（默认隐藏）
            ];
            helper.columnsConfig = columns;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: false,
                columnHeaderHeight: [30],
                onload: function () {
                    var worksheet = worksheets[0];
                    helper.sheet = worksheet;

                    // 1) 单元格合并：B5 起始横向合并 2 列（col1+col2，对应 y=4 平衡块信息）
                    //    A1 坐标：A=col0/B=col1/C=col2，行号从 1 起 => y=4 即第 5 行 => B5
                    try { worksheet.setMerge('B5', 2, 1); } catch (e) {}

                    // 2) 隐藏 y=0 名称行：CE v5 原生 hideRow
                    try { worksheet.hideRow(0); } catch (e) {}

                    // 3) 计算铺满 + 只读着色
                    try { worksheet.updateSelectionFromCoords(0, 0, 0, 0); } catch (e) {}
                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
                    helper.applyReadOnlyStyles();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    // 只读控制：位置列仅 y=6~13 可改；值列仅 y=1/2/3/6~13 可改
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (!isEdit) return instance.getValueFromCoords(colIdx, rowIdx);
                    var editable = false;
                    if (colIdx === 1) {
                        editable = (rowIdx >= 6 && rowIdx <= 13);
                    } else if (colIdx === 2) {
                        editable = (rowIdx === 1 || rowIdx === 2 || rowIdx === 3 || (rowIdx >= 6 && rowIdx <= 13));
                    } else {
                        return instance.getValueFromCoords(colIdx, rowIdx);
                    }
                    if (!editable) return instance.getValueFromCoords(colIdx, rowIdx);
                    return value;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (value === oldValue) return;
                    var isPositionChange = (colIdx === 1 && rowIdx >= 6 && rowIdx <= 13);
                    var isValueChange = (colIdx === 2 &&
                        (rowIdx === 1 || rowIdx === 2 || rowIdx === 3 || (rowIdx >= 6 && rowIdx <= 13)));
                    if (!isPositionChange && !isValueChange) return;

                    // 非法数值标色；恢复合法数字/清空时立即去掉橙色，避免延迟重绘导致高亮残留
                    var normalizedValue = (value === null || value === undefined) ? '' : String(value).replace(/^\s+|\s+$/g, '');
                    var invalidNumber = normalizedValue !== '' && !isNumber(normalizedValue);
                    var cellEl = instance.getCell(colIdx, rowIdx);
                    if (cellEl) cellEl.style.backgroundColor = invalidNumber ? '#f09614' : '';

                    // 位置变更后刷新上行状态比对色；值列级联逻辑仍按原样处理
                    if (isPositionChange) {
                        helper.applyReadOnlyStyles();
                        return;
                    }

                    if (helper._cascading) return;
                    if (rowIdx === 1) {            // 厂家改变：清空型号/冲程/所有重量 + 刷新两表
                        helper._cascading = true;
                        helper.clearValues([2, 3, 6, 7, 8, 9, 10, 11, 12, 13]);
                        helper._cascading = false;
                        CreatePumpingUnitDetailedInformationTable();
                        CreateAndLoadDevicePumpingUnitPTFTable();
                    } else if (rowIdx === 2) {     // 型号改变：清空冲程/所有重量 + 刷新两表
                        helper._cascading = true;
                        helper.clearValues([3, 6, 7, 8, 9, 10, 11, 12, 13]);
                        helper._cascading = false;
                        CreatePumpingUnitDetailedInformationTable();
                        CreateAndLoadDevicePumpingUnitPTFTable();
                    } else if (rowIdx === 3) {     // 冲程改变：刷新位置扭矩因数表
                        CreateAndLoadDevicePumpingUnitPTFTable();
                    }
                },
                worksheets: [{
                    data: sheetData,
                    columns: columns,
                    defaultRowHeight: 23,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: false, columnResize: true, rowResize: true
                }]
            });

            helper.sheet = worksheets[0];
            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

            // Tooltip：长文本悬浮提示
            $(element).off('mouseover.jspPumpingInfo').on('mouseover.jspPumpingInfo', 'td', function (e) {
                var y = parseInt($(this).attr('data-y'));
                var x = parseInt($(this).attr('data-x'));
                if (isNaN(x) || isNaN(y)) return;
                var row = helper.sheet.getData()[y];
                if (!row) return;
                var rawValue = row[x];
                if (isNotVal(rawValue) && String(rawValue).length > 90) {
                    var showValue = String(rawValue), arr = [], idx = 0;
                    while (idx < showValue.length) arr.push(showValue.slice(idx, idx += 90));
                    var td = this;
                    if (!isNotVal(td.tip)) {
                        td.tip = Ext.create('Ext.tip.ToolTip', { target: e.target, maxWidth: 900, html: arr.join('<br>') });
                    } else {
                        td.tip.setHtml(arr.join('<br>'));
                    }
                }
            });
        };
        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
        return helper;
    }
};
function CreateAndLoadVideoInfoTable(deviceId, deviceName, isNew) {
    if (videoInfoJspreadsheetHelper != null) {
        videoInfoJspreadsheetHelper.destroy();
        videoInfoJspreadsheetHelper = null;
    }
    
    if (Ext.getCmp("DeviceVideoInfoPanel_Id") != undefined) {
        Ext.getCmp("DeviceVideoInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
    }
    
    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getDeviceVideoInfo',
        success: function (response) {
            if (Ext.getCmp("DeviceVideoInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceVideoInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            videoInfoJspreadsheetHelper = VideoInfoJspreadsheetHelper.createNew("VideoInfoTableDiv_id");
            
            // 动态构建列配置
            var cols = [];
            for (var i = 0; i < result.columns.length; i++) {
                var col = result.columns[i];
                var c = {
                    title: col.header,
                    width: col.flex || 100,
                    data: col.dataIndex
                };
                
                //名称列 (itemName) 强制只读
                if (col.dataIndex === 'itemName') {
                    c.readOnly = true;
                }
                
                //处理下拉框列，使用 \u00A0 作为空占位符，并过滤历史脏数据
                if (col.dataIndex.toUpperCase() === "videoKey".toUpperCase()) {
                    c.type = 'dropdown';
                    var cleanSource = ['\u00A0']; // 使用不间断空格占位
                    var rawList = result.videoKeyList || [];
                    for (var j = 0; j < rawList.length; j++) {
                        var str = String(rawList[j]).replace(/&nbsp;/ig, '').trim();
                        if (str !== '' && cleanSource.indexOf(str) === -1) {
                            cleanSource.push(str);
                        }
                    }
                    c.source = cleanSource;
                } else {
                    c.type = 'text';
                }
                
                // 隐藏 ID 列
                if (col.dataIndex === 'id') {
                    c.type = 'hidden';
                }
                
                cols.push(c);
            }
            
            videoInfoJspreadsheetHelper.columnsConfig = cols;
            
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [{}, {}, {}, {}];
            }
            
            videoInfoJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("DeviceVideoInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceVideoInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId,
            deviceType: getDeviceTypeFromTabId("DeviceManagerTabPanel"),
            orgId: leftOrg_Id
        }
    });
}

var VideoInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.columnsConfig = [];
	        helper._resizeTimer = null;

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            // 获取数据时，将 \u00A0 转换为真正的空字符串
	            var data = helper.sheet.getData();
	            return data.map(function(row) {
	                return row.map(function(cell) {
	                    return (cell === '\u00A0') ? '' : cell;
	                });
	            });
	        };

	        // 比例铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < helper.columnsConfig.length; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 只有监控路径(col 2)和视频密钥(col 3)在编辑模式下才白底
	                        var isEditable = (editFlag === 1 && (c === 2 || c === 3));
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            // 数据预处理：深拷贝数据，并将空的 videoKey 替换为 \u00A0
	            var mappedData = data.map(function(row) {
	                var newRow = Ext.apply({}, row);
	                if (newRow.videoKey === null || newRow.videoKey === undefined || newRow.videoKey === '') {
	                    newRow.videoKey = '\u00A0';
	                }
	                return newRow;
	            });

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onchange: function(instance, cell, x, y, value, oldValue) {
	                    // 选中空白项后转为真正的空字符串
	                    var colIdx = parseInt(x, 10);
	                    var rowIdx = parseInt(y, 10);
	                    
	                    // 查找 videoKey 的列索引
	                    var videoKeyIndex = -1;
	                    for (var i = 0; i < helper.columnsConfig.length; i++) {
	                        if (helper.columnsConfig[i].data === 'videoKey') {
	                            videoKeyIndex = i;
	                            break;
	                        }
	                    }
	                    
	                    if (colIdx === videoKeyIndex && value === '\u00A0') {
	                        instance.setValueFromCoords(colIdx, rowIdx, '', true);
	                    }
	                },
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: mappedData, 
	                    columns: helper.columnsConfig,
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    // 双重拦截：只有第2、3列可编辑
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col === 2 || col === 3) return {};
	                        return { readOnly: true };
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspVideo').on('mouseover.jspVideo', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};


function CreateAndLoadDeviceAdditionalInfoTable(deviceId,deviceName,isNew){
	if(deviceAdditionalInfoJspreadsheetHelper!=null){
		deviceAdditionalInfoJspreadsheetHelper.destroy();
		deviceAdditionalInfoJspreadsheetHelper=null;
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/wellInformationManagerController/getDeviceAdditionalInfo',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			if(!isNotVal(deviceName)){
				deviceName='';
			}
			
            deviceAdditionalInfoJspreadsheetHelper = DeviceAdditionalInfoJspreadsheetHelper.createNew("DeviceAdditionalInfoTableDiv_id");
            deviceAdditionalInfoJspreadsheetHelper.createTable(result.totalRoot);
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			deviceId:deviceId,
			deviceType: getDeviceTypeFromTabId("DeviceManagerTabPanel")
        }
	});
};

var DeviceAdditionalInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._baseWidths = null;
	        helper._resizeTimer = null;

	        // 数据转换
	        helper.to2DArray = function(data) {
	            var sheetData = (data || []).map(function (row) {
	                return [
	                    row.id || '',
	                    row.itemName || '',
	                    row.itemValue || '',
	                    row.itemUnit || '',
	                    row.overview ? 1 : 0,
	                    row.overviewSort || ''
	                ];
	            });
	            // 当没有数据时，默认补 10 行空行
	            if (sheetData.length === 0) {
	                for (var i = 0; i < 10; i++) {
	                    sheetData.push(['', '', '', '', 0, '']);
	                }
	            }
	            return sheetData;
	        };

	        helper.getData = function() {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        //右键菜单处理
	        helper.contextMenuHandler = function (worksheet, x, y, e, items, section) {
	            if (section !== 'cell') {
	                return items;
	            }
	            var customItems = [];
	            for (var i = 0; i < items.length; i++) {
	                var item = items[i];
	                if (item.title === 'Insert a new row before' || item.title === 'Insert row before') {
	                    item.title = loginUserLanguageResource.contextMenu_insertRowAbove;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Insert a new row after' || item.title === 'Insert row after') {
	                    item.title = loginUserLanguageResource.contextMenu_insertRowBelow;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Delete selected rows' || item.title === 'Remove row') {
	                    item.title = loginUserLanguageResource.contextMenu_removeRow;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Copy...') {
	                    item.title = loginUserLanguageResource.contextMenu_copy;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Cut...') {
	                    item.title = loginUserLanguageResource.contextMenu_cut;
	                    customItems.push(item);
	                } 
	                else if (item.title === 'Paste...') {
	                    item.title = loginUserLanguageResource.contextMenu_paste;
	                    customItems.push(item);
	                }
	            }
	            return customItems;
	        };

	        //按比例铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var currentWidths = instance.getWidth();
	                if (!helper._baseWidths) {
	                    helper._baseWidths = currentWidths.slice();
	                }
	                var baseWidths = helper._baseWidths;
	                var baseTotalWidth = baseWidths.reduce(function(a, b) { return a + b; }, 0);
	                var availableWidth = containerWidth - 50 - 5; // 预留滚动条余量
	                
	                // 只调整可见列的宽度
	                var visibleCols = [];
	                var visibleBaseTotal = 0;
	                for (var i = 0; i < baseWidths.length; i++) {
	                    // 0(id), 4(overview), 5(overviewSort) 是隐藏列，不参与拉伸
	                    if (i !== 0 && i !== 4 && i !== 5) {
	                        visibleCols.push(i);
	                        visibleBaseTotal += baseWidths[i];
	                    }
	                }

	                if (availableWidth > visibleBaseTotal) {
	                    var ratio = availableWidth / visibleBaseTotal;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        var idx = visibleCols[j];
	                        instance.setWidth(idx, Math.floor(baseWidths[idx] * ratio));
	                    }
	                } else {
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        var idx = visibleCols[j];
	                        instance.setWidth(idx, baseWidths[idx]);
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            helper._baseWidths = null;

	            var isEdit = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue()) === 1;

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                contextMenu: helper.contextMenuHandler,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    // 渲染后置灰只读
	                    helper.applyReadOnlyStyles(worksheets[0]);
	                },
	                worksheets: [{
	                    data: helper.to2DArray(data),
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50 }, // 0
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200 }, // 1
	                        { type: 'text', title: loginUserLanguageResource.value, width: 200 }, // 2
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 100 }, // 3
	                        { type: 'checkbox', title: loginUserLanguageResource.deviceOverview, width: 80 }, // 4
	                        { type: 'text', title: loginUserLanguageResource.columnSort, width: 80 } // 5
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: isEdit,
	                    allowInsertColumn: false,
	                    allowDeleteRow: isEdit,
	                    allowDeleteColumn: false,
	                    columnSort: true,
	                    columnResize: true,
	                    rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            
	            // 隐藏 0(id), 4(overview), 5(overviewSort) 三列
	            try {
	                helper.sheet.hideColumn(0);
	                helper.sheet.hideColumn(4);
	                helper.sheet.hideColumn(5);
	            } catch (e) {
	                console.warn("隐藏列失败", e);
	            }
	        };

	        helper.applyReadOnlyStyles = function(instance) {
	            setTimeout(function() {
	                if (!instance) return;
	                var d = instance.getData();
	                var isEdit = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue()) === 1;
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 6; c++) {
	                        var el = instance.getCell(c, r);
	                        if (!el) continue;
	                        // 强制黑色
	                        el.style.setProperty('color', '#000000', 'important');
	                        
	                        if (!isEdit) {
	                            el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) {
	                jspreadsheet.destroy(helper.sheet);
	                helper.sheet = null;
	            }
	        };

	        return helper;
	    }
	};

function CreateAndLoadDeviceAuxiliaryDeviceInfoTable(deviceId, deviceName, calculateType, isNew) {
    if (deviceAuxiliaryDeviceInfoJspreadsheetHelper != null) {
        deviceAuxiliaryDeviceInfoJspreadsheetHelper.destroy();
        deviceAuxiliaryDeviceInfoJspreadsheetHelper = null;
    }
    
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getAuxiliaryDevice',
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            
            if (deviceAuxiliaryDeviceInfoJspreadsheetHelper == null) {
                deviceAuxiliaryDeviceInfoJspreadsheetHelper = DeviceAuxiliaryDeviceInfoJspreadsheetHelper.createNew("DeviceAuxiliaryDeviceTableDiv_id");
            }
            
            // 直接传递后端返回的对象数组
            deviceAuxiliaryDeviceInfoJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId,
            deviceType: getDeviceTypeFromTabId_first("DeviceManagerTabPanel"),
            calculateType: calculateType
        }
    });
}

var DeviceAuxiliaryDeviceInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 将对象数据转为二维数组，保证底层行号和保存逻辑完美兼容
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, // 0: checkbox
	                    row.id || '',        // 1: 序号
	                    row.name || '',      // 2: 名称
	                    row.manufacturer || '', // 3: 厂商
	                    row.model || '',     // 4: 型号
	                    row.specificTypeName || '', // 5: 类型名称
	                    row.specificType || '', // 6: 隐藏类型标识
	                    row.realId || ''     // 7: 隐藏真实ID
	                ];
	            });
	        };

	        // 提供给外部保存逻辑调用
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 【优化】第一列和第二列宽度固定，只分配后几列
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                
	                // 需要固定的列索引（0: checkbox, 1: 序号）
	                var fixedColIndexes = [0, 1]; 
	                var visibleColsToScale = [];
	                var totalScaleBaseWidth = 0;
	                var fixedWidthsTotal = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    // 跳过隐藏列
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    
	                    var baseW = cols[i].width || 100;
	                    
	                    if (fixedColIndexes.indexOf(i) > -1) {
	                        // 固定列累加固定宽度
	                        fixedWidthsTotal += baseW;
	                        instance.setWidth(i, baseW); // 强制恢复固定宽度
	                    } else {
	                        // 参与缩放的列
	                        visibleColsToScale.push({ index: i, baseWidth: baseW });
	                        totalScaleBaseWidth += baseW;
	                    }
	                }
	                
	                // 总可用宽度 = 容器宽 - 边距 - 固定列总宽
	                var availableWidth = containerWidth - 5 - fixedWidthsTotal;
	                if (availableWidth <= 0 || totalScaleBaseWidth <= 0) return;
	                
	                // 按配置的基准比例重新分配宽度给剩下的列
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleColsToScale.length; j++) {
	                    var item = visibleColsToScale[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalScaleBaseWidth));
	                    
	                    // 最后一列用总可用宽度减去前面已分配的，补齐像素
	                    if (j === visibleColsToScale.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底（参考附件信息表）
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 6; c++) { // 只处理可见列
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        // 强制字体黑色
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 涂灰底逻辑
	                        var isEditable = (editFlag === 1 && c === 0); // 只有第一列可点
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onchange: function(instance, cell, x, y, value) {
	                    //强制转换为 Number，防止字符串导致 === 判断失效
	                    var colIdx = parseInt(x, 10);
	                    var rowIdx = parseInt(y, 10);
	                    
	                    if (colIdx === 0 && (value == 1 || value === true || value == '1' || value === 'true')) {
	                        var currentType = instance.getValueFromCoords(6, rowIdx);
	                        
	                        // 判断是否为抽油机类型
	                        if (currentType == 1 || currentType == '1' || currentType === true) {
	                            var rowCount = instance.getData().length;
	                            for (var i = 0; i < rowCount; i++) {
	                                if (i !== rowIdx) {
	                                    var otherType = instance.getValueFromCoords(6, i);
	                                    if (otherType == 1 || otherType == '1' || otherType === true) {
	                                        var otherChecked = instance.getValueFromCoords(0, i);
	                                        if (otherChecked == 1 || otherChecked == '1' || otherChecked === true || otherChecked === 'true') {
	                                            instance.setValueFromCoords(0, i, false, true);
	                                        }
	                                    }
	                                }
	                            }
	                        }
	                    }
	                },
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    // 渲染后置灰只读
	                    helper.applyReadOnlyStyles(worksheets[0]);
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'checkbox', title: ' ', width: 40, readOnly: !isEdit },
	                        { type: 'text', title: loginUserLanguageResource.idx, width: 60, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.deviceName, width: 120, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.manufacturer, width: 100, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.model, width: 100, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.type, width: 100, readOnly: true },
	                        { type: 'hidden', title: 'typeHidden', width: 0, readOnly: true }, // 隐藏列
	                        { type: 'hidden', title: 'idHidden', width: 0, readOnly: true }    // 隐藏列
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    // 保险拦截
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col > 0) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspAuxiliary').on('mouseover.jspAuxiliary', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function deviceProductionDataDownlink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}
		
		var deviceProductionData={};
		var pumpingUnitInfo={};
		var deviceCalculateDataType=Ext.getCmp("DeviceCalculateDataType_Id").getValue().deviceCalculateDataType;
		var FESDiagramSrcName='';
		var manualInterventionResultName='';
		if(deviceCalculateDataType==1){
            manualInterventionResultName=loginUserLanguageResource.noIntervention;
            if(productionHandsontableHelper!=null && productionHandsontableHelper.hot!=undefined){
tableDatanHandsontableData=productionHandsontableHelper.hot.getData();
        		deviceProductionData.FluidPVT={};
        		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[0][2]))){
        			deviceProductionData.FluidPVT.CrudeOilDensity=parseFloat(productionHandsontableData[0][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[1][2]))){
        			deviceProductionData.FluidPVT.WaterDensity=parseFloat(productionHandsontableData[1][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[2][2]))){
        			deviceProductionData.FluidPVT.NaturalGasRelativeDensity=parseFloat(productionHandsontableData[2][2]);
        		}
        		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[3][2]))){
        			deviceProductionData.FluidPVT.SaturationPressure=parseFloat(productionHandsontableData[3][2]);
        		}
        		
        		deviceProductionData.Reservoir={};
        		if(isNumber(parseFloat(productionHandsontableData[4][2]))){
        			deviceProductionData.Reservoir.Depth=parseFloat(productionHandsontableData[4][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[5][2]))){
        			deviceProductionData.Reservoir.Temperature=parseFloat(productionHandsontableData[5][2]);
        		}
        		
        		deviceProductionData.Production={};
        		if(isNumber(parseFloat(productionHandsontableData[6][2]))){
        			deviceProductionData.Production.TubingPressure=parseFloat(productionHandsontableData[6][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[7][2]))){
        			deviceProductionData.Production.CasingPressure=parseFloat(productionHandsontableData[7][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[8][2]))){
        			deviceProductionData.Production.WellHeadTemperature=parseFloat(productionHandsontableData[8][2]);
        		}
        		
        		if(applicationScenarios==0){
        			deviceProductionData.Production.WaterCut=100;
        		}else if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[9][2]))){
        			deviceProductionData.Production.WaterCut=parseFloat(productionHandsontableData[9][2]);
        		}else if(applicationScenarios==2 && isNumber(parseFloat(productionHandsontableData[9][2]))){
        			deviceProductionData.Production.WaterCut=parseFloat(productionHandsontableData[9][2]);
        		}
        		
        		if(isNumber(parseFloat(productionHandsontableData[10][2]))){
        			deviceProductionData.Production.ProductionGasOilRatio=parseFloat(productionHandsontableData[10][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[11][2]))){
        			deviceProductionData.Production.ProducingfluidLevel=parseFloat(productionHandsontableData[11][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[12][2]))){
        			deviceProductionData.Production.PumpSettingDepth=parseFloat(productionHandsontableData[12][2]);
        		}
        		
        		deviceProductionData.Pump={};
        		deviceProductionData.Pump.PumpType='T';
        		
        		var BarrelType=productionHandsontableData[13][2];
        		if(productionHandsontableData[13][2]==loginUserLanguageResource.barrelType_L){
        			BarrelType='L';
        		}else if(productionHandsontableData[13][2]==loginUserLanguageResource.barrelType_H){
        			BarrelType='H';
        		}
        		if(isNotVal(BarrelType)){
        			deviceProductionData.Pump.BarrelType=BarrelType;
        		}
        		if(isNumber(parseInt(productionHandsontableData[14][2]))){
        			deviceProductionData.Pump.PumpGrade=parseInt(productionHandsontableData[14][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[15][2]))){
        			deviceProductionData.Pump.PumpBoreDiameter=parseFloat(productionHandsontableData[15][2])*0.001;
        		}
        		if(isNumber(parseFloat(productionHandsontableData[16][2]))){
        			deviceProductionData.Pump.PumpBoreDiameter2=parseFloat(productionHandsontableData[16][2])*0.001;
        		}
        		if(isNumber(parseFloat(productionHandsontableData[17][2]))){
        			deviceProductionData.Pump.PlungerLength=parseFloat(productionHandsontableData[17][2]);
        		}
        		
        		deviceProductionData.TubingString={};
        		deviceProductionData.TubingString.EveryTubing=[];
        		var EveryTubing={};
        		if(isNumber(parseFloat(productionHandsontableData[18][2]))){
        			EveryTubing.InsideDiameter=parseFloat(productionHandsontableData[18][2])*0.001;
        		}
        		deviceProductionData.TubingString.EveryTubing.push(EveryTubing);
        		
        		deviceProductionData.CasingString={};
        		deviceProductionData.CasingString.EveryCasing=[];
        		var EveryCasing={};
        		if(isNumber(parseFloat(productionHandsontableData[19][2]))){
        			EveryCasing.InsideDiameter=parseFloat(productionHandsontableData[19][2])*0.001;
        		}
        		deviceProductionData.CasingString.EveryCasing.push(EveryCasing);
        		
        		deviceProductionData.RodString={};
        		deviceProductionData.RodString.EveryRod=[];
        		
        		if(isNotVal(productionHandsontableData[20][2]) 
        				&& isNotVal(productionHandsontableData[21][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[22][2])) 
        				&& (productionHandsontableData[23][2]=='' || isNumber(parseFloat(productionHandsontableData[23][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[24][2]))){
        			var Rod1={};
        			if(isNotVal(productionHandsontableData[20][2])){
            			if(productionHandsontableData[20][2]==loginUserLanguageResource.rodStringTypeValue1){
            				Rod1.Type=1;
            			}else if(productionHandsontableData[20][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod1.Type=2;
            			}else if(productionHandsontableData[20][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod1.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[21][2])){
            			Rod1.Grade=productionHandsontableData[21][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[22][2]))){
            			Rod1.OutsideDiameter=parseFloat(productionHandsontableData[22][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[23][2]))){
            			Rod1.InsideDiameter=parseFloat(productionHandsontableData[23][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[24][2]))){
            			Rod1.Length=parseFloat(productionHandsontableData[24][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod1);
        		}
        		
        		if(isNotVal(productionHandsontableData[25][2]) 
        				&& isNotVal(productionHandsontableData[26][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[27][2])) 
        				&& (productionHandsontableData[28][2]=='' || isNumber(parseFloat(productionHandsontableData[28][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[29][2]))){
        			var Rod2={};
        			if(isNotVal(productionHandsontableData[25][2])){
        				if(productionHandsontableData[25][2]==loginUserLanguageResource.rodStringTypeValue1){
        					Rod2.Type=1;
            			}else if(productionHandsontableData[25][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod2.Type=2;
            			}else if(productionHandsontableData[25][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod2.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[26][2])){
            			Rod2.Grade=productionHandsontableData[26][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[27][2]))){
            			Rod2.OutsideDiameter=parseFloat(productionHandsontableData[27][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[28][2]))){
            			Rod2.InsideDiameter=parseFloat(productionHandsontableData[28][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[29][2]))){
            			Rod2.Length=parseFloat(productionHandsontableData[29][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod2);
        		}
        		
        		if(isNotVal(productionHandsontableData[30][2]) 
        				&& isNotVal(productionHandsontableData[31][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[32][2])) 
        				&& (productionHandsontableData[33][2]=='' || isNumber(parseFloat(productionHandsontableData[33][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[34][2]))){
        			var Rod3={};
            		if(isNotVal(productionHandsontableData[30][2])){
            			if(productionHandsontableData[30][2]==loginUserLanguageResource.rodStringTypeValue1){
            				Rod3.Type=1;
            			}else if(productionHandsontableData[30][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod3.Type=2;
            			}else if(productionHandsontableData[30][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod3.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[31][2])){
            			Rod3.Grade=productionHandsontableData[31][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[32][2]))){
            			Rod3.OutsideDiameter=parseFloat(productionHandsontableData[32][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[33][2]))){
            			Rod3.InsideDiameter=parseFloat(productionHandsontableData[33][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[34][2]))){
            			Rod3.Length=parseFloat(productionHandsontableData[34][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod3);
        		}
        		
        		if(isNotVal(productionHandsontableData[35][2]) 
        				&& isNotVal(productionHandsontableData[36][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[37][2])) 
        				&& (productionHandsontableData[38][2]=='' || isNumber(parseFloat(productionHandsontableData[38][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[39][2]))){
        			var Rod4={};
            		if(isNotVal(productionHandsontableData[35][2])){
            			if(productionHandsontableData[35][2]==loginUserLanguageResource.rodStringTypeValue1){
            				Rod4.Type=1;
            			}else if(productionHandsontableData[35][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod4.Type=2;
            			}else if(productionHandsontableData[35][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod4.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[36][2])){
            			Rod4.Grade=productionHandsontableData[36][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[37][2]))){
            			Rod4.OutsideDiameter=parseFloat(productionHandsontableData[37][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[38][2]))){
            			Rod4.InsideDiameter=parseFloat(productionHandsontableData[38][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[39][2]))){
            			Rod4.Length=parseFloat(productionHandsontableData[39][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod4);
        		}
        		
        		deviceProductionData.ManualIntervention={};
        		manualInterventionResultName=isNotVal(productionHandsontableData[40][2])?productionHandsontableData[40][2]:'';
        		if(isNumber(parseFloat(productionHandsontableData[41][2]))){
        			deviceProductionData.ManualIntervention.NetGrossRatio=parseFloat(productionHandsontableData[41][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[42][2]))){
        			deviceProductionData.ManualIntervention.NetGrossValue=parseFloat(productionHandsontableData[42][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[43][2]))){
        			deviceProductionData.ManualIntervention.LevelCorrectValue=parseFloat(productionHandsontableData[43][2]);
        		}
        		
        		deviceProductionData.FESDiagram={};
        		deviceProductionData.FESDiagram.Src=0;
        		FESDiagramSrcName=isNotVal(productionHandsontableData[44][2])?productionHandsontableData[44][2]:'';
            }
            
            pumpingUnitInfo.Balance={};
            pumpingUnitInfo.Stroke="";
            if(pumpingInfoJspreadsheetHelper!=null && pumpingInfoJspreadsheetHelper.sheet!=null){
            	var pumpingInfoHandsontableData=pumpingInfoJspreadsheetHelper.getData();
            	pumpingUnitInfo.Stroke=pumpingInfoHandsontableData[3][2];
            	pumpingUnitInfo.Balance.EveryBalance=[];
            	for(var i=6;i<pumpingInfoHandsontableData.length;i++){
            		if(isNotVal(pumpingInfoHandsontableData[i][1]) || isNotVal(pumpingInfoHandsontableData[i][2])){
                		var EveryBalance={};
                		EveryBalance.Position=pumpingInfoHandsontableData[i][1];
                		EveryBalance.Weight=pumpingInfoHandsontableData[i][2];
                		pumpingUnitInfo.Balance.EveryBalance.push(EveryBalance);
                	}
            	}
            }
		}else if(deviceCalculateDataType==2){
			var deviceProductionData={};
            if(productionHandsontableHelper!=null && productionHandsontableHelper.hot!=undefined){
        		var productionHandsontableData=productionHandsontableHelper.hot.getData();
        		deviceProductionData.FluidPVT={};
        		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[0][2]))){
        			deviceProductionData.FluidPVT.CrudeOilDensity=parseFloat(productionHandsontableData[0][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[1][2]))){
        			deviceProductionData.FluidPVT.WaterDensity=parseFloat(productionHandsontableData[1][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[2][2]))){
        			deviceProductionData.FluidPVT.NaturalGasRelativeDensity=parseFloat(productionHandsontableData[2][2]);
        		}
        		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[3][2]))){
        			deviceProductionData.FluidPVT.SaturationPressure=parseFloat(productionHandsontableData[3][2]);
        		}
        		
        		deviceProductionData.Reservoir={};
        		if(isNumber(parseFloat(productionHandsontableData[4][2]))){
        			deviceProductionData.Reservoir.Depth=parseFloat(productionHandsontableData[4][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[5][2]))){
        			deviceProductionData.Reservoir.Temperature=parseFloat(productionHandsontableData[5][2]);
        		}
        		
        		deviceProductionData.Production={};
        		if(isNumber(parseFloat(productionHandsontableData[6][2]))){
        			deviceProductionData.Production.TubingPressure=parseFloat(productionHandsontableData[6][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[7][2]))){
        			deviceProductionData.Production.CasingPressure=parseFloat(productionHandsontableData[7][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[8][2]))){
        			deviceProductionData.Production.WellHeadTemperature=parseFloat(productionHandsontableData[8][2]);
        		}
        		if(applicationScenarios==0){
        			deviceProductionData.Production.WaterCut=100;
        		}else if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[9][2]))){
        			deviceProductionData.Production.WaterCut=parseFloat(productionHandsontableData[9][2]);
        		}else if(applicationScenarios==2 && isNumber(parseFloat(productionHandsontableData[9][2]))){
        			deviceProductionData.Production.WaterCut=100;
        		}
        		
        		if(applicationScenarios==1 && isNumber(parseFloat(productionHandsontableData[10][2]))){
        			deviceProductionData.Production.ProductionGasOilRatio=parseFloat(productionHandsontableData[10][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[11][2]))){
        			deviceProductionData.Production.ProducingfluidLevel=parseFloat(productionHandsontableData[11][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[12][2]))){
        			deviceProductionData.Production.PumpSettingDepth=parseFloat(productionHandsontableData[12][2]);
        		}
        		
        		deviceProductionData.Pump={};
        		if(isNumber(parseFloat(productionHandsontableData[13][2]))){
        			deviceProductionData.Pump.BarrelLength=parseFloat(productionHandsontableData[13][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[14][2]))){
        			deviceProductionData.Pump.BarrelSeries=parseFloat(productionHandsontableData[14][2]);
        		}
        		if(isNumber(parseFloat(productionHandsontableData[15][2]))){
        			deviceProductionData.Pump.RotorDiameter=parseFloat(productionHandsontableData[15][2])*0.001;
        		}
        		if(isNumber(parseFloat(productionHandsontableData[16][2]))){
        			deviceProductionData.Pump.QPR=parseFloat(productionHandsontableData[16][2]);
        		}
        		
        		
        		
        		deviceProductionData.TubingString={};
        		deviceProductionData.TubingString.EveryTubing=[];
        		var EveryTubing={};
        		if(isNumber(parseFloat(productionHandsontableData[17][2]))){
        			EveryTubing.InsideDiameter=parseFloat(productionHandsontableData[17][2])*0.001;
        		}
        		deviceProductionData.TubingString.EveryTubing.push(EveryTubing);
        		
        		deviceProductionData.CasingString={};
        		deviceProductionData.CasingString.EveryCasing=[];
        		var EveryCasing={};
        		if(isNumber(parseFloat(productionHandsontableData[18][2]))){
        			EveryCasing.InsideDiameter=parseFloat(productionHandsontableData[18][2])*0.001;
        		}
        		deviceProductionData.CasingString.EveryCasing.push(EveryCasing);
        		
        		deviceProductionData.RodString={};
        		deviceProductionData.RodString.EveryRod=[];
        		
        		if(isNotVal(productionHandsontableData[19][2]) 
        				&& isNotVal(productionHandsontableData[20][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[21][2])) 
        				&& (productionHandsontableData[22][2]=='' || isNumber(parseFloat(productionHandsontableData[22][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[23][2]))){
        			var Rod1={};
        			if(isNotVal(productionHandsontableData[19][2])){
            			if(productionHandsontableData[19][2]==loginUserLanguageResource.rodStringTypeValue1){
            				Rod1.Type=1;
            			}else if(productionHandsontableData[19][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod1.Type=2;
            			}else if(productionHandsontableData[19][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod1.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[20][2])){
            			Rod1.Grade=productionHandsontableData[20][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[21][2]))){
            			Rod1.OutsideDiameter=parseFloat(productionHandsontableData[21][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[22][2]))){
            			Rod1.InsideDiameter=parseFloat(productionHandsontableData[22][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[23][2]))){
            			Rod1.Length=parseFloat(productionHandsontableData[23][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod1);
        		}
        		
        		if(isNotVal(productionHandsontableData[24][2]) 
        				&& isNotVal(productionHandsontableData[25][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[26][2])) 
        				&& (productionHandsontableData[27][2]=='' || isNumber(parseFloat(productionHandsontableData[27][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[28][2]))){
        			var Rod2={};
        			if(isNotVal(productionHandsontableData[24][2])){
        				if(productionHandsontableData[24][2]==loginUserLanguageResource.rodStringTypeValue1){
        					Rod2.Type=1;
            			}else if(productionHandsontableData[24][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod2.Type=2;
            			}else if(productionHandsontableData[24][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod2.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[25][2])){
            			Rod2.Grade=productionHandsontableData[25][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[26][2]))){
            			Rod2.OutsideDiameter=parseFloat(productionHandsontableData[26][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[27][2]))){
            			Rod2.InsideDiameter=parseFloat(productionHandsontableData[27][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[28][2]))){
            			Rod2.Length=parseFloat(productionHandsontableData[28][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod2);
        		}
        		
        		if(isNotVal(productionHandsontableData[29][2]) 
        				&& isNotVal(productionHandsontableData[30][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[31][2])) 
        				&& (productionHandsontableData[32][2]=='' || isNumber(parseFloat(productionHandsontableData[32][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[33][2]))){
        			var Rod3={};
            		if(isNotVal(productionHandsontableData[29][2])){
            			if(productionHandsontableData[29][2]==loginUserLanguageResource.rodStringTypeValue1){
            				Rod3.Type=1;
            			}else if(productionHandsontableData[29][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod3.Type=2;
            			}else if(productionHandsontableData[29][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod3.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[30][2])){
            			Rod3.Grade=productionHandsontableData[30][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[31][2]))){
            			Rod3.OutsideDiameter=parseFloat(productionHandsontableData[31][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[32][2]))){
            			Rod3.InsideDiameter=parseFloat(productionHandsontableData[32][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[33][2]))){
            			Rod3.Length=parseFloat(productionHandsontableData[33][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod3);
        		}
        		
        		if(isNotVal(productionHandsontableData[34][2]) 
        				&& isNotVal(productionHandsontableData[35][2]) 
        				&& isNumber(parseFloat(productionHandsontableData[36][2])) 
        				&& (productionHandsontableData[37][2]=='' || isNumber(parseFloat(productionHandsontableData[37][2])) )
        				&& isNumber(parseFloat(productionHandsontableData[38][2]))){
        			var Rod4={};
            		if(isNotVal(productionHandsontableData[34][2])){
            			if(productionHandsontableData[34][2]==loginUserLanguageResource.rodStringTypeValue1){
            				Rod4.Type=1;
            			}else if(productionHandsontableData[34][2]==loginUserLanguageResource.rodStringTypeValue2){
            				Rod4.Type=2;
            			}else if(productionHandsontableData[34][2]==loginUserLanguageResource.rodStringTypeValue3){
            				Rod4.Type=3;
            			}
            		}
            		if(isNotVal(productionHandsontableData[35][2])){
            			Rod4.Grade=productionHandsontableData[35][2];
            		}
            		if(isNumber(parseFloat(productionHandsontableData[36][2]))){
            			Rod4.OutsideDiameter=parseFloat(productionHandsontableData[36][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[37][2]))){
            			Rod4.InsideDiameter=parseFloat(productionHandsontableData[37][2])*0.001;
            		}
            		if(isNumber(parseFloat(productionHandsontableData[38][2]))){
            			Rod4.Length=parseFloat(productionHandsontableData[38][2]);
            		}
            		deviceProductionData.RodString.EveryRod.push(Rod4);
        		}
        		deviceProductionData.ManualIntervention={};
        		if(isNumber(parseFloat(productionHandsontableData[39][2]))){
        			deviceProductionData.ManualIntervention.NetGrossRatio=parseFloat(productionHandsontableData[39][2]);
        		}
        		if(isNumber(parseFloat(isNumber(parseFloat(productionHandsontableData[40][2]))))){
        			deviceProductionData.ManualIntervention.NetGrossValue=parseFloat(productionHandsontableData[40][2]);
        		}
        	}
		}
		
		var confirmInfo = loginUserLanguageResource.wellboreData+'</br>'
			+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
			+loginUserLanguageResource.confirmDownlink;
		Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
	        if (btn == "yes") {
	        	if(deviceCalculateDataType==1 || deviceCalculateDataType==2){
	    			if(Ext.getCmp("DeviceCalculateDataInfoPanel_Id")!=undefined){
	    				Ext.getCmp("DeviceCalculateDataInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
	    			}
	    			Ext.Ajax.request({
	    	            url: context + '/wellInformationManagerController/deviceProductionDataDownlink',
	    	            method: "POST",
	    	            params: {
	    	            	deviceId: deviceId,
	    	            	deviceName: deviceName,
	    	            	deviceCalculateDataType: deviceCalculateDataType,
	    	            	productionData:JSON.stringify(deviceProductionData),
	    	            	pumpingUnitInfo:JSON.stringify(pumpingUnitInfo),
	    	            	manualInterventionResultName:manualInterventionResultName,
	    	            	FESDiagramSrcName:FESDiagramSrcName,
	    	            	applicationScenarios:applicationScenarios
	    	            },
	    	            success: function (response, action) {
	    	            	if(Ext.getCmp("DeviceCalculateDataInfoPanel_Id")!=undefined){
	    		            	Ext.getCmp("DeviceCalculateDataInfoPanel_Id").getEl().unmask();
	    	    			}
	    	            	var result =  Ext.JSON.decode(response.responseText);
	    	            	
	    	            	if (result.flag == false) {
	    	                    Ext.MessageBox.show({
	    	                        title: loginUserLanguageResource.tip,
	    	                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
	    	                        icon: Ext.MessageBox.INFO,
	    	                        buttons: Ext.Msg.OK,
	    	                        fn: function () {
	    	                            window.location.href = context + "/login";
	    	                        }
	    	                    });
	    	                } else if (result.flag == true && result.error == false) {
	    	                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
	    	                }  else if (result.flag == true && result.error == true) {
	    	                    
	    	                	const plugin = productionHandsontableHelper.hot.getPlugin('hiddenColumns');
	                        	plugin.showColumns([4]);
	                        	plugin.hideColumns([5]);
	                        	productionHandsontableHelper.hot.render();
	                        	
	                        	var codeColumnValue=productionHandsontableHelper.hot.getDataAtProp('itemCode');
	                        	for(var i=0;i<codeColumnValue.length;i++){
	                        		for(var j=0;j<result.downStatusList.length;j++){
	                        			if(result.downStatusList[j].key.toUpperCase()==codeColumnValue[i].toUpperCase()){
	                        				productionHandsontableHelper.hot.setDataAtRowProp(i,'downlinkStatus',result.downStatusList[j].status);
	                        				break;
	                        			}
	                        		}
	                        	}
//	    	                	Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
	    	                } 
	    	            },
	    	            failure: function () {
	    	            	if(Ext.getCmp("DeviceCalculateDataInfoPanel_Id")!=undefined){
	    		            	Ext.getCmp("DeviceCalculateDataInfoPanel_Id").getEl().unmask();
	    	    			}
	    	                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
	    	            }
	    	        });
	    		}else{
	    			
	    		}
	        }
	    });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function devicePumpingUnitDataDownlink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		
		var balanceInfo={};
		var manufacturer = '';
		var model = '';
        var stroke="";
        if(pumpingInfoJspreadsheetHelper!=null && pumpingInfoJspreadsheetHelper.sheet!=null){
        	manufacturer = pumpingInfoJspreadsheetHelper.getValueByCode('manufacturer');
            model = pumpingInfoJspreadsheetHelper.getValueByCode('model');
            stroke = pumpingInfoJspreadsheetHelper.getValueByCode('stroke');
        	var pumpingInfoHandsontableData=pumpingInfoJspreadsheetHelper.getData();
        	balanceInfo.EveryBalance=[];
        	for(var i=6;i<pumpingInfoHandsontableData.length;i++){
        		if(isNotVal(pumpingInfoHandsontableData[i][1]) || isNotVal(pumpingInfoHandsontableData[i][2])){
            		var EveryBalance={};
            		EveryBalance.Position=pumpingInfoHandsontableData[i][1];
            		EveryBalance.Weight=pumpingInfoHandsontableData[i][2];
            		balanceInfo.EveryBalance.push(EveryBalance);
            	}
        	}
        }
        
        var confirmInfo = loginUserLanguageResource.pumpingUnitData+'</br>'
			+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
			+loginUserLanguageResource.confirmDownlink;
        Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
        	if (btn == "yes") {
        		if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
                    Ext.getCmp("PumpingInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
        		}
        		Ext.Ajax.request({
                    url: context + '/wellInformationManagerController/devicePumpingUnitDataDownlink',
                    method: "POST",
                    params: {
                    	deviceId: deviceId,
                    	deviceName: deviceName,
                    	manufacturer:manufacturer,
                    	model:model,
                    	stroke:stroke,
                    	balanceInfo:JSON.stringify(balanceInfo)
                    },
                    success: function (response, action) {
                    	if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
                        	Ext.getCmp("PumpingInfoPanel_Id").getEl().unmask();
                		}
                    	var result =  Ext.JSON.decode(response.responseText);
                    	
                    	if (result.flag == false) {
                            Ext.MessageBox.show({
                                title: loginUserLanguageResource.tip,
                                msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                                icon: Ext.MessageBox.INFO,
                                buttons: Ext.Msg.OK,
                                fn: function () {
                                    window.location.href = context + "/login";
                                }
                            });
                        } else if (result.flag == true && result.error == false) {
                            Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
                        }  else if (result.flag == true && result.error == true) {
                            
                        	// 抽油机信息表：显示下行状态列(col4)、隐藏上行状态列(col5)
                        	var pSheet = pumpingInfoJspreadsheetHelper.sheet;
                        	try { pSheet.showColumn(4); pSheet.options.columns[4].type='text'; } catch(e) {}
                        	try { pSheet.hideColumn(5); pSheet.options.columns[5].type='hidden'; } catch(e) {}
                        	
                        	var pData=pumpingInfoJspreadsheetHelper.getData();
                        	for(var i=0;i<pData.length;i++){
                        		for(var j=0;j<result.downStatusList.length;j++){
                        			if(result.downStatusList[j].key.toUpperCase()==String(pData[i][3]).toUpperCase()){
                        				pSheet.setValueFromCoords(4, i, result.downStatusList[j].status, true);
                        				break;
                        			}
                        		}
                        	}
                        	pumpingInfoJspreadsheetHelper.resizeColumnsToFit(pumpingInfoJspreadsheetHelper.sheet);
                        pumpingInfoJspreadsheetHelper.applyReadOnlyStyles();
                        	
                        	//更新详细信息表
                        	var sheet = devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet;
                            // 显示下行，隐藏上行，并同步 type
                            try { sheet.showColumn(4); sheet.options.columns[4].type = 'text'; } catch(e) {}
                            try { sheet.hideColumn(5); sheet.options.columns[5].type = 'hidden'; } catch(e) {}
                            
                            var codeColumnValue = [];
                            var allData = sheet.getData();
                            for (var i = 0; i < allData.length; i++) {
                                codeColumnValue.push(allData[i][3]); // 列 3 是 itemCode
                            }
                            
                            for(var i=0; i<codeColumnValue.length; i++){
                                for(var j=0; j<result.downStatusList.length; j++){
                                    if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
                                        sheet.setValueFromCoords(4, i, result.downStatusList[j].status, true);
                                        break;
                                    }
                                }
                            }
                            // 刷新
                            devicePumpingUnitDetailedInformationJspreadsheetHelper.resizeColumnsToFit(sheet);
                            devicePumpingUnitDetailedInformationJspreadsheetHelper.applyReadOnlyStyles();
                        	
                        	//更新位置扭矩因数表
                        	var sheet = devicePumpingUnitPRTFJspreadsheetHelper.sheet;
                            // 1. 显示下行 (1,4,7)，隐藏上行 (2,5,8)
                            try {
                                sheet.showColumn(1); sheet.options.columns[1].type = 'text';
                                sheet.showColumn(4); sheet.options.columns[4].type = 'text';
                                sheet.showColumn(7); sheet.options.columns[7].type = 'text';
                                
                                sheet.hideColumn(2); sheet.options.columns[2].type = 'hidden';
                                sheet.hideColumn(5); sheet.options.columns[5].type = 'hidden';
                                sheet.hideColumn(8); sheet.options.columns[8].type = 'hidden';
                            } catch(e) {}

                            // 2. 更新状态数据
                            var rowCount = sheet.getData().length;
                            for(var j=0; j<result.downStatusList.length; j++){
                                var key = result.downStatusList[j].key.toUpperCase();
                                var status = result.downStatusList[j].status;
                                
                                if(key == 'CrankAngle'.toUpperCase()){
                                    for(var i=0; i<rowCount; i++){
                                        sheet.setValueFromCoords(1, i, status, true);
                                    }
                                } else if(key == 'PR'.toUpperCase()){
                                    for(var i=0; i<rowCount; i++){
                                        sheet.setValueFromCoords(4, i, status, true);
                                    }
                                } else if(key == 'TF'.toUpperCase()){
                                    for(var i=0; i<rowCount; i++){
                                        sheet.setValueFromCoords(7, i, status, true);
                                    }
                                }
                            }
                            
                            // 3. 重算铺满并刷新样式
                            devicePumpingUnitPRTFJspreadsheetHelper.resizeColumnsToFit(sheet);
                            devicePumpingUnitPRTFJspreadsheetHelper.applyReadOnlyStyles();
                        } 
                    },
                    failure: function () {
                    	if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
                        	Ext.getCmp("PumpingInfoPanel_Id").getEl().unmask();
                		}
                        Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
                    }
                });
        	}
        });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function deviceFSDiagramConstructionDataDownlink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}
		

		var FSDiagramConstructionData={};
		if (fsDiagramConstructionJspreadsheetHelper != null && fsDiagramConstructionJspreadsheetHelper.sheet != undefined) {
			var tableData = fsDiagramConstructionJspreadsheetHelper.getData();
			for(var i=0;i<tableData.length;i++){
				var itemCode = tableData[i][3]; // 3 是 itemCode
		        var itemValue = tableData[i][2]; // 2 是 itemValue
				if(itemCode.toUpperCase()=="boardDataSource".toUpperCase()){
					if(itemValue==loginUserLanguageResource.boardDataSource1){
        				FSDiagramConstructionData.boardDataSource=1;
        			}else if(itemValue==loginUserLanguageResource.boardDataSource2){
        				FSDiagramConstructionData.boardDataSource=2;
        			}else if(itemValue==loginUserLanguageResource.boardDataSource3){
        				FSDiagramConstructionData.boardDataSource=3;
        			}
				}else if(itemCode.toUpperCase()=="crankDIInitAngle".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.CrankDIInitAngle=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="interpolationCNT".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.InterpolationCNT=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="surfaceSystemEfficiency".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.SurfaceSystemEfficiency=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="wattTimes".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.WattTimes=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="iTimes".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.ITimes=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="fsDiagramTimes".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.FSDiagramTimes=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="fsDiagramLeftTimes".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.FSDiagramLeftTimes=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="fsDiagramRightTimes".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.FSDiagramRightTimes=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="leftPercent".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.LeftPercent=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="rightPercent".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.RightPercent=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="positiveXWatt".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.PositiveXWatt=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="negativeXWatt".toUpperCase()){
					if(isNumber(parseFloat(itemValue))){
        				FSDiagramConstructionData.NegativeXWatt=parseFloat(itemValue);
            		}
				}else if(itemCode.toUpperCase()=="PRTFSrc".toUpperCase()){
					if(itemValue==loginUserLanguageResource.PRTFSrc1){
        				FSDiagramConstructionData.PRTFSrc=1;
        			}else if(itemValue==loginUserLanguageResource.PRTFSrc2){
        				FSDiagramConstructionData.PRTFSrc=2;
        			}
				}
			}
		}
		
		var confirmInfo = loginUserLanguageResource.fsDiagramConstruction+'</br>'
			+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
			+loginUserLanguageResource.confirmDownlink;
		Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
			if (btn == "yes") {
				if(Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id")!=undefined){
					Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
				}
				Ext.Ajax.request({
		            url: context + '/wellInformationManagerController/deviceFSDiagramConstructionDataDownlink',
		            method: "POST",
		            params: {
		            	deviceId: deviceId,
		            	deviceName: deviceName,
		            	data: JSON.stringify(FSDiagramConstructionData)
		            },
		            success: function (response, action) {
		            	if(Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id")!=undefined){
		                	Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").getEl().unmask();
		        		}
		            	var result =  Ext.JSON.decode(response.responseText);
		            	
		            	if (result.flag == false) {
		                    Ext.MessageBox.show({
		                        title: loginUserLanguageResource.tip,
		                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
		                        icon: Ext.MessageBox.INFO,
		                        buttons: Ext.Msg.OK,
		                        fn: function () {
		                            window.location.href = context + "/login";
		                        }
		                    });
		                } else if (result.flag == true && result.error == false) {
		                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
		                }  else if (result.flag == true && result.error == true) {
		                	if (fsDiagramConstructionJspreadsheetHelper && fsDiagramConstructionJspreadsheetHelper.sheet) {
		                	    var sheet = fsDiagramConstructionJspreadsheetHelper.sheet;
		                	    try { 
		                	    	sheet.showColumn(4); 
		                	    	sheet.options.columns[4].type = 'text';
		                	    } catch(e) {
		                	    	
		                	    }
		                	    try { 
		                	    	sheet.hideColumn(5); 
		                	    	sheet.options.columns[5].type = 'hidden';
		                	    } catch(e) {
		                	    	
		                	    }
		                	    
		                	    // 更新单元格值
		                	    var allData = sheet.getData();
		                	    for (var i = 0; i < allData.length; i++) {
		                	        var codeVal = allData[i][3];
		                	        for (var j = 0; j < result.downStatusList.length; j++) {
		                	            if (result.downStatusList[j].key.toUpperCase() == codeVal.toUpperCase()) {
		                	                sheet.setValueFromCoords(4, i, result.downStatusList[j].status, true); // 4 是下行状态列
		                	                break;
		                	            }
		                	        }
		                	    }
		                	    // 刷新列宽和背景颜色
		                	    fsDiagramConstructionJspreadsheetHelper.resizeColumnsToFit(sheet);
		                	    fsDiagramConstructionJspreadsheetHelper.applyReadOnlyStyles();
		                	}
		                } 
		            },
		            failure: function () {
		            	if(Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id")!=undefined){
		                	Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").getEl().unmask();
		        		}
		                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
		            }
		        });
			}
		});
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}


function deviceSystemParameterDataDownlink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}
		
		var confirmInfo = loginUserLanguageResource.systemParameterConfiguration+'</br>'
			+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
			+loginUserLanguageResource.confirmDownlink;
		Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
			if (btn == "yes") {
				if(Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id")!=undefined){
					Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
				}
				Ext.Ajax.request({
		            url: context + '/wellInformationManagerController/deviceSystemParameterDataDownlink',
		            method: "POST",
		            params: {
		            	deviceId: deviceId,
		            	deviceName: deviceName
		            },
		            success: function (response, action) {
		            	if(Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id")!=undefined){
		                	Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").getEl().unmask();
		        		}
		            	var result =  Ext.JSON.decode(response.responseText);
		            	
		            	if (result.flag == false) {
		                    Ext.MessageBox.show({
		                        title: loginUserLanguageResource.tip,
		                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
		                        icon: Ext.MessageBox.INFO,
		                        buttons: Ext.Msg.OK,
		                        fn: function () {
		                            window.location.href = context + "/login";
		                        }
		                    });
		                } else if (result.flag == true && result.error == false) {
		                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
		                }  else if (result.flag == true && result.error == true) {
		                	var sheet = deviceSystemParameterJspreadsheetHelper.sheet;
		                    
		                    // 1. 动态显示第 4 列，隐藏第 5 列，并同步修改 type 让铺满生效
		                    try { 
		                        sheet.showColumn(4); 
		                        sheet.options.columns[4].type = 'text'; 
		                    } catch(e) {}
		                    try { 
		                        sheet.hideColumn(5); 
		                        sheet.options.columns[5].type = 'hidden'; 
		                    } catch(e) {}
		                    
		                    // 2. 更新单元格数据
		                    var codeColumnValue = [];
		                    var allData = sheet.getData();
		                    for (var i = 0; i < allData.length; i++) {
		                        codeColumnValue.push(allData[i][3]);
		                    }
		                    
		                    for(var i=0; i<codeColumnValue.length; i++){
		                        for(var j=0; j<result.downStatusList.length; j++){
		                            if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
		                                sheet.setValueFromCoords(4, i, result.downStatusList[j].status, true); // 4是下行状态
		                                break;
		                            }
		                        }
		                    }
		                    
		                    // 3. 重新计算列宽和背景色
		                    deviceSystemParameterJspreadsheetHelper.resizeColumnsToFit(sheet);
		                    deviceSystemParameterJspreadsheetHelper.applyReadOnlyStyles();
		                } 
		            },
		            failure: function () {
		            	if(Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id")!=undefined){
		                	Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").getEl().unmask();
		        		}
		                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
		            }
		        });
			}
		});
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function deviceProductionDataUplink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}
		var deviceCalculateDataType=Ext.getCmp("DeviceCalculateDataType_Id").getValue().deviceCalculateDataType;
		
		if(deviceCalculateDataType==1 || deviceCalculateDataType==2){
			if(Ext.getCmp("DeviceCalculateDataInfoPanel_Id")!=undefined){
				Ext.getCmp("DeviceCalculateDataInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
    		}
			Ext.Ajax.request({
	            url: context + '/wellInformationManagerController/deviceProductionDataUplink',
	            method: "POST",
	            params: {
	            	deviceId: deviceId,
	            	deviceName: deviceName,
	            	deviceCalculateDataType: deviceCalculateDataType
	            },
	            success: function (response, action) {
	            	if(Ext.getCmp("DeviceCalculateDataInfoPanel_Id")!=undefined){
		            	Ext.getCmp("DeviceCalculateDataInfoPanel_Id").getEl().unmask();
	        		}
	            	var result =  Ext.JSON.decode(response.responseText);
	            	
	            	if (result.flag == false) {
	                    Ext.MessageBox.show({
	                        title: loginUserLanguageResource.tip,
	                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
	                        icon: Ext.MessageBox.INFO,
	                        buttons: Ext.Msg.OK,
	                        fn: function () {
	                            window.location.href = context + "/login";
	                        }
	                    });
	                } else if (result.flag == true && result.error == false) {
	                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
	                }  else if (result.flag == true && result.error == true) {
	                    
	                	const plugin = productionHandsontableHelper.hot.getPlugin('hiddenColumns');
                    	plugin.showColumns([5]);
                    	plugin.hideColumns([4]);
                    	productionHandsontableHelper.hot.render();
                    	
                    	var codeColumnValue=productionHandsontableHelper.hot.getDataAtProp('itemCode');
                    	for(var i=0;i<codeColumnValue.length;i++){
                    		for(var j=0;j<result.downStatusList.length;j++){
                    			if(result.downStatusList[j].key.toUpperCase()==codeColumnValue[i].toUpperCase()){
                    				productionHandsontableHelper.hot.setDataAtRowProp(i,'uplinkStatus',result.downStatusList[j].status);
                    				break;
                    			}
                    		}
                    	}
	                } 
	            },
	            failure: function () {
	            	if(Ext.getCmp("DeviceCalculateDataInfoPanel_Id")!=undefined){
		            	Ext.getCmp("DeviceCalculateDataInfoPanel_Id").getEl().unmask();
	        		}
	                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
	            }
	        });
		}else{
			
		}
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function devicePumpingUnitDataUplink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');

		if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
			Ext.getCmp("PumpingInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
		}
		Ext.Ajax.request({
            url: context + '/wellInformationManagerController/devicePumpingUnitDataUplink',
            method: "POST",
            params: {
            	deviceId: deviceId
            },
            success: function (response, action) {
            	if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
                	Ext.getCmp("PumpingInfoPanel_Id").getEl().unmask();
        		}
            	var result =  Ext.JSON.decode(response.responseText);
            	
            	if (result.flag == false) {
                    Ext.MessageBox.show({
                        title: loginUserLanguageResource.tip,
                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                        icon: Ext.MessageBox.INFO,
                        buttons: Ext.Msg.OK,
                        fn: function () {
                            window.location.href = context + "/login";
                        }
                    });
                } else if (result.flag == true && result.error == false) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
                }  else if (result.flag == true && result.error == true) {
                    
                	// 抽油机信息表：显示上行状态列(col5)、隐藏下行状态列(col4)
                	var pSheet = pumpingInfoJspreadsheetHelper.sheet;
                	try { pSheet.showColumn(5); pSheet.options.columns[5].type='text'; } catch(e) {}
                	try { pSheet.hideColumn(4); pSheet.options.columns[4].type='hidden'; } catch(e) {}
                	
                	var pData=pumpingInfoJspreadsheetHelper.getData();
                	for(var i=0;i<pData.length;i++){
                		for(var j=0;j<result.downStatusList.length;j++){
                			if(result.downStatusList[j].key.toUpperCase()==String(pData[i][3]).toUpperCase()){
                				pSheet.setValueFromCoords(5, i, result.downStatusList[j].status, true);
                				break;
                			}
                		}
                	}
                	pumpingInfoJspreadsheetHelper.resizeColumnsToFit(pumpingInfoJspreadsheetHelper.sheet);
                        pumpingInfoJspreadsheetHelper.applyReadOnlyStyles();
                	
                	//更新详细信息表
                	var sheet = devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet;
                    // 显示上行，隐藏下行，并同步 type
                    try { sheet.showColumn(5); sheet.options.columns[5].type = 'text'; } catch(e) {}
                    try { sheet.hideColumn(4); sheet.options.columns[4].type = 'hidden'; } catch(e) {}
                    
                    var codeColumnValue = [];
                    var allData = sheet.getData();
                    for (var i = 0; i < allData.length; i++) {
                        codeColumnValue.push(allData[i][3]);
                    }
                    
                    for(var i=0; i<codeColumnValue.length; i++){
                        for(var j=0; j<result.downStatusList.length; j++){
                            if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
                                sheet.setValueFromCoords(5, i, result.downStatusList[j].status, true);
                                break;
                            }
                        }
                    }
                    // 刷新（此时比对逻辑会自动运行产生颜色）
                    devicePumpingUnitDetailedInformationJspreadsheetHelper.resizeColumnsToFit(sheet);
                    devicePumpingUnitDetailedInformationJspreadsheetHelper.applyReadOnlyStyles();
                	
                	//更新位置扭矩因数表
                	var sheet = devicePumpingUnitPRTFJspreadsheetHelper.sheet;
                    // 1. 显示上行 (2,5,8)，隐藏下行 (1,4,7)
                    try {
                        sheet.showColumn(2); sheet.options.columns[2].type = 'text';
                        sheet.showColumn(5); sheet.options.columns[5].type = 'text';
                        sheet.showColumn(8); sheet.options.columns[8].type = 'text';
                        
                        sheet.hideColumn(1); sheet.options.columns[1].type = 'hidden';
                        sheet.hideColumn(4); sheet.options.columns[4].type = 'hidden';
                        sheet.hideColumn(7); sheet.options.columns[7].type = 'hidden';
                    } catch(e) {}

                    // 2. 更新状态数据（需处理数组拆分）
                    var rowCount = sheet.getData().length;
                    for(var j=0; j<result.downStatusList.length; j++){
                        var key = result.downStatusList[j].key.toUpperCase();
                        var status = result.downStatusList[j].status;
                        
                        var targetCol = -1;
                        if(key == 'CrankAngle'.toUpperCase()) targetCol = 2;
                        else if(key == 'PR'.toUpperCase()) targetCol = 5;
                        else if(key == 'TF'.toUpperCase()) targetCol = 8;
                        
                        if(targetCol > -1){
                            var updateData = [];
                            if (status != loginUserLanguageResource.uplinkFailed && isNotVal(status) && status.indexOf(',') > -1) {
                                var dataArr = status.split(',');
                                for(var i=0; i<rowCount; i++){
                                    var val = (i < dataArr.length) ? dataArr[i] : '';
                                    sheet.setValueFromCoords(targetCol, i, val, true);
                                }
                            } else {
                                for(var i=0; i<rowCount; i++){
                                    sheet.setValueFromCoords(targetCol, i, status, true);
                                }
                            }
                        }
                    }
                    
                    // 3. 重算铺满并刷新比对着色
                    devicePumpingUnitPRTFJspreadsheetHelper.resizeColumnsToFit(sheet);
                    devicePumpingUnitPRTFJspreadsheetHelper.applyReadOnlyStyles();
                } 
            },
            failure: function () {
            	if(Ext.getCmp("PumpingInfoPanel_Id")!=undefined){
                	Ext.getCmp("PumpingInfoPanel_Id").getEl().unmask();
        		}
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
            }
        });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}


function deviceFSDiagramConstructionDataUplink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}

		if(Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id")!=undefined){
			Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
		}
		Ext.Ajax.request({
            url: context + '/wellInformationManagerController/deviceFSDiagramConstructionDataUplink',
            method: "POST",
            params: {
            	deviceId: deviceId
            },
            success: function (response, action) {
            	if(Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").getEl().unmask();
        		}
            	var result =  Ext.JSON.decode(response.responseText);
            	
            	if (result.flag == false) {
                    Ext.MessageBox.show({
                        title: loginUserLanguageResource.tip,
                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                        icon: Ext.MessageBox.INFO,
                        buttons: Ext.Msg.OK,
                        fn: function () {
                            window.location.href = context + "/login";
                        }
                    });
                } else if (result.flag == true && result.error == false) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
                }  else if (result.flag == true && result.error == true) {
                	if (fsDiagramConstructionJspreadsheetHelper && fsDiagramConstructionJspreadsheetHelper.sheet) {
                	    var sheet = fsDiagramConstructionJspreadsheetHelper.sheet;
                	    try { 
                	    	sheet.showColumn(5); 
                	    	sheet.options.columns[5].type = 'text'; 
                	    } catch(e) {}
                	    try { 
                	    	sheet.hideColumn(4); 
                	    	sheet.options.columns[4].type = 'hidden';
                	    } catch(e) {}
                	    
                	    // 更新单元格值
                	    var allData = sheet.getData();
                	    for (var i = 0; i < allData.length; i++) {
                	        var codeVal = allData[i][3];
                	        for (var j = 0; j < result.downStatusList.length; j++) {
                	            if (result.downStatusList[j].key.toUpperCase() == codeVal.toUpperCase()) {
                	                sheet.setValueFromCoords(5, i, result.downStatusList[j].status, true); // 5 是上行状态列
                	                break;
                	            }
                	        }
                	    }
                	    // 刷新列宽和背景颜色（通过比对 itemValue 和 uplinkStatus 进行着色）
                	    fsDiagramConstructionJspreadsheetHelper.resizeColumnsToFit(sheet);
                	    fsDiagramConstructionJspreadsheetHelper.applyReadOnlyStyles();
                	}
                } 
            },
            failure: function () {
            	if(Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").getEl().unmask();
        		}
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
            }
        });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function deviceSystemParameterDataUplink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}

		if(Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id")!=undefined){
			Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
		}
		Ext.Ajax.request({
            url: context + '/wellInformationManagerController/deviceSystemParameterDataUplink',
            method: "POST",
            params: {
            	deviceId: deviceId
            },
            success: function (response, action) {
            	if(Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").getEl().unmask();
        		}
            	var result =  Ext.JSON.decode(response.responseText);
            	
            	if (result.flag == false) {
                    Ext.MessageBox.show({
                        title: loginUserLanguageResource.tip,
                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                        icon: Ext.MessageBox.INFO,
                        buttons: Ext.Msg.OK,
                        fn: function () {
                            window.location.href = context + "/login";
                        }
                    });
                } else if (result.flag == true && result.error == false) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
                }  else if (result.flag == true && result.error == true) {
                	var sheet = deviceSystemParameterJspreadsheetHelper.sheet;
                    
                    // 1. 动态显示第 5 列，隐藏第 4 列，并同步修改 type 让铺满生效
                    try { 
                        sheet.showColumn(5); 
                        sheet.options.columns[5].type = 'text';
                    } catch(e) {}
                    try { 
                        sheet.hideColumn(4); 
                        sheet.options.columns[4].type = 'hidden';
                    } catch(e) {}
                    
                    // 2. 更新单元格数据
                    var codeColumnValue = [];
                    var allData = sheet.getData();
                    for (var i = 0; i < allData.length; i++) {
                        codeColumnValue.push(allData[i][3]);
                    }
                    
                    for(var i=0; i<codeColumnValue.length; i++){
                        for(var j=0; j<result.downStatusList.length; j++){
                            if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
                                sheet.setValueFromCoords(5, i, result.downStatusList[j].status, true); // 5是上行状态
                                break;
                            }
                        }
                    }
                    
                    // 3. 重新计算列宽并触发状态比对着色
                    deviceSystemParameterJspreadsheetHelper.resizeColumnsToFit(sheet);
                    deviceSystemParameterJspreadsheetHelper.applyReadOnlyStyles();
                } 
            },
            failure: function () {
            	if(Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").getEl().unmask();
        		}
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
            }
        });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}


function deviceIntelligentFrequencyConversionDataUplink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}

		if(Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id")!=undefined){
			Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
		}
		Ext.Ajax.request({
            url: context + '/wellInformationManagerController/deviceIntelligentFrequencyConversionDataUplink',
            method: "POST",
            params: {
            	deviceId: deviceId
            },
            success: function (response, action) {
            	if(Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").getEl().unmask();
        		}
            	var result =  Ext.JSON.decode(response.responseText);
            	
            	if (result.flag == false) {
                    Ext.MessageBox.show({
                        title: loginUserLanguageResource.tip,
                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                        icon: Ext.MessageBox.INFO,
                        buttons: Ext.Msg.OK,
                        fn: function () {
                            window.location.href = context + "/login";
                        }
                    });
                } else if (result.flag == true && result.error == false) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
                }  else if (result.flag == true && result.error == true) {
                	var sheet = deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet;
                    
                    // 1. 显示上行(7)，隐藏下行(6)
                    try { sheet.showColumn(7); sheet.options.columns[7].type = 'text'; } catch(e) {}
                    try { sheet.hideColumn(6); sheet.options.columns[6].type = 'hidden'; } catch(e) {}
                    
                    // 2. 更新数据
                    var codeColumnValue = [];
                    var allData = sheet.getData();
                    for (var i = 0; i < allData.length; i++) {
                        codeColumnValue.push(allData[i][5]);
                    }
                    
                    for(var i=0; i<codeColumnValue.length; i++){
                        for(var j=0; j<result.downStatusList.length; j++){
                            if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
                                var newStatus = result.downStatusList[j].status;
                                if (newStatus === 'true') newStatus = 1;
                                else if (newStatus === 'false') newStatus = 0;
                                
                                sheet.setValueFromCoords(7, i, newStatus, true);
                                break;
                            }
                        }
                    }
                    
                    // 3. 重新铺满和着色比对
                    deviceIntelligentFrequencyConversionJspreadsheetHelper.resizeColumnsToFit(sheet);
                    deviceIntelligentFrequencyConversionJspreadsheetHelper.applyReadOnlyStyles();
                } 
            },
            failure: function () {
            	if(Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").getEl().unmask();
        		}
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
            }
        });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function deviceInterlockProtectionDataUplink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}

		if(Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id")!=undefined){
			Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
		}
		Ext.Ajax.request({
            url: context + '/wellInformationManagerController/deviceInterlockProtectionDataUplink',
            method: "POST",
            params: {
            	deviceId: deviceId
            },
            success: function (response, action) {
            	if(Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").getEl().unmask();
        		}
            	var result =  Ext.JSON.decode(response.responseText);
            	
            	if (result.flag == false) {
                    Ext.MessageBox.show({
                        title: loginUserLanguageResource.tip,
                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                        icon: Ext.MessageBox.INFO,
                        buttons: Ext.Msg.OK,
                        fn: function () {
                            window.location.href = context + "/login";
                        }
                    });
                } else if (result.flag == true && result.error == false) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
                } else if (result.flag == true && result.error == true) {
                	var sheet = deviceInterlockProtectionJspreadsheetHelper.sheet;
                    // 1. 显示第 6 列（上行），隐藏第 5 列（下行）
                    try { 
                        sheet.showColumn(6); 
                        sheet.options.columns[6].type = 'text';
                    } catch(e) {}
                    try { 
                        sheet.hideColumn(5); 
                        sheet.options.columns[5].type = 'hidden'; 
                    } catch(e) {}
                    
                    // 2. 更新数据
                    var codeColumnValue = [];
                    var allData = sheet.getData();
                    for (var i = 0; i < allData.length; i++) {
                        codeColumnValue.push(allData[i][4]);
                    }
                    
                    for(var i=0; i<codeColumnValue.length; i++){
                        for(var j=0; j<result.downStatusList.length; j++){
                            if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
                                var newStatus = result.downStatusList[j].status;
                                
                                if (newStatus === 'true') newStatus = 1;
                                else if (newStatus === 'false') newStatus = 0;
                                
                                sheet.setValueFromCoords(6, i, newStatus, true);
                                break;
                            }
                        }
                    }
                    
                    // 3. 重新铺满和着色比对
                    deviceInterlockProtectionJspreadsheetHelper.resizeColumnsToFit(sheet);
                    deviceInterlockProtectionJspreadsheetHelper.applyReadOnlyStyles();
                } 
            },
            failure: function () {
            	if(Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id")!=undefined){
                	Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").getEl().unmask();
        		}
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
            }
        });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function CreateAndLoadFSDiagramConstructionDataTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (fsDiagramConstructionJspreadsheetHelper != null) {
        fsDiagramConstructionJspreadsheetHelper.destroy();
        fsDiagramConstructionJspreadsheetHelper = null;
    }
    if (Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id") != undefined) {
        Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();    
    }
    
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getFSDiagramConstructionDataInfo',
        success: function (response) {
            if (Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            if (fsDiagramConstructionJspreadsheetHelper == null) {
                fsDiagramConstructionJspreadsheetHelper = FSDiagramConstructionJspreadsheetHelper.createNew("DeviceFSDiagramConstructionInfoTableDiv_id");
            }
            
            // 如果后台数据为 0 行，补 40 行空数据（保持原版逻辑）
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 40; i++) data.push({});
            }
            
            fsDiagramConstructionJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceFSDiagramConstructionInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId
        }
    });
}

var FSDiagramConstructionJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 对应原 Handsontable 的 6 列
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus || ''     // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 动态列宽铺满（考虑当前显示/隐藏状态）
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            
	            if (!containerWidth) {
	                // 优先取父节点宽度，排除滚动条干扰
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                // 减去 10px 的安全余量，防止出现横向滚动条
	                var availableWidth = containerWidth - 10;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 100); // 稍微延迟，等 DOM 完成变更
	        };

	        // 强制黑字与状态比对着色
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][2]; // 当前值
	                    
	                    for (var c = 0; c < 6; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 1. 上行状态列 (col 5) 比对逻辑
	                        if (c === 5) {
	                            var statusValue = d[r][5];
	                            if (isNotVal(statusValue)) {
	                                if (statusValue === loginUserLanguageResource.uplinkFailed || statusValue === loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    // 数值比对
	                                    if (isNumber(itemValue) && isNumber(statusValue)) {
	                                        if (parseFloat(itemValue) != parseFloat(statusValue)) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    } else {
	                                        if (itemValue != statusValue) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    }
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        // 2. 其他列的正常灰底/白底逻辑
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.value, width: 150, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 150, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.uplinkStatus, width: 150, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col !== 2) return { readOnly: true };
	                        
	                        // 拦截特定下拉框行的原生编辑
	                        if (row === 0 || row === 13) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            
	            // 特殊下拉框注入
	            helper.bindDropdowns(worksheets[0]);

	            // Tooltip
	            $(element).off('mouseover.jspFS').on('mouseover.jspFS', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });
	        };

	        // 为特定行注入下拉框
	        helper.bindDropdowns = function(instance) {
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            if (editFlag !== 1) return;

	            var element = document.getElementById(helper.divid);
	            
	            // 第 0 行：boardDataSource
	            var cell0 = instance.getCell(2, 0);
	            if (cell0) {
	                cell0.innerHTML = '';
	                cell0.style.padding = '0';
	                var select0 = document.createElement('select');
	                select0.style.cssText = 'width:100%;height:100%;border:none;outline:none;background:transparent;text-align:center;cursor:pointer;font-size:13px;color:#000;';
	                var opts0 = [loginUserLanguageResource.boardDataSource1, loginUserLanguageResource.boardDataSource2, loginUserLanguageResource.boardDataSource3];
	                opts0.forEach(function(opt) {
	                    var o = document.createElement('option');
	                    o.value = opt; o.text = opt;
	                    if (opt === instance.getData()[0][2]) o.selected = true;
	                    select0.appendChild(o);
	                });
	                select0.onchange = function() { instance.setValueFromCoords(2, 0, this.value, true); };
	                select0.onmousedown = function(e) { e.stopPropagation(); };
	                cell0.appendChild(select0);
	            }

	            // 第 13 行：PRTFSrc
	            var cell13 = instance.getCell(2, 13);
	            if (cell13) {
	                cell13.innerHTML = '';
	                cell13.style.padding = '0';
	                var select13 = document.createElement('select');
	                select13.style.cssText = 'width:100%;height:100%;border:none;outline:none;background:transparent;text-align:center;cursor:pointer;font-size:13px;color:#000;';
	                var opts13 = [loginUserLanguageResource.PRTFSrc1, loginUserLanguageResource.PRTFSrc2];
	                opts13.forEach(function(opt) {
	                    var o = document.createElement('option');
	                    o.value = opt; o.text = opt;
	                    if (opt === instance.getData()[13][2]) o.selected = true;
	                    select13.appendChild(o);
	                });
	                select13.onchange = function() { instance.setValueFromCoords(2, 13, this.value, true); };
	                select13.onmousedown = function(e) { e.stopPropagation(); };
	                cell13.appendChild(select13);
	            }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateAndLoadDeviceDiagramFilteringTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (deviceDiagramFilteringJspreadsheetHelper != null) {
        deviceDiagramFilteringJspreadsheetHelper.destroy();
        deviceDiagramFilteringJspreadsheetHelper = null;
    }
    
    if (Ext.getCmp("DeviceDiagramFilteringInfoPanel_Id") != undefined) {
        Ext.getCmp("DeviceDiagramFilteringInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();    
    }
    
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getDiagramFilteringDataInfo',
        success: function (response) {
            if (Ext.getCmp("DeviceDiagramFilteringInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceDiagramFilteringInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 40; i++) data.push({});
            }
            
            deviceDiagramFilteringJspreadsheetHelper = DeviceDiagramFilteringJspreadsheetHelper.createNew("DeviceDiagramFilteringInfoTableDiv_id");
            deviceDiagramFilteringJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("DeviceDiagramFilteringInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceDiagramFilteringInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId
        }
    });
}

var DeviceDiagramFilteringJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 对应原 Handsontable 的 6 列
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus || ''     // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        // 提供给保存逻辑获取数据
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 按比例铺满可见列（第 1 列和第 2 列）
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 1; c <= 2; c++) { // 只处理可见列
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 只有第 2 列在编辑模式下才白底，其他全是灰底
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.value, width: 150, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: 'Downlink', width: 0, readOnly: true },
	                        { type: 'hidden', title: 'Uplink', width: 0, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col !== 2) return { readOnly: true }; // 仅第 2 列可编辑
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspDiagram').on('mouseover.jspDiagram', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateAndLoadDeviceSceneModelInfoTable(deviceId, deviceName, calculateType, isNew) {
    if (deviceSceneModelInfoJspreadsheetHelper != null) {
        deviceSceneModelInfoJspreadsheetHelper.destroy();
        deviceSceneModelInfoJspreadsheetHelper = null;
    }
    
    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getSceneModelList',
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            if (!isNotVal(deviceName)) {
                deviceName = '';
            }
            
            if (deviceSceneModelInfoJspreadsheetHelper == null) {
                deviceSceneModelInfoJspreadsheetHelper = DeviceSceneModelInfoJspreadsheetHelper.createNew("DeviceSceneModelTableDiv_id");
            }
            
            // 直接使用后台返回的数据
            deviceSceneModelInfoJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () {
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId,
            orgId: leftOrg_Id
        }
    });
}

var DeviceSceneModelInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 将对象转为二维数组，0: radio, 1: 序号, 2: 名称, 3: 隐藏的modelId
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, 
	                    row.id || '',        
	                    row.name || '',      
	                    row.modelId || ''    
	                ];
	            });
	        };

	        // 供外部保存使用
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 自适应铺满：固定第一、二列，剩余按比例
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedColIndexes = [0, 1]; 
	                var visibleColsToScale = [];
	                var totalScaleBaseWidth = 0;
	                var fixedWidthsTotal = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    
	                    var baseW = cols[i].width || 100;
	                    
	                    if (fixedColIndexes.indexOf(i) > -1) {
	                        fixedWidthsTotal += baseW;
	                        instance.setWidth(i, baseW); 
	                    } else {
	                        visibleColsToScale.push({ index: i, baseWidth: baseW });
	                        totalScaleBaseWidth += baseW;
	                    }
	                }
	                
	                var availableWidth = containerWidth - 5 - fixedWidthsTotal;
	                if (availableWidth <= 0 || totalScaleBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleColsToScale.length; j++) {
	                    var item = visibleColsToScale[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalScaleBaseWidth));
	                    
	                    if (j === visibleColsToScale.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) { // 只处理可见列
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        var isEditable = (editFlag === 1 && c === 0);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        // 使用原生 radio 类型
	                        { type: 'radio', title: ' ', width: 40, readOnly: !isEdit },
	                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.sceneModel, width: 200, readOnly: true },
	                        { type: 'hidden', title: 'idHidden', width: 0, readOnly: true } // 隐藏的 modelId
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col > 0) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspScene').on('mouseover.jspScene', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateAndLoadDeviceSystemParameterTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (deviceSystemParameterJspreadsheetHelper != null) {
        deviceSystemParameterJspreadsheetHelper.destroy();
        deviceSystemParameterJspreadsheetHelper = null;
    }
    if (Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id") != undefined) {
        Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();    
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getSystemParameterInfo',
        success: function (response) {
            if (Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            if (deviceSystemParameterJspreadsheetHelper == null) {
                deviceSystemParameterJspreadsheetHelper = DeviceSystemParameterJspreadsheetHelper.createNew("DeviceSystemParameterConfigurationInfoTableDiv_id");
            }
            
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 40; i++) data.push({});
            }
            
            deviceSystemParameterJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceSystemParameterConfigurationInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId
        }
    });
}

var DeviceSystemParameterJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus || ''     // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 基于 type 动态判断铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    // 使用 type 来判定可见性
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 10; // 留点余量
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字、灰底及上行状态比对
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][2];
	                    for (var c = 0; c < 6; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态比对着色逻辑 (列 5)
	                        if (c === 5) {
	                            var statusValue = d[r][5];
	                            if (isNotVal(statusValue)) {
	                                if (statusValue === loginUserLanguageResource.uplinkFailed || statusValue === loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    if (isNumber(itemValue) && isNumber(statusValue)) {
	                                        if (parseFloat(itemValue) != parseFloat(statusValue)) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    } else {
	                                        if (itemValue != statusValue) {
	                                            el.style.backgroundColor = '#f09614';
	                                        } else {
	                                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                        }
	                                    }
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        // 其他列普通置灰
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.value, width: 150, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 150, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.uplinkStatus, width: 150, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col !== 2) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspSysParam').on('mouseover.jspSysParam', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateAndLoadDevicePumpingUnitPTFTable() {
    if (devicePumpingUnitPRTFJspreadsheetHelper != null) {
        devicePumpingUnitPRTFJspreadsheetHelper.destroy();
        devicePumpingUnitPRTFJspreadsheetHelper = null;
    }
    
    var manufacturer = '';
    var model = '';
    var stroke = '';
    
    // 抽油机信息表已改造为 Jspreadsheet：值列 col2，厂家/型号/冲程在 y=1/2/3
    if (typeof pumpingInfoJspreadsheetHelper !== 'undefined' && pumpingInfoJspreadsheetHelper != null && pumpingInfoJspreadsheetHelper.sheet) {
        manufacturer = pumpingInfoJspreadsheetHelper.sheet.getValueFromCoords(2, 1) || '';
        model = pumpingInfoJspreadsheetHelper.sheet.getValueFromCoords(2, 2) || '';
        stroke = pumpingInfoJspreadsheetHelper.sheet.getValueFromCoords(2, 3) || '';
    }

    if (Ext.getCmp("DevicePumpingUnitPRTFPanel_Id") != undefined) {
        Ext.getCmp("DevicePumpingUnitPRTFPanel_Id").el.mask(loginUserLanguageResource.loadingData || '加载中...').show();
    }

    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getDevicePumpingPRTFData',
        success: function (response) {
            if (Ext.getCmp("DevicePumpingUnitPRTFPanel_Id") != undefined) {
                Ext.getCmp("DevicePumpingUnitPRTFPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            // 保证有默认空行，防止高度塌陷
            var data = result.totalRoot;
            if (!data || data.length === 0) {
                data = [];
                for (var i = 0; i < 30; i++) data.push({});
            }

            if (devicePumpingUnitPRTFJspreadsheetHelper == null) {
                devicePumpingUnitPRTFJspreadsheetHelper = DevicePumpingUnitPRTFJspreadsheetHelper.createNew("DevicePumpingUnitPRTFTableDiv_id");
            }
            
            // 由于 Helper 里已经处理了 createTable 和 setData 的逻辑，这里直接调用
            if (devicePumpingUnitPRTFJspreadsheetHelper.sheet == null) {
                devicePumpingUnitPRTFJspreadsheetHelper.createTable(data);
            } else {
                devicePumpingUnitPRTFJspreadsheetHelper.sheet.setData(devicePumpingUnitPRTFJspreadsheetHelper.to2DArray(data));
                // 数据更新后需要重新渲染样式
                devicePumpingUnitPRTFJspreadsheetHelper.applyReadOnlyStyles();
            }
        },
        failure: function () {
            if (Ext.getCmp("DevicePumpingUnitPRTFPanel_Id") != undefined) {
                Ext.getCmp("DevicePumpingUnitPRTFPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            manufacturer: manufacturer,
            model: model,
            stroke: stroke
        }
    });
}

var DevicePumpingUnitPRTFJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 将 JSON 数据转换为二维数组，严格按照列顺序
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.CrankAngle !== undefined && row.CrankAngle !== null ? row.CrankAngle : '',
	                    row.CrankAngleDownlinkStatus || '',
	                    row.CrankAngleUplinkStatus || '',
	                    row.PR !== undefined && row.PR !== null ? row.PR : '',
	                    row.PRDownlinkStatus || '',
	                    row.PRUplinkStatus || '',
	                    row.TF !== undefined && row.TF !== null ? row.TF : '',
	                    row.TFDownlinkStatus || '',
	                    row.TFUplinkStatus || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                //扣除行号和滚动条
	                var availableWidth = containerWidth - 50 - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 9; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        // 全表强制黑字 + 灰底
	                        el.style.setProperty('color', '#000000', 'important');
	                        el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态的比对着色
	                        var itemValue = '';
	                        if (c === 2) itemValue = d[r][0];      
	                        else if (c === 5) itemValue = d[r][3]; 
	                        else if (c === 8) itemValue = d[r][6]; 

	                        if (c === 2 || c === 5 || c === 8) {
	                            var statusValue = d[r][c];
	                            if (isNotVal(statusValue)) {
	                                if (statusValue === loginUserLanguageResource.uplinkFailed || statusValue === loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    if (isNumber(itemValue) && isNumber(statusValue)) {
	                                        isMatch = (parseFloat(itemValue) == parseFloat(statusValue));
	                                    } else {
	                                        isMatch = (itemValue == statusValue);
	                                    }
	                                    
	                                    if (!isMatch) {
	                                        el.style.backgroundColor = '#f09614';
	                                    }
	                                }
	                            }
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                columnHeaderHeight: [30],
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'text', title: loginUserLanguageResource.crankAngle + '(°)', width: 150, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.pumpingUnitPR + '(%)', width: 150, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.pumpingUnitTF + '(m)', width: 150, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    // 全表只读
	                    cells: function (cell, col, row, prop) {
	                        return { readOnly: true }; 
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreatePumpingUnitDetailedInformationTable() {
    if (devicePumpingUnitDetailedInformationJspreadsheetHelper != null) {
        devicePumpingUnitDetailedInformationJspreadsheetHelper.destroy();
        devicePumpingUnitDetailedInformationJspreadsheetHelper = null;
    }
    
    var manufacturer = '';
    var model = '';
    if (pumpingInfoJspreadsheetHelper != null && pumpingInfoJspreadsheetHelper.sheet != null) {
        manufacturer = pumpingInfoJspreadsheetHelper.sheet.getValueFromCoords(2, 1) || '';
        model = pumpingInfoJspreadsheetHelper.sheet.getValueFromCoords(2, 2) || '';
    }
    
    if (Ext.getCmp("DevicePumpingUnitDetailedInformationPanel_Id") != undefined) {
        Ext.getCmp("DevicePumpingUnitDetailedInformationPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getPumpingUnitDetailsInfo',
        success: function (response) {
            if (Ext.getCmp("DevicePumpingUnitDetailedInformationPanel_Id") != undefined) {
                Ext.getCmp("DevicePumpingUnitDetailedInformationPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            var data = result.totalRoot;
            if (!data || data.length === 0) {
                data = [];
                for (var i = 0; i < 20; i++) data.push({});
            }

            if (devicePumpingUnitDetailedInformationJspreadsheetHelper == null) {
                devicePumpingUnitDetailedInformationJspreadsheetHelper = DevicePumpingUnitDetailedInformationJspreadsheetHelper.createNew("DevicePumpingUnitDetailedInformationTableDiv_id");
            }
            
            if (devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet == null) {
                devicePumpingUnitDetailedInformationJspreadsheetHelper.createTable(data);
            } else {
                devicePumpingUnitDetailedInformationJspreadsheetHelper.sheet.setData(devicePumpingUnitDetailedInformationJspreadsheetHelper.to2DArray(data));
                devicePumpingUnitDetailedInformationJspreadsheetHelper.applyReadOnlyStyles();
            }
        },
        failure: function () {
            if (Ext.getCmp("DevicePumpingUnitDetailedInformationPanel_Id") != undefined) {
                Ext.getCmp("DevicePumpingUnitDetailedInformationPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            manufacturer: manufacturer,
            model: model
        }
    });
}

var DevicePumpingUnitDetailedInformationJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemName || '',        // 1: 变量名称 (显示)
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 2: 值 (显示)
	                    row.itemCode || '',        // 3: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 4: 下行状态 (隐藏)
	                    row.uplinkStatus !== undefined && row.uplinkStatus !== null ? row.uplinkStatus : '' // 5: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 50 - 5;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][2]; // 值
	                    var uplinkStatus = d[r][5]; // 上行状态
	                    
	                    for (var c = 0; c < 6; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        // 强制黑字灰底
	                        el.style.setProperty('color', '#000000', 'important');
	                        el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态比对
	                        if (c === 5) {
	                            if (isNotVal(uplinkStatus)) {
	                                if (uplinkStatus === loginUserLanguageResource.uplinkFailed || uplinkStatus === loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    if (isNumber(itemValue) && isNumber(uplinkStatus)) {
	                                        isMatch = (parseFloat(itemValue) === parseFloat(uplinkStatus));
	                                    } else {
	                                        isMatch = (itemValue == uplinkStatus);
	                                    }
	                                    
	                                    if (!isMatch) {
	                                        el.style.backgroundColor = '#f09614';
	                                    }
	                                }
	                            }
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                columnHeaderHeight: [30],
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 150, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.value, width: 150, readOnly: true },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.uplinkStatus, width: 100, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    // 全表只读
	                    cells: function (cell, col, row, prop) {
	                        return { readOnly: true }; 
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateAndLoadDeviceIntelligentFrequencyConversionTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (deviceIntelligentFrequencyConversionJspreadsheetHelper != null) {
        deviceIntelligentFrequencyConversionJspreadsheetHelper.destroy();
        deviceIntelligentFrequencyConversionJspreadsheetHelper = null;
    }    
    if (Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id") != undefined) {
        Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getIntelligentFrequencyConversionInfo',
        success: function (response) {
            if (Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            if (deviceIntelligentFrequencyConversionJspreadsheetHelper == null) {
                deviceIntelligentFrequencyConversionJspreadsheetHelper = DeviceIntelligentFrequencyConversionJspreadsheetHelper.createNew("DeviceIntelligentFrequencyConversionInfoTableDiv_id");
            }
            
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 42; i++) data.push({});
            }
            
            deviceIntelligentFrequencyConversionJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId
        }
    });
}

var DeviceIntelligentFrequencyConversionJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemClasses || '',     // 1: 类别1 (合并)
	                    row.itemClasses2 || '',    // 2: 类别2 (合并)
	                    row.itemName || '',        // 3: 名称
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '', // 4: 值 (混合类型)
	                    row.itemCode || '',        // 5: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 6: 下行状态 (隐藏)
	                    row.uplinkStatus !== undefined && row.uplinkStatus !== null ? row.uplinkStatus : '' // 7: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 10;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][4];
	                    var uplinkStatus = d[r][7];
	                    var isValCheckbox = (r === 0 || r === 9 || r >= 14);
	                    
	                    for (var c = 0; c < 8; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        if (c === 7) {
	                            if (isNotVal(uplinkStatus)) {
	                                if (uplinkStatus === loginUserLanguageResource.uplinkFailed || uplinkStatus === loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    if (isValCheckbox) {
	                                        var v1 = (itemValue == 1 || itemValue == '1' || itemValue === true);
	                                        var v2 = (uplinkStatus == 1 || uplinkStatus == '1' || uplinkStatus === true || uplinkStatus === 'true');
	                                        var v1_f = (itemValue == 0 || itemValue == '0' || itemValue === false);
	                                        var v2_f = (uplinkStatus == 0 || uplinkStatus == '0' || uplinkStatus === false || uplinkStatus === 'false');
	                                        isMatch = (v1 && v2) || (v1_f && v2_f);
	                                    } else {
	                                        if (isNumber(itemValue) && isNumber(uplinkStatus)) {
	                                            isMatch = (parseFloat(itemValue) === parseFloat(uplinkStatus));
	                                        } else {
	                                            isMatch = (itemValue == uplinkStatus);
	                                        }
	                                    }
	                                    el.style.backgroundColor = isMatch ? 'rgb(245, 245, 245)' : '#f09614';
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        if (c === 4) {
	                            var isEditable = (editFlag === 1);
	                            if (!isEditable) {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            } else {
	                                el.style.backgroundColor = '';
	                            }
	                        } else {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    try {
	                        worksheet.setMerge('B1', 1, 9);   
	                        worksheet.setMerge('B10', 1, 5);  
	                        worksheet.setMerge('B15', 1, 28); 
	                        
	                        worksheet.setMerge('C1', 2, 1);   
	                        worksheet.setMerge('C2', 1, 4);   
	                        worksheet.setMerge('C6', 1, 4);   
	                        worksheet.setMerge('C10', 2, 1);  
	                        worksheet.setMerge('C11', 1, 4);  
	                        for (var r = 15; r <= 42; r++) {
	                            worksheet.setMerge('C' + r, 2, 1);
	                        }
	                    } catch(e) {}
	                    
	                    try { worksheet.updateSelectionFromCoords(0, 0, 0, 0); } catch(e) {}
	                    
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 100, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 100, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.value, 
	                            width: 150, 
	                            readOnly: !isEdit,
	                            render: function(td, value, x, y, worksheet) {
	                                var isValCheckbox = (y === 0 || y === 9 || y >= 14);
	                                if (isValCheckbox) {
	                                    td.innerHTML = '';
	                                    td.style.textAlign = 'center';
	                                    // 清空 padding 让居中更精准
	                                    td.style.padding = '0';
	                                    var checkbox = document.createElement('input');
	                                    checkbox.type = 'checkbox';
	                                    checkbox.disabled = !isEdit;
	                                    checkbox.checked = (value == 1 || value === true || value === 'true');
	                                    
	                                    //强制设置宽高并垂直居中，取消 marginTop
	                                    checkbox.style.width = '12px';
	                                    checkbox.style.height = '12px';
	                                    checkbox.style.margin = '0';
	                                    checkbox.style.verticalAlign = 'middle';
	                                    checkbox.style.cursor = isEdit ? 'pointer' : 'default';
	                                    
	                                    checkbox.onclick = function() {
	                                        worksheet.setValueFromCoords(4, y, this.checked ? 1 : 0, true);
	                                    };
	                                    td.appendChild(checkbox);
	                                } else {
	                                    td.innerHTML = value == null ? '' : value;
	                                    td.style.textAlign = 'center';
	                                }
	                            }
	                        },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 150, readOnly: true },
	                        { 
	                            type: 'hidden', 
	                            title: loginUserLanguageResource.uplinkStatus, 
	                            width: 150, 
	                            readOnly: true,
	                            render: function(td, value, x, y, worksheet) {
	                                var isValCheckbox = (y === 0 || y === 9 || y >= 14);
	                                if (isValCheckbox && value !== loginUserLanguageResource.uplinkFailed && value !== loginUserLanguageResource.noUplink && value !== '') {
	                                    td.innerHTML = '';
	                                    td.style.textAlign = 'center';
	                                    td.style.padding = '0';
	                                    var checkbox = document.createElement('input');
	                                    checkbox.type = 'checkbox';
	                                    checkbox.disabled = true; 
	                                    checkbox.checked = (value == 1 || value == '1' || value === true || value === 'true');
	                                    
	                                    //行状态的只读框同样设置
	                                    checkbox.style.width = '12px';
	                                    checkbox.style.height = '12px';
	                                    checkbox.style.margin = '0';
	                                    checkbox.style.verticalAlign = 'middle';
	                                    
	                                    td.appendChild(checkbox);
	                                } else {
	                                    td.innerHTML = value == null ? '' : value;
	                                    td.style.textAlign = 'center';
	                                }
	                            }
	                        }
	                    ],
	                    defaultRowHeight: 23, // 【核心修复】加回默认行高限制
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col === 4 && (row === 0 || row === 9 || row >= 14)) {
	                            return { readOnly: true };
	                        }
	                        return { readOnly: true };
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateAndLoadDeviceInterlockProtectionTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (deviceInterlockProtectionJspreadsheetHelper != null) {
        deviceInterlockProtectionJspreadsheetHelper.destroy();
        deviceInterlockProtectionJspreadsheetHelper = null;
    }    
    if (Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id") != undefined) {
        Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getInterlockProtectionInfo',
        success: function (response) {
            if (Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            if (deviceInterlockProtectionJspreadsheetHelper == null) {
                deviceInterlockProtectionJspreadsheetHelper = DeviceInterlockProtectionJspreadsheetHelper.createNew("DeviceInterlockProtectionInfoTableDiv_id");
            }
            
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 40; i++) data.push({});
            }
            
            deviceInterlockProtectionJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId
        }
    });
}

var DeviceInterlockProtectionJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',              // 0: id (隐藏)
	                    row.itemClasses || '',     // 1: 类别 (合并)
	                    row.itemName || '',        // 2: 名称
	                    row.itemValue ? 1 : 0,     // 3: 值 (checkbox)
	                    row.itemCode || '',        // 4: 编码 (隐藏)
	                    row.downlinkStatus || '',  // 5: 下行状态 (隐藏)
	                    row.uplinkStatus !== undefined && row.uplinkStatus !== null ? row.uplinkStatus : '' // 6: 上行状态 (隐藏)
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) {
	                    containerWidth = container.parentNode.clientWidth;
	                } else if (container) {
	                    containerWidth = container.clientWidth;
	                }
	            }
	            if (!containerWidth) return;

	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 10;
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    var itemValue = d[r][3]; // checkbox 的值 (1/0)
	                    var uplinkStatus = d[r][6];
	                    
	                    for (var c = 0; c < 7; c++) { 
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 上行状态比对
	                        if (c === 6) {
	                            if (isNotVal(uplinkStatus)) {
	                                if (uplinkStatus === loginUserLanguageResource.uplinkFailed || uplinkStatus === loginUserLanguageResource.noUplink) {
	                                    el.style.backgroundColor = 'rgb(245, 245, 245)';
	                                } else {
	                                    var isMatch = false;
	                                    var v1 = (itemValue == 1 || itemValue == '1' || itemValue === true);
	                                    var v2 = (uplinkStatus == 1 || uplinkStatus == '1' || uplinkStatus === true || uplinkStatus === 'true');
	                                    var v1_f = (itemValue == 0 || itemValue == '0' || itemValue === false);
	                                    var v2_f = (uplinkStatus == 0 || uplinkStatus == '0' || uplinkStatus === false || uplinkStatus === 'false');

	                                    if ((v1 && v2) || (v1_f && v2_f)) {
	                                        isMatch = true;
	                                    }
	                                    el.style.backgroundColor = isMatch ? 'rgb(245, 245, 245)' : '#f09614';
	                                }
	                            } else {
	                                el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            }
	                            continue;
	                        }

	                        // 其他列着色
	                        var isEditable = (editFlag === 1 && c === 3);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    var worksheet = worksheets[0];
	                    
	                    //使用 setMerge API 动态合并
	                    // B1:C1 是表头合并（跨越2列）
	                    try { worksheet.setMerge('B1', 2, 1); } catch(e) {}
	                    
	                    // B2:B29 是纵向合并（从第2行开始，跨越28行）
	                    try { worksheet.setMerge('B2', 1, 28); } catch(e) {}
	                    
	                    helper.resizeColumnsToFit(worksheet, element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                    
	                    try { 
	                        worksheet.updateSelectionFromCoords(0, 0, 0, 0); 
	                    } catch(e) {}
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.name, width: 100, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true },
	                        { type: 'checkbox', title: loginUserLanguageResource.value, width: 50, readOnly: !isEdit },
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true },
	                        { type: 'hidden', title: loginUserLanguageResource.downlinkStatus, width: 100, readOnly: true },
	                        { 
	                            type: 'hidden', 
	                            title: loginUserLanguageResource.uplinkStatus, 
	                            width: 100, 
	                            readOnly: true,
	                            render: function(td, value, x, y, worksheet) {
	                                if (value === loginUserLanguageResource.uplinkFailed || value === loginUserLanguageResource.noUplink || value === '') {
	                                    td.innerHTML = value || '';
	                                    td.style.textAlign = 'center';
	                                    return;
	                                }
	                                
	                                td.innerHTML = '';
	                                td.style.textAlign = 'center';
	                                var checkbox = document.createElement('input');
	                                checkbox.type = 'checkbox';
	                                checkbox.disabled = true; 
	                                checkbox.checked = (value == 1 || value == '1' || value === true || value === 'true');
	                                checkbox.style.marginTop = '4px';
	                                checkbox.style.cursor = 'default';
	                                td.appendChild(checkbox);
	                            }
	                        }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col !== 3) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateAndLoadCBMParametersTable(deviceId, deviceName, applicationScenarios, isNew) {
    if (deviceCBMParametersInfoJspreadsheetHelper != null) {
        deviceCBMParametersInfoJspreadsheetHelper.destroy();
        deviceCBMParametersInfoJspreadsheetHelper = null;
    }

    if (Ext.getCmp("DeviceCBMParametersInfoPanel_Id") != undefined) {
        Ext.getCmp("DeviceCBMParametersInfoPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getDeviceCBMParametersInfo',
        success: function (response) {
            if (Ext.getCmp("DeviceCBMParametersInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceCBMParametersInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            // 如果后台数据为 0 行，补 40 行空数据
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 40; i++) data.push({});
            }
            
            deviceCBMParametersInfoJspreadsheetHelper = DeviceCBMParametersInfoJspreadsheetHelper.createNew("DeviceCBMParametersInfoTableDiv_id");
            deviceCBMParametersInfoJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("DeviceCBMParametersInfoPanel_Id") != undefined) {
                Ext.getCmp("DeviceCBMParametersInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId
        }
    });
}

var DeviceCBMParametersInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        // 按照原 Handsontable 的字段映射转换为二维数组
	        // 0: id, 1: itemName, 2: itemValue, 3: itemCode
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '',
	                    row.itemName || '',
	                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '',
	                    row.itemCode || ''
	                ];
	            });
	        };

	        // 提供给外部保存使用
	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData();
	        };

	        // 铺满：按 1:1 或实际比例分配剩余的可见列（第 1 列和第 2 列）
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
	                    var baseW = cols[i].width || 100;
	                    visibleCols.push({ index: i, baseWidth: baseW });
	                    totalBaseWidth += baseW;
	                }
	                
	                var availableWidth = containerWidth - 5; 
	                if (availableWidth <= 0 || totalBaseWidth <= 0) return;
	                
	                var allocatedWidth = 0;
	                for (var j = 0; j < visibleCols.length; j++) {
	                    var item = visibleCols[j];
	                    var newWidth = Math.floor(availableWidth * (item.baseWidth / totalBaseWidth));
	                    
	                    if (j === visibleCols.length - 1) {
	                        newWidth = availableWidth - allocatedWidth;
	                    } else {
	                        allocatedWidth += newWidth;
	                    }
	                    instance.setWidth(item.index, newWidth);
	                }
	            }, 50);
	        };

	        // 强制黑字 + 灰底
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 1; c <= 2; c++) { // 只处理两列可见
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                        
	                        // 判断是否可编辑，只有编辑模式下第二列可编辑
	                        var isEditable = (editFlag === 1 && c === 2);
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            
	            var sheetData = helper.to2DArray(data);
	            var editFlag = parseInt(Ext.getCmp("DeviceManagerModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () {
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: 'ID', width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.value, width: 200, readOnly: !isEdit }, // 只有编辑模式下可编辑
	                        { type: 'hidden', title: 'Code', width: 0, readOnly: true }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col !== 2) return { readOnly: true }; // 只有第二列允许编辑
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // Tooltip
	            $(element).off('mouseover.jspCBM').on('mouseover.jspCBM', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y) || x === 0) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};


function deviceIntelligentFrequencyConversionDataDownlink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}
		
		var frequencyConversionData={};
		if (deviceIntelligentFrequencyConversionJspreadsheetHelper != null && deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet != undefined) {
	        //直接从 Jspreadsheet 获取数据
	        var frequencyConversionHandsontableData = deviceIntelligentFrequencyConversionJspreadsheetHelper.getData();
        	frequencyConversionData.FullnessCoefficientModel={};
        	frequencyConversionData.FullnessCoefficientModel.Enable=frequencyConversionHandsontableData[0][4]?1:0;
        	
        	frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling={};
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[1][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FullnessCoefficientLimit=parseFloat(frequencyConversionHandsontableData[1][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[2][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.FrequencyUpperLimit=parseFloat(frequencyConversionHandsontableData[2][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[3][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StepSize=parseFloat(frequencyConversionHandsontableData[3][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[4][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyUpscaling.StabilityDuration=parseFloat(frequencyConversionHandsontableData[4][4]);
    		}
        	
        	frequencyConversionData.FullnessCoefficientModel.FrequencyReduction={};
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[5][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FullnessCoefficientLimit=parseFloat(frequencyConversionHandsontableData[5][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[6][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.FrequencyLowerLimit=parseFloat(frequencyConversionHandsontableData[6][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[7][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StepSize=parseFloat(frequencyConversionHandsontableData[7][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[8][4]))){
        		frequencyConversionData.FullnessCoefficientModel.FrequencyReduction.StabilityDuration=parseFloat(frequencyConversionHandsontableData[8][4]);
    		}
        	
        	frequencyConversionData.RodStressModel={};
        	frequencyConversionData.RodStressModel.Enable=frequencyConversionHandsontableData[9][4]?1:0;
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[10][4]))){
        		frequencyConversionData.RodStressModel.MaxRodStressRatio=parseFloat(frequencyConversionHandsontableData[10][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[11][4]))){
        		frequencyConversionData.RodStressModel.RodStressRangeRatio=parseFloat(frequencyConversionHandsontableData[11][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[12][4]))){
        		frequencyConversionData.RodStressModel.FrequencyLowerLimit=parseFloat(frequencyConversionHandsontableData[12][4]);
    		}
        	if(isNumber(parseFloat(frequencyConversionHandsontableData[13][4]))){
        		frequencyConversionData.RodStressModel.StepSize=parseFloat(frequencyConversionHandsontableData[13][4]);
    		}
        	
        	frequencyConversionData.FSDiagramWorkTypeEnable={};
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1201=frequencyConversionHandsontableData[14][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1202=frequencyConversionHandsontableData[15][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1203=frequencyConversionHandsontableData[16][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1204=frequencyConversionHandsontableData[17][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1205=frequencyConversionHandsontableData[18][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1206=frequencyConversionHandsontableData[19][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1207=frequencyConversionHandsontableData[20][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1208=frequencyConversionHandsontableData[21][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1209=frequencyConversionHandsontableData[22][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1210=frequencyConversionHandsontableData[23][4]?1:0;
        	
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1212=frequencyConversionHandsontableData[24][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1213=frequencyConversionHandsontableData[25][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1214=frequencyConversionHandsontableData[26][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1215=frequencyConversionHandsontableData[27][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1216=frequencyConversionHandsontableData[28][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1217=frequencyConversionHandsontableData[29][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1218=frequencyConversionHandsontableData[30][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1219=frequencyConversionHandsontableData[31][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1220=frequencyConversionHandsontableData[32][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1221=frequencyConversionHandsontableData[33][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1222=frequencyConversionHandsontableData[34][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1223=frequencyConversionHandsontableData[35][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1224=frequencyConversionHandsontableData[36][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1225=frequencyConversionHandsontableData[37][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1226=frequencyConversionHandsontableData[38][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1227=frequencyConversionHandsontableData[39][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1230=frequencyConversionHandsontableData[40][4]?1:0;
        	frequencyConversionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1232=frequencyConversionHandsontableData[41][4]?1:0;
        	
        	var confirmInfo = loginUserLanguageResource.intelligentFrequencyConversion+'</br>'
				+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
				+loginUserLanguageResource.confirmDownlink;
        	Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
        		if (btn == "yes") {
        			if(Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id")!=undefined){
        				Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
        			}
        			Ext.Ajax.request({
        	            url: context + '/wellInformationManagerController/deviceIntelligentFrequencyConversionDataDownlink',
        	            method: "POST",
        	            params: {
        	            	deviceId: deviceId,
        	            	deviceName: deviceName,
        	            	data:JSON.stringify(frequencyConversionData)
        	            },
        	            success: function (response, action) {
        	            	if(Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id")!=undefined){
        		            	Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").getEl().unmask();
        	    			}
        	            	var result =  Ext.JSON.decode(response.responseText);
        	            	
        	            	if (result.flag == false) {
        	                    Ext.MessageBox.show({
        	                        title: loginUserLanguageResource.tip,
        	                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
        	                        icon: Ext.MessageBox.INFO,
        	                        buttons: Ext.Msg.OK,
        	                        fn: function () {
        	                            window.location.href = context + "/login";
        	                        }
        	                    });
        	                } else if (result.flag == true && result.error == false) {
        	                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
        	                }  else if (result.flag == true && result.error == true) {
        	                	var sheet = deviceIntelligentFrequencyConversionJspreadsheetHelper.sheet;
        	                    
        	                    // 1. 显示下行(6)，隐藏上行(7)
        	                    try { sheet.showColumn(6); sheet.options.columns[6].type = 'text'; } catch(e) {}
        	                    try { sheet.hideColumn(7); sheet.options.columns[7].type = 'hidden'; } catch(e) {}
        	                    
        	                    // 2. 更新数据
        	                    var codeColumnValue = [];
        	                    var allData = sheet.getData();
        	                    for (var i = 0; i < allData.length; i++) {
        	                        codeColumnValue.push(allData[i][5]); // col 5 是 itemCode
        	                    }
        	                    
        	                    for(var i=0; i<codeColumnValue.length; i++){
        	                        for(var j=0; j<result.downStatusList.length; j++){
        	                            if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
        	                                sheet.setValueFromCoords(6, i, result.downStatusList[j].status, true);
        	                                break;
        	                            }
        	                        }
        	                    }
        	                    
        	                    // 3. 重新铺满和着色
        	                    deviceIntelligentFrequencyConversionJspreadsheetHelper.resizeColumnsToFit(sheet);
        	                    deviceIntelligentFrequencyConversionJspreadsheetHelper.applyReadOnlyStyles();
        	                } 
        	            },
        	            failure: function () {
        	            	if(Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id")!=undefined){
        		            	Ext.getCmp("DeviceIntelligentFrequencyConversionInfoPanel_Id").getEl().unmask();
        	    			}
        	                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
        	            }
        	        });
        		}
        	});
        }
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function deviceInterlockProtectionDataDownlink(){
	var deviceInfoHandsontableData=deviceInfoHandsontableHelper.hot.getData();
	if(deviceInfoHandsontableData.length>0){
		var DeviceSelectRow= Ext.getCmp("DeviceSelectRow_Id").getValue();
		var deviceId=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'id');
		var deviceName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'deviceName');
		var applicationScenariosName=deviceInfoHandsontableHelper.hot.getDataAtRowProp(DeviceSelectRow,'applicationScenariosName');
		var applicationScenarios=0;
		if(applicationScenariosName==loginUserLanguageResource.applicationScenarios1){
			applicationScenarios=1;
		}else if(applicationScenariosName==loginUserLanguageResource.applicationScenarios2){
			applicationScenarios=2;
		}
		
		var interlockProtectionData={};
		if(deviceInterlockProtectionJspreadsheetHelper != null && deviceInterlockProtectionJspreadsheetHelper.sheet != undefined){
			var interlockProtectionHandsontableData = deviceInterlockProtectionJspreadsheetHelper.getData();
        	interlockProtectionData.Enable=interlockProtectionHandsontableData[0][3]?1:0;
        	
        	interlockProtectionData.FSDiagramWorkTypeEnable={};
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1201=interlockProtectionHandsontableData[1][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1202=interlockProtectionHandsontableData[2][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1203=interlockProtectionHandsontableData[3][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1204=interlockProtectionHandsontableData[4][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1205=interlockProtectionHandsontableData[5][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1206=interlockProtectionHandsontableData[6][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1207=interlockProtectionHandsontableData[7][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1208=interlockProtectionHandsontableData[8][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1209=interlockProtectionHandsontableData[9][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1210=interlockProtectionHandsontableData[10][3]?1:0;
        	
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1212=interlockProtectionHandsontableData[11][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1213=interlockProtectionHandsontableData[12][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1214=interlockProtectionHandsontableData[13][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1215=interlockProtectionHandsontableData[14][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1216=interlockProtectionHandsontableData[15][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1217=interlockProtectionHandsontableData[16][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1218=interlockProtectionHandsontableData[17][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1219=interlockProtectionHandsontableData[18][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1220=interlockProtectionHandsontableData[19][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1221=interlockProtectionHandsontableData[20][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1222=interlockProtectionHandsontableData[21][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1223=interlockProtectionHandsontableData[22][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1224=interlockProtectionHandsontableData[23][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1225=interlockProtectionHandsontableData[24][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1226=interlockProtectionHandsontableData[25][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1227=interlockProtectionHandsontableData[26][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1230=interlockProtectionHandsontableData[27][3]?1:0;
        	interlockProtectionData.FSDiagramWorkTypeEnable.FSDiagramWorkType1232=interlockProtectionHandsontableData[28][3]?1:0;
        	
        	var confirmInfo = loginUserLanguageResource.interlockProtection+'</br>'
				+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
				+loginUserLanguageResource.confirmDownlink;
        	Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
        		if (btn == "yes") {
        			if(Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id")!=undefined){
        				Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
        			}
        			Ext.Ajax.request({
        	            url: context + '/wellInformationManagerController/deviceInterlockProtectionDataDownlink',
        	            method: "POST",
        	            params: {
        	            	deviceId: deviceId,
        	            	deviceName: deviceName,
        	            	data:JSON.stringify(interlockProtectionData)
        	            },
        	            success: function (response, action) {
        	            	if(Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id")!=undefined){
        		            	Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").getEl().unmask();
        	    			}
        	            	var result =  Ext.JSON.decode(response.responseText);
        	            	
        	            	if (result.flag == false) {
        	                    Ext.MessageBox.show({
        	                        title: loginUserLanguageResource.tip,
        	                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
        	                        icon: Ext.MessageBox.INFO,
        	                        buttons: Ext.Msg.OK,
        	                        fn: function () {
        	                            window.location.href = context + "/login";
        	                        }
        	                    });
        	                } else if (result.flag == true && result.error == false) {
        	                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
        	                }  else if (result.flag == true && result.error == true) {
        	                	var sheet = deviceInterlockProtectionJspreadsheetHelper.sheet;
        	                    
        	                    // 1. 显示第 5 列（下行），隐藏第 6 列（上行），并同步 type
        	                    try { 
        	                        sheet.showColumn(5); 
        	                        sheet.options.columns[5].type = 'text'; 
        	                    } catch(e) {}
        	                    try { 
        	                        sheet.hideColumn(6); 
        	                        sheet.options.columns[6].type = 'hidden'; 
        	                    } catch(e) {}
        	                    
        	                    // 2. 更新单元格状态
        	                    var codeColumnValue = [];
        	                    var allData = sheet.getData();
        	                    for (var i = 0; i < allData.length; i++) {
        	                        codeColumnValue.push(allData[i][4]); // 第4列是itemCode
        	                    }
        	                    
        	                    for(var i=0; i<codeColumnValue.length; i++){
        	                        for(var j=0; j<result.downStatusList.length; j++){
        	                            if(result.downStatusList[j].key.toUpperCase() == codeColumnValue[i].toUpperCase()){
        	                                sheet.setValueFromCoords(5, i, result.downStatusList[j].status, true);
        	                                break;
        	                            }
        	                        }
        	                    }
        	                    
        	                    // 3. 重新铺满和渲染
        	                    deviceInterlockProtectionJspreadsheetHelper.resizeColumnsToFit(sheet);
        	                    deviceInterlockProtectionJspreadsheetHelper.applyReadOnlyStyles();
        	                } 
        	            },
        	            failure: function () {
        	            	if(Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id")!=undefined){
        		            	Ext.getCmp("DeviceInterlockProtectionInfoPanel_Id").getEl().unmask();
        	    			}
        	                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
        	            }
        	        });
        		}
        	});
        }
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	}
}

function getDeviceAdditionalInformationTabIndex(tabId,tabPanelId,tabItems){
	var index=0;
	var tabPanel = Ext.getCmp(tabPanelId);
	var tabsArray = tabPanel.items.items;
	
	var fisrstTabId='';
	var lastTabId='';
	if(tabItems.length>0){
		fisrstTabId=tabItems[0].id;
		if(tabId==fisrstTabId){
			index=0;
		}else{
			for(var i=1;i<tabItems.length;i++){
				if(tabItems[i].id==tabId){
					for(var j=i-1;j>=0;j--){
						if(tabPanel.getComponent(tabItems[j].id)!=undefined){
							lastTabId=tabItems[j].id;
							break;
						}
					}
					break;
				}
			}
			
			for(var i=0;i<tabsArray.length;i++){
				if(tabsArray[i].id==lastTabId){
					index=i+1;
					break;
				}
			}
			
		}
	}
	
	return index;
	
}

function updateDeviceAdditionalInformationTabPaneContent(deviceTabInstanceInfo){
	var tabPanel = Ext.getCmp("DeviceAdditionalInformationTabpanel_Id");
	
	var activeId = tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:'';
	var activeChange=false;
	
	var calculateType=deviceTabInstanceInfo.calculateType==undefined?0:deviceTabInstanceInfo.calculateType;
	var deviceTabInstanceConfig=deviceTabInstanceInfo.config;
	
	var showAdditionalInformationTabPanel=true;
	
	var showAdditionalInformation=false;
	var showAuxiliaryDevice=false;
	var showVideoConfig=false;
	var showCalculateDataConfig=false;
	var DiagramFilteringction=false;
	var showSystemParameterConfig=false;
	var showIntelligentFrequencyConversion=false;
	var showInterlockProtection=false;
	var showDiagramFiltering=false;
	var showSceneModel=false;
	var showCBMParameters=false;
	
	if(deviceTabInstanceConfig!=undefined && deviceTabInstanceConfig.PrimaryDevice!=undefined){
		showAdditionalInformation=deviceTabInstanceConfig.PrimaryDevice.AdditionalInformation!=undefined?deviceTabInstanceConfig.PrimaryDevice.AdditionalInformation:false;
		showAuxiliaryDevice=deviceTabInstanceConfig.PrimaryDevice.AuxiliaryDevice!=undefined?deviceTabInstanceConfig.PrimaryDevice.AuxiliaryDevice:false;
		showVideoConfig=deviceTabInstanceConfig.PrimaryDevice.VideoConfig!=undefined?deviceTabInstanceConfig.PrimaryDevice.VideoConfig:false;
		showCalculateDataConfig=deviceTabInstanceConfig.PrimaryDevice.CalculateDataConfig!=undefined?deviceTabInstanceConfig.PrimaryDevice.CalculateDataConfig:false;
		showFSDiagramConstruction=deviceTabInstanceConfig.PrimaryDevice.FSDiagramConstruction!=undefined?deviceTabInstanceConfig.PrimaryDevice.FSDiagramConstruction:false;
		showSystemParameterConfig=deviceTabInstanceConfig.PrimaryDevice.AdditionalInformation!=undefined?deviceTabInstanceConfig.PrimaryDevice.SystemParameterConfig:false;
		
		showIntelligentFrequencyConversion=deviceTabInstanceConfig.PrimaryDevice.IntelligentFrequencyConversion!=undefined?deviceTabInstanceConfig.PrimaryDevice.IntelligentFrequencyConversion:false;
		showInterlockProtection=deviceTabInstanceConfig.PrimaryDevice.InterlockProtection!=undefined?deviceTabInstanceConfig.PrimaryDevice.InterlockProtection:false;
		showDiagramFiltering=deviceTabInstanceConfig.PrimaryDevice.DiagramFiltering!=undefined?deviceTabInstanceConfig.PrimaryDevice.DiagramFiltering:false;
		
		showSceneModel=deviceTabInstanceConfig.PrimaryDevice.SceneModel!=undefined?deviceTabInstanceConfig.PrimaryDevice.SceneModel:false;
		showCBMParameters=deviceTabInstanceConfig.PrimaryDevice.CBMParameters!=undefined?deviceTabInstanceConfig.PrimaryDevice.CBMParameters:false;
	}
	
	if(calculateType==0){
		showCalculateDataConfig=false;
		showFSDiagramConstruction=false;
		showDiagramFiltering=false;
	}else if(calculateType==2){
		showFSDiagramConstruction=false;
		showDiagramFiltering=false;
	}
	
	if( !(showAdditionalInformation||showAuxiliaryDevice||showVideoConfig||showCalculateDataConfig||showFSDiagramConstruction||showSystemParameterConfig||showSceneModel||showCBMParameters) ){
		showAdditionalInformationTabPanel=false;
	}
	
	if(showAdditionalInformationTabPanel){
		if(tabPanel.hidden){
			tabPanel.show();
		}
		
		
		var DeviceAdditionalInfoPanel = tabPanel.getComponent("DeviceAdditionalInfoPanel_Id");
		if(showAdditionalInformation && DeviceAdditionalInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceAdditionalInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[0]);
		}else if(!showAdditionalInformation && DeviceAdditionalInfoPanel!=undefined){
			tabPanel.remove("DeviceAdditionalInfoPanel_Id");
		}
		
		var DeviceAuxiliaryDevicePanel = tabPanel.getComponent("DeviceAuxiliaryDevicePanel_Id");
		if(showAuxiliaryDevice && DeviceAuxiliaryDevicePanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceAuxiliaryDevicePanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[1]);
		}else if(!showAuxiliaryDevice && DeviceAuxiliaryDevicePanel!=undefined){
			tabPanel.remove("DeviceAuxiliaryDevicePanel_Id");
		}
		
		var DeviceVideoInfoPanel = tabPanel.getComponent("DeviceVideoInfoPanel_Id");
		if(showVideoConfig && DeviceVideoInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceVideoInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[2]);
		}else if(!showVideoConfig && DeviceVideoInfoPanel!=undefined){
			tabPanel.remove("DeviceVideoInfoPanel_Id");
		}
		
		var DeviceCalculateDataInfoPanel = tabPanel.getComponent("DeviceCalculateDataInfoPanel_Id");
		if(showCalculateDataConfig && DeviceCalculateDataInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceCalculateDataInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[3]);
		}else if(!showCalculateDataConfig && DeviceCalculateDataInfoPanel!=undefined){
			tabPanel.remove("DeviceCalculateDataInfoPanel_Id");
		}
		
		var DeviceFSDiagramConstructionInfoPanel = tabPanel.getComponent("DeviceFSDiagramConstructionInfoPanel_Id");
		if(showFSDiagramConstruction && DeviceFSDiagramConstructionInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceFSDiagramConstructionInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[4]);
		}else if(!showFSDiagramConstruction && DeviceFSDiagramConstructionInfoPanel!=undefined){
			tabPanel.remove("DeviceFSDiagramConstructionInfoPanel_Id");
		}
		
		var DeviceSystemParameterConfigurationInfoPanel = tabPanel.getComponent("DeviceSystemParameterConfigurationInfoPanel_Id");
		if(showSystemParameterConfig && DeviceSystemParameterConfigurationInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceSystemParameterConfigurationInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[5]);
		}else if(!showSystemParameterConfig && DeviceSystemParameterConfigurationInfoPanel!=undefined){
			tabPanel.remove("DeviceSystemParameterConfigurationInfoPanel_Id");
		}
		
		var DeviceIntelligentFrequencyConversionInfoPanel = tabPanel.getComponent("DeviceIntelligentFrequencyConversionInfoPanel_Id");
		if(showIntelligentFrequencyConversion && DeviceIntelligentFrequencyConversionInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceIntelligentFrequencyConversionInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[6]);
		}else if(!showIntelligentFrequencyConversion && DeviceIntelligentFrequencyConversionInfoPanel!=undefined){
			tabPanel.remove("DeviceIntelligentFrequencyConversionInfoPanel_Id");
		}
		
		var DeviceInterlockProtectionInfoPanel = tabPanel.getComponent("DeviceInterlockProtectionInfoPanel_Id");
		if(showInterlockProtection && DeviceInterlockProtectionInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceInterlockProtectionInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[7]);
		}else if(!showInterlockProtection && DeviceInterlockProtectionInfoPanel!=undefined){
			tabPanel.remove("DeviceInterlockProtectionInfoPanel_Id");
		}
		
		var DeviceDiagramFilteringInfoPanel = tabPanel.getComponent("DeviceDiagramFilteringInfoPanel_Id");
		if(showDiagramFiltering && DeviceDiagramFilteringInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceDiagramFilteringInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[8]);
		}else if(!showDiagramFiltering && DeviceDiagramFilteringInfoPanel!=undefined){
			tabPanel.remove("DeviceDiagramFilteringInfoPanel_Id");
		}
		
		var DeviceSceneModelInfoPanel = tabPanel.getComponent("DeviceSceneModelInfoPanel_Id");
		if(showSceneModel && DeviceSceneModelInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceSceneModelInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[9]);
		}else if(!showSceneModel && DeviceSceneModelInfoPanel!=undefined){
			tabPanel.remove("DeviceSceneModelInfoPanel_Id");
		}
		
		var DeviceCBMParametersInfoPanel = tabPanel.getComponent("DeviceCBMParametersInfoPanel_Id");
		if(showCBMParameters && DeviceCBMParametersInfoPanel==undefined){
			tabPanel.insert(getDeviceAdditionalInformationTabIndex("DeviceCBMParametersInfoPanel_Id","DeviceAdditionalInformationTabpanel_Id",deviceAdditionalInformationTabPanelItems),deviceAdditionalInformationTabPanelItems[10]);
		}else if(!showCBMParameters && DeviceCBMParametersInfoPanel!=undefined){
			tabPanel.remove("DeviceCBMParametersInfoPanel_Id");
		}
	}else{
		tabPanel.hide();
	}
	
	
	var activeId = tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:'';
	if(activeId=='DeviceIntelligentIntermissiveOilDrawingInfoPanel_Id' || activeId==''){
		tabPanel.setActiveTab(0);
	}
	
	var DeviceCalculateDataInfoPanel = tabPanel.getComponent("DeviceCalculateDataInfoPanel_Id");
	if(DeviceCalculateDataInfoPanel!=undefined){
		var deviceCalculateDataTabPanel=Ext.getCmp("DeviceCalculateDataInfoPanel_Id");
		var pumpingInfoPanel = deviceCalculateDataTabPanel.getComponent("PumpingInfoPanel_Id");
		if(calculateType==1 && pumpingInfoPanel==undefined){
			deviceCalculateDataTabPanel.insert(1,deviceCalculateDataTabPanelItems[1]);
		}else if(calculateType==2 && pumpingInfoPanel!=undefined){
			deviceCalculateDataTabPanel.remove("PumpingInfoPanel_Id");
		}
	}
}

function getDeviceTabInstanceInfo(name){
	var r={};
	Ext.Ajax.request({
		method:'POST',
		url:context + '/operationMaintenanceController/getDeviceTabInstanceConfig',
		async:false,
		success:function(response) {
			r=Ext.JSON.decode(response.responseText);
		},
		params: {
			name:name
		}
	});
	return r;
}