//var protocolItemsConfigHandsontableHelper=null;
//var protocolPropertiesHandsontableHelper=null;
//var protocolItemsMeaningConfigHandsontableHelper=null;
//var protocolSwitchingValueBitStatusConfigHandsontableHelper=null;
// ===== 表格引擎开关 =====
// true  → 使用 jSpreadsheet CE v5
// false → 使用 Handsontable
var USE_JSPREADSHEET_FOR_PROTOCOL_ITEMS = true;
var protocolItemsConfigJspreadsheetHelper = null;
var protocolPropertiesJspreadsheetHelper = null;
var protocolItemsMeaningConfigJspreadsheetHelper = null;
var protocolSwitchingValueBitStatusConfigJspreadsheetHelper = null;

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
                            	if (protocolPropertiesJspreadsheetHelper && protocolPropertiesJspreadsheetHelper.sheet) {
                                    protocolPropertiesJspreadsheetHelper.resizeColumnsToFit(
                                        protocolPropertiesJspreadsheetHelper.sheet, 
                                        width
                                    );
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
                        	autoScroll: true,
                            scrollable: true,
                        	id:'ModbusProtocolAddrMappingItemsConfigTabPanel_Id',
                            html:'<div id="ModbusProtocolAddrMappingItemsConfigTableInfoDiv_id" style="width:100%;height:100%;"></div>',
                            listeners: {
                                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                	if (protocolItemsConfigJspreadsheetHelper && protocolItemsConfigJspreadsheetHelper.sheet) {
                                        protocolItemsConfigJspreadsheetHelper.resizeColumnsToFit(
                                            protocolItemsConfigJspreadsheetHelper.sheet, 
                                            width
                                        );
                                    }
                                }
                            }
                        },{
                        	region: 'east',
                        	width:'20%',
                        	title:loginUserLanguageResource.meaning,
                        	id:'ModbusProtocolAddrMappingItemsMeaningConfigPanel_Id',
                        	collapsible: true,
                        	collapsed: false,
                            split: true,
                            layout: 'border',
                            items:[{
                            	region: 'center',
                            	header:false,
                            	layout: 'fit',
                            	autoScroll: true,
                                scrollable: true,
                                html:'<div class="ModbusProtocolAddrMappingItemsMeaningTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAddrMappingItemsMeaningTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if (protocolItemsMeaningConfigJspreadsheetHelper && protocolItemsMeaningConfigJspreadsheetHelper.sheet) {
                                            protocolItemsMeaningConfigJspreadsheetHelper.resizeColumnsToFit(
                                                protocolItemsMeaningConfigJspreadsheetHelper.sheet, 
                                                width
                                            );
                                        }
                                    }
                                }
                            },{
                            	region: 'south',
                            	height:'50%',
                            	title:loginUserLanguageResource.switchingValueBitStatusConfig,
                            	id:'ProtocolSwitchingValueBitStatusConfigPanel_Id',
                            	hidden: true,
                            	collapsible: true,
                            	collapsed: false,
                                split: true,
                                layout: 'fit',
                                autoScroll: true,
                                scrollable: true,
                                html:'<div class="ProtocolSwitchingValueBitStatusTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolSwitchingValueBitStatusTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if (protocolSwitchingValueBitStatusConfigJspreadsheetHelper && protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) {
                                            protocolSwitchingValueBitStatusConfigJspreadsheetHelper.resizeColumnsToFit(
                                                protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet, 
                                                width
                                            );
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
                        			if(protocolItemsConfigJspreadsheetHelper!=null){
                                        protocolItemsConfigJspreadsheetHelper.destroy();
                                        protocolItemsConfigJspreadsheetHelper=null;
                                    }
                            		if(protocolItemsMeaningConfigJspreadsheetHelper!=null){
                    					protocolItemsMeaningConfigJspreadsheetHelper.destroy();
                    					protocolItemsMeaningConfigJspreadsheetHelper=null;
                    				}
                            		if(protocolSwitchingValueBitStatusConfigJspreadsheetHelper!=null){
                    					protocolSwitchingValueBitStatusConfigJspreadsheetHelper.destroy();
                    					protocolSwitchingValueBitStatusConfigJspreadsheetHelper=null;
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
		        Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue('');
		        protocolItemsConfigJspreadsheetHelper.sheet.updateSelectionFromCoords(0, targetRow, 0, targetRow);//默认选中第一行的title，会触发onselection
		    }

		    // 初始化重复映射
		    protocolItemsConfigJspreadsheetHelper.initTitleDataMap(protocolItemsConfigJspreadsheetHelper.Data);
		    protocolItemsConfigJspreadsheetHelper.initAddressDataMap(protocolItemsConfigJspreadsheetHelper.Data);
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

var ProtocolItemsConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.Data = [];
	        helper.titleDataMap = new Map();
	        helper.addressDataMap = new Map();
	        helper.validresult = true;
	        helper._baseWidths = null;
	        helper._resizeTimer = null;
	        helper.extraData = [];

	        helper.COL = {
	            title: 0, addr: 1, storeDataType: 2, quantity: 3,
	            RWType: 4, acqMode: 5, IFDataType: 6, prec: 7,
	            ratio: 8, unit: 9, resolutionMode: 10
	        };

	        helper.getPropByColumnIndex = function (col) {
	            for (var k in helper.COL) if (helper.COL[k] == col) return k;
	            return null;
	        };

	        helper.extractExtraData = function (data) {
	            helper.extraData = data.map(function (row) {
	                return { id: row.id, highLowByte: row.highLowByte };
	            });
	        };
	        
	        helper.getRowExtra = function (rowIndex) {
	            return helper.extraData[rowIndex] || { id: '', highLowByte: '' };
	        };
	        
	        helper.getRowData = function (rowIndex) {
	            if (!helper.sheet || !helper.COL) return {};
	            var d = helper.sheet.getData();
	            var row = d[rowIndex];
	            if (!row) return {};
	            var extra = helper.getRowExtra(rowIndex);
	            return {
	                id: extra.id,
	                highLowByte: extra.highLowByte,
	                title: row[helper.COL.title],
	                addr: row[helper.COL.addr],
	                storeDataType: row[helper.COL.storeDataType],
	                quantity: row[helper.COL.quantity],
	                RWType: row[helper.COL.RWType],
	                acqMode: row[helper.COL.acqMode],
	                IFDataType: row[helper.COL.IFDataType],
	                prec: row[helper.COL.prec],
	                ratio: row[helper.COL.ratio],
	                unit: row[helper.COL.unit],
	                resolutionMode: row[helper.COL.resolutionMode]
	            };
	        };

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

	        helper.getData = function() {
	            if (!helper.sheet) return [];
	            var sheetData = helper.sheet.getData();
	            return sheetData.map(function(row, i) {
	                var extra = helper.getRowExtra(i);
	                return {
	                    id: extra.id,
	                    highLowByte: extra.highLowByte,
	                    title: row[helper.COL.title],
	                    addr: row[helper.COL.addr],
	                    storeDataType: row[helper.COL.storeDataType],
	                    quantity: row[helper.COL.quantity],
	                    RWType: row[helper.COL.RWType],
	                    acqMode: row[helper.COL.acqMode],
	                    IFDataType: row[helper.COL.IFDataType],
	                    prec: row[helper.COL.prec],
	                    ratio: row[helper.COL.ratio],
	                    unit: row[helper.COL.unit],
	                    resolutionMode: row[helper.COL.resolutionMode]
	                };
	            });
	        };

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

	        helper.buildNestedHeaders = function () {
	            return [
	                [
	                    { title: '', colspan: 1 },
	                    { title: loginUserLanguageResource.lowerComputer, colspan: 5 },
	                    { title: loginUserLanguageResource.upperComputer, colspan: 5 }
	                ]
	            ];
	        };

	        helper.updateStylesAndMap = function (instance) {
	            if (!instance) return;
	            setTimeout(function () {
	                var data = instance.getData();
	                var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                var objData = data.map(function (r, i) {
	                    var extra = helper.getRowExtra(i);
	                    return { title: r[helper.COL.title], addr: r[helper.COL.addr], highLowByte: extra.highLowByte };
	                });
	                helper.initTitleDataMap(objData);
	                helper.initAddressDataMap(objData);
	                var dupTitleRows = helper.getDuplicateRowList();
	                var dupAddrRows = helper.getAddrDuplicateRowList();
	                for (var r = 0; r < data.length; r++) {
	                    for (var c = 0; c < 11; c++) {
	                        var cell = instance.getCell(c, r);
	                        if (!cell) continue;
	                        cell.style.whiteSpace = 'nowrap';
	                        cell.style.overflow = 'hidden';
	                        cell.style.textOverflow = 'ellipsis';
	                        if (editFlag !== 1) {
	                            cell.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            cell.style.backgroundColor = '';
	                        }
	                        if (c === helper.COL.title && dupTitleRows.indexOf(r) > -1) {
	                            cell.style.backgroundColor = '#FF4C42';
	                        }
	                        if (c === helper.COL.addr && dupAddrRows.indexOf(r) > -1) {
	                            cell.style.backgroundColor = '#FF4C42';
	                        }
	                    }
	                }
	            }, 50);
	        };

	        helper.contextMenuHandler = function (instance, x, y, e, items, section) {
	            return {
	                row_above: { name: loginUserLanguageResource.contextMenu_insertRowAbove, onclick: function () { instance.insertRow(1, y); } },
	                row_below: { name: loginUserLanguageResource.contextMenu_insertRowBelow, onclick: function () { instance.insertRow(1, y + 1); } },
	                remove_row: { name: loginUserLanguageResource.contextMenu_removeRow, onclick: function () { instance.deleteRow(y, 1); } },
	                copy: { name: loginUserLanguageResource.contextMenu_copy },
	                cut: { name: loginUserLanguageResource.contextMenu_cut },
	                paste: { name: loginUserLanguageResource.contextMenu_paste }
	            };
	        };
	        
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
	            var rowData = helper.getRowData(startRow);
	            CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(
	                helper.getSelectedProtocolCode(), 
	                rowData.title,
	                rowData.addr,
	                rowData.highLowByte,
	                rowData.resolutionMode,
	                rowData.quantity,
	                true
	            );
	        };

	        helper.onchangeHandler = function (instance, cell, col, row, newValue, oldValue) {
	            var prop = helper.getPropByColumnIndex(col);
	            if (!prop) return;
	            if (prop === 'title' || prop === 'addr') {
	                helper.updateStylesAndMap(instance);
	            }
	            var selectedRow = Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	            if (String(selectedRow) === String(row)) {
	                if (prop === 'resolutionMode' || prop === 'quantity') {
	                    var rowData = helper.getRowData(row);
	                    CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(
	                        helper.getSelectedProtocolCode(), 
	                        rowData.title,
	                        rowData.addr,
	                        rowData.highLowByte,
	                        rowData.resolutionMode,
	                        rowData.quantity,
	                        true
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
	                var availableWidth = containerWidth - 2; 
	                var columnIndexes = Array.from({length: 11}, function(_, i) { return i; });
	                if (availableWidth > baseTotalWidth) {
	                    var ratio = availableWidth / baseTotalWidth;
	                    var newWidths = baseWidths.map(function(w) { return Math.floor(w * ratio); });
	                    instance.setWidth(columnIndexes, newWidths);
	                } else {
	                    instance.setWidth(columnIndexes, baseWidths);
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            helper._baseWidths = null; 
	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            helper.Data = data;
	            helper.extractExtraData(data);
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%', 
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
	                        if (editFlag !== 1) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            helper.updateStylesAndMap(helper.sheet);
	        };

	        helper.setData = function(data) {
	            helper.Data = data;
	            helper.extractExtraData(data);
	            if (helper.sheet) {
	                helper.sheet.setData(helper.to2DArray(data));
	            } else {
	                helper.createTable(data);
	            }
	        };

	        helper.clearContainer = function () { helper.Data = []; };
	        helper.saveData = function () {};
	        helper.destroy = function () {
	            if (helper._resizeTimer) {
	                clearTimeout(helper._resizeTimer);
	                helper._resizeTimer = null;
	            }
	            if (helper.sheet) {
	                jspreadsheet.destroy(helper.sheet);
	                helper.sheet = null;
	            }
	            helper.Data = [];
	            if (helper.titleDataMap) helper.titleDataMap.clear();
	            if (helper.addressDataMap) helper.addressDataMap.clear();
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
        root.push([item1.id, item1.title, item1.value]);
    }else if(data.classes==1){
        root.push([1, loginUserLanguageResource.protocolName, data.text]);
        root.push([2, loginUserLanguageResource.sequenceNumber, data.sort]);
        root.push([3, loginUserLanguageResource.language, data.languageName]);
        root.push([4, loginUserLanguageResource.protocolBelongTo, data.deviceTypeAllPath]);
        
        var tabPanel = Ext.getCmp("ProtocolConfigRightTabPanel_Id");
        var showInfo=tabPanel.getActiveTab().title;
        if(isNotVal(data.text)){
            showInfo="【<font color=red>"+data.text+"</font>】"+showInfo+"&nbsp;"
        }
        Ext.getCmp("ProtocolConfigInformationLabel_Id").setHtml(showInfo);
        Ext.getCmp("ProtocolConfigInformationLabel_Id").show();
    }
    
    if(protocolPropertiesJspreadsheetHelper==null || protocolPropertiesJspreadsheetHelper.sheet==undefined){
        protocolPropertiesJspreadsheetHelper = ProtocolPropertiesJspreadsheetHelper.createNew("ModbusProtocolAddrMappingPropertiesTableInfoDiv_id");
        protocolPropertiesJspreadsheetHelper.classes = data.classes;
        protocolPropertiesJspreadsheetHelper.createTable(root);
    }else{
        protocolPropertiesJspreadsheetHelper.classes = data.classes;
        protocolPropertiesJspreadsheetHelper.sheet.setData(root);
        protocolPropertiesJspreadsheetHelper.createTable(root);
    }
};

var ProtocolPropertiesJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper._resizeTimer = null; // 防抖定时器

	        // 核心：只拉伸最后一列铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                // 容器宽 - 变量列固定宽(200) - 滚动条/边框余量(5)
	                var valueColWidth = containerWidth - 200 - 50 - 5;
	                
	                if (valueColWidth > 300) {
	                    instance.setWidth(2, valueColWidth); // 索引2是“值”列
	                } else {
	                    instance.setWidth(2, 300); // 低于最小值恢复默认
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
	                columnHeaderHeight: [30],
	                worksheets: [{
	                    data: data,
	                    columns: [
	                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.value, width: 300 }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false,
	                    allowInsertColumn: false,
	                    allowDeleteRow: false,
	                    allowDeleteColumn: false,
	                    columnSort: false,
	                    columnResize: true,
	                    rowResize: true,
	                    contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (editFlag !== 1) return { readOnly: true };
	                        if (helper.classes === 0) return { readOnly: true };
	                        if (col === 2 && (row === 0 || row === 1)) return { readOnly: false };
	                        return { readOnly: true };
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            
	            setTimeout(function() {
	                var d = helper.sheet.getData();
	                for(var r=0; r<d.length; r++) {
	                    for(var c=0; c<3; c++) {
	                        var cell = helper.sheet.getCell(c, r);
	                        if(!cell) continue;
	                        if (editFlag !== 1 || helper.classes === 0 || c < 2 || (c === 2 && r !== 0 && r !== 1)) {
	                            cell.style.backgroundColor = 'rgb(245, 245, 245)';
	                        }
	                    }
	                }
	            }, 50);

	            // 首次渲染自动铺满
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        return helper;
	    }
	};

function getItemsRowProp(rowIndex, prop) {
	var d = protocolItemsConfigJspreadsheetHelper.sheet.getData();
    var col = protocolItemsConfigJspreadsheetHelper.COL[prop];
    return d[rowIndex] ? d[rowIndex][col] : '';
}

// ======================================================================
// 含义表 jSpreadsheet Helper（枚举/数值/开关量三种模式）
// ======================================================================
var ProtocolItemsMeaningConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.Data  = [];
	        helper.itemResolutionMode = 2;
	        helper.COL = null;
	        helper._resizeTimer = null; // 防抖定时器

	        helper.initColumns = function () {
	            if (helper.itemResolutionMode === 0) {
	                helper.COL = { title: 0, meaning: 1, value: 2 };
	                return [
	                    { type: 'text',   title: loginUserLanguageResource.bit,     width: 50, readOnly: true },
	                    { type: 'text',   title: loginUserLanguageResource.meaning, width: 100 },
	                    { type: 'hidden', title: '',                                width: 1,   readOnly: true }
	                ];
	            }
	            helper.COL = { value: 0, meaning: 1 };
	            return [
	                { type: 'text', title: loginUserLanguageResource.value,   width: 80 },
	                { type: 'text', title: loginUserLanguageResource.meaning, width: 100 }
	            ];
	        };

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                if (helper.itemResolutionMode === 0) {
	                    return [
	                        row.title   != null ? row.title   : '',
	                        row.meaning != null ? row.meaning : '',
	                        row.value   != null ? row.value   : ''
	                    ];
	                }
	                return [
	                    row.value   != null ? row.value   : '',
	                    row.meaning != null ? row.meaning : ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row) {
	                if (helper.itemResolutionMode === 0) {
	                    return { title: row[0], meaning: row[1], value: row[2] };
	                }
	                return { value: row[0], meaning: row[1] };
	            });
	        };

	        // 核心：只拉伸“含义”列铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var fixedColWidth = (helper.itemResolutionMode === 0) ? 50 : 80;
	                var meaningWidth = containerWidth - fixedColWidth - 5; // 减去固定列和余量
	                
	                if (meaningWidth > 100) {
	                    instance.setWidth(1, meaningWidth); // 索引1是“含义”列
	                } else {
	                    instance.setWidth(1, 100);
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag  = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit    = (editFlag === 1);
	            var sheetData = helper.to2DArray(data);
	            var cols      = helper.initColumns();

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                onbeforechange: function (instance, cell, col, row, value, oldValue) {
	                    if (helper.itemResolutionMode !== 0 && col === 0) {
	                        if (value !== '' && !isNumber(value)) return false;
	                    }
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: cols,
	                    minDimensions: [cols.length, Math.max(sheetData.length, 50)],
	                    defaultRowHeight: 23,
	                    allowInsertRow:    isEdit,
	                    allowInsertColumn: false,
	                    allowDeleteRow:    isEdit,
	                    allowDeleteColumn: false,
	                    columnSort: false,
	                    columnResize: true,
	                    rowResize: true,
	                    contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (helper.itemResolutionMode === 0 && col === 0) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];

	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
	                helper.sheet.hideIndex();
	            }

	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < cols.length; c++) {
	                        if (cols[c].type === 'hidden') continue;
	                        var cellEl = helper.sheet.getCell(c, r);
	                        if (!cellEl) continue;
	                        if (!isEdit || (helper.itemResolutionMode === 0 && c === 0)) {
	                            cellEl.style.backgroundColor = 'rgb(245, 245, 245)';
	                        }
	                    }
	                }
	            }, 50);

	            // 首次渲染自动铺满
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            helper.Data = data;
	            helper.createTable(data);
	        };

	        helper.destroy = function () {
	            if (helper.sheet) {
	                jspreadsheet.destroy(helper.sheet);
	                helper.sheet = null;
	            }
	        };

	        return helper;
	    }
	};

// ======================================================================
// 开关量位状态表 jSpreadsheet Helper
// 列结构：title(只读) / status(可编辑) / bitIndex(隐藏) / value(隐藏)
// ======================================================================
var ProtocolSwitchingValueBitStatusConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.Data  = [];
	        helper.COL   = { title: 0, status: 1, bitIndex: 2, value: 3 };
	        helper._resizeTimer = null; // 防抖定时器

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.title    != null ? row.title    : '',
	                    row.status   != null ? row.status   : '',
	                    row.bitIndex != null ? row.bitIndex : '',
	                    row.value    != null ? row.value    : ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row) {
	                return {
	                    title:    row[0],
	                    status:   row[1],
	                    bitIndex: row[2],
	                    value:    row[3]
	                };
	            });
	        };

	        // 核心：只拉伸“状态描述”列铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                // 容器宽 - 第一列固定宽(80) - 滚动条/边框余量(5)
	                var statusWidth = containerWidth - 80 - 5;
	                
	                if (statusWidth > 100) {
	                    instance.setWidth(1, statusWidth); // 索引1是“状态描述”
	                } else {
	                    instance.setWidth(1, 100);
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag  = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit    = (editFlag === 1);
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'text',   title: loginUserLanguageResource.bit + "/" + loginUserLanguageResource.value, width: 80, readOnly: true },
	                        { type: 'text',   title: loginUserLanguageResource.switchingValuStatus, width: 100 },
	                        { type: 'hidden', title: '', width: 1, readOnly: true },
	                        { type: 'hidden', title: '', width: 1, readOnly: true }
	                    ],
	                    minDimensions: [4, Math.max(sheetData.length, 20)],
	                    defaultRowHeight: 23,
	                    allowInsertRow:    false,
	                    allowInsertColumn: false,
	                    allowDeleteRow:    false,
	                    allowDeleteColumn: false,
	                    columnSort: false,
	                    columnResize: true,
	                    rowResize: true,
	                    contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (col === 0) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];

	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') {
	                helper.sheet.hideIndex();
	            }

	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    var cellEl = helper.sheet.getCell(0, r);
	                    if (cellEl) cellEl.style.backgroundColor = 'rgb(245, 245, 245)';
	                }
	            }, 50);

	            // 首次渲染自动铺满
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            helper.Data = data;
	            if (helper.sheet) {
	                helper.sheet.setData(helper.to2DArray(data));
	            } else {
	                helper.createTable(data);
	            }
	        };

	        helper.destroy = function () {
	            if (helper.sheet) {
	                jspreadsheet.destroy(helper.sheet);
	                helper.sheet = null;
	            }
	        };

	        return helper;
	    }
	};

// ======================================================================
// 保存数据
// ======================================================================
function SaveModbusProtocolAddrMappingConfigTreeData(){
	var protocolTreeGridPanelSelectRow = Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
	var AddrMappingItemsSelectRow = Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	
	if (protocolTreeGridPanelSelectRow != '') {
		var selectedItem = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
		if (selectedItem.data.classes == 1) {
			var saveType = 0;
			if (Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolPropertiesConfigRightTabPanel_Id') {
				saveType = 0;
			} else if (Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolContentConfigRightTabPanel_Id') {
				saveType = 1;
			} else if (Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolExtendedFieldConfigRightTabPanel_Id') {
				if (Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolExtendedFieldConfigSecondaryCalculationPanel_Id') {
					saveType = 2;
				} else if (Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id == 'ProtocolExtendedFieldConfigHighLowBytePanel_Id') {
					saveType = 3;
				}
			}
			
			var protocolConfigData = selectedItem.data;
			
			// ============ 属性页：更新协议名称和排序（已迁移到 jSpreadsheet） ============
			if (saveType == 0 && protocolPropertiesJspreadsheetHelper != null && protocolPropertiesJspreadsheetHelper.sheet != null) {
				var propertiesData = protocolPropertiesJspreadsheetHelper.sheet.getData();
				protocolConfigData.text = isNotVal(propertiesData[0][2]) ? propertiesData[0][2] : "";
				protocolConfigData.sort = isNotVal(propertiesData[1][2]) ? propertiesData[1][2] : "";
			}
			
			if (isNotVal(protocolConfigData.text)) {
				var configInfo = {};
				configInfo.ProtocolName = protocolConfigData.text;
				configInfo.ProtocolCode = protocolConfigData.code;
				configInfo.DeviceType = protocolConfigData.deviceType;
				configInfo.Sort = protocolConfigData.sort;
				configInfo.DataConfig = [];
				configInfo.ExtendedFieldConfig = [];
				
				// ============ 组装 数据配置 (saveType == 1) ============
				if (saveType == 1) {
					if (protocolItemsConfigJspreadsheetHelper != null) {
						var itemsData = protocolItemsConfigJspreadsheetHelper.getData();
						
						for (var i = 0; i < itemsData.length; i++) {
							var rowData = itemsData[i];
							if (isNotVal(rowData.title)) {
								var item = {};
								item.Title = rowData.title;
								item.Addr = parseInt(rowData.addr);
								
								item.HighLowByte = '';
								if (rowData.highLowByte == loginUserLanguageResource.highByte) {
									item.HighLowByte = 'high';
								} else if (rowData.highLowByte == loginUserLanguageResource.lowByte) {
									item.HighLowByte = 'low';
								}
								
								item.StoreDataType = rowData.storeDataType;
								item.Quantity = parseInt(rowData.quantity);
								item.RWType = rowData.RWType;
								item.AcqMode = rowData.acqMode;
								item.IFDataType = rowData.IFDataType;
								
								var Prec = rowData.prec + "";
								Prec = Prec != '' ? Prec.replace(/\s/g, "") : Prec;
								item.Prec = (item.IFDataType != null && item.IFDataType.toLowerCase().indexOf('float') >= 0) ? (isNumber(parseFloat(Prec)) ? parseFloat(Prec) : 0) : 0;
								
								var Ratio = rowData.ratio;
								item.Ratio = (isNumber(parseFloat(Ratio)) ? parseFloat(Ratio) : 1);
								
								var Unit = rowData.unit + "";
								Unit = Unit != '' ? Unit.replace(/\s/g, "") : Unit;
								item.Unit = Unit;
								
								item.ResolutionMode = rowData.resolutionMode;
								
								// 处理右侧含义表的数据
								if (i == AddrMappingItemsSelectRow) {
									item.Meaning = [];
									// ---------- 枚举 ----------
									if (item.ResolutionMode == loginUserLanguageResource.enumValue) {
										if (protocolItemsMeaningConfigJspreadsheetHelper != null && protocolItemsMeaningConfigJspreadsheetHelper.sheet != null) {
											var itemsMeaningData = protocolItemsMeaningConfigJspreadsheetHelper.getData();
											for (var j = 0; j < itemsMeaningData.length; j++) {
												var itemValue = itemsMeaningData[j].value;
												var itemMeaning = itemsMeaningData[j].meaning;
												if (isNotVal(itemValue) && isNotVal(itemMeaning)) {
													var meaning = {};
													meaning.Value = itemValue;
													meaning.Meaning = itemMeaning;
													item.Meaning.push(meaning);
												}
											}
										}
									}
									// ---------- 开关量 ----------
									else if (item.ResolutionMode == loginUserLanguageResource.switchingValue) {
										if (protocolSwitchingValueBitStatusConfigJspreadsheetHelper != null && protocolSwitchingValueBitStatusConfigJspreadsheetHelper.sheet != null) {
											var switchingValueBitData = protocolSwitchingValueBitStatusConfigJspreadsheetHelper.getData();
											for (var k = 0; k < switchingValueBitData.length; k++) {
												var switchingValueBitStatus = switchingValueBitData[k].status;
												var switchingValueBitIndex = switchingValueBitData[k].bitIndex;
												var switchingValueBitValue = switchingValueBitData[k].value;
												
												if (isNotVal(switchingValueBitStatus)) {
													var exist = false;
													for (var j = 0; j < item.Meaning.length; j++) {
														if (switchingValueBitIndex == item.Meaning[j].Value) {
															if (switchingValueBitValue == 0) {
																item.Meaning[j].Status0 = switchingValueBitStatus;
															} else if (switchingValueBitValue == 1) {
																item.Meaning[j].Status1 = switchingValueBitStatus;
															}
															exist = true;
															break;
														}
													}
													if (!exist) {
														var meaning = {};
														meaning.Value = switchingValueBitIndex;
														if (switchingValueBitValue == 0) {
															meaning.Status0 = switchingValueBitStatus;
														} else if (switchingValueBitValue == 1) {
															meaning.Status1 = switchingValueBitStatus;
														}
														item.Meaning.push(meaning);
													}
												}
											}
										}
										
										if (protocolItemsMeaningConfigJspreadsheetHelper != null && protocolItemsMeaningConfigJspreadsheetHelper.sheet != null) {
											var itemsMeaningData = protocolItemsMeaningConfigJspreadsheetHelper.getData();
											for (var j = 0; j < itemsMeaningData.length; j++) {
												var switchingValueBitIndex = itemsMeaningData[j].value;
												var switchingValueMeaning = itemsMeaningData[j].meaning;
												for (var k = 0; k < item.Meaning.length; k++) {
													if (switchingValueBitIndex == item.Meaning[k].Value) {
														item.Meaning[k].Meaning = switchingValueMeaning;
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
				} 
				// ============ 组装 拓展字段 (saveType 2/3) —— 未改造，保持 Handsontable ============
				else if (saveType == 2) {
					if (protocolExtendedFieldConfigHandsontableHelper != null && protocolExtendedFieldConfigHandsontableHelper.hot != null) {
						var extendedFieldData = protocolExtendedFieldConfigHandsontableHelper.hot.getData();
						for (var i = 0; i < extendedFieldData.length; i++) {
							var title = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'title');
							if (isNotVal(title)) {
								var extendedField = {};
								extendedField.Title = title;
								extendedField.Title1 = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'title1');
								if (extendedField.Title1 == (loginUserLanguageResource.doubleClickCellTip + '...')) {
									extendedField.Title1 = '';
								}
								extendedField.Operation = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'operation');
								extendedField.Title2 = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'title2');
								if (extendedField.Title2 == (loginUserLanguageResource.doubleClickCellTip + '...')) {
									extendedField.Title2 = '';
								}
								var Prec = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'prec') + "";
								Prec = Prec != '' ? Prec.replace(/\s/g, "") : Prec;
								extendedField.Prec = isNumber(Prec) ? parseFloat(Prec) : 0;
								extendedField.Ratio = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'ratio');
								var Unit = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'unit') + "";
								Unit = Unit != '' ? Unit.replace(/\s/g, "") : Unit;
								extendedField.Unit = Unit;
								extendedField.AdditionalConditions = protocolExtendedFieldConfigHandsontableHelper.hot.getDataAtRowProp(i, 'additionalConditions');
								configInfo.ExtendedFieldConfig.push(extendedField);
							}
						}
					}
				} else if (saveType == 3) {
					if (protocolExtendedFieldHighLowByteConfigHandsontableHelper != null && protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot != null) {
						var extendedFieldHighLowByteSelectRow = Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
						var extendedFieldData = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getData();
						for (var i = 0; i < extendedFieldData.length; i++) {
							var title = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i, 'title');
							if (isNotVal(title)) {
								var extendedField = {};
								extendedField.Title = title;
								extendedField.Title1 = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i, 'title1');
								if (extendedField.Title1 == (loginUserLanguageResource.doubleClickCellTip + '...')) {
									extendedField.Title1 = '';
								}
								var itemHighLowByte = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i, 'highLowByte');
								extendedField.HighLowByte = '';
								if (itemHighLowByte == loginUserLanguageResource.highByte) {
									extendedField.HighLowByte = 'high';
								} else if (itemHighLowByte == loginUserLanguageResource.lowByte) {
									extendedField.HighLowByte = 'low';
								}
								extendedField.ResolutionMode = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i, 'resolutionMode');
								var Prec = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i, 'prec') + "";
								Prec = Prec != '' ? Prec.replace(/\s/g, "") : Prec;
								extendedField.Prec = isNumber(parseFloat(Prec)) ? parseFloat(Prec) : 0;
								var Ratio = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i, 'ratio');
								extendedField.Ratio = (isNumber(parseFloat(Ratio)) ? parseFloat(Ratio) : 1);
								var Unit = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtRowProp(i, 'unit') + "";
								Unit = Unit != '' ? Unit.replace(/\s/g, "") : Unit;
								if (!isNotVal(Unit)) Unit = '';
								extendedField.Unit = Unit;
								
								if (i == extendedFieldHighLowByteSelectRow) {
									extendedField.Meaning = [];
									if (extendedField.ResolutionMode == loginUserLanguageResource.enumValue) {
										if (protocolExtendedFieldMeaningConfigHandsontableHelper != null && protocolExtendedFieldMeaningConfigHandsontableHelper.hot != null) {
											var itemsMeaningData = protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getData();
											for (var j = 0; j < itemsMeaningData.length; j++) {
												var itemValue = protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j, 'value');
												var itemMeaning = protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j, 'meaning');
												if (isNotVal(itemValue) && isNotVal(itemMeaning)) {
													var meaning = {};
													meaning.Value = itemValue;
													meaning.Meaning = itemMeaning;
													extendedField.Meaning.push(meaning);
												}
											}
										}
									} else if (extendedField.ResolutionMode == loginUserLanguageResource.switchingValue) {
										if (protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper != null && protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot != null) {
											var switchingValueBitData = protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getData();
											for (var k = 0; k < switchingValueBitData.length; k++) {
												var switchingValueBitStatus = protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k, 'status');
												var switchingValueBitIndex = protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k, 'bitIndex');
												var switchingValueBitValue = protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.hot.getDataAtRowProp(k, 'value');
												if (isNotVal(switchingValueBitStatus)) {
													var exist = false;
													for (var j = 0; j < extendedField.Meaning.length; j++) {
														if (switchingValueBitIndex == extendedField.Meaning[j].Value) {
															if (switchingValueBitValue == 0) {
																extendedField.Meaning[j].Status0 = switchingValueBitStatus;
															} else if (switchingValueBitValue == 1) {
																extendedField.Meaning[j].Status1 = switchingValueBitStatus;
															}
															exist = true;
															break;
														}
													}
													if (!exist) {
														var meaning = {};
														meaning.Value = switchingValueBitIndex;
														if (switchingValueBitValue == 0) {
															meaning.Status0 = switchingValueBitStatus;
														} else if (switchingValueBitValue == 1) {
															meaning.Status1 = switchingValueBitStatus;
														}
														extendedField.Meaning.push(meaning);
													}
												}
											}
										}
										if (protocolExtendedFieldMeaningConfigHandsontableHelper != null && protocolExtendedFieldMeaningConfigHandsontableHelper.hot != null) {
											var itemsMeaningData = protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getData();
											for (var j = 0; j < itemsMeaningData.length; j++) {
												var switchingValueBitIndex = protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j, 'value');
												var switchingValueMeaning = protocolExtendedFieldMeaningConfigHandsontableHelper.hot.getDataAtRowProp(j, 'meaning');
												for (var k = 0; k < extendedField.Meaning.length; k++) {
													if (switchingValueBitIndex == extendedField.Meaning[k].Value) {
														extendedField.Meaning[k].Meaning = switchingValueMeaning;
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

				// ============ 冲突校验 ============
				var duplicateRowList = [];
				var addrDuplicateRowList = [];
				if (saveType == 1 && protocolItemsConfigJspreadsheetHelper != null) {
					duplicateRowList = protocolItemsConfigJspreadsheetHelper.getDuplicateRowList();
					addrDuplicateRowList = protocolItemsConfigJspreadsheetHelper.getAddrDuplicateRowList();
				}
				
				if (duplicateRowList.length > 0 || addrDuplicateRowList.length > 0) {
					Ext.MessageBox.confirm({
						title: loginUserLanguageResource.confirm,
						message: loginUserLanguageResource.protocolSaveConfirm,
						buttons: Ext.MessageBox.YESNO,
						icon: Ext.MessageBox.QUESTION,
						callback: (btnId) => {
							if (btnId === 'yes') {
								saveModbusProtocolAddrMappingConfigData(configInfo, saveType);
							}
						}
					});
				} else {
					saveModbusProtocolAddrMappingConfigData(configInfo, saveType);
				}
			} else {
				Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.protocolName + ',' + loginUserLanguageResource.canNotBeEmpty + "!");
			}
		}
	}
}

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
			if (data.success) {
				if(configInfo.delidslist!=undefined && configInfo.delidslist.length>0){
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
				}else{
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				}
				
				if(configInfo.delidslist!=undefined && configInfo.delidslist.length>0){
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

// ======================================================================
// 含义表创建
// ======================================================================
function CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,isNew){
	if(protocolItemsMeaningConfigJspreadsheetHelper!=null){
		protocolItemsMeaningConfigJspreadsheetHelper.destroy();
		protocolItemsMeaningConfigJspreadsheetHelper=null;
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
			
			protocolItemsMeaningConfigJspreadsheetHelper = ProtocolItemsMeaningConfigJspreadsheetHelper.createNew("ModbusProtocolAddrMappingItemsMeaningTableInfoDiv_id");
			protocolItemsMeaningConfigJspreadsheetHelper.itemResolutionMode=resolutionModeValue;
			
			if(result.totalRoot.length==0){
				protocolItemsMeaningConfigJspreadsheetHelper.createTable(defultNullData);
			}else{
				protocolItemsMeaningConfigJspreadsheetHelper.createTable(result.totalRoot);
			}
			
			if(resolutionModeValue==0){
				Ext.getCmp('ProtocolSwitchingValueBitStatusConfigPanel_Id').show();
				CreateProtocolSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,isNew);
			}else{
				if(protocolSwitchingValueBitStatusConfigJspreadsheetHelper!=null){
					protocolSwitchingValueBitStatusConfigJspreadsheetHelper.destroy();
					protocolSwitchingValueBitStatusConfigJspreadsheetHelper=null;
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

// ======================================================================
// 开关量位状态表创建
// ======================================================================
function CreateProtocolSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,itemAddr,highLowByte,resolutionMode,quantity,isNew){
	if(protocolSwitchingValueBitStatusConfigJspreadsheetHelper!=null){
		protocolSwitchingValueBitStatusConfigJspreadsheetHelper.destroy();
		protocolSwitchingValueBitStatusConfigJspreadsheetHelper=null;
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
			
			protocolSwitchingValueBitStatusConfigJspreadsheetHelper = ProtocolSwitchingValueBitStatusConfigJspreadsheetHelper.createNew("ProtocolSwitchingValueBitStatusTableInfoDiv_id");
			protocolSwitchingValueBitStatusConfigJspreadsheetHelper.createTable(result.totalRoot);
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

// ======================================================================
// 以下为【扩展字段】相关（Handsontable，未改造，原样保留）
// ======================================================================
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
			type:0
        }
	});
};

var ProtocolExtendedFieldConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolExtendedFieldConfigHandsontableHelper = {};
	        protocolExtendedFieldConfigHandsontableHelper.hot1 = '';
	        protocolExtendedFieldConfigHandsontableHelper.divid = divid;
	        protocolExtendedFieldConfigHandsontableHelper.validresult=true;
	        protocolExtendedFieldConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldConfigHandsontableHelper.AllData=[];
	        
	        protocolExtendedFieldConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
            	if(cellProperties.type=='checkbox'){
	            	Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
	        	}else if(cellProperties.type=='dropdown'){
	        		Handsontable.renderers.DropdownRenderer.apply(this, arguments);
	        	}else{
	        		Handsontable.renderers.TextRenderer.apply(this, arguments);
	        	}
	            if(cellProperties.type!='checkbox'){
	            	td.style.whiteSpace='nowrap';
	            	td.style.overflow='hidden';
	            	td.style.textOverflow='ellipsis';
	        	}
	        }
	        
	        protocolExtendedFieldConfigHandsontableHelper.placeholderRenderer = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';
	            var children = td.children;
	            if (children.length > 0) {
	                for (var i = 0; i < children.length; i++) {
	                    var child = children[i];
	                    child.style.whiteSpace = 'nowrap';
	                    child.style.overflow = 'hidden';
	                    child.style.textOverflow = 'ellipsis';
	                    child.style.display = 'block';
	                    child.style.maxWidth = '100%';
	                }
	            }
	            if (value === null || value === '') {
	                td.style.color = 'gray';
	                td.style.fontStyle = 'italic';
	                td.innerHTML = loginUserLanguageResource.doubleClickCellTip + '...';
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
	                stretchH: 'all',
	                autoWrapRow: true,
	                rowHeaders: true,
	                colHeaders:protocolExtendedFieldConfigHandsontableHelper.colHeaders,
	                columnSorting: true,
	                sortIndicator: true,
	                manualColumnResize:true,
	                manualRowResize:true,
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                contextMenu: {
	                    items: {
	                        "row_above": { name: loginUserLanguageResource.contextMenu_insertRowAbove },
	                        "row_below": { name: loginUserLanguageResource.contextMenu_insertRowBelow },
	                        "col_left": { name: loginUserLanguageResource.contextMenu_insertColumnLeft },
	                        "col_right": { name: loginUserLanguageResource.contextMenu_insertColumnRight },
	                        "remove_row": { name: loginUserLanguageResource.contextMenu_removeRow },
	                        "remove_col": { name: loginUserLanguageResource.contextMenu_removeColumn },
	                        "merge_cell": { name: loginUserLanguageResource.contextMenu_mergeCell },
	                        "copy": { name: loginUserLanguageResource.contextMenu_copy },
	                        "cut": { name: loginUserLanguageResource.contextMenu_cut }
	                    }
	                },
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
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
	                		var record= Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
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
                					TD.tip = Ext.create('Ext.tip.ToolTip', {
		                			    target: event.target,
		                			    maxWidth:maxWidth,
		                			    html: showValue,
		                			    listeners: { hide: function (thisTip, eOpts) {}, close: function (thisTip, eOpts) {} }
		                			});
                				}else{
                					TD.tip.setHtml(showValue);
                				}
                			}
	                	}
	                }
	        	});
	        }
	        protocolExtendedFieldConfigHandsontableHelper.saveData = function () {}
	        protocolExtendedFieldConfigHandsontableHelper.clearContainer = function () {
	        	protocolExtendedFieldConfigHandsontableHelper.AllData = [];
	        }
	        return protocolExtendedFieldConfigHandsontableHelper;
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
            		if(selectedProtocol.data.classes==1){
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
			type:1
        }
	});
};

var ProtocolExtendedFieldHighLowByteConfigHandsontableHelper = {
		createNew: function (divid) {
	        var protocolExtendedFieldHighLowByteConfigHandsontableHelper = {};
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot1 = '';
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.divid = divid;
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.validresult=true;
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.AllData=[];
	        
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            if(cellProperties.type=='checkbox'){
	            	Handsontable.renderers.CheckboxRenderer.apply(this, arguments);
	        	}else if(cellProperties.type=='dropdown'){
	        		Handsontable.renderers.DropdownRenderer.apply(this, arguments);
	        	}else{
	        		Handsontable.renderers.TextRenderer.apply(this, arguments);
	        	}
	            if(cellProperties.type!='checkbox'){
	            	td.style.whiteSpace='nowrap';
	            	td.style.overflow='hidden';
	            	td.style.textOverflow='ellipsis';
	        	}
	        }
	        
	        protocolExtendedFieldHighLowByteConfigHandsontableHelper.placeholderRenderer = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';
	            var children = td.children;
	            if (children.length > 0) {
	                for (var i = 0; i < children.length; i++) {
	                    var child = children[i];
	                    child.style.whiteSpace = 'nowrap';
	                    child.style.overflow = 'hidden';
	                    child.style.textOverflow = 'ellipsis';
	                    child.style.display = 'block';
	                    child.style.maxWidth = '100%';
	                }
	            }
	            if (value === null || value === '') {
	                td.style.color = 'gray';
	                td.style.fontStyle = 'italic';
	                td.innerHTML = loginUserLanguageResource.doubleClickCellTip + '...';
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
	                stretchH: 'all',
	                autoWrapRow: true,
	                rowHeaders: true,
	                colHeaders:protocolExtendedFieldHighLowByteConfigHandsontableHelper.colHeaders,
	                columnSorting: true,
	                sortIndicator: true,
	                manualColumnResize:true,
	                manualRowResize:true,
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                outsideClickDeselects:false,
	                contextMenu: {
	                    items: {
	                        "row_above": { name: loginUserLanguageResource.contextMenu_insertRowAbove },
	                        "row_below": { name: loginUserLanguageResource.contextMenu_insertRowBelow },
	                        "col_left": { name: loginUserLanguageResource.contextMenu_insertColumnLeft },
	                        "col_right": { name: loginUserLanguageResource.contextMenu_insertColumnRight },
	                        "remove_row": { name: loginUserLanguageResource.contextMenu_removeRow },
	                        "remove_col": { name: loginUserLanguageResource.contextMenu_removeColumn },
	                        "merge_cell": { name: loginUserLanguageResource.contextMenu_mergeCell },
	                        "copy": { name: loginUserLanguageResource.contextMenu_copy },
	                        "cut": { name: loginUserLanguageResource.contextMenu_cut }
	                    }
	                },
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
	                    var protocolConfigModuleEditFlag=parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if(protocolConfigModuleEditFlag!=1){
	                    	cellProperties.editor = false;
	                    }
	                    return cellProperties;
	                },
	                afterBeginEditing: function (row, column) {
	                	var cellMeta = protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getCellMeta(row, column);
	                	var selectedItemName=protocolExtendedFieldHighLowByteConfigHandsontableHelper.hot.getDataAtCell(row, column);
	                	if(cellMeta.prop.toUpperCase()=='title1'.toUpperCase() || cellMeta.prop.toUpperCase()=='title2'.toUpperCase()){
	                		var record= Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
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
			                    		if(selectedProtocol.data.classes==1){
			                    			protocolCode=selectedProtocol.data.code;
			                    		}
			                		}
			                		CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode,itemTitle,resolutionMode,true);
	                        	}
	                        }
	                    });
	                },
	                afterSelectionEnd : function (row, column, row2, column2, selectionLayerLevel) {
	                	if(row<0 && row2<0){
	                		Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue('');
	                		CreateProtocolExtendedFieldMeaningConfigInfoTable('','','',true);
	                	}else{
	                		if(row<0){ row=0; }
	                    	if(row2<0){ row2=0; }
	                    	var startRow=row;
	                    	var endRow=row2;
	                    	if(row>row2){ startRow=row2; endRow=row; }
	                    	
	                    	var selectedRow=Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
	                    	if(selectedRow!=startRow){
	                    		Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue(startRow);
		                		var protocolTreeGridPanelSelectRow= Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
		                		var protocolCode="";
		                		if(protocolTreeGridPanelSelectRow!=''){
		                			var selectedProtocol=Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(protocolTreeGridPanelSelectRow);
		                    		if(selectedProtocol.data.classes==1){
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
                					TD.tip = Ext.create('Ext.tip.ToolTip', {
		                			    target: event.target,
		                			    maxWidth:maxWidth,
		                			    html: showValue,
		                			    listeners: { hide: function (thisTip, eOpts) {}, close: function (thisTip, eOpts) {} }
		                			});
                				}else{
                					TD.tip.setHtml(showValue);
                				}
                			}
	                	}
	                }
	        	});
	        }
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
                        "row_above": { name: loginUserLanguageResource.contextMenu_insertRowAbove },
                        "row_below": { name: loginUserLanguageResource.contextMenu_insertRowBelow },
                        "col_left": { name: loginUserLanguageResource.contextMenu_insertColumnLeft },
                        "col_right": { name: loginUserLanguageResource.contextMenu_insertColumnRight },
                        "remove_row": { name: loginUserLanguageResource.contextMenu_removeRow },
                        "remove_col": { name: loginUserLanguageResource.contextMenu_removeColumn },
                        "merge_cell": { name: loginUserLanguageResource.contextMenu_mergeCell },
                        "copy": { name: loginUserLanguageResource.contextMenu_copy },
                        "cut": { name: loginUserLanguageResource.contextMenu_cut }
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
	        protocolExtendedFieldMeaningConfigHandsontableHelper.validresult=true;
	        protocolExtendedFieldMeaningConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.AllData=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.itemResolutionMode=2;
	        protocolExtendedFieldMeaningConfigHandsontableHelper.hiddenColumns=[];
	        protocolExtendedFieldMeaningConfigHandsontableHelper.contextMenu=null;
	        
	        protocolExtendedFieldMeaningConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap';
            	td.style.overflow='hidden';
            	td.style.textOverflow='ellipsis';
	        }
	        
	        protocolExtendedFieldMeaningConfigHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap';
            	td.style.overflow='hidden';
            	td.style.textOverflow='ellipsis';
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
	                stretchH: 'all',
	                autoWrapRow: true,
	                rowHeaders: false,
	                colHeaders:protocolExtendedFieldMeaningConfigHandsontableHelper.colHeaders,
	                columnSorting: true,
	                sortIndicator: true,
	                manualColumnResize:true,
	                manualRowResize:true,
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                contextMenu: protocolExtendedFieldMeaningConfigHandsontableHelper.contextMenu,
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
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
                					TD.tip = Ext.create('Ext.tip.ToolTip', {
		                			    target: event.target,
		                			    maxWidth:maxWidth,
		                			    html: showValue,
		                			    listeners: { hide: function (thisTip, eOpts) {}, close: function (thisTip, eOpts) {} }
		                			});
                				}else{
                					TD.tip.setHtml(showValue);
                				}
                			}
	                	}
	                }
	        	});
	        }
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
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.validresult=true;
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.colHeaders=[];
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.columns=[];
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.AllData=[];
	        
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.addCellStyle = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.whiteSpace='nowrap';
            	td.style.overflow='hidden';
            	td.style.textOverflow='ellipsis';
	        }
	        
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.addBoldBg = function (instance, td, row, col, prop, value, cellProperties) {
	            Handsontable.renderers.TextRenderer.apply(this, arguments);
	            td.style.backgroundColor = 'rgb(245, 245, 245)';
	            td.style.whiteSpace='nowrap';
            	td.style.overflow='hidden';
            	td.style.textOverflow='ellipsis';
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
	                stretchH: 'all',
	                autoWrapRow: true,
	                rowHeaders: false,
	                colHeaders:protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.colHeaders,
	                columnSorting: true,
	                sortIndicator: true,
	                manualColumnResize:true,
	                manualRowResize:true,
	                filters: true,
	                renderAllRows: true,
	                search: true,
	                cells: function (row, col, prop) {
	                	var cellProperties = {};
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
                					TD.tip = Ext.create('Ext.tip.ToolTip', {
		                			    target: event.target,
		                			    maxWidth:maxWidth,
		                			    html: showValue,
		                			    listeners: { hide: function (thisTip, eOpts) {}, close: function (thisTip, eOpts) {} }
		                			});
                				}else{
                					TD.tip.setHtml(showValue);
                				}
                			}
	                	}
	                }
	        	});
	        }
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.saveData = function () {}
	        protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.clearContainer = function () {
	        	protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper.AllData = [];
	        }
	        return protocolExtendedFieldSwitchingValueBitStatusConfigHandsontableHelper;
	    }
};