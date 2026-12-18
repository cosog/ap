var auxiliaryDeviceInfoJspreadsheetHelper = null;
var auxiliaryDeviceDetailsJspreadsheetHelper = null;
var pumpingUnitPRTFJspreadsheetHelper = null;

var auxiliaryDeviceSpecificTypeSyncing = false;
var auxiliaryDeviceMainLoadSeq = 0;
var auxiliaryDeviceDetailsLoadSeq = 0;
var pumpingUnitPRTFLoadSeq = 0;
var auxiliaryDeviceDetailsPending = false;
var auxiliaryDeviceDetailsLoadedDeviceId = '';
var auxiliaryDeviceDetailsLoadedSpecificType = -1;

function getAuxiliaryEditFlag() {
    var cmp = Ext.getCmp("AuxiliaryDeviceManagerModuleEditFlag");
    if (cmp == undefined) return 0;
    var flag = parseInt(cmp.getValue(), 10);
    return isNaN(flag) ? 0 : flag;
}

function getAuxiliaryDeviceSpecificTypeValue() {
    var rg = Ext.getCmp("AuxiliaryDeviceSpecificType_Id");
    if (rg != undefined) {
        var v = rg.getValue();
        if (v && isNotVal(v.auxiliaryDeviceSpecificType)) {
            var t = parseInt(v.auxiliaryDeviceSpecificType, 10);
            if (!isNaN(t)) return t;
        }
    }
    return 0;
}

function destroyAuxiliaryJspHelpers() {
    auxiliaryDeviceMainLoadSeq++;
    auxiliaryDeviceDetailsLoadSeq++;
    pumpingUnitPRTFLoadSeq++;
    if (auxiliaryDeviceDetailsJspreadsheetHelper != null) {
        auxiliaryDeviceDetailsJspreadsheetHelper.destroy();
        auxiliaryDeviceDetailsJspreadsheetHelper = null;
    }
    if (pumpingUnitPRTFJspreadsheetHelper != null) {
        pumpingUnitPRTFJspreadsheetHelper.destroy();
        pumpingUnitPRTFJspreadsheetHelper = null;
    }
    if (auxiliaryDeviceInfoJspreadsheetHelper != null) {
        auxiliaryDeviceInfoJspreadsheetHelper.destroy();
        auxiliaryDeviceInfoJspreadsheetHelper = null;
    }
    auxiliaryDeviceDetailsPending = false;
    auxiliaryDeviceDetailsLoadedDeviceId = '';
    auxiliaryDeviceDetailsLoadedSpecificType = -1;
}

// 库在创建/销毁表格时会改写全局 jspreadsheet.current；
// 右侧表异步创建完成后，如果用户最近操作的仍是左侧主表，把 current 还回主表，
// 否则方向键、复制粘贴会落到右侧表上。
function restoreAuxiliaryMainSheetCurrent() {
    var h = auxiliaryDeviceInfoJspreadsheetHelper;
    if (!h || !h.sheet) return;
    var owner = window.__jspAuxClipboardOwner;
    if (!owner || owner.helper !== h) return;
    try { jspreadsheet.current = h.sheet; } catch (e) {}
}

Ext.define('AP.view.well.AuxiliaryDeviceInfoPanel', {
    extend: 'Ext.panel.Panel',
    alias: 'widget.auxiliaryDeviceInfoPanel',
    id: 'AuxiliaryDeviceInfoPanel_Id',
    layout: 'fit',
    border: false,
    initComponent: function () {
        Ext.apply(this, {
            tbar: [{
                id: 'AuxiliaryDeviceSelectRow_Id',
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                id: 'AuxiliaryDeviceSelectEndRow_Id',
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                xtype: 'button',
                iconCls: 'note-refresh',
                text: loginUserLanguageResource.refresh,
                hidden: false,
                handler: function (v, o) {
                    CreateAndLoadAuxiliaryDeviceInfoTable();
                }
            },'-', {
                id: 'AuxiliaryDeviceTotalCount_Id',
                xtype: 'component',
                hidden: false,
                tpl: loginUserLanguageResource.totalCount + ': {count}',
                style: 'margin-right:15px'
            }, '->',{
    			xtype: 'button',
                text: loginUserLanguageResource.addDevice,
                iconCls: 'add',
                disabled:loginUserAuxiliaryDeviceManagerModuleRight.editFlag!=1,
                handler: function (v, o) {
                	var window = Ext.create("AP.view.well.AuxiliaryDeviceInfoWindow", {
                        title: loginUserLanguageResource.addDevice
                    });
                    window.show();
                    var deviceType=getDeviceTypeFromTabId("AuxiliaryDeviceManagerTabPanel");
                    Ext.getCmp("auxiliaryDeviceType_Id").setValue(deviceType);
                    Ext.getCmp("addFormAuxiliaryDevice_Id").show();
                    Ext.getCmp("updateFormAuxiliaryDevice_Id").hide();
                    return false;
    			}
    		}, '-',{
    			xtype: 'button',
    			text: loginUserLanguageResource.deleteDevice,
    			iconCls: 'delete',
    			disabled:loginUserAuxiliaryDeviceManagerModuleRight.editFlag!=1,
    			handler: function (v, o) {
    				if (auxiliaryDeviceInfoJspreadsheetHelper == null || !auxiliaryDeviceInfoJspreadsheetHelper.hasData()) {
    					Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    					return;
    				}
    				var now = new Date().getTime();
    				if (auxiliaryDeviceInfoJspreadsheetHelper._saving
    						&& (now - auxiliaryDeviceInfoJspreadsheetHelper._savingAt) < 30000) {
    					return;
    				}
    				var startRow = Ext.getCmp("AuxiliaryDeviceSelectRow_Id").getValue();
    				var endRow = Ext.getCmp("AuxiliaryDeviceSelectEndRow_Id").getValue();
    				if (startRow === '' || endRow === '' || startRow == null || endRow == null) {
    					Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    					return;
    				}
    				startRow = parseInt(startRow, 10);
    				endRow = parseInt(endRow, 10);
    				if (isNaN(startRow) || isNaN(endRow) || startRow < 0 || endRow < 0
    						|| startRow >= auxiliaryDeviceInfoJspreadsheetHelper.dataLength
    						|| endRow >= auxiliaryDeviceInfoJspreadsheetHelper.dataLength) {
    					Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    					return;
    				}
    				if (endRow < startRow) {
    					var tmp = startRow;
    					startRow = endRow;
    					endRow = tmp;
    				}
    				var delidslist = [];
    				var delDeviceNameList = [];
    				var delManufacturerList = [];
    				var delModelList = [];
    				for (var i = startRow; i <= endRow; i++) {
    					var deviceId = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'id');
    					var name = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'name');
    					var manufacturer = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'manufacturer');
    					var model = auxiliaryDeviceInfoJspreadsheetHelper.getValue(i, 'model');
    					if (deviceId !== '' && parseInt(deviceId, 10) > 0 && delidslist.indexOf(String(deviceId)) < 0) {
    						delidslist.push(String(deviceId));
    						delDeviceNameList.push(name);
    						delManufacturerList.push(manufacturer);
    						delModelList.push(model);
    					}
    				}
    				if (delidslist.length == 0) {
    					Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    					return;
    				}
    				var saveData = {};
    				saveData.updatelist = [];
    				saveData.insertlist = [];
    				saveData.delidslist = delidslist;
    				var deleteInfo = loginUserLanguageResource.confirmDelete;
    				if (saveData.delidslist.length == 1) {
    					deleteInfo = loginUserLanguageResource.deviceName + ":<font color=red>" + delDeviceNameList[0] + "</font>"
    						+ "</br>" + loginUserLanguageResource.manufacturer + ":<font color=red>" + delManufacturerList[0] + "</font>"
    						+ "</br>" + loginUserLanguageResource.model + ":<font color=red>" + delModelList[0] + "</font>"
    						+ "</br>" + loginUserLanguageResource.confirmDelete;
    				} else {
    					deleteInfo = loginUserLanguageResource.sparseRecordCount + ":<font color=red>" + saveData.delidslist.length + "</font>"
    						+ "</br>" + loginUserLanguageResource.confirmDelete;
    				}
    				Ext.Msg.confirm(loginUserLanguageResource.tip, deleteInfo, function (btn) {
    					if (btn != "yes") return;
    					auxiliaryDeviceInfoJspreadsheetHelper._saving = true;
    					auxiliaryDeviceInfoJspreadsheetHelper._savingAt = new Date().getTime();
    					Ext.Ajax.request({
    						method: 'POST',
    						url: context + '/wellInformationManagerController/saveAuxiliaryDeviceHandsontableData',
    						success: function (response) {
    							auxiliaryDeviceInfoJspreadsheetHelper._saving = false;
    							auxiliaryDeviceInfoJspreadsheetHelper._savingAt = 0;
    							var rdata = null;
    							try { rdata = Ext.JSON.decode(response.responseText); } catch (e) { rdata = null; }
    							if (rdata && rdata.success) {
    								Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
    								auxiliaryDeviceInfoJspreadsheetHelper.clearContainer();
    								CreateAndLoadAuxiliaryDeviceInfoTable();
    							} else {
    								Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
    							}
    						},
    						failure: function () {
    							auxiliaryDeviceInfoJspreadsheetHelper._saving = false;
    							auxiliaryDeviceInfoJspreadsheetHelper._savingAt = 0;
    							Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
    							auxiliaryDeviceInfoJspreadsheetHelper.clearContainer();
    						},
    						params: {
    							data: JSON.stringify(saveData)
    						}
    					});
    				});
    			}
    		}, '-', {
                xtype: 'button',
                itemId: 'saveAuxiliaryDeviceDataBtnId',
                id: 'saveAuxiliaryDeviceDataBtn_Id',
                hidden: false,
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                disabled:loginUserAuxiliaryDeviceManagerModuleRight.editFlag!=1,
                handler: function (v, o) {
                    if (auxiliaryDeviceInfoJspreadsheetHelper != null) {
                        auxiliaryDeviceInfoJspreadsheetHelper.saveData();
                    }
                    if (pumpingUnitPRTFJspreadsheetHelper != null
                            && pumpingUnitPRTFJspreadsheetHelper.sheet != null) {
                        pumpingUnitPRTFJspreadsheetHelper.saveData();
                    }
                }
            },"-",{
    			xtype: 'button',
                text: loginUserLanguageResource.batchAdd,
                iconCls: 'batchAdd',
                disabled:loginUserAuxiliaryDeviceManagerModuleRight.editFlag!=1,
                hidden: false,
                handler: function (v, o) {
                	var window = Ext.create("AP.view.well.BatchAddAuxiliaryDeviceWindow", {
                        title: loginUserLanguageResource.batchAdd
                    });
                    window.show();
                    return false;
    			}
    		}, '-', {
                xtype: 'button',
                text: loginUserLanguageResource.exportData,
                iconCls: 'export',
                disabled:loginUserAuxiliaryDeviceManagerModuleRight.editFlag!=1,
                hidden: false,
                handler: function (v, o) {
                	exportAuxiliaryDeviceCompleteData();
                }
            }],
    		layout: 'border',
    		items: [{
    			region: 'center',
    			title:loginUserLanguageResource.deviceList,
        		header: true,
        		layout: 'fit',
        		id:'AuxiliaryDeviceListPanel_Id',
        		html: '<div class="AuxiliaryDeviceContainer" style="width:100%;height:100%;"><div class="con" id="AuxiliaryDeviceTableDiv_id" style="width:100%;height:100%;"></div></div>',
                listeners: {
                	resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                		if (auxiliaryDeviceInfoJspreadsheetHelper != null
                				&& auxiliaryDeviceInfoJspreadsheetHelper.sheet != null) {
                			auxiliaryDeviceInfoJspreadsheetHelper.fitColumns(width);
                		}
                    }
                }
    		},{
    			region: 'east',
            	width: '50%',
            	split: true,
            	collapsible: true,
            	title:loginUserLanguageResource.detailedInformation,
        		id:'AuxiliaryDeviceDetailsPanel_Id',
        		layout: 'border',
        		items: [{
        			region: 'center',
        			border:false,
        			html: '<div class="AuxiliaryDeviceDetailsContainer" style="width:100%;height:100%;"><div class="con" id="AuxiliaryDeviceDetailsTableDiv_id" style="width:100%;height:100%;"></div></div>',
            		tbar:onlyMonitor?null:[{
                        xtype: 'radiogroup',
                        fieldLabel: loginUserLanguageResource.type,
                        hidden: onlyMonitor,
                        labelWidth: getLabelWidth(loginUserLanguageResource.type,loginUserLanguage),
                        id: 'AuxiliaryDeviceSpecificType_Id',
                        cls: 'x-check-group-alt',
                        items: [
                            {boxLabel: loginUserLanguageResource.pumping,name: 'auxiliaryDeviceSpecificType',width: getLabelWidth(loginUserLanguageResource.pumping,loginUserLanguage)+20, inputValue: 1},
                            {boxLabel: loginUserLanguageResource.nothing,name: 'auxiliaryDeviceSpecificType',width: getLabelWidth(loginUserLanguageResource.nothing,loginUserLanguage)+20, inputValue: 0}
                        ],
                        listeners: {
                        	change: function (radiogroup, newValue, oldValue, eOpts) {
                        		if (auxiliaryDeviceSpecificTypeSyncing) return;
                        		var type = 0;
                        		if (newValue && newValue.auxiliaryDeviceSpecificType !== undefined
                        				&& newValue.auxiliaryDeviceSpecificType !== null) {
                        			type = parseInt(newValue.auxiliaryDeviceSpecificType, 10);
                        		} else if (radiogroup && radiogroup.getValue) {
                        			var v = radiogroup.getValue();
                        			if (v && v.auxiliaryDeviceSpecificType !== undefined) {
                        				type = parseInt(v.auxiliaryDeviceSpecificType, 10);
                        			}
                        		}
                        		if (isNaN(type)) type = 0;
                        		var deviceId = 0;
                        		var name = '';
                        		var DeviceSelectRow = Ext.getCmp("AuxiliaryDeviceSelectRow_Id").getValue();
                        		if (isNotVal(DeviceSelectRow)
                        				&& auxiliaryDeviceInfoJspreadsheetHelper != null
                        				&& auxiliaryDeviceInfoJspreadsheetHelper.hasData()) {
                        			var row = parseInt(DeviceSelectRow, 10);
                        			if (!isNaN(row) && row >= 0
                        					&& row < auxiliaryDeviceInfoJspreadsheetHelper.dataLength) {
                        				deviceId = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'id');
                        				name = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'name');
                        				// 前端同步隐藏 specificType，避免切换行后类型回跳（落库仍由保存请求更新）
                        				auxiliaryDeviceInfoJspreadsheetHelper.setValueSilent(row, 'specificType', String(type));
                        			}
                        		}
                        		loadAuxiliaryDeviceRightPanes(deviceId || 0, type, name);
                          	}
                        }
                    }],
                    listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if (auxiliaryDeviceDetailsJspreadsheetHelper != null
                        			&& auxiliaryDeviceDetailsJspreadsheetHelper.sheet != null) {
                        		auxiliaryDeviceDetailsJspreadsheetHelper.fitColumns(width);
                        	}
                        }
                    }
        		},{
        			region: 'south',
        			height: '55%',
        			title: loginUserLanguageResource.pumpingUnitPRTF,
        			split: true,
        			collapsible: true,
                	id:'AuxiliaryDevicePumpingUnitPRTFPanel_Id',
                	hidden: true,
                	html: '<div class="AuxiliaryDevicePumpingUnitPRTFContainer" style="width:100%;height:100%;"><div class="con" id="AuxiliaryDevicePumpingUnitPRTFTableDiv_id" style="width:100%;height:100%;"></div></div>',
                	tbar: [{
                        xtype: "combobox",
                        fieldLabel: loginUserLanguageResource.stroke,
                        id: 'AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id',
                        labelWidth: getLabelWidth(loginUserLanguageResource.stroke,loginUserLanguage),
                        width: getLabelWidth(loginUserLanguageResource.stroke,loginUserLanguage)+110,
                        labelAlign: 'left',
                        triggerAction: 'all',
                        displayField: "boxval",
                        valueField: "boxkey",
                        selectOnFocus: true,
                        forceSelection: true,
                        value: '',
                        allowBlank: true,
                        editable: false,
                        emptyText: cosog.string.all,
                        blankText: cosog.string.all,
                        store: new Ext.data.SimpleStore({
                            fields: ['boxkey', 'boxval'],
                            data: [['','']]
                        }),
                        queryMode: 'local',
                        listeners: {
                            select: function (v, o) {
                            	var deviceId = 0;
                            	var name = '';
                            	var DeviceSelectRow = Ext.getCmp("AuxiliaryDeviceSelectRow_Id").getValue();
                            	if (isNotVal(DeviceSelectRow)
                            			&& auxiliaryDeviceInfoJspreadsheetHelper != null
                            			&& auxiliaryDeviceInfoJspreadsheetHelper.hasData()) {
                            		var row = parseInt(DeviceSelectRow, 10);
                            		if (!isNaN(row) && row >= 0
                            				&& row < auxiliaryDeviceInfoJspreadsheetHelper.dataLength) {
                            			deviceId = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'id') || 0;
                            			name = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'name') || '';
                            		}
                            	}
                            	CreateAndLoadPumpingUnitPTFTable(deviceId, name, getAuxiliaryDeviceSpecificTypeValue());
                            }
                        }
                    },'->', {
                        xtype: 'button',
                        id: 'saveAuxiliaryDevicePumpingUnitPRTFDataBtn_Id',
                        disabled:loginUserAuxiliaryDeviceManagerModuleRight.editFlag!=1,
                        text: loginUserLanguageResource.save,
                        iconCls: 'save',
                        hidden:true,
                        handler: function (v, o) {
                        	if (pumpingUnitPRTFJspreadsheetHelper != null) {
                        		pumpingUnitPRTFJspreadsheetHelper.saveData();
                        	}
                        }
                    }],
                	listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if (pumpingUnitPRTFJspreadsheetHelper != null
                        			&& pumpingUnitPRTFJspreadsheetHelper.sheet != null) {
                        		pumpingUnitPRTFJspreadsheetHelper.fitColumns(width);
                        	}
                        }
                    }
        		}]
    		}],
            listeners: {
                beforeclose: function (panel, eOpts) {
                	destroyAuxiliaryJspHelpers();
                },
                beforeDestroy: function (panel, eOpts) {
                	destroyAuxiliaryJspHelpers();
                }
            }
        })
        this.callParent(arguments);
    }
});

function CreateAndLoadAuxiliaryDeviceInfoTable(isNew) {
    if (isNew) {
        destroyAuxiliaryJspHelpers();
    }
    var seq = ++auxiliaryDeviceMainLoadSeq;
    var deviceType = getDeviceTypeFromTabId("AuxiliaryDeviceManagerTabPanel");
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/doAuxiliaryDeviceShow',
        success: function (response) {
            if (seq !== auxiliaryDeviceMainLoadSeq) return;
            if (document.getElementById("AuxiliaryDeviceTableDiv_id") == null) return;
            var result = Ext.JSON.decode(response.responseText);
            var totalRoot = result.totalRoot || [];
            if (auxiliaryDeviceInfoJspreadsheetHelper == null
                    || auxiliaryDeviceInfoJspreadsheetHelper.sheet == null) {
                auxiliaryDeviceInfoJspreadsheetHelper = AuxiliaryDeviceInfoJspreadsheetHelper.createNew("AuxiliaryDeviceTableDiv_id");
            }
            auxiliaryDeviceInfoJspreadsheetHelper.clearContainer();
            auxiliaryDeviceInfoJspreadsheetHelper.loadData(totalRoot);
            Ext.getCmp("AuxiliaryDeviceTotalCount_Id").update({
                count: result.totalCount
            });
            if (totalRoot.length == 0) {
                Ext.getCmp("AuxiliaryDeviceSelectRow_Id").setValue('');
                Ext.getCmp("AuxiliaryDeviceSelectEndRow_Id").setValue('');
                auxiliaryDeviceInfoJspreadsheetHelper._selectedRow = null;
                auxiliaryDeviceInfoJspreadsheetHelper._pendingRow = null;
                CreateAndLoadAuxiliaryDeviceDetailsTable(0, 0, '');
            } else {
                Ext.getCmp("AuxiliaryDeviceSelectRow_Id").setValue(0);
                Ext.getCmp("AuxiliaryDeviceSelectEndRow_Id").setValue(0);
                auxiliaryDeviceInfoJspreadsheetHelper._selectedRow = 0;
                auxiliaryDeviceInfoJspreadsheetHelper._pendingRow = null;
                var recordId = auxiliaryDeviceInfoJspreadsheetHelper.getValue(0, 'id');
                var specificType = auxiliaryDeviceInfoJspreadsheetHelper.getValue(0, 'specificType');
                var name = auxiliaryDeviceInfoJspreadsheetHelper.getValue(0, 'name');
                CreateAndLoadAuxiliaryDeviceDetailsTable(recordId, specificType === '' ? 0 : specificType, name);
                auxiliaryDeviceInfoJspreadsheetHelper.focusCell(0, 'name');
            }
        },
        failure: function () {
            if (seq !== auxiliaryDeviceMainLoadSeq) return;
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceType: deviceType,
            recordCount: 50,
            page: 1,
            limit: 10000
        }
    });
};

function CreateAndLoadAuxiliaryDeviceDetailsTable(deviceId, specificType, name) {
    var targetType = parseInt(specificType, 10);
    if (isNaN(targetType)) targetType = 0;
    var rg = Ext.getCmp("AuxiliaryDeviceSpecificType_Id");
    if (rg != undefined) {
        var curRaw = rg.getValue() ? rg.getValue().auxiliaryDeviceSpecificType : undefined;
        var cur = parseInt(curRaw, 10);
        if (isNaN(cur)) cur = -1;
        if (cur !== targetType) {
            auxiliaryDeviceSpecificTypeSyncing = true;
            try {
                rg.setValue({ auxiliaryDeviceSpecificType: targetType });
            } finally {
                auxiliaryDeviceSpecificTypeSyncing = false;
            }
        }
    }
    loadAuxiliaryDeviceRightPanes(deviceId, targetType, name);
}

function loadAuxiliaryDeviceRightPanes(deviceId, specificType, name) {
    var targetType = parseInt(specificType, 10);
    if (isNaN(targetType)) targetType = 0;
    CreateAuxiliaryDeviceDetailsTable(deviceId, name, targetType);
    var comb = Ext.getCmp("AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id");
    if (comb != undefined) {
        comb.setValue('');
        comb.setRawValue('');
    }
    CreateAndLoadPumpingUnitPTFTable(deviceId, name, targetType);
}

function CreateAuxiliaryDeviceDetailsTable(deviceId, name, specificType) {
    var targetType = parseInt(specificType, 10);
    if (isNaN(targetType)) {
        targetType = getAuxiliaryDeviceSpecificTypeValue();
    }
    var panel = Ext.getCmp("AuxiliaryDeviceDetailsPanel_Id");
    if (panel != undefined) {
        var showInfo = loginUserLanguageResource.detailedInformation;
        if (isNotVal(name)) {
            showInfo = "【<font color=red>" + name + "</font>】" + showInfo;
        }
        panel.setTitle(showInfo);
    }
    if (document.getElementById("AuxiliaryDeviceDetailsTableDiv_id") == null) return;
    var seq = ++auxiliaryDeviceDetailsLoadSeq;
    auxiliaryDeviceDetailsPending = true;
    auxiliaryDeviceDetailsLoadedDeviceId = '';
    auxiliaryDeviceDetailsLoadedSpecificType = -1;
    // 切换类型时列的配置（下拉/文本）不同，立即销毁旧表，避免旧数据错配
    if (auxiliaryDeviceDetailsJspreadsheetHelper != null
            && auxiliaryDeviceDetailsJspreadsheetHelper.specificType !== targetType) {
        auxiliaryDeviceDetailsJspreadsheetHelper.destroy();
        auxiliaryDeviceDetailsJspreadsheetHelper = null;
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getAuxiliaryDeviceDetailsInfo',
        success: function (response) {
            if (seq !== auxiliaryDeviceDetailsLoadSeq) return;
            if (document.getElementById("AuxiliaryDeviceDetailsTableDiv_id") == null) {
                auxiliaryDeviceDetailsPending = false;
                return;
            }
            try {
                var result = Ext.JSON.decode(response.responseText);
                if (auxiliaryDeviceDetailsJspreadsheetHelper == null
                        || auxiliaryDeviceDetailsJspreadsheetHelper.specificType !== targetType) {
                    if (auxiliaryDeviceDetailsJspreadsheetHelper != null) {
                        auxiliaryDeviceDetailsJspreadsheetHelper.destroy();
                    }
                    auxiliaryDeviceDetailsJspreadsheetHelper = AuxiliaryDeviceDetailsJspreadsheetHelper.createNew("AuxiliaryDeviceDetailsTableDiv_id");
                    auxiliaryDeviceDetailsJspreadsheetHelper.specificType = targetType;
                }
                var rows = result.totalRoot || [];
                if (rows.length == 0) {
                    rows = [];
                    for (var i = 0; i < 20; i++) rows.push({});
                }
                auxiliaryDeviceDetailsJspreadsheetHelper.loadData(rows);
                auxiliaryDeviceDetailsPending = false;
                auxiliaryDeviceDetailsLoadedDeviceId = String(deviceId == null ? '' : deviceId);
                auxiliaryDeviceDetailsLoadedSpecificType = targetType;
                restoreAuxiliaryMainSheetCurrent();
            } catch (err) {
                auxiliaryDeviceDetailsPending = false;
                auxiliaryDeviceDetailsLoadedDeviceId = '';
                auxiliaryDeviceDetailsLoadedSpecificType = -1;
            }
        },
        failure: function () {
            if (seq !== auxiliaryDeviceDetailsLoadSeq) return;
            auxiliaryDeviceDetailsPending = false;
            auxiliaryDeviceDetailsLoadedDeviceId = '';
            auxiliaryDeviceDetailsLoadedSpecificType = -1;
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceId: deviceId,
            auxiliaryDeviceSpecificType: targetType
        }
    });
}

function CreateAndLoadPumpingUnitPTFTable(deviceId, deviceName, specificType) {
    var targetType = parseInt(specificType, 10);
    if (isNaN(targetType)) {
        targetType = getAuxiliaryDeviceSpecificTypeValue();
    }
    if (pumpingUnitPRTFJspreadsheetHelper != null) {
        pumpingUnitPRTFJspreadsheetHelper.destroy();
        pumpingUnitPRTFJspreadsheetHelper = null;
    }
    var seq = ++pumpingUnitPRTFLoadSeq;
    var panel = Ext.getCmp('AuxiliaryDevicePumpingUnitPRTFPanel_Id');
    // 上一次请求遗留的遮罩先清掉，避免新请求切换成"无"或异常时遮罩一直挂着
    if (panel != undefined && panel.el != undefined) {
        try { panel.getEl().unmask(); } catch (e) {}
    }
    if (targetType == 0) {
        if (panel != undefined) panel.hide();
        return;
    }
    if (panel != undefined) panel.show();
    var showInfo = loginUserLanguageResource.pumpingUnitPRTF;
    if (isNotVal(deviceName)) {
        showInfo = "【<font color=red>" + deviceName + "</font>】" + showInfo;
    }
    if (panel != undefined) panel.setTitle(showInfo);
    var comb = Ext.getCmp("AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id");
    var stroke = '';
    if (comb != undefined) {
        stroke = comb.rawValue;
        if (!isNotVal(stroke)) stroke = comb.getValue();
        if (!isNotVal(stroke)) stroke = '';
    }
    if (panel != undefined && panel.el != undefined) {
        panel.el.mask(cosog.string.loading).show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/wellInformationManagerController/getPumpingPRTFData',
        success: function (response) {
            if (seq !== pumpingUnitPRTFLoadSeq) return;
            if (panel != undefined && panel.el != undefined) {
                try { panel.getEl().unmask(); } catch (e) {}
            }
            if (document.getElementById("AuxiliaryDevicePumpingUnitPRTFTableDiv_id") == null) return;
            try {
                var result = Ext.JSON.decode(response.responseText);
                var strokeList = result.strokeList || [];
                if (comb != undefined) {
                    if (!isNotVal(stroke)) {
                        comb.getStore().loadData(strokeList);
                    }
                    if (strokeList.length > 0) {
                        var combValue = comb.getValue();
                        if (!isNotVal(combValue)) {
                            comb.setValue(strokeList[0][0]);
                            comb.setRawValue(strokeList[0][0]);
                        }
                    }
                }
                if (pumpingUnitPRTFJspreadsheetHelper == null) {
                    pumpingUnitPRTFJspreadsheetHelper = PumpingUnitPRTFJspreadsheetHelper.createNew("AuxiliaryDevicePumpingUnitPRTFTableDiv_id");
                }
                var rows = result.totalRoot || [];
                if (rows.length == 0) {
                    rows = [];
                    for (var i = 0; i < 30; i++) rows.push({});
                }
                pumpingUnitPRTFJspreadsheetHelper.loadData(rows);
                restoreAuxiliaryMainSheetCurrent();
            } catch (err) {}
        },
        failure: function () {
            if (seq !== pumpingUnitPRTFLoadSeq) return;
            if (panel != undefined && panel.el != undefined) {
                try { panel.getEl().unmask(); } catch (e) {}
            }
            Ext.MessageBox.alert("错误", "与后台联系的时候出了问题");
        },
        params: {
            deviceId: deviceId,
            stroke: stroke
        }
    });
};

// ==================== 公共：列宽自适应、悬浮提示、复制粘贴/焦点 ====================
function fitAuxiliaryJspColumns(helper, instance, containerWidth) {
    if (!helper || !instance) return;
    if (!containerWidth) {
        var container = document.getElementById(helper.divid);
        if (container) {
            containerWidth = container.clientWidth;
            if ((!containerWidth || containerWidth <= 0) && container.parentNode) {
                containerWidth = container.parentNode.clientWidth;
            }
        }
    }
    if (!containerWidth || containerWidth <= 0) return;
    if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
    helper._resizeTimer = setTimeout(function () {
        if (!helper.sheet || helper.sheet !== instance) return;
        var cols = instance.options.columns || [];
        var visible = [];
        var totalBase = 0;
        for (var i = 0; i < cols.length; i++) {
            if (cols[i].type === 'hidden' || cols[i].hidden === true) continue;
            var baseW = parseInt(cols[i].width, 10) || 100;
            visible.push({ index: i, baseWidth: baseW, title: cols[i].title || '' });
            totalBase += baseW;
        }
        if (visible.length === 0 || totalBase <= 0) return;
        var rowHeadW = 50;
        try {
            var rh = instance.table.querySelector('td.jss_row');
            if (rh && rh.offsetWidth) rowHeadW = rh.offsetWidth;
        } catch (e) {}
        var avail = containerWidth - rowHeadW - 4;
        if (avail <= 0) return;
        var minOf = function (item) {
            var px = 0;
            var t = String(item.title);
            for (var k = 0; k < t.length; k++) {
                px += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(t.charAt(k)) ? 14 : 8;
            }
            return Math.max(70, px + 28);
        };
        var widths = [];
        var total = 0;
        for (var j = 0; j < visible.length; j++) {
            var it = visible[j];
            var nw = Math.floor(avail * (it.baseWidth / totalBase));
            var minW = minOf(it);
            if (nw < minW) nw = minW;
            widths.push(nw);
            total += nw;
        }
        if (total < avail) {
            widths[widths.length - 1] += (avail - total);
        }
        for (var k2 = 0; k2 < visible.length; k2++) {
            try {
                instance.setWidth(visible[k2].index, widths[k2]);
            } catch (e2) {}
        }
    }, 40);
}

function bindAuxiliaryJspTooltip(helper, element, extraMouseover) {
    $(element).off('.jspAuxTip');
    $(element).on('mouseover.jspAuxTip', 'td[data-y]', function (e) {
        var x = parseInt($(this).attr('data-x'), 10);
        var y = parseInt($(this).attr('data-y'), 10);
        if (isNaN(x) || isNaN(y) || !helper.sheet) return;
        if (typeof extraMouseover === 'function') {
            extraMouseover(e, $(this), x, y);
        }
        var rawValue = helper.sheet.getValueFromCoords(x, y);
        if (helper.normalize) rawValue = helper.normalize(rawValue);
        if (isNotVal(rawValue) && String(rawValue).length > 90) {
            var showValue = String(rawValue);
            var arr = [];
            var idx = 0;
            while (idx < showValue.length) {
                arr.push(showValue.slice(idx, idx += 90));
            }
            var td = this;
            var html = arr.join('<br>');
            if (!isNotVal(td.tip)) {
                td.tip = Ext.create('Ext.tip.ToolTip', {
                    target: e.target,
                    maxWidth: 900,
                    html: html
                });
            } else {
                td.tip.setHtml(html);
            }
        }
    });
}

function attachAuxiliaryJspClipboard(helper) {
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
    helper.ensureClipboardSelection = function (sheet, x, y) {
        if (!sheet) return false;
        var col = parseInt(x, 10);
        var row = parseInt(y, 10);
        if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return false;
        var sel = sheet.selectedCell;
        if (!sel || col < parseInt(sel[0], 10) || col > parseInt(sel[2], 10)
                || row < parseInt(sel[1], 10) || row > parseInt(sel[3], 10)) {
            sheet.updateSelectionFromCoords(col, row, col, row);
        }
        try { jspreadsheet.current = sheet; } catch (e) {}
        return true;
    };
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
                navigator.clipboard.writeText(text).then(function () {}, function () {
                    helper.execCopy(text);
                });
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
            if (!text) text = helper._clipboardText;
            if (text) sheet.paste(col, row, text);
        };
        if (navigator.clipboard && navigator.clipboard.readText) {
            navigator.clipboard.readText().then(apply, function () {
                apply(helper._clipboardText);
            });
        } else if (window.clipboardData && window.clipboardData.getData) {
            apply(window.clipboardData.getData('text') || helper._clipboardText);
        } else {
            apply(helper._clipboardText);
        }
    };
    helper.bindClipboardKeys = function (element, sheet) {
        if (!element || !sheet) return;
        // 表格重建时更新元素上的当前 helper/sheet，避免闭包指向已销毁的旧实例
        element.__jspAuxClipboardHelper = helper;
        element.__jspAuxClipboardSheet = sheet;
        var owner = window.__jspAuxClipboardOwner;
        if (!owner) {
            owner = window.__jspAuxClipboardOwner = { element: null, sheet: null, helper: null };
        }
        var activateElement = function (el) {
            var o = window.__jspAuxClipboardOwner;
            if (!o || !el) return;
            var h = el.__jspAuxClipboardHelper;
            var s = el.__jspAuxClipboardSheet;
            if (h && s && h.sheet === s) {
                o.element = el;
                o.sheet = s;
                o.helper = h;
            }
        };
        if (!element.__jspAuxClipboardKeys) {
            element.__jspAuxClipboardKeys = true;
            // 仅在用户点在表内时切换归属，避免右侧表异步初始化抢走剪贴板/键盘归属
            element.addEventListener('mousedown', function () {
                activateElement(element);
            }, true);
        }
        if (document.__jspAuxClipboardKeys) return;
        document.__jspAuxClipboardKeys = true;
        document.addEventListener('mousedown', function (ev) {
            var o = window.__jspAuxClipboardOwner;
            if (!o || !o.element || o.element.contains(ev.target)) return;
            var $t = $(ev.target);
            if ($t.closest('.jss_spreadsheet').length > 0
                    || $t.closest('input,textarea,select,[contenteditable]').length > 0) {
                o.element = null;
                o.sheet = null;
                o.helper = null;
            }
        }, true);
        document.addEventListener('keydown', function (ev) {
            var o = window.__jspAuxClipboardOwner;
            if (!o || !o.sheet || !o.helper || !o.element) return;
            if (!document.body.contains(o.element)) return;
            if (!o.helper.sheet || o.helper.sheet !== o.sheet) return;
            // 方向键、Tab、Delete 等按全局 current 处理，右侧联动表初始化会抢走它，这里先拉回本表
            try { jspreadsheet.current = o.sheet; } catch (e) {}
            if (o.sheet.edition && o.sheet.edition[0]) return;
            if (!ev || (!ev.ctrlKey && !ev.metaKey) || ev.altKey || ev.shiftKey) return;
            var key = String(ev.key || '').toLowerCase();
            if (key !== 'c' && key !== 'v' && key !== 'x') return;
            var target = o.sheet;
            if (window.getSelection && String(window.getSelection())) return;
            var sel = target.selectedCell;
            if (!sel) return;
            var col = parseInt(sel[0], 10), row = parseInt(sel[1], 10);
            if (isNaN(col) || isNaN(row) || col < 0 || row < 0) return;
            try { jspreadsheet.current = target; } catch (e) {}
            if (key === 'x') return;
            ev.preventDefault();
            ev.stopPropagation();
            if (key === 'c') o.helper.copyFromCell(target, col, row);
            else o.helper.pasteToCell(target, col, row);
        }, true);
    };
}

function createAuxiliaryJspContextMenuHandler(helper, options) {
    return function (worksheet, x, y, e, items, section) {
        if (section !== 'cell' || !worksheet) return items;
        var normalizeText = function (v) {
            return String(v == null ? '' : v).replace(/\s+/g, '').toLowerCase();
        };
        var findNative = function (key) {
            if (!items) return null;
            for (var i = 0; i < items.length; i++) {
                var item = items[i];
                var shortcutText = normalizeText(item.shortcut);
                var titleText = normalizeText(item.title);
                if (key === 'copy' && (shortcutText.indexOf('ctrl+c') > -1 || shortcutText.indexOf('cmd+c') > -1 || titleText.indexOf('copy') > -1)) return item;
                if (key === 'paste' && (shortcutText.indexOf('ctrl+v') > -1 || shortcutText.indexOf('cmd+v') > -1 || titleText.indexOf('paste') > -1)) return item;
            }
            return null;
        };
        var custom = [];
        var copyItem = findNative('copy');
        custom.push({
            title: loginUserLanguageResource.contextMenu_copy || (copyItem ? copyItem.title : '复制'),
            shortcut: copyItem ? copyItem.shortcut : 'Ctrl+C',
            onclick: function () { helper.copyFromCell(worksheet, x, y); }
        });
        var pasteItem = findNative('paste');
        custom.push({
            title: loginUserLanguageResource.contextMenu_paste || (pasteItem ? pasteItem.title : '粘贴'),
            shortcut: pasteItem ? pasteItem.shortcut : 'Ctrl+V',
            onclick: function () { helper.pasteToCell(worksheet, x, y); }
        });
        var rowIndex = parseInt(y, 10);
        if (options && typeof options.canRowOps === 'function' && options.canRowOps()
                && !isNaN(rowIndex) && rowIndex >= 0) {
            custom.push({
                title: loginUserLanguageResource.contextMenu_insertRowAbove || '上方插入行',
                onclick: function () {
                    try { worksheet.insertRow(1, rowIndex, true); } catch (err) {}
                    if (helper.applyStyles) helper.applyStyles();
                }
            });
            custom.push({
                title: loginUserLanguageResource.contextMenu_insertRowBelow || '下方插入行',
                onclick: function () {
                    try { worksheet.insertRow(1, rowIndex, false); } catch (err) {}
                    if (helper.applyStyles) helper.applyStyles();
                }
            });
            custom.push({
                title: loginUserLanguageResource.contextMenu_removeRow || '删除行',
                onclick: function () {
                    var selectedRows = worksheet.getSelectedRows ? worksheet.getSelectedRows() : [];
                    try {
                        if (selectedRows && selectedRows.length > 0) worksheet.deleteRow();
                        else worksheet.deleteRow(rowIndex);
                    } catch (err) {}
                    if (helper.applyStyles) helper.applyStyles();
                }
            });
        }
        return custom;
    };
}

// ==================== 主表（辅件设备列表） ====================
var AuxiliaryDeviceInfoJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true;
        helper.colHeaders = [];
        helper.columns = [];
        helper.fields = ['id', 'specificType', 'name', 'manufacturer', 'model', 'remark', 'sort'];
        helper.fieldToIndex = {};
        for (var i = 0; i < helper.fields.length; i++) {
            helper.fieldToIndex[helper.fields[i].toLowerCase()] = i;
        }
        helper.dataLength = 0;
        helper._loading = false;
        helper._silent = false;
        helper._styleTimer = null;
        helper._resizeTimer = null;
        helper._headerMouseDown = false;
        helper._selectedRow = null;
        helper._pendingRow = null;
        helper._mouseDown = false;
        helper._saving = false;
        helper._savingAt = 0;

        helper.AllData = {};
        helper.updatelist = [];
        helper.delidslist = [];
        helper.insertlist = [];
        helper.editNameList = [];

        helper.colHeaders = [
            loginUserLanguageResource.idx,
            loginUserLanguageResource.type || '类型',
            loginUserLanguageResource.deviceName,
            loginUserLanguageResource.manufacturer,
            loginUserLanguageResource.model,
            loginUserLanguageResource.remark,
            loginUserLanguageResource.sequenceNumber
        ];

        helper.normalize = function (v) {
            if (v === '\u00A0') return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.hasData = function () {
            return helper.sheet != null && helper.dataLength > 0;
        };
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function (row) {
                return row.map(function (cell) { return helper.normalize(cell); });
            });
        };
        helper.getRowData = function (row) {
            var d = helper.getData();
            return d[parseInt(row, 10)] || [];
        };
        helper.getColumnData = function (col) {
            return helper.getData().map(function (row) { return row[col]; });
        };
        helper.getValue = function (row, prop) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return '';
            return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
        };
        helper.setValueSilent = function (row, prop, value) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return;
            helper._silent = true;
            try {
                helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
            } finally {
                helper._silent = false;
            }
        };

        helper.isCellReadOnly = function (col, row) {
            col = parseInt(col, 10);
            if (getAuxiliaryEditFlag() !== 1) return true;
            if (helper.dataLength === 0) return true;
            if (col === 0 || col === 1) return true;
            return false;
        };
        helper.legacyCheck = function (fn, value, row, col) {
            var ok = true;
            var fake = {
                getCellAt: function (r, c) {
                    return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                },
                columns: helper.columns
            };
            try {
                fn(value, function (result) { ok = result; }, row, col, fake);
            } catch (e) {
                ok = true;
            }
            return ok;
        };
        helper.isValidField = function (field, value, row, col) {
            if (field === 'sort') {
                return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, value, row, col);
            }
            return true;
        };

        helper.to2DArray = function (data) {
            var list = data || [];
            var rows = [];
            for (var i = 0; i < list.length; i++) {
                var row = list[i] || {};
                var arr = [];
                for (var j = 0; j < helper.fields.length; j++) {
                    var v = row[helper.fields[j]];
                    arr.push((v === null || v === undefined) ? '' : v);
                }
                rows.push(arr);
            }
            if (rows.length === 0) {
                rows.push(['', '', '', '', '', '', '']);
            }
            return rows;
        };

        helper.getSheetRoot = function () {};
        helper.focusSheet = function () {};
        attachAuxiliaryJspClipboard(helper);

        helper.syncEmptyRow = function () {
            if (!helper.sheet) return;
            try {
                helper.sheet.showRow(0);
                if (helper.dataLength === 0) helper.sheet.hideRow(0);
            } catch (e) {}
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', '#000000', 'important');
                        }
                        var field = helper.fields[c];
                        var ro = helper.isCellReadOnly(c, r);
                        if (ro) el.classList.add('readonly');
                        else el.classList.remove('readonly');
                        var bg = ro ? 'rgb(245, 245, 245)' : '';
                        var val = helper.normalize(d[r][c]);
                        if (!ro && !helper.isValidField(field, val, r, c)) {
                            bg = '#f09614';
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 80);
        };

        helper.applyFrozenColumns = function (instance) {
            applyJspFrozenColumns(instance, helper.divid, helper.fieldToIndex['name']);
        };

        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitAuxiliaryJspColumns(helper, helper.sheet, containerWidth);
        };

        helper.buildColumns = function () {
            var isEdit = getAuxiliaryEditFlag() === 1;
            var columns = [
                { type: 'hidden', title: helper.colHeaders[0], width: 0, readOnly: true },
                { type: 'hidden', title: helper.colHeaders[1], width: 0, readOnly: true },
                { type: 'text', title: helper.colHeaders[2], width: 150, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[3], width: 120, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[4], width: 120, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[5], width: 180, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[6], width: 80, readOnly: !isEdit }
            ];
            helper.columns = columns;
            return columns;
        };

        helper.clearSelectionInfo = function () {
            helper._selectedRow = null;
            helper._pendingRow = null;
            var startCmp = Ext.getCmp("AuxiliaryDeviceSelectRow_Id");
            var endCmp = Ext.getCmp("AuxiliaryDeviceSelectEndRow_Id");
            if (startCmp) startCmp.setValue('');
            if (endCmp) endCmp.setValue('');
        };

        // 右侧表的创建/销毁会同步新建 jspreadsheet 并改写全局 jspreadsheet.current，
        // 而库的拖选依赖 mousemove 时 current 指向本表；在 mousedown 阶段加载右侧表
        // 会让本次拖选失效（要再点一次起始单元格才能拖）。因此选区变化只记录起始行，
        // 真正加载推迟到 mouseup 统一触发。
        helper.scheduleRightPane = function (startRow) {
            helper._pendingRow = startRow;
            if (helper._mouseDown) return;
            helper.flushRightPane();
        };

        helper.flushRightPane = function () {
            var startRow = helper._pendingRow;
            if (startRow === null || startRow === undefined) return;
            helper._pendingRow = null;
            if (!helper.hasData()) return;
            if (helper._selectedRow !== null && String(helper._selectedRow) === String(startRow)) return;
            helper._selectedRow = startRow;
            var recordId = helper.getValue(startRow, 'id');
            var specificType = helper.getValue(startRow, 'specificType');
            var name = helper.getValue(startRow, 'name');
            CreateAndLoadAuxiliaryDeviceDetailsTable(recordId === '' ? 0 : recordId,
                specificType === '' ? 0 : specificType, name);
        };

        helper.handleSelection = function (startRow, endRow) {
            if (!helper.hasData()) {
                helper.clearSelectionInfo();
                return;
            }
            if (startRow < 0) startRow = 0;
            if (endRow < 0) endRow = 0;
            if (startRow > endRow) {
                var tmp = startRow;
                startRow = endRow;
                endRow = tmp;
            }
            if (startRow >= helper.dataLength) startRow = helper.dataLength - 1;
            if (endRow >= helper.dataLength) endRow = helper.dataLength - 1;
            var startCmp = Ext.getCmp("AuxiliaryDeviceSelectRow_Id");
            var endCmp = Ext.getCmp("AuxiliaryDeviceSelectEndRow_Id");
            if (startCmp) startCmp.setValue(startRow);
            if (endCmp) endCmp.setValue(endRow);
            helper.scheduleRightPane(startRow);
        };

        helper.focusCell = function (row, prop) {
            if (!helper.sheet) return;
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined) return;
            try {
                helper.sheet.updateSelectionFromCoords(idx, parseInt(row, 10));
            } catch (e) {}
        };

        helper.bindEvents = function (element) {
            $(element).off('.jspAuxMainSelect');
            element.addEventListener('mousedown', function (e) {
                var node = e.target;
                var inThead = false;
                while (node && node !== element) {
                    if (node.tagName && String(node.tagName).toLowerCase() === 'thead') {
                        inThead = true;
                        break;
                    }
                    node = node.parentNode;
                }
                if (inThead) {
                    helper._headerMouseDown = true;
                    helper.clearSelectionInfo();
                } else {
                    helper._mouseDown = true;
                }
            }, true);
            if (!document.__jspAuxHeaderHelpers) {
                document.__jspAuxHeaderHelpers = [];
            }
            if (document.__jspAuxHeaderHelpers.indexOf(helper) < 0) {
                document.__jspAuxHeaderHelpers.push(helper);
            }
            if (!document.__jspAuxHeaderMouseUpBound) {
                document.__jspAuxHeaderMouseUpBound = true;
                document.addEventListener('mouseup', function () {
                    // 鼠标抬起后再统一加载右侧表，避免 mousedown 阶段重入打断拖选
                    var list = document.__jspAuxHeaderHelpers || [];
                    for (var i = 0; i < list.length; i++) {
                        var h = list[i];
                        if (h && h.sheet) {
                            h._mouseDown = false;
                            try { h.flushRightPane(); } catch (e) {}
                        }
                    }
                    var o = window.__jspAuxClipboardOwner;
                    if (o && o.helper && o.helper.focusSheet) o.helper.focusSheet();
                    setTimeout(function () {
                        var arr = document.__jspAuxHeaderHelpers || [];
                        for (var j = 0; j < arr.length; j++) {
                            if (arr[j] && arr[j].sheet) arr[j]._headerMouseDown = false;
                        }
                    }, 0);
                }, true);
            }
            // 点击行号/单元格后保持本表焦点，避免右侧联动表初始化抢走键盘
            $(element).on('mousedown.jspAuxMainSelect', 'td[data-y]', function (e) {
                if (!helper.sheet) return;
                if (!helper.sheet.edition || !helper.sheet.edition[0]) {
                    helper.focusSheet();
                }
            });
        };

        helper.createTable = function (rows) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var columns = helper.buildColumns();
            var self = helper;
            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: createAuxiliaryJspContextMenuHandler(helper, null),
                columnHeaderHeight: [30],
                onload: function () {
                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                        helper.sheet = worksheets[0];
                    }
                    helper.applyFrozenColumns(helper.sheet);
                    helper.fitColumns(element.clientWidth);
                    helper.applyStyles();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    if (helper._loading || helper._silent) return value;
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (helper.isCellReadOnly(colIdx, rowIdx)) {
                        return instance.getValueFromCoords(colIdx, rowIdx);
                    }
                    return value;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    if (helper._loading || helper._silent) return;
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (isNaN(colIdx) || isNaN(rowIdx) || colIdx < 0 || rowIdx < 0) return;
                    var nv = helper.normalize(value);
                    var ov = helper.normalize(oldValue);
                    if (String(nv) === String(ov)) {
                        helper.applyStyles();
                        return;
                    }
                    var idIdx = helper.fieldToIndex['id'];
                    var id = helper.normalize(instance.getValueFromCoords(idIdx, rowIdx));
                    if (id !== '' && parseInt(id, 10) > 0) {
                        var rowData = helper.getRowData(rowIdx);
                        var record = {};
                        for (var j = 0; j < self.fields.length; j++) {
                            record[self.fields[j]] = helper.normalize(rowData[j]);
                        }
                        self.updateExpressCount(record);
                    }
                    helper.applyStyles();
                },
                onselection: function (instance, x1, y1, x2, y2) {
                    if (helper._headerMouseDown) {
                        helper.clearSelectionInfo();
                        return;
                    }
                    if (y1 === null || y1 === undefined || y2 === null || y2 === undefined) {
                        helper.clearSelectionInfo();
                        return;
                    }
                    var r1 = parseInt(y1, 10);
                    var r2 = parseInt(y2, 10);
                    if (isNaN(r1) || isNaN(r2) || r1 < 0 || r2 < 0) {
                        helper.clearSelectionInfo();
                        return;
                    }
                    helper.handleSelection(Math.min(r1, r2), Math.max(r1, r2));
                },
                worksheets: [{
                    data: rows,
                    columns: columns,
                    defaultRowHeight: 23,
                    freezeColumns: 0,
                    allowInsertRow: false,
                    allowManualInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: true,
                    columnResize: true,
                    rowResize: true,
                    columnDrag: false,
                    rowDrag: false
                }]
            });
            helper.sheet = worksheets[0];
            helper.bindEvents(element);
            helper.bindClipboardKeys(element, helper.sheet);
            bindAuxiliaryJspTooltip(helper, element, function (e, $td, x, y) {
                if (e.buttons === 1 && helper.hasData()) {
                    if (y >= 0 && y < helper.dataLength) {
                        var endCmp = Ext.getCmp("AuxiliaryDeviceSelectEndRow_Id");
                        if (endCmp) {
                            endCmp.setValue(y);
                        }
                    }
                }
            });
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            var rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.showRow(0);
                    helper.sheet.setData(rows);
                } finally {
                    helper._loading = false;
                }
            }
            helper.syncEmptyRow();
            helper.applyStyles();
            helper.fitColumns();
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._mouseDown = false;
            helper._pendingRow = null;
            helper._selectedRow = null;
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspAuxMainSelect').off('.jspAuxTip');
            if (document.__jspAuxHeaderHelpers) {
                var idx = document.__jspAuxHeaderHelpers.indexOf(helper);
                if (idx >= 0) document.__jspAuxHeaderHelpers.splice(idx, 1);
            }
            var owner = window.__jspAuxClipboardOwner;
            if (owner && owner.helper === helper) {
                owner.element = null;
                owner.sheet = null;
                owner.helper = null;
            }
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        helper.insertExpressCount = function () {
            var idsdata = helper.getColumnData(0);
            for (var i = 0; i < idsdata.length; i++) {
                // jspreadsheet 空单元格为 ''（Handsontable 为 null），统一按未保存的新行处理
                if (idsdata[i] == null || idsdata[i] === '' || idsdata[i] < 0) {
                    var rowdata = helper.getRowData(i);
                    if (rowdata != null) {
                        var record = {};
                        for (var j = 0; j < helper.fields.length; j++) {
                            record[helper.fields[j]] = helper.normalize(rowdata[j]);
                        }
                        if (!isNotVal(record.name)) continue;
                        helper.insertlist.push(record);
                    }
                }
            }
            if (helper.insertlist.length != 0) {
                helper.AllData.insertlist = helper.insertlist;
            }
        };

        helper.saveData = function () {
            if (helper.sheet == null) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }
            var now = new Date().getTime();
            if (helper._saving && (now - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = now;
            if (!helper.hasData()) {
                helper._saving = false;
                helper._savingAt = 0;
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }
            helper.insertExpressCount();
            var auxiliaryDeviceSpecificType = getAuxiliaryDeviceSpecificTypeValue();

            var DeviceSelectRow = Ext.getCmp("AuxiliaryDeviceSelectRow_Id").getValue();
            var selectedRow = parseInt(DeviceSelectRow, 10);
            var deviceId = '';
            if (isNotVal(DeviceSelectRow) && !isNaN(selectedRow) && selectedRow >= 0
                    && selectedRow < helper.dataLength) {
                deviceId = helper.getValue(selectedRow, 'id');
            }
            var detailsSaveDataJson = '';
            if (deviceId !== '' && parseInt(deviceId, 10) > 0) {
                var currentDetailType = parseInt(auxiliaryDeviceSpecificType, 10);
                if (isNaN(currentDetailType)) currentDetailType = 0;
                var loadedDetailType = parseInt(auxiliaryDeviceDetailsLoadedSpecificType, 10);
                if (isNaN(loadedDetailType)) loadedDetailType = -1;
                var currentDeviceIdStr = String(deviceId == null ? '' : deviceId).replace(/^\s+|\s+$/g, '');
                var loadedDeviceIdStr = String(auxiliaryDeviceDetailsLoadedDeviceId == null ? '' : auxiliaryDeviceDetailsLoadedDeviceId).replace(/^\s+|\s+$/g, '');
                // 详细信息表尚未按当前设备/类型加载完成时不允许保存，避免提交旧表或空表覆盖详情
                if (auxiliaryDeviceDetailsJspreadsheetHelper == null
                        || auxiliaryDeviceDetailsPending
                        || loadedDeviceIdStr !== currentDeviceIdStr
                        || loadedDetailType !== currentDetailType) {
                    helper._saving = false;
                    helper._savingAt = 0;
                    Ext.MessageBox.alert(loginUserLanguageResource.tip,
                        loginUserLanguageResource.loadingData || loginUserLanguageResource.wait);
                    return;
                }
                var auxiliaryDeviceDetailsSaveData = {};
                auxiliaryDeviceDetailsSaveData.deviceId = parseInt(deviceId, 10);
                auxiliaryDeviceDetailsSaveData.auxiliaryDeviceSpecificType = auxiliaryDeviceSpecificType;
                auxiliaryDeviceDetailsSaveData.auxiliaryDeviceDetailsList = [];
                var detailsData = auxiliaryDeviceDetailsJspreadsheetHelper.getData();
                var detailsNormalize = auxiliaryDeviceDetailsJspreadsheetHelper.normalize;
                for (var index = 0; index < detailsData.length; index++) {
                    var itemName = detailsNormalize(detailsData[index][1]);
                    if (isNotVal(itemName)) {
                        var itemValue = isNotVal(detailsNormalize(detailsData[index][2]))
                            ? String(detailsNormalize(detailsData[index][2])) : "";
                        var itemUnit = isNotVal(detailsNormalize(detailsData[index][3]))
                            ? String(detailsNormalize(detailsData[index][3])) : "";
                        var itemCode = isNotVal(detailsNormalize(detailsData[index][4]))
                            ? String(detailsNormalize(detailsData[index][4])) : "";
                        if (auxiliaryDeviceSpecificType == 1 && itemCode.toUpperCase() == 'structureType'.toUpperCase()) {
                            if (itemValue == loginUserLanguageResource.pumpingUnitStructureType1) {
                                itemValue = '1';
                            } else if (itemValue == loginUserLanguageResource.pumpingUnitStructureType2) {
                                itemValue = '2';
                            } else if (itemValue == loginUserLanguageResource.pumpingUnitStructureType3) {
                                itemValue = '3';
                            }
                        } else if (auxiliaryDeviceSpecificType == 1 && itemCode.toUpperCase() == 'crankRotationDirection'.toUpperCase()) {
                            if (itemValue == loginUserLanguageResource.clockwise) {
                                itemValue = 'Clockwise';
                            } else if (itemValue == loginUserLanguageResource.anticlockwise) {
                                itemValue = 'Anticlockwise';
                            } else {
                                itemValue = '';
                            }
                        }
                        var detailItem = {};
                        detailItem.deviceId = parseInt(deviceId, 10);
                        detailItem.itemName = String(itemName);
                        detailItem.itemValue = itemValue;
                        detailItem.itemUnit = itemUnit;
                        detailItem.itemCode = itemCode;
                        auxiliaryDeviceDetailsSaveData.auxiliaryDeviceDetailsList.push(detailItem);
                    }
                }
                detailsSaveDataJson = JSON.stringify(auxiliaryDeviceDetailsSaveData);
            }

            Ext.Ajax.request({
                method: 'POST',
                url: context + '/wellInformationManagerController/saveAuxiliaryDeviceHandsontableData',
                success: function (response) {
                    helper._saving = false;
                    helper._savingAt = 0;
                    var rdata = null;
                    try { rdata = Ext.JSON.decode(response.responseText); } catch (e) { rdata = null; }
                    if (rdata && rdata.success) {
                        var saveInfo = loginUserLanguageResource.savedSuccessfully;
                        if (rdata.collisionCount > 0) {
                            saveInfo = loginUserLanguageResource.savedSuccessfully + ":" + rdata.successCount + ','
                                + loginUserLanguageResourceFirstLower.saveFailed + ':<font color="red">' + rdata.collisionCount + '</font>';
                            for (var k = 0; k < rdata.list.length; k++) {
                                saveInfo += '<br/><font color="red"> ' + rdata.list[k] + '</font>';
                            }
                        }
                        helper.clearContainer();
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, saveInfo);
                        CreateAndLoadAuxiliaryDeviceInfoTable();
                    } else {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip,
                            "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                    }
                },
                failure: function () {
                    helper._saving = false;
                    helper._savingAt = 0;
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                    helper.clearContainer();
                },
                callback: function () {
                    helper._saving = false;
                    helper._savingAt = 0;
                },
                params: {
                    deviceId: deviceId,
                    auxiliaryDeviceSpecificType: auxiliaryDeviceSpecificType,
                    data: JSON.stringify(helper.AllData),
                    deviceType: getDeviceTypeFromTabId("AuxiliaryDeviceManagerTabPanel"),
                    auxiliaryDeviceDetailsSaveData: detailsSaveDataJson
                }
            });
        };

        helper.delExpressCount = function (ids) {
            $.each(ids, function (index, id) {
                if (id != null) {
                    helper.delidslist.push(id);
                }
            });
            helper.AllData.delidslist = helper.delidslist;
        };
        helper.screening = function () {
            if (helper.updatelist.length != 0 && helper.delidslist.length != 0) {
                for (var i = 0; i < helper.delidslist.length; i++) {
                    for (var j = helper.updatelist.length - 1; j >= 0; j--) {
                        if (helper.updatelist[j].id == helper.delidslist[i]) {
                            helper.updatelist.splice(j, 1);
                        }
                    }
                }
                helper.AllData.updatelist = helper.updatelist;
            }
        };
        helper.updateExpressCount = function (data) {
            if (!data || JSON.stringify(data) == "{}") return;
            var flag = true;
            for (var index = 0; index < helper.updatelist.length; index++) {
                if (String(helper.updatelist[index].id) === String(data.id)) {
                    flag = false;
                    helper.updatelist[index] = data;
                    break;
                }
            }
            if (flag) helper.updatelist.push(data);
            helper.AllData.updatelist = helper.updatelist;
        };
        helper.clearContainer = function () {
            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];
            helper.editNameList = [];
        };

        return helper;
    }
};

// ==================== 详细信息表 ====================
var AuxiliaryDeviceDetailsJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.specificType = 0;
        helper.dataLength = 0;
        helper._loading = false;
        helper._styleTimer = null;
        helper._resizeTimer = null;
        helper.fields = ['id', 'itemName', 'itemValue', 'itemUnit', 'itemCode'];
        helper.fieldToIndex = {};
        for (var i = 0; i < helper.fields.length; i++) {
            helper.fieldToIndex[helper.fields[i].toLowerCase()] = i;
        }
        helper.colHeaders = [
            loginUserLanguageResource.idx,
            loginUserLanguageResource.variable,
            loginUserLanguageResource.value,
            loginUserLanguageResource.unit,
            'itemCode'
        ];
        // 初始化剪贴板/焦点方法（getSheetRoot、focusSheet、bindClipboardKeys 等），
        // 否则 createTable 中调用 bindClipboardKeys 会抛异常，导致加载状态无法复位
        attachAuxiliaryJspClipboard(helper);

        helper.normalize = function (v) {
            if (v === '\u00A0') return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function (row) {
                return row.map(function (cell) { return helper.normalize(cell); });
            });
        };
        helper.getRowData = function (row) {
            var d = helper.getData();
            return d[parseInt(row, 10)] || [];
        };
        helper.getValue = function (row, prop) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return '';
            return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
        };
        helper.isEditMode = function () {
            return getAuxiliaryEditFlag() === 1;
        };
        helper.isDropdownRow = function (y) {
            if (helper.specificType !== 1) return false;
            var row = parseInt(y, 10);
            return row === 0 || row === 2;
        };
        helper.getOptionsForRow = function (y) {
            if (helper.specificType !== 1) return [];
            var row = parseInt(y, 10);
            if (row === 0) {
                return [
                    loginUserLanguageResource.pumpingUnitStructureType1,
                    loginUserLanguageResource.pumpingUnitStructureType2,
                    loginUserLanguageResource.pumpingUnitStructureType3
                ];
            }
            if (row === 2) {
                return [
                    loginUserLanguageResource.clockwise,
                    loginUserLanguageResource.anticlockwise
                ];
            }
            return [];
        };
        helper.getAllOptions = function () {
            var arr = [];
            var groups = [
                [loginUserLanguageResource.pumpingUnitStructureType1,
                    loginUserLanguageResource.pumpingUnitStructureType2,
                    loginUserLanguageResource.pumpingUnitStructureType3],
                [loginUserLanguageResource.clockwise, loginUserLanguageResource.anticlockwise]
            ];
            for (var i = 0; i < groups.length; i++) {
                for (var j = 0; j < groups[i].length; j++) {
                    if (groups[i][j] !== undefined && groups[i][j] !== null && String(groups[i][j]) !== ''
                            && arr.indexOf(String(groups[i][j])) < 0) {
                        arr.push(String(groups[i][j]));
                    }
                }
            }
            if (arr.length === 0) arr.push('\u00A0');
            return arr;
        };
        helper.isCellReadOnly = function (col, row) {
            col = parseInt(col, 10);
            if (!helper.isEditMode()) return true;
            if (helper.specificType === 1) {
                if (col !== 2) return true;
                return false;
            }
            // specificType=0：隐藏列不可改，其余可见列（变量/值/单位）可编辑
            if (col === 0 || col === 4) return true;
            return false;
        };
        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitAuxiliaryJspColumns(helper, helper.sheet, containerWidth);
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var edit = helper.isEditMode();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', '#000000', 'important');
                        }
                        var ro = helper.isCellReadOnly(c, r);
                        var bg = '';
                        if (!edit) {
                            bg = (c !== 2) ? 'rgb(245, 245, 245)' : '';
                        } else if (helper.specificType === 1) {
                            bg = (c !== 2) ? 'rgb(245, 245, 245)' : '';
                        } else {
                            bg = '';
                        }
                        if (helper.specificType === 1 && c === 2) {
                            if (edit && helper.isDropdownRow(r)) {
                                el.classList.remove('readonly');
                                el.classList.add('jss_dropdown');
                            } else {
                                el.classList.add('readonly');
                                el.classList.remove('jss_dropdown');
                                var raw = d[r][c];
                                var show = (raw === null || raw === undefined) ? '' : String(raw);
                                if (show === '\u00A0') show = '';
                                if (el.textContent !== show) el.textContent = show;
                            }
                        } else {
                            if (ro) el.classList.add('readonly');
                            else el.classList.remove('readonly');
                            if (helper.specificType === 1) el.classList.remove('jss_dropdown');
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 80);
        };

        helper.buildColumns = function () {
            var isEdit = helper.isEditMode();
            var columns = [];
            columns.push({
                type: 'hidden', title: helper.colHeaders[0], width: 0, readOnly: true
            });
            columns.push({
                type: 'text',
                title: helper.colHeaders[1],
                width: 120,
                readOnly: !isEdit || helper.specificType === 1
            });
            if (helper.specificType === 1) {
                columns.push({
                    type: 'dropdown',
                    title: helper.colHeaders[2],
                    width: 120,
                    readOnly: !isEdit,
                    autocomplete: true,
                    source: helper.getAllOptions(),
                    filter: function (element, cell, x, y, source) {
                        var opts = helper.getOptionsForRow(y);
                        return opts.length > 0 ? opts : source;
                    },
                    render: function (td, value, x, y) {
                        if (!td) return;
                        var show = (value === null || value === undefined) ? '' : String(value);
                        if (show === '\u00A0') show = '';
                        if (td.textContent !== show) td.textContent = show;
                        if (helper.isDropdownRow(y) && helper.isEditMode()) {
                            td.classList.add('jss_dropdown');
                            td.classList.remove('readonly');
                        } else {
                            td.classList.remove('jss_dropdown');
                            td.classList.add('readonly');
                        }
                    }
                });
            } else {
                columns.push({
                    type: 'text',
                    title: helper.colHeaders[2],
                    width: 120,
                    readOnly: !isEdit
                });
            }
            columns.push({
                type: 'text',
                title: helper.colHeaders[3],
                width: 80,
                readOnly: !isEdit || helper.specificType === 1
            });
            columns.push({
                type: 'hidden', title: helper.colHeaders[4], width: 0, readOnly: true
            });
            helper.columns = columns;
            return columns;
        };

        helper.to2DArray = function (data) {
            var list = data || [];
            var rows = [];
            for (var i = 0; i < list.length; i++) {
                var row = list[i] || {};
                rows.push([
                    row.id !== undefined && row.id !== null ? row.id : '',
                    row.itemName !== undefined && row.itemName !== null ? row.itemName : '',
                    row.itemValue !== undefined && row.itemValue !== null ? row.itemValue : '',
                    row.itemUnit !== undefined && row.itemUnit !== null ? row.itemUnit : '',
                    row.itemCode !== undefined && row.itemCode !== null ? row.itemCode : ''
                ]);
            }
            return rows;
        };

        helper.bindDetailsEvents = function (element) {
            $(element).off('.jspAuxDetailsEdit');
            // specificType=1 时 col2 为下拉列，非下拉行加了 readonly 阻止原生下拉，
            // 这里用 dblclick 代理原生文本输入（结构同库内置编辑器）
            $(element).on('dblclick.jspAuxDetailsEdit', 'td[data-x="2"]', function (e) {
                if (!helper.sheet || helper.specificType !== 1 || !helper.isEditMode()) return;
                var y = parseInt($(this).attr('data-y'), 10);
                var x = parseInt($(this).attr('data-x'), 10);
                if (isNaN(y) || x !== 2) return;
                if (helper.isDropdownRow(y)) return;
                var td = this;
                if ($(td).find('input.jspAuxTextEditor').length > 0) return;
                var rawValue = helper.sheet.getValueFromCoords(x, y);
                if (rawValue === '\u00A0' || rawValue === null || rawValue === undefined) rawValue = '';
                var rect = td.getBoundingClientRect();
                $(td).addClass('editor').empty();
                var input = $('<input type="text" class="jspAuxTextEditor" style="width:' + rect.width
                    + 'px;height:' + (rect.height - 2) + 'px;min-height:' + (rect.height - 2)
                    + 'px;font:inherit;">');
                input.val(String(rawValue));
                $(td).append(input);
                input.focus().select();
                var committed = false;
                var finish = function () {
                    if (committed) return true;
                    committed = true;
                    input.remove();
                    $(td).removeClass('editor');
                    return false;
                };
                var commit = function () {
                    var v = input.val();
                    if (finish()) return;
                    helper.sheet.setValueFromCoords(x, y, v, true);
                    helper.applyStyles();
                };
                input.on('blur', commit);
                input.on('keydown', function (ev) {
                    if (ev.keyCode === 13) {
                        ev.preventDefault();
                        commit();
                    } else if (ev.keyCode === 27) {
                        ev.preventDefault();
                        finish();
                        helper.applyStyles();
                    }
                });
            });
        };

        helper.createTable = function (rows) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var columns = helper.buildColumns();
            var isEdit = helper.isEditMode();
            var rowOps = isEdit && helper.specificType !== 1;
            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: createAuxiliaryJspContextMenuHandler(helper, {
                    canRowOps: function () { return isEdit && helper.specificType !== 1; }
                }),
                columnHeaderHeight: [30],
                onload: function () {
                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                        helper.sheet = worksheets[0];
                    }
                    helper.fitColumns(element.clientWidth);
                    helper.applyStyles();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    if (helper._loading) return value;
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (!helper.isEditMode()) {
                        return instance.getValueFromCoords(colIdx, rowIdx);
                    }
                    if (colIdx === 0 || colIdx === 4) {
                        return instance.getValueFromCoords(colIdx, rowIdx);
                    }
                    if (helper.specificType === 1) {
                        if (colIdx !== 2) {
                            return instance.getValueFromCoords(colIdx, rowIdx);
                        }
                        if (helper.isDropdownRow(rowIdx)) {
                            var opts = helper.getOptionsForRow(rowIdx);
                            var v = helper.normalize(value);
                            if (v !== '' && opts.indexOf(String(v)) < 0) {
                                return instance.getValueFromCoords(colIdx, rowIdx);
                            }
                        }
                    }
                    return value;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    if (helper._loading) return;
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (colIdx < 0 || rowIdx < 0) return;
                    var nv = helper.normalize(value);
                    var ov = helper.normalize(oldValue);
                    if (String(nv) === String(ov)) return;
                    if (colIdx === 2) {
                        var itemCode = helper.getValue(rowIdx, 'itemCode');
                        if (String(itemCode) === 'stroke') {
                            var comb = Ext.getCmp("AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id");
                            if (comb != undefined) {
                                var strokeDataArr = String(nv).split(",");
                                var strokeCombData = [];
                                for (var i = 0; i < strokeDataArr.length; i++) {
                                    strokeCombData.push([strokeDataArr[i], strokeDataArr[i]]);
                                }
                                comb.getStore().loadData(strokeCombData);
                            }
                        }
                    }
                    helper.applyStyles();
                },
                worksheets: [{
                    data: rows,
                    columns: columns,
                    defaultRowHeight: 23,
                    freezeColumns: 0,
                    allowInsertRow: rowOps,
                    allowManualInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: rowOps,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    columnDrag: false,
                    rowDrag: false
                }]
            });
            helper.sheet = worksheets[0];
            helper.bindDetailsEvents(element);
            helper.bindClipboardKeys(element, helper.sheet);
            bindAuxiliaryJspTooltip(helper, element);
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            var rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.setData(rows);
                } finally {
                    helper._loading = false;
                }
            }
            helper.applyStyles();
            helper.fitColumns();
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspAuxDetailsEdit').off('.jspAuxTip');
            var owner = window.__jspAuxClipboardOwner;
            if (owner && owner.helper === helper) {
                owner.element = null;
                owner.sheet = null;
                owner.helper = null;
            }
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        return helper;
    }
};

// ==================== 抽油机示功图数据表（PRTF） ====================
var PumpingUnitPRTFJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true;
        helper.dataLength = 0;
        helper._loading = false;
        helper._styleTimer = null;
        helper._resizeTimer = null;
        helper._saving = false;
        helper._savingAt = 0;
        helper.AllData = [];
        helper.fields = ['CrankAngle', 'PR', 'TF'];
        helper.fieldToIndex = { crankangle: 0, pr: 1, tf: 2 };
        helper.colHeaders = [
            loginUserLanguageResource.crankAngle + '(°)',
            loginUserLanguageResource.pumpingUnitPR + '(%)',
            loginUserLanguageResource.pumpingUnitTF + '(m)'
        ];
        // 初始化剪贴板/焦点方法，供 createTable 中的 bindClipboardKeys 调用
        attachAuxiliaryJspClipboard(helper);

        helper.normalize = function (v) {
            if (v === '\u00A0') return '';
            return (v === null || v === undefined) ? '' : v;
        };
        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData().map(function (row) {
                return row.map(function (cell) { return helper.normalize(cell); });
            });
        };
        helper.getRowData = function (row) {
            var d = helper.getData();
            return d[parseInt(row, 10)] || [];
        };
        helper.getValue = function (row, prop) {
            var idx = helper.fieldToIndex[String(prop).toLowerCase()];
            if (idx === undefined || !helper.sheet) return '';
            return helper.normalize(helper.sheet.getValueFromCoords(idx, parseInt(row, 10)));
        };
        helper.isEditMode = function () {
            return getAuxiliaryEditFlag() === 1;
        };
        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitAuxiliaryJspColumns(helper, helper.sheet, containerWidth);
        };
        helper.legacyCheck = function (fn, value, row, col) {
            var ok = true;
            var fake = {
                getCellAt: function (r, c) {
                    return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
                },
                columns: helper.columns
            };
            try {
                fn(value, function (result) { ok = result; }, row, col, fake);
            } catch (e) {
                ok = true;
            }
            return ok;
        };
        helper.isValidField = function (field, value, row, col) {
            return helper.legacyCheck(jspreadsheetDataCheck_Num_Nullable, value, row, col);
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var edit = helper.isEditMode();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.fields.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        el.style.setProperty('color', '#000000', 'important');
                        el.style.whiteSpace = 'nowrap';
                        el.style.overflow = 'hidden';
                        el.style.textOverflow = 'ellipsis';
                        var children = el.getElementsByTagName('*');
                        for (var k = 0; k < children.length; k++) {
                            children[k].style.setProperty('color', '#000000', 'important');
                        }
                        if (edit) el.classList.remove('readonly');
                        else el.classList.add('readonly');
                        var bg = '';
                        var val = helper.normalize(d[r][c]);
                        if (edit && !helper.isValidField(helper.fields[c], val, r, c)) {
                            bg = '#f09614';
                        }
                        el.style.backgroundColor = bg;
                    }
                }
            }, 80);
        };

        helper.to2DArray = function (data) {
            var list = data || [];
            var rows = [];
            for (var i = 0; i < list.length; i++) {
                var row = list[i] || {};
                rows.push([
                    row.CrankAngle !== undefined && row.CrankAngle !== null ? row.CrankAngle : '',
                    row.PR !== undefined && row.PR !== null ? row.PR : '',
                    row.TF !== undefined && row.TF !== null ? row.TF : ''
                ]);
            }
            return rows;
        };

        helper.createTable = function (rows) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var isEdit = helper.isEditMode();
            var columns = [
                { type: 'text', title: helper.colHeaders[0], width: 150, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[1], width: 150, readOnly: !isEdit },
                { type: 'text', title: helper.colHeaders[2], width: 150, readOnly: !isEdit }
            ];
            helper.columns = columns;
            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                contextMenu: createAuxiliaryJspContextMenuHandler(helper, {
                    canRowOps: function () { return isEdit; }
                }),
                columnHeaderHeight: [30],
                onload: function () {
                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                        helper.sheet = worksheets[0];
                    }
                    helper.fitColumns(element.clientWidth);
                    helper.applyStyles();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    if (helper._loading) return value;
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (!helper.isEditMode()) {
                        return instance.getValueFromCoords(colIdx, rowIdx);
                    }
                    return value;
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    if (helper._loading) return;
                    var nv = helper.normalize(value);
                    var ov = helper.normalize(oldValue);
                    if (String(nv) === String(ov)) return;
                    helper.applyStyles();
                },
                worksheets: [{
                    data: rows,
                    columns: columns,
                    defaultRowHeight: 23,
                    freezeColumns: 0,
                    allowInsertRow: isEdit,
                    allowManualInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: isEdit,
                    allowDeleteColumn: false,
                    columnSorting: false,
                    columnResize: true,
                    rowResize: true,
                    columnDrag: false,
                    rowDrag: false
                }]
            });
            helper.sheet = worksheets[0];
            helper.bindClipboardKeys(element, helper.sheet);
            bindAuxiliaryJspTooltip(helper, element);
            helper.applyStyles();
        };

        helper.loadData = function (data) {
            var list = data || [];
            helper.dataLength = list.length;
            var rows = helper.to2DArray(list);
            if (helper.sheet == null) {
                helper.createTable(rows);
            } else {
                helper._loading = true;
                try {
                    helper.sheet.setData(rows);
                } finally {
                    helper._loading = false;
                }
            }
            helper.applyStyles();
            helper.fitColumns();
        };

        helper.saveData = function () {
            if (helper.sheet == null) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }
            var now = new Date().getTime();
            if (helper._saving && (now - helper._savingAt) < 30000) return;
            var selectedDeviceId = 0;
            var stroke = '';
            var comb = Ext.getCmp("AuxiliaryDevicePumpingUnitPRTFStrokeComb_Id");
            if (comb != undefined) stroke = comb.rawValue;
            var selectRowValue = Ext.getCmp("AuxiliaryDeviceSelectRow_Id").getValue();
            if (isNotVal(selectRowValue) && auxiliaryDeviceInfoJspreadsheetHelper != null
                    && auxiliaryDeviceInfoJspreadsheetHelper.hasData()) {
                var row = parseInt(selectRowValue, 10);
                if (!isNaN(row) && row >= 0 && row < auxiliaryDeviceInfoJspreadsheetHelper.dataLength) {
                    var idVal = auxiliaryDeviceInfoJspreadsheetHelper.getValue(row, 'id');
                    if (idVal !== '' && parseInt(idVal, 10) > 0) {
                        selectedDeviceId = parseInt(idVal, 10);
                    }
                }
            }
            if (selectedDeviceId <= 0) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
                return;
            }
            helper._saving = true;
            helper._savingAt = now;
            var strokePRTFData = {};
            strokePRTFData.Stroke = stroke;
            strokePRTFData.PRTF = [];
            var PRTFData = helper.getData();
            for (var i = 0; i < PRTFData.length; i++) {
                var CrankAngle = PRTFData[i][0];
                var PR = PRTFData[i][1];
                var TF = PRTFData[i][2];
                if (isNumber(CrankAngle) && isNumber(PR) && isNumber(TF)) {
                    strokePRTFData.PRTF.push({
                        CrankAngle: parseFloat(CrankAngle),
                        PR: parseFloat(PR),
                        TF: parseFloat(TF)
                    });
                }
            }
            Ext.Ajax.request({
                method: 'POST',
                url: context + '/wellInformationManagerController/savePumpingPRTFData',
                success: function (response) {
                    var rdata = null;
                    try { rdata = Ext.JSON.decode(response.responseText); } catch (e) { rdata = null; }
                    if (rdata && rdata.success) {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                    } else {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.saveFailed);
                    }
                },
                failure: function () {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                },
                callback: function () {
                    helper._saving = false;
                    helper._savingAt = 0;
                },
                params: {
                    data: JSON.stringify(strokePRTFData),
                    deviceId: selectedDeviceId
                }
            });
        };
        helper.clearContainer = function () {
            helper.AllData = [];
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            var element = document.getElementById(helper.divid);
            if (element) $(element).off('.jspAuxTip');
            var owner = window.__jspAuxClipboardOwner;
            if (owner && owner.helper === helper) {
                owner.element = null;
                owner.sheet = null;
                owner.helper = null;
            }
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        return helper;
    }
};
