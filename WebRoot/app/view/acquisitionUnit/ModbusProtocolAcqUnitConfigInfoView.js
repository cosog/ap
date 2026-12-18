var protocolAcqUnitConfigItemsJspreadsheetHelper = null;
var protocolConfigAcqUnitPropertiesJspreadsheetHelper = null;

var acqUnitConfigRightTabPanelItems=[{
	layout: 'fit',
	title:loginUserLanguageResource.properties,
	id:"ModbusProtocolAcqUnitPropertiesConfigPanel_Id",
	border: false,
	autoScroll: true,
    scrollable: true,
    html:'<div class="ModbusProtocolAcqGroupPropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAcqGroupPropertiesTableInfoDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (protocolConfigAcqUnitPropertiesJspreadsheetHelper && protocolConfigAcqUnitPropertiesJspreadsheetHelper.sheet) {
        		protocolConfigAcqUnitPropertiesJspreadsheetHelper.resizeColumnsToFit(protocolConfigAcqUnitPropertiesJspreadsheetHelper.sheet,width);
        	}
        }
    }
},{
	title:loginUserLanguageResource.config,
    id:"ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id",
    layout: "fit",
    border: false,
	iconCls: 'check3',
	autoScroll: true,
    scrollable: true,
	tbar:[{
        xtype: 'button',
        text: loginUserLanguageResource.selectAll,
        id: 'acqUnitConfigSelectAllBtn',
        disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        pressed: false,
        handler: function (v, o) {
        	if(protocolAcqUnitConfigItemsJspreadsheetHelper && protocolAcqUnitConfigItemsJspreadsheetHelper.sheet){
                var rowCount = protocolAcqUnitConfigItemsJspreadsheetHelper.sheet.getData().length;
                for(var i=0; i<rowCount; i++){
                    protocolAcqUnitConfigItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                }
            }
        }
    },{
        xtype: 'button',
        text: loginUserLanguageResource.deselectAll,
        id: 'acqUnitConfigDeselectAllBtn',
        disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        pressed: false,
        handler: function (v, o) {
        	if(protocolAcqUnitConfigItemsJspreadsheetHelper && protocolAcqUnitConfigItemsJspreadsheetHelper.sheet){
                var rowCount = protocolAcqUnitConfigItemsJspreadsheetHelper.sheet.getData().length;
                for(var i=0; i<rowCount; i++){
                    protocolAcqUnitConfigItemsJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                }
            }
        }
    }],
    html:'<div class="ModbusProtocolAcqGroupItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolAcqGroupItemsConfigTableInfoDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (protocolAcqUnitConfigItemsJspreadsheetHelper && protocolAcqUnitConfigItemsJspreadsheetHelper.sheet) {
                protocolAcqUnitConfigItemsJspreadsheetHelper.resizeColumnsToFit(
                    protocolAcqUnitConfigItemsJspreadsheetHelper.sheet, 
                    width
                );
        	}
        }
    }
}];

Ext.define('AP.view.acquisitionUnit.ModbusProtocolAcqUnitConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolAcqUnitConfigInfoView',
    layout: "fit",
    id:'modbusProtocolAcqUnitConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	Ext.apply(me, {
    		items: [{
            	tbar: [{
                    id: 'ModbusProtocolAcqUnitProtocolSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAcqGroupConfigSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAcqGroupConfigSelectRowClasses_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAcqGroupConfigSelectRowId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAcqGroupConfigAddObjectClasses_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolAcqGroupConfigAddObjectName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden:false,
                    handler: function (v, o) {
            			var treePanel=Ext.getCmp("AcqUnitProtocolTreeGridPanel_Id");
                		if(isNotVal(treePanel)){
                			treePanel.getStore().load();
                		}else{
                			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAcqUnitProtocolTreeInfoStore');
                		}
                    }
        		},'->',{
        			xtype: 'button',
                    text: loginUserLanguageResource.addAcqUnit,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
                    	addAcquisitionUnitInfo();
        			}
        		},"-",{
        			xtype: 'button',
                    text: loginUserLanguageResource.addAcqGroup,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
                    	addAcquisitionGroupInfo();
        			}
        		},"-",{
        			xtype: 'button',
                    text: loginUserLanguageResource.addCtrlGroup,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
                    	addControlGroupInfo();
        			}
        		},"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.save,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'save',
        			handler: function (v, o) {
        				SaveModbusProtocolAcqUnitConfigTreeData();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolAcqUnitWindow");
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
        				var window = Ext.create("AP.view.acquisitionUnit.ImportAcqUnitWindow");
                        window.show();
        				Ext.getCmp("ImportAcqUnitWinTabLabel_Id").setHtml(loginUserLanguageResource.targetType+":【<font color=red>"+selectedDeviceTypeName+"</font>】,"+loginUserLanguageResourceFirstLower.pleaseConfirm+"<br/>&nbsp;");
        			    Ext.getCmp('ImportAcqUnitWinDeviceType_Id').setValue(selectedDeviceTypeId);
        			}
                }],
                layout: "border",
                items: [{
                	region: 'west',
                	width:'20%',
                    layout: "fit",
                    id:'ModbusProtocolAcqUnitProtocolListPanel_Id',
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
                    	title:loginUserLanguageResource.acqUnitList,
                        layout: "fit",
                        id: 'ModbusProtocolAcqGroupConfigPanel_Id'
                	},{
                    	region: 'center',
                    	border: false,
                        header:false,
                        xtype: 'tabpanel',
                        id:"ModbusProtocolAcqUnitConfigRightTabPanel_Id",
                        activeTab: 1,
                        tabBar:{
                    		items: [{
                                xtype: 'tbfill'
                            },{
                            	xtype: 'label',
                            	id: 'AcqUnitConfigInformationLabel_Id',
                            	hidden:true,
                            	html: ''
                            },{
                            	xtype: 'label',
                            	hidden:false,
                            	html: '&nbsp;'
                            }]
                    	},
                        items: acqUnitConfigRightTabPanelItems,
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
                				var record= Ext.getCmp("ModbusProtocolAcqGroupConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
                            	if(newCard.id=="ModbusProtocolAcqUnitPropertiesConfigPanel_Id"){
                            		CreateProtocolAcqUnitConfigPropertiesInfoTable(record.data);
                            	}else if(newCard.id=="ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id"){
                            		CreateProtocolAcqUnitItemsConfigInfoTable(record.data.protocol,record.data.classes,record.data.code,record.data.type,record.data.text);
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

function CreateProtocolAcqUnitItemsConfigInfoTable(protocolCode,classes,code,type,text){
	
	var tabPanel = Ext.getCmp("ModbusProtocolAcqUnitConfigRightTabPanel_Id");
	var showInfo=tabPanel.getActiveTab().title;
	if(isNotVal(text)){
		showInfo="【<font color=red>"+text+"</font>】"+showInfo+"&nbsp;"
	}
	Ext.getCmp("AcqUnitConfigInformationLabel_Id").setHtml(showInfo);
    Ext.getCmp("AcqUnitConfigInformationLabel_Id").show();
	
	
	if(Ext.getCmp("ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	if(protocolAcqUnitConfigItemsJspreadsheetHelper!=null){
        protocolAcqUnitConfigItemsJspreadsheetHelper.destroy();
        protocolAcqUnitConfigItemsJspreadsheetHelper=null;
    }
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolAcqUnitItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id").getEl().unmask();
		    }
			var result =  Ext.JSON.decode(response.responseText);
            var sheetData = result.totalRoot.map(function(row) {
                return [
                    row.checked === true || row.checked === 'true' ? 1 : 0,
                    row.id || '', row.showTitle || '', row.addr || '',
                    row.RWType || '', row.unit || '', row.resolutionMode || '',
                    row.bitIndex || '',
                    row.dailyTotalCalculate === true || row.dailyTotalCalculate === 'true' ? 1 : 0,
                    row.dailyTotalCalculateName || '', row.title || '', row.highLowByte || ''
                ];
            });

            protocolAcqUnitConfigItemsJspreadsheetHelper = ProtocolAcqUnitConfigItemsJspreadsheetHelper.createNew("ModbusProtocolAcqGroupItemsConfigTableInfoDiv_id");
            protocolAcqUnitConfigItemsJspreadsheetHelper.classes = classes;
            protocolAcqUnitConfigItemsJspreadsheetHelper.type = type;
            protocolAcqUnitConfigItemsJspreadsheetHelper.createTable(sheetData);
		},
		failure:function(){
			if(Ext.getCmp("ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolCode:protocolCode,
			classes:classes,
			code:code,
			type:type
        }
	});
};



function CreateProtocolAcqUnitConfigPropertiesInfoTable(data){
	var root=[];
	
	if(data.classes==2 || data.classes==3){
		var tabPanel = Ext.getCmp("ModbusProtocolAcqUnitConfigRightTabPanel_Id");
		var showInfo=tabPanel.getActiveTab().title;
		if(isNotVal(data.text)){
			showInfo="【<font color=red>"+data.text+"</font>】"+showInfo+"&nbsp;"
		}
		Ext.getCmp("AcqUnitConfigInformationLabel_Id").setHtml(showInfo);
	    Ext.getCmp("AcqUnitConfigInformationLabel_Id").show();
	}
	
	
	if(data.classes==0){
		var item1={};
		item1.id=1;
		item1.title=loginUserLanguageResource.rootNode;
		item1.value=loginUserLanguageResource.unitList;
		root.push(item1);
	}else if(data.classes==1){
		var item1={};
		item1.id=1;
		item1.title=loginUserLanguageResource.protocolName;
		item1.value=data.text;
		root.push(item1);
	}else if(data.classes==2){
		var item1={};
		item1.id=1;
		item1.title=loginUserLanguageResource.unitName;
		item1.value=data.text;
		root.push(item1);
		
		var item2 = {};
        item2.id = 2;
        item2.title = loginUserLanguageResource.sequenceNumber;
        item2.value = data.sort;
        root.push(item2);
		
		var item3={};
		item3.id=3;
		item3.title=loginUserLanguageResource.remark;
		item3.value=data.remark;
		root.push(item3);
	}else if(data.classes==3){
		var item1={};
		item1.id=1;
		item1.title=loginUserLanguageResource.groupName;
		item1.value=data.text;
		root.push(item1);
		
		var item2={};
		item2.id=2;
		item2.title=loginUserLanguageResource.groupType;
		item2.value=data.typeName;
		root.push(item2);
		
		if(data.type==0){
			var item3={};
			item3.id=3;
			item3.title=loginUserLanguageResource.groupTimingInterval+'(s)';
			item3.value=data.groupTimingInterval;
			root.push(item3);
			
			var item4={};
			item4.id=4;
			item4.title=loginUserLanguageResource.groupSavingInterval+'(s)';
			item4.value=data.groupSavingInterval;
			root.push(item4);
			
			var item5={};
			item5.id=5;
			item5.title=loginUserLanguageResource.remark;
			item5.value=data.remark;
			root.push(item5);
		}else if(data.type==1){
			var item3={};
			item3.id=3;
			item3.title=loginUserLanguageResource.remark;
			item3.value=data.remark;
			root.push(item3);
		}
		
	}
	
	if(protocolConfigAcqUnitPropertiesJspreadsheetHelper==null || protocolConfigAcqUnitPropertiesJspreadsheetHelper.sheet==null){
        protocolConfigAcqUnitPropertiesJspreadsheetHelper = ProtocolConfigAcqUnitPropertiesJspreadsheetHelper.createNew("ModbusProtocolAcqGroupPropertiesTableInfoDiv_id");
        protocolConfigAcqUnitPropertiesJspreadsheetHelper.classes=data.classes;
        protocolConfigAcqUnitPropertiesJspreadsheetHelper.type=data.type;
        protocolConfigAcqUnitPropertiesJspreadsheetHelper.createTable(root);
    }else{
        protocolConfigAcqUnitPropertiesJspreadsheetHelper.classes=data.classes;
        protocolConfigAcqUnitPropertiesJspreadsheetHelper.type=data.type;
        protocolConfigAcqUnitPropertiesJspreadsheetHelper.setData(root);
        protocolConfigAcqUnitPropertiesJspreadsheetHelper.createTable(root); // 结构可能变，重建一次
    }
};



function SaveModbusProtocolAcqUnitConfigTreeData(){
    var ScadaDriverModbusConfigSelectRow= Ext.getCmp("ModbusProtocolAcqGroupConfigSelectRow_Id").getValue();
    if(ScadaDriverModbusConfigSelectRow!=''){
        var selectedItem=Ext.getCmp("ModbusProtocolAcqGroupConfigTreeGridPanel_Id").getStore().getAt(ScadaDriverModbusConfigSelectRow);
        if(selectedItem.data.classes==2){//选中的是采控单元
            var tabPanel = Ext.getCmp("ModbusProtocolAcqUnitConfigRightTabPanel_Id");
            var activeId = tabPanel.getActiveTab().id; 
            if(activeId=='ModbusProtocolAcqUnitPropertiesConfigPanel_Id'){
                var propertiesData = protocolConfigAcqUnitPropertiesJspreadsheetHelper.sheet.getData();
                var protocolProperties={};
                protocolProperties.classes=selectedItem.data.classes;
                protocolProperties.id=selectedItem.data.id;
                protocolProperties.unitCode=selectedItem.data.code;
                protocolProperties.unitName=isNotVal(propertiesData[0][2])?propertiesData[0][2]:"";
                protocolProperties.sort=isNotVal(propertiesData[1][2])?propertiesData[1][2]:"";
                protocolProperties.remark=isNotVal(propertiesData[2][2])?propertiesData[2][2]:"";
                
                var acqUnitSaveData={};
                acqUnitSaveData.updatelist=[];
                acqUnitSaveData.updatelist.push(protocolProperties);
                saveAcquisitionUnitConfigData(acqUnitSaveData,selectedItem.data.protocol,selectedItem.parentNode.data.deviceType);
            }
        }else if(selectedItem.data.classes==3){//选中的是采控单元组
            var tabPanel = Ext.getCmp("ModbusProtocolAcqUnitConfigRightTabPanel_Id");
            var activeId = tabPanel.getActiveTab().id; 
            if(activeId=='ModbusProtocolAcqUnitPropertiesConfigPanel_Id'){
                var propertiesData = protocolConfigAcqUnitPropertiesJspreadsheetHelper.sheet.getData();
                var protocolProperties={};
                protocolProperties.classes=selectedItem.data.classes;
                protocolProperties.id=selectedItem.data.id;
                protocolProperties.groupCode=selectedItem.data.code;
                protocolProperties.groupName=isNotVal(propertiesData[0][2])?propertiesData[0][2]:"";
                protocolProperties.typeName=isNotVal(propertiesData[1][2])?propertiesData[1][2]:"";
                
                if(selectedItem.data.type==0){//采集组
                    protocolProperties.groupTimingInterval=isNotVal(propertiesData[2][2])?propertiesData[2][2]:"";
                    protocolProperties.groupSavingInterval=isNotVal(propertiesData[3][2])?propertiesData[3][2]:"";
                    protocolProperties.remark=isNotVal(propertiesData[4][2])?propertiesData[4][2]:"";
                }else if(selectedItem.data.type==1){//控制组
                    protocolProperties.remark=isNotVal(propertiesData[2][2])?propertiesData[2][2]:"";
                }
                
                var acqGroupSaveData={};
                acqGroupSaveData.updatelist=[];
                acqGroupSaveData.updatelist.push(protocolProperties);
                saveAcquisitionGroupConfigData(acqGroupSaveData,selectedItem.data.protocol,selectedItem.parentNode.data.id);
            }else if(activeId=='ModbusProtocolAcqGroupItemsConfigTableInfoPanel_Id'){
                // 给采控组授予采控项
                grantAcquisitionItemsPermission(selectedItem.data.type);
            }
        }
    }
};

function saveModbusProtocolConfigData(configInfo){
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveModbusProtocolConfigData',
		success:function(response) {
			var data=Ext.JSON.decode(response.responseText);
			if (data.success) {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
            	Ext.getCmp("ModbusProtocolAcqGroupConfigTreeGridPanel_Id").getStore().load();
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			data:JSON.stringify(configInfo)
        }
	});
}

function saveAcquisitionUnitConfigData(acqUnitSaveData,protocol,deviceType){
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveAcquisitionUnitHandsontableData',
		success:function(response) {
			rdata=Ext.JSON.decode(response.responseText);
			if (rdata.success) {
            	
            	if(acqUnitSaveData.delidslist!=undefined && acqUnitSaveData.delidslist.length>0){//如果删除
            		Ext.getCmp("ModbusProtocolAcqGroupConfigSelectRow_Id").setValue(0);
            		Ext.getCmp("ModbusProtocolAcqGroupConfigSelectRowClasses_Id").setValue(0);
            		Ext.getCmp("ModbusProtocolAcqGroupConfigSelectRowId_Id").setValue(0);
            		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
            	}else{
            		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
            	}
            	Ext.getCmp("ModbusProtocolAcqGroupConfigTreeGridPanel_Id").getStore().load();
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
        	data: JSON.stringify(acqUnitSaveData),
        	protocol: protocol,
        	deviceType:deviceType
        }
	});
}

function saveAcquisitionGroupConfigData(acqGroupSaveData,protocol,unitId){
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveAcquisitionGroupHandsontableData',
		success:function(response) {
			rdata=Ext.JSON.decode(response.responseText);
			if (rdata.success) {
            	if(acqGroupSaveData.delidslist!=undefined && acqGroupSaveData.delidslist.length>0){//如果删除
            		Ext.getCmp("ModbusProtocolAcqGroupConfigSelectRow_Id").setValue(0);
            		Ext.getCmp("ModbusProtocolAcqGroupConfigSelectRowClasses_Id").setValue(0);
            		Ext.getCmp("ModbusProtocolAcqGroupConfigSelectRowId_Id").setValue(0);
            		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
            	}else{
            		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
            	}
            	Ext.getCmp("ModbusProtocolAcqGroupConfigTreeGridPanel_Id").getStore().load();
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
        	data: JSON.stringify(acqGroupSaveData),
        	protocol: protocol,
        	unitId: unitId
        }
	});
};

var ProtocolConfigAcqUnitPropertiesJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.type = null;
	        helper._isEdit = false;
	        helper._resizeTimer = null;

	        helper.toRows = function (data) {
	            return (data || []).map(function (row) {
	                row = row || {};
	                if (Array.isArray(row)) {
	                    return [
	                        row[0] != null ? row[0] : '',
	                        row[1] != null ? row[1] : '',
	                        row[2] != null ? row[2] : ''
	                    ];
	                }
	                return [
	                    row.id != null ? row.id : '',
	                    row.title != null ? row.title : '',
	                    row.value != null ? row.value : ''
	                ];
	            });
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                // 值列占满剩余宽度：行号列约 50 + 变量列 200 + 边框余量 5
	                var valueColWidth = containerWidth - 50 - 200 - 5;
	                if (valueColWidth < 100) valueColWidth = 100;
	                instance.setWidth(2, valueColWidth);
	            }, 50);
	        };

	        // 只读灰底/可编辑白底 + 强制纯黑字（覆盖库 readonly 灰字）；只读格与组类型下拉格阻断双击进入库编辑器
	        helper.applyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = helper._isEdit;
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) {
	                        var td = helper.sheet.getCell(c, r);
	                        if (!td) continue;
	                        td.style.setProperty('color', '#000000', 'important');
	                        td.style.textAlign = 'center';
	                        var editable = isEdit && helper.classes !== 0 && helper.classes !== 1 && c === 2;
	                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
	                        if (!editable || (helper.classes === 3 && r === 1)) {
	                            td.ondblclick = function (e) {
	                                e = e || window.event;
	                                e.stopPropagation();
	                                e.preventDefault();
	                                return false;
	                            };
	                        }
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);
	            helper._isEdit = isEdit;
	            var R = loginUserLanguageResource;

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableWidth: '100%',
	                onload: function () {
	                    helper.sheet = worksheets[0];
	                    helper.applyStyles();
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                },
	                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
	                onbeforechange: function (instance, cell, x, y, value) {
	                    // CE v5 通过元素/复选框调用 setValue 时 x、y 为字符串，先归一为数字再做列/行判断
	                    x = parseInt(x, 10); y = parseInt(y, 10);
	                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
	                    if (oldValue === null || oldValue === undefined) oldValue = '';
	                    if (!isEdit) return oldValue;
	                    if (x !== 2) return oldValue;
	                    if (helper.classes === 0 || helper.classes === 1) return oldValue;
	                    if (helper.classes === 2) {
	                        if (y === 0 && (value === undefined || value === null || value === '')) return oldValue;
	                        if (y === 1 && !(value === '' || value === null || !isNaN(value))) return oldValue;
	                    } else if (helper.classes === 3) {
	                        if (y === 0 && (value === undefined || value === null || value === '')) return oldValue;
	                        if (y === 1 && value !== R.acqGroup && value !== R.controlGroup) return oldValue;
	                        if (helper.type == 0 && (y === 2 || y === 3)
	                                && !(value === '' || value === null || !isNaN(value))) return oldValue;
	                    }
	                },
	                worksheets: [{
	                    data: helper.toRows(data),
	                    columns: [
	                        { type: 'hidden', title: R.idx, width: 50 },
	                        { type: 'text', title: R.variable, width: 200, readOnly: true, align: 'center' },
	                        {
	                            type: 'text',
	                            title: R.value,
	                            width: 300,
	                            align: 'center',
	                            render: function (td, value, x, y, worksheet) {
	                                if (helper.classes === 3 && y === 1 && isEdit) {
	                                    // 组类型行：原生 select 所见即所得（采集组/控制组）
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

	                                    var options = [R.acqGroup, R.controlGroup];
	                                    for (var oi = 0; oi < options.length; oi++) {
	                                        var option = document.createElement('option');
	                                        option.value = options[oi];
	                                        option.text = options[oi];
	                                        if (options[oi] === value) option.selected = true;
	                                        select.appendChild(option);
	                                    }
	                                    select.onchange = function () {
	                                        worksheet.setValueFromCoords(x, y, this.value, true);
	                                    };
	                                    select.onmousedown = function (e) {
	                                        e.stopPropagation();
	                                    };
	                                    select.onclick = function (e) {
	                                        e.stopPropagation();
	                                    };
	                                    td.appendChild(select);
	                                } else {
	                                    td.innerHTML = (value === null || value === undefined) ? '' : value;
	                                }
	                            }
	                        }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false,
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSorting: false, columnResize: true, rowResize: true, contextMenu: false
	                }]
	            });

	            helper.sheet = worksheets[0];
	            helper.applyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) {
	                helper.sheet.setData(helper.toRows(data));
	                helper.applyStyles();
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

	var ProtocolAcqUnitConfigItemsJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.type = null;
	        helper._isEdit = false;
	        helper._resizeTimer = null;

	        // 列定义与隐藏列（12 列，0/8 为 checkbox，9 为日累加列）
	        helper.buildColumns = function (isEdit) {
	            var R = loginUserLanguageResource;
	            var canEdit = !!isEdit && helper.classes == 3;
	            var cols = [
	                { type: 'checkbox', title: ' ', width: 40, readOnly: !canEdit }, // 0
	                { type: 'text', title: R.idx, width: 50, readOnly: true }, // 1
	                { type: 'text', title: R.name, width: 200, readOnly: true }, // 2
	                { type: 'text', title: R.startAddress, width: 70, readOnly: true }, // 3
	                { type: 'text', title: R.RWType, width: 90, readOnly: true }, // 4
	                { type: 'text', title: R.unit, width: 90, readOnly: true }, // 5
	                { type: 'text', title: R.resolutionMode, width: 90, readOnly: true }, // 6
	                { type: 'text', title: '', width: 90, readOnly: true }, // 7
	                { type: 'checkbox', title: R.dailyCalculate, width: 90, readOnly: !canEdit }, // 8
	                { type: 'text', title: R.dailyCalculateColumn, width: 90, readOnly: !canEdit }, // 9
	                { type: 'text', title: '', width: 90, readOnly: true }, // 10
	                { type: 'text', title: '', width: 90, readOnly: true }  // 11
	            ];

	            var hideIndex = [];
	            if (helper.classes == 3 && helper.type == 0) {
	                hideIndex = [3, 4, 5, 6, 7, 10, 11];
	            } else if (helper.classes == 3 && helper.type == 1) {
	                hideIndex = [3, 4, 5, 6, 7, 8, 9, 10, 11];
	            } else {
	                hideIndex = [0, 3, 4, 5, 6, 7, 8, 9, 10, 11];
	                cols[2].width = 240;
	            }
	            for (var i = 0; i < hideIndex.length; i++) cols[hideIndex[i]].type = 'hidden';
	            return cols;
	        };

	        // 动态计算铺满：0/1 列固定宽，其余可见列按基准宽度等比缩放
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = helper.buildColumns(helper._isEdit);
	                var fixedWidths = 0;
	                var visibleCols = [];
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        if (i === 0 || i === 1) {
	                            fixedWidths += cols[i].width; // 0列和1列固定不变
	                        } else {
	                            visibleCols.push(i);
	                        }
	                    }
	                }

	                var availableWidth = containerWidth - fixedWidths - 5;
	                if (availableWidth <= 0) return;

	                if (helper.classes == 3 && helper.type == 1) {
	                    // 控制组：剩余宽度全部给名称列 (索引 2)
	                    instance.setWidth(2, availableWidth);
	                } else if (helper.classes == 3 && helper.type == 0) {
	                    // 采集组：剩余可见列按比例分配
	                    var baseTotalWidth = 0;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        baseTotalWidth += cols[visibleCols[j]].width;
	                    }
	                    if (baseTotalWidth > 0) {
	                        for (var j2 = 0; j2 < visibleCols.length; j2++) {
	                            var idx = visibleCols[j2];
	                            var newW = Math.floor(cols[idx].width / baseTotalWidth * availableWidth);
	                            instance.setWidth(idx, newW);
	                        }
	                    }
	                } else {
	                    // 采控单元：只有名称列可见
	                    instance.setWidth(2, availableWidth);
	                }
	            }, 50);
	        };

	        // 仅编辑态且 classes==3 时 0/8/9 列白底可编辑，其余灰底只读；强制纯黑字覆盖库 readonly 灰字
	        helper.applyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var cols = helper.sheet.options.columns || [];
	                var d = helper.sheet.getData();
	                var isEdit = helper._isEdit && helper.classes == 3;
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < cols.length; c++) {
	                        if (cols[c] && cols[c].type === 'hidden') continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        el.style.setProperty('color', '#000000', 'important');
	                        el.style.textAlign = 'center';
	                        var editable = isEdit && (c === 0 || c === 8 || c === 9);
	                        el.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);
	            helper._isEdit = isEdit;

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableWidth: '100%',
	                onload: function () {
	                    helper.sheet = worksheets[0];
	                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	                    helper.applyStyles();
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                },
	                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
	                onbeforechange: function (instance, cell, x, y, value) {
	                    // CE v5 通过元素/复选框调用 setValue 时 x、y 为字符串，先归一为数字再做列/行判断
	                    x = parseInt(x, 10); y = parseInt(y, 10);
	                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
	                    if (oldValue === null || oldValue === undefined) oldValue = '';
	                    if (!isEdit || helper.classes != 3) return oldValue;
	                    if (x !== 0 && x !== 8 && x !== 9) return oldValue;
	                },
	                worksheets: [{
	                    data: data,
	                    columns: helper.buildColumns(isEdit),
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false,
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSorting: true, columnResize: true, rowResize: true, contextMenu: false
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
	            helper.applyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) {
	                helper.sheet.setData(data);
	                helper.applyStyles();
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
