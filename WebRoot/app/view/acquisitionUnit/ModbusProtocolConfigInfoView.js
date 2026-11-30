//var protocolItemsConfigHandsontableHelper=null;
//var protocolPropertiesHandsontableHelper=null;
//var protocolItemsMeaningConfigHandsontableHelper=null;
//var protocolSwitchingValueBitStatusConfigHandsontableHelper=null;
// ===== 表格引擎开关 =====
// true  → 使用 jSpreadsheet CE v5
// false → 使用 Handsontable
var USE_JSPREADSHEET_FOR_PROTOCOL_ITEMS = true;
var protocolItemsConfigJspreadsheetHelper = null;
Ext.define('AP.view.acquisitionUnit.ModbusProtocolConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolConfigInfoView',
    layout: "fit",
    id:'modbusProtocolConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	Ext.apply(me, {
    		items: [{
            	tbar: [{
                    id: 'ModbusProtocolAddrMappingConfigSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAddrMappingConfigSelectProtocolId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAddNewProtocolName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    id: 'ModbusProtocolAddrMappingItemsSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ProtocolExtendedFieldHighLowByteSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden:false,
                    handler: function (v, o) {
                    	var treeGridPanel = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id");
                        if (isNotVal(treeGridPanel)) {
                        	treeGridPanel.getStore().load();
                        }else{
                        	Ext.create('AP.store.acquisitionUnit.ModbusProtocolTreeInfoStore');
                        }
                    }
        		},'->',{
        			xtype: 'button',
                    text: loginUserLanguageResource.addProtocol,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
                    	addModbusProtocolAddrMappingConfigData();
        			}
        		},"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.save,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'save',
        			handler: function (v, o) {
        				SaveModbusProtocolAddrMappingConfigTreeData();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.fieldMappingTable,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.DatabaseColumnMappingWindow", {
                            title: loginUserLanguageResource.fieldMappingTable
                        });
                        window.show();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolWindow");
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
        				if(selectedDeviceTypeId!=""){
        					var window = Ext.create("AP.view.acquisitionUnit.ImportProtocolWindow");
                            window.show();
        				}
        				Ext.getCmp("ImportProtocolWinTabLabel_Id").setHtml(loginUserLanguageResource.owningDeviceType+":<font color=red>"+selectedDeviceTypeName+"</font>,"+loginUserLanguageResource.pleaseConfirm+"<br/>&nbsp;");
        				Ext.getCmp("ImportProtocolWinTabLabel_Id").show();
        			    
        			    Ext.getCmp('ImportProtocolWinDeviceType_Id').setValue(selectedDeviceTypeId);
        				
        			}
                },'-', {
        			xtype: 'button',
        			text:loginUserLanguageResource.protocoDeviceTypeChange,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'move',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ProtocoDeviceTypeChangeWindow", {
                            title: loginUserLanguageResource.protocoDeviceTypeChange
                        });
                        window.show();
                        Ext.create("AP.store.acquisitionUnit.ProtocolDeviceTypeChangeProtocolListStore");
                        Ext.create("AP.store.acquisitionUnit.ProtocolDeviceTypeChangeDeviceTypeListStore");
        			}
        		}],
                layout: "border",
                items: [{
                	region: 'west',
                	width:'17%',
                	title:loginUserLanguageResource.protocolConfig,
                	layout: 'fit',
                	id:"ModbusProtocolAddrMappingConfigPanel_Id",
                	border: false,
                	collapsible: true,
                    split: true
                },{
                	region: 'center',
                	border: false,
                	header: false,
                	xtype: 'tabpanel',
                    id:"ProtocolConfigRightTabPanel_Id",
                    activeTab: 1,
                    tabBar:{
                		items: [{
                            xtype: 'tbfill'
                        },{
                        	xtype: 'label',
                        	id: 'ProtocolConfigInformationLabel_Id',
                        	hidden:true,
                        	html: ''
                        },{
                        	xtype: 'label',
                        	hidden:false,
                        	html: '&nbsp;'
                        }]
                	},
                    items:[{
                    	id:"ProtocolPropertiesConfigRightTabPanel_Id",
                    	title:loginUserLanguageResource.properties,
                    	layout: 'fit',
                        html:'<div class="ModbusProtocolAddrMappingPropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAddrMappingPropertiesTableInfoDiv_id"></div></div>',
                        listeners: {
                            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            	if(protocolPropertiesHandsontableHelper!=null 
                            			&& protocolPropertiesHandsontableHelper.hot!=undefined
                            			&& typeof protocolPropertiesHandsontableHelper.hot.updateSettings === 'function'){
//                            		protocolPropertiesHandsontableHelper.hot.refreshDimensions();
                            		var newWidth=width;
                            		var newHeight=height;
                            		var header=thisPanel.getHeader();
                            		if(header){
                            			newHeight=newHeight-header.lastBox.height-2;
                            		}
                            		protocolPropertiesHandsontableHelper.hot.updateSettings({
                            			width:newWidth,
                            			height:newHeight
                            		});
                            	}
                            }
                        }
                    },{
                    	id:"ProtocolContentConfigRightTabPanel_Id",
                    	border: false,
                        title:loginUserLanguageResource.config,
                        layout: "border",
                        iconCls: 'check3',
                        items: [{
                        	region: 'center',
                        	title:loginUserLanguageResource.acqAndCtrlItemConfig,
                        	layout: 'fit',
                        	header:false,
                        	id:'ModbusProtocolAddrMappingItemsConfigTabPanel_Id',
                            html:'<div id="ModbusProtocolAddrMappingItemsConfigTableInfoDiv_id" style="width:100%;height:100%;"></div>',
                            listeners: {
                                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                	if (protocolItemsConfigJspreadsheetHelper && protocolItemsConfigJspreadsheetHelper.sheet) {
                                        protocolItemsConfigJspreadsheetHelper.syncViewport();
                                    }
                                	
//                                	if(protocolItemsConfigHandsontableHelper!=null 
//                                			&& protocolItemsConfigHandsontableHelper.hot!=undefined
//                                			&& typeof protocolItemsConfigHandsontableHelper.hot.updateSettings === 'function'){
////                                		protocolItemsConfigHandsontableHelper.hot.refreshDimensions();
//                                		var newWidth=width;
//                                		var newHeight=height;
//                                		var header=thisPanel.getHeader();
//                                		if(header){
//                                			newHeight=newHeight-header.lastBox.height-2;
//                                		}
//                                		protocolItemsConfigHandsontableHelper.hot.updateSettings({
//                                			width:newWidth,
//                                			height:newHeight
//                                		});
//                                	}
                                }
                            }
                        },{
                        	region: 'east',
                        	width:'20%',
                        	title:loginUserLanguageResource.meaning,
                        	id:'ModbusProtocolAddrMappingItemsMeaningConfigPanel_Id',
//                        	header:false,
                        	collapsible: true,
                        	collapsed: false,
                            split: true,
                            layout: 'border',
                            items:[{
                            	region: 'center',
                            	header:false,
                            	layout: 'fit',
                                html:'<div class="ModbusProtocolAddrMappingItemsMeaningTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAddrMappingItemsMeaningTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if(protocolItemsMeaningConfigHandsontableHelper!=null 
                                    			&& protocolItemsMeaningConfigHandsontableHelper.hot!=undefined
                                    			&& typeof protocolItemsMeaningConfigHandsontableHelper.hot.updateSettings === 'function'){
//                                    		protocolItemsMeaningConfigHandsontableHelper.hot.refreshDimensions();
                                    		var newWidth=width;
                                    		var newHeight=height;
                                    		var header=thisPanel.getHeader();
                                    		if(header){
                                    			newHeight=newHeight-header.lastBox.height-2;
                                    		}
                                    		protocolItemsMeaningConfigHandsontableHelper.hot.updateSettings({
                                    			width:newWidth,
                                    			height:newHeight
                                    		});
                                    	}
                                    }
                                }
                            },{
                            	region: 'south',
                            	height:'50%',
                            	title:loginUserLanguageResource.switchingValueBitStatusConfig,
                            	id:'ProtocolSwitchingValueBitStatusConfigPanel_Id',
                            	hidden: true,
//                            	header:false,
                            	collapsible: true,
                            	collapsed: false,
                                split: true,
                                layout: 'fit',
                                html:'<div class="ProtocolSwitchingValueBitStatusTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolSwitchingValueBitStatusTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if(protocolSwitchingValueBitStatusConfigHandsontableHelper!=null 
                                    			&& protocolSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined
                                    			&& typeof protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.updateSettings === 'function'){
                                    		var newWidth=width;
                                    		var newHeight=height;
                                    		var header=thisPanel.getHeader();
                                    		if(header){
                                    			newHeight=newHeight-header.lastBox.height-2;
                                    		}
                                    		protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.updateSettings({
                                    			width:newWidth,
                                    			height:newHeight
                                    		});
                                    	}
                                    }
                                }
                            }]
                        }]
                    },{
                    	id:"ProtocolExtendedFieldConfigRightTabPanel_Id",
                    	title:loginUserLanguageResource.extendedField,
                    	hidden:false,
                    	xtype: 'tabpanel',
                        activeTab: 0,
                        items:[{
                        	id:"ProtocolExtendedFieldConfigSecondaryCalculationPanel_Id",
                        	border: false,
                            title:loginUserLanguageResource.numericCalculation,
                            layout: "border",
                            iconCls: 'check3',
                            layout: 'fit',
                            html:'<div class="ProtocolExtendedFieldTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldTableInfoDiv_id"></div></div>',
                            listeners: {
                                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                	if(protocolExtendedFieldConfigHandsontableHelper!=null 
                                			&& protocolExtendedFieldConfigHandsontableHelper.hot!=undefined
                                			&& typeof protocolExtendedFieldConfigHandsontableHelper.hot.updateSettings === 'function'){
                                		var newWidth=width;
                                		var newHeight=height;
                                		var header=thisPanel.getHeader();
                                		if(header){
                                			newHeight=newHeight-header.lastBox.height-2;
                                		}
                                		protocolExtendedFieldConfigHandsontableHelper.hot.updateSettings({
                                			width:newWidth,
                                			height:newHeight
                                		});
                                	}
                                }
                            }
                        },{
                        	id:"ProtocolExtendedFieldConfigHighLowBytePanel_Id",
                        	border: false,
                            title: loginUserLanguageResource.highLowByte,
                            layout: "border",
                            items:[{
                            	region: 'center',
                            	layout: 'fit',
                            	header:false,
                            	id:'ProtocolExtendedFieldConfigHighLowByteItemsConfigPanel_Id',
                            	html:'<div class="ProtocolExtendedFieldHighLowByteTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldHighLowByteTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if(protocolExtendedFieldHighLowByteConfigHandsontableHelper!=null 
                                    			&& protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot!=undefined
                                    			&& typeof protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.updateSettings === 'function'){
                                    		var newWidth=width;
                                    		var newHeight=height;
                                    		var header=thisPanel.getHeader();
                                    		if(header){
                                    			newHeight=newHeight-header.lastBox.height-2;
                                    		}
                                    		protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.updateSettings({
                                    			width:newWidth,
                                    			height:newHeight
                                    		});
                                    	}
                                    }
                                }
                            },{
                            	region: 'east',
                            	width:'20%',
                            	title:loginUserLanguageResource.meaning,
                            	id:'ProtocolExtendedFieldConfigHighLowByteItemsMeaningConfigPanel_Id',
//                            	header:false,
                            	collapsible: true,
                            	collapsed: false,
                                split: true,
                                layout: 'border',
                                items:[{
                                	region: 'center',
                                	header:false,
                                	layout: 'fit',
                                    html:'<div class="ProtocolExtendedFieldConfigHighLowByteItemsMeaningTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldConfigHighLowByteItemsMeaningTableInfoDiv_id"></div></div>',
                                    listeners: {
                                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                        	if(protocolExtendedFieldMeaningConfigHandsontableHelper!=null 
                                        			&& protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=undefined
                                        			&& typeof protocolExtendedFieldMeaningConfigHandsontableHelper.hot.updateSettings === 'function'){
                                        		var newWidth=width;
                                        		var newHeight=height;
                                        		var header=thisPanel.getHeader();
                                        		if(header){
                                        			newHeight=newHeight-header.lastBox.height-2;
                                        		}
                                        		protocolExtendedFieldMeaningConfigHandsontableHelper.hot.updateSettings({
                                        			width:newWidth,
                                        			height:newHeight
                                        		});
                                        	}
                                        }
                                    }
                                },{
                                	region: 'south',
                                	height:'50%',
                                	title:loginUserLanguageResource.switchingValueBitStatusConfig,
                                	id:'ProtocolExtendedFieldSwitchingValueBitStatusConfigPanel_Id',
                                	hidden: true,
//                                	header:false,
                                	collapsible: true,
                                	collapsed: false,
                                    split: true,
                                    layout: 'fit',
                                    html:'<div class="ProtocolExtendedFieldSwitchingValueBitStatusConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldSwitchingValueBitStatusConfigTableInfoDiv_id"></div></div>',
                                    listeners: {
                                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                        	if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper!=null 
                                        			&& protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined
                                        			&& typeof protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.updateSettings === 'function'){
                                        		var newWidth=width;
                                        		var newHeight=height;
                                        		var header=thisPanel.getHeader();
                                        		if(header){
                                        			newHeight=newHeight-header.lastBox.height-2;
                                        		}
                                        		protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.updateSettings({
                                        			width:newWidth,
                                        			height:newHeight
                                        		});
                                        	}
                                        }
                                    }
                                }]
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
                				var record= Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
                				if(newCard.id=="ProtocolExtendedFieldConfigSecondaryCalculationPanel_Id"){
                					if(record.data.classes==0){
                                		if(protocolExtendedFieldConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldConfigHandsontableHelper=null;
                        				}
                                	}else if(record.data.classes==1){
                                		CreateProtocolExtendedFieldConfigInfoTable(record.data.text,record.data.classes,record.data.code);
                                	}
                            	}else if(newCard.id=="ProtocolExtendedFieldConfigHighLowBytePanel_Id"){
                            		if(record.data.classes==0){
                            			if(protocolExtendedFieldHighLowByteConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldHighLowByteConfigHandsontableHelper=null;
                        				}
                        				if(protocolExtendedFieldMeaningConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldMeaningConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldMeaningConfigHandsontableHelper=null;
                        				}
                        				if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper=null;
                        				}
                                	}else if(record.data.classes==1){
                                		CreateProtocolExtendedFieldHighLowByteConfigInfoTable(record.data.text,record.data.classes,record.data.code);
                            		}
                            	}
                            }
                        }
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
            				var record= Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
                        	if(newCard.id=="ProtocolPropertiesConfigRightTabPanel_Id"){
                        		CreateProtocolConfigAddrMappingPropertiesInfoTable(record.data);
                        	}else if(newCard.id=="ProtocolContentConfigRightTabPanel_Id"){
                        		if(record.data.classes==0){
                            		if(protocolItemsConfigHandsontableHelper!=null){
                    					if(protocolItemsConfigHandsontableHelper.hot!=undefined){
                    						protocolItemsConfigHandsontableHelper.hot.destroy();
                    					}
                    					protocolItemsConfigHandsontableHelper=null;
                    				}
                            		if(protocolItemsMeaningConfigHandsontableHelper!=null){
                    					if(protocolItemsMeaningConfigHandsontableHelper.hot!=undefined){
                    						protocolItemsMeaningConfigHandsontableHelper.hot.destroy();
                    					}
                    					protocolItemsMeaningConfigHandsontableHelper=null;
                    				}
                            		if(protocolSwitchingValueBitStatusConfigHandsontableHelper!=null){
                    					if(protocolSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined){
                    						protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.destroy();
                    					}
                    					protocolSwitchingValueBitStatusConfigHandsontableHelper=null;
                    				}
                            	}else if(record.data.classes==1){
                            		CreateModbusProtocolAddrMappingItemsConfigInfoTable(record.data.text,record.data.classes,record.data.code);
                            	}
                        	}else if(newCard.id=="ProtocolExtendedFieldConfigRightTabPanel_Id"){
                        		if(Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolExtendedFieldConfigSecondaryCalculationPanel_Id') {
                        			if(record.data.classes==0){
                                		if(protocolExtendedFieldConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldConfigHandsontableHelper=null;
                        				}
                                	}else if(record.data.classes==1){
                                		CreateProtocolExtendedFieldConfigInfoTable(record.data.text,record.data.classes,record.data.code);
                                	}
                        		}else if (Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolExtendedFieldConfigHighLowBytePanel_Id') {
                        			if(record.data.classes==0){
                        				if(protocolExtendedFieldHighLowByteConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldHighLowByteConfigHandsontableHelper=null;
                        				}
                        				if(protocolExtendedFieldMeaningConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldMeaningConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldMeaningConfigHandsontableHelper=null;
                        				}
                        				if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper!=null){
                        					if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined){
                        						protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.destroy();
                        					}
                        					protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper=null;
                        				}
                                	}else if(record.data.classes==1){
                                		CreateProtocolExtendedFieldHighLowByteConfigInfoTable(record.data.text,record.data.classes,record.data.code);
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

function CreateModbusProtocolAddrMappingItemsConfigInfoTable(protocolName,classes,code){
	if(Ext.getCmp("ModbusProtocolAddrMappingItemsConfigTabPanel_Id")!=undefined){
		Ext.getCmp("ModbusProtocolAddrMappingItemsConfigTabPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
	var tabPanel = Ext.getCmp("ProtocolConfigRightTabPanel_Id");
	var showInfo=tabPanel.getActiveTab().title;
	if(isNotVal(protocolName)){
		showInfo="【<font color=red>"+protocolName+"</font>】"+showInfo+"&nbsp;"
	}
	Ext.getCmp("ProtocolConfigInformationLabel_Id").setHtml(showInfo);
    Ext.getCmp("ProtocolConfigInformationLabel_Id").show();
	
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAddrMappingItemsConfigTabPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAddrMappingItemsConfigTabPanel_Id").getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);
			var dataLength=result.totalRoot.length;
			var defultNullData=[];
			var defultDataLength=100;
			for(var i=0;i<defultDataLength;i++){
				var nullData={};
				defultNullData.push(nullData);
			}
			
			if(dataLength<defultDataLength){
				if(defultDataLength-dataLength<10){
					for(var i=0;i<10;i++){
						var nullData={};
						result.totalRoot.push(nullData);
					}
				}else{
					for(var i=dataLength;i<defultDataLength;i++){
						var nullData={};
						result.totalRoot.push(nullData);
					}
				}
			}else{
				for(var i=0;i<10;i++){
					var nullData={};
					result.totalRoot.push(nullData);
				}
			}
			
			// ========== 并行分支：根据开关选择引擎 ==========
			if (USE_JSPREADSHEET_FOR_PROTOCOL_ITEMS) {
			    // ---------- jSpreadsheet 分支 ----------
			    if (protocolItemsConfigJspreadsheetHelper == null || protocolItemsConfigJspreadsheetHelper.sheet == null) {
			        protocolItemsConfigJspreadsheetHelper = ProtocolItemsConfigJspreadsheetHelper.createNew(
			            "ModbusProtocolAddrMappingItemsConfigTableInfoDiv_id"
			        );
			    }

			    if (dataLength === 0) {
			        protocolItemsConfigJspreadsheetHelper.Data = defultNullData;
			        protocolItemsConfigJspreadsheetHelper.createTable(defultNullData);
			    } else {
			        protocolItemsConfigJspreadsheetHelper.Data = result.totalRoot;
			        if (protocolItemsConfigJspreadsheetHelper.sheet) {
			            protocolItemsConfigJspreadsheetHelper.sheet.setData(
			                protocolItemsConfigJspreadsheetHelper.to2DArray(result.totalRoot)
			            );
			        } else {
			            protocolItemsConfigJspreadsheetHelper.createTable(result.totalRoot);
			        }
			    }

			    // 选中行 & 联动含义表
			    if (dataLength === 0) {
			        Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue('');
			        CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable('', '', '', '', '', '', true);
			    } else {
			        var selectedRow = Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
			        var targetRow = dataLength > parseInt(selectedRow) ? parseInt(selectedRow) : 0;
			        protocolItemsConfigJspreadsheetHelper.sheet.updateSelectionFromCoords(1, targetRow, 1, targetRow);
			        Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(targetRow);

			        var d = protocolItemsConfigJspreadsheetHelper.sheet.getData();
			        var itemTitle = d[targetRow][1];
			        var itemAddr = d[targetRow][2];
			        var highLowByte = d[targetRow][3];
			        var resolutionMode = d[targetRow][12];
			        var quantity = d[targetRow][5];
			        var protocolCode = protocolItemsConfigJspreadsheetHelper.getSelectedProtocolCode();
			        CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(
			            protocolCode, itemTitle, itemAddr, highLowByte, resolutionMode, quantity, true
			        );
			    }

			    // 初始化重复映射
			    protocolItemsConfigJspreadsheetHelper.initTitleDataMap(protocolItemsConfigJspreadsheetHelper.Data);
			    protocolItemsConfigJspreadsheetHelper.initAddressDataMap(protocolItemsConfigJspreadsheetHelper.Data);

			} else {
			    // ---------- 原 Handsontable 分支（原封不动） ----------
				if(protocolItemsConfigHandsontableHelper==null || protocolItemsConfigHandsontableHelper.hot==undefined){
					protocolItemsConfigHandsontableHelper = ProtocolItemsConfigHandsontableHelper.createNew("ModbusProtocolAddrMappingItemsConfigTableInfoDiv_id");
					var colHeaders="[" 
						+"['','',{label: '"+loginUserLanguageResource.lowerComputer+"', colspan: 6},{label: '"+loginUserLanguageResource.upperComputer+"', colspan: 5}]," 
						+"['"+loginUserLanguageResource.idx+"','"+loginUserLanguageResource.name+"','"+loginUserLanguageResource.startAddress+"','"+loginUserLanguageResource.highLowByte+"','"+loginUserLanguageResource.storeDataType+"','"+loginUserLanguageResource.quantity+"','"+loginUserLanguageResource.RWType+"','"+loginUserLanguageResource.acqMode+"','"+loginUserLanguageResource.IFDataType+"','"+loginUserLanguageResource.prec+"','"+loginUserLanguageResource.ratio+"','"+loginUserLanguageResource.unit+"','"+loginUserLanguageResource.resolutionMode+"']" 
						+"]";
					var columns="[{data:'id'},{data:'title'},"
						 	+"{data:'addr',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num(val, callback,this.row, this.col,protocolItemsConfigHandsontableHelper);}},"
						 	+"{data:'highLowByte',type:'dropdown',strict:true,allowInvalid:false,source:['', '"+loginUserLanguageResource.highByte+"', '"+loginUserLanguageResource.lowByte+"']}," 
						 	+"{data:'storeDataType',type:'dropdown',strict:true,allowInvalid:false,source:['bit','byte','int16','uint16','int32','uint32','float32','float64','bcd']}," 
						 	+"{data:'quantity',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num(val, callback,this.row, this.col,protocolItemsConfigHandsontableHelper);}}," 
						 	+"{data:'RWType',type:'dropdown',strict:true,allowInvalid:false,source:['"+loginUserLanguageResource.readOnly+"', '"+loginUserLanguageResource.writeOnly+"', '"+loginUserLanguageResource.readWrite+"']}," 
						 	+"{data:'acqMode',type:'dropdown',strict:true,allowInvalid:false,source:['"+loginUserLanguageResource.activeAcqModel+"', '"+loginUserLanguageResource.passiveAcqModel+"']}," 
							+"{data:'IFDataType',type:'dropdown',strict:true,allowInvalid:false,source:['bool','int','float32','float64','string']}," 
							+"{data:'prec',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num_Nullable(val, callback,this.row, this.col,protocolItemsConfigHandsontableHelper);}}," 
							+"{data:'ratio',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num(val, callback,this.row, this.col,protocolItemsConfigHandsontableHelper);}}," 
							+"{data:'unit'}," 
							+"{data:'resolutionMode',type:'dropdown',strict:true,allowInvalid:false,source:['"+loginUserLanguageResource.switchingValue+"', '"+loginUserLanguageResource.enumValue+"','"+loginUserLanguageResource.numericValue+"']}" 
							+"]";
					protocolItemsConfigHandsontableHelper.colHeaders=Ext.JSON.decode(colHeaders);
					protocolItemsConfigHandsontableHelper.columns=Ext.JSON.decode(columns);
					if(result.totalRoot.length==0){
						protocolItemsConfigHandsontableHelper.Data=defultNullData;
						protocolItemsConfigHandsontableHelper.createTable(defultNullData);
					}else{
						protocolItemsConfigHandsontableHelper.Data=result.totalRoot;
						protocolItemsConfigHandsontableHelper.createTable(result.totalRoot);
					}
				}else{
					protocolItemsConfigHandsontableHelper.hot.deselectCell();
					
					if(result.totalRoot.length==0){
						protocolItemsConfigHandsontableHelper.Data=defultNullData;
						protocolItemsConfigHandsontableHelper.hot.loadData(defultNullData);
					}else{
						protocolItemsConfigHandsontableHelper.Data=result.totalRoot;
						protocolItemsConfigHandsontableHelper.hot.loadData(result.totalRoot);
					}
				}
				if(dataLength==0){
					protocolItemsConfigHandsontableHelper.hot.selectCell(0,'title');
					Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue('');
					CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable('','','','','','',true);
				}else{
					var selectedRow=Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
					if(dataLength>parseInt(selectedRow)){
						protocolItemsConfigHandsontableHelper.hot.selectCell(parseInt(selectedRow),'title');
					}else{
						protocolItemsConfigHandsontableHelper.hot.selectCell(0,'title');
						Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(0);
					}
					
					var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
					var protocolCode="";
	        		if(protocolTreeGridPanelSelectRow!=''){
	        			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
	            		if(selectedProtocol.data.classes==1){//选中的是协议
	            			protocolCode=selectedProtocol.data.code;
	            		}
	            		
	            		var itemTitle=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(0,'title');
	            		var itemAddr=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(0,'addr');
	            		var highLowByte=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(0,'highLowByte');
	            		var resolutionMode=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(0,'resolutionMode');
	            		var quantity=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(0,'quantity');
	            		CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,true);
	        		}
				}
				protocolItemsConfigHandsontableHelper.initTitleDataMap(protocolItemsConfigHandsontableHelper.Data);
				protocolItemsConfigHandsontableHelper.initAddressDataMap(protocolItemsConfigHandsontableHelper.Data);
			}
		},
		failure:function(){
			if(Ext.getCmp("ModbusProtocolAddrMappingItemsConfigTabPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAddrMappingItemsConfigTabPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName:protocolName,
			classes:classes,
			code:code
        }
	});
};

var ProtocolItemsConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolItemsConfigHandsontableHelper = {};
	        protocolItemsConfigHandsontableHelper.hot1 = '';
	        protocolItemsConfigHandsontableHelper.divid = divid;
	        protocolItemsConfigHandsontableHelper.validresult=true;//数据校验
	        protocolItemsConfigHandsontableHelper.colHeaders=[];
	        protocolItemsConfigHandsontableHelper.columns=[];
	        protocolItemsConfigHandsontableHelper.AllData=[];
	        protocolItemsConfigHandsontableHelper.Data=[];
	        protocolItemsConfigHandsontableHelper.titleDataMap=new Map();
	        protocolItemsConfigHandsontableHelper.addressDataMap=new Map();
	        
	        protocolItemsConfigHandsontableHelper.initTitleDataMap= function (data){
	        	protocolItemsConfigHandsontableHelper.titleDataMap.clear();
                data.forEach((row, index) => {
                    const value = row.title;
                    if (row.title==undefined || !value) return;
                    
                    if (!protocolItemsConfigHandsontableHelper.titleDataMap.has(value)) {
                        protocolItemsConfigHandsontableHelper.titleDataMap.set(value, [index]);
                    } else {
                        protocolItemsConfigHandsontableHelper.titleDataMap.get(value).push(index);
                    }
                });
	        }
	        
	        protocolItemsConfigHandsontableHelper.getDuplicateCount= function(){
	        	var duplicateCount = 0;
	        	for (const [value, indexes] of protocolItemsConfigHandsontableHelper.titleDataMap.entries()) {
                    if (indexes.length > 1) {
                        duplicateCount += indexes.length;
                    }
                }
	        	return duplicateCount;
	        }
	        
	        protocolItemsConfigHandsontableHelper.getDuplicateRowList= function(){
	        	var duplicateList = [];
	        	for (const [value, indexes] of protocolItemsConfigHandsontableHelper.titleDataMap.entries()) {
                    if (indexes.length > 1) {
                    	for(var i=0;i<indexes.length;i++){
                    		duplicateList.push(indexes[i]);
                    	}
                    }
                }
	        	return duplicateList;
	        }
	        
	        protocolItemsConfigHandsontableHelper.initAddressDataMap= function (data){
	        	protocolItemsConfigHandsontableHelper.addressDataMap.clear();
                data.forEach((row, index) => {
                	var value = "";
                    
                    var addr=row.addr+"";
                    var highLowByte=row.highLowByte+"";
                    
                    if(addr!='' || highLowByte!=''){
                    	value=addr+'_'+highLowByte;
                	}
                    
                    if ( (row.addr==undefined && row.highLowByte==undefined) || !value) return;
                    
                    if (!protocolItemsConfigHandsontableHelper.addressDataMap.has(value)) {
                        protocolItemsConfigHandsontableHelper.addressDataMap.set(value, [index]);
                    } else {
                        protocolItemsConfigHandsontableHelper.addressDataMap.get(value).push(index);
                    }
                });
	        }
	        
	        protocolItemsConfigHandsontableHelper.getAddrDuplicateCount= function(){
	        	var duplicateCount = 0;
	        	for (const [value, indexes] of protocolItemsConfigHandsontableHelper.addressDataMap.entries()) {
                    if (indexes.length > 1) {
                        duplicateCount += indexes.length;
                    }
                }
	        	return duplicateCount;
	        }
	        
	        protocolItemsConfigHandsontableHelper.getAddrDuplicateRowList= function(){
	        	var duplicateList = [];
	        	for (const [value, indexes] of protocolItemsConfigHandsontableHelper.addressDataMap.entries()) {
                    if (indexes.length > 1) {
                    	for(var i=0;i<indexes.length;i++){
                    		duplicateList.push(indexes[i]);
                    	}
                    }
                }
	        	return duplicateList;
	        }
	        
	        protocolItemsConfigHandsontableHelper.uniqueTitleRenderer = function (instance, td, row, col, prop, value, cellProperties) {
	        	if(cellProperties.type=='checkbox'){
	            	Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
	        	}else if(cellProperties.type=='dropdown'){
	        		Handsontable.renderers.DropdownRenderer.apply(this, arguments);
	        	}else{
	        		Handsontable.renderers.TextRenderer.apply(this, arguments);
	        	}
	        	
                if(cellProperties.type!='checkbox'){
                	td.style.whiteSpace='nowrap'; //文本不换行
                	td.style.overflow='hidden';//超出部分隐藏
                	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
                }
                if (prop === 'title') {
                    // 检查重复
                    if (value && protocolItemsConfigHandsontableHelper.titleDataMap.has(value)) {
                        const rows = protocolItemsConfigHandsontableHelper.titleDataMap.get(value);
                        if (rows.length > 1 && rows.includes(row)) {
                            td.style.backgroundColor = '#FF4C42';
                        }
                    }
                }else if (prop === 'addr' || prop === 'highLowByte') {
                	var oldAddrValue='';
                	var oldHighLowByteValue='';
                	var oldAddrAndHighLowByteValue='';
                	
                	if(prop === 'addr'){
                		oldAddrValue=value;
                		oldHighLowByteValue=instance.getDataAtRowProp(row,'highLowByte');
                	}else if(prop === 'highLowByte'){
                		oldAddrValue=instance.getDataAtRowProp(row,'addr');
                		oldHighLowByteValue=value;
                	}
                	
                	if(oldAddrValue!='' || oldHighLowByteValue!=''){
                		oldAddrAndHighLowByteValue=oldAddrValue+'_'+oldHighLowByteValue;
                	}
                	
                    // 检查重复
                    if (oldAddrAndHighLowByteValue+"" && protocolItemsConfigHandsontableHelper.addressDataMap.has(oldAddrAndHighLowByteValue+"")) {
                        const rows = protocolItemsConfigHandsontableHelper.addressDataMap.get(oldAddrAndHighLowByteValue+"");
                        if (rows.length > 1 && rows.includes(row)) {
                            td.style.backgroundColor = '#FF4C42';
                        }
                    }
                }
            }
	        
	        
	        
	        
	        protocolItemsConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolItemsConfigHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolItemsConfigHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolItemsConfigHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolItemsConfigHandsontableHelper.divid);
	        	protocolItemsConfigHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		hiddenColumns: {
	                    columns: [0,3],
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	        		colWidths: [50,200,80,80,90,90,80,80,90,80,80,80,160],
	                columns:protocolItemsConfigHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: true,//显示行头
	                bindRowsWithHeaders: 'strict',
//	                colHeaders:protocolItemsConfigHandsontableHelper.colHeaders,//显示列头
	                nestedHeaders:protocolItemsConfigHandsontableHelper.colHeaders,//显示列头
//	                nestedRows:true,
	                columnHeaderHeight: 28,
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                outsideClickDeselects:false,
	                contextMenu: {
	                    items: {
	                        "row_above": {
	                            name: loginUserLanguageResource.contextMenu_insertRowAbove,
	                        },
	                        "row_below": {
	                            name: loginUserLanguageResource.contextMenu_insertRowBelow,
	                        },
	                        "col_left": {
	                            name: loginUserLanguageResource.contextMenu_insertColumnLeft,
	                        },
	                        "col_right": {
	                            name: loginUserLanguageResource.contextMenu_insertColumnRight,
	                        },
	                        "remove_row": {
	                            name: loginUserLanguageResource.contextMenu_removeRow,
	                        },
	                        "remove_col": {
	                            name: loginUserLanguageResource.contextMenu_removeColumn,
	                        },
	                        "merge_cell": {
	                            name: loginUserLanguageResource.contextMenu_mergeCell,
	                        },
	                        "copy": {
	                            name: loginUserLanguageResource.contextMenu_copy,
	                        },
	                        "cut": {
	                            name: loginUserLanguageResource.contextMenu_cut,
	                        },
	                        "paste": {
	                            name: loginUserLanguageResource.contextMenu_paste,
	                            disabled: function () {
	                            },
	                            callback: function () {
	                            }
	                        }
	                    }
	                },//右键菜单展示
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag==1){
	                    	if (visualColIndex ==0) {
								cellProperties.editor = false;
			                }
	                    }else{
	                    	cellProperties.editor = false;
	                    }
	                    
	                    if (prop=='storeDataType') {
            				var highLowByte=this.instance.getDataAtRowProp(row,'highLowByte');
            				
            				this.type = 'dropdown';
                            this.strict = true;
                            this.allowInvalid = false;
                            if(isNotVal(highLowByte)){
                            	this.source = ['bit','byte'];
                            }else{
                            	this.source = ['bit','byte','int16','uint16','int32','uint32','float32','float64','bcd'];
                            }
	                    }
	                    
	                    if (visualColIndex ==0) {
	                    	cellProperties.renderer = protocolItemsConfigHandsontableHelper.addBoldBg;
	                    }else{
	                    	cellProperties.renderer = protocolItemsConfigHandsontableHelper.uniqueTitleRenderer;
	                    }
	                    return cellProperties;
	                },
	                afterChange: function (changes, source) {
	                	if (!changes) return;
	                	let needUpdateMap = false;
	                	changes.forEach(([row, prop, oldValue, newValue]) => {
	                        if (prop === 'title') {
	                            // 从映射中移除旧值
	                            if (oldValue && protocolItemsConfigHandsontableHelper.titleDataMap.has(oldValue)) {
	                                const rows = protocolItemsConfigHandsontableHelper.titleDataMap.get(oldValue);
	                                const index = rows.indexOf(row);
	                                if (index !== -1) {
	                                    rows.splice(index, 1);
	                                    if (rows.length === 0) {
	                                        protocolItemsConfigHandsontableHelper.titleDataMap.delete(oldValue);
	                                    }
	                                }
	                            }

	                            // 添加新值到映射
	                            if (newValue) {
	                                if (!protocolItemsConfigHandsontableHelper.titleDataMap.has(newValue)) {
	                                    protocolItemsConfigHandsontableHelper.titleDataMap.set(newValue, [row]);
	                                } else {
	                                    const rows = protocolItemsConfigHandsontableHelper.titleDataMap.get(newValue);
	                                    if (!rows.includes(row)) {
	                                        rows.push(row);
	                                    }
	                                }
	                            }
	                            if (oldValue !== newValue) {
	                            	needUpdateMap = true;
	                            }
	                        }else if (prop === 'addr' || prop === 'highLowByte') {
	                        	var oldAddrValue='';
	                        	var oldHighLowByteValue='';
	                        	var oldAddrAndHighLowByteValue='';
	                        	
	                        	var newAddrValue='';
	                        	var newHighLowByteValue='';
	                        	var newAddrAndHighLowByteValue='';
	                        	
	                        	if(prop === 'addr'){
	                        		oldAddrValue=oldValue;
	                        		oldHighLowByteValue=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'highLowByte');
	                        		
	                        		newAddrValue=newValue;
	                        		newHighLowByteValue=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'highLowByte');
	                        	}else if(prop === 'highLowByte'){
	                        		oldAddrValue=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'addr');
	                        		oldHighLowByteValue=oldValue;
	                        		
	                        		newAddrValue=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'addr');
	                        		newHighLowByteValue=newValue;
	                        	}
	                        	
	                        	if(oldAddrValue!='' || oldHighLowByteValue!=''){
	                        		oldAddrAndHighLowByteValue=oldAddrValue+'_'+oldHighLowByteValue;
	                        	}
	                        	
	                        	if(newAddrValue!='' || newHighLowByteValue!=''){
	                        		newAddrAndHighLowByteValue=newAddrValue+'_'+newHighLowByteValue;
	                        	}
	                        	
	                        	
	                            // 从映射中移除旧值
	                            if (oldAddrAndHighLowByteValue && protocolItemsConfigHandsontableHelper.addressDataMap.has(oldAddrAndHighLowByteValue+"")) {
	                                const rows = protocolItemsConfigHandsontableHelper.addressDataMap.get(oldAddrAndHighLowByteValue+"");
	                                const index = rows.indexOf(row);
	                                if (index !== -1) {
	                                    rows.splice(index, 1);
	                                    if (rows.length === 0) {
	                                        protocolItemsConfigHandsontableHelper.addressDataMap.delete(oldAddrAndHighLowByteValue+"");
	                                    }
	                                }
	                            }

	                            // 添加新值到映射
	                            if (newAddrAndHighLowByteValue) {
	                                if (!protocolItemsConfigHandsontableHelper.addressDataMap.has(newAddrAndHighLowByteValue+"")) {
	                                    protocolItemsConfigHandsontableHelper.addressDataMap.set(newAddrAndHighLowByteValue+"", [row]);
	                                } else {
	                                    const rows = protocolItemsConfigHandsontableHelper.addressDataMap.get(newAddrAndHighLowByteValue+"");
	                                    if (!rows.includes(row)) {
	                                        rows.push(row);
	                                    }
	                                }
	                            }
	                            if (oldAddrAndHighLowByteValue !== newAddrAndHighLowByteValue) {
	                            	needUpdateMap = true;
	                            }
	                            
	                            if (prop === 'highLowByte') {
		                        	var selectedRow=Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
		                        	if(selectedRow==row 
		                        			&& protocolItemsMeaningConfigHandsontableHelper!=null
		                        			&& protocolItemsMeaningConfigHandsontableHelper.hot!=''
		                        			&& protocolItemsMeaningConfigHandsontableHelper.hot!=undefined){
		                        		var resolutionMode=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'resolutionMode');
		                        		if(resolutionMode==loginUserLanguageResource.switchingValue){
		                        			var itemTitle=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'title');
		                        			var itemAddr=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'addr');
				                    		var highLowByte=newValue;
				                    		var quantity=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'quantity');
			                        		
			                        		var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
					                		var protocolCode="";
					                		if(protocolTreeGridPanelSelectRow!=''){
					                			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
					                    		if(selectedProtocol.data.classes==1){//选中的是协议
					                    			protocolCode=selectedProtocol.data.code;
					                    		}
					                		}
			                        		
			                        		CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,true);
		                        		}
		                        	}
		                        }
	                        }else if (prop === 'resolutionMode') {
	                        	var selectedRow=Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	                        	if(selectedRow==row 
	                        			&& protocolItemsMeaningConfigHandsontableHelper!=null
	                        			&& protocolItemsMeaningConfigHandsontableHelper.hot!=''
	                        			&& protocolItemsMeaningConfigHandsontableHelper.hot!=undefined){
	                        		var resolutionMode=newValue;
	                        		var itemTitle=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'title');
	                        		var itemAddr=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'addr');
		                    		var highLowByte=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'highLowByte');
		                    		var quantity=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'quantity');
	                        		
	                        		var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
			                		var protocolCode="";
			                		if(protocolTreeGridPanelSelectRow!=''){
			                			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
			                    		if(selectedProtocol.data.classes==1){//选中的是协议
			                    			protocolCode=selectedProtocol.data.code;
			                    		}
			                		}
	                        		CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,true);
	                        	}
	                        }else if (prop === 'quantity') {
	                        	var selectedRow=Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	                        	if(selectedRow==row 
	                        			&& protocolItemsMeaningConfigHandsontableHelper!=null
	                        			&& protocolItemsMeaningConfigHandsontableHelper.hot!=''
	                        			&& protocolItemsMeaningConfigHandsontableHelper.hot!=undefined){
	                        		var resolutionMode=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'resolutionMode');
	                        		if(resolutionMode==loginUserLanguageResource.switchingValue){
	                        			var itemTitle=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'title');
	                        			var itemAddr=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'addr');
			                    		var highLowByte=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(row,'highLowByte');
			                    		var quantity=newValue;
		                        		
		                        		var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
				                		var protocolCode="";
				                		if(protocolTreeGridPanelSelectRow!=''){
				                			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
				                    		if(selectedProtocol.data.classes==1){//选中的是协议
				                    			protocolCode=selectedProtocol.data.code;
				                    		}
				                		}
		                        		
		                        		CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,true);
	                        		}
	                        	}
	                        }
	                    });
	                	if(needUpdateMap){
	                		protocolItemsConfigHandsontableHelper.hot.render();
	                	}
	                },
	                afterSelectionEnd : function (row, column, row2, column2, selectionLayerLevel) {
	                	if(row<0 && row2<0){//只选中表头
	                		Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue('');
	                		CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable('','','','','','',true);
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
	                    	
	                    	var selectedRow=Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	                    	if(selectedRow!=startRow){
	                    		Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(startRow);
		                		var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
		                		var protocolCode="";
		                		if(protocolTreeGridPanelSelectRow!=''){
		                			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
		                    		if(selectedProtocol.data.classes==1){//选中的是协议
		                    			protocolCode=selectedProtocol.data.code;
		                    		}
		                    		var itemTitle=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(startRow,'title');
		                    		var itemAddr=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(startRow,'addr');
		                    		var highLowByte=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(startRow,'highLowByte');
		                    		var resolutionMode=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(startRow,'resolutionMode');
		                    		var quantity=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(startRow,'quantity');
		                    		CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,true);
		                		}
	                    	}else{
	                    		Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(startRow);
	                    	}
	                	}
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolItemsConfigHandsontableHelper!=null&&protocolItemsConfigHandsontableHelper.hot!=''&&protocolItemsConfigHandsontableHelper.hot!=undefined && protocolItemsConfigHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolItemsConfigHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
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
	        //保存数据
	        protocolItemsConfigHandsontableHelper.saveData = function () {}
	        protocolItemsConfigHandsontableHelper.clearContainer = function () {
	        	protocolItemsConfigHandsontableHelper.AllData = [];
	        }
	        return protocolItemsConfigHandsontableHelper;
	    }
};


var ProtocolItemsConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.Data = [];
	        helper.titleDataMap = new Map();
	        helper.addressDataMap = new Map();
	        helper.validresult = true;

	        // 用于暂存被剥离出来的隐藏字段（id 和 highLowByte）
	        helper.extraData = []; 

	        // ---------- 列索引 ↔ 字段名（已剔除隐藏列，完美对应 11 列） ----------
	        helper.COL = {
	            title: 0, addr: 1, storeDataType: 2, quantity: 3,
	            RWType: 4, acqMode: 5, IFDataType: 6, prec: 7,
	            ratio: 8, unit: 9, resolutionMode: 10
	        };

	        helper.getPropByColumnIndex = function (col) {
	            for (var k in helper.COL) if (helper.COL[k] == col) return k;
	            return null;
	        };

	        // 提取隐藏字段
	        helper.extractExtraData = function (data) {
	            helper.extraData = data.map(function (row) {
	                return { id: row.id, highLowByte: row.highLowByte };
	            });
	        };
	        
	        helper.getRowExtra = function (rowIndex) {
	            return helper.extraData[rowIndex] || { id: '', highLowByte: '' };
	        };

	        // ---------- 标题重复映射 ----------
	        helper.initTitleDataMap = function (data) {
	            helper.titleDataMap.clear();
	            data.forEach(function (row, index) {
	                var value = row.title;
	                if (value === undefined || !value) return;
	                if (!helper.titleDataMap.has(value)) {
	                    helper.titleDataMap.set(value, [index]);
	                } else {
	                    helper.titleDataMap.get(value).push(index);
	                }
	            });
	        };

	        helper.getDuplicateRowList = function () {
	            var list = [];
	            helper.titleDataMap.forEach(function (indexes) {
	                if (indexes.length > 1) indexes.forEach(function (i) { list.push(i); });
	            });
	            return list;
	        };

	        // ---------- 地址+高低字节重复映射 ----------
	        helper.initAddressDataMap = function (data) {
	            helper.addressDataMap.clear();
	            data.forEach(function (row, index) {
	                var addr = (row.addr || '') + '';
	                var highLowByte = (row.highLowByte || '') + '';
	                var value = '';
	                if (addr || highLowByte) value = addr + '_' + highLowByte;
	                if (!value) return;
	                if (!helper.addressDataMap.has(value)) {
	                    helper.addressDataMap.set(value, [index]);
	                } else {
	                    helper.addressDataMap.get(value).push(index);
	                }
	            });
	        };

	        helper.getAddrDuplicateRowList = function () {
	            var list = [];
	            helper.addressDataMap.forEach(function (indexes) {
	                if (indexes.length > 1) indexes.forEach(function (i) { list.push(i); });
	            });
	            return list;
	        };

	        // ---------- 对象数组 → 11列二维数组 ----------
	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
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

	        // ---------- 供保存时调用的完整数据获取方法 ----------
	        helper.getData = function() {
	            if (!helper.sheet) return [];
	            var sheetData = helper.sheet.getData();
	            return sheetData.map(function(row, i) {
	                var extra = helper.getRowExtra(i);
	                return {
	                    id: extra.id,
	                    title: row[0],
	                    addr: row[1],
	                    storeDataType: row[2],
	                    quantity: row[3],
	                    RWType: row[4],
	                    acqMode: row[5],
	                    IFDataType: row[6],
	                    prec: row[7],
	                    ratio: row[8],
	                    unit: row[9],
	                    resolutionMode: row[10],
	                    highLowByte: extra.highLowByte // 保存时把高低字节带上
	                };
	            });
	        };

	        // ---------- 构建列配置（仅 11 列） ----------
	        helper.buildJspreadsheetColumns = function () {
	            return [
	                { type: 'text', title: loginUserLanguageResource.name, width: 200 },
	                { type: 'text', title: loginUserLanguageResource.startAddress, width: 90 },
	                { type: 'dropdown', title: loginUserLanguageResource.storeDataType, width: 100, source: ['bit', 'byte', 'int16', 'uint16', 'int32', 'uint32', 'float32', 'float64', 'bcd'] },
	                { type: 'text', title: loginUserLanguageResource.quantity, width: 80 },
	                { type: 'dropdown', title: loginUserLanguageResource.RWType, width: 90, source: [loginUserLanguageResource.readOnly, loginUserLanguageResource.writeOnly, loginUserLanguageResource.readWrite] },
	                { type: 'dropdown', title: loginUserLanguageResource.acqMode, width: 90, source: [loginUserLanguageResource.activeAcqModel, loginUserLanguageResource.passiveAcqModel] },
	                { type: 'dropdown', title: loginUserLanguageResource.IFDataType, width: 100, source: ['bool', 'int', 'float32', 'float64', 'string'] },
	                { type: 'text', title: loginUserLanguageResource.prec, width: 80 },
	                { type: 'text', title: loginUserLanguageResource.ratio, width: 80 },
	                { type: 'text', title: loginUserLanguageResource.unit, width: 80 },
	                { type: 'dropdown', title: loginUserLanguageResource.resolutionMode, width: 130, source: [loginUserLanguageResource.switchingValue, loginUserLanguageResource.enumValue, loginUserLanguageResource.numericValue] }
	            ];
	        };

	        // ---------- 多级表头（完美 11 列对齐） ----------
	        helper.buildNestedHeaders = function () {
	            return [
	                [
	                    { title: '', colspan: 1 }, // 对应第一列名称，占1列
	                    { title: loginUserLanguageResource.lowerComputer, colspan: 5 },
	                    { title: loginUserLanguageResource.upperComputer, colspan: 5 }
	                ]
	            ];
	        };

	        // ---------- 统一刷新样式、重建 Map（绝不污染撤销栈） ----------
	        helper.updateStylesAndMap = function (instance) {
	            if (!instance) return;
	            setTimeout(function () {
	                var data = instance.getData();
	                var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                
	                // 从额外数据里把 highLowByte 取出来一起参与查重
	                var objData = data.map(function (r, i) {
	                    var extra = helper.getRowExtra(i);
	                    return { title: r[0], addr: r[1], highLowByte: extra.highLowByte };
	                });
	                helper.initTitleDataMap(objData);
	                helper.initAddressDataMap(objData);

	                var dupTitleRows = helper.getDuplicateRowList();
	                var dupAddrRows = helper.getAddrDuplicateRowList();

	                // 遍历 11 列涂色
	                for (var r = 0; r < data.length; r++) {
	                    for (var c = 0; c < 11; c++) {
	                        var cell = instance.getCell(c, r);
	                        if (!cell) continue;

	                        cell.style.whiteSpace = 'nowrap';
	                        cell.style.overflow = 'hidden';
	                        cell.style.textOverflow = 'ellipsis';

	                        // 没权限时的灰色背景
	                        if (editFlag !== 1) {
	                            cell.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            cell.style.backgroundColor = '';
	                        }

	                        // 高亮覆盖
	                        if (c === 0 && dupTitleRows.indexOf(r) > -1) {
	                            cell.style.backgroundColor = '#FF4C42';
	                        }
	                        if (c === 1 && dupAddrRows.indexOf(r) > -1) {
	                            cell.style.backgroundColor = '#FF4C42';
	                        }
	                    }
	                }
	            }, 50);
	        };

	        // ---------- 右键菜单 ----------
	        helper.contextMenuHandler = function (instance, x, y, e, items, section) {
	            if (section !== 'cell' && section !== 'row') return items;
	            var newItems = [];
	            newItems.push({ title: loginUserLanguageResource.contextMenu_insertRowAbove, onclick: function () { instance.insertRow(1, y); } });
	            newItems.push({ title: loginUserLanguageResource.contextMenu_insertRowBelow, onclick: function () { instance.insertRow(1, y + 1); } });
	            newItems.push({ type: 'line' });
	            newItems.push({ title: loginUserLanguageResource.contextMenu_removeRow, onclick: function () { instance.deleteRow(y, 1); } });
	            newItems.push({ type: 'line' });
	            newItems.push({ title: loginUserLanguageResource.contextMenu_copy, onclick: function () { instance.copy(); } });
	            newItems.push({ title: loginUserLanguageResource.contextMenu_cut, onclick: function () { instance.cut(); } });
	            newItems.push({ title: loginUserLanguageResource.contextMenu_paste, onclick: function () { instance.paste(); } });
	            return newItems;
	        };
	        
	        // ---------- 联动右侧含义表 ----------
	        helper.onselectionHandler = function (instance, x1, y1, x2, y2, origin) {
	            if (y1 < 0 && y2 < 0) {
	                Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue('');
	                CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable('', '', '', '', '', '', true);
	                return;
	            }
	            var startRow = Math.min(y1, y2);
	            var selectedRow = Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	            if (String(selectedRow) === String(startRow)) return;

	            Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(startRow);

	            var d = instance.getData();
	            var extra = helper.getRowExtra(startRow);
	            CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(
	                helper.getSelectedProtocolCode(), 
	                d[startRow][0], // title
	                d[startRow][1], // addr
	                extra.highLowByte, // highLowByte
	                d[startRow][10], // resolutionMode
	                d[startRow][3],  // quantity
	                true
	            );
	        };

	        // ---------- onchange 逐格触发 ----------
	        helper.onchangeHandler = function (instance, cell, col, row, newValue, oldValue) {
	            var prop = helper.getPropByColumnIndex(col);
	            if (!prop) return;

	            // 1. 查重与样式刷新
	            if (prop === 'title' || prop === 'addr') {
	                helper.updateStylesAndMap(instance);
	            }

	            // 2. 联动右侧含义表
	            var selectedRow = Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	            if (String(selectedRow) === String(row)) {
	                if (prop === 'resolutionMode' || prop === 'quantity') {
	                    var d = instance.getData();
	                    var resolutionMode = d[row][10];
	                    var extra = helper.getRowExtra(row);
	                    CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(
	                        helper.getSelectedProtocolCode(), 
	                        d[row][0], d[row][1], extra.highLowByte, 
	                        resolutionMode, d[row][3], true
	                    );
	                }
	            }
	        };

	        helper.getSelectedProtocolCode = function () {
	            var row = Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
	            if (row !== '') {
	                var selected = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(row);
	                if (selected && selected.data.classes === 1) return selected.data.code;
	            }
	            return "";
	        };
	        
	        helper.syncViewport = function () {
	            if (!helper.sheet) return;

	            var panel = Ext.getCmp("ModbusProtocolAddrMappingItemsConfigTabPanel_Id");
	            if (!panel || !panel.body) return;

	            var realWidth = panel.body.getWidth();
	            var realHeight = panel.body.getHeight();

	            if (realHeight < 151) realHeight = 500;
	            
	            if (realWidth < 200) realWidth = 1000;

	            helper.sheet.setViewport(realWidth, realHeight);
	        };

	        // ---------- 创建表格 ----------
	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            helper.Data = data;
	            helper.extractExtraData(data);
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '500px', 
	                columnHeaderHeight: [35, 30],
	                
	                onchange: function (instance, cell, col, row, newValue, oldValue) {
	                    helper.onchangeHandler(instance, cell, col, row, newValue, oldValue);
	                },
	                onselection: function (instance, x1, y1, x2, y2, origin) {
	                    helper.onselectionHandler(instance, x1, y1, x2, y2, origin);
	                },
	                onundo: function (instance) { helper.updateStylesAndMap(instance); },
	                onredo: function (instance) { helper.updateStylesAndMap(instance); },
	                onload: function () {
	                    helper.updateStylesAndMap(worksheets[0]);
	                    helper.syncViewport();
	                },

	                worksheets: [{
	                    data: sheetData,
	                    columns: helper.buildJspreadsheetColumns(),
	                    nestedHeaders: helper.buildNestedHeaders(),
	                    minDimensions: [11, Math.max(sheetData.length, 100)],
	                    allowInsertRow: editFlag === 1,
	                    allowInsertColumn: editFlag === 1,
	                    allowDeleteRow: editFlag === 1,
	                    allowDeleteColumn: editFlag === 1,
	                    columnSort: true,
	                    columnResize: true,
	                    rowResize: true,
	                    contextMenu: helper.contextMenuHandler,
	                    cells: function (cell, col, row, prop) {
	                        if (editFlag !== 1) {
	                            return { readOnly: true };
	                        }
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            helper.syncViewport();
	            helper.updateStylesAndMap(helper.sheet);
	        };

	        helper.clearContainer = function () { helper.Data = []; };
	        helper.saveData = function () {};
	        helper.destroy = function () {
	            if (helper.sheet) {
	                jspreadsheet.destroy(helper.sheet);
	                helper.sheet = null;
	            }
	        };

	        return helper;
	    }
	};



function CreateProtocolConfigAddrMappingPropertiesInfoTable(data){
	var root=[];
	if(data.classes==0){
		var item1={};
		item1.id=1;
		item1.title=loginUserLanguageResource.rootNode;
		item1.value=loginUserLanguageResource.protocolList;
		root.push(item1);
	}else if(data.classes==1){
		var item1={};
		item1.id=1;
		item1.title=loginUserLanguageResource.protocolName;
		item1.value=data.text;
		root.push(item1);
		
		var item2={};
		item2.id=2;
		item2.title=loginUserLanguageResource.sequenceNumber;
		item2.value=data.sort;
		root.push(item2);
		
		var item3={};
		item3.id=3;
		item3.title=loginUserLanguageResource.language;
		item3.value=data.languageName;
		root.push(item3);
		
		var item4={};
		item4.id=4;
		item4.title=loginUserLanguageResource.protocolBelongTo;
		item4.value=data.deviceTypeAllPath;
		root.push(item4);
		
		var tabPanel = Ext.getCmp("ProtocolConfigRightTabPanel_Id");
		var showInfo=tabPanel.getActiveTab().title;
		if(isNotVal(item1.title)){
			showInfo="【<font color=red>"+item1.value+"</font>】"+showInfo+"&nbsp;"
		}
		Ext.getCmp("ProtocolConfigInformationLabel_Id").setHtml(showInfo);
	    Ext.getCmp("ProtocolConfigInformationLabel_Id").show();
	}
	
	
	
	if(protocolPropertiesHandsontableHelper==null || protocolPropertiesHandsontableHelper.hot==undefined){
		protocolPropertiesHandsontableHelper = ProtocolPropertiesHandsontableHelper.createNew("ModbusProtocolAddrMappingPropertiesTableInfoDiv_id");
		var colHeaders="['"+loginUserLanguageResource.idx+"','"+loginUserLanguageResource.variable+"','"+loginUserLanguageResource.value+"']";
		var columns="[{data:'id'}," 
			+"{data:'title'}," 
			+"{data:'value'}]";
		protocolPropertiesHandsontableHelper.colHeaders=Ext.JSON.decode(colHeaders);
		protocolPropertiesHandsontableHelper.columns=Ext.JSON.decode(columns);
		protocolPropertiesHandsontableHelper.classes=data.classes;
		protocolPropertiesHandsontableHelper.createTable(root);
	}else{
		protocolPropertiesHandsontableHelper.classes=data.classes;
		protocolPropertiesHandsontableHelper.hot.loadData(root);
	}
};

var ProtocolPropertiesHandsontableHelper = {
		createNew: function (divid) {
	        var protocolPropertiesHandsontableHelper = {};
	        protocolPropertiesHandsontableHelper.hot = null;
	        protocolPropertiesHandsontableHelper.classes =null;
	        protocolPropertiesHandsontableHelper.divid = divid;
	        protocolPropertiesHandsontableHelper.validresult=true;//数据校验
	        protocolPropertiesHandsontableHelper.colHeaders=[];
	        protocolPropertiesHandsontableHelper.columns=[];
	        protocolPropertiesHandsontableHelper.AllData=[];
	        
	        protocolPropertiesHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolPropertiesHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolPropertiesHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolPropertiesHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolPropertiesHandsontableHelper.divid);
	        	protocolPropertiesHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		colWidths: [1,8,10],
	                columns:protocolPropertiesHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: false,//显示行头
	                colHeaders:protocolPropertiesHandsontableHelper.colHeaders,//显示列头
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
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
	                    
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag==1){
	                    	if(protocolPropertiesHandsontableHelper.classes===0){
								cellProperties.editor = false;
								cellProperties.renderer = protocolPropertiesHandsontableHelper.addBoldBg;
		                    }else if(protocolPropertiesHandsontableHelper.classes===1){
		                    	if (visualColIndex ==0 || visualColIndex ==1) {
									cellProperties.editor = false;
									cellProperties.renderer = protocolPropertiesHandsontableHelper.addBoldBg;
				                }else if(visualColIndex === 2 && visualRowIndex===0){
			                    	this.validator=function (val, callback) {
			                    	    return handsontableDataCheck_NotNull(val, callback, row, col, protocolPropertiesHandsontableHelper);
			                    	}
			                    	cellProperties.renderer = protocolPropertiesHandsontableHelper.addCellStyle;
			                    }else if (visualColIndex === 2 && visualRowIndex===1) {
			                    	this.validator=function (val, callback) {
			                    	    return handsontableDataCheck_Num_Nullable(val, callback, row, col, protocolPropertiesHandsontableHelper);
			                    	}
			                    	cellProperties.renderer = protocolPropertiesHandsontableHelper.addCellStyle;
			                    }else if (visualColIndex === 2 && (visualRowIndex===2||visualRowIndex===3) ) {
			                    	cellProperties.editor = false;
			                    	cellProperties.renderer = protocolPropertiesHandsontableHelper.addBoldBg;
			                    }
		                    }
	                    }else{
							cellProperties.editor = false;
							cellProperties.renderer = protocolPropertiesHandsontableHelper.addBoldBg;
	                    }
	                    
	                    return cellProperties;
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolPropertiesHandsontableHelper!=null&&protocolPropertiesHandsontableHelper.hot!=''&&protocolPropertiesHandsontableHelper.hot!=undefined && protocolPropertiesHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolPropertiesHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
	                		if(rawValue!="" && isNotVal(rawValue)){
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
	        protocolPropertiesHandsontableHelper.saveData = function () {}
	        protocolPropertiesHandsontableHelper.clearContainer = function () {
	        	protocolPropertiesHandsontableHelper.AllData = [];
	        }
	        return protocolPropertiesHandsontableHelper;
	    }
};

function getItemsRowProp(rowIndex, prop) {
    if (USE_JSPREADSHEET_FOR_PROTOCOL_ITEMS) {
        var d = protocolItemsConfigJspreadsheetHelper.sheet.getData();
        var col = protocolItemsConfigJspreadsheetHelper.COL[prop];
        return d[rowIndex] ? d[rowIndex][col] : '';
    } else {
        return protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(rowIndex, prop);
    }
}

function SaveModbusProtocolAddrMappingConfigTreeData(){
	var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
	var AddrMappingItemsSelectRow= Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	if(protocolTreeGridPanelSelectRow!=''){
		var selectedItem=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
		if(selectedItem.data.classes==1){
			var saveType=0;
			if(Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id=='ProtocolPropertiesConfigRightTabPanel_Id'){
				saveType=0;
			}else if(Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id=='ProtocolContentConfigRightTabPanel_Id'){
				saveType=1;
			}else if(Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id=='ProtocolExtendedFieldConfigRightTabPanel_Id'){
				if(Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolExtendedFieldConfigSecondaryCalculationPanel_Id') {
					saveType=2;//拓展字段数值运算
				}else if(Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolExtendedFieldConfigHighLowBytePanel_Id') {
					saveType=3;//拓展字段高低字节
				}
			}
			
			var protocolConfigData=selectedItem.data;
			if(saveType==0 && protocolPropertiesHandsontableHelper!=null && protocolPropertiesHandsontableHelper.hot!=null){
				var propertiesData=protocolPropertiesHandsontableHelper.hot.getData();
				protocolConfigData.text=isNotVal(propertiesData[0][2])?propertiesData[0][2]:"";
				protocolConfigData.sort=isNotVal(propertiesData[1][2])?propertiesData[1][2]:"";
			}
			
			if(isNotVal(protocolConfigData.text)){
				var configInfo={};
				configInfo.ProtocolName=protocolConfigData.text;
				configInfo.ProtocolCode=protocolConfigData.code;
				configInfo.DeviceType=protocolConfigData.deviceType;
				configInfo.Sort=protocolConfigData.sort;
				configInfo.DataConfig=[];
				configInfo.ExtendedFieldConfig=[];
				if(saveType==1){
					if(protocolItemsConfigHandsontableHelper!=null && protocolItemsConfigHandsontableHelper.hot!=null){
						var driverConfigItemsData=protocolItemsConfigHandsontableHelper.hot.getData();
						for(var i=0;i<driverConfigItemsData.length;i++){
							var itemTitle=protocolItemsConfigHandsontableHelper.hot.getDataAtRowProp(i,'title');
							if(isNotVal(itemTitle)){
								var item={};
								
								item.Title=getItemsRowProp(i,'title');
								item.Addr=parseInt(getItemsRowProp(i,'addr'));
								
								var itemHighLowByte=getItemsRowProp(i,'highLowByte');
								item.HighLowByte='';
								if(itemHighLowByte==loginUserLanguageResource.highByte){
									item.HighLowByte='high';
								}else if(itemHighLowByte==loginUserLanguageResource.lowByte){
									item.HighLowByte='low';
								}
								
								item.StoreDataType=getItemsRowProp(i,'storeDataType');
								item.Quantity=parseInt(getItemsRowProp(i,'quantity'));
								item.RWType=getItemsRowProp(i,'RWType');
								item.AcqMode=getItemsRowProp(i,'acqMode');
								item.IFDataType=getItemsRowProp(i,'IFDataType');
								
								var Prec=getItemsRowProp(i,'prec')+"";
								Prec=Prec!=''?Prec.replace(/\s/g, ""):Prec;
								item.Prec=(item.IFDataType!=null && item.IFDataType.toLowerCase().indexOf('float')>=0)?(isNumber(parseFloat(Prec))?parseFloat(Prec):0):0;
								
								var Ratio=getItemsRowProp(i,'ratio');
								item.Ratio=(isNumber(parseFloat(Ratio))?parseFloat(Ratio):1);
								
								var Unit=getItemsRowProp(i,'unit')+"";
								Unit=Unit!=''?Unit.replace(/\s/g, ""):Unit;
								item.Unit=Unit;
								
								item.ResolutionMode=getItemsRowProp(i,'resolutionMode');
								if(i==AddrMappingItemsSelectRow){
									item.Meaning=[];
									if(item.ResolutionMode==loginUserLanguageResource.enumValue){
										if(protocolItemsMeaningConfigHandsontableHelper!=null && protocolItemsMeaningConfigHandsontableHelper.hot!=null){
											var itemsMeaningData=protocolItemsMeaningConfigHandsontableHelper.hot.getData();
											for(var j=0;j<itemsMeaningData.length;j++){
												var itemValue=protocolItemsMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'value');
												var itemMeaning=protocolItemsMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'meaning');
												if(isNotVal(itemValue) && isNotVal(itemMeaning)){
													var meaning={};
													meaning.Value=itemValue;
													meaning.Meaning=itemMeaning;
													item.Meaning.push(meaning);
												}
											}
										}
									}else if(item.ResolutionMode==loginUserLanguageResource.switchingValue){
										if(protocolSwitchingValueBitStatusConfigHandsontableHelper!=null && protocolSwitchingValueBitStatusConfigHandsontableHelper.hot!=null){
											var switchingValueBitData=protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.getData();
											
											for(var k=0;k<switchingValueBitData.length;k++){
												var switchingValueBitStatus=protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k,'status');
												var switchingValueBitIndex=protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k,'bitIndex');
												var switchingValueBitValue=protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k,'value');
												
												if(isNotVal(switchingValueBitStatus)){
													var exist=false;
													for(var j=0;j<item.Meaning.length;j++){
														if(switchingValueBitIndex==item.Meaning[j].Value){
															if(switchingValueBitValue==0){
																item.Meaning[j].Status0=switchingValueBitStatus;
															}else if(switchingValueBitValue==1){
																item.Meaning[j].Status1=switchingValueBitStatus;
															}
															
															exist=true;
															break;
														}
													}
													
													if(!exist){
														var meaning={};
														meaning.Value=switchingValueBitIndex;
														if(switchingValueBitValue==0){
															meaning.Status0=switchingValueBitStatus;
														}else if(switchingValueBitValue==1){
															meaning.Status1=switchingValueBitStatus;
														}
														item.Meaning.push(meaning);
													}
												}
											}
										}
										
										
										if(protocolItemsMeaningConfigHandsontableHelper!=null && protocolItemsMeaningConfigHandsontableHelper.hot!=null){
											var itemsMeaningData=protocolItemsMeaningConfigHandsontableHelper.hot.getData();
											for(var j=0;j<itemsMeaningData.length;j++){
												var switchingValueBitIndex=protocolItemsMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'value');
												var switchingValueMeaning=protocolItemsMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'meaning');
												
												for(var k=0;k<item.Meaning.length;k++){
													if(switchingValueBitIndex==item.Meaning[k].Value){
														item.Meaning[k].Meaning=switchingValueMeaning;
														break;
													}
												}
											}
										}
									}
								}
								configInfo.DataConfig.push(item);
							}
						}
					}
				}else if(saveType==2){
					if(protocolExtendedFieldConfigHandsontableHelper!=null && protocolExtendedFieldConfigHandsontableHelper.hot!=null){
						var extendedFieldData=protocolExtendedFieldConfigHandsontableHelper.hot.getData();
						
						for(var i=0;i<extendedFieldData.length;i++){
							var title=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'title');
							if(isNotVal(title)){
								var extendedField={};
								extendedField.Title=title;
								extendedField.Title1=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'title1');
								if(extendedField.Title1==(loginUserLanguageResource.doubleClickCellTip+'...')){
									extendedField.Title1='';
								}
								extendedField.Operation=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'operation');
								extendedField.Title2=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'title2');
								if(extendedField.Title2==(loginUserLanguageResource.doubleClickCellTip+'...')){
									extendedField.Title2='';
								}
								extendedField.Prec=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'prec');
								
								var Prec=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'prec')+"";
								Prec=Prec!=''?Prec.replace(/\s/g, ""):Prec;
								extendedField.Prec=isNumber(Prec)?parseFloat(Prec):0;
								
								extendedField.Ratio=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'ratio');
								
								var Unit=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'unit')+"";
								Unit=Unit!=''?Unit.replace(/\s/g, ""):Unit;
								extendedField.Unit=Unit;
								extendedField.AdditionalConditions=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i,'additionalConditions');
								
								configInfo.ExtendedFieldConfig.push(extendedField);
							}
						}
					}
				}else if(saveType==3){
					if(protocolExtendedFieldHighLowByteConfigHandsontableHelper!=null && protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot!=null){
						var extendedFieldHighLowByteSelectRow= Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
						var extendedFieldData=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getData();
						
						for(var i=0;i<extendedFieldData.length;i++){
							var title=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i,'title');
							if(isNotVal(title)){
								var extendedField={};
								extendedField.Title=title;
								extendedField.Title1=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i,'title1');
								if(extendedField.Title1==(loginUserLanguageResource.doubleClickCellTip+'...')){
									extendedField.Title1='';
								}
								var itemHighLowByte=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i,'highLowByte');
								extendedField.HighLowByte='';
								if(itemHighLowByte==loginUserLanguageResource.highByte){
									extendedField.HighLowByte='high';
								}else if(itemHighLowByte==loginUserLanguageResource.lowByte){
									extendedField.HighLowByte='low';
								}
								extendedField.ResolutionMode=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i,'resolutionMode');
								
								var Prec=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i,'prec')+"";
								Prec=Prec!=''?Prec.replace(/\s/g, ""):Prec;
								extendedField.Prec=isNumber(parseFloat(Prec))?parseFloat(Prec):0;
								
								var Ratio=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i,'ratio');
								extendedField.Ratio=(isNumber(parseFloat(Ratio))?parseFloat(Ratio):1);
								
								var Unit=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i,'unit')+"";
								Unit=Unit!=''?Unit.replace(/\s/g, ""):Unit;
								if(!isNotVal(Unit)){
									Unit='';
								}
								extendedField.Unit=Unit;
								
								if(i==extendedFieldHighLowByteSelectRow){
									extendedField.Meaning=[];
									if(extendedField.ResolutionMode==loginUserLanguageResource.enumValue){
										if(protocolExtendedFieldMeaningConfigHandsontableHelper!=null && protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=null){
											var itemsMeaningData=protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getData();
											for(var j=0;j<itemsMeaningData.length;j++){
												var itemValue=protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'value');
												var itemMeaning=protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'meaning');
												if(isNotVal(itemValue) && isNotVal(itemMeaning)){
													var meaning={};
													meaning.Value=itemValue;
													meaning.Meaning=itemMeaning;
													extendedField.Meaning.push(meaning);
												}
											}
										}
									}else if(extendedField.ResolutionMode==loginUserLanguageResource.switchingValue){
										if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper!=null && protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=null){
											var switchingValueBitData=protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getData();
											
											for(var k=0;k<switchingValueBitData.length;k++){
												var switchingValueBitStatus=protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k,'status');
												var switchingValueBitIndex=protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k,'bitIndex');
												var switchingValueBitValue=protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k,'value');
												
												if(isNotVal(switchingValueBitStatus)){
													var exist=false;
													for(var j=0;j<extendedField.Meaning.length;j++){
														if(switchingValueBitIndex==extendedField.Meaning[j].Value){
															if(switchingValueBitValue==0){
																extendedField.Meaning[j].Status0=switchingValueBitStatus;
															}else if(switchingValueBitValue==1){
																extendedField.Meaning[j].Status1=switchingValueBitStatus;
															}
															
															exist=true;
															break;
														}
													}
													
													if(!exist){
														var meaning={};
														meaning.Value=switchingValueBitIndex;
														if(switchingValueBitValue==0){
															meaning.Status0=switchingValueBitStatus;
														}else if(switchingValueBitValue==1){
															meaning.Status1=switchingValueBitStatus;
														}
														extendedField.Meaning.push(meaning);
													}
												}
											}
										}
										
										
										if(protocolExtendedFieldMeaningConfigHandsontableHelper!=null && protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=null){
											var itemsMeaningData=protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getData();
											for(var j=0;j<itemsMeaningData.length;j++){
												var switchingValueBitIndex=protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'value');
												var switchingValueMeaning=protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j,'meaning');
												
												for(var k=0;k<extendedField.Meaning.length;k++){
													if(switchingValueBitIndex==extendedField.Meaning[k].Value){
														extendedField.Meaning[k].Meaning=switchingValueMeaning;
														break;
													}
												}
											}
										}
									}
								}
								configInfo.ExtendedFieldConfig.push(extendedField);
							}
						}
					}
				}

				var duplicateRowList=protocolItemsConfigHandsontableHelper.getDuplicateRowList();
				var addrDuplicateRowList=protocolItemsConfigHandsontableHelper.getAddrDuplicateRowList();
				if(duplicateRowList.length>0 || addrDuplicateRowList.length>0){
					Ext.MessageBox.confirm({
			            title: loginUserLanguageResource.confirm,
			            message: loginUserLanguageResource.protocolSaveConfirm,
			            buttons: Ext.MessageBox.YESNO,
			            icon: Ext.MessageBox.QUESTION,
			            callback: (btnId) => {
			                if (btnId === 'yes') {
			                	saveModbusProtocolAddrMappingConfigData(configInfo,saveType);
			                }
			            }
			        });
				}else{
					saveModbusProtocolAddrMappingConfigData(configInfo,saveType);
				}
				
			}else{
				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.protocolName+','+loginUserLanguageResource.canNotBeEmpty+"!");
			}
		}
	}
};

function saveModbusProtocolAddrMappingConfigData(configInfo,saveType){
	if(Ext.getCmp("modbusProtocolConfigInfoViewId")!=undefined){
		Ext.getCmp("modbusProtocolConfigInfoViewId").el.mask(loginUserLanguageResource.updateWait).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveModbusProtocolAddrMappingConfigData',
		success:function(response) {
			if(Ext.getCmp("modbusProtocolConfigInfoViewId")!=undefined){
				Ext.getCmp("modbusProtocolConfigInfoViewId").getEl().unmask();
			}
			var data=Ext.JSON.decode(response.responseText);
			protocolItemsConfigHandsontableHelper.clearContainer();
			if (data.success) {
				if(configInfo.delidslist!=undefined && configInfo.delidslist.length>0){
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
				}else{
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				}
				
				if(configInfo.delidslist!=undefined && configInfo.delidslist.length>0){//如果删除
					Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").setValue(0);
            		Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(0);
            		Ext.getCmp("ModbusProtocolAddrMappingConfigSelectProtocolId_Id").setValue(0);
            		Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().load();
				}else{
					if(saveType==0){
						Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().load();
					}
				}
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			if(Ext.getCmp("modbusProtocolConfigInfoViewId")!=undefined){
				Ext.getCmp("modbusProtocolConfigInfoViewId").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			data:JSON.stringify(configInfo),
			saveType:saveType
        }
	});
}

function CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,isNew){
	if(protocolItemsMeaningConfigHandsontableHelper!=null){
		if(protocolItemsMeaningConfigHandsontableHelper.hot!=undefined){
			protocolItemsMeaningConfigHandsontableHelper.hot.destroy();
		}
		protocolItemsMeaningConfigHandsontableHelper=null;
	}
	if(highLowByte==loginUserLanguageResource.highByte){
		highLowByte='high';
	}else if(highLowByte==loginUserLanguageResource.lowByte){
		highLowByte='low';
	}else{
		highLowByte='';
	}
	
	var resolutionModeValue=2;
	if(resolutionMode==loginUserLanguageResource.switchingValue){
		resolutionModeValue=0;
	}else if(resolutionMode==loginUserLanguageResource.enumValue){
		resolutionModeValue=1;
	}
	
	quantity=isNumber(parseInt(quantity))?parseInt(quantity):0;
	
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolItemMeaningConfigData',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			var showInfo=loginUserLanguageResource.meaning+"&nbsp;"
			if(isNotVal(itemTitle)){
				showInfo="【<font color=red>"+itemTitle+"</font>】"+loginUserLanguageResource.meaning+"&nbsp;"
			}
			
			Ext.getCmp("ModbusProtocolAddrMappingItemsMeaningConfigPanel_Id").setTitle(showInfo);
			
			if(resolutionModeValue!=0){
				var dataLength=result.totalRoot.length;
				var defultNullData=[];
				var defultDataLength=50;
				for(var i=0;i<defultDataLength;i++){
					var nullData={};
					defultNullData.push(nullData);
				}
				
				if(dataLength<defultDataLength){
					if(defultDataLength-dataLength<10){
						for(var i=0;i<10;i++){
							var nullData={};
							result.totalRoot.push(nullData);
						}
					}else{
						for(var i=dataLength;i<defultDataLength;i++){
							var nullData={};
							result.totalRoot.push(nullData);
						}
					}
				}else{
					for(var i=0;i<10;i++){
						var nullData={};
						result.totalRoot.push(nullData);
					}
				}
			}
			
			if(protocolItemsMeaningConfigHandsontableHelper==null || protocolItemsMeaningConfigHandsontableHelper.hot==undefined){
				protocolItemsMeaningConfigHandsontableHelper = ProtocolItemsMeaningConfigHandsontableHelper.createNew("ModbusProtocolAddrMappingItemsMeaningTableInfoDiv_id");
				var colHeaders="['"+loginUserLanguageResource.value+"','"+loginUserLanguageResource.meaning+"']";
				var columns="[{data:'value',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num(val, callback,this.row, this.col,protocolItemsMeaningConfigHandsontableHelper);}},"
					+"{data:'meaning'}" 
					+"]";
				protocolItemsMeaningConfigHandsontableHelper.hiddenColumns=[];
				if(resolutionModeValue==0){
					colHeaders="['"+loginUserLanguageResource.bit+"','"+loginUserLanguageResource.meaning+"','']";
					columns="[{data:'title'},"
						+"{data:'meaning'}," 
						+"{data:'value'}" 
						+"]";
					protocolItemsMeaningConfigHandsontableHelper.hiddenColumns=[2];
				}
				
				
				var contextMenu= {
                    items: {
                        "row_above": {
                            name: loginUserLanguageResource.contextMenu_insertRowAbove,
                        },
                        "row_below": {
                            name: loginUserLanguageResource.contextMenu_insertRowBelow,
                        },
                        "col_left": {
                            name: loginUserLanguageResource.contextMenu_insertColumnLeft,
                        },
                        "col_right": {
                            name: loginUserLanguageResource.contextMenu_insertColumnRight,
                        },
                        "remove_row": {
                            name: loginUserLanguageResource.contextMenu_removeRow,
                        },
                        "remove_col": {
                            name: loginUserLanguageResource.contextMenu_removeColumn,
                        },
                        "merge_cell": {
                            name: loginUserLanguageResource.contextMenu_mergeCell,
                        },
                        "copy": {
                            name: loginUserLanguageResource.contextMenu_copy,
                        },
                        "cut": {
                            name: loginUserLanguageResource.contextMenu_cut,
                        }
                    }
                }
				if(resolutionModeValue==0){
					contextMenu=false;
				}
				
				protocolItemsMeaningConfigHandsontableHelper.colHeaders=Ext.JSON.decode(colHeaders);
				protocolItemsMeaningConfigHandsontableHelper.columns=Ext.JSON.decode(columns);
				protocolItemsMeaningConfigHandsontableHelper.itemResolutionMode=resolutionModeValue;
				
				protocolItemsMeaningConfigHandsontableHelper.contextMenu=contextMenu;
				if(dataLength==0){
					protocolItemsMeaningConfigHandsontableHelper.createTable(defultNullData);
				}else{
					protocolItemsMeaningConfigHandsontableHelper.createTable(result.totalRoot);
				}
			}else{
				if(dataLength==0){
					protocolItemsMeaningConfigHandsontableHelper.hot.loadData(defultNullData);
				}else{
					protocolItemsMeaningConfigHandsontableHelper.hot.loadData(result.totalRoot);
				}
				protocolItemsMeaningConfigHandsontableHelper.itemResolutionMode=resolutionModeValue;
			}
			
			if(resolutionModeValue==0){
				Ext.getCmp('ProtocolSwitchingValueBitStatusConfigPanel_Id').show();
				CreateProtocolSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,isNew);
			}else{
				if(protocolSwitchingValueBitStatusConfigHandsontableHelper!=null){
					if(protocolSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined){
						protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.destroy();
					}
					protocolSwitchingValueBitStatusConfigHandsontableHelper=null;
				}
				Ext.getCmp('ProtocolSwitchingValueBitStatusConfigPanel_Id').hide();
			}
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolCode:protocolCode,
			itemAddr:itemAddr,
			highLowByte:highLowByte,
			resolutionMode:resolutionModeValue,
			quantity:quantity
        }
	});
};

var ProtocolItemsMeaningConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolItemsMeaningConfigHandsontableHelper = {};
	        protocolItemsMeaningConfigHandsontableHelper.hot1 = '';
	        protocolItemsMeaningConfigHandsontableHelper.divid = divid;
	        protocolItemsMeaningConfigHandsontableHelper.validresult=true;//数据校验
	        protocolItemsMeaningConfigHandsontableHelper.colHeaders=[];
	        protocolItemsMeaningConfigHandsontableHelper.columns=[];
	        protocolItemsMeaningConfigHandsontableHelper.AllData=[];
	        protocolItemsMeaningConfigHandsontableHelper.itemResolutionMode=2;
	        protocolItemsMeaningConfigHandsontableHelper.hiddenColumns=[];
	        protocolItemsMeaningConfigHandsontableHelper.contextMenu=null;
	        
	        protocolItemsMeaningConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolItemsMeaningConfigHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolItemsMeaningConfigHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolItemsMeaningConfigHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolItemsMeaningConfigHandsontableHelper.divid);
	        	protocolItemsMeaningConfigHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		hiddenColumns: {
	                    columns: protocolItemsMeaningConfigHandsontableHelper.hiddenColumns,
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	        		colWidths: [1,3],
	                columns:protocolItemsMeaningConfigHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: false,//显示行头
	                colHeaders:protocolItemsMeaningConfigHandsontableHelper.colHeaders,//显示列头
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                contextMenu: protocolItemsMeaningConfigHandsontableHelper.contextMenu,//右键菜单展示
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag!=1){
	                    	cellProperties.editor = false;
	                    	cellProperties.renderer = protocolItemsMeaningConfigHandsontableHelper.addCellStyle;
	                    }else {
	                    	if(protocolItemsMeaningConfigHandsontableHelper.itemResolutionMode==0 && prop=='title'){
	                    		cellProperties.editor = false;
	                    		cellProperties.renderer = protocolItemsMeaningConfigHandsontableHelper.addBoldBg;
	                    	}else{
	                    		cellProperties.renderer = protocolItemsMeaningConfigHandsontableHelper.addCellStyle;
	                    	}
	                    }
	                    
	                    return cellProperties;
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolItemsMeaningConfigHandsontableHelper!=null&&protocolItemsMeaningConfigHandsontableHelper.hot!=''&&protocolItemsMeaningConfigHandsontableHelper.hot!=undefined && protocolItemsMeaningConfigHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolItemsMeaningConfigHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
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
	        //保存数据
	        protocolItemsMeaningConfigHandsontableHelper.saveData = function () {}
	        protocolItemsMeaningConfigHandsontableHelper.clearContainer = function () {
	        	protocolItemsMeaningConfigHandsontableHelper.AllData = [];
	        }
	        return protocolItemsMeaningConfigHandsontableHelper;
	    }
};

function CreateProtocolExtendedFieldConfigInfoTable(protocolName,classes,code){
	if(protocolExtendedFieldConfigHandsontableHelper!=null){
		if(protocolExtendedFieldConfigHandsontableHelper.hot!=undefined){
			protocolExtendedFieldConfigHandsontableHelper.hot.destroy();
		}
		protocolExtendedFieldConfigHandsontableHelper=null;
	}
	
	var tabPanel = Ext.getCmp("ProtocolConfigRightTabPanel_Id");
	var showInfo=tabPanel.getActiveTab().title;
	if(isNotVal(protocolName)){
		showInfo="【<font color=red>"+protocolName+"</font>】"+showInfo+"&nbsp;"
	}
	Ext.getCmp("ProtocolConfigInformationLabel_Id").setHtml(showInfo);
    Ext.getCmp("ProtocolConfigInformationLabel_Id").show();
    
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolExtendedFieldsConfigData',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			var dataLength=result.totalRoot.length;
			var defultNullData=[];
			var defultDataLength=100;
			for(var i=0;i<defultDataLength;i++){
				var nullData={};
				defultNullData.push(nullData);
			}
			
			if(dataLength<defultDataLength){
				for(var i=dataLength;i<defultDataLength;i++){
					var nullData={};
					result.totalRoot.push(nullData);
				}
			}
			
			
			if(protocolExtendedFieldConfigHandsontableHelper==null || protocolExtendedFieldConfigHandsontableHelper.hot==undefined){
				protocolExtendedFieldConfigHandsontableHelper = ProtocolExtendedFieldConfigHandsontableHelper.createNew("ProtocolExtendedFieldTableInfoDiv_id");
				var operationList=result.operationList;
				var additionalConditionsList=result.additionalConditionsList;
				var colHeaders=[
					loginUserLanguageResource.idx,
					loginUserLanguageResource.name,
					loginUserLanguageResource.dataColumn+'1',
					loginUserLanguageResource.fourOperation,
					loginUserLanguageResource.dataColumn+'2',
					loginUserLanguageResource.prec,
					loginUserLanguageResource.ratio,
					loginUserLanguageResource.unit,
					loginUserLanguageResource.additionalConditions
					];
				
				var columns=[{
				    data: 'id'
				}, {
				    data: 'title',
				    renderer: protocolExtendedFieldConfigHandsontableHelper.addCellStyle
				}, {
				    data: 'title1',
				    renderer: protocolExtendedFieldConfigHandsontableHelper.placeholderRenderer
				}, {
				    data: 'operation',
				    type: 'dropdown',
				    strict: true,
				    allowInvalid: false,
				    source: operationList,
				    renderer: protocolExtendedFieldConfigHandsontableHelper.addCellStyle
				}, {
				    data: 'title2',
				    renderer: protocolExtendedFieldConfigHandsontableHelper.placeholderRenderer
				}, {
				    data: 'prec',
				    type: 'text',
				    allowInvalid: true,
				    renderer: protocolExtendedFieldConfigHandsontableHelper.addCellStyle,
				    validator: function (val, callback) {
				        return handsontableDataCheck_Num_Nullable(val, callback, this.row, this.col, protocolExtendedFieldConfigHandsontableHelper);
				    }
				}, {
					data: 'ratio',
				    type: 'text',
				    allowInvalid: true,
				    renderer: protocolExtendedFieldConfigHandsontableHelper.addCellStyle,
				    validator: function (val, callback) {
				        return handsontableDataCheck_Num_Nullable(val, callback, this.row, this.col, protocolExtendedFieldConfigHandsontableHelper);
				    }
				}, {
				    data: 'unit',
				    renderer: protocolExtendedFieldConfigHandsontableHelper.addCellStyle
				}, {
				    data: 'additionalConditions',
				    type: 'dropdown',
				    strict: true,
				    allowInvalid: false,
				    renderer: protocolExtendedFieldConfigHandsontableHelper.addCellStyle,
				    source: additionalConditionsList
				}];
				
				protocolExtendedFieldConfigHandsontableHelper.colHeaders=colHeaders;
				protocolExtendedFieldConfigHandsontableHelper.columns=columns;
				if(dataLength==0){
					protocolExtendedFieldConfigHandsontableHelper.createTable(defultNullData);
				}else{
					protocolExtendedFieldConfigHandsontableHelper.createTable(result.totalRoot);
				}
			}else{
				if(dataLength==0){
					protocolExtendedFieldConfigHandsontableHelper.hot.loadData(defultNullData);
				}else{
					protocolExtendedFieldConfigHandsontableHelper.hot.loadData(result.totalRoot);
				}
			}
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName:protocolName,
			classes:classes,
			code:code,
			type:0   //数值运算
        }
	});
};

var ProtocolExtendedFieldConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolExtendedFieldConfigHandsontableHelper = {};
	        protocolExtendedFieldConfigHandsontableHelper.hot1 = '';
	        protocolExtendedFieldConfigHandsontableHelper.divid = divid;
	        protocolExtendedFieldConfigHandsontableHelper.validresult=true;//数据校验
	        protocolExtendedFieldConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldConfigHandsontableHelper.AllData=[];
	        
	        protocolExtendedFieldConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
            	if(cellProperties.type=='checkbox'){
	            	Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
	        	}else if(cellProperties.type=='dropdown'){
	        		Handsontable.renderers.DropdownRenderer.apply(this, arguments);//CheckboxRenderer TextRenderer NumericRenderer
	        	}else{
	        		Handsontable.renderers.TextRenderer.apply(this, arguments);
	        	}
	            
	            if(cellProperties.type!='checkbox'){
	            	td.style.whiteSpace='nowrap'; //文本不换行
	            	td.style.overflow='hidden';//超出部分隐藏
	            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        	}
	        }
	        
	        protocolExtendedFieldConfigHandsontableHelper.placeholderRenderer = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	         // 1. 首先对 td 本身设置省略样式（无论值是什么）
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';

	            // 2. 如果 td 内部有子元素（比如 TextRenderer 可能生成 span），也要强制它们继承相同行为
//	                但 text-overflow 不继承，所以需要直接设置到子元素上
	            var children = td.children;
	            if (children.length > 0) {
	                for (var i = 0; i < children.length; i++) {
	                    var child = children[i];
	                    child.style.whiteSpace = 'nowrap';
	                    child.style.overflow = 'hidden';
	                    child.style.textOverflow = 'ellipsis';
	                    // 如果子元素是块级或行内块，还需确保它不超出 td 宽度
	                    child.style.display = 'block';  // 或 'inline-block'，视情况
	                    child.style.maxWidth = '100%';
	                }
	            } else {
	                // 如果直接是文本节点，没有子元素，可以直接操作 td，但 td 本身是 table-cell，
	                // 需要确保 table-layout: fixed，并且 td 有宽度限制，否则溢出不会发生。
	                // 所以我们必须在 Handsontable 配置中设置 tableLayout 和列宽（见下文）。
	            }

	            // 3. 处理空值占位符逻辑（保持原有）
	            if (value === null || value === '') {
	                td.style.color = 'gray';
	                td.style.fontStyle = 'italic';
	                td.innerHTML = loginUserLanguageResource.doubleClickCellTip + '...';
	                // 注意：innerHTML 会清空子元素，所以之前设置的子元素样式会丢失，
	                // 但此时内容很短，不会溢出，所以没关系。
	            }
	        }
	        
	        protocolExtendedFieldConfigHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolExtendedFieldConfigHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolExtendedFieldConfigHandsontableHelper.divid);
	        	protocolExtendedFieldConfigHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		hiddenColumns: {
	                    columns: [0],
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	        		colWidths: [50,200,200,80,200,80,80,80,150],
	                columns:protocolExtendedFieldConfigHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: true,//显示行头
	                colHeaders:protocolExtendedFieldConfigHandsontableHelper.colHeaders,//显示列头
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                contextMenu: {
	                    items: {
	                        "row_above": {
	                            name: loginUserLanguageResource.contextMenu_insertRowAbove,
	                        },
	                        "row_below": {
	                            name: loginUserLanguageResource.contextMenu_insertRowBelow,
	                        },
	                        "col_left": {
	                            name: loginUserLanguageResource.contextMenu_insertColumnLeft,
	                        },
	                        "col_right": {
	                            name: loginUserLanguageResource.contextMenu_insertColumnRight,
	                        },
	                        "remove_row": {
	                            name: loginUserLanguageResource.contextMenu_removeRow,
	                        },
	                        "remove_col": {
	                            name: loginUserLanguageResource.contextMenu_removeColumn,
	                        },
	                        "merge_cell": {
	                            name: loginUserLanguageResource.contextMenu_mergeCell,
	                        },
	                        "copy": {
	                            name: loginUserLanguageResource.contextMenu_copy,
	                        },
	                        "cut": {
	                            name: loginUserLanguageResource.contextMenu_cut,
	                        }
//	                        ,
//	                        "paste": {
//	                            name: loginUserLanguageResource.contextMenu_paste,
//	                            disabled: function () {
//	                            },
//	                            callback: function () {
//	                            }
//	                        }
	                    }
	                },//右键菜单展示
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag!=1){
	                    	cellProperties.editor = false;
	                    }
	                    return cellProperties;
	                },
	                afterBeginEditing: function (row, column) {
	                	var cellMeta = protocolExtendedFieldConfigHandsontableHelper.hot.getCellMeta(row, column);
	                	var selectedItemName=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtCell(row, column);
	                	if(cellMeta.prop.toUpperCase()=='title1'.toUpperCase() || cellMeta.prop.toUpperCase()=='title2'.toUpperCase()){
	                		var record= Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];//record.data.text,record.data.classes,record.data.code
	                		if(record.data.classes==1){
	                			var ProtocolExtendedFieldSelectWindow = Ext.create("AP.view.acquisitionUnit.ProtocolExtendedFieldSelectWindow");
	                			ProtocolExtendedFieldSelectWindow.show();
	                			Ext.getCmp("protocolExtendedFieldSelectedRow_Id").setValue(row);
                                Ext.getCmp("protocolExtendedFieldSelectedCol_Id").setValue(column);
                                Ext.getCmp("protocolExtendedFieldSelectedItemName_Id").setValue(selectedItemName);
                                Ext.getCmp("protocolExtendedFieldType_Id").setValue(0);
	                		}
	                	}
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolExtendedFieldConfigHandsontableHelper!=null&&protocolExtendedFieldConfigHandsontableHelper.hot!=''&&protocolExtendedFieldConfigHandsontableHelper.hot!=undefined && protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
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
	        //保存数据
	        protocolExtendedFieldConfigHandsontableHelper.saveData = function () {}
	        protocolExtendedFieldConfigHandsontableHelper.clearContainer = function () {
	        	protocolExtendedFieldConfigHandsontableHelper.AllData = [];
	        }
	        return protocolExtendedFieldConfigHandsontableHelper;
	    }
};

function CreateProtocolSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,isNew){
	if(protocolSwitchingValueBitStatusConfigHandsontableHelper!=null){
		if(protocolSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined){
			protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.destroy();
		}
		protocolSwitchingValueBitStatusConfigHandsontableHelper=null;
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolSwitchingValueBitStatusConfigData',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			var showInfo=loginUserLanguageResource.switchingValueBitStatusConfig+"&nbsp;"
			if(isNotVal(itemTitle)){
				showInfo="【<font color=red>"+itemTitle+"</font>】"+loginUserLanguageResource.switchingValueBitStatusConfig+"&nbsp;"
			}
			Ext.getCmp("ProtocolSwitchingValueBitStatusConfigPanel_Id").setTitle(showInfo);
			
			
			if(protocolSwitchingValueBitStatusConfigHandsontableHelper==null || protocolSwitchingValueBitStatusConfigHandsontableHelper.hot==undefined){
				protocolSwitchingValueBitStatusConfigHandsontableHelper = ProtocolSwitchingValueBitStatusConfigHandsontableHelper.createNew("ProtocolSwitchingValueBitStatusTableInfoDiv_id");
				var colHeaders="['"+loginUserLanguageResource.bit+"/"+loginUserLanguageResource.value+"','"+loginUserLanguageResource.switchingValuStatus+"','','']";
				
				var columns="[{data:'title',type:'text'},"
						+"{data:'status'}," 
						+"{data:'bitIndex'}," 
						+"{data:'value'}" 
						+"]";
				protocolSwitchingValueBitStatusConfigHandsontableHelper.colHeaders=Ext.JSON.decode(colHeaders);
				protocolSwitchingValueBitStatusConfigHandsontableHelper.columns=Ext.JSON.decode(columns);
				protocolSwitchingValueBitStatusConfigHandsontableHelper.createTable(result.totalRoot);
			}
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolCode:protocolCode,
			itemAddr:itemAddr,
			highLowByte:highLowByte,
			quantity:quantity,
			resolutionMode:resolutionMode
        }
	});
};

var ProtocolSwitchingValueBitStatusConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolSwitchingValueBitStatusConfigHandsontableHelper = {};
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.hot1 = '';
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.divid = divid;
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.validresult=true;//数据校验
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.colHeaders=[];
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.columns=[];
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.AllData=[];
	        
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolSwitchingValueBitStatusConfigHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolSwitchingValueBitStatusConfigHandsontableHelper.divid);
	        	protocolSwitchingValueBitStatusConfigHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		hiddenColumns: {
	                    columns: [2,3],
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	        		colWidths: [2,5],
	                columns:protocolSwitchingValueBitStatusConfigHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: false,//显示行头
	                colHeaders:protocolSwitchingValueBitStatusConfigHandsontableHelper.colHeaders,//显示列头
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag!=1){
	                    	cellProperties.editor = false;
	                    	cellProperties.renderer = protocolSwitchingValueBitStatusConfigHandsontableHelper.addCellStyle;
	                    }else {
	                    	if(prop=='title'){
	                    		cellProperties.editor = false;
	                    		cellProperties.renderer = protocolSwitchingValueBitStatusConfigHandsontableHelper.addBoldBg;
	                    	}else{
	                    		cellProperties.renderer = protocolSwitchingValueBitStatusConfigHandsontableHelper.addCellStyle;
	                    	}
	                    }
	                    
	                    return cellProperties;
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolSwitchingValueBitStatusConfigHandsontableHelper!=null&&protocolSwitchingValueBitStatusConfigHandsontableHelper.hot!=''&&protocolSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined && protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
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
	        //保存数据
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.saveData = function () {}
	        protocolSwitchingValueBitStatusConfigHandsontableHelper.clearContainer = function () {
	        	protocolSwitchingValueBitStatusConfigHandsontableHelper.AllData = [];
	        }
	        return protocolSwitchingValueBitStatusConfigHandsontableHelper;
	    }
};

function CreateProtocolExtendedFieldHighLowByteConfigInfoTable(protocolName,classes,code){
	if(protocolExtendedFieldHighLowByteConfigHandsontableHelper!=null){
		if(protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot!=undefined){
			protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.destroy();
		}
		protocolExtendedFieldHighLowByteConfigHandsontableHelper=null;
	}
	
	var tabPanel = Ext.getCmp("ProtocolConfigRightTabPanel_Id");
	var showInfo=tabPanel.getActiveTab().title;
	if(isNotVal(protocolName)){
		showInfo="【<font color=red>"+protocolName+"</font>】"+showInfo+"&nbsp;"
	}
	Ext.getCmp("ProtocolConfigInformationLabel_Id").setHtml(showInfo);
    Ext.getCmp("ProtocolConfigInformationLabel_Id").show();
    
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolExtendedFieldsConfigData',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			var dataLength=result.totalRoot.length;
			var defultNullData=[];
			var defultDataLength=100;
			for(var i=0;i<defultDataLength;i++){
				var nullData={};
				defultNullData.push(nullData);
			}
			
			if(dataLength<defultDataLength){
				for(var i=dataLength;i<defultDataLength;i++){
					var nullData={};
					result.totalRoot.push(nullData);
				}
			}
			
			
			if(protocolExtendedFieldHighLowByteConfigHandsontableHelper==null || protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot==undefined){
				protocolExtendedFieldHighLowByteConfigHandsontableHelper = ProtocolExtendedFieldHighLowByteConfigHandsontableHelper.createNew("ProtocolExtendedFieldHighLowByteTableInfoDiv_id");
				var operationList=result.operationList;
				var additionalConditionsList=result.additionalConditionsList;
				var colHeaders=[
					loginUserLanguageResource.idx,
					loginUserLanguageResource.name,
					loginUserLanguageResource.dataColumn,
					loginUserLanguageResource.highLowByte,
					loginUserLanguageResource.resolutionMode,
					loginUserLanguageResource.prec,
					loginUserLanguageResource.ratio,
					loginUserLanguageResource.unit
					];
				var columns=[{
				    data: 'id'
				}, {
				    data: 'title',
				    renderer: protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle
				}, {
				    data: 'title1',
				    renderer: protocolExtendedFieldHighLowByteConfigHandsontableHelper.placeholderRenderer
				}, {
				    data: 'highLowByte',
				    type: 'dropdown',
				    strict: true,
				    allowInvalid: false,
				    renderer: protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle,
				    source: [loginUserLanguageResource.highByte, loginUserLanguageResource.lowByte]
				}, {
				    data: 'resolutionMode',
				    type: 'dropdown',
				    strict: true,
				    allowInvalid: false,
				    renderer: protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle,
				    source: [loginUserLanguageResource.switchingValue, loginUserLanguageResource.enumValue, loginUserLanguageResource.numericValue]
				}, {
				    data: 'prec',
				    type: 'text',
				    allowInvalid: true,
				    renderer: protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle,
				    validator: function (val, callback) {
				        return handsontableDataCheck_Num_Nullable(val, callback, this.row, this.col, protocolExtendedFieldConfigHandsontableHelper);
				    }
				}, {
					data: 'ratio',
				    type: 'text',
				    allowInvalid: true,
				    renderer: protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle,
				    validator: function (val, callback) {
				        return handsontableDataCheck_Num_Nullable(val, callback, this.row, this.col, protocolExtendedFieldConfigHandsontableHelper);
				    }
				}, {
				    data: 'unit',
				    renderer: protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle
				}];
				protocolExtendedFieldHighLowByteConfigHandsontableHelper.colHeaders=colHeaders;
				protocolExtendedFieldHighLowByteConfigHandsontableHelper.columns=columns;
				if(dataLength==0){
					protocolExtendedFieldHighLowByteConfigHandsontableHelper.createTable(defultNullData);
				}else{
					protocolExtendedFieldHighLowByteConfigHandsontableHelper.createTable(result.totalRoot);
				}
			}else{
				if(dataLength==0){
					protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.loadData(defultNullData);
				}else{
					protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.loadData(result.totalRoot);
				}
			}
			
			if(dataLength==0){
				protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.selectCell(0,'title');
				Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue('');
				CreateProtocolExtendedFieldMeaningConfigInfoTable('','','',true);
			}else{
				protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.selectCell(0,'title');
				Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue(0);
				
				var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
				var protocolCode="";
        		if(protocolTreeGridPanelSelectRow!=''){
        			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
            		if(selectedProtocol.data.classes==1){//选中的是协议
            			protocolCode=selectedProtocol.data.code;
            		}
            		
            		var itemTitle=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(0,'title');
            		var resolutionMode=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(0,'resolutionMode');
            		CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode,itemTitle,resolutionMode,true);
        		}
			}
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName:protocolName,
			classes:classes,
			code:code,
			type:1   //高低字节
        }
	});
};

var ProtocolExtendedFieldHighLowByteConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolExtendedFieldHighLowByteConfigHandsontableHelper = {};
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot1 = '';
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.divid = divid;
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.validresult=true;//数据校验
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.AllData=[];
	        
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            if(cellProperties.type=='checkbox'){
	            	Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
	        	}else if(cellProperties.type=='dropdown'){
	        		Handsontable.renderers.DropdownRenderer.apply(this, arguments);//CheckboxRenderer TextRenderer NumericRenderer
	        	}else{
	        		Handsontable.renderers.TextRenderer.apply(this, arguments);
	        	}
	            
	            if(cellProperties.type!='checkbox'){
	            	td.style.whiteSpace='nowrap'; //文本不换行
	            	td.style.overflow='hidden';//超出部分隐藏
	            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        	}
	        }
	        
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.placeholderRenderer = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            
	         // 1. 首先对 td 本身设置省略样式（无论值是什么）
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';

	            // 2. 如果 td 内部有子元素（比如 TextRenderer 可能生成 span），也要强制它们继承相同行为
//	                但 text-overflow 不继承，所以需要直接设置到子元素上
	            var children = td.children;
	            if (children.length > 0) {
	                for (var i = 0; i < children.length; i++) {
	                    var child = children[i];
	                    child.style.whiteSpace = 'nowrap';
	                    child.style.overflow = 'hidden';
	                    child.style.textOverflow = 'ellipsis';
	                    // 如果子元素是块级或行内块，还需确保它不超出 td 宽度
	                    child.style.display = 'block';  // 或 'inline-block'，视情况
	                    child.style.maxWidth = '100%';
	                }
	            } else {
	                // 如果直接是文本节点，没有子元素，可以直接操作 td，但 td 本身是 table-cell，
	                // 需要确保 table-layout: fixed，并且 td 有宽度限制，否则溢出不会发生。
	                // 所以我们必须在 Handsontable 配置中设置 tableLayout 和列宽（见下文）。
	            }

	            // 3. 处理空值占位符逻辑（保持原有）
	            if (value === null || value === '') {
	                td.style.color = 'gray';
	                td.style.fontStyle = 'italic';
	                td.innerHTML = loginUserLanguageResource.doubleClickCellTip + '...';
	                // 注意：innerHTML 会清空子元素，所以之前设置的子元素样式会丢失，
	                // 但此时内容很短，不会溢出，所以没关系。
	            }
	        }
	        
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolExtendedFieldHighLowByteConfigHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolExtendedFieldHighLowByteConfigHandsontableHelper.divid);
	        	protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		hiddenColumns: {
	                    columns: [0],
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	        		colWidths: [50,200,200,80,80,80,80,80],
	                columns:protocolExtendedFieldHighLowByteConfigHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: true,//显示行头
	                colHeaders:protocolExtendedFieldHighLowByteConfigHandsontableHelper.colHeaders,//显示列头
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                outsideClickDeselects:false,
	                contextMenu: {
	                    items: {
	                        "row_above": {
	                            name: loginUserLanguageResource.contextMenu_insertRowAbove,
	                        },
	                        "row_below": {
	                            name: loginUserLanguageResource.contextMenu_insertRowBelow,
	                        },
	                        "col_left": {
	                            name: loginUserLanguageResource.contextMenu_insertColumnLeft,
	                        },
	                        "col_right": {
	                            name: loginUserLanguageResource.contextMenu_insertColumnRight,
	                        },
	                        "remove_row": {
	                            name: loginUserLanguageResource.contextMenu_removeRow,
	                        },
	                        "remove_col": {
	                            name: loginUserLanguageResource.contextMenu_removeColumn,
	                        },
	                        "merge_cell": {
	                            name: loginUserLanguageResource.contextMenu_mergeCell,
	                        },
	                        "copy": {
	                            name: loginUserLanguageResource.contextMenu_copy,
	                        },
	                        "cut": {
	                            name: loginUserLanguageResource.contextMenu_cut,
	                        }
	                    }
	                },//右键菜单展示
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag!=1){
	                    	cellProperties.editor = false;
	                    }
//	                    if(prop.toUpperCase()!='highLowByte'.toUpperCase() && prop.toUpperCase()!='resolutionMode'.toUpperCase()){
//	                    	cellProperties.renderer = protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle;
//	                    }
//	                    cellProperties.renderer = protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle;
	                    return cellProperties;
	                },
	                afterBeginEditing: function (row, column) {
	                	var cellMeta = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getCellMeta(row, column);
	                	var selectedItemName=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtCell(row, column);
	                	if(cellMeta.prop.toUpperCase()=='title1'.toUpperCase() || cellMeta.prop.toUpperCase()=='title2'.toUpperCase()){
	                		var record= Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];//record.data.text,record.data.classes,record.data.code
	                		if(record.data.classes==1){
	                			var ProtocolExtendedFieldSelectWindow = Ext.create("AP.view.acquisitionUnit.ProtocolExtendedFieldSelectWindow");
	                			ProtocolExtendedFieldSelectWindow.show();
	                			Ext.getCmp("protocolExtendedFieldSelectedRow_Id").setValue(row);
                                Ext.getCmp("protocolExtendedFieldSelectedCol_Id").setValue(column);
                                Ext.getCmp("protocolExtendedFieldSelectedItemName_Id").setValue(selectedItemName);
                                Ext.getCmp("protocolExtendedFieldType_Id").setValue(1);
	                		}
	                	}
	                },
	                afterChange: function (changes, source) {
	                	if (!changes) return;
	                	changes.forEach(([row, prop, oldValue, newValue]) => {
	                       if (prop === 'resolutionMode') {
	                        	var selectedRow=Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
	                        	if(selectedRow==row 
	                        			&& protocolExtendedFieldMeaningConfigHandsontableHelper!=null
	                        			&& protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=''
	                        			&& protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=undefined){
	                        		var resolutionMode=newValue;
	                        		var itemTitle=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(row,'title');
		                    		
	                        		
	                        		var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
			                		var protocolCode="";
			                		if(protocolTreeGridPanelSelectRow!=''){
			                			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
			                    		if(selectedProtocol.data.classes==1){//选中的是协议
			                    			protocolCode=selectedProtocol.data.code;
			                    		}
			                		}
			                		CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode,itemTitle,resolutionMode,true);
	                        	}
	                        }
	                    });
//	                	if(needUpdateMap){
//	                		protocolItemsConfigHandsontableHelper.hot.render();
//	                	}
	                },
	                afterSelectionEnd : function (row, column, row2, column2, selectionLayerLevel) {
	                	if(row<0 && row2<0){//只选中表头
	                		Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue('');
	                		CreateProtocolExtendedFieldMeaningConfigInfoTable('','','',true);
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
	                    	
	                    	var selectedRow=Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
	                    	if(selectedRow!=startRow){
	                    		Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue(startRow);
		                		var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
		                		var protocolCode="";
		                		if(protocolTreeGridPanelSelectRow!=''){
		                			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
		                    		if(selectedProtocol.data.classes==1){//选中的是协议
		                    			protocolCode=selectedProtocol.data.code;
		                    		}
		                    		var itemTitle=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(startRow,'title');
		                    		var resolutionMode=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(startRow,'resolutionMode');
		                    		CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode,itemTitle,resolutionMode,true);
		                		}
	                    	}else{
	                    		Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue(startRow);
	                    	}
	                	}
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolExtendedFieldHighLowByteConfigHandsontableHelper!=null&&protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot!=''&&protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot!=undefined && protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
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
	        //保存数据
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.saveData = function () {}
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.clearContainer = function () {
	        	protocolExtendedFieldHighLowByteConfigHandsontableHelper.AllData = [];
	        }
	        return protocolExtendedFieldHighLowByteConfigHandsontableHelper;
	    }
};

function CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode,itemTitle,resolutionMode,isNew){
	if(protocolExtendedFieldMeaningConfigHandsontableHelper!=null){
		if(protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=undefined){
			protocolExtendedFieldMeaningConfigHandsontableHelper.hot.destroy();
		}
		protocolExtendedFieldMeaningConfigHandsontableHelper=null;
	}
	
	var resolutionModeValue=2;
	if(resolutionMode==loginUserLanguageResource.switchingValue){
		resolutionModeValue=0;
	}else if(resolutionMode==loginUserLanguageResource.enumValue){
		resolutionModeValue=1;
	}
	
	var quantity=8;
	
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolExtendedFieldMeaningConfigData',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			var showInfo=loginUserLanguageResource.meaning+"&nbsp;"
			if(isNotVal(itemTitle)){
				showInfo="【<font color=red>"+itemTitle+"</font>】"+loginUserLanguageResource.meaning+"&nbsp;"
			}
			Ext.getCmp("ProtocolExtendedFieldConfigHighLowByteItemsMeaningConfigPanel_Id").setTitle(showInfo);
			
			if(resolutionModeValue!=0){
				var dataLength=result.totalRoot.length;
				var defultNullData=[];
				var defultDataLength=50;
				for(var i=0;i<defultDataLength;i++){
					var nullData={};
					defultNullData.push(nullData);
				}
				
				if(dataLength<defultDataLength){
					if(defultDataLength-dataLength<10){
						for(var i=0;i<10;i++){
							var nullData={};
							result.totalRoot.push(nullData);
						}
					}else{
						for(var i=dataLength;i<defultDataLength;i++){
							var nullData={};
							result.totalRoot.push(nullData);
						}
					}
				}else{
					for(var i=0;i<10;i++){
						var nullData={};
						result.totalRoot.push(nullData);
					}
				}
			}
			
			if(protocolExtendedFieldMeaningConfigHandsontableHelper==null || protocolExtendedFieldMeaningConfigHandsontableHelper.hot==undefined){
				protocolExtendedFieldMeaningConfigHandsontableHelper = ProtocolExtendedFieldMeaningConfigHandsontableHelper.createNew("ProtocolExtendedFieldConfigHighLowByteItemsMeaningTableInfoDiv_id");
				var colHeaders="['"+loginUserLanguageResource.value+"','"+loginUserLanguageResource.meaning+"']";
				var columns="[{data:'value',type:'text',allowInvalid: true, validator: function(val, callback){return handsontableDataCheck_Num(val, callback,this.row, this.col,protocolExtendedFieldMeaningConfigHandsontableHelper);}},"
					+"{data:'meaning'}" 
					+"]";
				protocolExtendedFieldMeaningConfigHandsontableHelper.hiddenColumns=[];
				if(resolutionModeValue==0){
					colHeaders="['"+loginUserLanguageResource.bit+"','"+loginUserLanguageResource.meaning+"','']";
					columns="[{data:'title'},"
						+"{data:'meaning'}," 
						+"{data:'value'}" 
						+"]";
					protocolExtendedFieldMeaningConfigHandsontableHelper.hiddenColumns=[2];
				}
				
				
				var contextMenu= {
                    items: {
                        "row_above": {
                            name: loginUserLanguageResource.contextMenu_insertRowAbove,
                        },
                        "row_below": {
                            name: loginUserLanguageResource.contextMenu_insertRowBelow,
                        },
                        "col_left": {
                            name: loginUserLanguageResource.contextMenu_insertColumnLeft,
                        },
                        "col_right": {
                            name: loginUserLanguageResource.contextMenu_insertColumnRight,
                        },
                        "remove_row": {
                            name: loginUserLanguageResource.contextMenu_removeRow,
                        },
                        "remove_col": {
                            name: loginUserLanguageResource.contextMenu_removeColumn,
                        },
                        "merge_cell": {
                            name: loginUserLanguageResource.contextMenu_mergeCell,
                        },
                        "copy": {
                            name: loginUserLanguageResource.contextMenu_copy,
                        },
                        "cut": {
                            name: loginUserLanguageResource.contextMenu_cut,
                        }
                    }
                }
				if(resolutionModeValue==0){
					contextMenu=false;
				}
				
				protocolExtendedFieldMeaningConfigHandsontableHelper.colHeaders=Ext.JSON.decode(colHeaders);
				protocolExtendedFieldMeaningConfigHandsontableHelper.columns=Ext.JSON.decode(columns);
				protocolExtendedFieldMeaningConfigHandsontableHelper.itemResolutionMode=resolutionModeValue;
				
				protocolExtendedFieldMeaningConfigHandsontableHelper.contextMenu=contextMenu;
				if(dataLength==0){
					protocolExtendedFieldMeaningConfigHandsontableHelper.createTable(defultNullData);
				}else{
					protocolExtendedFieldMeaningConfigHandsontableHelper.createTable(result.totalRoot);
				}
			}else{
				if(dataLength==0){
					protocolExtendedFieldMeaningConfigHandsontableHelper.hot.loadData(defultNullData);
				}else{
					protocolExtendedFieldMeaningConfigHandsontableHelper.hot.loadData(result.totalRoot);
				}
				protocolExtendedFieldMeaningConfigHandsontableHelper.itemResolutionMode=resolutionModeValue;
			}
			
			if(resolutionModeValue==0){
				Ext.getCmp('ProtocolExtendedFieldSwitchingValueBitStatusConfigPanel_Id').show();
				CreateProtocolExtendedFieldSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,resolutionMode,isNew)
			}else{
				if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper!=null){
					if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined){
						protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.destroy();
					}
					protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper=null;
				}
				Ext.getCmp('ProtocolExtendedFieldSwitchingValueBitStatusConfigPanel_Id').hide();
			}
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolCode:protocolCode,
			itemTitle:itemTitle,
			resolutionMode:resolutionModeValue,
			quantity:quantity
        }
	});
};

var ProtocolExtendedFieldMeaningConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolExtendedFieldMeaningConfigHandsontableHelper = {};
	        protocolExtendedFieldMeaningConfigHandsontableHelper.hot1 = '';
	        protocolExtendedFieldMeaningConfigHandsontableHelper.divid = divid;
	        protocolExtendedFieldMeaningConfigHandsontableHelper.validresult=true;//数据校验
	        protocolExtendedFieldMeaningConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.AllData=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.itemResolutionMode=2;
	        protocolExtendedFieldMeaningConfigHandsontableHelper.hiddenColumns=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.contextMenu=null;
	        
	        protocolExtendedFieldMeaningConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolExtendedFieldMeaningConfigHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolExtendedFieldMeaningConfigHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolExtendedFieldMeaningConfigHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolExtendedFieldMeaningConfigHandsontableHelper.divid);
	        	protocolExtendedFieldMeaningConfigHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		hiddenColumns: {
	                    columns: protocolExtendedFieldMeaningConfigHandsontableHelper.hiddenColumns,
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	        		colWidths: [1,3],
	                columns:protocolExtendedFieldMeaningConfigHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: false,//显示行头
	                colHeaders:protocolExtendedFieldMeaningConfigHandsontableHelper.colHeaders,//显示列头
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                contextMenu: protocolExtendedFieldMeaningConfigHandsontableHelper.contextMenu,//右键菜单展示
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag!=1){
	                    	cellProperties.editor = false;
	                    	cellProperties.renderer = protocolExtendedFieldMeaningConfigHandsontableHelper.addCellStyle;
	                    }else {
	                    	if(protocolExtendedFieldMeaningConfigHandsontableHelper.itemResolutionMode==0 && prop=='title'){
	                    		cellProperties.editor = false;
	                    		cellProperties.renderer = protocolExtendedFieldMeaningConfigHandsontableHelper.addBoldBg;
	                    	}else{
	                    		cellProperties.renderer = protocolExtendedFieldMeaningConfigHandsontableHelper.addCellStyle;
	                    	}
	                    }
	                    
	                    return cellProperties;
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolExtendedFieldMeaningConfigHandsontableHelper!=null&&protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=''&&protocolExtendedFieldMeaningConfigHandsontableHelper.hot!=undefined && protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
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
	        //保存数据
	        protocolExtendedFieldMeaningConfigHandsontableHelper.saveData = function () {}
	        protocolExtendedFieldMeaningConfigHandsontableHelper.clearContainer = function () {
	        	protocolExtendedFieldMeaningConfigHandsontableHelper.AllData = [];
	        }
	        return protocolExtendedFieldMeaningConfigHandsontableHelper;
	    }
};

function CreateProtocolExtendedFieldSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,resolutionMode,isNew){
	if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper!=null){
		if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined){
			protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.destroy();
		}
		protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper=null;
	}
	var quantity=8;
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolExtendedFieldSwitchingValueBitStatusConfigData',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			var showInfo=loginUserLanguageResource.switchingValueBitStatusConfig+"&nbsp;"
			if(isNotVal(itemTitle)){
				showInfo="【<font color=red>"+itemTitle+"</font>】"+loginUserLanguageResource.switchingValueBitStatusConfig+"&nbsp;"
			}
			Ext.getCmp("ProtocolExtendedFieldSwitchingValueBitStatusConfigPanel_Id").setTitle(showInfo);
			
			
			if(protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper==null || protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot==undefined){
				protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper = ProtocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.createNew("ProtocolExtendedFieldSwitchingValueBitStatusConfigTableInfoDiv_id");
				var colHeaders="['"+loginUserLanguageResource.bit+"/"+loginUserLanguageResource.value+"','"+loginUserLanguageResource.switchingValuStatus+"','','']";
				
				var columns="[{data:'title',type:'text'},"
						+"{data:'status'}," 
						+"{data:'bitIndex'}," 
						+"{data:'value'}" 
						+"]";
				protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.colHeaders=Ext.JSON.decode(colHeaders);
				protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.columns=Ext.JSON.decode(columns);
				protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.createTable(result.totalRoot);
			}
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolCode:protocolCode,
			itemTitle:itemTitle,
			quantity:quantity,
			resolutionMode:resolutionMode
        }
	});
};

var ProtocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper = {};
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot1 = '';
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.divid = divid;
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.validresult=true;//数据校验
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.AllData=[];
	        
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap'; //文本不换行
            	td.style.overflow='hidden';//超出部分隐藏
            	td.style.textOverflow='ellipsis';//使用省略号表示溢出的文本
	        }
	        
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.createTable = function (data) {
	        	$('#'+protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.divid).empty();
	        	var hotElement = document.querySelector('#'+protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.divid);
	        	protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot = new Handsontable(hotElement, {
	        		licenseKey: '96860-f3be6-b4941-2bd32-fd62b',
	        		theme: 'ht-theme-classic',
	        		data: data,
	        		hiddenColumns: {
	                    columns: [2,3],
	                    indicators: false,
	                    copyPasteEnabled: false
	                },
	        		colWidths: [2,5],
	                columns:protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.columns,
	                stretchH: 'all',//延伸列的宽度, last:延伸最后一列,all:延伸所有列,none默认不延伸
	                autoWrapRow: true,
	                rowHeaders: false,//显示行头
	                colHeaders:protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.colHeaders,//显示列头
	                columnSorting: true,//允许排序
	                sortIndicator: true,
	                manualColumnResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                manualRowResize:true,//当值为true时，允许拖动，当为false时禁止拖动
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var visualRowIndex = this.instance.toVisualRow(row);
	                    var visualColIndex = this.instance.toVisualColumn(col);
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag!=1){
	                    	cellProperties.editor = false;
	                    	cellProperties.renderer = protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.addCellStyle;
	                    }else {
	                    	if(prop=='title'){
	                    		cellProperties.editor = false;
	                    		cellProperties.renderer = protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.addBoldBg;
	                    	}else{
	                    		cellProperties.renderer = protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.addCellStyle;
	                    	}
	                    }
	                    
	                    return cellProperties;
	                },
	                afterOnCellMouseOver: function(event, coords, TD){
	                	if(coords.col>=0 && coords.row>=0 && protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper!=null&&protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=''&&protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot!=undefined && protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtCell!=undefined){
	                		var rawValue=protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtCell(coords.row,coords.col);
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
	        //保存数据
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.saveData = function () {}
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.clearContainer = function () {
	        	protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.AllData = [];
	        }
	        return protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper;
	    }
};
