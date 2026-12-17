var databaseColumnMappingJspreadsheetHelper = null;
Ext.define("AP.view.acquisitionUnit.DatabaseColumnMappingWindow", {
    extend: 'Ext.window.Window',
    alias: 'widget.databaseColumnMappingWindow',
    layout: 'fit',
    title:loginUserLanguageResource.fieldMappingTable,
    border: false,
    hidden: false,
    constrainHeader:true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
//    constrain: true,
//    closable: 'sides',
//    closeAction: 'destroy',
//    collapsible: true,
//    maximizable: true,
//    minimizable: true,
    closable: false,          // 禁用内置按钮，完全自定义
    maximizable: false,
    minimizable: false,
    collapsible: false,
    width: '65%',
    height: '80%',
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    initComponent: function () {
        var me = this;
        Ext.create('AP.store.acquisitionUnit.DatabaseColumnProtocolTreeInfoStore');
        Ext.apply(me, {
            layout: "border",
            id: 'DatabaseColumnMappingWindowPanel_Id',
            items: [{
            	region: 'west',
            	width:'20%',
            	layout: 'fit',
            	split: true,
                collapsible: true,
                scrollable: true,
            	id:"DatabaseColumnMappingTableLeftTreePanel_Id"
            },{
            	region: 'center',
            	xtype: 'tabpanel',
            	border: false,
            	header: false,
            	id:"DatabaseColumnMappingCalculateConfigTabPanel_Id",
                activeTab: 0,
                tabBar:{
            		items: [{
                        xtype: 'tbfill'
                    },{
                    	xtype: 'label',
                    	id: 'DatabaseColumnMappingCalculateConfigLabel_Id',
                    	hidden:true,
                    	html: ''
                    },{
                    	xtype: 'label',
                    	hidden:false,
                    	html: '&nbsp;'
                    }]
            	},
            	items:[{
                	title:loginUserLanguageResource.operatingStatusFieldMapping,
                	id:'DatabaseColumnMappingTableRunStatusConfigPanel_Id',
                	layout: "border",
                	split: true,
                	iconCls: 'check3',
                    collapsible: true,
                	tbar: ['->',{
                    	xtype: 'button',
            			text: loginUserLanguageResource.save,
            			disabled: loginUserProtocolConfigModuleRight.editFlag!=1,
            			iconCls: 'save',
            			handler: function (v, o) {
            				saveProtocolRunStatusConfig();
            			}
                    }],
                	items: [{
                		region: 'west',
                		width:'50%',
                    	layout: 'fit',
                    	title:loginUserLanguageResource.runStatusColumnSelect,
                    	id:"DatabaseColumnMappingTableRunStatusItemsPanel_Id"
                	},{
                		region: 'center',
                		layout: "border",
                		items: [{
                    		region: 'center',
                    		layout: 'fit',
                    		title:loginUserLanguageResource.runConditionConfig,
                        	id:"DatabaseColumnMappingTableRunStatusMeaningPanel1_Id"
                    	},{
                    		region: 'south',
                    		height:'50%',
                    		layout: 'fit',
                    		title:loginUserLanguageResource.stopConditionConfig,
                        	id:"DatabaseColumnMappingTableRunStatusMeaningPanel2_Id"
                    	}]
                	}]
            	},{
                	border: false,
                	id:"DatabaseColumnMappingTablePanel_Id",
                    title:loginUserLanguageResource.calculatedFieldMapping,
                    layout: 'fit',
                    autoScroll: true,
                    scrollable: true,
                	header:true,
                	tbar: ['->',{
                    	xtype: 'button',
            			text: loginUserLanguageResource.save,
            			disabled:loginUserProtocolConfigModuleRight.editFlag!=1,
            			iconCls: 'save',
            			handler: function (v, o) {
            				databaseColumnMappingJspreadsheetHelper.saveData();
            			}
                    }],
                	html: '<div id="DatabaseColumnMappingTableDiv_Id" style="width:100%;height:100%;"></div>',
                	listeners: {
                		resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                			if (databaseColumnMappingJspreadsheetHelper && databaseColumnMappingJspreadsheetHelper.sheet) {
                				databaseColumnMappingJspreadsheetHelper.resizeColumnsToFit(databaseColumnMappingJspreadsheetHelper.sheet, width);
                			}
                		}
                	}
            	}],
            	listeners: {
                	beforetabchange ( tabPanel, newCard, oldCard, eOpts ) {
                		if(oldCard!=undefined){
                			oldCard.setIconCls(null);
                		}
                		if(newCard!=undefined){
                			newCard.setIconCls('check3');
                		}
        			},
        			tabchange: function (tabPanel, newCard, oldCard, obj) {
        				var selectionModel=Ext.getCmp("DatabaseColumnProtocolTreeGridPanel_Id").getSelectionModel();
        				if(selectionModel!=undefined && selectionModel.getSelection().length>0){
        					var record= selectionModel.getSelection()[0];
        					var protocolName='';
                        	var protocolCode="";
                        	var classes=1;
                        	if(record.data.classes==1){
                        		protocolCode=record.data.code;
                        		protocolName=record.data.text;
                        		classes=record.data.classes;
                        	}else{
                        		if(record.childNodes.length>0){
                        			protocolCode=record.childNodes[0].data.code;
                        			protocolName=record.childNodes[0].data.text;
                        			classes=record.childNodes[0].data.classes;
                        		}
                        	}
                        	
                        	if(newCard.id=="DatabaseColumnMappingTablePanel_Id"){
                    			CreateDatabaseColumnMappingTable(classes,record.data.deviceType,protocolCode,protocolName);
                        	}else if(newCard.id=="DatabaseColumnMappingTableRunStatusConfigPanel_Id"){
                        		var databaseColumnMappingTableRunStatusItemsGridPanel = Ext.getCmp("DatabaseColumnMappingTableRunStatusItemsGridPanel_Id");
                            	if (isNotVal(databaseColumnMappingTableRunStatusItemsGridPanel)) {
                            		databaseColumnMappingTableRunStatusItemsGridPanel.getStore().load();
                            	}else{
                            		Ext.create('AP.store.acquisitionUnit.DatabaseColumnMappingTableRunStatusItemsStore');
                            	}
                        	}
        				}
        				
        				
                    	
                    }
                }
            }],
            listeners: {
                beforeclose: function ( panel, eOpts) {
                	if(databaseColumnMappingJspreadsheetHelper!=null){
                		databaseColumnMappingJspreadsheetHelper.destroy();
                		databaseColumnMappingJspreadsheetHelper=null;
                	}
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
                    var panel = Ext.getCmp('DatabaseColumnMappingWindowPanel_Id');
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
                    var panel = Ext.getCmp('DatabaseColumnMappingWindowPanel_Id');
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

                    win._panel = win.down('#DatabaseColumnMappingWindowPanel_Id');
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
                        var panel = Ext.getCmp('DatabaseColumnMappingWindowPanel_Id');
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
                            var panel = Ext.getCmp('DatabaseColumnMappingWindowPanel_Id');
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

function CreateDatabaseColumnMappingTable(classes,deviceType,protocolCode,protocolName){
	var tabPanel = Ext.getCmp("DatabaseColumnMappingCalculateConfigTabPanel_Id");
	var showInfo=tabPanel.getActiveTab().title;
	if(isNotVal(protocolName)){
		showInfo="【<font color=red>"+protocolName+"</font>】"+showInfo+"&nbsp;"
	}
	Ext.getCmp("DatabaseColumnMappingCalculateConfigLabel_Id").setHtml(showInfo);
    Ext.getCmp("DatabaseColumnMappingCalculateConfigLabel_Id").show();
	
	Ext.Ajax.request({
		method:'POST',
		url:context + '/acquisitionUnitManagerController/getDatabaseColumnMappingTable',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			
            if (databaseColumnMappingJspreadsheetHelper == null || databaseColumnMappingJspreadsheetHelper.sheet == null) {
				databaseColumnMappingJspreadsheetHelper = DatabaseColumnMappingJspreadsheetHelper.createNew("DatabaseColumnMappingTableDiv_Id");
                databaseColumnMappingJspreadsheetHelper.calColumnDropdown = result.calColumnNameList;
                databaseColumnMappingJspreadsheetHelper.protocolCode = protocolCode;
                databaseColumnMappingJspreadsheetHelper.createTable(result.totalRoot);
            } else {
                databaseColumnMappingJspreadsheetHelper.calColumnDropdown = result.calColumnNameList;
                databaseColumnMappingJspreadsheetHelper.protocolCode = protocolCode;
                databaseColumnMappingJspreadsheetHelper.createTable(result.totalRoot);
            }
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			classes: classes,
			deviceType: deviceType,
			protocolCode: protocolCode
        }
	});
};

var DatabaseColumnMappingJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.originalData = []; 
	        helper.calColumnDropdown = [];
	        helper.protocolCode = null;
	        helper._resizeTimer = null;

	        helper.createTable = function (data) {
	            // 深拷贝原始数据
	            helper.originalData = Ext.JSON.decode(Ext.JSON.encode(data || []));
	            helper.originalData.forEach(function(row) {
	                row.id = parseInt(row.id) || 0;
	            });

	            var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	            var isEdit = (editFlag === 1);

	            //使用 \u00A0 (不间断空格) 作为空白选项，确保有正常行高
	            var rawList = helper.calColumnDropdown || [];
	            var dropdownSource = ['\u00A0']; 
	            for (var i = 0; i < rawList.length; i++) {
	                var item = rawList[i];
	                if (item != null && item !== undefined) {
	                    var str = String(item).replace(/&nbsp;/ig, '').trim();
	                    if (str !== '' && dropdownSource.indexOf(str) === -1) {
	                        dropdownSource.push(str);
	                    }
	                }
	            }

	            // 映射数据时，将空值也转为 \u00A0，以便正确选中第一项
	            var sheetData = (data || []).map(function (row) {
	                var calCol = row.calColumnName;
	                if (calCol === null || calCol === undefined || calCol === '') {
	                    calCol = '\u00A0';
	                }
	                return [
	                    row.id || '', 
	                    row.itemName || '', 
	                    row.itemColumn || '', 
	                    calCol, 
	                    row.calculateEnable ? 1 : 0
	                ];
	            });
	            
	            if (sheetData.length === 0) {
	                for (var i = 0; i < 30; i++) sheetData.push(['', '', '', '\u00A0', 0]);
	            }

	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);

	            var columns = [
	                { type: 'hidden', title: 'id', readOnly: true  },
	                { type: 'text', title: loginUserLanguageResource.protocolFieldName, width: 250, readOnly: true },
	                { type: 'hidden', title: 'itemColumn', readOnly: true  },
	                { type: 'dropdown', title: loginUserLanguageResource.calculatedFieldName, width: 300, source: dropdownSource, readOnly: !isEdit },
	                { type: 'checkbox', title: loginUserLanguageResource.enable, width: 80, readOnly: !isEdit }
	            ];

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, 
	                tableWidth: '100%', 
	                tableHeight: '100%',
	                contextMenu: false,
	                
	                oneditionstart: function (worksheet, cell, x, y) {
	                    x = parseInt(x);
	                    if (x === 1) return false;
	                    if (!isEdit) return false;
	                },
	                
	                // 选中空白项后转为真正的空字符串
	                onchange: function(instance, cell, x, y, value, oldValue) {
	                    x = parseInt(x);
	                    if (x === 3 && value === '\u00A0') {
	                        instance.setValueFromCoords(3, y, '', true);
	                    }
	                },

	                onload: function () { 
	                    helper.applyReadOnlyStyles(); 
	                    helper.resizeColumnsToFit(helper.sheet);
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: columns,
	                    defaultRowHeight: 23,
	                    allowInsertRow: isEdit, 
	                    allowInsertColumn: false,
	                    allowDeleteRow: isEdit, 
	                    allowDeleteColumn: false,
	                    columnSorting: true, 
	                    columnResize: true, 
	                    rowResize: true
	                }]
	            });
	            
	            helper.sheet = worksheets[0];
	            helper.applyReadOnlyStyles();
	        };

	        helper.applyReadOnlyStyles = function() {
	            setTimeout(function() {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                var isEdit = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue()) === 1;
	                
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 5; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (!el) continue;
	                        
	                        el.style.setProperty('color', '#000000', 'important');

	                        var isReadOnly = false;
	                        if (c === 1 || !isEdit) {
	                            isReadOnly = true; 
	                        }
	                        
	                        if (isReadOnly) {
	                            el.style.setProperty('background-color', 'rgb(245, 245, 245)', 'important');
	                        } else {
	                            el.style.backgroundColor = '';
	                        }
	                    }
	                }
	            }, 50);
	        };

	        helper.resizeColumnsToFit = function(instance) {
	            if (!instance) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            
	            helper._resizeTimer = setTimeout(function () {
	                var container = document.getElementById(helper.divid);
	                if (!container) return;
	                
	                //自动去除了纵向滚动条的宽度，直接减去列宽即可
	                var realWidth = container.clientWidth;
	                if (realWidth <= 0) return;

	                var rowHeaderWidth = 45;
	                var fixedWidths = 80; 

	                // 留 10px 的安全余量防止出现横向滚动条
	                var availableWidth = realWidth - rowHeaderWidth - fixedWidths - 10;
	                
//	                if (availableWidth > 300) {
//	                    instance.setWidth(3, availableWidth);
//	                } else {
//	                    instance.setWidth(3, 150);
//	                }
	                
	                if (availableWidth > 300) {
                        var avg = Math.floor(availableWidth / 2);
                        instance.setWidth(1, avg);
                        instance.setWidth(3, avg);
                    
	                }
	            }, 100);
	        };

	        helper.saveData = function () {
	            var protocolTreeSelection = Ext.getCmp("DatabaseColumnProtocolTreeGridPanel_Id").getSelectionModel().getSelection();
	            if (protocolTreeSelection.length === 0) return;
	            
	            var selectedProtocol = protocolTreeSelection[0];
	            var classes = selectedProtocol.data.classes;
	            var protocolType = selectedProtocol.data.deviceType;
	            var protocolCode = classes === 1 ? selectedProtocol.data.code : "";

	            var currentData = helper.sheet.getData(); 
	            var updatelist = [];
	            var insertlist = [];
	            var delidslist = [];
	            var currentIds = {};

	            for (var i = 0; i < currentData.length; i++) {
	                var row = currentData[i];
	                var id = row[0];
	                var itemName = row[1];
	                
	                if ((id === '' || id === null) && (!itemName || itemName === '')) continue;

	                // 保存时，将 \u00A0 和普通空格转回空字符串
	                var finalCalCol = row[3];
	                if (finalCalCol === '\u00A0' || finalCalCol === ' ') {
	                    finalCalCol = '';
	                }

	                var dataObj = {
	                    id: id || '',
	                    itemName: itemName || '',
	                    itemColumn: row[2] || '',
	                    calColumnName: finalCalCol || '',
	                    calculateEnable: row[4] == 1 || row[4] === true
	                };

	                if (id && parseInt(id) > 0) {
	                    currentIds[id] = true;
	                    var originalRow = null;
	                    for (var j = 0; j < helper.originalData.length; j++) {
	                        if (helper.originalData[j].id == id) {
	                            originalRow = helper.originalData[j];
	                            break;
	                        }
	                    }
	                    
	                    if (originalRow) {
	                        var isChanged = (originalRow.itemName !== dataObj.itemName) || 
	                                        (originalRow.itemColumn !== dataObj.itemColumn) || 
	                                        (originalRow.calColumnName !== dataObj.calColumnName) || 
	                                        (!!originalRow.calculateEnable !== !!dataObj.calculateEnable);
	                        if (isChanged) updatelist.push(dataObj);
	                    }
	                } else {
	                    insertlist.push(dataObj);
	                }
	            }

	            for (var j = 0; j < helper.originalData.length; j++) {
	                var orig = helper.originalData[j];
	                if (orig.id && parseInt(orig.id) > 0 && !currentIds[orig.id]) {
	                    delidslist.push(orig.id);
	                }
	            }

	            var AllData = {};
	            if (updatelist.length > 0) AllData.updatelist = updatelist;
	            if (insertlist.length > 0) AllData.insertlist = insertlist;
	            if (delidslist.length > 0) AllData.delidslist = delidslist;

	            if (JSON.stringify(AllData) !== "{}") {
	                Ext.Ajax.request({
	                    method: 'POST',
	                    url: context + '/acquisitionUnitManagerController/saveDatabaseColumnMappingTable',
	                    success: function (response) {
	                        var rdata = Ext.JSON.decode(response.responseText);
	                        if (rdata.success) {
	                            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
	                            CreateDatabaseColumnMappingTable(classes, protocolType, protocolCode, selectedProtocol.data.text);
	                            
	                            var gridPanel = Ext.getCmp("DatabaseColumnMappingTableRunStatusItemsGridPanel_Id");
	                            if (isNotVal(gridPanel)) {
	                                gridPanel.getSelectionModel().deselectAll(true);
	                                gridPanel.getStore().load();
	                            }
	                        } else {
	                            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.saveFailed);
	                        }
	                    },
	                    failure: function () {
	                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
	                    },
	                    params: {
	                        data: JSON.stringify(AllData),
	                        protocolType: protocolType,
	                        protocolCode: protocolCode
	                    }
	                });
	            } else {
	                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
	            }
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            if (helper.sheet) {
	                jspreadsheet.destroy(helper.sheet);
	                helper.sheet = null;
	            }
	        };

	        return helper;
	    }
	};

function createDatabaseColumnMappingTableRunStatusItemsColumn(columnInfo) {
    var myArr = columnInfo;

    var myColumns = "[";
    for (var i = 0; i < myArr.length; i++) {
        var attr = myArr[i];
        var width_ = "";
        var lock_ = "";
        var hidden_ = "";
        var flex_ = "";
        if (attr.hidden == true) {
            hidden_ = ",hidden:true";
        }
        if (isNotVal(attr.lock)) {
            //lock_ = ",locked:" + attr.lock;
        }
        if (isNotVal(attr.width)) {
            width_ = ",width:" + attr.width;
        }
        if (isNotVal(attr.flex)) {
        	flex_ = ",flex:" + attr.flex;
        }
        myColumns += "{text:'" + attr.header + "',lockable:true,align:'center' "+width_+flex_;
        if (attr.dataIndex.toUpperCase() == 'id'.toUpperCase()) {
            myColumns += ",xtype: 'rownumberer',sortable : false,locked:false";
        }
        else if (attr.dataIndex.toUpperCase()=='wellName'.toUpperCase()) {
            myColumns += ",sortable : false,locked:false,dataIndex:'" + attr.dataIndex + "',renderer:function(value){if(isNotVal(value)){return \"<span data-qtip=\"+(value==undefined?\"\":value)+\">\"+(value==undefined?\"\":value)+\"</span>\";}}";
        }
        else if (attr.dataIndex.toUpperCase()=='commStatusName'.toUpperCase()) {
            myColumns += ",sortable : false,dataIndex:'" + attr.dataIndex + "',renderer:function(value,o,p,e){return adviceCommStatusColor(value,o,p,e);}";
        }
        else if (attr.dataIndex.toUpperCase()=='runStatusName'.toUpperCase()) {
            myColumns += ",sortable : false,dataIndex:'" + attr.dataIndex + "',renderer:function(value,o,p,e){return adviceRunStatusColor(value,o,p,e);}";
        }
        else {
            myColumns += hidden_ + lock_ + ",sortable : false,dataIndex:'" + attr.dataIndex + "',renderer:function(value){if(isNotVal(value)){return \"<span data-qtip=\"+(value==undefined?\"\":value)+\">\"+(value==undefined?\"\":value)+\"</span>\";}}";
            //        	myColumns += hidden_ + lock_ + width_ + ",sortable : false,dataIndex:'" + attr.dataIndex + "'";
        }
        myColumns += "}";
        if (i < myArr.length - 1) {
            myColumns += ",";
        }
    }
    myColumns += "]";
    return myColumns;
};

function saveProtocolRunStatusConfig(){
	var runStatusItemsSelection=Ext.getCmp("DatabaseColumnMappingTableRunStatusItemsGridPanel_Id").getSelectionModel().getSelection();
	if(runStatusItemsSelection.length>0){
		var selectedRunStatusItem=runStatusItemsSelection[0];
		var protocolCode=selectedRunStatusItem.data.protocolCode;
		var protocolName=selectedRunStatusItem.data.protocolName;
		var itemName=selectedRunStatusItem.data.itemName;
		var itemColumn=selectedRunStatusItem.data.itemColumn;
		var bitIndex=selectedRunStatusItem.data.bitIndex;
		var deviceType=selectedRunStatusItem.data.deviceType;
		var resolutionMode=selectedRunStatusItem.data.resolutionMode;
		
		var runValue="";
		var stopValue="";
		
		var runCondition="";
		var stopCondition="";
		
		var runValueSelection=Ext.getCmp("DatabaseColumnMappingTableRunStatusMeaningGridPanel1_Id").getSelectionModel().getSelection();
		var stopValueSelection=Ext.getCmp("DatabaseColumnMappingTableRunStatusMeaningGridPanel2_Id").getSelectionModel().getSelection();
		if(resolutionMode==1 || resolutionMode==0){
			if(runValueSelection.length>0){
				for(var i=0;i<runValueSelection.length;i++){
					runValue+=runValueSelection[i].data.value;
					if(i<runValueSelection.length-1){
						runValue+=",";
					}
				}
			}
			if(stopValueSelection.length>0){
				for(var i=0;i<stopValueSelection.length;i++){
					stopValue+=stopValueSelection[i].data.value;
					if(i<stopValueSelection.length-1){
						stopValue+=",";
					}
				}
			}
		}else if(resolutionMode==2){
			if(runValueSelection.length>0){
				for(var i=0;i<runValueSelection.length;i++){
					if(isNumber(runValueSelection[i].data.value)){
						var sign="";
						if(runValueSelection[i].data.id==1){
							sign=">";
						}else if(runValueSelection[i].data.id==2){
							sign=">=";
						}else if(runValueSelection[i].data.id==3){
							sign="<=";
						}else if(runValueSelection[i].data.id==4){
							sign="<";
						}
						runCondition+=sign+","+runValueSelection[i].data.value+";"
					}
				}
				if (isNotVal(runCondition)) {
					runCondition = runCondition.substring(0, runCondition.length - 1);
			    }
			}
			
			if(stopValueSelection.length>0){
				for(var i=0;i<stopValueSelection.length;i++){
					if(isNumber(stopValueSelection[i].data.value)){
						var sign="";
						if(stopValueSelection[i].data.id==1){
							sign=">";
						}else if(stopValueSelection[i].data.id==2){
							sign=">=";
						}else if(stopValueSelection[i].data.id==3){
							sign="<=";
						}else if(stopValueSelection[i].data.id==4){
							sign="<";
						}
						stopCondition+=sign+","+stopValueSelection[i].data.value+";"
					}
				}
				if (isNotVal(stopCondition)) {
					stopCondition = stopCondition.substring(0, stopCondition.length - 1);
			    }
			}
		}
		
		
		Ext.Ajax.request({
			method:'POST',
			url:context + '/acquisitionUnitManagerController/saveProtocolRunStatusConfig',
			success:function(response) {
				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
				var gridPanel = Ext.getCmp("DatabaseColumnMappingTableRunStatusMeaningGridPanel1_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getSelectionModel().deselectAll(true);
                	gridPanel.getStore().load();
                }else{
                	Ext.create('AP.store.acquisitionUnit.DatabaseColumnMappingTableRunItemsStore');
                }
                
                var gridPanel2 = Ext.getCmp("DatabaseColumnMappingTableRunStatusMeaningGridPanel2_Id");
                if (isNotVal(gridPanel2)) {
                	gridPanel2.getSelectionModel().deselectAll(true);
                	gridPanel2.getStore().load();
                }else{
                	Ext.create('AP.store.acquisitionUnit.DatabaseColumnMappingTableStopItemsStore');
                }
			},
			failure:function(){
				Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
			},
			params: {
				protocolCode: protocolCode,
				protocolName: protocolName,
				resolutionMode: resolutionMode,
				itemName: itemName,
				itemColumn: itemColumn,
				bitIndex: bitIndex,
				deviceType: deviceType,
				runValue: runValue,
				stopValue: stopValue,
				runCondition: runCondition,
				stopCondition: stopCondition
	        }
		});
	}
}