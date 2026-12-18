var importProtocolContentJspreadsheetHelper = null;
var importProtocolExtendedFieldJspreadsheetHelper = null;

//=====================================================================
// 1. 导入协议窗口视图
//=====================================================================
Ext.define("AP.view.acquisitionUnit.ImportProtocolWindow", {
    extend: 'Ext.window.Window',
    id: 'ImportProtocolWindow_Id',
    alias: 'widget.ImportProtocolWindow',
    layout: 'fit',
    title: loginUserLanguageResource.importProtocol,
    border: false,
    hidden: false,
    collapsible: false,
    constrainHeader: true,
    closable: false,          // 禁用内置按钮，完全自定义
    maximizable: false,
    minimizable: false,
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
                id: 'ProtocolImportForm_Id',
                width: 400,
                bodyPadding: 0,
                frame: true,
                items: [{
                    xtype: 'filefield',
                    id: 'ProtocolImportFilefield_Id',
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
                            submitImportedProtocolFile();
                        }
                    }
                }, {
                    id: 'ImportProtocolSelectItemType_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }, {
                    id: 'ImportProtocolSelectItemId_Id',
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }]
            }, {
                xtype: 'label',
                id: 'ImportProtocolWinTabLabel_Id',
                hidden: true,
                html: ''
            }, {
                xtype: "hidden",
                id: 'ImportProtocolWinDeviceType_Id',
                value: '0'
            }, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.saveAll,
                iconCls: 'save',
                handler: function (v, o) {
                    var treeStore = Ext.getCmp("ImportProtocolContentTreeGridPanel_Id").getStore();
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
                            info += overlayCount + "个协议已存在";
                            if (collisionCount > 0) {
                                info += "，";
                            }
                        }
                        if (collisionCount > 0) {
                            info += collisionCount + "个协议无权限修改";
                        }
                        info += "！是否执行全部保存？";

                        Ext.Msg.confirm(loginUserLanguageResource.tip, info, function (btn) {
                            if (btn == "yes") {
                                saveAllImportedProtocol();
                            }
                        });
                    } else {
                        saveAllImportedProtocol();
                    }
                }
            }],
            layout: 'border',
            items: [{
                region: 'west',
                width: '25%',
                title: loginUserLanguageResource.uploadProtocolList,
                layout: 'fit',
                split: true,
                collapsible: true,
                id: "importProtocolTreePanel_Id"
            }, {
                region: 'center',
                border: false,
                header: false,
                xtype: 'tabpanel',
                id: "importedProtocolRightTabPanel_Id",
                activeTab: 0,
                items: [{
                    id: "importedProtocolItemInfoTablePanel_Id",
                    title: loginUserLanguageResource.config,
                    layout: "fit",
                    autoScroll: true,
                    scrollable: true,
                    iconCls: 'check3',
                    html: '<div class="importedProtocolItemInfoTableContainer" style="width:100%;height:100%;"><div class="con" id="importedProtocolItemInfoTableDiv_Id"></div></div>',
                    listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            if (importProtocolContentJspreadsheetHelper && importProtocolContentJspreadsheetHelper.sheet) {
                                importProtocolContentJspreadsheetHelper.resizeColumnsToFit(
                                    importProtocolContentJspreadsheetHelper.sheet, width);
                            }
                        }
                    }
                }, {
                    id: "importedProtocolExtendedFieldTabPanel_Id",
                    title: loginUserLanguageResource.extendedField,
                    layout: "fit",
                    autoScroll: true,
                    scrollable: true,
                    html: '<div class="importedProtocolExtendedFieldInfoTableContainer" style="width:100%;height:100%;"><div class="con" id="importedProtocolExtendedFieldInfoTableDiv_Id"></div></div>',
                    listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                            if (importProtocolExtendedFieldJspreadsheetHelper && importProtocolExtendedFieldJspreadsheetHelper.sheet) {
                                importProtocolExtendedFieldJspreadsheetHelper.resizeColumnsToFit(
                                    importProtocolExtendedFieldJspreadsheetHelper.sheet, width);
                            }
                        }
                    }
                }],
                listeners: {
                    beforetabchange(tabPanel, newCard, oldCard, eOpts) {
                        if (oldCard != undefined) {
                            oldCard.setIconCls(null);
                        }
                        if (newCard != undefined) {
                            newCard.setIconCls('check3');
                        }
                    },
                    tabchange: function (tabPanel, newCard, oldCard, obj) {
                        var record = Ext.getCmp("ImportProtocolContentTreeGridPanel_Id").getSelectionModel().getSelection()[0];
                        if (!record) return;
                        
                        if (newCard.id == "importedProtocolItemInfoTablePanel_Id") {
                            if (record.data.classes == 0) {
                                if (importProtocolContentJspreadsheetHelper != null) {
                                    importProtocolContentJspreadsheetHelper.destroy();
                                    importProtocolContentJspreadsheetHelper = null;
                                }
                            } else if (record.data.classes == 1) {
                                CreateUploadedProtocolContentInfoTable(record.data.text, record.data.classes, record.data.code);
                            }
                        } else if (newCard.id == "importedProtocolExtendedFieldTabPanel_Id") {
                            if (record.data.classes == 0) {
                                if (importProtocolExtendedFieldJspreadsheetHelper != null) {
                                    importProtocolExtendedFieldJspreadsheetHelper.destroy();
                                    importProtocolExtendedFieldJspreadsheetHelper = null;
                                }
                            } else if (record.data.classes == 1) {
                                CreateUploadedProtocolExtendedFieldInfoTable(record.data.text, record.data.classes, record.data.code);
                            }
                        }
                    }
                }
            }],
            listeners: {
                beforeclose: function (panel) {
                    clearImportProtocolJspreadsheet();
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
                    var panel = Ext.getCmp('ImportProtocolWindow_Id');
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
                    var panel = Ext.getCmp('ImportProtocolWindow_Id');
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

                    win._panel = win.down('#ImportProtocolWindow_Id');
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
                        btn.addEventListener('pointerdown', function (e) {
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
                        btn.addEventListener('pointerup', function (e) {
                            this.style.background = 'transparent';
                            this.style.color = isClose ? defaultColor : defaultColor;
                        }, { passive: false });

                        btn.addEventListener('pointerleave', function (e) {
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
                        var panel = Ext.getCmp('ImportProtocolWindow_Id');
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
                            var panel = Ext.getCmp('ImportProtocolWindow_Id');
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

//=====================================================================
// 2. 公共清理与辅助函数
//=====================================================================
function clearImportProtocolJspreadsheet() {
    if (importProtocolContentJspreadsheetHelper != null) {
        importProtocolContentJspreadsheetHelper.destroy();
        importProtocolContentJspreadsheetHelper = null;
    }
    if (importProtocolExtendedFieldJspreadsheetHelper != null) {
        importProtocolExtendedFieldJspreadsheetHelper.destroy();
        importProtocolExtendedFieldJspreadsheetHelper = null;
    }
}

function importProtocolContentTreeSelectClear(node) {
    var chlidArray = node;
    Ext.Array.each(chlidArray, function (childArrNode, index, fog) {
        childArrNode.set('checked', false);
        if (childArrNode.childNodes != null) {
            importProtocolContentTreeSelectClear(childArrNode.childNodes);
        }
    });
}

function importProtocolContentTreeSelectAll(node) {
    var chlidArray = node;
    Ext.Array.each(chlidArray, function (childArrNode, index, fog) {
        childArrNode.set('checked', true);
        if (childArrNode.childNodes != null) {
            importProtocolContentTreeSelectAll(childArrNode.childNodes);
        }
    });
}

//=====================================================================
// 3. 上传文件逻辑
//=====================================================================
function submitImportedProtocolFile() {
    clearImportProtocolJspreadsheet();
    var form = Ext.getCmp("ProtocolImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedProtocolFile',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile + '...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                }

                var importProtocolContentTreeGridPanel = Ext.getCmp("ImportProtocolContentTreeGridPanel_Id");
                if (isNotVal(importProtocolContentTreeGridPanel)) {
                    importProtocolContentTreeGridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.acquisitionUnit.ImportProtocolContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
            }
        });
    }
    return false;
};

//=====================================================================
// 4. 导入协议 - 配置表
//=====================================================================
function CreateUploadedProtocolContentInfoTable(protocolName, classes, code) {
    
//    if (importProtocolContentJspreadsheetHelper != null) {
//        importProtocolContentJspreadsheetHelper.destroy();
//        importProtocolContentJspreadsheetHelper = null;
//    }
    if (Ext.getCmp("importedProtocolItemInfoTablePanel_Id") != undefined) {
        Ext.getCmp("importedProtocolItemInfoTablePanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getUploadedProtocolItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("importedProtocolItemInfoTablePanel_Id") != undefined) {
                Ext.getCmp("importedProtocolItemInfoTablePanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);

            if (importProtocolContentJspreadsheetHelper != null) {
                importProtocolContentJspreadsheetHelper.destroy();
                importProtocolContentJspreadsheetHelper = null;
            }
            importProtocolContentJspreadsheetHelper = ImportProtocolContentJspreadsheetHelper.createNew("importedProtocolItemInfoTableDiv_Id");
            importProtocolContentJspreadsheetHelper.setData(result.totalRoot);
        },
        failure: function () {
            if (Ext.getCmp("importedProtocolItemInfoTablePanel_Id") != undefined) {
                Ext.getCmp("importedProtocolItemInfoTablePanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            protocolName: protocolName,
            classes: classes,
            code: code
        }
    });
};

var ImportProtocolContentJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '', row.title || '', row.addr || '', row.storeDataType || '', row.quantity || '',
	                    row.RWType || '', row.acqMode || '', row.IFDataType || '', row.prec || '', row.ratio || '',
	                    row.unit || '', row.resolutionMode || ''
	                ];
	            });
	        };

	        //自适应铺满：以首次基准列宽为准，容器足够宽时等比放大铺满，容器不足时恢复基准列宽（出横向滚动条，不压窄列）
	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                if (!helper._baseWidths || helper._baseWidths.length !== cols.length) {
	                    helper._baseWidths = instance.getWidth().slice();
	                }
	                var baseWidths = helper._baseWidths;

	                var visibleCols = [];
	                var totalBaseWidth = 0;

	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type === 'hidden') continue;
	                    var bw = baseWidths[i];
	                    if (typeof bw === 'undefined' || bw === null || bw === 0) continue;
	                    visibleCols.push(i);
	                    totalBaseWidth += bw;
	                }
	                if (visibleCols.length === 0 || totalBaseWidth <= 0) return;

	                // 扣除左侧系统行号宽度 + 滚动条及边框余量
	                var availableWidth = containerWidth - 50 - 5;
	                if (availableWidth > totalBaseWidth) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        var c = visibleCols[j];
	                        // 向下取整，防止出现横向滚动条
	                        instance.setWidth(c, Math.floor(baseWidths[c] * ratio));
	                    }
	                } else {
	                    for (var k = 0; k < visibleCols.length; k++) {
	                        instance.setWidth(visibleCols[k], baseWidths[visibleCols[k]]);
	                    }
	                }
	            }, 50);
	        };

	        //强制纯黑字体，覆盖只读灰
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 12; c++) {
	                        var td = helper.sheet.getCell(c, r);
	                        if (td) {
	                            // 设置外层 td
	                            td.style.setProperty('color', '#000000', 'important');
//	                            td.style.backgroundColor = 'rgb(245, 245, 245)';
	                            // 深度遍历内部子节点，防止 div 覆盖
	                            var divs = td.getElementsByTagName('div');
	                            for (var i = 0; i < divs.length; i++) {
	                                divs[i].style.setProperty('color', '#000000', 'important');
	                            }
	                        }
	                    }
	                }
	            }, 100);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            helper._baseWidths = null;
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                columnHeaderHeight: [35, 30],
	                contextMenu: false,
	                worksheets: [{
	                    data: sheetData,
	                    // 修复：CE v5 的 nestedHeaders 按可见列折算 colspan，hidden idx 列不占位，
	                    // 首格应为 colspan:1（名称列），再 5 + 5 = 11 个可见列；原 colspan:2 会把表头整体右移一列
	                    nestedHeaders: [
	                        [
	                            { title: '', colspan: 1 },
	                            { title: loginUserLanguageResource.lowerComputer, colspan: 5 },
	                            { title: loginUserLanguageResource.upperComputer, colspan: 5 }
	                        ]
	                    ],
	                    //直接在 columns 中配置 readOnly: true
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50 },
	                        { type: 'text', title: loginUserLanguageResource.name, width: 130, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.startAddress, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.storeDataType, width: 90, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.quantity, width: 90, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.RWType, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.acqMode, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.IFDataType, width: 90, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.prec, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.ratio, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.resolutionMode, width: 80, readOnly: true }
	                    ],
	                    allowInsertRow: false, allowInsertColumn: false,
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSorting: true, columnResize: true, rowResize: true
	                }]
	            });

	            helper.sheet = worksheets[0];

	            // 执行字体刷黑
	            helper.applyReadOnlyStyles();

	            // Tooltip 提示
	            $(element).off('mouseover.jspContent').on('mouseover.jspContent', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y)) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });

	            // 首次渲染铺满
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) {
	                helper.sheet.setData(helper.to2DArray(data));
	                helper.applyReadOnlyStyles(); // 数据更新后重新刷黑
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
// 5. 导入协议 - 扩展字段表
//=====================================================================
function CreateUploadedProtocolExtendedFieldInfoTable(protocolName, classes, code) {
//    if (importProtocolExtendedFieldJspreadsheetHelper != null) {
//        importProtocolExtendedFieldJspreadsheetHelper.destroy();
//        importProtocolExtendedFieldJspreadsheetHelper = null;
//    }
    
    if (Ext.getCmp("importedProtocolExtendedFieldTabPanel_Id") != undefined) {
        Ext.getCmp("importedProtocolExtendedFieldTabPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getUploadedProtocolExtendedFieldsConfigData',
        success: function (response) {
            if (Ext.getCmp("importedProtocolExtendedFieldTabPanel_Id") != undefined) {
                Ext.getCmp("importedProtocolExtendedFieldTabPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);

            if (importProtocolExtendedFieldJspreadsheetHelper != null) {
                importProtocolExtendedFieldJspreadsheetHelper.destroy();
                importProtocolExtendedFieldJspreadsheetHelper = null;
            }
            importProtocolExtendedFieldJspreadsheetHelper = ImportProtocolExtendedFieldJspreadsheetHelper.createNew("importedProtocolExtendedFieldInfoTableDiv_Id");
            importProtocolExtendedFieldJspreadsheetHelper.operationList = result.operationList || [];
            importProtocolExtendedFieldJspreadsheetHelper.additionalConditionsList = result.additionalConditionsList || [];
            importProtocolExtendedFieldJspreadsheetHelper.setData(result.totalRoot);
        },
        failure: function () {
            if (Ext.getCmp("importedProtocolExtendedFieldTabPanel_Id") != undefined) {
                Ext.getCmp("importedProtocolExtendedFieldTabPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            protocolName: protocolName,
            classes: classes,
            code: code
        }
    });
};

var ImportProtocolExtendedFieldJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.operationList = [];
	        helper.additionalConditionsList = [];
	        helper._baseWidths = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return data.map(function (row) {
	                return [
	                    row.id || '', row.title || '', row.title1 || '', row.operation || '',
	                    row.title2 || '', row.prec || '', row.ratio || '', row.unit || '', row.additionalConditions || ''
	                ];
	            });
	        };

	        // 字段1/字段2 空值提示：灰字斜体占位，非空恢复黑字（修复原迁移版本 placeholderRenderer 未定义）
	        helper.placeholderRenderer = function (td, value) {
	            td.style.textAlign = 'center';
	            if (value === '' || value === null || value === undefined) {
	                td.style.color = 'gray';
	                td.style.fontStyle = 'italic';
	                td.innerHTML = (loginUserLanguageResource.doubleClickCellTip || 'Double click') + '...';
	            } else {
	                td.style.setProperty('color', '#000000', 'important');
	                td.style.fontStyle = '';
	                td.innerHTML = value;
	            }
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var fixedWidths = 40 + 200 + 200 + 80 + 200 + 80 + 80 + 80;
	                var lastColWidth = containerWidth - fixedWidths - 5;
	                if (lastColWidth > 150) instance.setWidth(8, lastColWidth);
	                else instance.setWidth(8, 150);
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            var sheetData = helper.to2DArray(data);

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                columnHeaderHeight: [30],
	                contextMenu: false,
	                worksheets: [{
	                    data: sheetData,
	                    columns: [
	                        { type: 'hidden', title: loginUserLanguageResource.idx, width: 50 },
	                        { type: 'text', title: loginUserLanguageResource.name, width: 200, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.dataColumn + '1', width: 200, readOnly: true, render: helper.placeholderRenderer },
	                        { type: 'dropdown', title: loginUserLanguageResource.fourOperation, width: 80, readOnly: true, source: helper.operationList },
	                        { type: 'text', title: loginUserLanguageResource.dataColumn + '2', width: 200, readOnly: true, render: helper.placeholderRenderer },
	                        { type: 'text', title: loginUserLanguageResource.prec, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.ratio, width: 80, readOnly: true },
	                        { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true },
	                        { type: 'dropdown', title: loginUserLanguageResource.additionalConditions, width: 150, readOnly: true, source: helper.additionalConditionsList }
	                    ],
	                    allowInsertRow: false, allowInsertColumn: false,
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSorting: true, columnResize: true, rowResize: true,
	                    cells: function (cell, col, row, prop) {
	                        return { readOnly: true }; // 全表只读
	                    }
	                }]
	            });

	            helper.sheet = worksheets[0];

	            // 在 setTimeout 里刷灰底黑字
	            setTimeout(function () {
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 1; c < 9; c++) { // 列0是hidden，从1开始
	                        // c=2/c=4 为字段占位列，灰字提示由 placeholderRenderer 控制，不覆盖
	                        if (c === 2 || c === 4) continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (el) {
//	                            el.style.backgroundColor = 'rgb(245, 245, 245)';
	                            el.style.setProperty('color', '#000000', 'important');
	                            // 深层遍历防止内层被覆盖
	                            var divs = el.getElementsByTagName('div');
	                            for(var i=0; i<divs.length; i++){
	                                divs[i].style.setProperty('color', '#000000', 'important');
	                            }
	                        }
	                    }
	                }
	            }, 50);

	            // Tooltip 提示
	            $(element).off('mouseover.jspExt').on('mouseover.jspExt', 'td', function (e) {
	                var x = parseInt($(this).attr('data-x'));
	                var y = parseInt($(this).attr('data-y'));
	                if (isNaN(x) || isNaN(y)) return;

	                var rawValue = helper.sheet.getData()[y][x];
	                if (isNotVal(rawValue)) {
	                    var showValue = rawValue;
	                    var rowChar = 90;
	                    if (rawValue.length > rowChar) {
	                        showValue = '';
	                        var arr = [];
	                        var index = 0;
	                        while (index < rawValue.length) {
	                            arr.push(rawValue.slice(index, index += rowChar));
	                        }
	                        showValue = arr.join('<br>');
	                    }
	                    var td = this;
	                    if (!isNotVal(td.tip)) {
	                        td.tip = Ext.create('Ext.tip.ToolTip', {
	                            target: e.target,
	                            maxWidth: rowChar * 10,
	                            html: showValue
	                        });
	                    } else {
	                        td.tip.setHtml(showValue);
	                    }
	                }
	            });

	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) {
	                helper.sheet.setData(helper.to2DArray(data));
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
// 6. 业务保存逻辑
//=====================================================================
adviceDataInfoColor = function (val, o, p, e) {
    var saveSign = p.data.saveSign;
    var tipval = val;
    var backgroundColor = '#FFFFFF';
    var color = '#DC2828';
    if (saveSign == 0) {
        color = '#000000';
    }
    var opacity = 0;
    var rgba = color16ToRgba(backgroundColor, opacity);
    o.style = 'background-color:' + rgba + ';color:' + color + ';';
    if (isNotVal(tipval)) {
        return Ext.String.format('<span data-qtip="{0}">{1}</span>', Ext.String.htmlEncode(tipval), Ext.String.htmlEncode(val));
    }
}

function saveSingelImportedProtocol(protocolName, deviceType, saveSign, msg) {
    protocolName = decodeURIComponent(protocolName);
    deviceType = decodeURIComponent(deviceType);
    saveSign = decodeURIComponent(saveSign);
    msg = decodeURIComponent(msg);
    if (parseInt(saveSign) > 0) {
        Ext.Msg.confirm(loginUserLanguageResource.tip, msg, function (btn) {
            if (btn == "yes") {
                Ext.Ajax.request({
                    url: context + '/acquisitionUnitManagerController/saveSingelImportedProtocol',
                    method: "POST",
                    params: {
                        protocolName: protocolName,
                        deviceType: deviceType
                    },
                    success: function (response) {
                        var result = Ext.JSON.decode(response.responseText);
                        if (result.success == true) {
                            Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                        } else {
                            Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                        }
                        Ext.getCmp("ImportProtocolContentTreeGridPanel_Id").getStore().load();
                        Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().load();
                    },
                    failure: function () {
                        Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
                    }
                });
            }
        });
    } else {
        Ext.Ajax.request({
            url: context + '/acquisitionUnitManagerController/saveSingelImportedProtocol',
            method: "POST",
            params: {
                protocolName: protocolName,
                deviceType: deviceType
            },
            success: function (response) {
                var result = Ext.JSON.decode(response.responseText);
                if (result.success == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                }
                Ext.getCmp("ImportProtocolContentTreeGridPanel_Id").getStore().load();
                Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().load();
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
            }
        });
    }
}

function saveAllImportedProtocol() {
    var protocolNameList = [];
    var treeStore = Ext.getCmp("ImportProtocolContentTreeGridPanel_Id").getStore();
    var count = treeStore.getCount();
    for (var i = 0; i < count; i++) {
        if (treeStore.getAt(i).data.classes == 1 && treeStore.getAt(i).data.saveSign != 2) {
            protocolNameList.push(treeStore.getAt(i).data.text);
        }
    }
    if (protocolNameList.length > 0) {
        var deviceType = Ext.getCmp("ImportProtocolWinDeviceType_Id").getValue();
        Ext.Ajax.request({
            url: context + '/acquisitionUnitManagerController/saveAllImportedProtocol',
            method: "POST",
            params: {
                protocolName: protocolNameList.join(","),
                deviceType: deviceType
            },
            success: function (response) {
                var result = Ext.JSON.decode(response.responseText);
                if (result.success == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                }
                Ext.getCmp("ImportProtocolContentTreeGridPanel_Id").getStore().load();
                Ext.getCmp("ModbusProtocolAddrMappingConfigTreeGridPanel_Id").getStore().load();
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
            }
        });
    } else {
        Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=blue>" + loginUserLanguageResource.noDataCanBeSaved + "</font>");
    }
}

iconImportSingleProtocolAction = function (value, e, record) {
    var resultstring = '';
    if (record.data.classes == 1 && record.data.saveSign != 2) {
        var protocolName = record.data.text;
        var saveSign = record.data.saveSign;
        var msg = record.data.msg;
        var deviceType = Ext.getCmp("ImportProtocolWinDeviceType_Id").getValue();

        protocolName = encodeURIComponent(protocolName || '');
        saveSign = encodeURIComponent(saveSign || '');
        msg = encodeURIComponent(msg || '');
        deviceType = encodeURIComponent(deviceType || '');
        resultstring = "<a href=\"javascript:void(0)\" style=\"text-decoration:none;\" " +
            "onclick=saveSingelImportedProtocol('" + protocolName + "','" + deviceType + "','" + saveSign + "','" + msg + "')>" + loginUserLanguageResource.save + "...</a>";
    }
    return resultstring;
}