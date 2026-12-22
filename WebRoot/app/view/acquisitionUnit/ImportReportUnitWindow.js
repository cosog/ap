var importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper = null;
var importReportUnitSingleWellDailyReportContentJspreadsheetHelper = null;

var importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper = null;
var importReportUnitSingleWellRangeReportContentJspreadsheetHelper = null;

var importReportUnitProductionTemplateJspreadsheetHelper = null;
var importReportUnitProductionReportContentJspreadsheetHelper = null;

Ext.define("AP.view.acquisitionUnit.ImportReportUnitWindow", {
    extend: 'Ext.window.Window',
    id: 'ImportReportUnitWindow_Id',
    alias: 'widget.ImportReportUnitWindow',
    layout: 'fit',
    title: loginUserLanguageResource.importReportUnit,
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
                id: 'ReportUnitImportForm_Id',
                width: 300,
                bodyPadding: 0,
                frame: true,
                items: [{
                    xtype: 'filefield',
                    id: 'ReportUnitImportFilefield_Id',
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
                            submitImportedReportUnitFile();
                        }
                    }
        	    }, {
                    id: 'ImportReportUnitSelectItemType_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }, {
                    id: 'ImportReportUnitSelectItemId_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }]
    		}, {
                xtype: 'label',
                id: 'ImportReportUnitWinTabLabel_Id',
                hidden: true,
                html: ''
            }, {
                xtype: "hidden",
                id: 'ImportReportUnitWinDeviceType_Id',
                value: '0'
			}, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.saveAll,
                iconCls: 'save',
                handler: function (v, o) {
                    var treeStore = Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id").getStore();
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
                                saveAllImportedReportUnit();
                            }
                        });
                    } else {
                        saveAllImportedReportUnit();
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
                id: "importReportUnitTreePanel_Id"
            }, {
                region: 'center',
                xtype: 'tabpanel',
                id: "importReportUnitReportTemplateTabPanel_Id",
                activeTab: 0,
                border: false,
                tabPosition: 'top',
                items: [{
                    title: loginUserLanguageResource.singleDeviceReport,
                    id: 'importReportUnitSingleWellReportTemplatePanel_Id',
                    xtype: 'tabpanel',
                    activeTab: 0,
                    border: false,
                    tabPosition: 'top',
                    items: [{
                        title: loginUserLanguageResource.hourlyReport,
                        id: 'importReportUnitSingleWellDailyReportTemplatePanel_Id',
                        layout: "border",
                        border: false,
                        items: [{
                            region: 'center',
                            layout: "border",
                            border: false,
                            items: [{
                                region: 'center',
                                title: loginUserLanguageResource.deviceHourlyReportTemplate,
                                id: "importReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id",
                                layout: 'fit',
                                autoScroll: true,
                                scrollable: true,
                                border: false,
                                html: '<div class="importReportUnitSingleWellDailyReportTemplateTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importReportUnitSingleWellDailyReportTemplateTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	
                                    }
                                }
                        	}, {
                                region: 'south',
                                height: '50%',
                                title: loginUserLanguageResource.deviceHourlyReportContentConfig,
                                collapsible: true,
                                split: true,
                                layout: 'fit',
                                autoScroll: true,
                                scrollable: true,
                                border: false,
                                id: "importReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id",
                                layout: 'fit',
                                html: '<div class="importReportUnitSingleWellDailyReportContentConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importReportUnitSingleWellDailyReportContentConfigTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if (importReportUnitSingleWellDailyReportContentJspreadsheetHelper && importReportUnitSingleWellDailyReportContentJspreadsheetHelper.sheet) {
                                            importReportUnitSingleWellDailyReportContentJspreadsheetHelper.resizeColumnsToFit(importReportUnitSingleWellDailyReportContentJspreadsheetHelper.sheet, width);
                                        }
                                    }
                                }
                        	}]
                    	}]
                    }, {
                        title: loginUserLanguageResource.dailyReport,
                        id: 'importReportUnitSingleWellRangeReportTemplatePanel_Id',
                        layout: "border",
                        border: false,
                        items: [{
                            region: 'center',
                            layout: "border",
                            border: false,
                            items: [{
                                region: 'center',
                                title: loginUserLanguageResource.deviceDailyReportTemplate,
                                id: "importReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id",
                                layout: 'fit',
                                autoScroll: true,
                                scrollable: true,
                                border: false,
                                html: '<div class="importReportUnitSingleWellRangeReportTemplateTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importReportUnitSingleWellRangeReportTemplateTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	
                                    }
                                }
                        	}, {
                                region: 'south',
                                height: '60%',
                                title: loginUserLanguageResource.deviceDailyReportContentConfig,
                                collapsible: true,
                                split: true,
                                layout: 'fit',
                                autoScroll: true,
                                scrollable: true,
                                border: false,
                                id: "importReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id",
                                layout: 'fit',
                                html: '<div class="importReportUnitSingleWellRangeReportContentConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importReportUnitSingleWellRangeReportContentConfigTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if (importReportUnitSingleWellRangeReportContentJspreadsheetHelper && importReportUnitSingleWellRangeReportContentJspreadsheetHelper.sheet) {
                                    		importReportUnitSingleWellRangeReportContentJspreadsheetHelper.resizeColumnsToFit(importReportUnitSingleWellRangeReportContentJspreadsheetHelper.sheet, width);
                                        }
                                    }
                                }
                        	}]
                    	}]
                    }],
                    listeners: {
                        tabchange: function (tabPanel, newCard, oldCard, obj) {
                        	var treeSelection= Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id").getSelectionModel().getSelection();
                        	if(treeSelection.length>0){
                        		var record=treeSelection[0];
                        		var unitName='';
                            	var reportType=0;
                            	if(record.data.classes==0){
                            		if(isNotVal(record.data.children) && record.data.children.length>0){
                            			unitName=record.data.children[0].text;
                            		}
                            	}else if(record.data.classes==1){
                            		unitName=record.data.text;
                            	}
                				
            					if(newCard.id=='importReportUnitSingleWellDailyReportTemplatePanel_Id'){
            						reportType=2;
            					}else if(newCard.id=='importReportUnitSingleWellRangeReportTemplatePanel_Id'){
            						reportType=0;
            					}
                            	
                				if(reportType==0){
                        			CreateImportReportUnitSingleWellRangeReportTemplateInfoTable(unitName);
                        			CreateImportReportUnitSingleWellRangeTotalItemsInfoTable(unitName);
                            	}else if(reportType==2){
                        			CreateImportReportUnitSingleWellDailyReportTemplateInfoTable(unitName);
                        			CreateImportReportUnitSingleWellDailyTotalItemsInfoTable(unitName);
                            	}else{
                            		CreateImportReportUnitProductionReportTemplateInfoTable(unitName);
                            		CreateImportReportUnitProductionTotalItemsInfoTable(unitName);
                            	}
                        	}
                        }
                    }
                }, {
                    title: loginUserLanguageResource.areaReport,
                    id: 'importReportUnitProductionReportTemplatePanel_Id',
                    xtype: 'tabpanel',
                    activeTab: 0,
                    border: false,
                    tabPosition: 'top',
                    items: [{
                        title: loginUserLanguageResource.dailyReport,
                        id: 'importReportUnitProductionRangeReportTemplatePanel_Id',
                        layout: "border",
                        border: false,
                        items: [{
                            region: 'center',
                            layout: "border",
                            border: false,
                            items: [{
                                region: 'center',
                                title: loginUserLanguageResource.areaDailyReportTemplate,
                                id: "importReportUnitProductionTemplateTableInfoPanel_Id",
                                layout: 'fit',
                                autoScroll: true,
                                scrollable: true,
                                border: false,
                                html: '<div class="importReportUnitProductionTemplateTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importReportUnitProductionTemplateTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	
                                    }
                                }
                        	}, {
                                region: 'south',
                                height: '50%',
                                title: loginUserLanguageResource.areaDailyReportContentConfig,
                                collapsible: true,
                                split: true,
                                layout: 'fit',
                                autoScroll: true,
                                scrollable: true,
                                border: false,
                                id: "importReportUnitProductionReportContentConfigTableInfoPanel_Id",
                                layout: 'fit',
                                html: '<div class="importReportUnitProductionReportContentConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importReportUnitProductionReportContentConfigTableInfoDiv_id"></div></div>',
                                listeners: {
                                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                                    	if (importReportUnitProductionReportContentJspreadsheetHelper && importReportUnitProductionReportContentJspreadsheetHelper.sheet) {
                                    		importReportUnitProductionReportContentJspreadsheetHelper.resizeColumnsToFit(importReportUnitProductionReportContentJspreadsheetHelper.sheet, width);
                                        }
                                    }
                                }
                        	}]
                    	}]
                    }],
                    listeners: {
                        tabchange: function (tabPanel, newCard, oldCard, obj) {

                        }
                    }
                }],
                listeners: {
                    tabchange: function (tabPanel, newCard, oldCard, obj) {
                    	var treeSelection= Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id").getSelectionModel().getSelection();
                    	if(treeSelection.length>0){
                    		var record=treeSelection[0];
                    		
                    		var unitName='';
                        	var reportType=0;
                        	if(record.data.classes==0){
                        		if(isNotVal(record.data.children) && record.data.children.length>0){
                        			unitName=record.data.children[0].text;
                        		}
                        	}else if(record.data.classes==1){
                        		unitName=record.data.text;
                        	}
                        	
            				if(newCard.id=="importReportUnitSingleWellReportTemplatePanel_Id"){
            					var singleWellReportActiveId=Ext.getCmp("importReportUnitSingleWellReportTemplatePanel_Id").getActiveTab().id;
            					if(singleWellReportActiveId=='importReportUnitSingleWellDailyReportTemplatePanel_Id'){
            						reportType=2;
            					}else if(singleWellReportActiveId=='importReportUnitSingleWellRangeReportTemplatePanel_Id'){
            						reportType=0;
            					}
            				}else if(newCard.id=="importReportUnitProductionReportTemplatePanel_Id"){
            					reportType=1;
            				}
                        	
            				if(reportType==0){
                    			CreateImportReportUnitSingleWellRangeReportTemplateInfoTable(unitName);
                    			CreateImportReportUnitSingleWellRangeTotalItemsInfoTable(unitName);
                        	}else if(reportType==2){
                    			CreateImportReportUnitSingleWellDailyReportTemplateInfoTable(unitName);
                    			CreateImportReportUnitSingleWellDailyTotalItemsInfoTable(unitName);
                        	}else{
                        		CreateImportReportUnitProductionReportTemplateInfoTable(unitName);
                        		CreateImportReportUnitProductionTotalItemsInfoTable(unitName);
                        	}
                    	}
                    }
                }
            }],
            listeners: {
                beforeclose: function (panel, eOpts) {
                	clearImportReportUnitJspreadsheet();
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
                    var panel = Ext.getCmp('ImportReportUnitWindow_Id');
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
                    var panel = Ext.getCmp('ImportReportUnitWindow_Id');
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

                    win._panel = win.down('#ImportReportUnitWindow_Id');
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
                        var panel = Ext.getCmp('ImportReportUnitWindow_Id');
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
                            var panel = Ext.getCmp('ImportReportUnitWindow_Id');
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

function clearImportReportUnitJspreadsheet() {
    if (importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper != null) {
        importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper.destroy();
        importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper = null;
    }
    if (importReportUnitSingleWellDailyReportContentJspreadsheetHelper != null) {
        importReportUnitSingleWellDailyReportContentJspreadsheetHelper.destroy();
        importReportUnitSingleWellDailyReportContentJspreadsheetHelper = null;
    }
    if (importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper != null) {
        importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper.destroy();
        importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper = null;
    }
    if (importReportUnitSingleWellRangeReportContentJspreadsheetHelper != null) {
        importReportUnitSingleWellRangeReportContentJspreadsheetHelper.destroy();
        importReportUnitSingleWellRangeReportContentJspreadsheetHelper = null;
    }
    if (importReportUnitProductionTemplateJspreadsheetHelper != null) {
        importReportUnitProductionTemplateJspreadsheetHelper.destroy();
        importReportUnitProductionTemplateJspreadsheetHelper = null;
    }
    if (importReportUnitProductionReportContentJspreadsheetHelper != null) {
        importReportUnitProductionReportContentJspreadsheetHelper.destroy();
        importReportUnitProductionReportContentJspreadsheetHelper = null;
    }
}

function submitImportedReportUnitFile() {
	clearImportReportUnitJspreadsheet();
	var form = Ext.getCmp("ReportUnitImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedReportUnitFile',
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
            	
            	
            	var importReportUnitContentTreeGridPanel = Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id");
            	if (isNotVal(importReportUnitContentTreeGridPanel)) {
            		importReportUnitContentTreeGridPanel.getStore().load();
            	}else{
            		Ext.create('AP.store.acquisitionUnit.ImportReportUnitContentTreeInfoStore');
            	}
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
			}
        });
    }
    return false;
};


adviceImportReportUnitCollisionInfoColor = function(val,o,p,e) {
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

iconImportSingleReportUnitAction = function(value, e, record) {
	var resultstring='';
	if( record.data.classes==1 && record.data.saveSign!=2 ){
		var unitName=record.data.text;
		var saveSign=record.data.saveSign;
		var msg=record.data.msg;
		var encodedUnitName = encodeURIComponent(unitName || '');
	    var encodedSaveSign = encodeURIComponent(saveSign || '');
	    var encodedMsg = encodeURIComponent(msg || '');
		resultstring="<a href=\"javascript:void(0)\" style=\"text-decoration:none;\" " +
		"onclick=saveSingelImportedReportUnit('"+encodedUnitName+"','"+encodedSaveSign+"','"+encodedMsg+"')>"+loginUserLanguageResource.save+"...</a>";
	}
	return resultstring;
}

function saveSingelImportedReportUnit(unitName,saveSign,msg){
	unitName = decodeURIComponent(unitName);
    saveSign = decodeURIComponent(saveSign);   // 对于数字，解码后还是字符串，需要时再转换
    msg = decodeURIComponent(msg);
	
	
	if(parseInt(saveSign)>0){
		Ext.Msg.confirm(loginUserLanguageResource.tip, msg,function (btn) {
			if (btn == "yes") {
				Ext.Ajax.request({
					url : context + '/acquisitionUnitManagerController/saveSingelImportedReportUnit',
					method : "POST",
					params : {
						unitName : unitName
					},
					success : function(response) {
						var result = Ext.JSON.decode(response.responseText);
						if (result.success==true) {
							Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
						}else{
							Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
						}
						Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id").getStore().load();

						var treeGridPanel = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id");
			            if (isNotVal(treeGridPanel)) {
			                treeGridPanel.getStore().load();
			            } else {
			                Ext.create('AP.store.acquisitionUnit.ModbusProtocolReportUnitTreeInfoStore');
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
			url : context + '/acquisitionUnitManagerController/saveSingelImportedReportUnit',
			method : "POST",
			params : {
				unitName : unitName
			},
			success : function(response) {
				var result = Ext.JSON.decode(response.responseText);
				if (result.success==true) {
					Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
				}else{
					Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
				}
				Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id").getStore().load();

				var treeGridPanel = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id");
	            if (isNotVal(treeGridPanel)) {
	                treeGridPanel.getStore().load();
	            } else {
	                Ext.create('AP.store.acquisitionUnit.ModbusProtocolReportUnitTreeInfoStore');
	            }
			},
			failure : function() {
				Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
			}
		});
	}
	
}

function saveAllImportedReportUnit(){
	var unitNameList=[];
	var treeStore = Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id").getStore();
	var count=treeStore.getCount();
	for(var i=0;i<count;i++){
		if(treeStore.getAt(i).data.classes==1 && treeStore.getAt(i).data.saveSign!=2){
			unitNameList.push(treeStore.getAt(i).data.text);
		}
	}
	Ext.Ajax.request({
		url : context + '/acquisitionUnitManagerController/saveAllImportedReportUnit',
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
			Ext.getCmp("ImportReportUnitContentTreeGridPanel_Id").getStore().load();

			var treeGridPanel = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id");
            if (isNotVal(treeGridPanel)) {
                treeGridPanel.getStore().load();
            } else {
                Ext.create('AP.store.acquisitionUnit.ModbusProtocolReportUnitTreeInfoStore');
            }
		},
		failure : function() {
			Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
		}
	});
}

//================= 通用导入模板表 Helper =================
var ImportReportTemplateJspreadsheetHelper = {
    createNew: function (divid, containerid, templateData) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.templateData = templateData;
        helper.data = [];
        helper.colWidths = [];

        if (loginUserLanguage == 'zh_CN') helper.colWidths = templateData.columnWidths_zh_CN || [];
        else if (loginUserLanguage == 'en') helper.colWidths = templateData.columnWidths_en || [];
        else if (loginUserLanguage == 'ru') helper.colWidths = templateData.columnWidths_ru || [];

        helper.getColumnName = function (colIndex) {
            var name = '';
            var n = colIndex;
            while (n >= 0) {
                name = String.fromCharCode((n % 26) + 65) + name;
                n = Math.floor(n / 26) - 1;
            }
            return name;
        };

        helper.initData = function () {
            if (templateData.header != undefined) {
                for (var i = 0; i < templateData.header.length; i++) {
                    var titles;
                    if (loginUserLanguage == 'zh_CN') titles = templateData.header[i].title_zh_CN;
                    else if (loginUserLanguage == 'en') titles = templateData.header[i].title_en;
                    else if (loginUserLanguage == 'ru') titles = templateData.header[i].title_ru;

                    var row = [];
                    for (var j = 0; j < helper.colWidths.length; j++) {
                        row.push(titles && titles[j] !== undefined && titles[j] !== null ? titles[j] : '');
                    }
                    helper.data.push(row);
                }
            }
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.colWidths.length; c++) {
                        var el = helper.sheet.getCell(c, r);
                        if (!el) continue;
                        
                        // 强制黑色字体
                        el.style.setProperty('color', '#000000', 'important');
                        // 内容超出列宽时自动换行，行高随内容自适应
                        el.style.whiteSpace = 'pre-wrap';
                        el.style.wordBreak = 'break-word';
                        el.style.lineHeight = '1.3';

                        //除第一行外，其余行强制背景置灰
                        if (r > 0) {
                            el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
                        } else {
                            el.style.backgroundColor = ''; // 第一行恢复默认白底
                        }

                        if (templateData.header && templateData.header[r]) {
                            var tdStyle = templateData.header[r].tdStyle;
                            if (tdStyle) {
                                if (tdStyle.fontWeight) el.style.fontWeight = tdStyle.fontWeight;
                                if (tdStyle.fontSize) el.style.fontSize = tdStyle.fontSize;
                                if (tdStyle.backgroundColor && r == 0) el.style.backgroundColor = tdStyle.backgroundColor;
                                if (tdStyle.textAlign) el.style.textAlign = tdStyle.textAlign;
                                if (tdStyle.height) el.style.height = tdStyle.height;
                            }
                        }
                    }
                }
            }, 100);
        };

        helper.createTable = function () {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var cols = [];
            for (var i = 0; i < helper.colWidths.length; i++) {
                cols.push({ type: 'text', title: '', width: helper.colWidths[i] });
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    if (templateData.mergeCells && templateData.mergeCells.length > 0) {
                        templateData.mergeCells.forEach(function (m) {
                            var colName = helper.getColumnName(m.col) + (m.row + 1);
                            var colspan = m.colspan || 1;
                            var rowspan = m.rowspan || 1;
                            if (colspan > 1 || rowspan > 1) {
                                try { helper.sheet.setMerge(colName, colspan, rowspan); } catch (e) {}
                            }
                        });
                    }
                    try { if (helper.sheet && typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection(); } catch (e) {}
                    helper.applyReadOnlyStyles();
                },
                worksheets: [{
                    data: helper.data,
                    columns: cols,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: false, columnResize: true, rowResize: false,
                    cells: function (cell, col, row, prop) { return { readOnly: true }; }
                }]
            });
            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        };

        helper.destroy = function () {
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };

        helper.initData();
        return helper;
    }
};

//================= 通用导入内容表 Helper =================
var ImportReportContentJspreadsheetHelper = {
    createNew: function (divid, reportType) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.reportType = parseInt(reportType);
        helper._resizeTimer = null;

        helper.to2DArray = function (data) {
            return data.map(function (row) {
                if (helper.reportType == 1) {
                    // 区域报表 (11列)
                    return [
                        row.id || '', 
                        row.title || '', 
                        row.unit || '',
                        row.dataSource || '', 
                        row.totalType || '', 
                        row.showLevel || '', 
                        row.prec || '',
                        row.sumSign || false, 
                        row.averageSign || false, 
                        row.reportCurveConfShowValue || '', 
                        row.curveStatType || ''
                    ];
                } else {
                    // 单井日报/区间报表 (8列)
                    return [
                        row.id || '', 
                        row.title || '', 
                        row.unit || '',
                        row.dataSource || '', 
                        row.totalType || '', 
                        row.showLevel || '', 
                        row.prec || '',
                        row.reportCurveConfShowValue || ''
                    ];
                }
            });
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                var colCount = (helper.reportType == 1) ? 11 : 8;
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < colCount; c++) {
                        var el = helper.sheet.getCell(c, r);
                        // 强制黑色字体
                        if (el) el.style.setProperty('color', '#000000', 'important');
                    }
                }
            }, 100);
        };

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                // 前几列固定宽度
                // 单井：序号(50) + 字段(150) + 单位(80) + 数据源(90) + 统计方式(120) + 显示级别(80) + 小数位(60) = 630
                // 区域：单井基础上 + 求和(50) + 求平均(50) = 730
                var fixedWidths = 50 + 150 + 80 + 90 + 120 + 80 + 60;
                if (helper.reportType == 1) {
                    fixedWidths += 50 + 50;
                }
                
                var availableWidth = containerWidth - fixedWidths - 5;
                if (availableWidth > 100) {
                    if (helper.reportType == 1) {
                        var avg = Math.floor(availableWidth / 2);
                        instance.setWidth(9, avg);  // 报表曲线
                        instance.setWidth(10, avg); // 曲线统计类型
                    } else {
                        instance.setWidth(7, availableWidth); // 报表曲线
                    }
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var columns = [
                { type: 'text', title: loginUserLanguageResource.idx, width: 50, align: 'center', readOnly: true },
                { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true }, // “字段”列
                { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
                { type: 'text', title: loginUserLanguageResource.dataSource, width: 90, readOnly: true },
                { type: 'text', title: loginUserLanguageResource.totalType, width: 120, readOnly: true },
                { type: 'text', title: loginUserLanguageResource.showLevel, width: 80, readOnly: true },
                { type: 'text', title: loginUserLanguageResource.prec, width: 60, readOnly: true }
            ];

            if (helper.reportType == 1) {
                columns.push({ type: 'checkbox', title: loginUserLanguageResource.sumSign, width: 50, readOnly: true });
                columns.push({ type: 'checkbox', title: loginUserLanguageResource.averageSign, width: 50, readOnly: true });
                columns.push({ 
                    type: 'text', title: loginUserLanguageResource.reportCurve, width: 110, readOnly: true,
                    render: function (td, value) {
                        if (value != null && value !== '') {
                            var arr = String(value).split(';');
                            if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
                        }
                    }
                });
                columns.push({ 
                    type: 'dropdown', title: loginUserLanguageResource.curveStatType, width: 110, readOnly: true,
                    source: [loginUserLanguageResource.curveStatType_sum, loginUserLanguageResource.curveStatType_avg]
                });
            } else {
                columns.push({ 
                    type: 'text', title: loginUserLanguageResource.reportCurve, width: 110, readOnly: true,
                    render: function (td, value) {
                        if (value != null && value !== '') {
                            var arr = String(value).split(';');
                            if (arr.length == 3) td.style.backgroundColor = '#' + arr[2];
                        }
                    }
                });
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, tableHeight: '100%', tableWidth: '100%',
                contextMenu: false,
                onload: function () { helper.applyReadOnlyStyles(); },
                worksheets: [{
                    rowHeaders: false,
                    data: helper.to2DArray(data),
                    columns: columns,
                    minDimensions: [columns.length, Math.max(data.length, 20)],
                    defaultRowHeight: 23,
                    allowInsertRow: false, allowInsertColumn: false,
                    allowDeleteRow: false, allowDeleteColumn: false,
                    columnSort: true, columnResize: true, rowResize: true,
                    cells: function (cell, col, row, prop) { 
                        return { readOnly: true }; 
                    }
                }]
            });

            helper.sheet = worksheets[0];
            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
            helper.applyReadOnlyStyles();
            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
        };

        helper.destroy = function () {
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
        };
        return helper;
    }
};

function CreateImportReportUnitSingleWellDailyReportTemplateInfoTable(unitName) {
    if (importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper != null) {
        importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper.destroy();
    }
    if (Ext.getCmp("importReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportReportUnitTemplateData',
        success: function (response) {
            if (Ext.getCmp("importReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.getCmp("importReportUnitSingleWellDailyReportTemplateTableInfoPanel_Id").setTitle(unitName + '/' + loginUserLanguageResource.deviceHourlyReportTemplate);
            var result = Ext.JSON.decode(response.responseText);

            importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper = ImportReportTemplateJspreadsheetHelper.createNew("importReportUnitSingleWellDailyReportTemplateTableInfoDiv_id", "importReportUnitSingleWellDailyReportTemplateTableInfoContainer", result);
            importReportUnitSingleWellDailyReportTemplateJspreadsheetHelper.createTable();
        },
        failure: function () { /* 略 */ },
        params: { reportType: 2, unitName: unitName }
    });
}

function CreateImportReportUnitSingleWellDailyTotalItemsInfoTable(unitName) {
    if (importReportUnitSingleWellDailyReportContentJspreadsheetHelper != null) {
        importReportUnitSingleWellDailyReportContentJspreadsheetHelper.destroy();
    }
    if (Ext.getCmp("importReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportReportUnitItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("importReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            Ext.getCmp("importReportUnitSingleWellDailyReportContentConfigTableInfoPanel_Id").setTitle((isNotVal(unitName)?unitName+'/':'') + loginUserLanguageResource.deviceHourlyReportContent);

            importReportUnitSingleWellDailyReportContentJspreadsheetHelper = ImportReportContentJspreadsheetHelper.createNew("importReportUnitSingleWellDailyReportContentConfigTableInfoDiv_id", 2);
            importReportUnitSingleWellDailyReportContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () { /* 略 */ },
        params: { unitName: unitName, reportType: 2 }
    });
}

function CreateImportReportUnitSingleWellRangeReportTemplateInfoTable(unitName) {
    if (importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper != null) {
        importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper.destroy();
    }
    if (Ext.getCmp("importReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportReportUnitTemplateData',
        success: function (response) {
            if (Ext.getCmp("importReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.getCmp("importReportUnitSingleWellRangeReportTemplateTableInfoPanel_Id").setTitle(unitName + '/' + loginUserLanguageResource.deviceDailyReportTemplate);
            var result = Ext.JSON.decode(response.responseText);

            importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper = ImportReportTemplateJspreadsheetHelper.createNew("importReportUnitSingleWellRangeReportTemplateTableInfoDiv_id", "importReportUnitSingleWellRangeReportTemplateTableInfoContainer", result);
            importReportUnitSingleWellRangeReportTemplateJspreadsheetHelper.createTable();
        },
        failure: function () { /* 略 */ },
        params: { reportType: 0, unitName: unitName }
    });
}

function CreateImportReportUnitSingleWellRangeTotalItemsInfoTable(unitName) {
    if (importReportUnitSingleWellRangeReportContentJspreadsheetHelper != null) {
        importReportUnitSingleWellRangeReportContentJspreadsheetHelper.destroy();
    }
    if (Ext.getCmp("importReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportReportUnitItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("importReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            Ext.getCmp("importReportUnitSingleWellRangeReportContentConfigTableInfoPanel_Id").setTitle((isNotVal(unitName)?unitName+'/':'') + loginUserLanguageResource.deviceDailyReportContent);

            importReportUnitSingleWellRangeReportContentJspreadsheetHelper = ImportReportContentJspreadsheetHelper.createNew("importReportUnitSingleWellRangeReportContentConfigTableInfoDiv_id", 0);
            importReportUnitSingleWellRangeReportContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () { /* 略 */ },
        params: { unitName: unitName, reportType: 0 }
    });
}

function CreateImportReportUnitProductionReportTemplateInfoTable(unitName) {
    if (importReportUnitProductionTemplateJspreadsheetHelper != null) {
        importReportUnitProductionTemplateJspreadsheetHelper.destroy();
    }
    if (Ext.getCmp("importReportUnitProductionTemplateTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importReportUnitProductionTemplateTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportReportUnitTemplateData',
        success: function (response) {
            if (Ext.getCmp("importReportUnitProductionTemplateTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importReportUnitProductionTemplateTableInfoPanel_Id").getEl().unmask();
            }
            Ext.getCmp("importReportUnitProductionTemplateTableInfoPanel_Id").setTitle(unitName + '/' + loginUserLanguageResource.areaDailyReportTemplate);
            var result = Ext.JSON.decode(response.responseText);

            importReportUnitProductionTemplateJspreadsheetHelper = ImportReportTemplateJspreadsheetHelper.createNew("importReportUnitProductionTemplateTableInfoDiv_id", "importReportUnitProductionTemplateTableInfoContainer", result);
            importReportUnitProductionTemplateJspreadsheetHelper.createTable();
        },
        failure: function () { /* 略 */ },
        params: { reportType: 1, unitName: unitName }
    });
}

function CreateImportReportUnitProductionTotalItemsInfoTable(unitName) {
    if (importReportUnitProductionReportContentJspreadsheetHelper != null) {
        importReportUnitProductionReportContentJspreadsheetHelper.destroy();
    }
    if (Ext.getCmp("importReportUnitProductionReportContentConfigTableInfoPanel_Id") != undefined) {
        Ext.getCmp("importReportUnitProductionReportContentConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getImportReportUnitItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("importReportUnitProductionReportContentConfigTableInfoPanel_Id") != undefined) {
                Ext.getCmp("importReportUnitProductionReportContentConfigTableInfoPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            Ext.getCmp("importReportUnitProductionReportContentConfigTableInfoPanel_Id").setTitle((isNotVal(unitName)?unitName+'/':'') + loginUserLanguageResource.areaDailyReportContent);

            importReportUnitProductionReportContentJspreadsheetHelper = ImportReportContentJspreadsheetHelper.createNew("importReportUnitProductionReportContentConfigTableInfoDiv_id", 1);
            importReportUnitProductionReportContentJspreadsheetHelper.createTable(result.totalRoot);
        },
        failure: function () { /* 略 */ },
        params: { unitName: unitName, reportType: 1 }
    });
}