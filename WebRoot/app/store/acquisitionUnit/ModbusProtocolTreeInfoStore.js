Ext.define('AP.store.acquisitionUnit.ModbusProtocolTreeInfoStore', {
    extend: 'Ext.data.TreeStore',
    alias: 'widget.modbusProtocolTreeInfoStore',
    model: 'AP.model.acquisitionUnit.AcquisitionItemsTreeInfoModel',
    autoLoad: true,
    folderSort: false,
    defaultRootId: '0',
    proxy: {
        type: 'ajax',
        url: context + '/acquisitionUnitManagerController/modbusProtocolAddrMappingTreeData',
        actionMethods: {
            read: 'POST'
        },
        reader: {
            type: 'json',
            keepRawData: true
        }
    },
    listeners: {
        beforeload: function (store, options) {
        	var deviceTypeIds='';
        	var tabTreeGridPanelSelection= Ext.getCmp("ProtocolConfigTabTreeGridView_Id").getSelectionModel().getSelection();
        	if(tabTreeGridPanelSelection.length>0){
        		deviceTypeIds=foreachAndSearchTabChildId(tabTreeGridPanelSelection[0]);
        	}
        	var new_params = {
        			deviceTypeIds: deviceTypeIds
                };
           Ext.apply(store.proxy.extraParams, new_params);
        },
        load: function (store, options, eOpts) {
        	var treeGridPanel = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id");
            if (!isNotVal(treeGridPanel)) {
            	treeGridPanel = Ext.create('Ext.tree.Panel', {
                    id: "ModbusProtocolAddrMappingConfigTreeGridPanel_Id",
//                    layout: "fit",
                    border: false,
                    animate: true,
                    enableDD: false,
                    useArrows: false,
                    rootVisible: false,
                    autoScroll: true,
                    forceFit: true,
                    viewConfig: {
                        emptyText: "<div class='con_div_' id='div_lcla_bjgid'><" + loginUserLanguageResource.emptyMsg + "></div>",
                        forceFit: true
                    },
                    store: store,
                    columns: [{
                    	xtype: 'treecolumn',
                    	text: loginUserLanguageResource.protocolList,
                        flex: 8,
                        align: 'left',
                        dataIndex: 'text',
                        renderer: function (value) {
                            if (isNotVal(value)) {
                                return Ext.String.format('<span data-qtip="{0}">{0}</span>', Ext.String.htmlEncode(value));
                            }
                        }
                    },{
                        header: 'id',
                        hidden: true,
                        dataIndex: 'id'
                    }],
                    listeners: {
                    	checkchange: function (node, checked) {
                    		
                        },
                        selectionchange ( view, selected, eOpts ){
                        	
                        },select( v, record, index, eOpts ){
                        	Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").setValue(index);
                        	Ext.getCmp("ModbusProtocolAddrMappingConfigSelectProtocolId_Id").setValue(record.data.protocolId);
                        	
                        	if(Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id=='ProtocolPropertiesConfigRightTabPanel_Id'){
                        		CreateProtocolConfigAddrMappingPropertiesInfoTable(record.data);
                        	}else if(Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id=='ProtocolContentConfigRightTabPanel_Id'){
                        		Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(0);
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
                        	}else if(Ext.getCmp("ProtocolConfigRightTabPanel_Id").getActiveTab().id=="ProtocolExtendedFieldConfigRightTabPanel_Id"){
                        		if(Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id=='ProtocolExtendedFieldConfigSecondaryCalculationPanel_Id'){
                        			if(record.data.classes==0){
                                		if(protocolExtendedFieldConfigJspreadsheetHelper!=null){
                        					protocolExtendedFieldConfigJspreadsheetHelper.destroy();
                        					protocolExtendedFieldConfigJspreadsheetHelper=null;
                        				}
                                	}else if(record.data.classes==1){
                                		CreateProtocolExtendedFieldConfigInfoTable(record.data.text,record.data.classes,record.data.code);
                                	}
                        		}else if(Ext.getCmp("ProtocolExtendedFieldConfigRightTabPanel_Id").getActiveTab().id=='ProtocolExtendedFieldConfigHighLowBytePanel_Id'){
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
                        	
                        	if(record.data.classes==0){
                        		Ext.getCmp("ProtocolConfigInformationLabel_Id").setHtml('');
                        	    Ext.getCmp("ProtocolConfigInformationLabel_Id").hide();
                        	}
                        },beforecellcontextmenu: function (pl, td, cellIndex, record, tr, rowIndex, e, eOpts) {//右键事件
                        	e.preventDefault();//去掉点击右键是浏览器的菜单
                        	var info='节点';
                        	if(record.data.classes==0){
                        		return;
                        	}else if(record.data.classes==1){
                        		info='协议';
                        	}
                        	var menu = Ext.create('Ext.menu.Menu', {
                                floating: true,
                                items: [{
                                    text: loginUserLanguageResource.deleteData,
                                    glyph: 0xf056,
                                    handler: function () {
//                                        Ext.MessageBox.confirm("确认","您确定要进行删除操作吗?",
//                                            function(ok){
//                                                if("yes"==ok) {
                                                	if(record.data.classes==1){
                                                		var configInfo={};
                                            			configInfo.delidslist=[];
                                            			configInfo.delidslist.push(record.data.code);
                                            			saveModbusProtocolAddrMappingConfigData(configInfo);
                                                	}
//                                                }
//                                            }
//                                        )
                                    }
                                }],
                                renderTo: document.body
                            });
                        	var xy = Ext.get(td).getXY();
                            Ext.menu.MenuMgr.hideAll();//这个方法避免每次都点击的时候出现重复菜单。
                            menu.showAt(xy[0] + 100, xy[1]);
                        }
                    }

                });
                var panel = Ext.getCmp("ModbusProtocolAddrMappingConfigPanel_Id");
                if(isNotVal(panel)){
                	panel.add(treeGridPanel);
                }
            }
            
            var selectedRow=0;
            var addProtocolName=Ext.getCmp("ModbusProtocolAddNewProtocolName_Id").getValue();
            if(isNotVal(addProtocolName)){
            	Ext.getCmp("ModbusProtocolAddNewProtocolName_Id").setValue('');
            	var maxProtocolId=0;
            	var protocolCount=0;
            	
            	for(var i=0;i<store.data.length;i++){
            		if(store.getAt(i).data.classes>0 && store.getAt(i).data.text==addProtocolName){
            			selectedRow=i;
            			protocolCount++;
            		}
            	}
            	if(protocolCount>1){
            		for(var i=0;i<store.data.length;i++){
                		if(store.getAt(i).data.classes>0 && store.getAt(i).data.text==addProtocolName){
                			if(store.getAt(i).data.protocolId>maxProtocolId){
                				maxProtocolId=store.getAt(i).data.protocolId;
                				selectedRow=i;
                			}
                		}
                	}
            	}
            }else{
            	selectedRow=parseInt(Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").getValue());
            	var selectedProtocolId=parseInt(Ext.getCmp("ModbusProtocolAddrMappingConfigSelectProtocolId_Id").getValue());
                if(selectedProtocolId==0){
                	for(var i=0;i<store.data.length;i++){
                		if(store.getAt(i).data.classes>0){
                			selectedRow=i;
                			break;
                		}
                	}
                }else{
                	for(var i=0;i<store.data.length;i++){
                		if(store.getAt(i).data.protocolId==selectedProtocolId){
                			selectedRow=i;
                			break;
                		}
                	}
                }
            }
            
            
            
            treeGridPanel.getSelectionModel().deselectAll(true);
            treeGridPanel.getSelectionModel().select(selectedRow, true);
        }
    }
});