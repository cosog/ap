var importAcqUnitContentJspreadsheetHelper=null;
Ext.define("AP.view.acquisitionUnit.ImportAcqUnitWindow", {
    extend: 'Ext.window.Window',
    id:'ImportAcqUnitWindow_Id',
    alias: 'widget.ImportAcqUnitWindow',
    layout: 'fit',
    title: loginUserLanguageResource.importAcqUnit,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader:true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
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
        		xtype:'form',
        		id:'AcqUnitImportForm_Id',
        		width: 300,
        	    bodyPadding: 0,
        	    frame: true,
        	    items: [{
        	    	xtype: 'filefield',
                	id:'AcqUnitImportFilefield_Id',
                    name: 'file',
                    fieldLabel: loginUserLanguageResource.uploadFile,
                    labelWidth: getLabelWidth(loginUserLanguageResource.uploadFile,loginUserLanguage),
                    width:'100%',
                    msgTarget: 'side',
                    allowBlank: true,
                    anchor: '100%',
                    draggable:true,
                    buttonText: loginUserLanguageResource.selectUploadFile,
                    accept:'.json',
                    listeners:{
                        change:function(cmp){
                        	submitImportedAcqUnitFile();
                        }
                    }
        	    },{
                    id: 'ImportAcqUnitSelectItemType_Id', 
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                },{
                    id: 'ImportAcqUnitSelectItemId_Id', 
                    xtype: 'textfield',
                    value: '-99',
                    hidden: true
                }]
    		},{
            	xtype: 'label',
            	id: 'ImportAcqUnitWinTabLabel_Id',
            	hidden:true,
            	html: ''
            },{
				xtype : "hidden",
				id : 'ImportAcqUnitWinDeviceType_Id',
				value:'0'
			},'->',{
    	    	xtype: 'button',
                text: loginUserLanguageResource.saveAll,
                iconCls: 'save',
                handler: function (v, o) {
                	var treeStore = Ext.getCmp("ImportAcqUnitContentTreeGridPanel_Id").getStore();
                	var count=treeStore.getCount();
                	var overlayCount=0;
            		var collisionCount=0; 
                	for(var i=0;i<count;i++){
                		if(treeStore.getAt(i).data.classes==1 && treeStore.getAt(i).data.saveSign==1){
                			overlayCount++;
                		}else if(treeStore.getAt(i).data.classes==1 && treeStore.getAt(i).data.saveSign==2){
                			collisionCount++;
                		}
                	}
                	if(overlayCount>0 || collisionCount>0){
                		var info="";
                		if(overlayCount>0){
                			info+=overlayCount+"个单元已存在";
                			if(collisionCount>0){
                				info+="，";
                			}
                		}
                		if(collisionCount>0){
                			info+=overlayCount+"个单元无权限修改";
                		}
                		info+="！是否执行全部保存？";
                		
                		Ext.Msg.confirm(loginUserLanguageResource.tip, info, function (btn) {
                            if (btn == "yes") {
                            	saveAllImportedAcqUnit();
                            }
                        });
                	}else{
                		saveAllImportedAcqUnit();
                	}
                }
    	    }],
            layout: 'border',
            items: [{
            	region: 'west',
            	width:'25%',
            	title:loginUserLanguageResource.uploadUnitList,
            	layout: 'fit',
            	split: true,
                collapsible: true,
            	id:"importAcqUnitTreePanel_Id"
            },{
            	region: 'center',
            	id:"importedAcqUnitItemInfoTablePanel_Id",
            	title:loginUserLanguageResource.acqAndCtrlItemConfig,
            	layout: "fit",
            	html:'<div class="importedAcqUnitItemsConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="importedAcqUnitItemInfoTableDiv_Id"></div></div>',
                listeners: {
                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                    	if (importAcqUnitContentJspreadsheetHelper && importAcqUnitContentJspreadsheetHelper.sheet) {
                            importAcqUnitContentJspreadsheetHelper.resizeColumnsToFit(
                                importAcqUnitContentJspreadsheetHelper.sheet, width);
                        }
                    }
                }
            }],
            listeners: {
                beforeclose: function (panel) {
                	clearImportAcqUnitJspreadsheet();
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
                    var panel = Ext.getCmp('ImportAcqUnitWindow_Id');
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
                    var panel = Ext.getCmp('ImportAcqUnitWindow_Id');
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

                    win._panel = win.down('#ImportAcqUnitWindow_Id');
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
                        var panel = Ext.getCmp('ImportAcqUnitWindow_Id');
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
                            var panel = Ext.getCmp('ImportAcqUnitWindow_Id');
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

function clearImportAcqUnitJspreadsheet(){
	if (importAcqUnitContentJspreadsheetHelper != null) {
        importAcqUnitContentJspreadsheetHelper.destroy();
        importAcqUnitContentJspreadsheetHelper = null;
    }
}

function importAcqUnitContentTreeSelectClear(node){
	var chlidArray = node;
	Ext.Array.each(chlidArray, function (childArrNode, index, fog) {
		childArrNode.set('checked', false);
		if (childArrNode.childNodes != null) {
			importAcqUnitContentTreeSelectClear(childArrNode.childNodes);
        }
	});
}

function importAcqUnitContentTreeSelectAll(node){
	var chlidArray = node;
	Ext.Array.each(chlidArray, function (childArrNode, index, fog) {
		childArrNode.set('checked', true);
		if (childArrNode.childNodes != null) {
			importAcqUnitContentTreeSelectAll(childArrNode.childNodes);
        }
	});
}

function submitImportedAcqUnitFile() {
	clearImportAcqUnitJspreadsheet();
	var form = Ext.getCmp("AcqUnitImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedAcqUnitFile',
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
            	
            	
            	var importAcqUnitContentTreeGridPanel = Ext.getCmp("ImportAcqUnitContentTreeGridPanel_Id");
            	if (isNotVal(importAcqUnitContentTreeGridPanel)) {
            		importAcqUnitContentTreeGridPanel.getStore().load();
            	}else{
            		Ext.create('AP.store.acquisitionUnit.ImportAcqUnitContentTreeInfoStore');
            	}
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
			}
        });
    }
    return false;
};

function CreateUploadedAcqUnitContentInfoTable(protocolName, protocolDeviceType, classes, unitName, groupName, groupType) {
    clearImportAcqUnitJspreadsheet();
    if (Ext.getCmp("importedAcqUnitItemInfoTablePanel_Id") != undefined) {
        Ext.getCmp("importedAcqUnitItemInfoTablePanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }
    
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/acquisitionUnitManagerController/getUploadedAcqUnitItemsConfigData',
        success: function (response) {
            if (Ext.getCmp("importedAcqUnitItemInfoTablePanel_Id") != undefined) {
                Ext.getCmp("importedAcqUnitItemInfoTablePanel_Id").getEl().unmask();
            }
            
            Ext.getCmp("importedAcqUnitItemInfoTablePanel_Id").setTitle(unitName);
            var result = Ext.JSON.decode(response.responseText);
            
            importAcqUnitContentJspreadsheetHelper = ImportAcqUnitContentJspreadsheetHelper.createNew("importedAcqUnitItemInfoTableDiv_Id");
            
            // 将动态隐藏列的逻辑传给 Helper
            importAcqUnitContentJspreadsheetHelper.classes = classes;
            importAcqUnitContentJspreadsheetHelper.groupType = groupType;
            
            var data = result.totalRoot;
            if (data.length == 0) {
                data = [];
                for (var i = 0; i < 30; i++) data.push({});
            }
            
            importAcqUnitContentJspreadsheetHelper.setData(data);
        },
        failure: function () {
            if (Ext.getCmp("importedAcqUnitItemInfoTablePanel_Id") != undefined) {
                Ext.getCmp("importedAcqUnitItemInfoTablePanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            protocolName: protocolName,
            protocolDeviceType: protocolDeviceType,
            classes: classes,
            unitName: unitName,
            groupName: groupName,
            groupType: groupType
        }
    });
}

var ImportAcqUnitContentJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.classes = null;
	        helper.groupType = null;
	        helper._baseWidths = null;
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            return (data || []).map(function (row) {
	                row = row || {};
	                return [
	                    row.id || '',
	                    row.title || '',
	                    row.addr || '',
	                    row.RWType || '',
	                    row.unit || '',
	                    row.resolutionMode || '',
	                    row.bitIndex || '',
	                    row.dailyTotalCalculate ? 1 : 0,
	                    row.dailyTotalCalculateName || ''
	                ];
	            });
	        };

	        // 只放大不压缩：容器足够宽时按基准列宽等比放大铺满，不足时恢复基准列宽（出现横向滚动条）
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
	                        instance.setWidth(c, Math.floor(baseWidths[c] * ratio));
	                    }
	                } else {
	                    for (var k = 0; k < visibleCols.length; k++) {
	                        instance.setWidth(visibleCols[k], baseWidths[visibleCols[k]]);
	                    }
	                }
	            }, 50);
	        };

	        // 强制纯黑字体（覆盖库 readonly 灰字 + 子节点 div）
	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 9; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        el.style.setProperty('color', '#000000', 'important');
	                        var divs = el.getElementsByTagName('div');
	                        for (var i = 0; i < divs.length; i++) {
	                            divs[i].style.setProperty('color', '#000000', 'important');
	                        }
	                    }
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            helper._baseWidths = null;
	            var sheetData = helper.to2DArray(data);
	            var R = loginUserLanguageResource;

	            // 隐藏列直接写进列配置（type:'hidden'），不用 hideColumn，避免刷新/重建后隐藏列重现
	            var hiddenIndex = [0];
	            if (helper.classes == 2 && helper.groupType == 0) {
	                hiddenIndex = hiddenIndex.concat([2, 3, 4, 5, 6]);
	            } else {
	                hiddenIndex = hiddenIndex.concat([2, 3, 4, 5, 6, 7, 8]);
	            }
	            var hiddenMap = {};
	            for (var h = 0; h < hiddenIndex.length; h++) hiddenMap[hiddenIndex[h]] = true;

	            var columns = [
	                { type: 'text', title: R.idx, width: 50, readOnly: true },
	                { type: 'text', title: R.name, width: 140, readOnly: true },
	                { type: 'text', title: R.startAddress, width: 60, readOnly: true },
	                { type: 'dropdown', title: R.RWType, width: 80, readOnly: true, source: [R.readOnly, R.readWrite] },
	                { type: 'text', title: R.unit, width: 80, readOnly: true },
	                { type: 'dropdown', title: R.resolutionMode, width: 80, readOnly: true, source: [R.switchingValue, R.enumValue, R.numericValue] },
	                { type: 'text', title: '', width: 80, readOnly: true },
	                { type: 'checkbox', title: R.dailyCalculate, width: 80, readOnly: true },
	                { type: 'text', title: R.dailyCalculateColumn, width: 80, readOnly: true }
	            ];
	            for (var c = 0; c < columns.length; c++) {
	                if (hiddenMap[c]) columns[c].type = 'hidden';
	            }

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableWidth: '100%',
	                columnHeaderHeight: [30],
	                contextMenu: false,
	                onload: function () {
	                    helper.sheet = worksheets[0];
	                    helper.applyReadOnlyStyles();
	                    helper.resizeColumnsToFit(worksheets[0], element.clientWidth);
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: columns,
	                    minDimensions: [9, Math.max(sheetData.length, 30)],
	                    allowInsertRow: false, allowInsertColumn: false,
	                    allowDeleteRow: false, allowDeleteColumn: false,
	                    columnSorting: false, columnResize: true, rowResize: true
	                }]
	            });

	            helper.sheet = worksheets[0];
	            helper.applyReadOnlyStyles();
	            helper.resizeColumnsToFit(helper.sheet, element.clientWidth);
	        };

	        helper.setData = function (data) {
	            if (helper.sheet) {
	                helper.sheet.setData(helper.to2DArray(data));
	                helper.applyReadOnlyStyles();
	            } else {
	                helper.createTable(data);
	            }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._baseWidths = null;
	            if (helper.sheet) { jspreadsheet.destroy(helper.sheet); helper.sheet = null; }
	        };
	        return helper;
	    }
	};

	adviceImportAcqUnitCollisionInfoColor = function(val,o,p,e) {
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
 		return Ext.String.format(
 		        '<span data-qtip="{0}">{1}</span>',
 		        Ext.String.htmlEncode(tipval),
 		        Ext.String.htmlEncode(val)
 		    );
 	}
}

function saveSingelImportedAcqUnit(unitName,protocolName,protocolDeviceType,saveSign,msg){
	unitName = decodeURIComponent(unitName);
	protocolName = decodeURIComponent(protocolName);
	protocolDeviceType = decodeURIComponent(protocolDeviceType);
	saveSign = decodeURIComponent(saveSign);
	msg = decodeURIComponent(msg);
	if(parseInt(saveSign)>0){
		Ext.Msg.confirm(loginUserLanguageResource.tip, msg,function (btn) {
			if (btn == "yes") {
				Ext.Ajax.request({
					url : context + '/acquisitionUnitManagerController/saveSingelImportedAcqUnit',
					method : "POST",
					params : {
						unitName : unitName,
						protocolName : protocolName,
						protocolDeviceType : protocolDeviceType
					},
					success : function(response) {
						var result = Ext.JSON.decode(response.responseText);
						if (result.success==true) {
							Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
						}else{
							Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
						}
						Ext.getCmp("ImportAcqUnitContentTreeGridPanel_Id").getStore().load();

						var treePanel=Ext.getCmp("AcqUnitProtocolTreeGridPanel_Id");
			    		if(isNotVal(treePanel)){
			    			treePanel.getStore().load();
			    		}else{
			    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAcqUnitProtocolTreeInfoStore');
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
			url : context + '/acquisitionUnitManagerController/saveSingelImportedAcqUnit',
			method : "POST",
			params : {
				unitName : unitName,
				protocolName : protocolName,
				protocolDeviceType : protocolDeviceType
			},
			success : function(response) {
				var result = Ext.JSON.decode(response.responseText);
				if (result.success==true) {
					Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
				}else{
					Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
				}
				Ext.getCmp("ImportAcqUnitContentTreeGridPanel_Id").getStore().load();

				var treePanel=Ext.getCmp("AcqUnitProtocolTreeGridPanel_Id");
	    		if(isNotVal(treePanel)){
	    			treePanel.getStore().load();
	    		}else{
	    			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAcqUnitProtocolTreeInfoStore');
	    		}
			},
			failure : function() {
				Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
			}
		});
	}
}

function saveAllImportedAcqUnit(){
	var unitNameList=[];
	var treeStore = Ext.getCmp("ImportAcqUnitContentTreeGridPanel_Id").getStore();
	var count=treeStore.getCount();
	for(var i=0;i<count;i++){
		if(treeStore.getAt(i).data.classes==1 && treeStore.getAt(i).data.saveSign!=2){
			unitNameList.push(treeStore.getAt(i).data.text);
		}
	}
	if(unitNameList.length>0){
		Ext.Ajax.request({
			url : context + '/acquisitionUnitManagerController/saveAllImportedAcqUnit',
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
				Ext.getCmp("ImportAcqUnitContentTreeGridPanel_Id").getStore().load();
    			var treePanel=Ext.getCmp("AcqUnitProtocolTreeGridPanel_Id");
        		if(isNotVal(treePanel)){
        			treePanel.getStore().load();
        		}else{
        			Ext.create('AP.store.acquisitionUnit.ModbusProtocolAcqUnitProtocolTreeInfoStore');
        		}
			},
			failure : function() {
				Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.exceptionThrow+"</font>】"+loginUserLanguageResource.contactAdmin);
			}
		});
	}else{
		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=blue>"+loginUserLanguageResource.noDataCanBeSaved+"</font>");
	}
}

iconImportSingleAcqUnitAction = function(value, e, record) {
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
		"onclick=saveSingelImportedAcqUnit('"+unitName+"','"+protocolName+"','"+protocolDeviceType+"','"+saveSign+"','"+msg+"')>"+loginUserLanguageResource.save+"...</a>";
	}
	
	return resultstring;
}