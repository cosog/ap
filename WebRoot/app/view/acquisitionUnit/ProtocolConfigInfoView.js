var loginUserProtocolConfigModuleRight=getRoleModuleRight('DriverManagement');

// 以下表格Helper变量在各子模块中另有同名声明，此处保留作为兜底：子模块按需加载前变量仍已定义，避免关闭时销毁逻辑引用未定义变量
//协议配置
var protocolItemsConfigJspreadsheetHelper=null;
var protocolPropertiesJspreadsheetHelper=null;
var protocolItemsMeaningConfigJspreadsheetHelper=null;
var protocolExtendedFieldConfigJspreadsheetHelper=null;
var protocolSwitchingValueBitStatusConfigJspreadsheetHelper=null;

var protocolExtendedFieldHighLowByteConfigJspreadsheetHelper=null;
var protocolExtendedFieldMeaningConfigJspreadsheetHelper=null;
var protocolExtendedFieldSwitchingValueBitStatusConfigJspreadsheetHelper=null;

//采控单元
var protocolAcqUnitConfigItemsJspreadsheetHelper=null;
var protocolConfigAcqUnitPropertiesJspreadsheetHelper=null;

//报警单元
var protocolConfigAlarmUnitPropertiesJspreadsheetHelper=null;
var protocolAlarmUnitConfigNumItemsJspreadsheetHelper=null;
var protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper=null;
var protocolAlarmUnitConfigEnumItemsJspreadsheetHelper=null;
var protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper=null;
var protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper=null;
var protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper=null;

//显示单元
var protocolDisplayUnitAcqItemsConfigJspreadsheetHelper=null;
var protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper=null;
var protocolDisplayUnitPropertiesJspreadsheetHelper=null;

//报表单元
var protocolReportUnitPropertiesJspreadsheetHelper = null;
var singleWellRangeReportTemplateJspreadsheetHelper = null;
var singleWellRangeReportTemplateContentJspreadsheetHelper = null;
var productionReportTemplateJspreadsheetHelper = null;
var productionReportTemplateContentJspreadsheetHelper = null;
var singleWellDailyReportTemplateJspreadsheetHelper = null;
var singleWellDailyReportContentJspreadsheetHelper = null;
var hydrologicalWellDailyReportTemplateJspreadsheetHelper=null;
var hydrologicalWellDailyReportContentJspreadsheetHelper=null;

var singleWellRangeClasses2ReportTemplateJspreadsheetHelper=null;
var singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper=null;
var productionReportTemplateClasses2JspreadsheetHelper=null;
var productionReportTemplateClasses2ContentJspreadsheetHelper=null;

//采控实例
var protocolConfigInstancePropertiesJspreadsheetHelper=null;

//显示实例
var protocolDisplayInstancePropertiesJspreadsheetHelper=null;

//报警实例
var protocolAlarmInstancePropertiesJspreadsheetHelper=null;

//报表实例
var protocolReportInstancePropertiesJspreadsheetHelper=null;

Ext.define('AP.view.acquisitionUnit.ProtocolConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.protocolConfigInfoView',
    layout: "fit",
    id:'protocolConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	var ModbusProtocolConfigInfoView = Ext.create('AP.view.acquisitionUnit.ModbusProtocolConfigInfoView');
        Ext.create('AP.store.acquisitionUnit.ProtocolConfigDeviceTypeTreeInfoStore');
    	Ext.apply(me, {
    		layout: "border",
    		tbar:[{
            	id: 'ProtocolConfigModuleViewFlag',
            	xtype: 'textfield',
                value: loginUserProtocolConfigModuleRight.viewFlag,
                hidden: true
             },{
            	id: 'ProtocolConfigModuleEditFlag',
            	xtype: 'textfield',
                value: loginUserProtocolConfigModuleRight.editFlag,
                hidden: true
             },{
            	id: 'ProtocolConfigModuleControlFlag',
            	xtype: 'textfield',
                value: loginUserProtocolConfigModuleRight.controlFlag,
                hidden: true
            }],
    		items: [{
            	border: true,
            	region: 'west',
            	width:'15%',
                layout: "border",
                border: true,
                header: false,
                collapsible: true,
                split: true,
                collapseDirection: 'left',
                hideMode:'offsets',
                items: [{
                	region: 'center',
                	title:loginUserLanguageResource.deviceType,
                	layout: 'fit',
                	id:"ProtocolConfigTabTreePanel_Id"
                },{
                	region: 'south',
                	height:'42%',
                	title:loginUserLanguageResource.tabProperties,
                	hidden:true,
                	collapsible: true,
                    split: true,
                	layout: 'fit',
                    html:'<div class="ProtocolConfigTabPropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolConfigTabPropertiesTableInfoDiv_id"></div></div>',
                    listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	
                        }
                    }
                }]
            },{
            	region: 'center',
            	header: false,
    			xtype: 'tabpanel',
                id:"ScadaDriverConfigTabPanel_Id",
                activeTab: 0,
                border: false,
                tabPosition: 'bottom',
                items: [{
                	title:loginUserLanguageResource.protocolConfig,
                	id:"ScadaDriverModbusProtocolConfigTabPanel_Id",
                	items: [ModbusProtocolConfigInfoView],
    				layout: "fit",
    				iconCls: 'check1',
    				border: false
                },{
                	title:loginUserLanguageResource.unitConfig,
                	id:'ScadaDriverModbusUnitConfigTabPanel_Id',
//                	items: [ModbusProtocolUnitConfigInfoView],
    				layout: "fit",
    				border: false
                },{
                	title:loginUserLanguageResource.instanceConfig,
                	id:'ScadaDriverModbusInstanceConfigTabPanel_Id',
//                	items: [ModbusProtocolInstanceConfigInfoView],
    				layout: "fit",
    				border: false
                }],
                listeners: {
                	beforetabchange ( tabPanel, newCard, oldCard, eOpts ) {
                		if(oldCard!=undefined){
                			oldCard.setIconCls(null);
                	    }
                	    if(newCard!=undefined){
                	    	newCard.setIconCls('check1');		
                	    	if(newCard.id=="ScadaDriverModbusUnitConfigTabPanel_Id"){
            					var ModbusProtocolUnitConfigInfoView=Ext.getCmp("modbusProtocolUnitConfigInfoViewId");
            					if(!isNotVal(ModbusProtocolUnitConfigInfoView)){
            						ModbusProtocolUnitConfigInfoView = Ext.create('AP.view.acquisitionUnit.ModbusProtocolUnitConfigInfoView');
            						Ext.getCmp("ScadaDriverModbusUnitConfigTabPanel_Id").add(ModbusProtocolUnitConfigInfoView);
            					}
            				}else if(newCard.id=="ScadaDriverModbusInstanceConfigTabPanel_Id"){
            					var ModbusProtocolInstanceConfigInfoView=Ext.getCmp("modbusProtocolInstanceConfigInfoViewId");
            					if(!isNotVal(ModbusProtocolInstanceConfigInfoView)){
            						ModbusProtocolInstanceConfigInfoView = Ext.create('AP.view.acquisitionUnit.ModbusProtocolInstanceConfigInfoView');
            						Ext.getCmp("ScadaDriverModbusInstanceConfigTabPanel_Id").add(ModbusProtocolInstanceConfigInfoView);
            					}
            				}
                	    }
        			},
        			tabchange: function (tabPanel, newCard, oldCard, obj) {
                    	if(newCard.id=="ScadaDriverModbusProtocolConfigTabPanel_Id"){
                    		Ext.getCmp("ModbusProtocolAddrMappingConfigSelectRow_Id").setValue(0);
                    		Ext.getCmp("ModbusProtocolAddrMappingItemsSelectRow_Id").setValue(0);
                    		Ext.getCmp("ModbusProtocolAddrMappingConfigSelectProtocolId_Id").setValue(0);
                    		
                    		var treeGridPanel = Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id");
                            if (isNotVal(treeGridPanel)) {
                            	treeGridPanel.getStore().load();
                            }else{
                            	Ext.create('AP.store.acquisitionUnit.ModbusProtocolTreeInfoStore');
                            }
                    	}else if(newCard.id=="ScadaDriverModbusUnitConfigTabPanel_Id"){
                    		Ext.getCmp("UnitConfigProtocolSelectCode_Id").setValue('');
                    		var activeId = Ext.getCmp("ModbusProtocolUnitConfigTabPanel_Id").getActiveTab().id;
                    		if(activeId=="ModbusProtocolAcqUnitConfigTabPanel_Id"){
                    			Ext.getCmp("ModbusProtocolAcqUnitProtocolSelectRow_Id").setValue(0);
                    			var treePanel=Ext.getCmp("AcqUnitProtocolTreeGridPanel_Id");
                        		if(isNotVal(treePanel)){
                        			treePanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAcqUnitProtocolTreeInfoStore');
                        		}
                        	}else if(activeId=="ModbusProtocolAlarmUnitConfigTabPanel_Id"){
                        		Ext.getCmp("ModbusProtocolAlarmUnitProtocolSelectRow_Id").setValue(0);
                        		var treePanel=Ext.getCmp("AlarmUnitProtocolTreeGridPanel_Id");
                        		if(isNotVal(treePanel)){
                        			treePanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitProtocolTreeInfoStore');
                        		}
                        	}else if(activeId=="ModbusProtocolDisplayUnitConfigTabPanel_Id"){
                        		Ext.getCmp("ModbusProtocolDisplayUnitProtocolSelectRow_Id").setValue(0);
                        		var treePanel=Ext.getCmp("DisplayUnitProtocolTreeGridPanel_Id");
                        		if(isNotVal(treePanel)){
                        			treePanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolDisplayUnitProtocolTreeInfoStore');
                        		}
                        	}else if(activeId=="ModbusProtocolReportUnitConfigTabPanel_Id"){
                        		Ext.getCmp("ModbusProtocolReportUnitConfigSelectRow_Id").setValue(0);
                        		Ext.getCmp("ReportUnitTreeSelectUnitId_Id").setValue(0);
                        		var treeGridPanel = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id");
                                if (isNotVal(treeGridPanel)) {
                                	treeGridPanel.getStore().load();
                                }else{
                                	Ext.create('AP.store.acquisitionUnit.ModbusProtocolReportUnitTreeInfoStore');
                                }
                        	}
                    	}else if(newCard.id=="ScadaDriverModbusInstanceConfigTabPanel_Id"){
                    		Ext.getCmp("InstanceConfigProtocolSelectCode_Id").setValue('');
                    		var activeId = Ext.getCmp("ModbusProtocolInstanceConfigTabPanel_Id").getActiveTab().id;
                    		if(activeId=="ModbusProtocolAcqInstanceConfigTabPanel_Id"){
                    			Ext.getCmp("ModbusProtocolAcqInstanceProtocolSelectRow_Id").setValue(0);
                            	var treePanel=Ext.getCmp("AcqInstanceProtocolTreeGridPanel_Id");
                        		if(isNotVal(treePanel)){
                        			treePanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAcqInstanceProtocolTreeInfoStore');
                        		}
                        	}else if(activeId=="ModbusProtocolDisplayInstanceConfigTabPanel_Id"){
                        		Ext.getCmp("ModbusProtocolDisplayInstanceProtocolSelectRow_Id").setValue(0);
                        		var treePanel=Ext.getCmp("DisplayInstanceProtocolTreeGridPanel_Id");
                        		if(isNotVal(treePanel)){
                        			treePanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolDisplayInstanceProtocolTreeInfoStore');
                        		}
                        	}else if(activeId=="ModbusProtocolAlarmInstanceConfigTabPanel_Id"){
                        		Ext.getCmp("ModbusProtocolAlarmInstanceProtocolSelectRow_Id").setValue(0);
                        		var treePanel=Ext.getCmp("AlarmInstanceProtocolTreeGridPanel_Id");
                        		if(isNotVal(treePanel)){
                        			treePanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmInstanceProtocolTreeInfoStore');
                        		}
                        	}else if(newCard.id=="ModbusProtocolReportInstanceConfigTabPanel_Id"){
                        		Ext.getCmp("ModbusProtocolReportInstanceTreeSelectRow_Id").setValue(0);
                        		Ext.getCmp("ReportInstanceTreeSelectInstanceId_Id").setValue(0);
                        		var gridPanel=Ext.getCmp("ModbusProtocolReportInstanceConfigTreeGridPanel_Id");
                        		if(isNotVal(gridPanel)){
                        			gridPanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolReportInstanceTreeInfoStore');
                        		}
                        	}else if(activeId=="ModbusProtocolSMSInstanceConfigTabPanel_Id"){
                        		var gridPanel=Ext.getCmp("ModbusProtocolSMSInstanceGridPanel_Id");
                        		if(isNotVal(gridPanel)){
                        			gridPanel.getStore().load();
                        		}else{
                        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolSMSInstanceStore');
                        		}
                        	}
                    	}
                    }
                }
    		
    		}],
    		listeners: {
    			beforeclose: function ( panel, eOpts) {
    				//协议配置JspreadsheetHelper资源
    				if(protocolItemsConfigJspreadsheetHelper!=null){
    					protocolItemsConfigJspreadsheetHelper.destroy();
    					protocolItemsConfigJspreadsheetHelper=null;
    				}
    				if(protocolPropertiesJspreadsheetHelper!=null){
    					protocolPropertiesJspreadsheetHelper.destroy();
    					protocolPropertiesJspreadsheetHelper=null;
    				}
    				if(protocolItemsMeaningConfigJspreadsheetHelper!=null){
    					protocolItemsMeaningConfigJspreadsheetHelper.destroy();
    					protocolItemsMeaningConfigJspreadsheetHelper=null;
    				}
    				if(protocolExtendedFieldConfigJspreadsheetHelper!=null){
    					protocolExtendedFieldConfigJspreadsheetHelper.destroy();
    					protocolExtendedFieldConfigJspreadsheetHelper=null;
    				}
    				if(protocolSwitchingValueBitStatusConfigJspreadsheetHelper!=null){
    					protocolSwitchingValueBitStatusConfigJspreadsheetHelper.destroy();
    					protocolSwitchingValueBitStatusConfigJspreadsheetHelper=null;
    				}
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

    				//采控组JspreadsheetHelper资源
    				if(protocolAcqUnitConfigItemsJspreadsheetHelper!=null){
    					protocolAcqUnitConfigItemsJspreadsheetHelper.destroy();
    					protocolAcqUnitConfigItemsJspreadsheetHelper=null;
    				}
    				if(protocolConfigAcqUnitPropertiesJspreadsheetHelper!=null){
    					protocolConfigAcqUnitPropertiesJspreadsheetHelper.destroy();
    					protocolConfigAcqUnitPropertiesJspreadsheetHelper=null;
    				}

    				//报警单元JspreadsheetHelper资源
    				if(protocolConfigAlarmUnitPropertiesJspreadsheetHelper!=null){
    					protocolConfigAlarmUnitPropertiesJspreadsheetHelper.destroy();
    					protocolConfigAlarmUnitPropertiesJspreadsheetHelper=null;
    				}
    				if(protocolAlarmUnitConfigNumItemsJspreadsheetHelper!=null){
    					protocolAlarmUnitConfigNumItemsJspreadsheetHelper.destroy();
    					protocolAlarmUnitConfigNumItemsJspreadsheetHelper=null;
    				}
    				if(protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper!=null){
    					protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper.destroy();
    					protocolAlarmUnitConfigSwitchItemsJspreadsheetHelper=null;
    				}
    				if(protocolAlarmUnitConfigEnumItemsJspreadsheetHelper!=null){
    					protocolAlarmUnitConfigEnumItemsJspreadsheetHelper.destroy();
    					protocolAlarmUnitConfigEnumItemsJspreadsheetHelper=null;
    				}
    				if(protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper!=null){
    					protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper.destroy();
    					protocolAlarmUnitConfigCommStatusItemsJspreadsheetHelper=null;
    				}
    				if(protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper!=null){
    					protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper.destroy();
    					protocolAlarmUnitConfigFESDiagramConditionsItemsJspreadsheetHelper=null;
    				}
    				if(protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper!=null){
    					protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper.destroy();
    					protocolAlarmUnitConfigRunStatusItemsJspreadsheetHelper=null;
    				}

    				//采控实例JspreadsheetHelper资源
    				if(protocolConfigInstancePropertiesJspreadsheetHelper!=null){
    					protocolConfigInstancePropertiesJspreadsheetHelper.destroy();
    					protocolConfigInstancePropertiesJspreadsheetHelper=null;
    				}

    				//显示实例JspreadsheetHelper资源
    				if(protocolDisplayInstancePropertiesJspreadsheetHelper!=null){
    					protocolDisplayInstancePropertiesJspreadsheetHelper.destroy();
    					protocolDisplayInstancePropertiesJspreadsheetHelper=null;
    				}

    				//报表实例JspreadsheetHelper资源
    				if(protocolReportInstancePropertiesJspreadsheetHelper!=null){
    					protocolReportInstancePropertiesJspreadsheetHelper.destroy();
    					protocolReportInstancePropertiesJspreadsheetHelper=null;
    				}

    				//报警实例JspreadsheetHelper资源
    				if(protocolAlarmInstancePropertiesJspreadsheetHelper!=null){
    					protocolAlarmInstancePropertiesJspreadsheetHelper.destroy();
    					protocolAlarmInstancePropertiesJspreadsheetHelper=null;
    				}

    				//显示单元JspreadsheetHelper资源
    				if(protocolDisplayUnitAcqItemsConfigJspreadsheetHelper!=null){
    					protocolDisplayUnitAcqItemsConfigJspreadsheetHelper.destroy();
    					protocolDisplayUnitAcqItemsConfigJspreadsheetHelper=null;
    				}
    				if(protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper!=null){
    					protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper.destroy();
    					protocolDisplayUnitCtrlItemsConfigJspreadsheetHelper=null;
    				}
    				if(protocolDisplayUnitPropertiesJspreadsheetHelper!=null){
    					protocolDisplayUnitPropertiesJspreadsheetHelper.destroy();
    					protocolDisplayUnitPropertiesJspreadsheetHelper=null;
    				}

    				//报表单元JspreadsheetHelper资源
    				if(singleWellRangeReportTemplateJspreadsheetHelper!=null){
    					singleWellRangeReportTemplateJspreadsheetHelper.destroy();
    					singleWellRangeReportTemplateJspreadsheetHelper=null;
    				}
    				if(singleWellRangeReportTemplateContentJspreadsheetHelper!=null){
    					singleWellRangeReportTemplateContentJspreadsheetHelper.destroy();
    					singleWellRangeReportTemplateContentJspreadsheetHelper=null;
    				}
    				if(protocolReportUnitPropertiesJspreadsheetHelper!=null){
    					protocolReportUnitPropertiesJspreadsheetHelper.destroy();
    					protocolReportUnitPropertiesJspreadsheetHelper=null;
    				}
    				if(productionReportTemplateJspreadsheetHelper!=null){
    					productionReportTemplateJspreadsheetHelper.destroy();
    					productionReportTemplateJspreadsheetHelper=null;
    				}
    				if(productionReportTemplateContentJspreadsheetHelper!=null){
    					productionReportTemplateContentJspreadsheetHelper.destroy();
    					productionReportTemplateContentJspreadsheetHelper=null;
    				}
    				if(singleWellDailyReportTemplateJspreadsheetHelper!=null){
    					singleWellDailyReportTemplateJspreadsheetHelper.destroy();
    					singleWellDailyReportTemplateJspreadsheetHelper=null;
    				}
    				if(singleWellDailyReportContentJspreadsheetHelper!=null){
    					singleWellDailyReportContentJspreadsheetHelper.destroy();
    					singleWellDailyReportContentJspreadsheetHelper=null;
    				}
    				if(hydrologicalWellDailyReportTemplateJspreadsheetHelper!=null){
    					hydrologicalWellDailyReportTemplateJspreadsheetHelper.destroy();
    					hydrologicalWellDailyReportTemplateJspreadsheetHelper=null;
    				}
    				if(hydrologicalWellDailyReportContentJspreadsheetHelper!=null){
    					hydrologicalWellDailyReportContentJspreadsheetHelper.destroy();
    					hydrologicalWellDailyReportContentJspreadsheetHelper=null;
    				}
    				if(singleWellRangeClasses2ReportTemplateJspreadsheetHelper!=null){
    					singleWellRangeClasses2ReportTemplateJspreadsheetHelper.destroy();
    					singleWellRangeClasses2ReportTemplateJspreadsheetHelper=null;
    				}
    				if(singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper!=null){
    					singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper.destroy();
    					singleWellRangeClasses2ReportTemplateContentJspreadsheetHelper=null;
    				}
    				if(productionReportTemplateClasses2JspreadsheetHelper!=null){
    					productionReportTemplateClasses2JspreadsheetHelper.destroy();
    					productionReportTemplateClasses2JspreadsheetHelper=null;
    				}
    				if(productionReportTemplateClasses2ContentJspreadsheetHelper!=null){
    					productionReportTemplateClasses2ContentJspreadsheetHelper.destroy();
    					productionReportTemplateClasses2ContentJspreadsheetHelper=null;
    				}
    			},
    			afterrender: function ( panel, eOpts) {}
    		}
    	});
        this.callParent(arguments);
    }
});

function foreachAndSearchTabChildId(rec) {
	var rtnArr=[];
	const recursionTabChildId=function(chlidArray) {
		var ch_length;
		var ch_node = chlidArray.childNodes;
		if (isNotVal(ch_node)) {
			ch_length = ch_node.length;
		} else {
			ch_length = chlidArray.length;
		}
		if (ch_length > 0) {
			if (!Ext.isEmpty(chlidArray)) {
				Ext.Array.each(chlidArray, function(childArrNode, index, fog) {
							var x_node_seId = fog[index].data.deviceTypeId;
							rtnArr.push(x_node_seId);
							// 递归
							if (childArrNode.childNodes != null) {
								recursionTabChildId(childArrNode.childNodes);
							}
						});
			}
		} else {
			if (isNotVal(chlidArray)) {
				var x_node_seId = chlidArray.data.deviceTypeId;
				rtnArr.push(x_node_seId);
			}
		}
	};
	recursionTabChildId(rec);
	return rtnArr.join(",");
};
