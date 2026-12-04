//var protocolConfigAlarmUnitPropertiesHandsontableHelper=null;
//var protocolAlarmUnitConfigNumItemsHandsontableHelper=null;
//var protocolAlarmUnitConfigSwitchItemsHandsontableHelper=null;
//var protocolAlarmUnitConfigEnumItemsHandsontableHelper=null;
//var protocolAlarmUnitConfigCommStatusItemsHandsontableHelper=null;
//var protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper=null;
//var protocolAlarmUnitConfigRunStatusItemsHandsontableHelper=null;

var protocolConfigAlarmUnitPropertiesJspreadsheetHelper=null;
var protocolAlarmUnitConfigNumItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigEnumItemsJspreadsheetHelper  = null;
var protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = null;
var protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = null;
var alarmUnitConfigRightTabPanelItems=[{
	layout: 'fit',
	title:loginUserLanguageResource.properties,
	id:"ModbusProtocolAlarmUnitPropertiesConfigPanel_Id",
	border: false,
    autoScroll: true,
    scrollable: true,
	html:'<div class="ModbusProtocolAlarmUnitPropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAlarmUnitPropertiesTableInfoDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (protocolConfigAlarmUnitPropertiesJspreadsheetHelper && protocolConfigAlarmUnitPropertiesJspreadsheetHelper.sheet) {
        		protocolConfigAlarmUnitPropertiesJspreadsheetHelper.resizeColumnsToFit(protocolConfigAlarmUnitPropertiesJspreadsheetHelper.sheet, width);
            }
        }
    }
},{
	title:loginUserLanguageResource.config,
    id:"ModbusProtocolAlarmUnitItemsConfigTabPanel_Id",
    xtype: 'tabpanel',
	iconCls: 'check3',
    activeTab: onlyMonitor?1:0,
    border: false,
    tabPosition: 'top',
    items: [{
    	title:loginUserLanguageResource.workType,
    	id:"ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id",
    	iconCls: 'check3',
        layout: 'fit',
        autoScroll: true,
        scrollable: true,
        hidden: onlyMonitor,
    	tbar:[{
            xtype: 'button',
            text: loginUserLanguageResource.selectAll,
            id: 'alarmUnitFESDiagramConditionsConfigSelectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            pressed: false,
            handler: function (v, o) {
            	if (protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper && protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet) {
            		var rowCount = protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                    }
            	}
            }
        },{
            xtype: 'button',
            text: loginUserLanguageResource.deselectAll,
            id: 'alarmUnitFESDiagramConditionsConfigDeselectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            pressed: false,
            handler: function (v, o) {
            	if (protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper && protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet) {
            		var rowCount = protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                    }
            	}
            }
        }],
        html:'<div class="ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            	if (protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper && protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet) {
                    protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.resizeColumnsToFit(protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet, width);
                }
            }
        }
    },{
    	title:loginUserLanguageResource.commStatus,
    	id:"ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id",
    	iconCls: onlyMonitor?'check3':'',
    	tbar:[{
            xtype: 'button',
            text: loginUserLanguageResource.selectAll,
            id: 'alarmUnitCommStatusConfigSelectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            pressed: false,
            handler: function (v, o) {
            	if (protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper && protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet) {
            		var rowCount = protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                    }
            	}
            }
        },{
            xtype: 'button',
            text: loginUserLanguageResource.deselectAll,
            id: 'alarmUnitCommStatusConfigDeselectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            pressed: false,
            handler: function (v, o) {
            	if (protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper && protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet) {
            		var rowCount = protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                    }
            	}
            }
        }],
        layout: 'fit',
        autoScroll: true,
        scrollable: true,
        html:'<div class="ModbusProtocolAlarmUnitCommStatusItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAlarmUnitCommStatusItemsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            	if (protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper && protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet) {
                    protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.resizeColumnsToFit(protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet, width);
                }
            }
        }
    },{
    	title:loginUserLanguageResource.runStatus,
    	id:"ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id",
    	tbar:[{
            xtype: 'button',
            text: loginUserLanguageResource.selectAll,
            id: 'alarmUnitRunStatusConfigSelectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            pressed: false,
            handler: function (v, o) {
            	if (protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper && protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet) {
            		var rowCount = protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                    }
            	}
            }
        },{
            xtype: 'button',
            text: loginUserLanguageResource.deselectAll,
            id: 'alarmUnitRunStatusConfigDeselectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            pressed: false,
            handler: function (v, o) {
            	if (protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper && protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet) {
            		var rowCount = protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                    }
            	}
            }
        }],
        layout: 'fit',
        autoScroll: true,
        scrollable: true,
        html:'<div class="ModbusProtocolAlarmUnitRunStatusItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAlarmUnitRunStatusItemsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            	if (protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper && protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet) {
                    protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.resizeColumnsToFit(protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet, width);
                }
            }
        }
    },{
    	title:loginUserLanguageResource.numericValue,
    	region: 'center',
		layout: "border",
		id:"ModbusProtocolAlarmUnitNumItemsConfigTableInfoPanel_Id",
//		iconCls: 'check3',
		items: [{
    		region: 'center',
//    		title:loginUserLanguageResource.acquisitionItemConfig,
    		tbar:[{
                xtype: 'button',
                text: loginUserLanguageResource.selectAll,
                id: 'alarmUnitNumItemsConfigSelectAllBtn',
                disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                pressed: false,
                handler: function (v, o) {
                	if (protocolAlarmUnitConfigNumItemsJspreadsheetHelper && protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet) {
                		var rowCount = protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet.getData().length;
                        for(var i=0; i<rowCount; i++){
                            protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                        }
                	}
                }
            },{
                xtype: 'button',
                text: loginUserLanguageResource.deselectAll,
                id: 'alarmUnitNumItemsConfigDeselectAllBtn',
                disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                pressed: false,
                handler: function (v, o) {
                	if (protocolAlarmUnitConfigNumItemsJspreadsheetHelper && protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet) {
                		var rowCount = protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet.getData().length;
                        for(var i=0; i<rowCount; i++){
                            protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                        }
                	}
                }
            }],
    		
            layout: 'fit',
            autoScroll: true,
            scrollable: true,
            id:'ModbusProtocolAlarmUnitItemsConfigTableInfoPanel_id',
            html:'<div class="ModbusProtocolAlarmUnitItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAlarmUnitItemsConfigTableInfoDiv_id"></div></div>',
            listeners: {
                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                	if (protocolAlarmUnitConfigNumItemsJspreadsheetHelper && protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet) {
                        protocolAlarmUnitConfigNumItemsJspreadsheetHelper.resizeColumnsToFit(protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet, width);
                    }
                }
            }
    	}]
    },{
    	title:loginUserLanguageResource.enumValue,
    	id:"ModbusProtocolAlarmUnitEnumItemsConfigTableInfoPanel_Id",
    	layout: "border",
        border: true,
        items:[{
        	region: 'north',
        	height:'50%',
            id: 'ModbusProtocolAlarmUnitEnumItemsPanel_Id',
        	title:loginUserLanguageResource.enumValueList,
        	collapsible: true,
            split: true,
    		autoScroll: true,
            layout: "fit"
        },{
        	region: 'center',
            title:loginUserLanguageResource.alarmItemConfig,
            tbar:[{
                xtype: 'button',
                text: loginUserLanguageResource.selectAll,
                id: 'alarmUnitEnumItemsConfigSelectAllBtn',
                disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                pressed: false,
                handler: function (v, o) {
                	if (protocolAlarmUnitConfigEnumItemsJspreadsheetHelper && protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet) {
                		var rowCount = protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet.getData().length;
                        for(var i=0; i<rowCount; i++){
                            protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                        }
                	}
                }
            },{
                xtype: 'button',
                text: loginUserLanguageResource.deselectAll,
                id: 'alarmUnitEnumItemsConfigDeselectAllBtn',
                disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                pressed: false,
                handler: function (v, o) {
                	if (protocolAlarmUnitConfigEnumItemsJspreadsheetHelper && protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet) {
                		var rowCount = protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet.getData().length;
                        for(var i=0; i<rowCount; i++){
                            protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                        }
                	}
                }
            }],
            layout: 'fit',
            autoScroll: true,
            scrollable: true,
            id:'ModbusProtocolAlarmUnitEnumItemsConfigHandsontablePanel_id',
            html:'<div class="ModbusProtocolAlarmUnitEnumItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAlarmUnitEnumItemsConfigTableInfoDiv_id"></div></div>',
            listeners: {
                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                	if (protocolAlarmUnitConfigEnumItemsJspreadsheetHelper && protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet) {
                        protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.resizeColumnsToFit(protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet, width);
                    }
                }
            }
        }]
    },{
    	title:loginUserLanguageResource.switchingValue,
    	id:"ModbusProtocolAlarmUnitSwitchItemsConfigTableInfoPanel_Id",
    	layout: "border",
        border: true,
        items:[{
        	region: 'north',
        	height:'50%',
            id: 'ModbusProtocolAlarmUnitSwitchItemsPanel_Id',
        	title:loginUserLanguageResource.switchingValueList,
        	collapsible: true,
            split: true,
        	autoScroll: true,
            layout: "fit"
        },{
        	region: 'center',
            title:loginUserLanguageResource.alarmItemConfig,
            tbar:[{
                xtype: 'button',
                text: loginUserLanguageResource.selectAll,
                id: 'alarmUnitSwitchItemsConfigSelectAllBtn',
                disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                pressed: false,
                handler: function (v, o) {
                	if (protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper && protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet) {
                		var rowCount = protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet.getData().length;
                        for(var i=0; i<rowCount; i++){
                            protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                        }
                	}
                }
            },{
                xtype: 'button',
                text: loginUserLanguageResource.deselectAll,
                id: 'alarmUnitSwitchItemsConfigDeselectAllBtn',
                disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                pressed: false,
                handler: function (v, o) {
                	if (protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper && protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet) {
                		var rowCount = protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet.getData().length;
                        for(var i=0; i<rowCount; i++){
                            protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                        }
                	}
                }
            }],
            layout: 'fit',
            autoScroll: true,
            scrollable: true,
            id:'ModbusProtocolAlarmUnitSwitchItemsConfigHandsontablePanel_id',
            html:'<div class="ModbusProtocolAlarmUnitSwitchItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAlarmUnitSwitchItemsConfigTableInfoDiv_id"></div></div>',
            listeners: {
                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                	if (protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper && protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet) {
                        protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.resizeColumnsToFit(protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet, width);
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
		tabchange: function (tabPanel, newCard, oldCard, obj) {
    		if(newCard.id=="ModbusProtocolAlarmUnitNumItemsConfigTableInfoPanel_Id"){
    			var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitConfigSelectRow_Id").getValue();
    			var selectedItem=Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getStore().getAt(selectRow);
    			if(selectedItem.data.classes==0){
    				if(protocolAlarmUnitConfigNumItemsHandsontableHelper!=null){
    					if(protocolAlarmUnitConfigNumItemsHandsontableHelper.hot!=undefined){
    						protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.destroy();
    					}
    					protocolAlarmUnitConfigNumItemsHandsontableHelper=null;
    				}
            	}else if(selectedItem.data.classes==1){
            		CreateProtocolAlarmUnitNumItemsConfigInfoTable(selectedItem.data.code,selectedItem.data.classes,selectedItem.data.code,0);
            	}else if(selectedItem.data.classes==2||selectedItem.data.classes==3){
            		CreateProtocolAlarmUnitNumItemsConfigInfoTable(selectedItem.data.protocol,selectedItem.data.classes,selectedItem.data.code,selectedItem.data.calculateType);
            	}
        	}else if(newCard.id=="ModbusProtocolAlarmUnitSwitchItemsConfigTableInfoPanel_Id"){
        		var treePanel=Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsGridPanel_Id");
        		if(isNotVal(treePanel)){
        			treePanel.getStore().load();
        		}else{
        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitSwitchItemsStore');
        		}
        	}else if(newCard.id=="ModbusProtocolAlarmUnitEnumItemsConfigTableInfoPanel_Id"){
        		var gridPanel=Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsGridPanel_Id");
        		if(isNotVal(gridPanel)){
        			gridPanel.getStore().load();
        		}else{
        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitEnumItemsStore');
        		}
        	}else if(newCard.id=="ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id"){
    			var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitConfigSelectRow_Id").getValue();
    			var selectedItem=Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getStore().getAt(selectRow);
    			if(selectedItem.data.classes==0){
    				if(protocolAlarmUnitConfigCommStatusItemsHandsontableHelper!=null){
    					if(protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot!=undefined){
    						protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.destroy();
    					}
    					protocolAlarmUnitConfigCommStatusItemsHandsontableHelper=null;
    				}
    			}else if(selectedItem.data.classes==1){
            		CreateProtocolAlarmUnitCommStatusItemsConfigInfoTable(selectedItem.data.text,selectedItem.data.classes,selectedItem.data.code);
            	}else if(selectedItem.data.classes==2||selectedItem.data.classes==3){
            		CreateProtocolAlarmUnitCommStatusItemsConfigInfoTable(selectedItem.data.protocol,selectedItem.data.classes,selectedItem.data.code);
            	}
        	}else if(newCard.id=="ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id"){
    			var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitConfigSelectRow_Id").getValue();
    			var selectedItem=Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getStore().getAt(selectRow);
    			if(selectedItem.data.classes==0){
    				if(protocolAlarmUnitConfigRunStatusItemsHandsontableHelper!=null){
    					if(protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot!=undefined){
    						protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.destroy();
    					}
    					protocolAlarmUnitConfigRunStatusItemsHandsontableHelper=null;
    				}
    			}else if(selectedItem.data.classes==1){
            		CreateProtocolAlarmUnitRunStatusItemsConfigInfoTable(selectedItem.data.text,selectedItem.data.classes,selectedItem.data.code);
            	}else if(selectedItem.data.classes==2||selectedItem.data.classes==3){
            		CreateProtocolAlarmUnitRunStatusItemsConfigInfoTable(selectedItem.data.protocol,selectedItem.data.classes,selectedItem.data.code);
            	}
        	}else if(newCard.id=="ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id"){
    			var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitConfigSelectRow_Id").getValue();
    			var selectedItem=Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getStore().getAt(selectRow);
    			if(selectedItem.data.classes==0){
    				if(protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper!=null){
    					if(protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot!=undefined){
    						protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.destroy();
    					}
    					protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper=null;
    				}
    			}else if(selectedItem.data.classes==1){
            		CreateProtocolAlarmUnitFESDiagramConditionsConfigInfoTable(selectedItem.data.text,selectedItem.data.classes,selectedItem.data.code,0);
            	}else if(selectedItem.data.classes==2||selectedItem.data.classes==3){
            		CreateProtocolAlarmUnitFESDiagramConditionsConfigInfoTable(selectedItem.data.protocol,selectedItem.data.classes,selectedItem.data.code,selectedItem.data.calculateType);
            	}
        	}
    	}
    }
}];

Ext.define('AP.view.acquisitionUnit.ModbusProtocolAlarmUnitConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolAlarmUnitConfigInfoView',
    layout: "fit",
    id:'modbusProtocolAlarmUnitConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	Ext.apply(me, {
    		items: [{
            	tbar: [{
                    id: 'ModbusProtocolAlarmUnitProtocolSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAlarmUnitConfigSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'AlarmUnitTreeSelectUnitId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'AddNewAlarmUnitName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    id: 'ModbusProtocolAlarmUnitEnumItemsSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAlarmUnitSwitchItemsSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden:false,
                    handler: function (v, o) {
                		var treePanel=Ext.getCmp("AlarmUnitProtocolTreeGridPanel_Id");
                		if(isNotVal(treePanel)){
                			treePanel.getStore().load();
                		}else{
                			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitProtocolTreeInfoStore');
                		}
                    }
        		},'->',{
        			xtype: 'button',
                    text: loginUserLanguageResource.addAlarmUnit,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
                    	addAlarmUnitInfo();
        			}
        		},"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.save,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'save',
        			handler: function (v, o) {
        				SaveModbusProtocolAlarmUnitConfigTreeData();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.alarmAlertSettings,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'alarm',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.AlarmColorSelectWindow", {
        			        title: loginUserLanguageResource.alarmAlertSettings
        			    });
        			    window.show();
        			    getAlarmLevelSetColor();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolAlarmUnitWindow");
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
        				var window = Ext.create("AP.view.acquisitionUnit.ImportAlarmUnitWindow");
                        window.show();
        				Ext.getCmp("ImportAlarmUnitWinTabLabel_Id").setHtml(loginUserLanguageResource.targetType+":【<font color=red>"+selectedDeviceTypeName+"</font>】,"+loginUserLanguageResourceFirstLower.pleaseConfirm+"<br/>&nbsp;");
        			    Ext.getCmp('ImportAlarmUnitWinDeviceType_Id').setValue(selectedDeviceTypeId);
        			}
                }],
                layout: "border",
                items: [{
                	region: 'west',
                	width:'20%',
                    layout: "fit",
                    id:'ModbusProtocolAlarmUnitProtocolListPanel_Id',
                    border: false,
                    title:loginUserLanguageResource.protocolList,
                    collapsible: true,
                    split: true,
                    collapseDirection: 'left'
                },{
                	region: 'center',
                	border: false,
                	layout: "border",
                	items:[{
                		region: 'west',
                		width:'25%',
                		collapsible: true,
                        split: true,
                        border: false,
                        title:loginUserLanguageResource.alarmUnitList,
                        layout: "fit",
                        id: 'ModbusProtocolAlarmUnitConfigPanel_Id'
                	},{
                    	region: 'center',
                    	border: false,
                        header:false,
                        xtype: 'tabpanel',
                        id:"ModbusProtocolAlarmUnitConfigRightTabPanel_Id",
                        activeTab: 1,
                        tabBar:{
                    		items: [{
                                xtype: 'tbfill'
                            },{
                            	xtype: 'label',
                            	id: 'AlarmUnitConfigInformationLabel_Id',
                            	hidden:true,
                            	html: ''
                            },{
                            	xtype: 'label',
                            	hidden:false,
                            	html: '&nbsp;'
                            }]
                    	},
                        items: alarmUnitConfigRightTabPanelItems,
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
                				var record= Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
                            	if(newCard.id=="ModbusProtocolAlarmUnitPropertiesConfigPanel_Id"){
                            		CreateProtocolAlarmUnitConfigPropertiesInfoTable(record.data);
                            	}else if(newCard.id=="ModbusProtocolAlarmUnitItemsConfigTabPanel_Id"){
                            		CreateProtocolAlarmUnitContentConfigInfoTable(record);
                            	}
                            }
                        }
                    }]
                }]
            }]
    	});
        this.callParent(arguments);
    }
});

function CreateProtocolAlarmUnitContentConfigInfoTable(record){
	var tabPanel = Ext.getCmp("ModbusProtocolAlarmUnitConfigRightTabPanel_Id");
	var showInfo=tabPanel.getActiveTab().title;
	if(isNotVal(record.data.text)){
		showInfo="【<font color=red>"+record.data.text+"</font>】"+showInfo+"&nbsp;"
	}
	Ext.getCmp("AlarmUnitConfigInformationLabel_Id").setHtml(showInfo);
    Ext.getCmp("AlarmUnitConfigInformationLabel_Id").show();
	
	var activeId = Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTabPanel_Id").getActiveTab().id;
	if(activeId=="ModbusProtocolAlarmUnitNumItemsConfigTableInfoPanel_Id"){
		CreateProtocolAlarmUnitNumItemsConfigInfoTable(record.data.protocol,record.data.classes,record.data.code,record.data.calculateType);
	}else if(activeId=="ModbusProtocolAlarmUnitSwitchItemsConfigTableInfoPanel_Id"){
		var gridPanel=Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsGridPanel_Id");
		if(isNotVal(gridPanel)){
			gridPanel.getSelectionModel().deselectAll(true);
			gridPanel.getStore().load();
		}else{
			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitSwitchItemsStore');
		}
	}else if(activeId=="ModbusProtocolAlarmUnitEnumItemsConfigTableInfoPanel_Id"){
		var gridPanel=Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsGridPanel_Id");
		if(isNotVal(gridPanel)){
			gridPanel.getSelectionModel().deselectAll(true);
			gridPanel.getStore().load();
		}else{
			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitEnumItemsStore');
		}
	}else if(activeId=="ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id"){
		CreateProtocolAlarmUnitCommStatusItemsConfigInfoTable(record.data.protocol,record.data.classes,record.data.code);
	}else if(activeId=="ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id"){
		CreateProtocolAlarmUnitRunStatusItemsConfigInfoTable(record.data.protocol,record.data.classes,record.data.code);
    }else if(activeId=="ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id"){
    	CreateProtocolAlarmUnitFESDiagramConditionsConfigInfoTable(record.data.protocol,record.data.classes,record.data.code,record.data.calculateType);
	}
	
	if(loginUserProtocolConfigModuleRight.editFlag==1){
		if(record.data.classes==3){
			Ext.getCmp('alarmUnitNumItemsConfigSelectAllBtn').enable();
			Ext.getCmp('alarmUnitNumItemsConfigDeselectAllBtn').enable();
			
			Ext.getCmp('alarmUnitSwitchItemsConfigSelectAllBtn').enable();
			Ext.getCmp('alarmUnitSwitchItemsConfigDeselectAllBtn').enable();
			
			Ext.getCmp('alarmUnitEnumItemsConfigSelectAllBtn').enable();
			Ext.getCmp('alarmUnitEnumItemsConfigDeselectAllBtn').enable();
			
			Ext.getCmp('alarmUnitFESDiagramConditionsConfigSelectAllBtn').enable();
			Ext.getCmp('alarmUnitFESDiagramConditionsConfigDeselectAllBtn').enable();
			
			Ext.getCmp('alarmUnitRunStatusConfigSelectAllBtn').enable();
			Ext.getCmp('alarmUnitRunStatusConfigDeselectAllBtn').enable();
			
			Ext.getCmp('alarmUnitCommStatusConfigSelectAllBtn').enable();
			Ext.getCmp('alarmUnitCommStatusConfigDeselectAllBtn').enable();
		}else{
			Ext.getCmp('alarmUnitNumItemsConfigSelectAllBtn').disable();
			Ext.getCmp('alarmUnitNumItemsConfigDeselectAllBtn').disable();
			
			Ext.getCmp('alarmUnitSwitchItemsConfigSelectAllBtn').disable();
			Ext.getCmp('alarmUnitSwitchItemsConfigDeselectAllBtn').disable();
			
			Ext.getCmp('alarmUnitEnumItemsConfigSelectAllBtn').disable();
			Ext.getCmp('alarmUnitEnumItemsConfigDeselectAllBtn').disable();
			
			Ext.getCmp('alarmUnitFESDiagramConditionsConfigSelectAllBtn').disable();
			Ext.getCmp('alarmUnitFESDiagramConditionsConfigDeselectAllBtn').disable();
			
			Ext.getCmp('alarmUnitRunStatusConfigSelectAllBtn').disable();
			Ext.getCmp('alarmUnitRunStatusConfigDeselectAllBtn').disable();
			
			Ext.getCmp('alarmUnitCommStatusConfigSelectAllBtn').disable();
			Ext.getCmp('alarmUnitCommStatusConfigDeselectAllBtn').disable();
		}
	}
}



function CreateProtocolAlarmUnitNumItemsConfigInfoTable(protocolCode,classes,code,calculateType){
	if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTableInfoPanel_id")!=undefined){
		Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTableInfoPanel_id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST', url:context + '/acquisitionUnitManagerController/getModbusProtocolNumAlarmItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTableInfoPanel_id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTableInfoPanel_id").getEl().unmask();
		    }
			var result = Ext.JSON.decode(response.responseText);
            var data = result.totalRoot.length == 0 ? Array(30).fill({}) : result.totalRoot;

            if(protocolAlarmUnitConfigNumItemsJspreadsheetHelper != null){
                protocolAlarmUnitConfigNumItemsJspreadsheetHelper.destroy();
                protocolAlarmUnitConfigNumItemsJspreadsheetHelper = null;
            }

			if(protocolAlarmUnitConfigNumItemsJspreadsheetHelper==null || protocolAlarmUnitConfigNumItemsJspreadsheetHelper.sheet==null){
				protocolAlarmUnitConfigNumItemsJspreadsheetHelper = ProtocolAlarmUnitConfigNumItemsJspreadsheetHelper.createNew("ModbusProtocolAlarmUnitItemsConfigTableInfoDiv_id");
				protocolAlarmUnitConfigNumItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigNumItemsJspreadsheetHelper.createTable(data);
			}else{
				protocolAlarmUnitConfigNumItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigNumItemsJspreadsheetHelper.setData(data);
			}
		},
		failure:function(){
			if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTableInfoPanel_id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTableInfoPanel_id").getEl().unmask();
		    }
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: { protocolCode:protocolCode, classes:classes, code:code, calculateType:calculateType }
	});
};

var ProtocolAlarmUnitConfigNumItemsJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        var emailEnabled = emailConfig && emailConfig.enable;

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) {
	                return { id: row.id, addr: row.addr, code: row.code, type: row.type };
	            });
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, row.id || '', row.title || '', row.unit || '', row.dataSource || '',
	                    row.upperLimit || '', row.lowerLimit || '', row.hystersis || '', row.delay || '',
	                    row.retriggerTime || '', row.alarmLevel || '', row.isSendMessage || '', row.isSendMail || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return {
	                    checked: row[0] == 1, id: extra.id, title: row[2], unit: row[3], dataSource: row[4],
	                    upperLimit: row[5], lowerLimit: row[6], hystersis: row[7], delay: row[8],
	                    retriggerTime: row[9], alarmLevel: row[10], isSendMessage: row[11], isSendMail: row[12],
	                    addr: extra.addr, code: extra.code, type: extra.type
	                };
	            });
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                var isClasses3 = (helper.classes == 3);
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 13; c++) {
	                        // 【核心修复】如果不开邮件，跳过短信(11)和邮件(12)两列的涂色
	                        if (!emailEnabled && (c === 11 || c === 12)) continue; 
	                        
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        var isEditable = (isEdit && isClasses3);
	                        if (c >= 1 && c <= 4) isEditable = false;

	                        el.style.color = '#000000';
	                        el.style.backgroundColor = isEditable ? '' : 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);
	        };
	        
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedWidths = 40 + 50; // 0列和1列固定宽度（复选框+序号）
	                var availableWidth = containerWidth - fixedWidths - 5; // 减去安全余量防滚动条
	                
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                // 从索引 2 开始计算
	                for (var i = 2; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        var w = cols[i].width || 100;
	                        visibleCols.push({ index: i, width: w });
	                        totalBaseWidth += w;
	                    }
	                }
	                
	                if (totalBaseWidth > 0 && availableWidth > 0) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        instance.setWidth(visibleCols[j].index, Math.floor(visibleCols[j].width * ratio));
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%', contextMenu: false,
	                onload: function () { helper.applyReadOnlyStyles(); },
	                oneditionstart: function (worksheet, cell, x, y) {
	                    if (!isEdit || helper.classes != 3) return false;
	                    if (x >= 1 && x <= 4) return false;
	                },
	                worksheets: [{
	                    rowHeaders: false, data: sheetData,
	                    columns: [
	                        { type: 'checkbox', title: ' ', width: 40 }, 
	                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.name, width: 140, readOnly: true }, 
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.dataSource, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.upperLimit, width: 80 }, 
	                        { type: 'text', title: loginUserLanguageResource.lowerLimit, width: 80 },
	                        { type: 'text', title: loginUserLanguageResource.hystersis, width: 80 }, 
	                        { type: 'text', title: loginUserLanguageResource.delay + '(s)', width: 100 },
	                        { type: 'text', title: loginUserLanguageResource.retriggerTime + '(s)', width: 100 },
	                        { type: 'dropdown', title: loginUserLanguageResource.alarmLevel, width: 100, source: [loginUserLanguageResource.normal, loginUserLanguageResource.alarmLevel1, loginUserLanguageResource.alarmLevel2, loginUserLanguageResource.alarmLevel3] },
	                        // 【核心修复】短信和邮件两列动态控制
	                        { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendMessage, width: 100, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] },
	                        { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendEmail, width: 100, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] }
	                    ],
	                    defaultRowHeight: 23, columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes != 3) return { readOnly: true };
	                        if (col >= 1 && col <= 4) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) { 
	            	helper.sheet.setData(helper.to2DArray(data)); 
	            	helper.applyReadOnlyStyles(); 
	            } 
	            else { helper.createTable(data); }
	        };
	        helper.destroy = function () { if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; } };
	        return helper;
	    }
	};

function CreateProtocolAlarmUnitConfigPropertiesInfoTable(data){
	var root=[];
	if(data.classes==0){
		root.push([1, loginUserLanguageResource.rootNode, loginUserLanguageResource.unitList]);
	}else if(data.classes==1){
		root.push([1, loginUserLanguageResource.protocolName, data.text]);
	}else if(data.classes==3){
		var tabPanel = Ext.getCmp("ModbusProtocolAlarmUnitConfigRightTabPanel_Id");
		var showInfo=tabPanel.getActiveTab().title;
		if(isNotVal(data.text)){ showInfo="【<font color=red>"+data.text+"</font>】"+showInfo+"&nbsp;"; }
		Ext.getCmp("AlarmUnitConfigInformationLabel_Id").setHtml(showInfo);
	    Ext.getCmp("AlarmUnitConfigInformationLabel_Id").show();
		
		root.push([1, loginUserLanguageResource.unitName, data.text]);
		root.push([2, loginUserLanguageResource.calculationType, data.calculateTypeName]);
		root.push([3, loginUserLanguageResource.sequenceNumber, data.sort]);
		root.push([4, loginUserLanguageResource.remark, data.remark]);
	}
	
    if(protocolConfigAlarmUnitPropertiesJspreadsheetHelper != null){
        protocolConfigAlarmUnitPropertiesJspreadsheetHelper.destroy();
        protocolConfigAlarmUnitPropertiesJspreadsheetHelper = null;
    }

	if(protocolConfigAlarmUnitPropertiesJspreadsheetHelper==null || protocolConfigAlarmUnitPropertiesJspreadsheetHelper.sheet==null){
		protocolConfigAlarmUnitPropertiesJspreadsheetHelper = ProtocolConfigAlarmUnitPropertiesJspreadsheetHelper.createNew("ModbusProtocolAlarmUnitPropertiesTableInfoDiv_id");
		protocolConfigAlarmUnitPropertiesJspreadsheetHelper.classes=data.classes;
		protocolConfigAlarmUnitPropertiesJspreadsheetHelper.createTable(root);
	}else{
		protocolConfigAlarmUnitPropertiesJspreadsheetHelper.classes=data.classes;
		protocolConfigAlarmUnitPropertiesJspreadsheetHelper.setData(root);
	}
};

var ProtocolConfigAlarmUnitPropertiesJspreadsheetHelper = {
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
	                var valueColWidth = containerWidth - 50 - 200 - 5;
	                if (valueColWidth > 100) instance.setWidth(2, valueColWidth);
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
	                        
	                        if (editFlag !== 1 || helper.classes !== 3) {
	                            isReadOnly = true;
	                        } else if (c === 2 && (r === 0 || r === 1 || r === 2 || r === 3)) {
	                            // 包含 r === 1 (计算类型)，因为有原生下拉框接管，这里给白底
	                            isReadOnly = false; 
	                        } else {
	                            isReadOnly = true;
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
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
	                onload: function () { helper.applyReadOnlyStyles(); },
	                worksheets: [{
	                    rowHeaders: false,
	                    data: data,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 80, readOnly: true, align: 'center' },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true, align: 'center' },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.value, 
	                            width: 400, 
	                            align: 'center',
	                            render: function(td, value, x, y, worksheet) {
	                                // 【核心修复】在 第2行(索引1)、第3列(索引2) 渲染原生的 select 下拉框
	                                if (editFlag === 1 && helper.classes === 3 && x === 2 && y === 1) {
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
	                                    // 阻止事件冒泡，防止 jSpreadsheet 抢焦点触发原生 input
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
	                        if (editFlag !== 1 || helper.classes !== 3) {
	                            isReadOnly = true;
	                        } else if (col === 2 && (row === 0 || row === 2 || row === 3)) {
	                            isReadOnly = false; // 普通文本可编辑
	                        } else {
	                            isReadOnly = true; // row === 1 时在这里返回 true，拦截双击输入框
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

function CreateProtocolAlarmUnitEnumItemsConfigInfoTable(protocolCode,classes,unitCode,itemAddr,itemHighLowByte,itemTitle,itemCode){
	if(Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsConfigHandsontablePanel_id")!=undefined){
		Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsConfigHandsontablePanel_id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST', url:context + '/acquisitionUnitManagerController/getModbusProtocolEnumAlarmItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsConfigHandsontablePanel_id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsConfigHandsontablePanel_id").getEl().unmask();
		    }
			var result = Ext.JSON.decode(response.responseText);
            var data = result.totalRoot;

            if(protocolAlarmUnitConfigEnumItemsJspreadsheetHelper != null){
                protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.destroy();
                protocolAlarmUnitConfigEnumItemsJspreadsheetHelper = null;
            }

			if(protocolAlarmUnitConfigEnumItemsJspreadsheetHelper==null || protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet==null){
				protocolAlarmUnitConfigEnumItemsJspreadsheetHelper = ProtocolAlarmUnitConfigEnumItemsJspreadsheetHelper.createNew("ModbusProtocolAlarmUnitEnumItemsConfigTableInfoDiv_id");
				protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.createTable(data);
			}else{
				protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.setData(data);
			}
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: { protocolCode:protocolCode, classes:classes, unitCode:unitCode, itemAddr:itemAddr, itemHighLowByte:itemHighLowByte, itemResolutionMode:1, itemTitle:itemTitle, itemCode:itemCode }
	});
};

var ProtocolAlarmUnitConfigEnumItemsJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        helper._resizeTimer = null;
            var emailEnabled = emailConfig && emailConfig.enable;

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) { return { id: row.id }; });
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, row.id || '', row.value || '', row.meaning || '',
	                    row.delay || '', row.retriggerTime || '', row.alarmLevel || '', row.isSendMessage || '', row.isSendMail || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return {
	                    checked: row[0] == 1, id: extra.id, value: row[2], meaning: row[3],
	                    delay: row[4], retriggerTime: row[5], alarmLevel: row[6], isSendMessage: row[7], isSendMail: row[8]
	                };
	            });
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                var isClasses3 = (helper.classes == 3);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 9; c++) {
	                        //如果不开邮件，跳过短信(7)和邮件(8)两列的涂色
	                        if (!emailEnabled && (c === 7 || c === 8)) continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        var isEditable = (isEdit && isClasses3);
	                        if (c >= 1 && c <= 3) isEditable = false;
	                        el.style.color = '#000000';
	                        el.style.backgroundColor = isEditable ? '' : 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);
	        };
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedWidths = 40 + 50; // 0列和1列固定宽度（复选框+序号）
	                var availableWidth = containerWidth - fixedWidths - 5; // 减去安全余量防滚动条
	                
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                // 从索引 2 开始计算
	                for (var i = 2; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        var w = cols[i].width || 100;
	                        visibleCols.push({ index: i, width: w });
	                        totalBaseWidth += w;
	                    }
	                }
	                
	                if (totalBaseWidth > 0 && availableWidth > 0) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        instance.setWidth(visibleCols[j].index, Math.floor(visibleCols[j].width * ratio));
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);
	            var sheetData = helper.to2DArray(data);

	            var cols = [
	                { type: 'checkbox', title: ' ', width: 40 }, 
	                { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.value, width: 50, readOnly: true }, 
	                { type: 'text', title: loginUserLanguageResource.meaning, width: 120, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.delay + '(s)', width: 100 }, 
	                { type: 'text', title: loginUserLanguageResource.retriggerTime + '(s)', width: 100 },
	                { type: 'dropdown', title: loginUserLanguageResource.alarmLevel, width: 120, source: [loginUserLanguageResource.normal, loginUserLanguageResource.alarmLevel1, loginUserLanguageResource.alarmLevel2, loginUserLanguageResource.alarmLevel3] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendMessage, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendEmail, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] }
	            ];

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
	                contextMenu: false,
	                onload: function () { helper.applyReadOnlyStyles(); },
	                oneditionstart: function (worksheet, cell, x, y) {
	                    if (!isEdit || helper.classes != 3) return false;
	                    if (x >= 1 && x <= 3) return false;
	                },
	                worksheets: [{
	                    rowHeaders: false, data: sheetData, columns: cols,
	                    defaultRowHeight: 23, columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes != 3) return { readOnly: true };
	                        if (col >= 1 && col <= 3) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) { helper.sheet.setData(helper.to2DArray(data)); helper.applyReadOnlyStyles(); } 
	            else { helper.createTable(data); }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

function CreateProtocolAlarmUnitSwitchItemsConfigInfoTable(protocolCode,classes,unitCode,itemAddr,itemHighLowByte,itemTitle,itemCode){
	if(Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsConfigHandsontablePanel_id")!=undefined){
		Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsConfigHandsontablePanel_id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST', url:context + '/acquisitionUnitManagerController/getModbusProtocolEnumAlarmItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsConfigHandsontablePanel_id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsConfigHandsontablePanel_id").getEl().unmask();
		    }
			var result = Ext.JSON.decode(response.responseText);
            var data = result.totalRoot.length == 0 ? Array(30).fill({}) : result.totalRoot;

            if(protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper != null){
                protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.destroy();
                protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = null;
            }

			if(protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper==null || protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet==null){
				protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = ProtocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.createNew("ModbusProtocolAlarmUnitSwitchItemsConfigTableInfoDiv_id");
				protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.createTable(data);
			}else{
				protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.setData(data);
			}
		},
		failure:function(){ Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError); },
		params: { protocolCode:protocolCode, classes:classes, unitCode:unitCode, itemAddr:itemAddr, itemHighLowByte:itemHighLowByte, itemResolutionMode:0, itemTitle:itemTitle, itemCode:itemCode }
	});
};

var ProtocolAlarmUnitConfigSwitchItemsJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        helper._resizeTimer = null;
	        var emailEnabled = emailConfig && emailConfig.enable;

	        // 动态选项逻辑移入 filterOptions，此方法保留作为备用（例如样式刷新）
	        helper.applyDynamicOptions = function () {
	            // 可留空，或用于其他非选项类的刷新逻辑
	        };

	        // ✅ 新增：利用 filterOptions 动态设置下拉源
	        helper.getFilterOptions = function () {
	            return function (instance, cell, x, y, value, config) {
	                // 只对第 4 列（触发状态）生效
	                if (x === 4) {
	                    var extra = helper.extraData[y] || {};
	                    var options = [];
	                    // 按照原业务逻辑顺序构造选项
	                    if (isNotVal(extra.status1)) options.push(extra.status1);
	                    if (isNotVal(extra.status0)) options.push(extra.status0);
	                    
	                    if (options.length > 0) {
	                        config.source = options;
	                    } else {
	                        config.source = []; // 无选项时清空
	                    }
	                }
	                return config;
	            };
	        };

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) {
	                return { id: row.id, status0: row.status0, status1: row.status1 };
	            });
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, row.id || '', row.bitIndex || '', row.meaning || '', row.value || '',
	                    row.delay || '', row.retriggerTime || '', row.alarmLevel || '', row.isSendMessage || '', row.isSendMail || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return {
	                    checked: row[0] == 1, id: extra.id, bitIndex: row[2], meaning: row[3], value: row[4],
	                    delay: row[5], retriggerTime: row[6], alarmLevel: row[7], isSendMessage: row[8], isSendMail: row[9],
	                    status0: extra.status0, status1: extra.status1
	                };
	            });
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                var isClasses3 = (helper.classes == 3);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 10; c++) {
	                        if (!emailEnabled && (c === 8 || c === 9)) continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        var isEditable = (isEdit && isClasses3);
	                        if (c >= 1 && c <= 3) isEditable = false;
	                        el.style.color = '#000000';
	                        el.style.backgroundColor = isEditable ? '' : 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);
	        };
	        
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedWidths = 40 + 50; // 0列和1列固定宽度
	                var availableWidth = containerWidth - fixedWidths - 20; // 安全余量
	                
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                for (var i = 2; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        var w = cols[i].width || 100;
	                        visibleCols.push({ index: i, width: w });
	                        totalBaseWidth += w;
	                    }
	                }
	                
	                if (totalBaseWidth > 0 && availableWidth > 0) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        instance.setWidth(visibleCols[j].index, Math.floor(visibleCols[j].width * ratio));
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	            var sheetData = helper.to2DArray(data);

	            var cols = [
	                { type: 'checkbox', title: ' ', width: 40 }, 
	                { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.bit, width: 50, readOnly: true }, 
	                { type: 'text', title: loginUserLanguageResource.meaning, width: 120, readOnly: true },
	                { 
	                    type: 'dropdown', 
	                    title: loginUserLanguageResource.switchItemAlarmValue, 
	                    width: 150, 
	                    source: [], // 初始为空，通过 filterOptions 动态填充
	                    filterOptions: helper.getFilterOptions() // ✅ 应用动态选项逻辑
	                },
	                { type: 'text', title: loginUserLanguageResource.delay + '(s)', width: 100 }, 
	                { type: 'text', title: loginUserLanguageResource.retriggerTime + '(s)', width: 100 },
	                { type: 'dropdown', title: loginUserLanguageResource.alarmLevel, width: 120, source: [loginUserLanguageResource.normal, loginUserLanguageResource.alarmLevel1, loginUserLanguageResource.alarmLevel2, loginUserLanguageResource.alarmLevel3] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendMessage, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendEmail, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] }
	            ];

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
	                contextMenu: false,
	                onload: function () { 
	                    helper.applyReadOnlyStyles(); 
	                },
	                oneditionstart: function (worksheet, cell, x, y) {
	                    if (!isEdit || helper.classes != 3) return false;
	                    if (x >= 1 && x <= 3) return false;
	                },
	                worksheets: [{
	                    rowHeaders: false, data: sheetData, columns: cols,
	                    defaultRowHeight: 23, columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes != 3) return { readOnly: true };
	                        if (col >= 1 && col <= 3) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) { 
	                helper.sheet.setData(helper.to2DArray(data)); 
	                helper.applyReadOnlyStyles(); 
	            } else { 
	                helper.createTable(data); 
	            }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};


function CreateProtocolAlarmUnitCommStatusItemsConfigInfoTable(protocolName,classes,code){
	if(Ext.getCmp("ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST', url:context + '/acquisitionUnitManagerController/getModbusProtocolCommStatusAlarmItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id").getEl().unmask();
		    }
			var result = Ext.JSON.decode(response.responseText);
            var data = result.totalRoot.length == 0 ? Array(30).fill({}) : result.totalRoot;

            if(protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper != null){
                protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.destroy();
                protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = null;
            }

			if(protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper==null || protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet==null){
				protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = ProtocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.createNew("ModbusProtocolAlarmUnitCommStatusItemsConfigTableInfoDiv_id");
				protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.createTable(data);
			}else{
				protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.setData(data);
			}
		},
		failure:function(){ Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError); },
		params: { protocolName:protocolName, classes:classes, code:code }
	});
};

var ProtocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        helper._resizeTimer = null;
	        var emailEnabled = emailConfig && emailConfig.enable;

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) { return { id: row.id, code: row.code, value: row.value }; });
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, row.id || '', row.title || '', row.delay || '', row.retriggerTime || '',
	                    row.alarmLevel || '', row.isSendMessage || '', row.isSendMail || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return {
	                    checked: row[0] == 1, id: extra.id, title: row[2], delay: row[3], retriggerTime: row[4],
	                    alarmLevel: row[5], isSendMessage: row[6], isSendMail: row[7], code: extra.code, value: extra.value
	                };
	            });
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                var isClasses3 = (helper.classes == 3);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 8; c++) {
	                    	if (!emailEnabled && (c === 6 || c === 7)) continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        var isEditable = (isEdit && isClasses3);
	                        if (c >= 1 && c <= 2) isEditable = false;
	                        el.style.color = '#000000';
	                        el.style.backgroundColor = isEditable ? '' : 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);
	        };
	        
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedWidths = 40 + 50; // 0列和1列固定宽度（复选框+序号）
	                var availableWidth = containerWidth - fixedWidths - 5; // 减去安全余量防滚动条
	                
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                // 从索引 2 开始计算
	                for (var i = 2; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        var w = cols[i].width || 100;
	                        visibleCols.push({ index: i, width: w });
	                        totalBaseWidth += w;
	                    }
	                }
	                
	                if (totalBaseWidth > 0 && availableWidth > 0) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        instance.setWidth(visibleCols[j].index, Math.floor(visibleCols[j].width * ratio));
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	            var sheetData = helper.to2DArray(data);

	            var cols = [
	                { type: 'checkbox', title: ' ', width: 40 }, 
	                { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.name, width: 80, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.delay + '(s)', width: 100 }, 
	                { type: 'text', title: loginUserLanguageResource.retriggerTime + '(s)', width: 100 },
	                { type: 'dropdown', title: loginUserLanguageResource.alarmLevel, width: 120, source: [loginUserLanguageResource.normal, loginUserLanguageResource.alarmLevel1, loginUserLanguageResource.alarmLevel2, loginUserLanguageResource.alarmLevel3] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendMessage, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendEmail, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] }
	            ];

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                onload: function () { 
	                	helper.applyReadOnlyStyles(); 
	                },
	                oneditionstart: function (worksheet, cell, x, y) {
	                    if (!isEdit || helper.classes != 3) return false;
	                    if (x >= 1 && x <= 2) return false;
	                },
	                worksheets: [{
	                    rowHeaders: false, 
	                    data: sheetData, 
	                    columns: cols,
	                    defaultRowHeight: 23, columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes != 3) return { readOnly: true };
	                        if (col >= 1 && col <= 2) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) { helper.sheet.setData(helper.to2DArray(data)); helper.applyReadOnlyStyles(); } 
	            else { helper.createTable(data); }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};
function CreateProtocolAlarmUnitFESDiagramConditionsConfigInfoTable(protocolName,classes,code,calculateType){
	if(Ext.getCmp("ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST', url:context + '/acquisitionUnitManagerController/getModbusProtocolFESDiagramConditionsAlarmItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id").getEl().unmask();
		    }
			var result = Ext.JSON.decode(response.responseText);
            var data = result.totalRoot.length == 0 ? Array(30).fill({}) : result.totalRoot;

            if(protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper != null){
                protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.destroy();
                protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = null;
            }

			if(protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper==null || protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.sheet==null){
				protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = ProtocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.createNew("ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoDiv_id");
				protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.createTable(data);
			}else{
				protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.setData(data);
			}
		},
		failure:function(){ 
			if(Ext.getCmp("ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError); 
		},
		params: {
			protocolName:protocolName,
			classes:classes,
			code:code,
			calculateType:calculateType
        }
	});
};


var ProtocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        var emailEnabled = emailConfig && emailConfig.enable;

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) { return { id: row.id, code: row.code }; });
	            return data.map(function (row) {
	                return [row.checked ? 1 : 0, row.id || '', row.title || '', row.delay || '', row.retriggerTime || '', row.alarmLevel || '', row.isSendMessage || '', row.isSendMail || ''];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return { checked: row[0] == 1, id: extra.id, title: row[2], delay: row[3], retriggerTime: row[4], alarmLevel: row[5], isSendMessage: row[6], isSendMail: row[7], code: extra.code, value: extra.code };
	            });
	        };
	        
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                var isClasses3 = (helper.classes == 3);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 8; c++) {
	                    	if (!emailEnabled && (c === 6 || c === 7)) continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        var isEditable = (isEdit && isClasses3);
	                        if (c >= 1 && c <= 2) isEditable = false;
	                        el.style.color = '#000000';
	                        el.style.backgroundColor = isEditable ? '' : 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);
	        };
	        
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedWidths = 40 + 50; // 0列和1列固定宽度（复选框+序号）
	                var availableWidth = containerWidth - fixedWidths - 5; // 减去安全余量防滚动条
	                
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                // 从索引 2 开始计算
	                for (var i = 2; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        var w = cols[i].width || 100;
	                        visibleCols.push({ index: i, width: w });
	                        totalBaseWidth += w;
	                    }
	                }
	                
	                if (totalBaseWidth > 0 && availableWidth > 0) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        instance.setWidth(visibleCols[j].index, Math.floor(visibleCols[j].width * ratio));
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	            var sheetData = helper.to2DArray(data);

	            var cols = [
	                { type: 'checkbox', title: ' ', width: 40 }, 
	                { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.name, width: 80, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.delay + '(s)', width: 100 }, 
	                { type: 'text', title: loginUserLanguageResource.retriggerTime + '(s)', width: 100 },
	                { type: 'dropdown', title: loginUserLanguageResource.alarmLevel, width: 120, source: [loginUserLanguageResource.normal, loginUserLanguageResource.alarmLevel1, loginUserLanguageResource.alarmLevel2, loginUserLanguageResource.alarmLevel3] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendMessage, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendEmail, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] }
	            ];

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%', contextMenu: false,
	                onload: function () { helper.applyReadOnlyStyles(); },
	                oneditionstart: function (worksheet, cell, x, y) { if (!isEdit || helper.classes != 3 || (x >= 1 && x <= 2)) return false; },
	                worksheets: [{ rowHeaders: false, data: sheetData, columns: cols, defaultRowHeight: 23, columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) { if (!isEdit || helper.classes != 3 || (col >= 1 && col <= 2)) return { readOnly: true }; return {}; } }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };
	        helper.setData = function (data) { if (helper.sheet) { helper.sheet.setData(helper.to2DArray(data)); helper.applyReadOnlyStyles(); } else { helper.createTable(data); } };
	        helper.destroy = function () { if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; } };
	        return helper;
	    }
	};

function CreateProtocolAlarmUnitRunStatusItemsConfigInfoTable(protocolName,classes,code){
	if(Ext.getCmp("ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST', url:context + '/acquisitionUnitManagerController/getModbusProtocolRunStatusAlarmItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id").getEl().unmask();
		    }
			var result = Ext.JSON.decode(response.responseText);
            var data = result.totalRoot.length == 0 ? Array(30).fill({}) : result.totalRoot;

            if(protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper != null){
                protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.destroy();
                protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = null;
            }

			if(protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper==null || protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet==null){
				protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = ProtocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.createNew("ModbusProtocolAlarmUnitRunStatusItemsConfigTableInfoDiv_id");
				protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.createTable(data);
			}else{
				protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.classes = classes;
				protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.setData(data);
			}
		},
		failure:function(){ 
			if(Ext.getCmp("ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError); 
		},
		params: { protocolName:protocolName, classes:classes, code:code }
	});
};

var ProtocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        var emailEnabled = emailConfig && emailConfig.enable;

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) { return { id: row.id, code: row.code, value: row.value }; });
	            return data.map(function (row) {
	                return [row.checked ? 1 : 0, row.id || '', row.title || '', row.delay || '', row.retriggerTime || '', row.alarmLevel || '', row.isSendMessage || '', row.isSendMail || ''];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return { checked: row[0] == 1, id: extra.id, title: row[2], delay: row[3], retriggerTime: row[4], alarmLevel: row[5], isSendMessage: row[6], isSendMail: row[7], code: extra.code, value: extra.value };
	            });
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                var isClasses3 = (helper.classes == 3);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 8; c++) {
	                    	if (!emailEnabled && (c === 6 || c === 7)) continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        var isEditable = (isEdit && isClasses3);
	                        if (c >= 1 && c <= 2) isEditable = false;
	                        el.style.color = '#000000';
	                        el.style.backgroundColor = isEditable ? '' : 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);
	        };
	        
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var fixedWidths = 40 + 50; // 0列和1列固定宽度（复选框+序号）
	                var availableWidth = containerWidth - fixedWidths - 5; // 减去安全余量防滚动条
	                
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                // 从索引 2 开始计算
	                for (var i = 2; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        var w = cols[i].width || 100;
	                        visibleCols.push({ index: i, width: w });
	                        totalBaseWidth += w;
	                    }
	                }
	                
	                if (totalBaseWidth > 0 && availableWidth > 0) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        instance.setWidth(visibleCols[j].index, Math.floor(visibleCols[j].width * ratio));
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	            var sheetData = helper.to2DArray(data);

	            var cols = [
	                { type: 'checkbox', title: '', width: 40 }, 
	                { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.name, width: 80, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.delay + '(s)', width: 100 }, 
	                { type: 'text', title: loginUserLanguageResource.retriggerTime + '(s)', width: 100 },
	                { type: 'dropdown', title: loginUserLanguageResource.alarmLevel, width: 120, source: [loginUserLanguageResource.normal, loginUserLanguageResource.alarmLevel1, loginUserLanguageResource.alarmLevel2, loginUserLanguageResource.alarmLevel3] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendMessage, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] },
	                { type: emailEnabled ? 'dropdown' : 'hidden', title: loginUserLanguageResource.isSendEmail, width: 120, source: [loginUserLanguageResource.yes, loginUserLanguageResource.no] }
	            ];

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%', contextMenu: false,
	                onload: function () { helper.applyReadOnlyStyles(); },
	                oneditionstart: function (worksheet, cell, x, y) { if (!isEdit || helper.classes != 3 || (x >= 1 && x <= 2)) return false; },
	                worksheets: [{ rowHeaders: false, data: sheetData, columns: cols, defaultRowHeight: 23, columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) { if (!isEdit || helper.classes != 3 || (col >= 1 && col <= 2)) return { readOnly: true }; return {}; } }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };
	        helper.setData = function (data) { if (helper.sheet) { helper.sheet.setData(helper.to2DArray(data)); helper.applyReadOnlyStyles(); } else { helper.createTable(data); } };
	        helper.destroy = function () { if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; } };
	        return helper;
	    }
	};

function SaveModbusProtocolAlarmUnitConfigTreeData(){
	var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitConfigSelectRow_Id").getValue();
	if(selectRow!=''){
		var selectedItem=Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getStore().getAt(selectRow);
		if(selectedItem.data.classes==3){//选中的是报警单元
			var saveData={};
			saveData.id=selectedItem.data.id;
			saveData.unitCode=selectedItem.data.code;
			saveData.unitName=selectedItem.data.text;
			saveData.oldUnitName=selectedItem.data.text;
			saveData.protocol=selectedItem.data.protocol;
			
			if(Ext.getCmp("ModbusProtocolAlarmUnitConfigRightTabPanel_Id").getActiveTab().id=='ModbusProtocolAlarmUnitPropertiesConfigPanel_Id'){
				var propertiesData=protocolConfigAlarmUnitPropertiesHandsontableHelper.hot.getData();
				saveData.unitName=isNotVal(propertiesData[0][2])?propertiesData[0][2]:"";
				saveData.calculateType = 0;
	            if (propertiesData[1][2] == loginUserLanguageResource.SRPCalculate) {
	            	saveData.calculateType = 1;
	            } else if (propertiesData[1][2] == loginUserLanguageResource.PCPCalculate) {
	            	saveData.calculateType = 2;
	            }
	            saveData.sort=isNotVal(propertiesData[2][2])?propertiesData[2][2]:"";
				saveData.remark=isNotVal(propertiesData[3][2])?propertiesData[3][2]:"";
				SaveModbusProtocolAlarmUnitConfigData(saveData);
			}else if(Ext.getCmp("ModbusProtocolAlarmUnitConfigRightTabPanel_Id").getActiveTab().id=='ModbusProtocolAlarmUnitItemsConfigTabPanel_Id'){
				var alarmItemsData = null;
				var calAlarmItemsData=null;
				
				if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTabPanel_Id").getActiveTab().id=="ModbusProtocolAlarmUnitNumItemsConfigTableInfoPanel_Id"){
					saveData.resolutionMode=2;
					alarmItemsData = protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getData();
	        	}else if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTabPanel_Id").getActiveTab().id=="ModbusProtocolAlarmUnitSwitchItemsConfigTableInfoPanel_Id"){
	        		saveData.resolutionMode=0;
	        		alarmItemsData = protocolAlarmUnitConfigSwitchItemsHandsontableHelper.hot.getData();
	        		
	        		var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsSelectRow_Id").getValue();
					var gridStore=Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsGridPanel_Id").getStore();
					if(gridStore.getCount()>0){
						var selectedItem=gridStore.getAt(selectRow);
						saveData.alarmItemName=selectedItem.data.title;
						saveData.alarmItemAddr=selectedItem.data.addr;
						saveData.alarmItemCode=selectedItem.data.itemCode;
						saveData.alarmItemHighLowByte=selectedItem.data.highLowByte;
					}
	        	}else if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTabPanel_Id").getActiveTab().id=="ModbusProtocolAlarmUnitEnumItemsConfigTableInfoPanel_Id"){
	        		saveData.resolutionMode=1;
	        		alarmItemsData = protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getData();
	        		
	        		var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsSelectRow_Id").getValue();
					var gridStore=Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsGridPanel_Id").getStore();
					if(gridStore.getCount()>0){
						var selectedItem=gridStore.getAt(selectRow);
						saveData.alarmItemName=selectedItem.data.title;
						saveData.alarmItemAddr=selectedItem.data.addr;
						saveData.alarmItemCode=selectedItem.data.itemCode;
					}
	        	}else if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTabPanel_Id").getActiveTab().id=="ModbusProtocolAlarmUnitCommStatusConfigTableInfoPanel_Id"){
	        		saveData.resolutionMode=3;
	        		alarmItemsData = protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getData();
	        	}else if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTabPanel_Id").getActiveTab().id=="ModbusProtocolAlarmUnitRunStatusConfigTableInfoPanel_Id"){
	        		saveData.resolutionMode=6;
	        		alarmItemsData = protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getData();
	        	}else if(Ext.getCmp("ModbusProtocolAlarmUnitItemsConfigTabPanel_Id").getActiveTab().id=="ModbusProtocolAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id"){
	        		saveData.resolutionMode=4;
	        		alarmItemsData = protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getData();
	        	}
				saveData.alarmItems=[];
				Ext.Array.each(alarmItemsData, function (name, index, countriesItSelf) {
					if(saveData.resolutionMode==2){//数据量
						var item={};
						item.alarmSign=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'checked')?1:0;
						item.itemName=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'title');
						item.upperLimit=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'upperLimit');
						item.lowerLimit=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'lowerLimit');
						item.hystersis=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'hystersis');
						item.delay=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'delay');
						item.retriggerTime=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'retriggerTime');
						item.alarmLevel=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'alarmLevel');
						item.isSendMessage=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMessage');
						item.isSendMail=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMail');
						item.itemCode=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'code');
						item.type=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'type');
						if(item.type==2){
							item.itemAddr=protocolAlarmUnitConfigNumItemsHandsontableHelper.hot.getDataAtRowProp(index,'addr');
						}
						if(item.alarmSign==1
								|| isNotVal(item.upperLimit)
								|| isNotVal(item.lowerLimit)
								|| isNotVal(item.hystersis)
								|| isNotVal(item.delay)
								|| isNotVal(item.retriggerTime)
								|| isNotVal(item.alarmLevel)
								|| isNotVal(item.isSendMessage)
								|| isNotVal(item.isSendMail)
								){
							saveData.alarmItems.push(item);
						}
					}else if(saveData.resolutionMode==0){//开关量
						var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsSelectRow_Id").getValue();
						var gridStore=Ext.getCmp("ModbusProtocolAlarmUnitSwitchItemsGridPanel_Id").getStore();
						if(gridStore.getCount()>0){
							var item={};
							var selectedItem=gridStore.getAt(selectRow);
							item.bitIndex=alarmItemsData[index][2];
							item.itemName=selectedItem.data.title;
							item.itemAddr=selectedItem.data.addr;
							item.itemCode=selectedItem.data.itemCode;
							if(alarmItemsData[index][4]==alarmItemsData[index][11]){
								item.value=1;
							}else{
								item.value=0;
							}
							
							item.alarmSign=protocolAlarmUnitConfigSwitchItemsHandsontableHelper.hot.getDataAtRowProp(index,'checked')?1:0;
							item.delay=protocolAlarmUnitConfigSwitchItemsHandsontableHelper.hot.getDataAtRowProp(index,'delay');
							item.retriggerTime=protocolAlarmUnitConfigSwitchItemsHandsontableHelper.hot.getDataAtRowProp(index,'retriggerTime');
							item.alarmLevel=protocolAlarmUnitConfigSwitchItemsHandsontableHelper.hot.getDataAtRowProp(index,'alarmLevel');
							item.isSendMessage=protocolAlarmUnitConfigSwitchItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMessage');
							item.isSendMail=protocolAlarmUnitConfigSwitchItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMail');
							
							item.type=saveData.resolutionMode;
							
							if(item.alarmSign==1
									|| isNotVal(item.delay)
									|| isNotVal(item.retriggerTime)
									|| isNotVal(item.alarmLevel)
									|| item.isSendMessage==loginUserLanguageResource.yes
									|| item.isSendMail==loginUserLanguageResource.yes
									){
								saveData.alarmItems.push(item);
							}
						}
					}else if(saveData.resolutionMode==1){//枚举量
						var selectRow= Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsSelectRow_Id").getValue();
						var gridStore=Ext.getCmp("ModbusProtocolAlarmUnitEnumItemsGridPanel_Id").getStore();
						if(gridStore.getCount()>0){
							var item={};
							var selectedItem=gridStore.getAt(selectRow);
							item.itemName=selectedItem.data.title;
							item.itemAddr=selectedItem.data.addr;
							item.itemCode=selectedItem.data.itemCode;
							
							
							item.alarmSign=protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getDataAtRowProp(index,'checked')?1:0;
							
							item.value=protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getDataAtRowProp(index,'value');
							item.delay=protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getDataAtRowProp(index,'delay');
							item.retriggerTime=protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getDataAtRowProp(index,'retriggerTime');
							item.alarmLevel=protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getDataAtRowProp(index,'alarmLevel');
							item.isSendMessage=protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMessage');
							item.isSendMail=protocolAlarmUnitConfigEnumItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMail');
							item.type=saveData.resolutionMode;
							
							if(item.alarmSign==1
									|| isNotVal(item.delay)
									|| isNotVal(item.retriggerTime)
									|| isNotVal(item.alarmLevel)
									|| isNotVal(item.isSendMessage)
									|| isNotVal(item.isSendMail)
									){
								saveData.alarmItems.push(item);
							}
						}
					}else if(saveData.resolutionMode==3){//通信状态
						var item={};
						item.alarmSign=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'checked')?1:0;
						item.itemName=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'title');
						
						item.delay=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'delay');
						item.retriggerTime=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'retriggerTime');
						item.alarmLevel=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'alarmLevel');
						
						item.isSendMessage=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMessage');
						item.isSendMail=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMail');
						item.itemCode=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'code');
						item.value=protocolAlarmUnitConfigCommStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'value');
						
						item.type=saveData.resolutionMode;
						
						if(item.alarmSign==1
								|| isNotVal(item.delay)
								|| isNotVal(item.retriggerTime)
								|| isNotVal(item.alarmLevel)
								|| isNotVal(item.isSendMessage)
								|| isNotVal(item.isSendMail)
								){
							saveData.alarmItems.push(item);
						}
						
					}else if(saveData.resolutionMode==6){//运行状态
						var item={};
						item.alarmSign=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'checked')?1:0;
						item.itemName=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'title');
						
						item.delay=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'delay');
						item.retriggerTime=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'retriggerTime');
						item.alarmLevel=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'alarmLevel');
						
						item.isSendMessage=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMessage');
						item.isSendMail=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMail');
						item.itemCode=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'code');
						item.value=protocolAlarmUnitConfigRunStatusItemsHandsontableHelper.hot.getDataAtRowProp(index,'value');
						
						item.type=saveData.resolutionMode;
						
						if(item.alarmSign==1
								|| isNotVal(item.delay)
								|| isNotVal(item.retriggerTime)
								|| isNotVal(item.alarmLevel)
								|| isNotVal(item.isSendMessage)
								|| isNotVal(item.isSendMail)
								){
							saveData.alarmItems.push(item);
						}
					}else if(saveData.resolutionMode==4){//功图工况
						var item={};
						item.alarmSign=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'checked')?1:0;
						item.itemName=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'title');
						
						item.delay=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'delay');
						item.retriggerTime=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'retriggerTime');
						item.alarmLevel=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'alarmLevel');
						
						item.isSendMessage=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMessage');
						item.isSendMail=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'isSendMail');
						
						item.itemCode=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'code');
						item.value=protocolAlarmUnitConfigFESDiagramConditionsItemsHandsontableHelper.hot.getDataAtRowProp(index,'code');
						
						item.type=saveData.resolutionMode;
						
						if(item.alarmSign==1
								|| isNotVal(item.delay)
								|| isNotVal(item.retriggerTime)
								|| isNotVal(item.alarmLevel)
								|| isNotVal(item.isSendMessage)
								|| isNotVal(item.isSendMail)
								){
							saveData.alarmItems.push(item);
						}
					}
				});
				
				grantAlarmItemsPermission(saveData);
			}
		}
	}
};

function SaveModbusProtocolAlarmUnitConfigData(saveData){
	Ext.Ajax.request({
		method:'POST',
		async :  false,
		url:context + '/acquisitionUnitManagerController/saveModbusProtocolAlarmUnitData',
		success:function(response) {
			data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				if(saveData.delidslist!=undefined && saveData.delidslist.length>0){
					Ext.getCmp("ModbusProtocolAlarmUnitConfigSelectRow_Id").setValue(0);
					Ext.getCmp("AlarmUnitTreeSelectUnitId_Id").setValue(0);
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
				}else{
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				}
				Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getStore().load();
            	
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			data: JSON.stringify(saveData),
        }
	});
};

function grantAlarmItemsPermission(saveData){
	Ext.Ajax.request({
		method:'POST',
		async :  false,
		url:context + '/acquisitionUnitManagerController/grantAlarmItemsToAlarmUnitPermission',
		success:function(response) {
			data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				if(saveData.delidslist!=undefined && saveData.delidslist.length>0){
					Ext.getCmp("ModbusProtocolAlarmUnitConfigSelectRow_Id").setValue(0);
					Ext.getCmp("AlarmUnitTreeSelectUnitId_Id").setValue(0);
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
				}else{
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				}
				Ext.getCmp("ModbusProtocolAlarmUnitConfigTreeGridPanel_Id").getStore().load();
            	
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			data: JSON.stringify(saveData),
        }
	});
}


function createModbusProtocolAddrMappingEnumOrSwitchItemsColumn(columnInfo) {
    var myArr = columnInfo;
    var myColumns = "[";
    for (var i = 0; i < myArr.length; i++) {
        var attr = myArr[i];
        var width_ = "";
        var lock_ = "";
        var hidden_ = "";
        if (attr.hidden == true) {
            hidden_ = ",hidden:true";
        }
        if (isNotVal(attr.lock)) {
            //lock_ = ",locked:" + attr.lock;
        }
        if (isNotVal(attr.width)) {
            width_ = ",width:" + attr.width;
        }
        myColumns += "{text:'" + attr.header + "',lockable:true,align:'center' "+width_;
        if (attr.dataIndex.toUpperCase() == 'id'.toUpperCase()) {
            myColumns += ",xtype: 'rownumberer',sortable : false,locked:false";
        }else {
            var flex=1;
        	if(attr.dataIndex.toUpperCase() == 'title'.toUpperCase()){
        		flex=8;
            }
        	myColumns += hidden_ + lock_ + ",flex:"+flex+",sortable:false,dataIndex:'" + attr.dataIndex + "',renderer:function(value){if(isNotVal(value)){return \"<span data-qtip=\"+(value==undefined?\"\":value)+\">\"+(value==undefined?\"\":value)+\"</span>\";}}";
            //        	myColumns += hidden_ + lock_ + width_ + ",sortable : false,dataIndex:'" + attr.dataIndex + "'";
        }
        myColumns += "}";
        if (i < myArr.length - 1) {
            myColumns += ",";
        }
    }
    myColumns += "]";
    return myColumns;
};
