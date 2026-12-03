//var protocolAcqUnitConfigItemsHandsontableHelper=null;
//var protocolConfigAcqUnitPropertiesHandsontableHelper=null;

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
            acquisitionUnitConfigHandsontableHelper.clearContainer();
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
	        helper._resizeTimer = null;

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                // ✅ 修复：减去 20px 安全余量，防止 ExtJS 边框引发横向滚动条
	                var valueColWidth = containerWidth - 200 - 5-50;
	                if (valueColWidth > 100) {
	                    instance.setWidth(2, valueColWidth);
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
//	                oneditionstart: function(worksheet, cell, x, y) { // 参数顺序：worksheet, cell, x, y
//	                	if (x === 1) {
//	                        return null;
//	                    }
//	                    return true;
//	                },
//	                onbeforepaste: function (worksheet, data, x, y) {
//	                    if (x === 1) {
//	                        return false;
//	                    }
//	                    return data;
//	                },
	                worksheets: [{
	                    data: data,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50 },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true ,align: 'center' },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.value, 
	                            width: 100, 
	                            align: 'center',
	                            render: function(td, value, x, y, worksheet) {
	                                if (helper.classes === 3 && y === 1 && isEdit) {
	                                    // ✅ 核心：直接渲染原生 select，实现“所见即所得”
	                                    td.innerHTML = '';
	                                    td.style.padding = '0'; // 去除 td 默认 padding，让 select 撑满单元格
	                                    
	                                    var select = document.createElement('select');
	                                    select.style.width = '100%';
	                                    select.style.height = '100%';
	                                    select.style.border = 'none';
	                                    select.style.outline = 'none';
	                                    select.style.backgroundColor = 'transparent';
	                                    select.style.boxSizing = 'border-box';
	                                    select.style.fontSize = '13px';
	                                    select.style.textAlign = 'center';
	                                    select.style.textAlignLast = 'center'; // 选中文本居中
	                                    select.style.cursor = 'pointer';
	                                    
	                                    var options = [loginUserLanguageResource.acqGroup, loginUserLanguageResource.controlGroup];
	                                    options.forEach(function(opt) {
	                                        var option = document.createElement('option');
	                                        option.value = opt;
	                                        option.text = opt;
	                                        if (opt === value) option.selected = true;
	                                        select.appendChild(option);
	                                    });
	                                    
	                                    // 数据改变时同步到表格底层数据
	                                    select.onchange = function() {
	                                        worksheet.setValueFromCoords(x, y, this.value, true);
	                                    };
	                                    
	                                    // 阻止点击事件冒泡，防止 jSpreadsheet 抢焦点或触发它自己的编辑
	                                    select.onmousedown = function(e) {
	                                        e.stopPropagation();
	                                    };
	                                    select.onclick = function(e) {
	                                        e.stopPropagation();
	                                    };
	                                    
	                                    td.appendChild(select);
	                                } else {
	                                    td.innerHTML = value;
	                                }
	                            }
	                        }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false,
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true, contextMenu: false,
	                    oneditionstart: function (worksheet, cell, x, y) {
	                        if (x === 1) {
	                            return false;
	                        }
	                        // x=2 等其他列交给你原来 cells 逻辑自行处理
	                        return true;
	                    },
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit) return { readOnly: true };
	                        if (helper.classes === 0 || helper.classes === 1) return { readOnly: true };
	                        
	                        if (col === 2) {
	                            // ✅ 对组类型行设置只读，彻底杜绝双击变成输入框
	                            if (helper.classes === 3 && row === 1) {
	                                return { readOnly: true };
	                            }
	                            return { readOnly: false };
	                        }
	                        return { readOnly: true };
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
//	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // 灰色背景渲染
	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        var isEditable = (c === 2 && isEdit && helper.classes !== 0 && helper.classes !== 1);
	                        // 除了那个下拉框，其他不可编辑的全部置灰
	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        }
	                    }
	                }
	            }, 50);

	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) helper.sheet.setData(data);
	            else helper.createTable(data);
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
	        helper._resizeTimer = null;

	        helper.buildColumns = function () {
	            var cols = [
	                { type: 'checkbox', title: ' ', width: 40 }, // 0
	                { type: 'text', title: loginUserLanguageResource.idx, width: 50 }, // 1
	                { type: 'text', title: loginUserLanguageResource.name, width: 200 }, // 2
	                { type: 'text', title: loginUserLanguageResource.startAddress, width: 70 }, // 3
	                { type: 'text', title: loginUserLanguageResource.RWType, width: 90 }, // 4
	                { type: 'text', title: loginUserLanguageResource.unit, width: 90 }, // 5
	                { type: 'text', title: loginUserLanguageResource.resolutionMode, width: 90 }, // 6
	                { type: 'text', title: '', width: 90 }, // 7
	                { type: 'checkbox', title: loginUserLanguageResource.dailyCalculate, width: 90 }, // 8
	                { type: 'text', title: loginUserLanguageResource.dailyCalculateColumn, width: 90 }, // 9
	                { type: 'text', title: '', width: 90 }, // 10
	                { type: 'text', title: '', width: 90 }  // 11
	            ];

	            if (helper.classes == 3 && helper.type == 0) {
	                var hideIndex = [3,4,5,6,7,10,11];
	                hideIndex.forEach(i => cols[i].type = 'hidden');
	            } else if (helper.classes == 3 && helper.type == 1) {
	                var hideIndex = [3,4,5,6,7,8,9,10,11];
	                hideIndex.forEach(i => cols[i].type = 'hidden');
	            } else {
	                var hideIndex = [0,3,4,5,6,7,8,9,10,11];
	                hideIndex.forEach(i => cols[i].type = 'hidden');
	                cols[2].width = 240;
	            }
	            return cols;
	        };

	        // ✅ 新增：动态计算铺满逻辑
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var cols = helper.buildColumns();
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

	                // ✅ 修复：将安全余量从 5 改为 20，防止出现横向滚动条
	                var availableWidth = containerWidth - fixedWidths - 5; 
	                if (availableWidth <= 0) return;

	                if (helper.classes == 3 && helper.type == 1) {
	                    // 控制组：剩余宽度全部给名称列 (索引 2)
	                    instance.setWidth(2, availableWidth);
	                } else if (helper.classes == 3 && helper.type == 0) {
	                    // 采集组：剩余可见列按比例分配
	                    var baseTotalWidth = 0;
	                    for(var j=0; j<visibleCols.length; j++) {
	                        baseTotalWidth += cols[visibleCols[j]].width;
	                    }
	                    
	                    if (baseTotalWidth > 0) {
	                        for(var j=0; j<visibleCols.length; j++) {
	                            var idx = visibleCols[j];
	                         // 使用 floor 向下取整，避免累积误差撑破容器
	                            var newW=Math.floor(cols[idx].width/baseTotalWidth*availableWidth);
	                            instance.setWidth(idx, newW);
	                        }
	                    }
	                } else {
	                    // 采控单元：只有名称列可见
	                    instance.setWidth(2, availableWidth);
	                }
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
	                    data: data,
	                    columns: helper.buildColumns(),
//	                    minDimensions: [12, Math.max(data.length, 50)],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false,
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: true, columnResize: true, rowResize: true, contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes != 3) return { readOnly: true };
	                        if (col === 0 || col === 8) return {}; 
	                        return { readOnly: true };
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            // 设置灰底
	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 12; c++) {
	                        if (helper.sheet.options.columns[c].type === 'hidden') continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (el && (!isEdit || helper.classes != 3 || (c !== 0 && c !== 8 && c !== 9))) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        }
	                    }
	                }
	            }, 50);

	            // ✅ 首次加载时自适应铺满
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) helper.sheet.setData(data);
	            else helper.createTable(data);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};