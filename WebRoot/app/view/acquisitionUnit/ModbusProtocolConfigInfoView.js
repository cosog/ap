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

//扩展字段界面
var protocolExtendedFieldConfigJspreadsheetHelper = null;
var protocolExtendedFieldHighLowByteConfigJspreadsheetHelper = null;
var protocolExtendedFieldMeaningConfigJspreadsheetHelper = null;
var protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper = null;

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
                        	autoScroll: true,
                            scrollable: true,
                            html:'<div class="ProtocolExtendedFieldTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldTableInfoDiv_id"></div></div>',
                            listeners: {
                                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                	if (protocolExtendedFieldConfigJspreadsheetHelper && protocolExtendedFieldConfigJspreadsheetHelper.sheet) {
                                        protocolExtendedFieldConfigJspreadsheetHelper.resizeColumnsToFit(protocolExtendedFieldConfigJspreadsheetHelper.sheet, width);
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
                            	autoScroll: true,
                                scrollable: true,
                            	id:'ProtocolExtendedFieldConfigHighLowByteItemsConfigPanel_Id',
                            	html:'<div class="ProtocolExtendedFieldHighLowByteTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldHighLowByteTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper && protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet) {
                                            protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.resizeColumnsToFit(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet, width);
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
                                	autoScroll: true,
                                    scrollable: true,
                                    html:'<div class="ProtocolExtendedFieldConfigHighLowByteItemsMeaningTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldConfigHighLowByteItemsMeaningTableInfoDiv_id"></div></div>',
                                    listeners: {
                                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                        	if (protocolExtendedFieldMeaningConfigJspreadsheetHelper && protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet) {
                                                protocolExtendedFieldMeaningConfigJspreadsheetHelper.resizeColumnsToFit(protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet, width);
                                            }
                                        }
                                    }
                                },{
                                	region: 'south',
                                	height:'50%',
                                	title:loginUserLanguageResource.switchingValueBitStatusConfig,
                                	id:'ProtocolExtendedFieldSwitchingValueBitStatusConfigPanel_Id',
                                	hidden: true,
                                	collapsed: false,
                                    split: true,
                                    layout: 'fit',
                                	autoScroll: true,
                                    scrollable: true,
                                    html:'<div class="ProtocolExtendedFieldSwitchingValueBitStatusConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolExtendedFieldSwitchingValueBitStatusConfigTableInfoDiv_id"></div></div>',
                                    listeners: {
                                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                        	if (protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper && protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet) {
                                                protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.resizeColumnsToFit(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet, width);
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
                                		if(protocolExtendedFieldConfigJspreadsheetHelper!=null){
                        					protocolExtendedFieldConfigJspreadsheetHelper.destroy();
                        					protocolExtendedFieldConfigJspreadsheetHelper=null;
                        				}
                                	}else if(record.data.classes==1){
                                		CreateProtocolExtendedFieldConfigInfoTable(record.data.text,record.data.classes,record.data.code);
                                	}
                            	}else if(newCard.id=="ProtocolExtendedFieldConfigHighLowBytePanel_Id"){
                            		if(record.data.classes==0){
                            			if(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper!=null){
                        					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.destroy();
                        					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper=null;
                        				}
                        				if(protocolExtendedFieldMeaningConfigJspreadsheetHelper!=null){
                        					protocolExtendedFieldMeaningConfigJspreadsheetHelper.destroy();
                        					protocolExtendedFieldMeaningConfigJspreadsheetHelper=null;
                        				}
                        				if(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper!=null){
                        					protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.destroy();
                        					protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper=null;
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
	                        // 起始地址/数量/精度/倍率：可为空，非空必须是数字，非法值标橙
	                        if (editFlag === 1 && (c === helper.COL.addr || c === helper.COL.quantity
	                                || c === helper.COL.prec || c === helper.COL.ratio)) {
	                            var checkValue = data[r][c];
	                            if (checkValue !== undefined && checkValue !== null && checkValue !== '') {
	                                var checkValid = true;
	                                jspreadsheetDataCheck_Num_Nullable(checkValue, function (result) { checkValid = result; }, r, c, helper);
	                                if (!checkValid) cell.style.backgroundColor = '#f09614';
	                            }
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
	        
	        // 复制/粘贴固定在当前 helper 的 sheet 上执行。
        // 该表点击单元格会联动创建右侧含义表，右侧表异步初始化会抢走 jspreadsheet.current，
        // 导致第一次复制/粘贴失效；这里不依赖全局 current，而是按右键坐标重新定位选中单元格。
        helper.ensureClipboardSelection = function (sheet, x, y) {
            if (!sheet) return false;
            var col = parseInt(x, 10);
            var row = parseInt(y, 10);
            if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return false;
            var sel = sheet.selectedCell;
            // 右键位置不在当前选区内才重设；已在选区内时保留原选区，避免多格复制被缩成单格
            if (!sel || col < parseInt(sel[0], 10) || col > parseInt(sel[2], 10)
                    || row < parseInt(sel[1], 10) || row > parseInt(sel[3], 10)) {
                sheet.updateSelectionFromCoords(col, row, col, row);
            }
            try { jspreadsheet.current = sheet; } catch (e) {}
            return true;
        };
        // 按选区直接从数据拼 TSV。
        // 库的 copy() 只收集带 highlight 样式的单元格，而点击单元格联动创建右侧表时
        // 本表会重刷样式，highlight 被清掉，第一次复制拿到的就是空文本。
        helper.getSelectionText = function (sheet) {
            var sel = sheet.selectedCell;
            if (!sel) return '';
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
        helper.execCopy = function (text) {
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
            } catch (e) {}
            document.body.removeChild(ta);
        };
        helper.writeClipboard = function (text) {
            helper._clipboardText = text;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                try {
                    navigator.clipboard.writeText(text).then(function () {}, function () { helper.execCopy(text); });
                    return;
                } catch (e) {}
            }
            helper.execCopy(text);
        };
        helper.copyFromCell = function (sheet, x, y) {
            if (!helper.ensureClipboardSelection(sheet, x, y)) return;
            try {
                helper.writeClipboard(helper.getSelectionText(sheet));
            } catch (e) {}
        };
        helper.pasteToCell = function (sheet, x, y) {
            if (!helper.ensureClipboardSelection(sheet, x, y)) return;
            var col = parseInt(x, 10);
            var row = parseInt(y, 10);
            var apply = function (text) {
                if (!text) text = helper._clipboardText;   // 浏览器剪贴板读不到时用本页复制的内容
                if (text) sheet.paste(col, row, text);
            };
            if (navigator.clipboard && navigator.clipboard.readText) {
                navigator.clipboard.readText().then(apply, function () { apply(helper._clipboardText); });
            } else if (window.clipboardData && window.clipboardData.getData) {
                apply(window.clipboardData.getData('text') || helper._clipboardText);
            } else {
                apply(helper._clipboardText);
            }
        };

        // Ctrl+C / Ctrl+V 也固定到最后交互的本表上。
        // 库的快捷键是 document keydown + 全局 jspreadsheet.current，粘贴还要求 paste 事件
        // 落在本表容器内；点单元格联动创建右侧表时 current 被抢、焦点也可能丢失，
        // 所以第一次按快捷键无效。这里在 document 捕获阶段兜底：
        //   1. 焦点仍在本表 → 只把 current 抢回本表，其余交回库处理；
        //   2. 焦点已被右侧表抢走 → 直接调用与右键菜单相同的 copyFromCell / pasteToCell。
        helper.bindClipboardKeys = function (element, sheet) {
            if (!element || !sheet) return;
            var owner = window.__jspClipboardOwner;
            if (!owner) owner = window.__jspClipboardOwner = { element: null, sheet: null, helper: null };
            var markActive = function () {
                owner.element = element;
                owner.sheet = sheet;
                owner.helper = helper;
            };
            if (!element.__jspClipboardKeys) {
                element.__jspClipboardKeys = true;
                element.addEventListener('mousedown', function () {
                    helper._mouseDown = true;   // 拖选期间不创建右侧表
                    markActive();
                }, true);
                element.addEventListener('focusin', markActive, true);
            }
            markActive();

            if (document.__jspClipboardKeys) return;
            document.__jspClipboardKeys = true;
            // 用户点到别的 jspreadsheet 容器时，本表不再接管快捷键
            document.addEventListener('mousedown', function (ev) {
                var o = window.__jspClipboardOwner;
                if (!o || !o.element || o.element.contains(ev.target)) return;
                var $t = $(ev.target);
                // 点到别的表格或输入控件，本表不再接管快捷键
                if ($t.closest('.jss_spreadsheet').length > 0
                        || $t.closest('input,textarea,select,[contenteditable]').length > 0) {
                    o.element = null;
                }
            }, true);
            document.addEventListener('keydown', function (ev) {
                // 只认“最后点在本表内”的那张表。不看 document.activeElement：
                // 右侧联动表初始化会把焦点和全局 current 一起抢走，那不代表用户换了表。
                var o = window.__jspClipboardOwner;
                if (!o || !o.sheet || !o.helper || !o.element) return;
                if (!document.body.contains(o.element)) return;

                // 方向键、Tab、Delete 等都由库按全局 current 处理，
                // 右侧表创建后 current 会指向它，所以每次按键都先拉回本表。
                try { jspreadsheet.current = o.sheet; } catch (e) {}
                if (o.sheet.edition && o.sheet.edition[0]) return;   // 编辑态交给浏览器

                if (!ev || (!ev.ctrlKey && !ev.metaKey) || ev.altKey || ev.shiftKey) return;
                var key = String(ev.key || '').toLowerCase();
                if (key !== 'c' && key !== 'v' && key !== 'x') return;

                var target = o.sheet;
                if (window.getSelection && String(window.getSelection())) return;  // 用户选中了页面文字

                var sel = target.selectedCell;
                if (!sel) return;
                var col = parseInt(sel[0], 10), row = parseInt(sel[1], 10);
                if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return;

                try { jspreadsheet.current = target; } catch (e) {}
                if (key === 'x') return;                           // 剪切沿用库实现，只恢复 current

                // 复制/粘贴不再交回库：库的 copy 依赖 highlight、paste 依赖 paste 事件落点，
                // 第一次点击后这两项都不成立，表现就是“要再点一次才生效”。
                ev.preventDefault();
                ev.stopPropagation();
                if (key === 'c') o.helper.copyFromCell(target, col, row);
                else o.helper.pasteToCell(target, col, row);
            }, true);
        };

        helper.contextMenuHandler = function (worksheet, x, y, e, items, section) {
	            // 1. 仅对单元格区域进行定制，其他区域（行头、列头）保持原生默认
	            if (section !== 'cell') {
	                return items;
	            }

            var customItems = [];
            var normalizeText = function (v) {
                return String(v == null ? '' : v).replace(/\s+/g, '').toLowerCase();
            };

            // 2. 遍历系统生成的默认菜单项
            for (var i = 0; i < items.length; i++) {
                var item = items[i];
                var titleText = normalizeText(item.title);
                var shortcutText = normalizeText(item.shortcut);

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
                else if (shortcutText.indexOf('ctrl+c') > -1 || shortcutText.indexOf('cmd+c') > -1 || titleText.indexOf('copy') > -1) {
                    item.title = loginUserLanguageResource.contextMenu_copy || item.title;
                    // 绑定到本表，避免右侧联动表抢走全局 current 后第一次复制失效
                    item.onclick = function () { helper.copyFromCell(helper.sheet, x, y); };
                    customItems.push(item);
                } 
                else if (shortcutText.indexOf('ctrl+x') > -1 || shortcutText.indexOf('cmd+x') > -1 || titleText.indexOf('cut') > -1) {
                    item.title = loginUserLanguageResource.contextMenu_cut || item.title;
                    customItems.push(item);
                } 
                else if (shortcutText.indexOf('ctrl+v') > -1 || shortcutText.indexOf('cmd+v') > -1 || titleText.indexOf('paste') > -1) {
                    item.title = loginUserLanguageResource.contextMenu_paste || item.title;
                    // 绑定到本表，避免右侧联动表抢走全局 current 后第一次粘贴失效
                    item.onclick = function () { helper.pasteToCell(helper.sheet, x, y); };
                    customItems.push(item);
                }
                else if (item.type === 'line') {
                    // 分隔线
//	                    customItems.push(item);
                }
            }

	            // 4. 返回重新组装后的菜单数组
	            return customItems;
	        };
	        
	        // 点击行会联动创建右侧含义表，ExtJS 激活 tab / jspreadsheet 初始化会把焦点
        // 和全局 current 一起带走，用户得再点一次才能继续键盘操作。
        // 这里把焦点留在本表，并在 800ms 窗口内把右侧表抢走的焦点退回。
        helper.getSheetRoot = function () {
            var el = document.getElementById(helper.divid);
            var root = el ? el.querySelector('.jss_spreadsheet') : null;
            if (root) return root;
            var parent = helper.sheet && helper.sheet.parent;
            return (parent && parent.nodeType === 1) ? parent : null;
        };
        helper.focusSheet = function () {
            var root = helper.getSheetRoot();
            if (!root) return;
            try { jspreadsheet.current = helper.sheet; } catch (e) {}
            try { root.focus({ preventScroll: true }); } catch (e) {
                try { root.focus(); } catch (e2) {}
            }
        };
        helper.onselectionHandler = function (instance, x1, y1, x2, y2, origin) {
	            if (y1 < 0 && y2 < 0) {
	                helper._pendingRow = null;
	                helper._loadedRow = null;
	                Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue('');
	                CreateModbusProtocolAddrMappingItemsMeaningConfigInfoTable('', '', '', '', '', '', true);
	                return;
	            }
	            var startRow = Math.min(y1, y2);
	            var selectedRow = Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").getValue();
	            if (String(selectedRow) === String(startRow)) return; 
            Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(startRow);
            // 含义表创建要渲染表格 + 读数据，放在 onselection 里会阻塞拖选和按键；
            // 推迟到 mouseup 执行（键盘导航时 _mouseDown 为 false，仍立即执行）
            helper.scheduleRightPane(startRow);
        };

        helper._pendingRow = null;
        helper._loadedRow = null;
        helper._mouseDown = false;

        helper.scheduleRightPane = function (row) {
            helper._pendingRow = row;
            if (helper._mouseDown) return;   // 鼠标还按着（拖选），等 mouseup 再建
            helper.flushRightPane();
        };

        helper.flushRightPane = function () {
            var row = helper._pendingRow;
            if (row === null || row === undefined) return;
            helper._pendingRow = null;
            if (String(helper._loadedRow) === String(row)) return;
            helper._loadedRow = row;
            helper.loadRightPane(row);
        };

        helper.loadRightPane = function (startRow) {
            if (startRow < 0) return;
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

        // 全局唯一的 mouseup 收口：补齐待创建的右侧表，并把焦点还给最后操作的表
        helper.bindRightPaneFlush = function (element) {
            var registry = window.__jspPaneHelpers;
            if (!registry) registry = window.__jspPaneHelpers = [];
            for (var i = 0; i < registry.length; i++) {
                if (registry[i] === helper) return;
            }
            registry.push(helper);
            if (document.__jspPaneFlush) return;
            document.__jspPaneFlush = true;
            document.addEventListener('mouseup', function () {
                var list = window.__jspPaneHelpers || [];
                for (var i = 0; i < list.length; i++) {
                    list[i]._mouseDown = false;
                    list[i].flushRightPane();
                }
                var o = window.__jspClipboardOwner;
                if (o && o.helper && o.helper.focusSheet) o.helper.focusSheet();
            }, true);
        };

	        helper.onchangeHandler = function (instance, cell, col, row, newValue, oldValue) {
	            var prop = helper.getPropByColumnIndex(col);
	            if (!prop) return;
	            if (prop === 'title' || prop === 'addr' || prop === 'quantity' || prop === 'prec' || prop === 'ratio') {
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
	                contextMenu: helper.contextMenuHandler, 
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
	                    columnSorting: true,
	                    columnResize: true,
	                    rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (editFlag !== 1) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            helper.bindRightPaneFlush(element);
	            helper.bindClipboardKeys(element, helper.sheet);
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

	        // 只拉伸最后一列铺满
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                // 容器宽 - 变量列固定宽(200) - 序号列固定宽(50) - 滚动条/边框余量(5)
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
	                    columnSorting: false,
	                    columnResize: true,
	                    rowResize: true,
	                    contextMenu: false,
	                    // 1. 第一层防御：cells 拦截
	                    cells: function (cell, col, row, prop) {
	                        if (editFlag !== 1 || helper.classes === 0) return { readOnly: true };
	                        if (col === 2 && (row === 0 || row === 1)) return { readOnly: false };
	                        return { readOnly: true };
	                    },
	                    // 2. 第二层防御：拦截数据变化（防止粘贴修改）
	                    onbeforechange: function(instance, cell, x, y, value) {
	                        if (x === 0 || x === 1) return false;
	                        if (x === 2 && (y === 2 || y === 3)) return false;
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            
	            // 3. 第三层防御：阻断双击弹窗 + 上色
	            setTimeout(function() {
	                var d = helper.sheet.getData();
	                for(var r=0; r<d.length; r++) {
	                    for(var c=0; c<3; c++) {
	                        var cell = helper.sheet.getCell(c, r);
	                        if(!cell) continue;
	                        
	                        // 强制黑字
	                        cell.style.setProperty('color', '#000000', 'important');

	                        // 判断该单元格是否允许编辑
	                        var isEditable = (editFlag === 1 && helper.classes !== 0 && c === 2 && (r === 0 || r === 1));
	                        
	                        if (!isEditable) {
	                            // 变灰
	                            cell.style.backgroundColor = 'rgb(245, 245, 245)';
	                            
	                            //直接阻断原生的双击事件
	                            cell.ondblclick = function(e) {
	                                e.stopPropagation(); // 阻止事件冒泡到 Jspreadsheet
	                                e.preventDefault();  // 阻止默认行为
	                                return false;
	                            };
	                        } else {
	                            // 可编辑行恢复白底
	                            cell.style.backgroundColor = ''; 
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
	                var fixedColWidth = (helper.itemResolutionMode === 0) ? 70 : 80;
	                var meaningWidth = containerWidth - fixedColWidth - 5; // 减去固定列和余量
	                
	                instance.setWidth(1, meaningWidth);
	                
//	                if (meaningWidth > 100) {
//	                    instance.setWidth(1, meaningWidth); // 索引1是“含义”列
//	                } else {
//	                    instance.setWidth(1, 100);
//	                }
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
	                    columnSorting: false,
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
	                    columnSorting: false,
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
				// ============ 组装 拓展字段 ============
				else if (saveType == 2) {
					if (protocolExtendedFieldConfigJspreadsheetHelper != null && protocolExtendedFieldConfigJspreadsheetHelper.sheet != null) {
                        var extendedFieldData = protocolExtendedFieldConfigJspreadsheetHelper.getData();
                        for (var i = 0; i < extendedFieldData.length; i++) {
                            var rowData = extendedFieldData[i];
                            if (isNotVal(rowData.title)) {
                                var extendedField = {};
                                extendedField.Title = rowData.title;
                                extendedField.Title1 = rowData.title1;
                                if (extendedField.Title1 == (loginUserLanguageResource.doubleClickCellTip + '...')) extendedField.Title1 = '';
                                extendedField.Operation = rowData.operation;
                                extendedField.Title2 = rowData.title2;
                                if (extendedField.Title2 == (loginUserLanguageResource.doubleClickCellTip + '...')) extendedField.Title2 = '';
                                
                                var Prec = rowData.prec + "";
                                Prec = Prec != '' ? Prec.replace(/\s/g, "") : Prec;
                                extendedField.Prec = isNumber(Prec) ? parseFloat(Prec) : 0;
                                extendedField.Ratio = rowData.ratio;
                                var Unit = rowData.unit + "";
                                Unit = Unit != '' ? Unit.replace(/\s/g, "") : Unit;
                                extendedField.Unit = Unit;
                                extendedField.AdditionalConditions = rowData.additionalConditions;
                                
                                configInfo.ExtendedFieldConfig.push(extendedField);
                            }
                        }
                    }
				} else if (saveType == 3) {
					if (protocolExtendedFieldHighLowByteConfigJspreadsheetHelper != null && protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet != null) {
                        var extendedFieldHighLowByteSelectRow = Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
                        var extendedFieldData = protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.getData();
                        for (var i = 0; i < extendedFieldData.length; i++) {
                            var rowData = extendedFieldData[i];
                            if (isNotVal(rowData.title)) {
                                var extendedField = {};
                                extendedField.Title = rowData.title;
                                extendedField.Title1 = rowData.title1;
                                if (extendedField.Title1 == (loginUserLanguageResource.doubleClickCellTip + '...')) extendedField.Title1 = '';
                                
                                extendedField.HighLowByte = '';
                                if (rowData.highLowByte == loginUserLanguageResource.highByte) extendedField.HighLowByte = 'high';
                                else if (rowData.highLowByte == loginUserLanguageResource.lowByte) extendedField.HighLowByte = 'low';
                                
                                extendedField.ResolutionMode = rowData.resolutionMode;
                                var Prec = rowData.prec + "";
                                Prec = Prec != '' ? Prec.replace(/\s/g, "") : Prec;
                                extendedField.Prec = isNumber(parseFloat(Prec)) ? parseFloat(Prec) : 0;
                                extendedField.Ratio = (isNumber(parseFloat(rowData.ratio)) ? parseFloat(rowData.ratio) : 1);
                                var Unit = rowData.unit + "";
                                Unit = Unit != '' ? Unit.replace(/\s/g, "") : Unit;
                                if (!isNotVal(Unit)) Unit = '';
                                extendedField.Unit = Unit;

                                if (i == extendedFieldHighLowByteSelectRow) {
                                    extendedField.Meaning = [];
                                    if (extendedField.ResolutionMode == loginUserLanguageResource.enumValue) {
                                        if (protocolExtendedFieldMeaningConfigJspreadsheetHelper != null && protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet != null) {
                                            var itemsMeaningData = protocolExtendedFieldMeaningConfigJspreadsheetHelper.getData();
                                            for (var j = 0; j < itemsMeaningData.length; j++) {
                                                if (isNotVal(itemsMeaningData[j].value) && isNotVal(itemsMeaningData[j].meaning)) {
                                                    extendedField.Meaning.push({ Value: itemsMeaningData[j].value, Meaning: itemsMeaningData[j].meaning });
                                                }
                                            }
                                        }
                                    } else if (extendedField.ResolutionMode == loginUserLanguageResource.switchingValue) {
                                        if (protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper != null && protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.sheet != null) {
                                            var switchingValueBitData = protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.getData();
                                            for (var k = 0; k < switchingValueBitData.length; k++) {
                                                var bitStatus = switchingValueBitData[k].status;
                                                var bitIndex = switchingValueBitData[k].bitIndex;
                                                var bitValue = switchingValueBitData[k].value;
                                                if (isNotVal(bitStatus)) {
                                                    var exist = false;
                                                    for (var j = 0; j < extendedField.Meaning.length; j++) {
                                                        if (bitIndex == extendedField.Meaning[j].Value) {
                                                            if (bitValue == 0) extendedField.Meaning[j].Status0 = bitStatus;
                                                            else if (bitValue == 1) extendedField.Meaning[j].Status1 = bitStatus;
                                                            exist = true; break;
                                                        }
                                                    }
                                                    if (!exist) {
                                                        var meaning = { Value: bitIndex };
                                                        if (bitValue == 0) meaning.Status0 = bitStatus;
                                                        else if (bitValue == 1) meaning.Status1 = bitStatus;
                                                        extendedField.Meaning.push(meaning);
                                                    }
                                                }
                                            }
                                        }
                                        if (protocolExtendedFieldMeaningConfigJspreadsheetHelper != null && protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet != null) {
                                            var itemsMeaningData = protocolExtendedFieldMeaningConfigJspreadsheetHelper.getData();
                                            for (var j = 0; j < itemsMeaningData.length; j++) {
                                                var bitIndex = itemsMeaningData[j].value;
                                                var meaningStr = itemsMeaningData[j].meaning;
                                                for (var k = 0; k < extendedField.Meaning.length; k++) {
                                                    if (bitIndex == extendedField.Meaning[k].Value) {
                                                        extendedField.Meaning[k].Meaning = meaningStr;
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
// 扩展字段
// ======================================================================
function CreateProtocolExtendedFieldConfigInfoTable(protocolName,classes,code){
	if (protocolExtendedFieldConfigJspreadsheetHelper != null) {
        protocolExtendedFieldConfigJspreadsheetHelper.destroy();
        protocolExtendedFieldConfigJspreadsheetHelper = null;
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
			var result = Ext.JSON.decode(response.responseText);
            var dataLength = result.totalRoot.length;
            var defultNullData = [];
            for (var i = 0; i < 100; i++) defultNullData.push({});
            if (dataLength < 100) {
                for (var i = dataLength; i < 100; i++) result.totalRoot.push({});
            }

            if (protocolExtendedFieldConfigJspreadsheetHelper == null || protocolExtendedFieldConfigJspreadsheetHelper.sheet == null) {
                protocolExtendedFieldConfigJspreadsheetHelper = ProtocolExtendedFieldConfigJspreadsheetHelper.createNew("ProtocolExtendedFieldTableInfoDiv_id");
                protocolExtendedFieldConfigJspreadsheetHelper.operationList = result.operationList;
                protocolExtendedFieldConfigJspreadsheetHelper.additionalConditionsList = result.additionalConditionsList;
            }
            if (dataLength == 0) {
                protocolExtendedFieldConfigJspreadsheetHelper.createTable(defultNullData);
            } else {
                protocolExtendedFieldConfigJspreadsheetHelper.setData(result.totalRoot);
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

function CreateProtocolExtendedFieldHighLowByteConfigInfoTable(protocolName,classes,code){
	if(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper!=null){
		protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.destroy();
		protocolExtendedFieldHighLowByteConfigJspreadsheetHelper=null;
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
			
			if(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper==null || protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet==null){
				protocolExtendedFieldHighLowByteConfigJspreadsheetHelper = ProtocolExtendedFieldHighLowByteConfigJspreadsheetHelper.createNew("ProtocolExtendedFieldHighLowByteTableInfoDiv_id");
				
				if(dataLength==0){
					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.createTable(defultNullData);
				}else{
					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.createTable(result.totalRoot);
				}
			}else{
				if(dataLength==0){
					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.setData(defultNullData);
				}else{
					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.setData(result.totalRoot);
				}
			}
			
			// =============== 先清空值，再触发选中 ===============
			if(dataLength==0){
				Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue('');
				if(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet){
					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.updateSelectionFromCoords(1, 0, 1, 0); // 选中第一行的名称列
				}
			}else{
				var selectedRow = Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
				var targetRow = dataLength > parseInt(selectedRow) ? parseInt(selectedRow) : 0;
				
				Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue(''); // 关键：先清空，保证必定触发 onselection
				if(protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet){
					protocolExtendedFieldHighLowByteConfigJspreadsheetHelper.sheet.updateSelectionFromCoords(1, targetRow, 1, targetRow); // 触发选中联动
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


function CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode,itemTitle,resolutionMode,isNew){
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
			
			var dataLength=result.totalRoot.length;
			var defultNullData=[];
			var defultDataLength=50;
			for(var i=0;i<defultDataLength;i++){
				var nullData={};
				defultNullData.push(nullData);
			}
			
			if(resolutionModeValue!=0){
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
			
			// 如果实例不存在，或者模式改变了，必须销毁重建（因为列结构会变）
			if(protocolExtendedFieldMeaningConfigJspreadsheetHelper==null || 
			   protocolExtendedFieldMeaningConfigJspreadsheetHelper.sheet==null || 
			   protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode !== resolutionModeValue){
				
				if(protocolExtendedFieldMeaningConfigJspreadsheetHelper != null){
					protocolExtendedFieldMeaningConfigJspreadsheetHelper.destroy();
					protocolExtendedFieldMeaningConfigJspreadsheetHelper = null;
				}
				
				protocolExtendedFieldMeaningConfigJspreadsheetHelper = ProtocolExtendedFieldMeaningConfigJspreadsheetHelper.createNew("ProtocolExtendedFieldConfigHighLowByteItemsMeaningTableInfoDiv_id");
				protocolExtendedFieldMeaningConfigJspreadsheetHelper.itemResolutionMode = resolutionModeValue;
				
				if(dataLength==0){
					protocolExtendedFieldMeaningConfigJspreadsheetHelper.createTable(defultNullData);
				}else{
					protocolExtendedFieldMeaningConfigJspreadsheetHelper.createTable(result.totalRoot);
				}
			}else{
				// 模式没变，直接更新数据
				if(dataLength==0){
					protocolExtendedFieldMeaningConfigJspreadsheetHelper.setData(defultNullData);
				}else{
					protocolExtendedFieldMeaningConfigJspreadsheetHelper.setData(result.totalRoot);
				}
			}
			
			if(resolutionModeValue==0){
				Ext.getCmp('ProtocolExtendedFieldSwitchingValueBitStatusConfigPanel_Id').show();
				CreateProtocolExtendedFieldSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,resolutionMode,isNew);
			}else{
				if(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper!=null){
					protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.destroy();
					protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper=null;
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

function CreateProtocolExtendedFieldSwitchingValueBitStatusConfigInfoTable(protocolCode,itemTitle,resolutionMode,isNew){
	if(protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper!=null){
		protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.destroy();
		protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper=null;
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
			
			protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper = ProtocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.createNew("ProtocolExtendedFieldSwitchingValueBitStatusConfigTableInfoDiv_id");
			protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper.createTable(result.totalRoot);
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

var ProtocolExtendedFieldConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.Data = [];
	        helper.extraData = [];
	        helper._resizeTimer = null;
	        helper.operationList = [];
	        helper.additionalConditionsList = [];

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) { return { id: row.id }; });
	            return data.map(function (row) {
	                return [
	                    row.id != null ? row.id : '', row.title != null ? row.title : '',
	                    row.title1 != null ? row.title1 : '', row.operation != null ? row.operation : '',
	                    row.title2 != null ? row.title2 : '', row.prec != null ? row.prec : '',
	                    row.ratio != null ? row.ratio : '', row.unit != null ? row.unit : '',
	                    row.additionalConditions != null ? row.additionalConditions : ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                return {
	                    id: helper.extraData[i] ? helper.extraData[i].id : '',
	                    title: row[1], title1: row[2], operation: row[3],
	                    title2: row[4], prec: row[5], ratio: row[6],
	                    unit: row[7], additionalConditions: row[8]
	                };
	            });
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var fixedWidths = 200 + 200 + 80 + 200 + 80 + 80 + 80;
	                var lastColWidth = containerWidth - fixedWidths - 5;
	                if (lastColWidth > 150) instance.setWidth(8, lastColWidth);
	                else instance.setWidth(8, 150);
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                
	                // 原生编辑开始事件，替代 ondblclick
	                oneditionstart: function(worksheet, cell, x, y) { // 参数顺序：worksheet, cell, x, y
	                    if (x === 2 || x === 4) { // x 对应你的列索引
	                        // 弹窗逻辑
	                        var record = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id")
	                                        .getSelectionModel().getSelection()[0];
	                        if (record && record.data.classes == 1) {
	                            var win = Ext.create("AP.view.acquisitionUnit.ProtocolExtendedFieldSelectWindow");
	                            win.show();
	                            Ext.getCmp("protocolExtendedFieldSelectedRow_Id").setValue(y); // y 是行号
	                            Ext.getCmp("protocolExtendedFieldSelectedCol_Id").setValue(x); // x 是列号
	                            Ext.getCmp("protocolExtendedFieldSelectedItemName_Id").setValue(worksheet.getData()[y][x]);
	                            Ext.getCmp("protocolExtendedFieldType_Id").setValue(0);
	                        }
	                        return false; // 关键：阻止编辑器打开，无需 closeEditor
	                    }
	                },

	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50 },
	                        { type: 'text', title: loginUserLanguageResource.name, width: 200 },
	                        { 
	                        	type: 'text', 
	                        	title: loginUserLanguageResource.dataColumn + '1', 
	                        	width: 200, 
	                        	render: function(td, value, x, y, worksheet) {
	                        	    if (value === '' || value === null || value === undefined) {
	                        	        td.style.color = 'gray';
	                        	        td.style.fontStyle = 'italic';
	                        	        td.innerHTML = loginUserLanguageResource.doubleClickCellTip + '...';
	                        	    } else {
	                        	        //当有值时，恢复样式并把真实值渲染出来
	                        	        td.style.color = '';
	                        	        td.style.fontStyle = '';
	                        	        td.innerHTML = value; 
	                        	    }
	                        	}
	                        },
	                        { type: 'dropdown', title: loginUserLanguageResource.fourOperation, width: 80, source: helper.operationList },
	                        { 
	                        	type: 'text', 
	                        	title: loginUserLanguageResource.dataColumn + '2', 
	                        	width: 200, 
	                        	render: function(td, value, x, y, worksheet) {
	                        	    if (value === '' || value === null || value === undefined) {
	                        	        td.style.color = 'gray';
	                        	        td.style.fontStyle = 'italic';
	                        	        td.innerHTML = loginUserLanguageResource.doubleClickCellTip + '...';
	                        	    } else {
	                        	        //当有值时，恢复样式并把真实值渲染出来
	                        	        td.style.color = '';
	                        	        td.style.fontStyle = '';
	                        	        td.innerHTML = value; 
	                        	    }
	                        	}
	                        },
	                        { type: 'text', title: loginUserLanguageResource.prec, width: 80 },
	                        { type: 'text', title: loginUserLanguageResource.ratio, width: 80 },
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80 },
	                        { type: 'dropdown', title: loginUserLanguageResource.additionalConditions, width: 150, source: helper.additionalConditionsList }
	                    ],
	                    minDimensions: [9, Math.max(sheetData.length, 50)],
	                    defaultRowHeight: 23,
	                    allowInsertRow: isEdit, allowInsertColumn: false,
	                    allowDeleteRow: isEdit, allowDeleteColumn: false,
	                    columnSorting: false, columnResize: true, rowResize: true, contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];

	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 1; c < 9; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (el && !isEdit) el.style.backgroundColor = 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);

	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            helper.Data = data;
	            if (helper.sheet) helper.sheet.setData(helper.to2DArray(data));
	            else helper.createTable(data);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

var ProtocolExtendedFieldHighLowByteConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.Data = [];
	        helper.extraData = [];
	        helper._resizeTimer = null;

	        helper.COL = {
	            id: 0, title: 1, dataColumn: 2, highLowByte: 3,
	            resolutionMode: 4, prec: 5, ratio: 6, unit: 7
	        };

	        helper.getPropByColumnIndex = function (col) {
	            for (var k in helper.COL) if (helper.COL[k] == col) return k; // 使用 == 宽松比较，避免 '4' 和 4 匹配失败
	            return null;
	        };

	        helper.getRowData = function (rowIndex) {
	            if (!helper.sheet) return {};
	            var d = helper.sheet.getData();
	            var row = d[rowIndex];
	            if (!row) return {};
	            return {
	                id: row[helper.COL.id],
	                title: row[helper.COL.title],
	                dataColumn: row[helper.COL.dataColumn],
	                highLowByte: row[helper.COL.highLowByte],
	                resolutionMode: row[helper.COL.resolutionMode],
	                prec: row[helper.COL.prec],
	                ratio: row[helper.COL.ratio],
	                unit: row[helper.COL.unit]
	            };
	        };

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) { return { id: row.id }; });
	            return data.map(function (row) {
	                return [
	                    row.id != null ? row.id : '', row.title != null ? row.title : '',
	                    row.title1 != null ? row.title1 : '', row.highLowByte != null ? row.highLowByte : '',
	                    row.resolutionMode != null ? row.resolutionMode : '', row.prec != null ? row.prec : '',
	                    row.ratio != null ? row.ratio : '', row.unit != null ? row.unit : ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row, i) {
	                return {
	                    id: helper.extraData[i] ? helper.extraData[i].id : '',
	                    title: row[1], title1: row[2], highLowByte: row[3],
	                    resolutionMode: row[4], prec: row[5], ratio: row[6], unit: row[7]
	                };
	            });
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var fixedWidths = 200 + 200 + 80 + 80 + 80 + 80;
	                var lastColWidth = containerWidth - fixedWidths - 5;
	                if (lastColWidth > 80) instance.setWidth(7, lastColWidth);
	                else instance.setWidth(7, 80);
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                
	                // 原生编辑开始事件，替代 ondblclick
	                oneditionstart: function(worksheet, cell, x, y) { 
	                    if (x == 2) { 
	                        var record = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id")
	                                        .getSelectionModel().getSelection()[0];
	                        if (record && record.data.classes == 1) {
	                            var win = Ext.create("AP.view.acquisitionUnit.ProtocolExtendedFieldSelectWindow");
	                            win.show();
	                            Ext.getCmp("protocolExtendedFieldSelectedRow_Id").setValue(y);
	                            Ext.getCmp("protocolExtendedFieldSelectedCol_Id").setValue(x);
	                            Ext.getCmp("protocolExtendedFieldSelectedItemName_Id").setValue(worksheet.getData()[y][x]);
	                            Ext.getCmp("protocolExtendedFieldType_Id").setValue(1);
	                        }
	                        return false; // 阻止编辑器打开
	                    }
	                },
	                
	                onchange: function (instance, cell, col, row, val, oldVal) {
	                    var prop = helper.getPropByColumnIndex(col);
	                    
	                    if (prop === 'resolutionMode') {
	                        var selectedRow = Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
	                        
	                        if (String(selectedRow) === String(row)) {
	                            var rowData = helper.getRowData(row);
	                            var protocolCode = "";
	                            var pRow = Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
	                            if (pRow != '') {
	                                var sp = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(pRow);
	                                if (sp.data.classes == 1) protocolCode = sp.data.code;
	                            }
	                            CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode, rowData.title, rowData.resolutionMode, true);
	                        }
	                    }
	                },
	                
	                //选中逻辑对齐
	                onselection: function (instance, x1, y1, x2, y2, origin) {
	                    if (y1 < 0 && y2 < 0) {
	                        Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue('');
	                        CreateProtocolExtendedFieldMeaningConfigInfoTable('', '', '', true);
	                        return;
	                    }
	                    var startRow = Math.min(y1, y2);
	                    var selectedRow = Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").getValue();
	                    if (String(selectedRow) === String(startRow)) return; 

	                    Ext.getCmp("ProtocolExtendedFieldHighLowByteSelectRow_Id").setValue(startRow);
	                    
	                    // 使用 getRowData 统一获取
	                    var rowData = helper.getRowData(startRow);
	                    var protocolCode = "";
	                    var pRow = Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue();
	                    if (pRow != '') {
	                        var sp = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().getAt(pRow);
	                        if (sp.data.classes == 1) protocolCode = sp.data.code;
	                    }
	                    CreateProtocolExtendedFieldMeaningConfigInfoTable(protocolCode, rowData.title, rowData.resolutionMode, true);
	                },

	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50 },
	                        { type: 'text', title: loginUserLanguageResource.name, width: 200 },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.dataColumn, 
	                            width: 200,
	                            render: function(td, value, x, y, worksheet) {
	                                if (value === '' || value === null || value === undefined) {
	                                    td.style.color = 'gray';
	                                    td.style.fontStyle = 'italic';
	                                    td.innerHTML = loginUserLanguageResource.doubleClickCellTip + '...';
	                                } else {
	                                    td.style.color = '';
	                                    td.style.fontStyle = '';
	                                    td.innerHTML = value; 
	                                }
	                            }
	                        },
	                        { type: 'dropdown', title: loginUserLanguageResource.highLowByte, width: 80, source: [loginUserLanguageResource.highByte, loginUserLanguageResource.lowByte] },
	                        { type: 'dropdown', title: loginUserLanguageResource.resolutionMode, width: 80, source: [loginUserLanguageResource.switchingValue, loginUserLanguageResource.enumValue, loginUserLanguageResource.numericValue] },
	                        { type: 'text', title: loginUserLanguageResource.prec, width: 80 },
	                        { type: 'text', title: loginUserLanguageResource.ratio, width: 80 },
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80 }
	                    ],
	                    minDimensions: [8, Math.max(sheetData.length, 50)],
	                    defaultRowHeight: 23,
	                    allowInsertRow: isEdit, allowInsertColumn: false,
	                    allowDeleteRow: isEdit, allowDeleteColumn: false,
	                    columnSorting: false, columnResize: true, rowResize: true, contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        return {};
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];

	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 1; c < 8; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (el && !isEdit) el.style.backgroundColor = 'rgb(245, 245, 245)';
	                    }
	                }
	            }, 50);

	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            helper.Data = data;
	            if (helper.sheet) helper.sheet.setData(helper.to2DArray(data));
	            else helper.createTable(data);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

var ProtocolExtendedFieldMeaningConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.Data = [];
	        helper.itemResolutionMode = 2;
	        helper._resizeTimer = null;

	        helper.initColumns = function () {
	            if (helper.itemResolutionMode === 0) {
	                return [
	                    { type: 'text', title: loginUserLanguageResource.bit, width: 50, readOnly: true },
	                    { type: 'text', title: loginUserLanguageResource.meaning, width: 100 },
	                    { type: 'hidden', title: '', width: 1, readOnly: true }
	                ];
	            }
	            return [
	                { type: 'text', title: loginUserLanguageResource.value, width: 80 },
	                { type: 'text', title: loginUserLanguageResource.meaning, width: 100 }
	            ];
	        };

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                if (helper.itemResolutionMode === 0) return [row.title || '', row.meaning || '', row.value || ''];
	                return [row.value || '', row.meaning || ''];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row) {
	                if (helper.itemResolutionMode === 0) return { title: row[0], meaning: row[1], value: row[2] };
	                return { value: row[0], meaning: row[1] };
	            });
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var fixedColWidth = (helper.itemResolutionMode === 0) ? 70 : 80;
	                var meaningWidth = containerWidth - fixedColWidth - 5;
	                if (meaningWidth > 100) instance.setWidth(1, meaningWidth);
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);
	            var cols = helper.initColumns();

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                worksheets: [{
	                    data: helper.to2DArray(data),
	                    columns: cols,
	                    minDimensions: [cols.length, Math.max(data.length, 50)],
	                    defaultRowHeight: 23,
	                    allowInsertRow: isEdit,
	                    allowInsertColumn: false,
	                    allowDeleteRow: isEdit,
	                    allowDeleteColumn: false,
	                    columnSorting: false,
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
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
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

	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) { helper.createTable(data); };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

var ProtocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [row.title || '', row.status || '', row.bitIndex || '', row.value || ''];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            return helper.sheet.getData().map(function (row) {
	                return { title: row[0], status: row[1], bitIndex: row[2], value: row[3] };
	            });
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var statusWidth = containerWidth - 80 - 5;
	                if (statusWidth > 100) instance.setWidth(1, statusWidth);
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
	                worksheets: [{
	                    data: helper.to2DArray(data),
	                    columns: [
	                        { type: 'text', title: loginUserLanguageResource.bit + "/" + loginUserLanguageResource.value, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.switchingValuStatus, width: 100 },
	                        { type: 'hidden', title: '', width: 1 },
	                        { type: 'hidden', title: '', width: 1 }
	                    ],
	                    minDimensions: [4, Math.max(data.length, 20)],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false,
	                    allowInsertColumn: false,
	                    allowDeleteRow: false,
	                    allowDeleteColumn: false,
	                    columnSorting: false,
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
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    var el = helper.sheet.getCell(0, r);
	                    if (el) el.style.backgroundColor = 'rgb(245, 245, 245)';
	                }
	            }, 50);

	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) helper.sheet.setData(helper.to2DArray(data));
	            else helper.createTable(data);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};