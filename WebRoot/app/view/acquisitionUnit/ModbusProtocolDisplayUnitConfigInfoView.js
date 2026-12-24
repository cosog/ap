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
                        // 动态数据在第 5 列，历史数据在第 10 列
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(5, i, 1, true);
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(10, i, 1, true);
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
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(5, i, 0, true);
                        protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.sheet.setValueFromCoords(10, i, 0, true);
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
		url:context + '/acquisitionUnitManagerController/saveDisplayUnitTableData',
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
		},
		params: {
        	data: JSON.stringify(displayUnitSaveData),
        	protocol: protocol,
        	deviceType:deviceType
        }
	});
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
//1. 显示单元属性表（Jspreadsheet CE v5）
//=====================================================================
var ProtocolDisplayUnitPropertiesJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.unitList = [];
        helper.unitIdNameList = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.toRows = function (data) {
            return (data || []).map(function (row) {
                row = row || {};
                if (Array.isArray(row)) {
                    return [
                        row[0] !== null && row[0] !== undefined ? row[0] : '',
                        row[1] !== null && row[1] !== undefined ? row[1] : '',
                        row[2] !== null && row[2] !== undefined ? row[2] : ''
                    ];
                }
                return [
                    row.id !== null && row.id !== undefined ? row.id : '',
                    row.title !== null && row.title !== undefined ? row.title : '',
                    row.value !== null && row.value !== undefined ? row.value : ''
                ];
            });
        };

        helper.readEditFlag = function () {
            try {
                return parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue(), 10) === 1;
            } catch (e) {
                return false;
            }
        };

        helper.isEditMode = function () {
            return helper.readEditFlag() && helper.classes == 2;
        };

        helper.isCellEditableText = function (x, y) {
            return helper.isEditMode() && x === 2 && (y === 0 || y === 3 || y === 4);
        };

        helper.isCellSelect = function (x, y) {
            return helper.isEditMode() && x === 2 && (y === 1 || y === 2);
        };

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                // 第0列为隐藏列不占宽；第1列固定200，剩余宽度给第2列（最小100）
                var valueColWidth = containerWidth - 200 - 5;
                instance.setWidth(2, valueColWidth > 100 ? valueColWidth : 100);
            }, 50);
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                helper._styleTimer = null;
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < 3; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        if (c !== 0) {
                            td.style.whiteSpace = 'nowrap';
                            td.style.overflow = 'hidden';
                            td.style.textOverflow = 'ellipsis';
                        }
                        var editable = helper.isCellEditableText(c, r);
                        var selectable = helper.isCellSelect(c, r);
                        var bg = (editable || selectable) ? '#ffffff' : 'rgb(245,245,245)';
                        td.style.setProperty('background-color', bg, 'important');
                        if (editable) {
                            if (td.classList) td.classList.remove('readonly');
                            td.ondblclick = null;
                        } else {
                            if (td.classList) td.classList.add('readonly');
                            td.ondblclick = function (e) {
                                e = e || window.event;
                                if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                if (e.preventDefault) e.preventDefault();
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
            var R = loginUserLanguageResource;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!helper.isEditMode()) return oldValue;
                    if (x !== 2 || y < 0 || y > 4) return oldValue;
                    if (y === 0) {
                        if (value === null || value === undefined || ('' + value).replace(/^\s+|\s+$/g, '') === '') return oldValue;
                    } else if (y === 1) {
                        if (value === null || value === undefined || ('' + value) === '') return oldValue;
                        var list = helper.unitList || [];
                        if (list.length > 0) {
                            var matched = false;
                            for (var i = 0; i < list.length; i++) {
                                if (('' + list[i]) === ('' + value)) { matched = true; break; }
                            }
                            if (!matched) return oldValue;
                        }
                    } else if (y === 2) {
                        var opts = [R.nothing, R.SRPCalculate, R.PCPCalculate];
                        if (opts.indexOf('' + value) < 0) return oldValue;
                    } else if (y === 3) {
                        if (!(value === '' || value === null || value === undefined || !isNaN(value))) return oldValue;
                    }
                },
                worksheets: [{
                    data: helper.toRows(data),
                    columns: [
                        { type: 'hidden', title: R.idx, width: 1, readOnly: true, align: 'center' },
                        { type: 'text', title: R.variable, width: 200, readOnly: true, align: 'center' },
                        {
                            type: 'text',
                            title: R.value,
                            width: 400,
                            align: 'center',
                            render: function (td, value, x, y, worksheet) {
                                if (helper.isCellSelect(x, y)) {
                                    var options = (y === 1) ? (helper.unitList || []) : [R.nothing, R.SRPCalculate, R.PCPCalculate];
                                    options = (options || []).slice();
                                    if (value !== null && value !== undefined && value !== '') {
                                        var found = false;
                                        for (var k = 0; k < options.length; k++) {
                                            if (('' + options[k]) === ('' + value)) { found = true; break; }
                                        }
                                        if (!found) options.unshift(value);
                                    }
                                    td.innerHTML = '';
                                    td.style.padding = '0';
                                    td.style.textAlign = 'center';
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
                                    for (var oi = 0; oi < options.length; oi++) {
                                        var option = document.createElement('option');
                                        option.value = options[oi];
                                        option.text = options[oi];
                                        if (('' + options[oi]) === ('' + value)) option.selected = true;
                                        select.appendChild(option);
                                    }
                                    select.onchange = function () {
                                        worksheet.setValueFromCoords(x, y, this.value, true);
                                    };
                                    select.onmousedown = function (e) { e.stopPropagation(); };
                                    select.onclick = function (e) { e.stopPropagation(); };
                                    select.ondblclick = function (e) {
                                        if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                        if (e.preventDefault) e.preventDefault();
                                        return false;
                                    };
                                    td.appendChild(select);
                                    return;
                                }
                                td.style.padding = '';
                                td.textContent = (value === null || value === undefined) ? '' : value;
                            }
                        }
                    ],
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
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
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };

        return helper;
    }
};

//=====================================================================
//2. 显示单元 - 采集项配置表（15 列，未展示字段存 extraData）
//=====================================================================
var ProtocolDisplayUnitAcqItemsConfigJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.extraData = [];
        helper._isEdit = false;
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.COL = {
            idx: 0, showTitle: 1, dataSource: 2, unit: 3, showLevel: 4,
            realtimeData: 5, realtimeSort: 6, realtimeColor: 7, realtimeBgColor: 8, realtimeCurveConfShowValue: 9,
            historyData: 10, historySort: 11, historyColor: 12, historyBgColor: 13, historyCurveConfShowValue: 14,
            switchingValueShowType: 15
        };

        helper.val = function (v) {
            return (v === null || v === undefined) ? '' : v;
        };
        helper.isTruthy = function (v) {
            return v === true || v === 1 || v === '1' || v === 'true';
        };
        helper.readEditFlag = function () {
            try {
                return parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue(), 10) === 1;
            } catch (e) {
                return false;
            }
        };
        helper.isEditMode = function () {
            return helper.readEditFlag() && helper.classes == 2;
        };

        helper.to2DArray = function (data) {
            data = data || [];
            helper.extraData = data.map(function (row) {
                row = row || {};
                return {
                    checked: row.checked, id: row.id,
                    realtimeOverview: row.realtimeOverview, realtimeOverviewSort: row.realtimeOverviewSort,
                    historyOverview: row.historyOverview, historyOverviewSort: row.historyOverviewSort,
                    realtimeCurveConf: row.realtimeCurveConf, historyCurveConf: row.historyCurveConf,
                    resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte,
                    bitIndex: row.bitIndex, type: row.type, code: row.code, title: row.title
                };
            });
            return data.map(function (row) {
                row = row || {};
                return [
                    helper.val(row.id),
                    helper.val(row.showTitle), helper.val(row.dataSource), helper.val(row.unit), helper.val(row.showLevel),
                    row.realtimeData ? 1 : 0, helper.val(row.realtimeSort), helper.val(row.realtimeColor), helper.val(row.realtimeBgColor), helper.val(row.realtimeCurveConfShowValue),
                    row.historyData ? 1 : 0, helper.val(row.historySort), helper.val(row.historyColor), helper.val(row.historyBgColor), helper.val(row.historyCurveConfShowValue),
                    helper.val(row.switchingValueShowType)
                ];
            });
        };

        helper.getData = function () {
            if (!helper.sheet) return [];
            var sheetData = helper.sheet.getData();
            return sheetData.map(function (row, i) {
                var extra = helper.extraData[i] || {};
                return {
                    idx: row[0], showTitle: row[1], dataSource: row[2], unit: row[3], showLevel: row[4],
                    realtimeData: helper.isTruthy(row[5]), realtimeSort: row[6], realtimeColor: row[7], realtimeBgColor: row[8], realtimeCurveConfShowValue: row[9],
                    historyData: helper.isTruthy(row[10]), historySort: row[11], historyColor: row[12], historyBgColor: row[13], historyCurveConfShowValue: row[14],
                    switchingValueShowType: row[15],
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
                var fixedWidths = 50 + 80 + 80 + 80 + 60 + 80 + 80 + 80 + 180 + 100 + 80 + 80 + 80 + 180 + 100;
                var nameWidth = containerWidth - fixedWidths - 5;
                instance.setWidth(1, nameWidth > 200 ? nameWidth : 200);
            }, 50);
        };

        helper.applyCellBackground = function (td, x, y, worksheet) {
            if (!td) return;
            var editable = false;
            try {
                var ws = worksheet || helper.sheet;
                var data = (ws && typeof ws.getData === 'function') ? ws.getData() : [];
                editable = helper.isCellEditable(x, y, data[y] || []);
            } catch (e) {}
            td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
        };

        helper.colorRenderer = function (td, value, x, y, worksheet) {
            var s = (value === null || value === undefined) ? '' : ('' + value);
            if (s.length > 0) {
                td.style.setProperty('background-color', '#' + s, 'important');
            } else {
                helper.applyCellBackground(td, x, y, worksheet);
            }
        };

        helper.curveRenderer = function (td, value, x, y, worksheet) {
            var s = (value === null || value === undefined) ? '' : ('' + value);
            var arr = s.split(';');
            if (s !== '' && arr.length === 4) {
                td.style.setProperty('background-color', '#' + arr[3], 'important');
            } else {
                helper.applyCellBackground(td, x, y, worksheet);
            }
        };

        helper.isCellEditable = function (x, y, row) {
            if (!helper.isEditMode()) return false;
            row = row || [];
            var resolutionMode = (helper.extraData[y] || {}).resolutionMode;
            if (x === 4 || x === 5 || x === 10) return true;
            if (x === 6 || x === 7 || x === 8 || x === 9) return helper.isTruthy(row[5]);
            if (x === 11 || x === 12 || x === 13 || x === 14) return helper.isTruthy(row[10]);
            if (x === 15) return resolutionMode == loginUserLanguageResource.switchingValue;
            return false;
        };

        helper.buildColumns = function () {
            var R = loginUserLanguageResource;
            var canEdit = helper.isEditMode();
            var readOnly = !canEdit;
            return [
                { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                { type: 'text', title: R.name, width: 200, readOnly: true, align: 'center' },
                { type: 'text', title: R.dataSource, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.showLevel, width: 80, readOnly: true, align: 'center' },
                { type: 'checkbox', title: R.dynamicData, width: 60, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.columnSort, width: 80, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.foregroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.backgroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.curveConfig, width: 180, readOnly: readOnly, align: 'center', render: helper.curveRenderer },
                { type: 'checkbox', title: R.historyData, width: 100, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.columnSort, width: 80, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.foregroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.backgroundColor, width: 80, readOnly: readOnly, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.curveConfig, width: 180, readOnly: readOnly, align: 'center', render: helper.curveRenderer },
                { type: 'dropdown', title: R.showName, width: 100, readOnly: readOnly, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
            ];
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                helper._styleTimer = null;
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                for (var r = 0; r < rows.length; r++) {
                    var row = rows[r] || [];
                    for (var c = 0; c < 16; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';

                        var editable = helper.isCellEditable(c, r, row);
                        var isSpecial = (c === 7 || c === 8 || c === 12 || c === 13 || c === 9 || c === 14);
                        var val = row[c];
                        var hasSpecialBg = isSpecial && val !== null && val !== undefined && val !== '';
                        if (!hasSpecialBg) {
                            td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                        }
                        var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                        if (chk) chk.disabled = !editable;

                        if (editable) {
                            if (td.classList) td.classList.remove('readonly');
                            td.ondblclick = null;
                            if (isSpecial) {
                                (function (col, rowIndex) {
                                    td.ondblclick = function (e) {
                                        e = e || window.event;
                                        if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                        if (e.preventDefault) e.preventDefault();
                                        var rowData = helper.getRowData(rowIndex);
                                        if (col === 9 || col === 14) {
                                            var isRealtime = (col === 9);
                                            if (!(isRealtime ? rowData.realtimeData : rowData.historyData)) return false;
                                            var CurveConfigWindow = Ext.create("AP.view.acquisitionUnit.CurveGroupAndPropertiesConfigWindow");
                                            Ext.getCmp("curveConfigSelectedTableType_Id").setValue(0);
                                            Ext.getCmp("curveConfigSelectedRow_Id").setValue(rowIndex);
                                            Ext.getCmp("curveConfigSelectedCol_Id").setValue(col);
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
                                        } else {
                                            var isRealtimeCol = (col === 7 || col === 8);
                                            if (!(isRealtimeCol ? rowData.realtimeData : rowData.historyData)) return false;
                                            var CellColorSelectWindow = Ext.create("AP.view.acquisitionUnit.CellColorSelectWindow");
                                            Ext.getCmp("cellColorSelectedTableType_Id").setValue(231);
                                            Ext.getCmp("cellColorSelectedRow_Id").setValue(rowIndex);
                                            Ext.getCmp("cellColorSelectedCol_Id").setValue(col);
                                            CellColorSelectWindow.show();
                                            var data = helper.sheet ? helper.sheet.getData() : [];
                                            var val = (data[rowIndex] || [])[col];
                                            if (val == null || val == '') val = 'ff0000';
                                            Ext.getCmp('CellColorSelectWindowColor_id').setValue(val);
                                            var BackgroundColor = Ext.getCmp('CellColorSelectWindowColor_id').color;
                                            BackgroundColor.a = 1;
                                            Ext.getCmp('CellColorSelectWindowColor_id').setColor(BackgroundColor);
                                        }
                                        return false;
                                    };
                                })(c, r);
                            }
                        } else {
                            if (td.classList) td.classList.add('readonly');
                            td.ondblclick = function (e) {
                                e = e || window.event;
                                if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                if (e.preventDefault) e.preventDefault();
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
            var R = loginUserLanguageResource;
            helper._isEdit = helper.readEditFlag();
            var sheetData = helper.to2DArray(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!helper.isEditMode()) return oldValue;
                    var row = instance.options.data[y] || [];
                    if (x === 5 || x === 10) return;
                    if (x === 4) return;
                    if (x === 6 || x === 7 || x === 8 || x === 9) {
                        if (!helper.isTruthy(row[5])) return oldValue;
                        return;
                    }
                    if (x === 11 || x === 12 || x === 13 || x === 14) {
                        if (!helper.isTruthy(row[10])) return oldValue;
                        return;
                    }
                    if (x === 15) {
                        var resolutionMode = (helper.extraData[y] || {}).resolutionMode;
                        if (resolutionMode != R.switchingValue) return oldValue;
                        var allowed = [R.meaning, R.dataColumn + '/' + R.meaning];
                        if (allowed.indexOf('' + value) < 0) return oldValue;
                        return;
                    }
                    return oldValue;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    x = parseInt(x, 10);
                    if (x === 5 || x === 10) helper.applyStyles();
                },
                onsort: function (instance, column, order, rows) {
                    if (!rows || !helper.extraData) return;
                    var next = [];
                    for (var i = 0; i < rows.length; i++) next.push(helper.extraData[rows[i]]);
                    helper.extraData = next;
                    helper.applyStyles();
                },
                worksheets: [{
                    data: sheetData,
                    columns: helper.buildColumns(),
                    nestedHeaders: [[
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: '', colspan: 1 },
                        { title: R.realtimeMonitoring, colspan: 5 },
                        { title: R.historyQuery, colspan: 5 },
                        { title: '', colspan: 1 }
                    ]],
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: true,
                    columnResize: true,
                    rowResize: true
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function (data) {
            if (helper.sheet) {
                helper._isEdit = helper.readEditFlag();
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };

        return helper;
    }
};

//=====================================================================
//3. 显示单元 - 控制项配置表（7 列，未展示字段存 extraData）
//=====================================================================
var ProtocolDisplayUnitCtrlItemsConfigJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.classes = null;
        helper.extraData = [];
        helper._isEdit = false;
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.COL = { checked: 0, id: 1, showTitle: 2, unit: 3, showLevel: 4, realtimeSort: 5, switchingValueShowType: 6 };

        helper.val = function (v) {
            return (v === null || v === undefined) ? '' : v;
        };
        helper.isTruthy = function (v) {
            return v === true || v === 1 || v === '1' || v === 'true';
        };
        helper.readEditFlag = function () {
            try {
                return parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue(), 10) === 1;
            } catch (e) {
                return false;
            }
        };
        helper.isEditMode = function () {
            return helper.readEditFlag() && helper.classes == 2;
        };

        helper.to2DArray = function (data) {
            data = data || [];
            helper.extraData = data.map(function (row) {
                row = row || {};
                return { resolutionMode: row.resolutionMode, addr: row.addr, highLowByte: row.highLowByte, bitIndex: row.bitIndex, title: row.title };
            });
            return data.map(function (row) {
                row = row || {};
                return [
                    row.checked ? 1 : 0, helper.val(row.id), helper.val(row.showTitle), helper.val(row.unit),
                    helper.val(row.showLevel), helper.val(row.realtimeSort), helper.val(row.switchingValueShowType)
                ];
            });
        };

        helper.getData = function () {
            if (!helper.sheet) return [];
            var sheetData = helper.sheet.getData();
            return sheetData.map(function (row, i) {
                var extra = helper.extraData[i] || {};
                return {
                    checked: helper.isTruthy(row[0]), id: row[1], showTitle: row[2], unit: row[3],
                    showLevel: row[4], realtimeSort: row[5], switchingValueShowType: row[6],
                    resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
                    bitIndex: extra.bitIndex, title: extra.title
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
                var fixedWidths = 40 + 50 + 80 + 60 + 60 + 80;
                var nameWidth = containerWidth - fixedWidths - 5;
                instance.setWidth(2, nameWidth > 140 ? nameWidth : 140);
            }, 50);
        };

        helper.isCellEditable = function (x, y) {
            if (!helper.isEditMode()) return false;
            if (x === 0 || x === 4 || x === 5) return true;
            if (x === 6) {
                var extra = helper.extraData[y] || {};
                return extra.resolutionMode == loginUserLanguageResource.switchingValue;
            }
            return false;
        };

        helper.buildColumns = function () {
            var R = loginUserLanguageResource;
            var canEdit = helper.isEditMode();
            var readOnly = !canEdit;
            return [
                { type: 'checkbox', title: ' ', width: 40, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                { type: 'text', title: R.name, width: 140, readOnly: true, align: 'center' },
                { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.showLevel, width: 60, readOnly: readOnly, align: 'center' },
                { type: 'text', title: R.columnSort, width: 60, readOnly: readOnly, align: 'center' },
                { type: 'dropdown', title: R.showName, width: 80, readOnly: readOnly, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
            ];
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                helper._styleTimer = null;
                if (!helper.sheet) return;
                var rows = helper.sheet.getData();
                for (var r = 0; r < rows.length; r++) {
                    for (var c = 0; c < 7; c++) {
                        var td = helper.sheet.getCell(c, r);
                        if (!td) continue;
                        td.style.setProperty('color', '#000000', 'important');
                        td.style.textAlign = 'center';
                        td.style.whiteSpace = 'nowrap';
                        td.style.overflow = 'hidden';
                        td.style.textOverflow = 'ellipsis';
                        var editable = helper.isCellEditable(c, r);
                        td.style.setProperty('background-color', editable ? '#ffffff' : 'rgb(245,245,245)', 'important');
                        var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                        if (chk) chk.disabled = !editable;
                        if (editable) {
                            if (td.classList) td.classList.remove('readonly');
                            td.ondblclick = null;
                        } else {
                            if (td.classList) td.classList.add('readonly');
                            td.ondblclick = function (e) {
                                e = e || window.event;
                                if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                                if (e.preventDefault) e.preventDefault();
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
            var R = loginUserLanguageResource;
            helper._isEdit = helper.readEditFlag();
            var sheetData = helper.to2DArray(data);

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    helper.sheet = worksheets[0];
                    if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
                    helper.applyStyles();
                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
                },
                // CE v5 的 onbeforechange 返回值会被当作新值写回：非法时返回旧值还原，合法时不返回值
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
                    if (oldValue === null || oldValue === undefined) oldValue = '';
                    if (!helper.isEditMode()) return oldValue;
                    if (x === 0 || x === 4 || x === 5) return;
                    if (x === 6) {
                        var extra = helper.extraData[y] || {};
                        if (extra.resolutionMode != R.switchingValue) return oldValue;
                        var allowed = [R.meaning, R.dataColumn + '/' + R.meaning];
                        if (allowed.indexOf('' + value) < 0) return oldValue;
                        return;
                    }
                    return oldValue;
                },
                onsort: function (instance, column, order, rows) {
                    if (!rows || !helper.extraData) return;
                    var next = [];
                    for (var i = 0; i < rows.length; i++) next.push(helper.extraData[rows[i]]);
                    helper.extraData = next;
                    helper.applyStyles();
                },
                worksheets: [{
                    data: sheetData,
                    columns: helper.buildColumns(),
                    defaultRowHeight: 23,
                    allowInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: true,
                    columnResize: true,
                    rowResize: true
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            helper.applyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.setData = function (data) {
            if (helper.sheet) {
                helper._isEdit = helper.readEditFlag();
                helper.sheet.setData(helper.to2DArray(data));
                helper.applyStyles();
            } else {
                helper.createTable(data);
            }
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper.sheet) {
                jspreadsheet.destroy(helper.sheet);
                helper.sheet = null;
            }
        };

        return helper;
    }
};
