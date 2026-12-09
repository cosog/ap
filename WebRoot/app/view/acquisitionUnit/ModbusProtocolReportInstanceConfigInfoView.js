//var protocolReportInstancePropertiesHandsontableHelper=null;
var protocolReportInstancePropertiesJspreadsheetHelper=null;
Ext.define('AP.view.acquisitionUnit.ModbusProtocolReportInstanceConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolReportInstanceConfigInfoView',
    layout: "fit",
    id:'modbusProtocolReportInstanceConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	Ext.apply(me, {
    		items: [{
            	tbar: [{
                    id: 'ModbusProtocolReportInstanceTreeSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ReportInstanceTreeSelectInstanceId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'AddNewReportInstanceName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden:false,
                    handler: function (v, o) {
                    	var treeGridPanel = Ext.getCmp("ModbusProtocolReportInstanceConfigTreeGridPanel_Id");
                        if (isNotVal(treeGridPanel)) {
                        	treeGridPanel.getStore().load();
                        }else{
                        	Ext.create('AP.store.acquisitionUnit.ModbusProtocolReportInstanceTreeInfoStore');
                        }
                    }
        		},'->',{
        			xtype: 'button',
                    text: loginUserLanguageResource.addAcqInstance,
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
        				addModbusProtocolReportInstanceConfigData();
        			}
        		}, "-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.save,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'save',
        			handler: function (v, o) {
        				SaveReportInstanceData();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolReportInstanceWindow");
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
        				var window = Ext.create("AP.view.acquisitionUnit.ImportReportInstanceWindow");
                        window.show();
        				Ext.getCmp("ImportReportInstanceWinTabLabel_Id").setHtml("实例将导入到【<font color=red>"+selectedDeviceTypeName+"</font>】标签下,"+loginUserLanguageResource.pleaseConfirm+"<br/>&nbsp;");
//        			    Ext.getCmp("ImportReportInstanceWinTabLabel_Id").show();
        			    
        			    Ext.getCmp('ImportReportInstanceWinDeviceType_Id').setValue(selectedDeviceTypeId);
        				
        			}
                }],
                layout: "border",
                items: [{
                	region: 'west',
                	width:'33%',
                	title:loginUserLanguageResource.reportInstanceList,
                	layout: 'fit',
                	border: false,
                	collapsible: true,
                    split: true,
                	id:"ModbusProtocolReportInstanceConfigPanel_Id"
                },{
                	region: 'center',
                	title:loginUserLanguageResource.properties,
                	border: false,
                	layout: 'fit',
                    html:'<div class="ModbusProtocolReportInstancePropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ModbusProtocolReportInstancePropertiesTableInfoDiv_id"></div></div>',
                    listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if (protocolReportInstancePropertiesJspreadsheetHelper && protocolReportInstancePropertiesJspreadsheetHelper.sheet) {
                                protocolReportInstancePropertiesJspreadsheetHelper.resizeColumnsToFit(
                                    protocolReportInstancePropertiesJspreadsheetHelper.sheet, width);
                            }
                        }
                    }
                }]
            }]
    	});
        this.callParent(arguments);
    }
});

function SaveReportInstanceData(){
	var InstanceTreeSelectRow= Ext.getCmp("ModbusProtocolReportInstanceTreeSelectRow_Id").getValue();
	if(InstanceTreeSelectRow!=''){
		var selectedItem=Ext.getCmp("ModbusProtocolReportInstanceConfigTreeGridPanel_Id").getStore().getAt(InstanceTreeSelectRow);
		var propertiesData = protocolReportInstancePropertiesJspreadsheetHelper.sheet.getData();
		if(selectedItem.data.classes==1){//选中的是实例
			var saveData={};
			saveData.id=selectedItem.data.id;
			saveData.code=selectedItem.data.code;
			saveData.oldName=selectedItem.data.text;
			saveData.name_zh_CN=propertiesData[0][2];
			saveData.name_en=propertiesData[1][2];
			saveData.name_ru=propertiesData[2][2];
			saveData.unitName=propertiesData[3][2];
			saveData.sort=propertiesData[4][2];
			SaveModbusProtocolReportInstanceData(saveData);
		}
	}
};



function SaveModbusProtocolReportInstanceData(saveData){
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveProtocolReportInstanceData',
		success:function(response) {
			data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				if(saveData.delidslist!=undefined && saveData.delidslist.length>0){
					Ext.getCmp("ModbusProtocolReportInstanceTreeSelectRow_Id").setValue(0);
					Ext.getCmp("ReportInstanceTreeSelectInstanceId_Id").setValue(0);
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
				}else{
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				}
				Ext.getCmp("ModbusProtocolReportInstanceConfigTreeGridPanel_Id").getStore().load();
            	
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			data: JSON.stringify(saveData),
        }
	});
}

function CreateProtocolReportInstancePropertiesInfoTable(data) {
    var root = [];
    var unitList = [];
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getReportUnitList',
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            unitList = result.unitList;
            var hiddenRows = [];
            
            if (data.classes == 0) {
                root.push([1, loginUserLanguageResource.rootNode, loginUserLanguageResource.instanceList]);
            } else if (data.classes == 1) {
                var rowIndex = 0;
                if (isExist(loginUserLanguageList, 1) > 0) { rowIndex++; } else { hiddenRows.push(0); }
                root.push([rowIndex, loginUserLanguageResource.language_zh_CN, data.name_zh_CN]);
                
                if (isExist(loginUserLanguageList, 2) > 0) { rowIndex++; } else { hiddenRows.push(1); }
                root.push([rowIndex, loginUserLanguageResource.language_en, data.name_en]);
                
                if (isExist(loginUserLanguageList, 3) > 0) { rowIndex++; } else { hiddenRows.push(2); }
                root.push([rowIndex, loginUserLanguageResource.language_ru, data.name_ru]);
                
                rowIndex++;
                root.push([rowIndex, loginUserLanguageResource.reportUnit, data.unitName]);
                
                rowIndex++;
                root.push([rowIndex, loginUserLanguageResource.sequenceNumber, data.sort]);
            } else if (data.classes == 2) {
                root.push([1, loginUserLanguageResource.reportUnit, data.text]);
            }
            
            if (protocolReportInstancePropertiesJspreadsheetHelper == null) {
                protocolReportInstancePropertiesJspreadsheetHelper = ProtocolReportInstancePropertiesJspreadsheetHelper.createNew("ModbusProtocolReportInstancePropertiesTableInfoDiv_id");
                protocolReportInstancePropertiesJspreadsheetHelper.classes = data.classes;
                protocolReportInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolReportInstancePropertiesJspreadsheetHelper.createTable(root, hiddenRows);
            } else {
                protocolReportInstancePropertiesJspreadsheetHelper.classes = data.classes;
                protocolReportInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolReportInstancePropertiesJspreadsheetHelper.setData(root, hiddenRows);
            }
        },
        failure: function () {},
        params: {}
    });
}

var ProtocolReportInstancePropertiesJspreadsheetHelper = {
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
	                // 减去第一列(序号 40)和第二列(变量 200)，余量减5
	                var valueColWidth = containerWidth - 40 - 200 - 5; 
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
	                        
	                        var isEditable = false;
	                        if (c === 2 && isEdit && helper.classes === 1) {
	                        	isEditable = true;
	                        }
	                        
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

	        helper.createTable = function (data, hiddenRows) {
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
	                                    
	                                    if (!isEditable) {
	                                        td.innerHTML = value == null ? '' : value;
	                                        return;
	                                    }

	                                    // 第3行：报表单元，注入下拉框
	                                    if (y === 3) {
	                                        td.innerHTML = '';
	                                        td.style.padding = '0';
	                                        var select = document.createElement('select');
	                                        select.style.width = '100%'; select.style.height = '100%'; 
	                                        select.style.border = 'none'; select.style.outline = 'none'; 
	                                        select.style.backgroundColor = 'transparent'; select.style.boxSizing = 'border-box'; 
	                                        select.style.fontSize = '13px'; select.style.textAlign = 'center'; 
	                                        select.style.textAlignLast = 'center'; select.style.cursor = 'pointer'; 
	                                        select.style.color = '#000000';
	                                        helper.unitList.forEach(function(opt) {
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
	                            if (row === 3) return { readOnly: true }; // 下拉框拦截
	                            if (row === 0 || row === 1 || row === 2 || row === 4) return { readOnly: false }; // 其余行允许原生输入
	                        }
	                        return { readOnly: true };
	                    },
	                    //替代原 Handsontable 的 validator
	                    onbeforechange: function(instance, cell, x, y, value) {
	                        if (x === 2) {
	                            // 多语言名称非空校验
	                            if (y === 0 && loginUserLanguage.toUpperCase() == 'ZH_CN') {
	                                if (value == null || value === '') return false;
	                            } else if (y === 1 && loginUserLanguage.toUpperCase() == 'EN') {
	                                if (value == null || value === '') return false;
	                            } else if (y === 2 && loginUserLanguage.toUpperCase() == 'RU') {
	                                if (value == null || value === '') return false;
	                            } 
	                            // 排序数字校验
	                            else if (y === 4) {
	                                if (value !== '' && isNaN(value)) return false;
	                            }
	                        }
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];

	            // 隐藏原生行号
	            try { helper.sheet.hideIndex(); } catch(e) {}

	            // 隐藏指定行
	            if (hiddenRows && hiddenRows.length > 0) {
	                for (var i = 0; i < hiddenRows.length; i++) {
	                    try { helper.sheet.hideRow(hiddenRows[i]); } catch(e) {}
	                }
	            }
	            
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data, hiddenRows) {
	            if (helper.sheet) {
	                helper.sheet.setData(data);
	                // 恢复所有可能被隐藏的行，然后重新隐藏
	                for (var i = 0; i < 5; i++) {
	                    try { helper.sheet.showRow(i); } catch(e) {}
	                }
	                if (hiddenRows && hiddenRows.length > 0) {
	                    for (var i = 0; i < hiddenRows.length; i++) {
	                        try { helper.sheet.hideRow(hiddenRows[i]); } catch(e) {}
	                    }
	                }
	                helper.applyReadOnlyStyles(); 
	            } else {
	                helper.createTable(data, hiddenRows);
	            }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };

	        return helper;
	    }
	};