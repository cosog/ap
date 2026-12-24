var importDisplayUnitAcqItemsJspreadsheetHelper = null;
var importDisplayUnitCtrlItemsJspreadsheetHelper = null;
Ext.define("AP.view.acquisitionUnit.ImportDisplayUnitWindow", {
    extend: 'Ext.window.Window',
    id: 'ImportDisplayUnitWindow_Id',
    alias: 'widget.ImportDisplayUnitWindow',
    layout: 'fit',
    title: loginUserLanguageResource.importDisplayUnit,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader: true, //True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
    //    constrain: true,
    closable: false,          // 禁用内置按钮，完全自定义
    maximizable: false,
    minimizable: false,
    collapsible: false,
    width: 1500,
    minWidth: 1500,
    height: 700,
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
            tbar: [{
                xtype: 'form',
                id: 'DisplayUnitImportForm_Id',
                width: 300,
                bodyPadding: 0,
                frame: true,
                items: [{
                    xtype: 'filefield',
                    id: 'DisplayUnitImportFilefield_Id',
                    name: 'file',
                    fieldLabel: loginUserLanguageResource.uploadFile,
                    labelWidth: getLabelWidth(loginUserLanguageResource.uploadFile,loginUserLanguage),
                    width: '100%',
                    msgTarget: 'side',
                    allowBlank: true,
                    anchor: '100%',
                    draggable: true,
                    buttonText: loginUserLanguageResource.selectUploadFile,
                    accept: '.json',
                    listeners: {
                        change: function (cmp) {
                            submitImportedDisplayUnitFile();
                        }
                    }
        	    }, {
                    id: 'ImportDisplayUnitSelectItemType_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }, {
                    id: 'ImportDisplayUnitSelectItemId_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }]
    		}, {
                xtype: 'label',
                id: 'ImportDisplayUnitWinTabLabel_Id',
                hidden: true,
                html: ''
            }, {
                xtype: "hidden",
                id: 'ImportDisplayUnitWinDeviceType_Id',
                value: '0'
			}, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.saveAll,
                iconCls: 'save',
                handler: function (v, o) {
                    var treeStore = Ext.getCmp("ImportDisplayUnitContentTreeGridPanel_Id").getStore();
                    var count = treeStore.getCount();
                    var overlayCount = 0;
                    var collisionCount = 0;
                    for (var i = 0; i < count; i++) {
                        if (treeStore.getAt(i).data.classes == 1 && treeStore.getAt(i).data.saveSign == 1) {
                            overlayCount++;
                        } else if (treeStore.getAt(i).data.classes == 1 && treeStore.getAt(i).data.saveSign == 2) {
                            collisionCount++;
                        }
                    }
                    if (overlayCount > 0 || collisionCount > 0) {
                        var info = "";
                        if (overlayCount > 0) {
                            info += overlayCount + "个单元已存在";
                            if (collisionCount > 0) {
                                info += "，";
                            }
                        }
                        if (collisionCount > 0) {
                            info += overlayCount + "个单元无权限修改";
                        }
                        info += "！是否执行全部保存？";

                        Ext.Msg.confirm(loginUserLanguageResource.tip, info, function (btn) {
                            if (btn == "yes") {
                                saveAllImportedDisplayUnit();
                            }
                        });
                    } else {
                        saveAllImportedDisplayUnit();
                    }
                }
    	    }],
            layout: 'border',
            items: [{
                region: 'west',
                width: '25%',
                title: loginUserLanguageResource.uploadUnitList,
                layout: 'fit',
                split: true,
                collapsible: true,
                id: "importDisplayUnitTreePanel_Id"
            }, {
            	border: true,
            	region: 'center',
            	layout: "border",
            	items: [{
            		region: 'center',
            		layout: "border",
            		items: [{
                		region: 'center',
                		title:loginUserLanguageResource.acquisitionItemConfig,
                		id:"importDisplayUnitAcqItemsConfigTableInfoPanel_Id",
                        layout: 'fit',
                    	autoScroll: true,
                        scrollable: true,
                        html:'<div class="importDisplayUnitAcqItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importDisplayUnitAcqItemsConfigTableInfoDiv_id"></div></div>',
                        listeners: {
                            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            	if (importDisplayUnitAcqItemsJspreadsheetHelper && importDisplayUnitAcqItemsJspreadsheetHelper.sheet) {
                                    importDisplayUnitAcqItemsJspreadsheetHelper.resizeColumnsToFit(
                                        importDisplayUnitAcqItemsJspreadsheetHelper.sheet, width);
                                }
                            }
                        }
                	},{
                		region: 'south',
                    	height:'50%',
                    	title:loginUserLanguageResource.controlItemConfig,
                		id:"importDisplayUnitCtrlItemsConfigTableInfoPanel_Id",
                        layout: 'fit',
                    	autoScroll: true,
                        scrollable: true,
                        html:'<div class="importDisplayUnitCtrlItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importDisplayUnitCtrlItemsConfigTableInfoDiv_id"></div></div>',
                        listeners: {
                            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            	if (importDisplayUnitCtrlItemsJspreadsheetHelper && importDisplayUnitCtrlItemsJspreadsheetHelper.sheet) {
                                    importDisplayUnitCtrlItemsJspreadsheetHelper.resizeColumnsToFit(
                                        importDisplayUnitCtrlItemsJspreadsheetHelper.sheet, width);
                                }
                            }
                        }
                	}]
            	}] 
            }],
            listeners: {
                beforeclose: function (panel, eOpts) {
                	clearImportDisplayUnitJspreadsheet();
                },
                // 最大化时，确保窗口处于展开状态，并刷新表格
                maximize: function (win) {
                    win._minimized = false;
                    win.setTitle(win.originalTitle);
                    if (win._panel) win._panel.show();
                    if (win._toolbar) win._toolbar.show();
                    var minBtn = win._minimizeBtn;
                    var expandBtn = win._expandBtn;
                    if (minBtn) minBtn.style.display = 'inline-block';
                    if (expandBtn) expandBtn.style.display = 'none';
                    var maxBtn = win._maximizeBtn;
                    var restoreBtn = win._restoreBtn;
                    if (maxBtn) maxBtn.style.display = 'none';
                    if (restoreBtn) restoreBtn.style.display = 'inline-block';
                    var panel = Ext.getCmp('ImportDisplayUnitWindow_Id');
                    if (panel) {
                        Ext.defer(function () { panel.fireEvent('resize', panel, panel.getWidth(), panel.getHeight()); }, 50);
                    }
                },
                restore: function (win) {
                    if (win._minimized) {
                        win._minimized = false;
                        win.setTitle(win.originalTitle);
                        if (win._panel) win._panel.show();
                        if (win._toolbar) win._toolbar.show();
                        var minBtn = win._minimizeBtn;
                        var expandBtn = win._expandBtn;
                        if (minBtn) minBtn.style.display = 'inline-block';
                        if (expandBtn) expandBtn.style.display = 'none';
                    }
                    var maxBtn = win._maximizeBtn;
                    var restoreBtn = win._restoreBtn;
                    if (maxBtn) maxBtn.style.display = 'inline-block';
                    if (restoreBtn) restoreBtn.style.display = 'none';
                    if (win._savedHeight && !win.maximized) {
                        win.setHeight(win._savedHeight);
                        win._savedHeight = null;
                    }
                    win._minimized = false;
                    win.setTitle(win.originalTitle);
                    var panel = Ext.getCmp('ImportDisplayUnitWindow_Id');
                    if (panel) {
                        Ext.defer(function () { panel.fireEvent('resize', panel, panel.getWidth(), panel.getHeight()); }, 50);
                    }
                },
                afterrender: function (panel) {
                    var win = panel;
                    win.originalTitle = win.title;
                    win._savedHeight = null;
                    win._minimized = false;
                    win._defaultHeight = win.getHeight();

                    win._panel = win.down('#ImportDisplayUnitWindow_Id');
                    win._toolbar = win.down('toolbar');
                    if (win._toolbar) win._toolbar.show();

                    var header = win.getHeader();
                    if (!header) return;

                    var headerEl = header.el.dom;
                    var btnContainer = document.createElement('div');
                    btnContainer.style.cssText = 
                        'position:absolute; right:2px; top:0; height:100%;' +
                        'display:flex; align-items:center; gap:2px; z-index:10;' +
                        'padding:0 4px;';
                    headerEl.style.position = 'relative';
                    headerEl.appendChild(btnContainer);

                    function createButton(text, title, clickHandler, isClose) {
                        var btn = document.createElement('button');
                        btn.textContent = text;
                        btn.title = title;
                        var defaultColor = '#404040';
                        btn.style.cssText = 
                            'background:transparent; border:none; font-size:16px; font-weight:300;' +
                            'cursor:pointer; padding:0 8px;' +
                            'display:flex; align-items:center; justify-content:center; border-radius:2px;' +
                            'transition:background 0.15s, color 0.15s;' +
                            'color:' + defaultColor + '; touch-action:manipulation;' +
                            'font-family:sans-serif; line-height:1;' +
                            'min-width:30px; min-height:30px;';

                        // 使用 pointerdown 事件（统一鼠标和触摸）
                        btn.addEventListener('pointerdown', function(e) {
                            e.preventDefault();
                            e.stopPropagation();
                            // 视觉反馈
                            if (isClose) {
                                this.style.background = '#e81123';
                                this.style.color = '#ffffff';
                            } else {
                                this.style.background = 'rgba(0,0,0,0.15)';
                            }
                            // 执行业务逻辑
                            clickHandler(e);
                            // 释放指针捕获（如果有）
                            this.releasePointerCapture(e.pointerId);
                        }, { passive: false });

                        // 指针释放时恢复样式
                        btn.addEventListener('pointerup', function(e) {
                            this.style.background = 'transparent';
                            this.style.color = isClose ? defaultColor : defaultColor;
                        }, { passive: false });

                        btn.addEventListener('pointerleave', function(e) {
                            this.style.background = 'transparent';
                            this.style.color = isClose ? defaultColor : defaultColor;
                        }, { passive: false });

                        return btn;
                    }

                    // ---- 创建各按钮 ----
                    var minBtn = createButton('─', '', function () {
                        win._savedHeight = win.getHeight();
                        var headerH = win.getHeader() ? win.getHeader().getHeight() : 30;
                        if (win._panel) win._panel.hide();
                        if (win._toolbar) win._toolbar.hide();
                        win.setHeight(headerH);
                        win._minimized = true;
//                        win.setTitle(win.originalTitle + ' (已最小化)');
                        minBtn.style.display = 'none';
                        expandBtn.style.display = 'inline-block';
                    });
                    btnContainer.appendChild(minBtn);
                    win._minimizeBtn = minBtn;

                    var expandBtn = createButton('⤢', '', function () {
                        if (win._savedHeight) {
                            win.setHeight(win._savedHeight);
                            win._savedHeight = null;
                        } else {
                            win.setHeight(win._defaultHeight || '80%');
                        }
                        win._minimized = false;
                        win.setTitle(win.originalTitle);
                        if (win._panel) win._panel.show();
                        if (win._toolbar) win._toolbar.show();
                        win.updateLayout();
                        expandBtn.style.display = 'none';
                        minBtn.style.display = 'inline-block';
                        var panel = Ext.getCmp('ImportDisplayUnitWindow_Id');
                        if (panel) {
                            Ext.defer(function () { panel.fireEvent('resize', panel, panel.getWidth(), panel.getHeight()); }, 100);
                        }
                    });
                    expandBtn.style.display = 'none';
                    btnContainer.appendChild(expandBtn);
                    win._expandBtn = expandBtn;

                    var maxBtn = createButton('☐', '', function () {
                        if (!win.maximized) {
                            win.maximize();
                        }
                    });
                    btnContainer.appendChild(maxBtn);
                    win._maximizeBtn = maxBtn;

                    var restoreBtn = createButton('⧉', '', function () {
                        if (win.maximized) {
                            win.restore();
                        }
                    });
                    restoreBtn.style.display = 'none';
                    btnContainer.appendChild(restoreBtn);
                    win._restoreBtn = restoreBtn;

                    var closeBtn = createButton('✕', '', function () {
                        win.close();
                    }, true);
                    btnContainer.appendChild(closeBtn);

                    // 标题栏点击展开（忽略按钮区域）
                    header.el.on('click', function (e) {
                        if (btnContainer.contains(e.target)) {
                            return;
                        }
                        if (win._minimized && !win.maximized) {
                            e.stopEvent();
                            if (win._savedHeight) {
                                win.setHeight(win._savedHeight);
                                win._savedHeight = null;
                            } else {
                                win.setHeight(win._defaultHeight || '80%');
                            }
                            win._minimized = false;
                            win.setTitle(win.originalTitle);
                            win.updateLayout();
                            if (win._panel) win._panel.show();
                            if (win._toolbar) win._toolbar.show();
                            expandBtn.style.display = 'none';
                            minBtn.style.display = 'inline-block';
                            var panel = Ext.getCmp('ImportDisplayUnitWindow_Id');
                            if (panel) {
                                Ext.defer(function () { panel.fireEvent('resize', panel, panel.getWidth(), panel.getHeight()); }, 100);
                            }
                        }
                    });

                    win.on('destroy', function () {
                        if (btnContainer.parentNode) {
                            btnContainer.parentNode.removeChild(btnContainer);
                        }
                    });
                }
            }
        });
        me.callParent(arguments);
    }
});

function clearImportDisplayUnitJspreadsheet(){
	if (importDisplayUnitAcqItemsJspreadsheetHelper != null) {
        importDisplayUnitAcqItemsJspreadsheetHelper.destroy();
        importDisplayUnitAcqItemsJspreadsheetHelper = null;
    }
    if (importDisplayUnitCtrlItemsJspreadsheetHelper != null) {
        importDisplayUnitCtrlItemsJspreadsheetHelper.destroy();
        importDisplayUnitCtrlItemsJspreadsheetHelper = null;
    }
}

function submitImportedDisplayUnitFile() {
	clearImportDisplayUnitJspreadsheet();
	var form = Ext.getCmp("DisplayUnitImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedDisplayUnitFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
            	var result = action.result;
            	if (result.flag == true) {
            		Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
            	}else{
            		Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
            	}
            	
            	
            	var importDisplayUnitContentTreeGridPanel = Ext.getCmp("ImportDisplayUnitContentTreeGridPanel_Id");
            	if (isNotVal(importDisplayUnitContentTreeGridPanel)) {
            		importDisplayUnitContentTreeGridPanel.getStore().load();
            	}else{
            		Ext.create('AP.store.acquisitionUnit.ImportDisplayUnitContentTreeInfoStore');
            	}
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
			}
        });
    }
    return false;
};


adviceImportDisplayUnitCollisionInfoColor = function(val,o,p,e) {
	var saveSign=p.data.saveSign;
	var tipval=val;
	var backgroundColor='#FFFFFF';
 	var color='#DC2828';
 	if(saveSign==0){
 		color='#000000';
 	}
 	var opacity=0;
 	var rgba=color16ToRgba(backgroundColor,opacity);
 	o.style='background-color:'+rgba+';color:'+color+';';
 	if(isNotVal(tipval)){
 		return Ext.String.format('<span data-qtip="{0}">{1}</span>',Ext.String.htmlEncode(tipval),Ext.String.htmlEncode(val));
 	}
}

iconImportSingleDisplayUnitAction = function(value, e, record) {
	var resultstring='';
	if( record.data.classes==1 && record.data.saveSign!=2 ){
		var unitName=record.data.text;
		var acqUnit=record.data.acqUnit;
		var protocolName=record.data.protocol;
		var protocolDeviceType=record.data.protocolDeviceType;
		
		var saveSign=record.data.saveSign;
		var msg=record.data.msg;
		
		unitName = encodeURIComponent(unitName || '');
		acqUnit = encodeURIComponent(acqUnit || '');
		protocolName = encodeURIComponent(protocolName || '');
		saveSign = encodeURIComponent(saveSign || '');
		msg = encodeURIComponent(msg || '');
		resultstring="<a href=\"javascript:void(0)\" style=\"text-decoration:none;\" " +
		"onclick=saveSingelImportedDisplayUnit('"+unitName+"','"+acqUnit+"','"+protocolName+"','"+protocolDeviceType+"','"+saveSign+"','"+msg+"')>"+loginUserLanguageResource.save+"...</a>";
	}
	return resultstring;
}

function saveSingelImportedDisplayUnit(unitName,acqUnit,protocolName,protocolDeviceType,saveSign,msg){
	unitName = decodeURIComponent(unitName);
	acqUnit = decodeURIComponent(acqUnit);
	protocolName = decodeURIComponent(protocolName);
	saveSign = decodeURIComponent(saveSign);
	msg = decodeURIComponent(msg);
	if(parseInt(saveSign)>0){
		Ext.Msg.confirm(loginUserLanguageResource.tip, msg,function (btn) {
			if (btn == "yes") {
				Ext.Ajax.request({
					url : context + '/acquisitionUnitManagerController/saveSingelImportedDisplayUnit',
					method : "POST",
					params : {
						unitName : unitName,
						acqUnit : acqUnit,
						protocolName : protocolName,
						protocolDeviceType:protocolDeviceType
					},
					success : function(response) {
						var result = Ext.JSON.decode(response.responseText);
						if (result.success==true) {
							Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
						}else{
							Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
						}
						Ext.getCmp("ImportDisplayUnitContentTreeGridPanel_Id").getStore().load();

			    		var treePanel=Ext.getCmp("DisplayUnitProtocolTreeGridPanel_Id");
			    		if(isNotVal(treePanel)){
			    			treePanel.getStore().load();
			    		}else{
			    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolDisplayUnitProtocolTreeInfoStore');
			    		}
					},
					failure : function() {
						Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
					}
				});
			}
		});
	}else{
		Ext.Ajax.request({
			url : context + '/acquisitionUnitManagerController/saveSingelImportedDisplayUnit',
			method : "POST",
			params : {
				unitName : unitName,
				acqUnit : acqUnit,
				protocolName : protocolName,
				protocolDeviceType:protocolDeviceType
			},
			success : function(response) {
				var result = Ext.JSON.decode(response.responseText);
				if (result.success==true) {
					Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
				}else{
					Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
				}
				Ext.getCmp("ImportDisplayUnitContentTreeGridPanel_Id").getStore().load();

	    		var treePanel=Ext.getCmp("DisplayUnitProtocolTreeGridPanel_Id");
	    		if(isNotVal(treePanel)){
	    			treePanel.getStore().load();
	    		}else{
	    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolDisplayUnitProtocolTreeInfoStore');
	    		}
			},
			failure : function() {
				Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
			}
		});
	}
	
}

function saveAllImportedDisplayUnit(){
	var unitNameList=[];
	var treeStore = Ext.getCmp("ImportDisplayUnitContentTreeGridPanel_Id").getStore();
	var count=treeStore.getCount();
	for(var i=0;i<count;i++){
		if(treeStore.getAt(i).data.classes==1 && treeStore.getAt(i).data.saveSign!=2){
			unitNameList.push(treeStore.getAt(i).data.text);
		}
	}
	Ext.Ajax.request({
		url : context + '/acquisitionUnitManagerController/saveAllImportedDisplayUnit',
		method : "POST",
		params : {
			unitName : unitNameList.join(",")
		},
		success : function(response) {
			var result = Ext.JSON.decode(response.responseText);
			if (result.success==true) {
				Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
			}else{
				Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
			}
			Ext.getCmp("ImportDisplayUnitContentTreeGridPanel_Id").getStore().load();

    		var treePanel=Ext.getCmp("DisplayUnitProtocolTreeGridPanel_Id");
    		if(isNotVal(treePanel)){
    			treePanel.getStore().load();
    		}else{
    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolDisplayUnitProtocolTreeInfoStore');
    		}
		},
		failure : function() {
			Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
		}
	});
}

function CreateImportDisplayUnitAcqItemsInfoTable(protocolName, protocolDeviceType, acqUnitName, unitName, calculateType) {
    if (Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportDisplayUnitItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id").getEl().unmask();
            }
            if (unitName != '') {
                Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id").setTitle(unitName + "/" + loginUserLanguageResource.acquisitionItem);
            } else {
                Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id").setTitle(loginUserLanguageResource.acquisitionItem);
            }
            
            var result = Ext.JSON.decode(response.responseText);
            
            if (importDisplayUnitAcqItemsJspreadsheetHelper == null) {
                importDisplayUnitAcqItemsJspreadsheetHelper = ImportDisplayUnitAcqItemsJspreadsheetHelper.createNew("importDisplayUnitAcqItemsConfigTableInfoDiv_id");
            }
            
            // 全量重建以保证行数正确
            var data = result.totalRoot.length === 0 ? new Array(30).fill({}) : result.totalRoot;
            importDisplayUnitAcqItemsJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importDisplayUnitAcqItemsConfigTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            protocolName: protocolName,
            protocolDeviceType: protocolDeviceType,
            acqUnitName: acqUnitName,
            unitName: unitName,
            calculateType: calculateType,
            type: 0
        }
    });
}

var ImportDisplayUnitAcqItemsJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.extraData = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.COL = {
            idx: 0, title: 1, dataSource: 2, unit: 3, showLevel: 4,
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

        helper.to2DArray = function (data) {
            data = data || [];
            helper.extraData = data.map(function (row) {
                row = row || {};
                return {
                    checked: row.checked, id: row.id, realtimeOverview: row.realtimeOverview, realtimeOverviewSort: row.realtimeOverviewSort,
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
                    helper.val(row.title), helper.val(row.dataSource), helper.val(row.unit), helper.val(row.showLevel),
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
                    idx: row[0], title: row[1], dataSource: row[2], unit: row[3], showLevel: row[4],
                    realtimeData: helper.isTruthy(row[5]), realtimeSort: row[6], realtimeColor: row[7], realtimeBgColor: row[8], realtimeCurveConfShowValue: row[9],
                    historyData: helper.isTruthy(row[10]), historySort: row[11], historyColor: row[12], historyBgColor: row[13], historyCurveConfShowValue: row[14],
                    switchingValueShowType: row[15],
                    checked: extra.checked, id: extra.id, realtimeOverview: extra.realtimeOverview, realtimeOverviewSort: extra.realtimeOverviewSort,
                    historyOverview: extra.historyOverview, historyOverviewSort: extra.historyOverviewSort,
                    realtimeCurveConf: extra.realtimeCurveConf, historyCurveConf: extra.historyCurveConf,
                    resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
                    bitIndex: extra.bitIndex, type: extra.type, code: extra.code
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

        helper.applyCellBackground = function (td) {
            if (!td) return;
            td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
        };

        helper.colorRenderer = function (td, value, x, y) {
            var s = (value === null || value === undefined) ? '' : ('' + value);
            if (s.length > 0) {
                td.style.setProperty('background-color', '#' + s, 'important');
            } else {
                helper.applyCellBackground(td);
            }
        };

        helper.curveRenderer = function (td, value, x, y) {
            var s = (value === null || value === undefined) ? '' : ('' + value);
            var arr = s.split(';');
            if (s !== '' && arr.length === 3) {
                td.style.setProperty('background-color', '#' + arr[2], 'important');
            } else {
                helper.applyCellBackground(td);
            }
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

                        var isSpecial = (c === 7 || c === 8 || c === 12 || c === 13 || c === 9 || c === 14);
                        var val = row[c];
                        var hasSpecialBg = isSpecial && val !== null && val !== undefined && val !== '';
                        if (!hasSpecialBg) {
                            td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
                        }
                        var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                        if (chk) chk.disabled = true;
                        if (td.classList) td.classList.add('readonly');
                        td.ondblclick = function (e) {
                            e = e || window.event;
                            if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                            if (e.preventDefault) e.preventDefault();
                            return false;
                        };
                    }
                }
            }, 50);
        };

        helper.buildColumns = function () {
            var R = loginUserLanguageResource;
            return [
                { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                { type: 'text', title: R.name, width: 200, readOnly: true, align: 'center' },
                { type: 'text', title: R.dataSource, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.showLevel, width: 80, readOnly: true, align: 'center' },
                { type: 'checkbox', title: R.dynamicData, width: 60, readOnly: true, align: 'center' },
                { type: 'text', title: R.columnSort, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.foregroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.backgroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.curveConfig, width: 180, readOnly: true, align: 'center', render: helper.curveRenderer },
                { type: 'checkbox', title: R.historyData, width: 100, readOnly: true, align: 'center' },
                { type: 'text', title: R.columnSort, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.foregroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.backgroundColor, width: 80, readOnly: true, align: 'center', render: helper.colorRenderer },
                { type: 'text', title: R.curveConfig, width: 180, readOnly: true, align: 'center', render: helper.curveRenderer },
                { type: 'dropdown', title: R.showName, width: 100, readOnly: true, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
            ];
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
            var R = loginUserLanguageResource;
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
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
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

function CreateImportDisplayUnitCtrlItemsInfoTable(protocolName, protocolDeviceType, acqUnitName, unitName, calculateType) {
    if (Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportDisplayUnitItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id").getEl().unmask();
            }
            if (unitName != '') {
                Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id").setTitle(unitName + "/" + loginUserLanguageResource.controlItem);
            } else {
                Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id").setTitle(loginUserLanguageResource.controlItem);
            }

            var result = Ext.JSON.decode(response.responseText);

            if (importDisplayUnitCtrlItemsJspreadsheetHelper == null) {
                importDisplayUnitCtrlItemsJspreadsheetHelper = ImportDisplayUnitCtrlItemsJspreadsheetHelper.createNew("importDisplayUnitCtrlItemsConfigTableInfoDiv_id");
            }

            // 全量重建以保证行数正确
            var data = result.totalRoot.length === 0 ? new Array(30).fill({}) : result.totalRoot;
            importDisplayUnitCtrlItemsJspreadsheetHelper.createTable(data);
        },
        failure: function () {
            if (Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importDisplayUnitCtrlItemsConfigTableInfoPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            protocolName: protocolName,
            protocolDeviceType: protocolDeviceType,
            acqUnitName: acqUnitName,
            unitName: unitName,
            calculateType: calculateType,
            type: 2
        }
    });
}

var ImportDisplayUnitCtrlItemsJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.extraData = [];
        helper._resizeTimer = null;
        helper._styleTimer = null;

        helper.COL = { checked: 0, id: 1, title: 2, unit: 3, showLevel: 4, realtimeSort: 5, switchingValueShowType: 6 };

        helper.val = function (v) {
            return (v === null || v === undefined) ? '' : v;
        };
        helper.isTruthy = function (v) {
            return v === true || v === 1 || v === '1' || v === 'true';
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
                    row.checked ? 1 : 0, helper.val(row.id), helper.val(row.title), helper.val(row.unit),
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
                    checked: helper.isTruthy(row[0]), id: row[1], title: row[2], unit: row[3],
                    showLevel: row[4], realtimeSort: row[5], switchingValueShowType: row[6],
                    resolutionMode: extra.resolutionMode, addr: extra.addr, highLowByte: extra.highLowByte,
                    bitIndex: extra.bitIndex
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
                var fixedWidths = 40 + 50 + 80 + 60 + 60 + 120;
                var nameWidth = containerWidth - fixedWidths - 5;
                instance.setWidth(2, nameWidth > 140 ? nameWidth : 140);
            }, 50);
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
                        td.style.setProperty('background-color', 'rgb(245,245,245)', 'important');
                        var chk = td.querySelector ? td.querySelector('input[type=checkbox]') : null;
                        if (chk) chk.disabled = true;
                        if (td.classList) td.classList.add('readonly');
                        td.ondblclick = function (e) {
                            e = e || window.event;
                            if (e.stopPropagation) e.stopPropagation(); else e.cancelBubble = true;
                            if (e.preventDefault) e.preventDefault();
                            return false;
                        };
                    }
                }
            }, 50);
        };

        helper.buildColumns = function () {
            var R = loginUserLanguageResource;
            return [
                { type: 'checkbox', title: ' ', width: 40, readOnly: true, align: 'center' },
                { type: 'text', title: R.idx, width: 50, readOnly: true, align: 'center' },
                { type: 'text', title: R.name, width: 140, readOnly: true, align: 'center' },
                { type: 'text', title: R.unit, width: 80, readOnly: true, align: 'center' },
                { type: 'text', title: R.showLevel, width: 60, readOnly: true, align: 'center' },
                { type: 'text', title: R.columnSort, width: 60, readOnly: true, align: 'center' },
                { type: 'dropdown', title: R.showName, width: 120, readOnly: true, align: 'center', source: [R.meaning, R.dataColumn + '/' + R.meaning] }
            ];
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;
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
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10); y = parseInt(y, 10);
                    var oldValue = instance.options.data[y] ? instance.options.data[y][x] : '';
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
