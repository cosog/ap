//var protocolDisplayInstancePropertiesHandsontableHelper=null;
var protocolDisplayInstancePropertiesJspreadsheetHelper =null;
Ext.define('AP.view.acquisitionUnit.ModbusProtocolDisplayInstanceConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolDisplayInstanceConfigInfoView',
    layout: "fit",
    id:'modbusProtocolDisplayInstanceConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	Ext.apply(me, {
    		items: [{
            	tbar: [{
                    id: 'ModbusProtocolDisplayInstanceProtocolSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ModbusProtocolDisplayInstanceTreeSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'DisplayInstanceTreeSelectInstanceId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'AddNewDisplayInstanceName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden:false,
                    handler: function (v, o) {
                		var treePanel=Ext.getCmp("DisplayInstanceProtocolTreeGridPanel_Id");
                		if(isNotVal(treePanel)){
                			treePanel.getStore().load();
                		}else{
                			Ext.create('AP.store.acquisitionUnit.ModbusProtocolDisplayInstanceProtocolTreeInfoStore');
                		}
                    }
        		},'->',{
        			xtype: 'button',
                    text: loginUserLanguageResource.addAcqInstance,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
        				addModbusProtocolDisplayInstanceConfigData();
        			}
        		}, "-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.save,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'save',
        			handler: function (v, o) {
        				SaveModbusProtocolDisplayInstanceConfigTreeData();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolDisplayInstanceWindow");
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
        				var window = Ext.create("AP.view.acquisitionUnit.ImportDisplayInstanceWindow");
                        window.show();
        				Ext.getCmp("ImportDisplayInstanceWinTabLabel_Id").setHtml(loginUserLanguageResource.targetType+":【<font color=red>"+selectedDeviceTypeName+"</font>】,"+loginUserLanguageResourceFirstLower.pleaseConfirm+"<br/>&nbsp;");
//        			    Ext.getCmp("ImportDisplayInstanceWinTabLabel_Id").show();
        			    
        			    Ext.getCmp('ImportDisplayInstanceWinDeviceType_Id').setValue(selectedDeviceTypeId);
        				
        			}
                }],
                layout: "border",
                items: [{
                	region: 'west',
                	width:'20%',
                    layout: "fit",
                    id:'ModbusProtocolDisplayInstanceProtocolListPanel_Id',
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
                		width:'33%',
                		collapsible: true,
                        split: true,
                        border: false,
                        title:loginUserLanguageResource.displayInstanceList,
                    	layout: 'fit',
                    	id:"ModbusProtocolDisplayInstanceConfigPanel_Id"
                	},{
                    	region: 'center',
                    	title:loginUserLanguageResource.properties,
                    	border: false,
                    	layout: 'fit',
                        html:'<div class="ProtocolDisplayInstancePropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolDisplayInstancePropertiesTableInfoDiv_id"></div></div>',
                        listeners: {
                            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            	if (protocolDisplayInstancePropertiesJspreadsheetHelper && protocolDisplayInstancePropertiesJspreadsheetHelper.sheet) {
                                    protocolDisplayInstancePropertiesJspreadsheetHelper.resizeColumnsToFit(
                                        protocolDisplayInstancePropertiesJspreadsheetHelper.sheet, width);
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

function CreateProtocolDisplayInstancePropertiesInfoTable(data) {
    var root = [];
    var unitList = [];
    var protocolList = [];
    var protocolTreeGridPanelSelection = Ext.getCmp("DisplayInstanceProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
    if (protocolTreeGridPanelSelection.length > 0) {
        if (protocolTreeGridPanelSelection[0].data.classes == 1) {
            protocolList.push(protocolTreeGridPanelSelection[0].data.code);
        } else {
            if (isNotVal(protocolTreeGridPanelSelection[0].data.children)) {
                for (var i = 0; i < protocolTreeGridPanelSelection[0].data.children.length; i++) {
                    protocolList.push(protocolTreeGridPanelSelection[0].data.children[i].code);
                }
            }
        }
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getDisplayUnitList',
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            unitList = result.unitList;
            
            if (data.classes == 0) {
                root.push([1, loginUserLanguageResource.rootNode, loginUserLanguageResource.instanceList]);
            } else if (data.classes == 1) {
                root.push([1, loginUserLanguageResource.instanceName, data.text]);
                root.push([2, loginUserLanguageResource.displayUnit, data.protocol + '/' + data.displayUnitName]);
                root.push([3, loginUserLanguageResource.sequenceNumber, data.sort]);
            } else if (data.classes == 2) {
                root.push([1, loginUserLanguageResource.displayUnit, data.text]);
            }
            
            if (protocolDisplayInstancePropertiesJspreadsheetHelper == null) {
                protocolDisplayInstancePropertiesJspreadsheetHelper = ProtocolDisplayInstancePropertiesJspreadsheetHelper.createNew("ProtocolDisplayInstancePropertiesTableInfoDiv_id");
                protocolDisplayInstancePropertiesJspreadsheetHelper.classes = data.classes;
                protocolDisplayInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolDisplayInstancePropertiesJspreadsheetHelper.createTable(root);
            } else {
                protocolDisplayInstancePropertiesJspreadsheetHelper.classes = data.classes;
                protocolDisplayInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolDisplayInstancePropertiesJspreadsheetHelper.setData(root);
            }
        },
        failure: function () {},
        params: {
            protocol: protocolList.join(",")
        }
    });
}

var ProtocolDisplayInstancePropertiesJspreadsheetHelper = {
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
	            	// 减去第一列(序号 40)和第二列(变量 200)，剩余全给第三列值
	                var valueColWidth = containerWidth- 40 - 200 - 5; 
	                if (valueColWidth > 100) instance.setWidth(2, valueColWidth);
	            }, 50);
	        };

	        // 只读灰底黑字
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = (parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1);
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        var isEditable = (c === 2 && isEdit && helper.classes === 1);
	                        
	                        el.style.setProperty('color', '#000000', 'important'); 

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
	                tableOverflow: true, 
	                tableHeight: '100%', 
	                tableWidth: '100%',
	                contextMenu: false,
	                worksheets: [{
	                    data: data,
	                    columns: [
	                        { type: 'text', title: ' ', width: 40, readOnly: true, align: 'center' },
	                        { type: 'text', title: loginUserLanguageResource.variable, width: 200, readOnly: true, align: 'center' },
	                        { 
	                            type: 'text', 
	                            title: loginUserLanguageResource.value, 
	                            width: 400, 
	                            render: function(td, value, x, y, worksheet) {
	                                if (x === 2) {
	                                    var isEditable = isEdit && helper.classes === 1;
	                                    
	                                    // --- 处理只读展示 ---
	                                    if (!isEditable) {
	                                        td.innerHTML = value == null ? '' : value;
	                                        return;
	                                    }

	                                    // --- 可编辑状态下的 下拉框 (第1行) ---
	                                    var options = null;
	                                    if (y === 1) options = helper.unitList;
	                                    
	                                    if (options) {
	                                        td.innerHTML = '';
	                                        td.style.padding = '0';
	                                        var select = document.createElement('select');
	                                        select.style.width = '100%'; select.style.height = '100%'; 
	                                        select.style.border = 'none'; select.style.outline = 'none'; 
	                                        select.style.backgroundColor = 'transparent'; select.style.boxSizing = 'border-box'; 
	                                        select.style.fontSize = '13px'; select.style.textAlign = 'center'; 
	                                        select.style.textAlignLast = 'center'; select.style.cursor = 'pointer'; 
	                                        select.style.color = '#000000';
	                                        options.forEach(function(opt) {
	                                            var option = document.createElement('option'); 
	                                            option.value = opt; option.text = opt;
	                                            if (opt === value) option.selected = true;
	                                            select.appendChild(option);
	                                        });
	                                        select.onchange = function () {
	                                            worksheet.setValueFromCoords(x, y, this.value, true);
	                                        };
	                                        select.onmousedown = function (e) { e.stopPropagation(); };
	                                        select.onclick = function (e) { e.stopPropagation(); };
	                                        td.appendChild(select);
	                                        return;
	                                    }
	                                }
	                                td.innerHTML = value == null ? '' : value;
	                            }
	                        }
	                    ],
	                    allowInsertRow: false, allowInsertColumn: false, 
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSort: false, columnResize: true, rowResize: true, contextMenu: false,
	                    cells: function (cell, col, row, prop) {
	                        if (!isEdit || helper.classes !== 1) return { readOnly: true };
	                        if (col === 2) {
	                            if (row === 1) return { readOnly: true }; // 下拉框交给自定义 DOM 处理
	                            if (row >= 0 && row <= 2) return { readOnly: false };
	                        }
	                        return { readOnly: true };
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];

	            // 隐藏原生左侧行号
	            try { helper.sheet.hideIndex(); } catch(e) {}
	            
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) {
	                helper.sheet.setData(data);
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

function SaveModbusProtocolDisplayInstanceConfigTreeData(){
	var ScadaDriverModbusConfigSelectRow= Ext.getCmp("ModbusProtocolDisplayInstanceTreeSelectRow_Id").getValue();
	if(ScadaDriverModbusConfigSelectRow!=''){
		var protocolCode='';
		var protocolTreeGridPanelSelection= Ext.getCmp("DisplayInstanceProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
    	if(protocolTreeGridPanelSelection.length>0){
    		if(protocolTreeGridPanelSelection[0].data.classes==1){
    			protocolCode=protocolTreeGridPanelSelection[0].data.code;
    		}
    	}
		
		
		var selectedItem=Ext.getCmp("ModbusProtocolDisplayInstanceConfigTreeGridPanel_Id").getStore().getAt(ScadaDriverModbusConfigSelectRow);
		var propertiesData = protocolDisplayInstancePropertiesJspreadsheetHelper.sheet.getData();
		if(selectedItem.data.classes==1){//选中的是实例
			var saveData={};
			saveData.id=selectedItem.data.id;
			saveData.code=selectedItem.data.code;
			saveData.oldName=selectedItem.data.text;
			saveData.name=propertiesData[0][2];
			saveData.displayUnitId=selectedItem.data.displayUnitId;
			saveData.displayUnitName=propertiesData[1][2];
			saveData.sort=propertiesData[2][2];
			SaveModbusProtocolDisplayInstanceData(saveData);
		}
	}
};

function SaveModbusProtocolDisplayInstanceData(saveData){
	var protocolList=[];
	var protocolTreeGridPanelSelection= Ext.getCmp("DisplayInstanceProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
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
	var protocolCodes=protocolList.join(",");
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveProtocolDisplayInstanceData',
		success:function(response) {
			data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				if(saveData.delidslist!=undefined && saveData.delidslist.length>0){
					Ext.getCmp("ModbusProtocolDisplayInstanceTreeSelectRow_Id").setValue(0);
					Ext.getCmp("DisplayInstanceTreeSelectInstanceId_Id").setValue(0);
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
				}else{
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				}
				Ext.getCmp("ModbusProtocolDisplayInstanceConfigTreeGridPanel_Id").getStore().load();
            	
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			data: JSON.stringify(saveData),
			protocolCodes:protocolCodes
        }
	});
}