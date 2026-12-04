var displayUnitConfigRightTabPanelItems=[{
	layout: 'fit',
	title:loginUserLanguageResource.properties,
	id:"ModbusProtocolDisplayUnitPropertiesConfigPanel_Id",
	border: false,
    autoScroll: true,
    scrollable: true,
	html:'<div class="ModbusProtocolDisplayUnitPropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolDisplayUnitPropertiesTableInfoDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	if (protocolDisplayUnitPropertiesJspreadsheetHelper && protocolDisplayUnitPropertiesJspreadsheetHelper.sheet) {
        		protocolDisplayUnitPropertiesJspreadsheetHelper.resizeColumnsToFit(protocolDisplayUnitPropertiesJspreadsheetHelper.sheet, width);
        	}
        }
    }
},{
	title:loginUserLanguageResource.config,
    id:"ModbusProtocolDisplayUnitItemsConfigTableInfoPanel_Id",
    layout: "border",
	iconCls: 'check3',
	items: [{
		region: 'center',
		title:loginUserLanguageResource.acquisitionItemConfig,
		tbar:[{
            xtype: 'button',
            text: loginUserLanguageResource.selectAll,
            id: 'displayUnitAcqItemConfigSelectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            handler: function (v, o) {
            	if(protocolDisplayUnitAcqItemsConfigJspreadsheetHelper && protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet){
                    var rowCount = protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        // 动态数据在第 4 列，历史数据在第 9 列
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(4, i, 1, true);
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(9, i, 1, true);
                    }
                }
            }
        },{
            xtype: 'button',
            text: loginUserLanguageResource.deselectAll,
            id: 'displayUnitAcqItemConfigDeselectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            handler: function (v, o) {
            	if(protocolDisplayUnitAcqItemsConfigJspreadsheetHelper && protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet){
                    var rowCount = protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(4, i, 0, true);
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(9, i, 0, true);
                    }
                }
            }
        }],
		id:"ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id",
        layout: 'fit',
        autoScroll: true,
        scrollable: true,
        html:'<div class="ModbusProtocolDisplayUnitAcqItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolDisplayUnitAcqItemsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            	if (protocolDisplayUnitAcqItemsConfigJspreadsheetHelper && protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet) {
            		protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.resizeColumnsToFit(protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet, width);
            	}
            }
        }
	},{
		region: 'south',
    	height:'50%',
    	title:loginUserLanguageResource.controlItemConfig,
    	tbar:[{
            xtype: 'button',
            text: loginUserLanguageResource.selectAll,
            id: 'displayUnitCtrlItemConfigSelectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            handler: function (v, o) {
            	if(protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper && protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet){
                    var rowCount = protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(0, i, 1, true);
                    }
                }
            }
        },{
            xtype: 'button',
            text: loginUserLanguageResource.deselectAll,
            id: 'displayUnitCtrlItemConfigDeselectAllBtn',
            disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            handler: function (v, o) {
            	if(protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper && protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet){
                    var rowCount = protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet.getData().length;
                    for(var i=0; i<rowCount; i++){
                        protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(0, i, 0, true);
                    }
                }
            }
        }],
		id:"ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id",
        layout: 'fit',
        collapsible: true,
        split: true,
        autoScroll: true,
        scrollable: true,
        html:'<div class="ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            	if (protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper && protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet) {
            		protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.resizeColumnsToFit(protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet, width);
            	}
            }
        }
	}]
}];
var protocolDisplayUnitPropertiesJspreadsheetHelper = null;
var protocolDisplayUnitAcqItemsConfigJspreadsheetHelper = null;
var protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper = null;
Ext.define('AP.view.acquisitionUnit.ModbusProtocolDisplayUnitConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolDisplayUnitConfigInfoView',
    layout: "fit",
    id:'modbusProtocolDisplayUnitConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	Ext.apply(me, {
    		items: [{
            	tbar: [{
                    id: 'ModbusProtocolDisplayUnitProtocolSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolDisplayUnitConfigSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'DisplayUnitTreeSelectUnitId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'AddNewDisplayUnitName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden:false,
                    handler: function (v, o) {
                		var treePanel=Ext.getCmp("DisplayUnitProtocolTreeGridPanel_Id");
                		if(isNotVal(treePanel)){
                			treePanel.getStore().load();
                		}else{
                			Ext.create('AP.store.acquisitionUnit.ModbusProtocolDisplayUnitProtocolTreeInfoStore');
                		}
                    }
        		},'->',{
        			xtype: 'button',
                    text: loginUserLanguageResource.addDisplayUnit,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
                    	addDisplayUnitInfo();
        			}
        		},"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.save,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'save',
        			handler: function (v, o) {
        				SaveModbusProtocolDisplayUnitConfigTreeData();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolDisplayUnitWindow");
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
        				var window = Ext.create("AP.view.acquisitionUnit.ImportDisplayUnitWindow");
                        window.show();
        				Ext.getCmp("ImportDisplayUnitWinTabLabel_Id").setHtml(loginUserLanguageResource.targetType+":【<font color=red>"+selectedDeviceTypeName+"</font>】,"+loginUserLanguageResourceFirstLower.pleaseConfirm+"<br/>&nbsp;");
        			    
        			    Ext.getCmp('ImportDisplayUnitWinDeviceType_Id').setValue(selectedDeviceTypeId);
        				
        			}
                }],
                layout: "border",
                items: [{
                	region: 'west',
                	width:'20%',
                    layout: "fit",
                    id:'ModbusProtocolDisplayUnitProtocolListPanel_Id',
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
                        title:loginUserLanguageResource.displayUnitList,
                        layout: "fit",
                        id: 'ModbusProtocolDisplayUnitConfigPanel_Id'
                	},{
                    	region: 'center',
                    	border: false,
                        header:false,
                        xtype: 'tabpanel',
                        id:"ModbusProtocolDisplayUnitConfigRightTabPanel_Id",
                        activeTab: 1,
                        tabBar:{
                    		items: [{
                                xtype: 'tbfill'
                            },{
                            	xtype: 'label',
                            	id: 'DisplayUnitConfigInformationLabel_Id',
                            	hidden:true,
                            	html: ''
                            },{
                            	xtype: 'label',
                            	hidden:false,
                            	html: '&nbsp;'
                            }]
                    	},
                        items: displayUnitConfigRightTabPanelItems,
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
                				var record= Ext.getCmp("ModbusProtocolDisplayUnitConfigTreeGridPanel_Id").getSelectionModel().getSelection()[0];
                            	if(newCard.id=="ModbusProtocolDisplayUnitPropertiesConfigPanel_Id"){
                            		CreateProtocolDisplayUnitConfigPropertiesInfoTable(record.data);
                            	}else if(newCard.id=="ModbusProtocolDisplayUnitItemsConfigTableInfoPanel_Id"){
                            		CreateProtocolDisplayUnitAcqItemsConfigInfoTable(record.data.protocolCode,record.data.classes,record.data.code,record.data.id,record.data.acqUnitId,record.data.text,record.data.calculateType);
                            		CreateProtocolDisplayUnitCtrlItemsConfigInfoTable(record.data.protocolCode,record.data.classes,record.data.code,record.data.id,record.data.acqUnitId,record.data.text,record.data.calculateType);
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

function CreateProtocolDisplayUnitAcqItemsConfigInfoTable(protocolCode, classes, code, unitId, acqUnitId, unitName, calculateType) {
    if(Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id")!=undefined){
        Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
	var tabPanel = Ext.getCmp("ModbusProtocolDisplayUnitConfigRightTabPanel_Id");
	var showInfo=tabPanel.getActiveTab().title;
	if(isNotVal(unitName)){
		showInfo="【<font color=red>"+unitName+"</font>】"+showInfo+"&nbsp;"
	}
	Ext.getCmp("DisplayUnitConfigInformationLabel_Id").setHtml(showInfo);
    Ext.getCmp("DisplayUnitConfigInformationLabel_Id").show();
    
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getProtocolDisplayUnitAcqItemsConfigData',
        success: function (response) {
            if(Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id")!=undefined){
                Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (classes == 2) {
                Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id").setTitle(unitName + '/'+loginUserLanguageResource.acquisitionItemConfig);
            } else {
                Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id").setTitle(loginUserLanguageResource.acquisitionItemConfig);
            }

            if (protocolDisplayUnitAcqItemsConfigJspreadsheetHelper != null) {
                protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.destroy();
                protocolDisplayUnitAcqItemsConfigJspreadsheetHelper = null;
            }
            if (protocolDisplayUnitAcqItemsConfigJspreadsheetHelper == null || protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet == null) {
                protocolDisplayUnitAcqItemsConfigJspreadsheetHelper = ProtocolDisplayUnitAcqItemsConfigJspreadsheetHelper.createNew("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoDiv_id");
                protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.classes = classes;
                protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.classes = classes;
                protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.setData(result.totalRoot);
            }
        },
        failure: function () {
        	if(Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id")!=undefined){
                Ext.getCmp("ModbusProtocolDisplayUnitAcqItemsConfigTableInfoPanel_Id").getEl().unmask();
        	}
            Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
        },
        params: {
        	protocolCode: protocolCode,
            classes: classes,
            code: code,
            unitId: unitId,
            acqUnitId: acqUnitId,
            calculateType: calculateType
        }
    });
};

function CreateProtocolDisplayUnitCtrlItemsConfigInfoTable(protocolCode,classes,code,unitId,acqUnitId,unitName){
	if(Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getProtocolDisplayUnitCtrlItemsConfigData',
		success:function(response) {
			if(Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id").getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);
			if(classes==2){
				Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id").setTitle(unitName+'/'+loginUserLanguageResource.controlItemConfig);
			}else{
				Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id").setTitle(loginUserLanguageResource.controlItemConfig);
			}

            if(protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper != null){
                protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.destroy();
                protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper = null;
            }

            if(protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper==null || protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet==null){
				protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper = ProtocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.createNew("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoDiv_id");
				protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.classes = classes;
				protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.createTable(result.totalRoot);
			}else{
				protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.classes = classes;
				protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.setData(result.totalRoot);
			}
		},
		failure:function(){
			if(Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("ModbusProtocolDisplayUnitCtrlItemsConfigTableInfoPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolCode:protocolCode,
			classes:classes,
			code:code,
			unitId:unitId,
			acqUnitId:acqUnitId
        }
	});
};

function CreateProtocolDisplayUnitConfigPropertiesInfoTable(data){
	var root=[];
	var unitList=[];
	var unitIdNameList=[];
	if(data.classes==0){
		root.push([1, loginUserLanguageResource.rootNode, loginUserLanguageResource.unitList]);
	}else if(data.classes==1){
		root.push([1, loginUserLanguageResource.protocolName, data.text]);
	}else if(data.classes==2){
		var tabPanel = Ext.getCmp("ModbusProtocolDisplayUnitConfigRightTabPanel_Id");
		var showInfo=tabPanel.getActiveTab().title;
		if(isNotVal(data.text)){
			showInfo="【<font color=red>"+data.text+"</font>】"+showInfo+"&nbsp;"
		}
		Ext.getCmp("DisplayUnitConfigInformationLabel_Id").setHtml(showInfo);
	    Ext.getCmp("DisplayUnitConfigInformationLabel_Id").show();
		
		var protocolList=[];
		var protocolTreeGridPanelSelection= Ext.getCmp("DisplayUnitProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
		if(protocolTreeGridPanelSelection.length>0){
			if(protocolTreeGridPanelSelection[0].data.classes==1){
				protocolList.push(protocolTreeGridPanelSelection[0].data.code);
			}else{
				if(isNotVal(protocolTreeGridPanelSelection[0].data.children)){
					for(var i=0;i<protocolTreeGridPanelSelection[0].data.children.length;i++){
						protocolList.push(protocolTreeGridPanelSelection[0].data.children[i].code);
					}
				}
			}
		}
		
		Ext.Ajax.request({
			method:'POST',
			url:context + '/acquisitionUnitManagerController/getAcqUnitList',
			async :  false,
			success:function(response) {
				var result =  Ext.JSON.decode(response.responseText);
				unitList=result.unitList;
				unitIdNameList=result.unitIdNameList;
				
				root.push([1, loginUserLanguageResource.unitName, data.text]);
				root.push([2, loginUserLanguageResource.acqUnit, data.protocol+'/'+data.acqUnitName]);
				root.push([3, loginUserLanguageResource.calculationType, data.calculateTypeName]);
				root.push([4, loginUserLanguageResource.sequenceNumber, data.sort]);
				root.push([5, loginUserLanguageResource.remark, data.remark]);
			},
			failure:function(){},
			params: { protocol: protocolList.join(",") }
		});
	}

    if(protocolDisplayUnitPropertiesJspreadsheetHelper != null){
        protocolDisplayUnitPropertiesJspreadsheetHelper.destroy();
        protocolDisplayUnitPropertiesJspreadsheetHelper = null;
    }

	if(protocolDisplayUnitPropertiesJspreadsheetHelper==null || protocolDisplayUnitPropertiesJspreadsheetHelper.sheet==null){
		protocolDisplayUnitPropertiesJspreadsheetHelper = ProtocolDisplayUnitPropertiesJspreadsheetHelper.createNew("ModbusProtocolDisplayUnitPropertiesTableInfoDiv_id");
		protocolDisplayUnitPropertiesJspreadsheetHelper.classes=data.classes;
		protocolDisplayUnitPropertiesJspreadsheetHelper.unitList=unitList;
		protocolDisplayUnitPropertiesJspreadsheetHelper.createTable(root);
	}else{
		protocolDisplayUnitPropertiesJspreadsheetHelper.classes=data.classes;
		protocolDisplayUnitPropertiesJspreadsheetHelper.unitList=unitList;
		protocolDisplayUnitPropertiesJspreadsheetHelper.setData(root);
	}
};


function SaveModbusProtocolDisplayUnitConfigTreeData(){
	var ScadaDriverModbusConfigSelectRow= Ext.getCmp("ModbusProtocolDisplayUnitConfigSelectRow_Id").getValue();
	if(ScadaDriverModbusConfigSelectRow!=''){
		var selectedItem=Ext.getCmp("ModbusProtocolDisplayUnitConfigTreeGridPanel_Id").getStore().getAt(ScadaDriverModbusConfigSelectRow);
		
		if(selectedItem.data.classes==2){//选中的是单元
			
			var tabPanel = Ext.getCmp("ModbusProtocolDisplayUnitConfigRightTabPanel_Id");
			var activeId = tabPanel.getActiveTab().id; 
			if(activeId=='ModbusProtocolDisplayUnitPropertiesConfigPanel_Id'){
				var propertiesData = protocolDisplayUnitPropertiesJspreadsheetHelper.sheet.getData();
				var displayUnitProperties={};
				displayUnitProperties.classes=selectedItem.data.classes;
				displayUnitProperties.id=selectedItem.data.id;
				displayUnitProperties.unitCode=selectedItem.data.code;
				displayUnitProperties.unitName=isNotVal(propertiesData[0][2])?propertiesData[0][2]:"";
				displayUnitProperties.acqUnitId=selectedItem.data.acqUnitId;
				displayUnitProperties.acqUnitName=isNotVal(propertiesData[1][2])?propertiesData[1][2]:"";
				
				displayUnitProperties.calculateType = 0;
	            if (propertiesData[2][2] == loginUserLanguageResource.SRPCalculate) {
	            	displayUnitProperties.calculateType = 1;
	            } else if (propertiesData[2][2] == loginUserLanguageResource.PCPCalculate) {
	            	displayUnitProperties.calculateType = 2;
	            }
	            
				displayUnitProperties.sort=isNotVal(propertiesData[3][2])?propertiesData[3][2]:"";
				displayUnitProperties.remark=isNotVal(propertiesData[4][2])?propertiesData[4][2]:"";
				
				var displayUnitSaveData={};
				displayUnitSaveData.updatelist=[];
				displayUnitSaveData.updatelist.push(displayUnitProperties);
				saveDisplayUnitConfigData(displayUnitSaveData,selectedItem.data.protocol,selectedItem.parentNode.data.deviceType);
			}else if(activeId=='ModbusProtocolDisplayUnitItemsConfigTableInfoPanel_Id'){
				grantDisplayAcqItemsPermission();
				grantDisplayCtrlItemsPermission();
			}
		}
	}
};

function saveDisplayUnitConfigData(displayUnitSaveData,protocol,deviceType){
	var protocolList=[];
	var protocolTreeGridPanelSelection= Ext.getCmp("DisplayUnitProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
	if(protocolTreeGridPanelSelection.length>0){
		if(protocolTreeGridPanelSelection[0].data.classes==1){
			protocolList.push(protocolTreeGridPanelSelection[0].data.code);
		}else{
			if(isNotVal(protocolTreeGridPanelSelection[0].data.children)){
				for(var i=0;i<protocolTreeGridPanelSelection[0].data.children.length;i++){
					protocolList.push(protocolTreeGridPanelSelection[0].data.children[i].code);
				}
			}
		}
	}
	protocol=protocolList.join(",");
	
	
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveDisplayUnitHandsontableData',
		success:function(response) {
			rdata=Ext.JSON.decode(response.responseText);
			if (rdata.success) {
            	if(displayUnitSaveData.delidslist!=undefined && displayUnitSaveData.delidslist.length>0){
            		Ext.getCmp("ModbusProtocolDisplayUnitConfigSelectRow_Id").setValue(0);
            		Ext.getCmp("DisplayUnitTreeSelectUnitId_Id").setValue(0);
            		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
            	}else{
            		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
            	}
            	Ext.getCmp("ModbusProtocolDisplayUnitConfigTreeGridPanel_Id").getStore().load();
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
            displayUnitConfigHandsontableHelper.clearContainer();
		},
		params: {
        	data: JSON.stringify(displayUnitSaveData),
        	protocol: protocol,
        	deviceType:deviceType
        }
	});
}

var grantDisplayItemsPermission = function () {
	var DisplayUnitConfigTreeSelectRow= Ext.getCmp("ModbusProtocolDisplayUnitConfigSelectRow_Id").getValue();
	if (protocolDisplayUnitAcqItemsConfigHandsontableHelper == null 
			|| protocolDisplayUnitCtrlItemsConfigHandsontableHelper == null
			|| DisplayUnitConfigTreeSelectRow=='') {
        return false;
    }
	var addUrl = context + '/acquisitionUnitManagerController/grantItemsToDisplayUnitPermission'
	var selectedItem=Ext.getCmp("ModbusProtocolDisplayUnitConfigTreeGridPanel_Id").getStore().getAt(DisplayUnitConfigTreeSelectRow);
	var acqItemsData = protocolDisplayUnitAcqItemsConfigHandsontableHelper.hot.getData();
	var ctrlItemsData = protocolDisplayUnitCtrlItemsConfigHandsontableHelper.hot.getData();
	
	var unitCode = selectedItem.data.code;
    var unitId = selectedItem.data.id;
    var protocol=selectedItem.data.protocol;
    if (!isNotVal(unitCode)) {
        return false
    }
}

var grantDisplayAcqItemsPermission = function () {
    var DisplayUnitConfigTreeSelectRow = Ext.getCmp("ModbusProtocolDisplayUnitConfigSelectRow_Id").getValue();
    if (protocolDisplayUnitAcqItemsConfigJspreadsheetHelper == null 
        || !protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet 
        || DisplayUnitConfigTreeSelectRow == '') {
        return false;
    }
    
    var selectedItem = Ext.getCmp("ModbusProtocolDisplayUnitConfigTreeGridPanel_Id").getStore().getAt(DisplayUnitConfigTreeSelectRow);
    var addUrl = context + '/acquisitionUnitManagerController/grantAcqItemsToDisplayUnitPermission';
    
    var addjson = [];
    var addItemRealtimeSort = [];
    var matrixData = "";
    
    Ext.MessageBox.msgButtons['ok'].text = "<img style=\"border:0;position:absolute;right:50px;top:1px;\"  src=\'" + context + "/images/zh_CN/accept.png'/>&nbsp;&nbsp;&nbsp;" + loginUserLanguageResource.confirm;
    
    var unitCode = selectedItem.data.code;
    var unitId = selectedItem.data.id;
    var protocol = selectedItem.data.protocolCode;
    if (!isNotVal(unitCode)) {
        return false;
    }
    
    // 【核心修改】直接获取完整的对象数组
    var itemsData = protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.getData();
    
    for (var i = 0; i < itemsData.length; i++) {
        var rowData = itemsData[i];
        
        var realtimeDataSign = (rowData.realtimeData == true);
        var historyDataSign = (rowData.historyData == true);
        var itemEnable = (rowData.checked == true);
        
        if (itemEnable || realtimeDataSign || historyDataSign) {
            itemEnable = 1;
            var itemName = rowData.title;
            var itemShowLevel = rowData.showLevel;
            
            var realtimeOverview = rowData.realtimeOverview ? 1 : 0;
            var realtimeOverviewSort = rowData.realtimeOverviewSort;
            var realtimeData = realtimeDataSign ? 1 : 0;
            
            var itemRealtimeSort = rowData.realtimeSort;
            var realtimeColor = rowData.realtimeColor;
            var realtimeBgColor = rowData.realtimeBgColor;
            
            var realtimeCurveConfigStr = "";
            if (isNotVal(rowData.realtimeCurveConfShowValue) && isNotVal(rowData.realtimeCurveConf)) {
                realtimeCurveConfigStr = JSON.stringify(rowData.realtimeCurveConf);
            }
            
            var historyOverview = rowData.historyOverview ? 1 : 0;
            var historyOverviewSort = rowData.historyOverviewSort;
            var historyData = historyDataSign ? 1 : 0;
            
            var itemHistorySort = rowData.historySort;
            var historyColor = rowData.historyColor;
            var historyBgColor = rowData.historyBgColor;
            
            var historyCurveConfigStr = "";
            if (isNotVal(rowData.historyCurveConfShowValue) && isNotVal(rowData.historyCurveConf)) {
                historyCurveConfigStr = JSON.stringify(rowData.historyCurveConf);
            }
            
            var resolutionMode = rowData.resolutionMode;
            var itemAddr = rowData.addr;
            var itemHighLowByte = rowData.highLowByte;
            var bitIndex = rowData.bitIndex;
            
            var type = rowData.type;
            var itemCode = rowData.code;
            var switchingValueShowType = rowData.switchingValueShowType;
            
            if (resolutionMode == loginUserLanguageResource.switchingValue && switchingValueShowType == (loginUserLanguageResource.dataColumn + "/" + loginUserLanguageResource.meaning)) {
                switchingValueShowType = 1;
            } else {
                switchingValueShowType = 0;
            }
            
            addjson.push(itemName);
            addItemRealtimeSort.push(itemRealtimeSort);
            var matrix_value = '0,0,0';
            matrixData += itemName + "##"
                + realtimeOverview + "##"
                + realtimeOverviewSort + "##"
                + realtimeData + "##"
                + itemRealtimeSort + "##"
                + realtimeColor + "##"
                + realtimeBgColor + "##"
                + historyOverview + "##"
                + historyOverviewSort + "##"
                + historyData + "##"
                + itemHistorySort + "##"
                + historyColor + "##"
                + historyBgColor + "##"
                + itemShowLevel + "##"
                + realtimeCurveConfigStr + "##"
                + historyCurveConfigStr + "##"
                + resolutionMode + "##"
                + itemAddr + "##"
                + itemHighLowByte + "##"
                + bitIndex + "##"
                + type + "##"
                + itemCode + "##"
                + switchingValueShowType + "##"
                + matrix_value + "##"
                + itemEnable + "|";
        }
    }

    if (matrixData.length > 0) {
        matrixData = matrixData.substring(0, matrixData.length - 1);
    }
    
    var addparams = "" + addjson.join(",");
    var addRealtimeSortParams = "" + addItemRealtimeSort.join(",");
    var matrixCodes_ = "" + matrixData;
    
    Ext.Ajax.request({
        url: addUrl,
        method: "POST",
        async: false,
        params: {
            protocol: protocol,
            unitId: unitId,
            itemType: 0,
            matrixCodes: matrixCodes_
        },
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            if (result.msg == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            }
            if (result.msg == false) {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>SORRY！" + loginUserLanguageResource.saveFailed + "</font>");
            }
        },
        failure: function () {
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + " </font>】:" + loginUserLanguageResource.contactAdmin);
        }
    });
    return false;
}

var grantDisplayCtrlItemsPermission = function () {
    var DisplayUnitConfigTreeSelectRow = Ext.getCmp("ModbusProtocolDisplayUnitConfigSelectRow_Id").getValue();
    if (protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper == null 
        || !protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.sheet 
        || DisplayUnitConfigTreeSelectRow == '') {
        return false;
    }
    
    var selectedItem = Ext.getCmp("ModbusProtocolDisplayUnitConfigTreeGridPanel_Id").getStore().getAt(DisplayUnitConfigTreeSelectRow);
    var addUrl = context + '/acquisitionUnitManagerController/grantCtrlItemsToDisplayUnitPermission';
    
    var addjson = [];
    var addItemRealtimeSort = [];
    var matrixData = "";
    
    Ext.MessageBox.msgButtons['ok'].text = "<img style=\"border:0;position:absolute;right:50px;top:1px;\"  src=\'" + context + "/images/zh_CN/accept.png'/>&nbsp;&nbsp;&nbsp;" + loginUserLanguageResource.confirm;
    
    var unitCode = selectedItem.data.code;
    var unitId = selectedItem.data.id;
    var protocol = selectedItem.data.protocolCode;
    if (!isNotVal(unitCode)) {
        return false;
    }

    // 【核心修改】直接获取完整的对象数组
    var ctrlItemsData = protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.getData();

    Ext.Array.each(ctrlItemsData, function (rowData, index) {
        var itemEnable = (rowData.checked == true);
        var itemShowLevel = rowData.showLevel;
        var itemRealtimeSort = rowData.realtimeSort;
        
        if (itemEnable || isNotVal(itemShowLevel) || isNotVal(itemRealtimeSort)) {
            itemEnable = itemEnable ? 1 : 0;
            var itemName = rowData.title;
            var resolutionMode = rowData.resolutionMode;
            var itemAddr = rowData.addr;
            var itemHighLowByte = rowData.highLowByte;
            var bitIndex = rowData.bitIndex;
            var switchingValueShowType = rowData.switchingValueShowType;
            
            if (resolutionMode == loginUserLanguageResource.switchingValue && switchingValueShowType == (loginUserLanguageResource.dataColumn + "/" + loginUserLanguageResource.meaning)) {
                switchingValueShowType = 1;
            } else {
                switchingValueShowType = 0;
            }
            
            addjson.push(itemName);
            addItemRealtimeSort.push(itemRealtimeSort);
            var matrix_value = '0,0,0';
            matrixData += itemName + ":"
                + itemRealtimeSort + ":"
                + itemShowLevel + ":"
                + resolutionMode + ":"
                + itemAddr + ":"
                + itemHighLowByte + ":"
                + bitIndex + ":"
                + switchingValueShowType + ":"
                + matrix_value + ":"
                + itemEnable + "|";
        }
    });

    if (matrixData.length > 0) {
        matrixData = matrixData.substring(0, matrixData.length - 1);
    }
    
    var addparams = "" + addjson.join(",");
    var addRealtimeSortParams = "" + addItemRealtimeSort.join(",");
    var matrixCodes_ = "" + matrixData;
    
    Ext.Ajax.request({
        url: addUrl,
        method: "POST",
        async: false,
        params: {
            params: addparams,
            realtimeSorts: addRealtimeSortParams,
            protocol: protocol,
            unitCode: unitCode,
            unitId: unitId,
            itemType: 2,
            matrixCodes: matrixCodes_
        },
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            if (result.msg == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            }
            if (result.msg == false) {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>SORRY！" + loginUserLanguageResource.saveFailed + "</font>");
            }
        },
        failure: function () {
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + " </font>】:" + loginUserLanguageResource.contactAdmin);
        }
    });

    return false;
}

//=====================================================================
//1. 显示单元属性表
//=====================================================================
var ProtocolDisplayUnitPropertiesJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.unitList = [];
	        helper._resizeTimer = null;

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                // 因为第一列是隐藏的，所以减去第二列的 200 宽度和少量余量，剩余全给第三列
	                var valueColWidth = containerWidth -50 - 200 - 5; 
	                if (valueColWidth > 100) instance.setWidth(2, valueColWidth);
	            }, 50);
	        };

	        // 【新增】统一处理灰底黑字
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        var isEditable = (c === 2 && isEdit && helper.classes === 2 && r >= 0 && r <= 4);
	                        
	                        // 字体强制纯黑
	                        el.style.color = '#000000'; 

	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = ''; 
	                        }
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
	                onload: function () {
	                    helper.applyReadOnlyStyles();
	                },
	                worksheets: [{
	                    rowHeaders: false,
	                    data: data,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 1, readOnly: true, align: 'center' },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true, align: 'center' },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.value, 
	                            width: 400, 
	                            align: 'center',
	                            render: function(td, value, x, y, worksheet) {
	                                if (isEdit && helper.classes === 2 && x === 2) {
	                                    var options = null;
	                                    if (y === 1) options = helper.unitList;
	                                    else if (y === 2) options = [loginUserLanguageResource.nothing, loginUserLanguageResource.SRPCalculate, loginUserLanguageResource.PCPCalculate];
	                                    if (options) {
	                                        td.innerHTML = '';
	                                        td.style.padding = '0';
	                                        var select = document.createElement('select');
	                                        select.style.width = '100%'; select.style.height = '100%'; select.style.border = 'none'; select.style.outline = 'none'; select.style.backgroundColor = 'transparent'; select.style.boxSizing = 'border-box'; select.style.fontSize = '13px'; select.style.textAlign = 'center'; select.style.textAlignLast = 'center'; select.style.cursor = 'pointer'; select.style.color = '#000000';
	                                        options.forEach(function(opt) {
	                                            var option = document.createElement('option'); option.value = opt; option.text = opt;
	                                            if (opt === value) option.selected = true;
	                                            select.appendChild(option);
	                                        });
	                                        select.onchange = function() { worksheet.setValueFromCoords(x, y, this.value, true); };
	                                        select.onmousedown = function(e) { e.stopPropagation(); };
	                                        select.onclick = function(e) { e.stopPropagation(); };
	                                        td.appendChild(select);
	                                        return;
	                                    }
	                                }
	                                td.innerHTML = value;
	                            }
	                        }
	                    ],
	                    allowInsertRow: false, allowInsertColumn: false, allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true, contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes !== 2) return { readOnly: true };
	                        if (col === 2) {
	                            if (row === 1 || row === 2) return { readOnly: true }; // 下拉框只读拦截
	                            if (row >= 0 && row <= 4) return { readOnly: false };
	                        }
	                        return { readOnly: true };
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];

	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) {
	                helper.sheet.setData(data);
	                helper.applyReadOnlyStyles(); // 增量更新后重新上色
	            } else {
	                helper.createTable(data);
	            }
	        };

	        // 【新增】销毁方法，供外部全量重建时调用
	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };

	        return helper;
	    }
	};

//=====================================================================
//2. 显示单元 - 采集项配置表
//=====================================================================
var ProtocolDisplayUnitAcqItemsConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        helper._resizeTimer = null;

	        helper.COL = {
	            showTitle: 0, dataSource: 1, unit: 2, showLevel: 3,
	            realtimeData: 4, realtimeSort: 5, realtimeColor: 6, realtimeBgColor: 7, realtimeCurveConfShowValue: 8,
	            historyData: 9, historySort: 10, historyColor: 11, historyBgColor: 12, historyCurveConfShowValue: 13,
	            switchingValueShowType: 14
	        };

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) {
	                return {
	                    checked: row.checked, id: row.id, realtimeOverview: row.realtimeOverview, realtimeOverviewSort: row.realtimeOverviewSort,
	                    historyOverview: row.historyOverview, historyOverviewSort: row.historyOverviewSort,
	                    realtimeCurveConf: row.realtimeCurveConf, historyCurveConf: row.historyCurveConf,
	                    resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte,
	                    bitIndex: row.bitIndex, type: row.type, code: row.code, title: row.title
	                };
	            });
	            return data.map(function (row) {
	                return [
	                    row.showTitle || '', row.dataSource || '', row.unit || '', row.showLevel || '',
	                    row.realtimeData ? 1 : 0, row.realtimeSort || '', row.realtimeColor || '', row.realtimeBgColor || '', row.realtimeCurveConfShowValue || '',
	                    row.historyData ? 1 : 0, row.historySort || '', row.historyColor || '', row.historyBgColor || '', row.historyCurveConfShowValue || '',
	                    row.switchingValueShowType || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            var sheetData = helper.sheet.getData();
	            return sheetData.map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return {
	                    showTitle: row[0], dataSource: row[1], unit: row[2], showLevel: row[3],
	                    realtimeData: row[4] == 1, realtimeSort: row[5], realtimeColor: row[6], realtimeBgColor: row[7], realtimeCurveConfShowValue: row[8],
	                    historyData: row[9] == 1, historySort: row[10], historyColor: row[11], historyBgColor: row[12], historyCurveConfShowValue: row[13],
	                    switchingValueShowType: row[14],
	                    checked: extra.checked, id: extra.id, realtimeOverview: extra.realtimeOverview, realtimeOverviewSort: extra.realtimeOverviewSort,
	                    historyOverview: extra.historyOverview, historyOverviewSort: extra.historyOverviewSort,
	                    realtimeCurveConf: extra.realtimeCurveConf, historyCurveConf: extra.historyCurveConf,
	                    resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
	                    bitIndex: extra.bitIndex, type: extra.type, code: extra.code, title: extra.title
	                };
	            });
	        };

	        helper.getRowData = function (rowIndex) {
	            var d = helper.getData();
	            return d[rowIndex] || {};
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var fixedWidths = 80 + 80 + 80 + 60 + 80 + 80 + 80 + 180 + 100 + 80 + 80 + 80 + 180 + 100;
	                var nameWidth = containerWidth - fixedWidths - 5;
	                instance.setWidth(0, nameWidth > 200 ? nameWidth : 200);
	            }, 50);
	        };

	        // 【修复】保留原版有值显示颜色，无值不显示的渲染逻辑
	        helper.colorRenderer = function (td, value, x, y, worksheet) {
	            if (value && value.length > 0) {
	                td.style.backgroundColor = '#' + value;
	            } else {
	                td.style.backgroundColor = '';
	            }
	        };

	        // 【修复】曲线同理
	        helper.curveRenderer = function (td, value, x, y, worksheet) {
	            if (value && value.split(';').length == 4) {
	                var arr = value.split(';');
	                td.style.backgroundColor = '#' + arr[3];
	            } else {
	                td.style.backgroundColor = '';
	            }
	        };

	        // 【修复】避免覆盖已经上了颜色的单元格
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 15; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        var isEditable = isEdit && helper.classes === 2;
	                        if (c >= 0 && c <= 2) isEditable = false;
	                        if (c === 14 && (helper.extraData[r] || {}).resolutionMode != loginUserLanguageResource.switchingValue) isEditable = false;

	                        el.style.color = '#000000'; 

	                        // 针对特殊列的处理
	                        if (c === 6 || c === 7 || c === 11 || c === 12 || c === 8 || c === 13) {
	                            var val = d[r][c];
	                            if (val != null && val !== '') {
	                                continue; // 有值，保留颜色背景，不覆盖
	                            }
	                        }

	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = ''; 
	                        }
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

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%', columnHeaderHeight: [35, 30],
	                contextMenu: false,
	                oneditionstart: function (worksheet, cell, x, y) {
	                    if (!isEdit || helper.classes !== 2) return false;
	                    if (x >= 0 && x <= 2) return false; 
	                    
	                    var rowData = helper.getRowData(y);
	                    
	                    if (x === 8 || x === 13) { 
	                        var isRealtime = (x === 8);
	                        if (!(isRealtime ? rowData.realtimeData : rowData.historyData)) return false;
	                        var CurveConfigWindow = Ext.create("AP.view.acquisitionUnit.CurveGroupAndPropertiesConfigWindow");
	                        Ext.getCmp("curveConfigSelectedTableType_Id").setValue(0);
	                        Ext.getCmp("curveConfigSelectedRow_Id").setValue(y);
	                        Ext.getCmp("curveConfigSelectedCol_Id").setValue(x); 
	                        var curveConfig = isRealtime ? rowData.realtimeCurveConf : rowData.historyCurveConf;
	                        Ext.getCmp("curveConfigCurveType_Id").setValue(isRealtime ? 1 : 2);
	                        if (isNotVal(curveConfig) && curveConfig.groupId != undefined && curveConfig.groupId != -1) {
	                            Ext.getCmp("curveGroupComb_Id").setValue(curveConfig.groupId);
	                            Ext.getCmp("curveGroupComb_Id").setRawValue(curveConfig.groupName);
	                        }
	                        CurveConfigWindow.show();
	                        var value = 'ff0000';
	                        if (isNotVal(curveConfig)) {
	                            Ext.getCmp("curveConfigSort_Id").setValue(curveConfig.sort);
	                            Ext.getCmp("curveConfigLineWidth_Id").setValue(curveConfig.lineWidth);
	                            Ext.getCmp("curveConfigDashStyleComb_Id").setValue(curveConfig.dashStyle);
	                            Ext.getCmp("curveConfigYAxisOppositeComb_Id").setValue(curveConfig.yAxisOpposite);
	                            Ext.getCmp('curveConfigColor_id').setValue(curveConfig.color);
	                            Ext.getCmp('curveConfigColor_id').inputEl.applyStyles({ background: '#' + curveConfig.color });
	                        } else {
	                            Ext.getCmp('curveConfigColor_id').setValue(value);
	                            Ext.getCmp('curveConfigColor_id').inputEl.applyStyles({ background: '#' + value });
	                        }
	                        return false;
	                    } 
	                    else if (x === 6 || x === 7 || x === 11 || x === 12) { 
	                        var isRealtimeCol = (x === 6 || x === 7);
	                        if (!(isRealtimeCol ? rowData.realtimeData : rowData.historyData)) return false;
	                        var CellColorSelectWindow = Ext.create("AP.view.acquisitionUnit.CellColorSelectWindow");
	                        Ext.getCmp("cellColorSelectedTableType_Id").setValue(231);
	                        Ext.getCmp("cellColorSelectedRow_Id").setValue(y);
	                        Ext.getCmp("cellColorSelectedCol_Id").setValue(x); 
	                        CellColorSelectWindow.show();
	                        var val = worksheet.getData()[y][x];
	                        if (val == null || val == '') val = 'ff0000';
	                        Ext.getCmp('CellColorSelectWindowColor_id').setValue(val);
	                        var BackgroundColor = Ext.getCmp('CellColorSelectWindowColor_id').color;
	                        BackgroundColor.a = 1;
	                        Ext.getCmp('CellColorSelectWindowColor_id').setColor(BackgroundColor);
	                        return false;
	                    } else if (x === 14) {
	                        if (rowData.resolutionMode != loginUserLanguageResource.switchingValue) return false;
	                    }
	                },
	                worksheets: [{
	                    rowHeaders: false,
	                    data: sheetData,
	                    nestedHeaders: [
	                        [
	                            { title: '', colspan: 4 },
	                            { title: loginUserLanguageResource.realtimeMonitoring, colspan: 5 },
	                            { title: loginUserLanguageResource.historyQuery, colspan: 5 },
	                            { title: '', colspan: 1 }
	                        ]
	                    ],
	                    // 【核心修复】将前三列直接写死 readOnly
	                    columns: [
	                        { type: 'text', title: loginUserLanguageResource.name, width: 200, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.dataSource, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.showLevel, width: 80 },
	                        { type: 'checkbox', title: loginUserLanguageResource.dynamicData, width: 60 },
	                        { type: 'text', title: loginUserLanguageResource.columnSort, width: 80 },
	                        { type: 'text', title: loginUserLanguageResource.foregroundColor, width: 80, render: helper.colorRenderer },
	                        { type: 'text', title: loginUserLanguageResource.backgroundColor, width: 80, render: helper.colorRenderer },
	                        { type: 'text', title: loginUserLanguageResource.curveConfig, width: 180, render: helper.curveRenderer },
	                        { type: 'checkbox', title: loginUserLanguageResource.historyData, width: 100 },
	                        { type: 'text', title: loginUserLanguageResource.columnSort, width: 80 },
	                        { type: 'text', title: loginUserLanguageResource.foregroundColor, width: 80, render: helper.colorRenderer },
	                        { type: 'text', title: loginUserLanguageResource.backgroundColor, width: 80, render: helper.colorRenderer },
	                        { type: 'text', title: loginUserLanguageResource.curveConfig, width: 180, render: helper.curveRenderer },
	                        { type: 'dropdown', title: loginUserLanguageResource.showName, width: 100, source: [loginUserLanguageResource.meaning, loginUserLanguageResource.dataColumn + '/' + loginUserLanguageResource.meaning] }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes !== 2) return { readOnly: true };
	                        if (col >= 0 && col <= 2) return { readOnly: true };
	                        
	                        if (col === 14) {
	                            var extra = helper.extraData[row] || {};
	                            if (extra.resolutionMode != loginUserLanguageResource.switchingValue) {
	                                return { readOnly: true };
	                            }
	                        }
	                        return {};
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];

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

//=====================================================================
//3. 显示单元 - 控制项配置表
//=====================================================================
var ProtocolDisplayUnitCtrlItemsConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.extraData = [];
	        helper._resizeTimer = null;

	        helper.COL = { checked: 0, id: 1, showTitle: 2, unit: 3, showLevel: 4, realtimeSort: 5, switchingValueShowType: 6 };

	        helper.to2DArray = function (data) {
	            helper.extraData = data.map(function (row) {
	                return { resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte, bitIndex: row.bitIndex, title: row.title };
	            });
	            return data.map(function (row) {
	                return [
	                    row.checked ? 1 : 0, row.id || '', row.showTitle || '', row.unit || '',
	                    row.showLevel || '', row.realtimeSort || '', row.switchingValueShowType || ''
	                ];
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            var sheetData = helper.sheet.getData();
	            return sheetData.map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                return {
	                    checked: row[0] == 1, id: row[1], showTitle: row[2], unit: row[3],
	                    showLevel: row[4], realtimeSort: row[5], switchingValueShowType: row[6],
	                    resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte, bitIndex: extra.bitIndex, title: extra.title
	                };
	            });
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var fixedWidths = 40 + 50 + 80 + 60 + 60 + 80;
	                var nameWidth = containerWidth - fixedWidths - 5;
	                instance.setWidth(2, nameWidth > 140 ? nameWidth : 140);
	            }, 50);
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 7; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        var isEditable = isEdit && helper.classes === 2;
	                        if (c >= 1 && c <= 3) isEditable = false;
	                        if (c === 6 && (helper.extraData[r] || {}).resolutionMode != loginUserLanguageResource.switchingValue) isEditable = false;

	                        el.style.color = '#000000';

	                        if (!isEditable) {
	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                        } else {
	                            el.style.backgroundColor = ''; 
	                        }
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

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
	                contextMenu: false,
	                oneditionstart: function (worksheet, cell, x, y) {
	                    if (!isEdit || helper.classes !== 2) return false;
	                    if (x >= 1 && x <= 3) return false; 
	                    if (x === 6) {
	                        var extra = helper.extraData[y] || {};
	                        if (extra.resolutionMode != loginUserLanguageResource.switchingValue) return false;
	                    }
	                },
	                worksheets: [{
	                    rowHeaders: false,
	                    data: sheetData,
	                    columns: [
	                        { type: 'checkbox', title: ' ', width: 40 },
	                        // 【核心修复】前三列直接 readOnly
	                        { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.name, width: 140, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.showLevel, width: 60 },
	                        { type: 'text', title: loginUserLanguageResource.columnSort, width: 60 },
	                        { type: 'dropdown', title: loginUserLanguageResource.showName, width: 80, source: [loginUserLanguageResource.meaning, loginUserLanguageResource.dataColumn + '/' + loginUserLanguageResource.meaning] }
	                    ],
	                    defaultRowHeight: 23,
	                    allowInsertRow: false, allowInsertColumn: false, allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes !== 2) return { readOnly: true };
	                        if (col >= 1 && col <= 3) return { readOnly: true };
	                        
	                        if (col === 6) {
	                            var extra = helper.extraData[row] || {};
	                            if (extra.resolutionMode != loginUserLanguageResource.switchingValue) return { readOnly: true };
	                        }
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