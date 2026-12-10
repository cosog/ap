// ================= 全局 Helper 变量替换 =================
var importAlarmUnitConfigNumItemsJspreadsheetHelper = null;
var importAlarmUnitConfigSwitchItemsJspreadsheetHelper = null;
var importAlarmUnitConfigEnumItemsJspreadsheetHelper = null;
var importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper = null;
var importAlarmUnitConfigRunStatusItemsJspreadsheetHelper = null;
var importAlarmUnitConfigCommStatusItemsJspreadsheetHelper = null;

// ================= 右侧 TabPanel 配置 =================
var importAlarmUnitConfigRightTabPanelItems = [{
    title: loginUserLanguageResource.numericValue,
    region: 'center',
    layout: "border",
    id: "importAlarmUnitNumItemsConfigTableInfoPanel_Id",
    iconCls: 'check3',
    items: [{
        region: 'center',
        title: loginUserLanguageResource.acquisitionItemConfig,
        layout: 'fit',
        autoScroll: true,
        scrollable: true,
        id: 'importAlarmUnitNumItemsConfigTableInfoPanel_id',
        html: '<div class="importAlarmUnitNumItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importAlarmUnitNumItemsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                if (importAlarmUnitConfigNumItemsJspreadsheetHelper && importAlarmUnitConfigNumItemsJspreadsheetHelper.sheet) {
                    importAlarmUnitConfigNumItemsJspreadsheetHelper.resizeColumnsToFit(importAlarmUnitConfigNumItemsJspreadsheetHelper.sheet, width);
                }
            }
        }
    }]
}, {
    title: loginUserLanguageResource.switchingValue,
    id: "importAlarmUnitSwitchItemsConfigTableInfoPanel_Id",
    layout: "border",
    border: true,
    items: [{
        region: 'center',
        title: loginUserLanguageResource.alarmItemConfig,
        layout: 'fit',
        autoScroll: true,
        scrollable: true,
        id: 'importAlarmUnitSwitchItemsConfigHandsontablePanel_id',
        html: '<div class="importAlarmUnitSwitchItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importAlarmUnitSwitchItemsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                if (importAlarmUnitConfigSwitchItemsJspreadsheetHelper && importAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet) {
                    importAlarmUnitConfigSwitchItemsJspreadsheetHelper.resizeColumnsToFit(importAlarmUnitConfigSwitchItemsJspreadsheetHelper.sheet, width);
                }
            }
        }
    }]
}, {
    title: loginUserLanguageResource.enumValue,
    id: "importAlarmUnitEnumItemsConfigTableInfoPanel_Id",
    layout: "border",
    border: true,
    items: [{
        region: 'center',
        title: loginUserLanguageResource.alarmItemConfig,
        layout: 'fit',
        autoScroll: true,
        scrollable: true,
        id: 'importAlarmUnitEnumItemsConfigHandsontablePanel_id',
        html: '<div class="importAlarmUnitEnumItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importAlarmUnitEnumItemsConfigTableInfoDiv_id"></div></div>',
        listeners: {
            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                if (importAlarmUnitConfigEnumItemsJspreadsheetHelper && importAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet) {
                    importAlarmUnitConfigEnumItemsJspreadsheetHelper.resizeColumnsToFit(importAlarmUnitConfigEnumItemsJspreadsheetHelper.sheet, width);
                }
            }
        }
    }]
}, {
    title: loginUserLanguageResource.workType,
    id: "importAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id",
    layout: 'fit',
    autoScroll: true,
    scrollable: true,
    html: '<div class="importAlarmUnitFESDiagramConditionsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importAlarmUnitFESDiagramConditionsConfigTableInfoDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            if (importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper && importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper.sheet) {
                importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper.resizeColumnsToFit(importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper.sheet, width);
            }
        }
    }
}, {
    title: loginUserLanguageResource.runStatus,
    id: "importAlarmUnitRunStatusConfigTableInfoPanel_Id",
    layout: 'fit',
    autoScroll: true,
    scrollable: true,
    html: '<div class="importAlarmUnitRunStatusItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importAlarmUnitRunStatusItemsConfigTableInfoDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            if (importAlarmUnitConfigRunStatusItemsJspreadsheetHelper && importAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet) {
                importAlarmUnitConfigRunStatusItemsJspreadsheetHelper.resizeColumnsToFit(importAlarmUnitConfigRunStatusItemsJspreadsheetHelper.sheet, width);
            }
        }
    }
}, {
    title: loginUserLanguageResource.commStatus,
    id: "importAlarmUnitCommStatusConfigTableInfoPanel_Id",
    layout: 'fit',
    autoScroll: true,
    scrollable: true,
    html: '<div class="importAlarmUnitCommStatusItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importAlarmUnitCommStatusItemsConfigTableInfoDiv_id"></div></div>',
    listeners: {
        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
            if (importAlarmUnitConfigCommStatusItemsJspreadsheetHelper && importAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet) {
                importAlarmUnitConfigCommStatusItemsJspreadsheetHelper.resizeColumnsToFit(importAlarmUnitConfigCommStatusItemsJspreadsheetHelper.sheet, width);
            }
        }
    }
}];

// ================= 窗口定义 =================
Ext.define("AP.view.acquisitionUnit.ImportAlarmUnitWindow", {
    extend: 'Ext.window.Window',
    id: 'ImportAlarmUnitWindow_Id',
    alias: 'widget.ImportAlarmUnitWindow',
    layout: 'fit',
    title: loginUserLanguageResource.importAlarmUnit,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader: true,
    closable: false,          // 禁用内置按钮，完全自定义
    maximizable: false,
    minimizable: false,
    collapsible: false,
    width: 1500,
    minWidth: 1500,
    height: 700,
    draggable: true,
    modal: true,
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
            tbar: [{
                xtype: 'form',
                id: 'AlarmUnitImportForm_Id',
                width: 300,
                bodyPadding: 0,
                frame: true,
                items: [{
                    xtype: 'filefield',
                    id: 'AlarmUnitImportFilefield_Id',
                    name: 'file',
                    fieldLabel: loginUserLanguageResource.uploadFile,
                    labelWidth: getLabelWidth(loginUserLanguageResource.uploadFile, loginUserLanguage),
                    width: '100%',
                    msgTarget: 'side',
                    allowBlank: true,
                    anchor: '100%',
                    draggable: true,
                    buttonText: loginUserLanguageResource.selectUploadFile,
                    accept: '.json',
                    listeners: {
                        change: function (cmp) {
                            submitImportedAlarmUnitFile();
                        }
                    }
        	    }, {
                    id: 'ImportAlarmUnitSelectItemType_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }, {
                    id: 'ImportAlarmUnitSelectItemId_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }]
    		}, {
                xtype: 'label',
                id: 'ImportAlarmUnitWinTabLabel_Id',
                hidden: true,
                html: ''
            }, {
                xtype: "hidden",
                id: 'ImportAlarmUnitWinDeviceType_Id',
                value: '0'
			}, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.saveAll,
                iconCls: 'save',
                handler: function (v, o) {
                    var treeStore = Ext.getCmp("ImportAlarmUnitContentTreeGridPanel_Id").getStore();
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
                                saveAllImportedAlarmUnit();
                            }
                        });
                    } else {
                        saveAllImportedAlarmUnit();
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
                id: "importAlarmUnitTreePanel_Id"
            }, {
                border: true,
                region: 'center',
                xtype: 'tabpanel',
                id: "importAlarmUnitItemsConfigTabPanel_Id",
                activeTab: 0,
                border: false,
                tabPosition: 'top',
                header: false,
                items: importAlarmUnitConfigRightTabPanelItems,
                listeners: {
                	beforetabchange ( tabPanel, newCard, oldCard, eOpts ) {
                		if(oldCard!=undefined){ oldCard.setIconCls(null); }
                	    if(newCard!=undefined){ newCard.setIconCls('check3'); }
            		},
                    tabchange: function (tabPanel, newCard, oldCard, obj) {
                    	var selection = Ext.getCmp("ImportAlarmUnitContentTreeGridPanel_Id").getSelectionModel().getSelection();
                    	if(selection.length>0){
                    		var record = selection[0];
                    		if(record.data.classes!=1){
                        		clearImportAlarmUnitJspreadsheet();
                        	}else{
                        		var activeId = newCard.id;
                            	if(activeId=="importAlarmUnitNumItemsConfigTableInfoPanel_Id"){
                            		CreateImportAlarmUnitNumItemsConfigInfoTable(record.data.protocol,record.data.protocolDeviceType,record.data.text,record.data.calculateType);
                            	}else if(activeId=="importAlarmUnitSwitchItemsConfigTableInfoPanel_Id"){
                            		CreateImportAlarmUnitSwitchItemsConfigInfoTable(record.data.protocol,record.data.protocolDeviceType,record.data.text,record.data.calculateType);
                            	}else if(activeId=="importAlarmUnitEnumItemsConfigTableInfoPanel_Id"){
                            		CreateImportAlarmUnitEnumItemsConfigInfoTable(record.data.protocol,record.data.protocolDeviceType,record.data.text,record.data.calculateType);
                            	}else if(activeId=="importAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id"){
                            		CreateImportAlarmUnitFESDiagramResultItemsConfigInfoTable(record.data.protocol,record.data.protocolDeviceType,record.data.text,record.data.calculateType);
                            	}else if(activeId=="importAlarmUnitRunStatusConfigTableInfoPanel_Id"){
                            		CreateImportAlarmUnitRunStatusItemsConfigInfoTable(record.data.protocol,record.data.protocolDeviceType,record.data.text,record.data.calculateType);
                            	}else if(activeId=="importAlarmUnitCommStatusConfigTableInfoPanel_Id"){
                            		CreateImportAlarmUnitCommStatusItemsConfigInfoTable(record.data.protocol,record.data.protocolDeviceType,record.data.text,record.data.calculateType);
                            	}
                        	}
                    	}else{
                    		clearImportAlarmUnitJspreadsheet();
                    	}
                    }
                }
            }],
            listeners: {
                beforeclose: function (panel, eOpts) {
                	clearImportAlarmUnitJspreadsheet();
                },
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
                    var panel = Ext.getCmp('ImportAlarmUnitWindow_Id');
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
                    var panel = Ext.getCmp('ImportAlarmUnitWindow_Id');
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

                    win._panel = win.down('#ImportAlarmUnitWindow_Id');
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
                        var panel = Ext.getCmp('ImportAlarmUnitWindow_Id');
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
                            var panel = Ext.getCmp('ImportAlarmUnitWindow_Id');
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

// ================= 统一清理 =================
function clearImportAlarmUnitJspreadsheet(){
	if(importAlarmUnitConfigNumItemsJspreadsheetHelper!=null){
		importAlarmUnitConfigNumItemsJspreadsheetHelper.destroy();
		importAlarmUnitConfigNumItemsJspreadsheetHelper=null;
	}
	if(importAlarmUnitConfigSwitchItemsJspreadsheetHelper!=null){
		importAlarmUnitConfigSwitchItemsJspreadsheetHelper.destroy();
		importAlarmUnitConfigSwitchItemsJspreadsheetHelper=null;
	}
	if(importAlarmUnitConfigEnumItemsJspreadsheetHelper!=null){
		importAlarmUnitConfigEnumItemsJspreadsheetHelper.destroy();
		importAlarmUnitConfigEnumItemsJspreadsheetHelper=null;
	}
	if(importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper!=null){
		importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper.destroy();
		importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper=null;
	}
	if(importAlarmUnitConfigRunStatusItemsJspreadsheetHelper!=null){
		importAlarmUnitConfigRunStatusItemsJspreadsheetHelper.destroy();
		importAlarmUnitConfigRunStatusItemsJspreadsheetHelper=null;
	}
	if(importAlarmUnitConfigCommStatusItemsJspreadsheetHelper!=null){
		importAlarmUnitConfigCommStatusItemsJspreadsheetHelper.destroy();
		importAlarmUnitConfigCommStatusItemsJspreadsheetHelper=null;
	}
}

// ================= 通用只读 Jspreadsheet Helper =================
var GenericImportAlarmUnitJspreadsheetHelper = {
    createNew: function (divid, columns) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.columns = columns;
        helper._resizeTimer = null;

        helper.resizeColumnsToFit = function (instance, containerWidth) {
            if (!instance || !containerWidth) return;
            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
            helper._resizeTimer = setTimeout(function () {
                var cols = instance.options.columns;
                var visibleCount = 0;
                var totalBaseWidth = 0;
                for (var i = 0; i < cols.length; i++) {
                    if (cols[i].type !== 'hidden') {
                        visibleCount++;
                        totalBaseWidth += (cols[i].width || 100);
                    }
                }
                var availableWidth = containerWidth - 5;
                if (totalBaseWidth > 0 && availableWidth > totalBaseWidth) {
                    var ratio = availableWidth / totalBaseWidth;
                    for (var i = 0; i < cols.length; i++) {
                        if (cols[i].type !== 'hidden') {
                            instance.setWidth(i, Math.floor((cols[i].width || 100) * ratio));
                        }
                    }
                }
            }, 50);
        };

        helper.applyReadOnlyStyles = function () {
            setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.columns.length; c++) {
                        if (helper.columns[c].type === 'hidden') continue;
                        var el = helper.sheet.getCell(c, r);
                        if (el) {
                            // ✅ 强制黑字，强制灰底
                            el.style.setProperty('color', '#000000', 'important');
                            el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
                        }
                    }
                }
            }, 50);
        };

        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);

            var sheetData = data.map(function (row, i) {
                // 如果数据为空，给 30 行空数据
                if (data.length === 0) return Array(helper.columns.length).fill('');
                return helper.columns.map(function(col) {
                    var val = row[col.data];
                    return val === undefined || val === null ? '' : val;
                });
            });
            
            if (sheetData.length === 0) {
                for(var i=0; i<30; i++){
                    sheetData.push(Array(helper.columns.length).fill(''));
                }
            }

            var worksheets = jspreadsheet(element, {
                tableOverflow: true, 
                tableHeight: '100%', 
                tableWidth: '100%',
                contextMenu: false,
                onload: function () { helper.applyReadOnlyStyles(); },
                worksheets: [{
                    data: sheetData,
                    columns: helper.columns,
                    defaultRowHeight: 23,
                    columnSort: true, 
                    columnResize: true, 
                    rowResize: true,
                    cells: function (cell, col, row, prop) {
                        return { readOnly: true }; // 全表只读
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

// ================= 各表格创建函数 =================
function CreateImportAlarmUnitNumItemsConfigInfoTable(protocolName,protocolDeviceType,unitName,calculateType){
	if(Ext.getCmp("importAlarmUnitNumItemsConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("importAlarmUnitNumItemsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getImportAlarmUnitItemsData',
		success:function(response) {
			if(Ext.getCmp("importAlarmUnitNumItemsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("importAlarmUnitNumItemsConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.getCmp("importAlarmUnitItemsConfigTabPanel_Id").setTitle(unitName+"/"+loginUserLanguageResource.numericValue);
			var result = Ext.JSON.decode(response.responseText);
            
            var columns = [
                { type: 'text', title: loginUserLanguageResource.idx, data: 'id', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.name, data: 'title', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.unit, data: 'unit', width: 80, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.dataSource, data: 'dataSource', width: 80, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.upperLimit, data: 'upperLimit', width: 80, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.lowerLimit, data: 'lowerLimit', width: 80, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.hystersis, data: 'hystersis', width: 80, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.delay+"(s)", data: 'delay', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.retriggerTime+"(s)", data: 'retriggerTime', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmLevel, data: 'alarmLevel', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmSign, data: 'alarmSign', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendMessage, data: 'isSendMessage', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendEmail, data: 'isSendMail', width: 120, readOnly:true }
            ];

            if(importAlarmUnitConfigNumItemsJspreadsheetHelper == null){
                importAlarmUnitConfigNumItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitNumItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigNumItemsJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                importAlarmUnitConfigNumItemsJspreadsheetHelper.destroy();
                importAlarmUnitConfigNumItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitNumItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigNumItemsJspreadsheetHelper.createTable(result.totalRoot);
            }
		},
		failure:function(){
			if(Ext.getCmp("importAlarmUnitNumItemsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("importAlarmUnitNumItemsConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName: protocolName, protocolDeviceType: protocolDeviceType,
			unitName: unitName, alarmType: 2, calculateType: calculateType
        }
	});
};

function CreateImportAlarmUnitSwitchItemsConfigInfoTable(protocolName,protocolDeviceType,unitName,calculateType){
	if(Ext.getCmp("importAlarmUnitSwitchItemsConfigHandsontablePanel_id")!=undefined){
		Ext.getCmp("importAlarmUnitSwitchItemsConfigHandsontablePanel_id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getImportAlarmUnitItemsData',
		success:function(response) {
			if(Ext.getCmp("importAlarmUnitSwitchItemsConfigHandsontablePanel_id")!=undefined){
				Ext.getCmp("importAlarmUnitSwitchItemsConfigHandsontablePanel_id").getEl().unmask();
		    }
			Ext.getCmp("importAlarmUnitItemsConfigTabPanel_Id").setTitle(unitName+"/"+loginUserLanguageResource.switchingValue);
			var result = Ext.JSON.decode(response.responseText);

            var columns = [
                { type: 'text', title: loginUserLanguageResource.idx, data: 'id', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.bit, data: 'bitIndex', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.meaning, data: 'meaning', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.switchItemAlarmValue, data: 'value', width: 80, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.delay+"(s)", data: 'delay', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.retriggerTime+"(s)", data: 'retriggerTime', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmLevel, data: 'alarmLevel', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmSign, data: 'alarmSign', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendMessage, data: 'isSendMessage', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendEmail, data: 'isSendMail', width: 120, readOnly:true }
            ];

            if(importAlarmUnitConfigSwitchItemsJspreadsheetHelper == null){
                importAlarmUnitConfigSwitchItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitSwitchItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigSwitchItemsJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                importAlarmUnitConfigSwitchItemsJspreadsheetHelper.destroy();
                importAlarmUnitConfigSwitchItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitSwitchItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigSwitchItemsJspreadsheetHelper.createTable(result.totalRoot);
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName: protocolName, protocolDeviceType: protocolDeviceType,
			unitName: unitName, alarmType: 0, calculateType: calculateType
        }
	});
};

function CreateImportAlarmUnitEnumItemsConfigInfoTable(protocolName,protocolDeviceType,unitName,calculateType){
	if(Ext.getCmp("importAlarmUnitEnumItemsConfigHandsontablePanel_id")!=undefined){
		Ext.getCmp("importAlarmUnitEnumItemsConfigHandsontablePanel_id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getImportAlarmUnitItemsData',
		success:function(response) {
			if(Ext.getCmp("importAlarmUnitEnumItemsConfigHandsontablePanel_id")!=undefined){
				Ext.getCmp("importAlarmUnitEnumItemsConfigHandsontablePanel_id").getEl().unmask();
		    }
			Ext.getCmp("importAlarmUnitItemsConfigTabPanel_Id").setTitle(unitName+"/"+loginUserLanguageResource.enumValue);
			var result = Ext.JSON.decode(response.responseText);

            var columns = [
                { type: 'text', title: loginUserLanguageResource.idx, data: 'id', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.value, data: 'value', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.meaning, data: 'meaning', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.delay+"(s)", data: 'delay', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.retriggerTime+"(s)", data: 'retriggerTime', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmLevel, data: 'alarmLevel', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmSign, data: 'alarmSign', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendMessage, data: 'isSendMessage', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendEmail, data: 'isSendMail', width: 120, readOnly:true }
            ];

            if(importAlarmUnitConfigEnumItemsJspreadsheetHelper == null){
                importAlarmUnitConfigEnumItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitEnumItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigEnumItemsJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                importAlarmUnitConfigEnumItemsJspreadsheetHelper.destroy();
                importAlarmUnitConfigEnumItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitEnumItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigEnumItemsJspreadsheetHelper.createTable(result.totalRoot);
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName: protocolName, protocolDeviceType: protocolDeviceType,
			unitName: unitName, alarmType: 1, calculateType: calculateType
        }
	});
};

function CreateImportAlarmUnitFESDiagramResultItemsConfigInfoTable(protocolName,protocolDeviceType,unitName,calculateType){
	if(Ext.getCmp("importAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("importAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getImportAlarmUnitItemsData',
		success:function(response) {
			if(Ext.getCmp("importAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("importAlarmUnitFESDiagramConditionsConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.getCmp("importAlarmUnitItemsConfigTabPanel_Id").setTitle(unitName+"/"+loginUserLanguageResource.workType);
			var result = Ext.JSON.decode(response.responseText);

            var columns = [
                { type: 'text', title: loginUserLanguageResource.idx, data: 'id', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.name, data: 'title', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.delay+"(s)", data: 'delay', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.retriggerTime+"(s)", data: 'retriggerTime', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmLevel, data: 'alarmLevel', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmSign, data: 'alarmSign', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendMessage, data: 'isSendMessage', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendEmail, data: 'isSendMail', width: 120, readOnly:true }
            ];

            if(importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper == null){
                importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitFESDiagramConditionsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper.destroy();
                importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitFESDiagramConditionsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigFESDiagramResultItemsJspreadsheetHelper.createTable(result.totalRoot);
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName: protocolName, protocolDeviceType: protocolDeviceType,
			unitName: unitName, alarmType: 4, calculateType: calculateType
        }
	});
};

function CreateImportAlarmUnitRunStatusItemsConfigInfoTable(protocolName,protocolDeviceType,unitName,calculateType){
	if(Ext.getCmp("importAlarmUnitRunStatusConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("importAlarmUnitRunStatusConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getImportAlarmUnitItemsData',
		success:function(response) {
			if(Ext.getCmp("importAlarmUnitRunStatusConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("importAlarmUnitRunStatusConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.getCmp("importAlarmUnitItemsConfigTabPanel_Id").setTitle(unitName+"/"+loginUserLanguageResource.runStatus);
			var result = Ext.JSON.decode(response.responseText);

            var columns = [
                { type: 'text', title: loginUserLanguageResource.idx, data: 'id', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.name, data: 'title', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.delay+"(s)", data: 'delay', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.retriggerTime+"(s)", data: 'retriggerTime', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmLevel, data: 'alarmLevel', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmSign, data: 'alarmSign', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendMessage, data: 'isSendMessage', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendEmail, data: 'isSendMail', width: 120, readOnly:true }
            ];

            if(importAlarmUnitConfigRunStatusItemsJspreadsheetHelper == null){
                importAlarmUnitConfigRunStatusItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitRunStatusItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigRunStatusItemsJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                importAlarmUnitConfigRunStatusItemsJspreadsheetHelper.destroy();
                importAlarmUnitConfigRunStatusItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitRunStatusItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigRunStatusItemsJspreadsheetHelper.createTable(result.totalRoot);
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName: protocolName, protocolDeviceType: protocolDeviceType,
			unitName: unitName, alarmType: 6, calculateType: calculateType
        }
	});
};

function CreateImportAlarmUnitCommStatusItemsConfigInfoTable(protocolName,protocolDeviceType,unitName,calculateType){
	if(Ext.getCmp("importAlarmUnitCommStatusConfigTableInfoPanel_Id")!=undefined){
		Ext.getCmp("importAlarmUnitCommStatusConfigTableInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
    }
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getImportAlarmUnitItemsData',
		success:function(response) {
			if(Ext.getCmp("importAlarmUnitCommStatusConfigTableInfoPanel_Id")!=undefined){
				Ext.getCmp("importAlarmUnitCommStatusConfigTableInfoPanel_Id").getEl().unmask();
		    }
			Ext.getCmp("importAlarmUnitItemsConfigTabPanel_Id").setTitle(unitName+"/"+loginUserLanguageResource.commStatus);
			var result = Ext.JSON.decode(response.responseText);

            var columns = [
                { type: 'text', title: loginUserLanguageResource.idx, data: 'id', width: 50, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.name, data: 'title', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.delay+"(s)", data: 'delay', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.retriggerTime+"(s)", data: 'retriggerTime', width: 100, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmLevel, data: 'alarmLevel', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.alarmSign, data: 'alarmSign', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendMessage, data: 'isSendMessage', width: 120, readOnly:true },
                { type: 'text', title: loginUserLanguageResource.isSendEmail, data: 'isSendMail', width: 120, readOnly:true }
            ];

            if(importAlarmUnitConfigCommStatusItemsJspreadsheetHelper == null){
                importAlarmUnitConfigCommStatusItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitCommStatusItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigCommStatusItemsJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                importAlarmUnitConfigCommStatusItemsJspreadsheetHelper.destroy();
                importAlarmUnitConfigCommStatusItemsJspreadsheetHelper = GenericImportAlarmUnitJspreadsheetHelper.createNew("importAlarmUnitCommStatusItemsConfigTableInfoDiv_id", columns);
                importAlarmUnitConfigCommStatusItemsJspreadsheetHelper.createTable(result.totalRoot);
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			protocolName: protocolName, protocolDeviceType: protocolDeviceType,
			unitName: unitName, alarmType: 3, calculateType: calculateType
        }
	});
};

function submitImportedAlarmUnitFile() {
	clearImportAlarmUnitJspreadsheet();
	var form = Ext.getCmp("AlarmUnitImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedAlarmUnitFile',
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
            	
            	
            	var importAlarmUnitContentTreeGridPanel = Ext.getCmp("ImportAlarmUnitContentTreeGridPanel_Id");
            	if (isNotVal(importAlarmUnitContentTreeGridPanel)) {
            		importAlarmUnitContentTreeGridPanel.getStore().load();
            	}else{
            		Ext.create('AP.store.acquisitionUnit.ImportAlarmUnitContentTreeInfoStore');
            	}
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
			}
        });
    }
    return false;
};


adviceImportAlarmUnitCollisionInfoColor = function(val,o,p,e) {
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

iconImportSingleAlarmUnitAction = function(value, e, record) {
	var resultstring='';
	if( record.data.classes==1 && record.data.saveSign!=2 ){
		var unitName=record.data.text;
		var protocolName=record.data.protocol;
		var protocolDeviceType=record.data.protocolDeviceType;
		var saveSign=record.data.saveSign;
		var msg=record.data.msg;
		
		unitName = encodeURIComponent(unitName || '');
		protocolName = encodeURIComponent(protocolName || '');
		saveSign = encodeURIComponent(saveSign || '');
		msg = encodeURIComponent(msg || '');
		resultstring="<a href=\"javascript:void(0)\" style=\"text-decoration:none;\" " +
		"onclick=saveSingelImportedAlarmUnit('"+unitName+"','"+protocolName+"','"+protocolDeviceType+"','"+saveSign+"','"+msg+"')>"+loginUserLanguageResource.save+"...</a>";
	}
	return resultstring;
}

function saveSingelImportedAlarmUnit(unitName,protocolName,protocolDeviceType,saveSign,msg){
	unitName = decodeURIComponent(unitName);
	protocolName = decodeURIComponent(protocolName);
	protocolDeviceType = decodeURIComponent(protocolDeviceType);
	saveSign = decodeURIComponent(saveSign);
	msg = decodeURIComponent(msg);
	if(parseInt(saveSign)>0){
		Ext.Msg.confirm(loginUserLanguageResource.tip, msg,function (btn) {
			if (btn == "yes") {
				Ext.Ajax.request({
					url : context + '/acquisitionUnitManagerController/saveSingelImportedAlarmUnit',
					method : "POST",
					params : {
						unitName : unitName,
						protocolName : protocolName,
						protocolDeviceType: protocolDeviceType
					},
					success : function(response) {
						var result = Ext.JSON.decode(response.responseText);
						if (result.success==true) {
							Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
						}else{
							Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
						}
						Ext.getCmp("ImportAlarmUnitContentTreeGridPanel_Id").getStore().load();

			    		var treePanel=Ext.getCmp("AlarmUnitProtocolTreeGridPanel_Id");
			    		if(isNotVal(treePanel)){
			    			treePanel.getStore().load();
			    		}else{
			    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitProtocolTreeInfoStore');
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
			url : context + '/acquisitionUnitManagerController/saveSingelImportedAlarmUnit',
			method : "POST",
			params : {
				unitName : unitName,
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
				Ext.getCmp("ImportAlarmUnitContentTreeGridPanel_Id").getStore().load();

	    		var treePanel=Ext.getCmp("AlarmUnitProtocolTreeGridPanel_Id");
	    		if(isNotVal(treePanel)){
	    			treePanel.getStore().load();
	    		}else{
	    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitProtocolTreeInfoStore');
	    		}
			},
			failure : function() {
				Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
			}
		});
	}
}

function saveAllImportedAlarmUnit(){
	var unitNameList=[];
	var treeStore = Ext.getCmp("ImportAlarmUnitContentTreeGridPanel_Id").getStore();
	var count=treeStore.getCount();
	for(var i=0;i<count;i++){
		if(treeStore.getAt(i).data.classes==1 && treeStore.getAt(i).data.saveSign!=2){
			unitNameList.push(treeStore.getAt(i).data.text);
		}
	}
	Ext.Ajax.request({
		url : context + '/acquisitionUnitManagerController/saveAllImportedAlarmUnit',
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
			Ext.getCmp("ImportAlarmUnitContentTreeGridPanel_Id").getStore().load();

    		var treePanel=Ext.getCmp("AlarmUnitProtocolTreeGridPanel_Id");
    		if(isNotVal(treePanel)){
    			treePanel.getStore().load();
    		}else{
    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAlarmUnitProtocolTreeInfoStore');
    		}
		},
		failure : function() {
			Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
		}
	});
}