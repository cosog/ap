//var protocolConfigInstancePropertiesHandsontableHelper=null;
var protocolConfigInstancePropertiesJspreadsheetHelper=null;
Ext.define('AP.view.acquisitionUnit.ModbusProtocolAcqInstanceConfigInfoView', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolAcqInstanceConfigInfoView',
    layout: "fit",
    id:'ModbusProtocolAcqInstanceConfigInfoViewId',
    border: false,
    initComponent: function () {
    	var me = this;
    	Ext.apply(me, {
    		items: [{
            	tbar: [{
                    id: 'ModbusProtocolAcqInstanceProtocolSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ScadaProtocolModbusInstanceConfigSelectRow_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    id: 'ScadaProtocolModbusAddNewInstanceName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    id: 'ScadaProtocolModbusAddNewInstanceId_Id',
                    xtype: 'textfield',
                    value: 0,
                    hidden: true
                },{
                    xtype: 'button',
                    text: loginUserLanguageResource.refresh,
                    iconCls: 'note-refresh',
                    hidden:false,
                    handler: function (v, o) {
                    	var treePanel=Ext.getCmp("AcqInstanceProtocolTreeGridPanel_Id");
                		if(isNotVal(treePanel)){
                			treePanel.getStore().load();
                		}else{
                			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAcqInstanceProtocolTreeInfoStore');
                		}
                    }
        		},'->',{
        			xtype: 'button',
                    text: loginUserLanguageResource.addAcqInstance,
                    tooltip:'',
                    disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
                    iconCls: 'add',
                    handler: function (v, o) {
        				addModbusProtocolInstanceConfigData();
        			}
        		}, "-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.save,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'save',
        			handler: function (v, o) {
        				SaveModbusProtocolInstanceConfigTreeData();
        			}
                },"-",{
                	xtype: 'button',
        			text: loginUserLanguageResource.exportData,
        			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
        			iconCls: 'export',
        			handler: function (v, o) {
        				var window = Ext.create("AP.view.acquisitionUnit.ExportProtocolAcqInstanceWindow");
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
        				var window = Ext.create("AP.view.acquisitionUnit.ImportAcqInstanceWindow");
                        window.show();
        				Ext.getCmp("ImportAcqInstanceWinTabLabel_Id").setHtml(loginUserLanguageResource.targetType+":【<font color=red>"+selectedDeviceTypeName+"</font>】,"+loginUserLanguageResourceFirstLower.pleaseConfirm+"<br/>&nbsp;");
//        			    Ext.getCmp("ImportAcqInstanceWinTabLabel_Id").show();
        			    
        			    Ext.getCmp('ImportAcqInstanceWinDeviceType_Id').setValue(selectedDeviceTypeId);
        				
        			}
                }],
                layout: "border",
                items: [{
                	region: 'west',
                	width:'20%',
                    layout: "fit",
                    id:'ModbusProtocolAcqInstanceProtocolListPanel_Id',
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
                        layout: 'fit',
                    	title:loginUserLanguageResource.acqInstanceList,
                    	id:"ModbusProtocolInstanceConfigPanel_Id"
                	},{
                    	region: 'center',
                    	title:loginUserLanguageResource.properties,
                    	border: false,
                    	layout: 'fit',
                        html:'<div class="ProtocolConfigInstancePropertiesTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ProtocolConfigInstancePropertiesTableInfoDiv_id"></div></div>',
                        listeners: {
                            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            	if (protocolConfigInstancePropertiesJspreadsheetHelper && protocolConfigInstancePropertiesJspreadsheetHelper.sheet) {
                                    protocolConfigInstancePropertiesJspreadsheetHelper.resizeColumnsToFit(
                                        protocolConfigInstancePropertiesJspreadsheetHelper.sheet, width);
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
function CreateProtocolInstanceConfigPropertiesInfoTable(data) {
    var root = [];
    var unitList = [];
    var unitIdNameList = [];
    var protocolList = [];
    var protocolTreeGridPanelSelection = Ext.getCmp("AcqInstanceProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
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
        url: context + '/acquisitionUnitManagerController/getAcqUnitList',
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            unitList = result.unitList;
            unitIdNameList = result.unitIdNameList;
            
            var hiddenRows = [];
            if (data.classes == 0) {
                root.push([1, loginUserLanguageResource.rootNode, loginUserLanguageResource.instanceList]);
            } else if (data.classes == 1) {
                root.push([1, loginUserLanguageResource.instanceName, data.text]);
                root.push([2, loginUserLanguageResource.acqUnit, data.protocol + '/' + data.unitName]);
                root.push([3, loginUserLanguageResource.acqProtocolType, data.acqProtocolType]);
                
                if (data.acqProtocolType && data.acqProtocolType.startsWith('private-')) {
                    hiddenRows = [4, 5, 6, 7, 8, 9, 10, 11];
                }
                
                root.push([4, loginUserLanguageResource.ctrlProtocolType, data.ctrlProtocolType]);
                root.push([5, loginUserLanguageResource.signInPrefixSuffixHex, (parseInt(data.signInPrefixSuffixHex) == 1)]);
                root.push([6, loginUserLanguageResource.signInPrefix + '(HEX/ASC)', data.signInPrefix]);
                root.push([7, loginUserLanguageResource.signInSuffix + '(HEX/ASC)', data.signInSuffix]);
                root.push([8, loginUserLanguageResource.signInIDHex, (parseInt(data.signInIDHex) == 1)]);
                root.push([9, loginUserLanguageResource.heartbeatPrefixSuffixHex, (parseInt(data.heartbeatPrefixSuffixHex) == 1)]);
                root.push([10, loginUserLanguageResource.heartbeatPrefix + '(HEX/ASC)', data.heartbeatPrefix]);
                root.push([11, loginUserLanguageResource.heartbeatSuffix + '(HEX/ASC)', data.heartbeatSuffix]);
                root.push([12, loginUserLanguageResource.packetSendInterval + '(ms)', data.packetSendInterval]);
                
                var sortId = hiddenRows.length > 0 ? 5 : 13;
                root.push([sortId, loginUserLanguageResource.sequenceNumber, data.sort]);
            } else if (data.classes == 2) {
                root.push([1, loginUserLanguageResource.acqUnit, data.text]);
            }
            
            if (protocolConfigInstancePropertiesJspreadsheetHelper == null) {
                protocolConfigInstancePropertiesJspreadsheetHelper = ProtocolConfigInstancePropertiesJspreadsheetHelper.createNew("ProtocolConfigInstancePropertiesTableInfoDiv_id");
                protocolConfigInstancePropertiesJspreadsheetHelper.classes = data.classes;
                protocolConfigInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolConfigInstancePropertiesJspreadsheetHelper.unitIdNameList = unitIdNameList;
                protocolConfigInstancePropertiesJspreadsheetHelper.createTable(root, hiddenRows);
            } else {
                protocolConfigInstancePropertiesJspreadsheetHelper.classes = data.classes;
                protocolConfigInstancePropertiesJspreadsheetHelper.unitList = unitList;
                protocolConfigInstancePropertiesJspreadsheetHelper.unitIdNameList = unitIdNameList;
                protocolConfigInstancePropertiesJspreadsheetHelper.setData(root, hiddenRows);
            }
        },
        failure: function () {},
        params: {
            protocol: protocolList.join(",")
        }
    });
}

var ProtocolConfigInstancePropertiesJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.unitList = [];
	        helper.unitIdNameList = [];
	        helper._resizeTimer = null;

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                // 减去第一列序号宽度(40)和第二列变量宽度(200)，剩余全给第三列值
	                var valueColWidth = containerWidth - 40 - 200 - 5; 
	                if (valueColWidth > 100) instance.setWidth(2, valueColWidth);
	            }, 50);
	        };

	        // 统一处理只读灰底黑字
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

	        // 动态隐藏/显示行，并修改序号行的隐藏 id
	        helper.togglePrivateRows = function (instance, protocolType) {
	            var isPrivate = protocolType && protocolType.startsWith('private-');
	            var rowsToToggle = [4, 5, 6, 7, 8, 9, 10, 11];
	            
	            for (var i = 0; i < rowsToToggle.length; i++) {
	                if (isPrivate) {
	                    instance.hideRow(rowsToToggle[i]);
	                } else {
	                    instance.showRow(rowsToToggle[i]);
	                }
	            }
	            
	            // 调整最后一行（排序行）的第一列序号，使其保持视觉连续
	            var targetSortId = isPrivate ? 5 : 13;
	            instance.setValueFromCoords(0, 12, targetSortId, true);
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
	                    //关闭自带行号，改用第一列显示序号
	                    rowHeaders: false,
	                    data: data,
	                    columns: [
	                        // 第一列：正常的序号列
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
	                                        if (y === 4 || y === 7 || y === 8) {
	                                            td.innerHTML = (value == true || value == 'true' || value == 1) ? '✔' : '';
	                                            td.style.textAlign = 'center';
	                                        } else {
	                                            td.innerHTML = value == null ? '' : value;
	                                        }
	                                        return;
	                                    }

	                                    // --- 可编辑状态下的 复选框 ---
	                                    if (y === 4 || y === 7 || y === 8) {
	                                        td.innerHTML = '';
	                                        td.style.textAlign = 'center';
	                                        var checkbox = document.createElement('input');
	                                        checkbox.type = 'checkbox';
	                                        checkbox.checked = (value == true || value == 'true' || value == 1);
	                                        checkbox.style.cursor = 'pointer';
	                                        checkbox.style.width = '16px';
	                                        checkbox.style.height = '16px';
	                                        checkbox.style.margin = '0 auto';
	                                        checkbox.onchange = function () {
	                                            worksheet.setValueFromCoords(x, y, this.checked, true);
	                                        };
	                                        checkbox.onmousedown = function (e) { e.stopPropagation(); };
	                                        td.appendChild(checkbox);
	                                        return;
	                                    }
	                                    
	                                    // --- 可编辑状态下的 下拉框 ---
	                                    var options = null;
	                                    if (y === 1) options = helper.unitList;
	                                    else if (y === 2) options = ['modbus-tcp', 'modbus-rtu', 'private-kd93', 'private-lq1000', 'private-g771'];
	                                    else if (y === 3) options = ['modbus-tcp', 'modbus-rtu'];
	                                    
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
	                                            // 联动逻辑：如果修改的是第2行（采集协议类型）
	                                            if (y === 2) {
	                                                helper.togglePrivateRows(worksheet, this.value);
	                                            }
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
	                            // 下拉框和复选框所在行，拦截 Jspreadsheet 的默认双击编辑
	                            if (row === 1 || row === 2 || row === 3 || row === 4 || row === 7 || row === 8) return { readOnly: true };
	                            if (row >= 0 && row <= 12) return { readOnly: false };
	                        }
	                        return { readOnly: true };
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            //在实例化后调用 hideIndex() 隐藏左侧行号
	            try { helper.sheet.hideIndex(); } catch(e) {}
	            // 初始化隐藏行
	            if (hiddenRows && hiddenRows.length > 0) {
	                for (var i = 0; i < hiddenRows.length; i++) {
	                    try { helper.sheet.hideRow(hiddenRows[i]); } catch(e) {}
	                }
	                helper.sheet.setValueFromCoords(0, 12, 5, true);
	            } else {
	                helper.sheet.setValueFromCoords(0, 12, 13, true);
	            }
	            
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data, hiddenRows) {
	            if (helper.sheet) {
	                helper.sheet.setData(data);
	                // 每次增量更新，先还原所有行
	                for (var i = 4; i <= 11; i++) {
	                    try { helper.sheet.showRow(i); } catch(e) {}
	                }
	                if (hiddenRows && hiddenRows.length > 0) {
	                    for (var i = 0; i < hiddenRows.length; i++) {
	                        try { helper.sheet.hideRow(hiddenRows[i]); } catch(e) {}
	                    }
	                    helper.sheet.setValueFromCoords(0, 12, 5, true);
	                } else {
	                    helper.sheet.setValueFromCoords(0, 12, 13, true);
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

function SaveModbusProtocolInstanceConfigTreeData(){
	var ScadaDriverModbusConfigSelectRow= Ext.getCmp("ScadaProtocolModbusInstanceConfigSelectRow_Id").getValue();
	if(ScadaDriverModbusConfigSelectRow!=''){
		var selectedItem=Ext.getCmp("ModbusProtocolInstanceConfigTreeGridPanel_Id").getStore().getAt(ScadaDriverModbusConfigSelectRow);
		
		var protocolCode='';
		var protocolTreeGridPanelSelection= Ext.getCmp("AcqInstanceProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
    	if(protocolTreeGridPanelSelection.length>0){
    		if(protocolTreeGridPanelSelection[0].data.classes==1){
    			protocolCode=protocolTreeGridPanelSelection[0].data.code;
    		}
    	}
		
		
    	var propertiesData = protocolConfigInstancePropertiesJspreadsheetHelper.sheet.getData();
		if(selectedItem.data.classes==1){//选中的是实例
			var saveData={};
			saveData.id=selectedItem.data.id;
			saveData.code=selectedItem.data.code;
			saveData.oldName=selectedItem.data.text;
			saveData.protocol=selectedItem.data.protocol;
			saveData.protocolDeviceTypeAllPath=selectedItem.data.protocolDeviceTypeAllPath;
			
			saveData.name=propertiesData[0][2];
			saveData.unitId=selectedItem.data.unitId;
			saveData.unitName=propertiesData[1][2];
			saveData.acqProtocolType=propertiesData[2][2];
			saveData.ctrlProtocolType=propertiesData[3][2];
			
			if(propertiesData[4][2]==true){
				saveData.signInPrefixSuffixHex=1;
			}else{
				saveData.signInPrefixSuffixHex=0;
			}
			saveData.signInPrefix=propertiesData[5][2];
			saveData.signInSuffix=propertiesData[6][2];
			if(propertiesData[7][2]==true){
				saveData.signInIDHex=1;
			}else{
				saveData.signInIDHex=0;
			}
			
			if(propertiesData[8][2]==true){
				saveData.heartbeatPrefixSuffixHex=1;
			}else{
				saveData.heartbeatPrefixSuffixHex=0;
			}
			saveData.heartbeatPrefix=propertiesData[9][2];
			saveData.heartbeatSuffix=propertiesData[10][2];
			
			saveData.packetSendInterval=propertiesData[11][2];
			
			saveData.sort=propertiesData[12][2];
			
			SaveModbusProtocolAcqInstanceData(saveData);
		}
	}
};

function SaveModbusProtocolAcqInstanceData(saveData){
	var protocolList=[];
	var protocolTreeGridPanelSelection= Ext.getCmp("AcqInstanceProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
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
	var protocols=protocolList.join(",");
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/saveProtocolInstanceData',
		success:function(response) {
			data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				if(saveData.delidslist!=undefined && saveData.delidslist.length>0){
					Ext.getCmp("ScadaProtocolModbusInstanceConfigSelectRow_Id").setValue(0);
					Ext.getCmp("ScadaProtocolModbusAddNewInstanceId_Id").setValue(0);
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
				}else{
					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				}
				Ext.getCmp("ModbusProtocolInstanceConfigTreeGridPanel_Id").getStore().load();
            	
            } else {
            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			data: JSON.stringify(saveData),
			protocols:protocols
        }
	});
}

