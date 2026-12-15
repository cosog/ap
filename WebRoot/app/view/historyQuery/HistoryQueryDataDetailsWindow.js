var deviceHistoryQueryDataJspreadsheetHelper=null;
Ext.define("AP.view.historyQuery.HistoryQueryDataDetailsWindow", {
    extend: 'Ext.window.Window',
    alias: 'widget.historyQueryDataDetailsWindow',
    id: 'HistoryQueryDataDetailsWindow_Id',
    layout: 'fit',
    title:loginUserLanguageResource.detailsData,
    border: false,
    hidden: false,
    constrainHeader:true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
//    constrain: true,
//    closable: 'sides',
//    closeAction: 'destroy',
//    maximizable: true,
//    minimizable: true,
//    collapsible: true,
    closable: false,          // 禁用内置按钮，完全自定义
    maximizable: false,
    minimizable: false,
    collapsible: false,
    width: '80%',
    height: '80%',
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
        	layout: 'border',
        	items:[{
        		region: 'center',
        		layout: 'fit',
        		autoScroll: true,
            	scrollable: true,
        		tbar:[{
                    id: 'HistoryQueryDataDetailsWindowRecord_Id',
                    xtype: 'textfield',
                    value: -1,
                    hidden: true
                },{
                    id: 'HistoryQueryDataDetailsWindowDeviceName_Id',
                    xtype: 'textfield',
                    value: '',
                    hidden: true
                },{
                    id: 'HistoryQueryDataDetailsWindowDeviceId_Id',
                    xtype: 'textfield',
                    value: '0',
                    hidden: true
                },{
                    id: 'HistoryQueryDataDetailsWindowDeviceCalculateType_Id',
                    xtype: 'textfield',
                    value: '0',
                    hidden: true
                },{
                	xtype: 'label',
                	html: loginUserLanguageResource.viewCurveOrTableData,
                	style: {
                        marginLeft: '10px',
                        fontSize: '11px',
                        fontFamily: 'tahoma,arial,verdana,sans-serif',
                        color: '#333333'
                    }
                },'->',{
                    xtype: 'button',
                    text: loginUserLanguageResource.exportData,
                    iconCls: 'export',
                    hidden:false,
                    handler: function (v, o) {
                    	var recordId=Ext.getCmp("HistoryQueryDataDetailsWindowRecord_Id").getValue();
                		var deviceId=Ext.getCmp("HistoryQueryDataDetailsWindowDeviceId_Id").getValue()
                		var deviceName=Ext.getCmp("HistoryQueryDataDetailsWindowDeviceName_Id").getValue();
                		var deviceType=getDeviceTypeFromTabId("HistoryQueryRootTabPanel");
                		var calculateType=Ext.getCmp("HistoryQueryDataDetailsWindowDeviceCalculateType_Id").getValue();
              			exportDeviceHistoryQueryDetailsData(recordId,deviceId,deviceName,deviceType,calculateType);
                    }
                }],
                id:'HistoryQueryDataDetailsPanel_Id',
            	html: '<div id="HistoryQueryDataDetailsDiv_Id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                    	if(deviceHistoryQueryDataJspreadsheetHelper!=null
                    			&& deviceHistoryQueryDataJspreadsheetHelper.sheet!=null){
                    		deviceHistoryQueryDataJspreadsheetHelper.fitColumns(width);
                    	}else{
                    		var recordId=Ext.getCmp("HistoryQueryDataDetailsWindowRecord_Id").getValue();
                    		var deviceId=Ext.getCmp("HistoryQueryDataDetailsWindowDeviceId_Id").getValue()
                    		var deviceName=Ext.getCmp("HistoryQueryDataDetailsWindowDeviceName_Id").getValue();
                    		var deviceType=getDeviceTypeFromTabId("HistoryQueryRootTabPanel");
                    		var calculateType=Ext.getCmp("HistoryQueryDataDetailsWindowDeviceCalculateType_Id").getValue();
                  			CreateDeviceHistoryQueryDataTable(recordId,deviceId,deviceName,deviceType,calculateType);
                    	}
                    }
                }
        	}],
        	listeners: {
        		beforeclose: function ( panel, eOpts) {
                	if(deviceHistoryQueryDataJspreadsheetHelper!=null){
                		if(deviceHistoryQueryDataJspreadsheetHelper.destroy!=undefined){
                			deviceHistoryQueryDataJspreadsheetHelper.destroy();
                		}
                		deviceHistoryQueryDataJspreadsheetHelper=null;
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
                    var panel = Ext.getCmp('HistoryQueryDataDetailsPanel_Id');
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
                    var panel = Ext.getCmp('HistoryQueryDataDetailsPanel_Id');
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

                    win._panel = win.down('#HistoryQueryDataDetailsPanel_Id');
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
                        var panel = Ext.getCmp('HistoryQueryDataDetailsPanel_Id');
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
                            var panel = Ext.getCmp('HistoryQueryDataDetailsPanel_Id');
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

function viewItemHistoryCurve(itemName, itemValue, cellInfo) {
    // 延迟显示，避开表格的事件冒泡
    Ext.Function.defer(function() {
    	// 先关闭可能已存在的同 id 窗口（确保每次都是新窗口）
        var existingWin = Ext.getCmp('ItemHistoryCurveWindow_Id');
        if (existingWin) {
            existingWin.close();
        }
        
        // 创建新窗口
        var curveWin = Ext.create('AP.view.historyQuery.ItemHistoryCurveWindow');
        
        // 设置子组件值（注意：窗口可能还没渲染，使用 afterrender 或直接 setValue 如果组件已存在）
        curveWin.on('afterrender', function() {
            Ext.getCmp('HistoryCurveItemName_Id').setValue(itemName);
            Ext.getCmp('HistoryCurveItemCode_Id').setValue(cellInfo.column);
            Ext.getCmp('HistoryCurveItemType_Id').setValue(cellInfo.type);
            Ext.getCmp('HistoryCurveItemResolutionMode_Id').setValue(cellInfo.resolutionMode);
            
            Ext.getCmp('ItemHistoryCurveStartDate_Id').setValue(Ext.getCmp('HistoryQueryStartDate_Id').getValue());
            Ext.getCmp('ItemHistoryCurveStartTime_Hour_Id').setValue(Ext.getCmp('HistoryQueryStartTime_Hour_Id').getValue());
            Ext.getCmp('ItemHistoryCurveStartTime_Minute_Id').setValue(Ext.getCmp('HistoryQueryStartTime_Minute_Id').getValue());
            
            Ext.getCmp('ItemHistoryCurveEndDate_Id').setValue(Ext.getCmp('HistoryQueryEndDate_Id').getValue());
            Ext.getCmp('ItemHistoryCurveEndTime_Hour_Id').setValue(Ext.getCmp('HistoryQueryEndTime_Hour_Id').getValue());
            Ext.getCmp('ItemHistoryCurveEndTime_Minute_Id').setValue(Ext.getCmp('HistoryQueryEndTime_Minute_Id').getValue());
        }, { single: true });
        curveWin.show();
    }, 50);
}

function viewItemHistoryDataTable(itemName,itemValue,cellInfo){
	// 延迟显示，避开表格的事件冒泡
    Ext.Function.defer(function() {
        var existingWin = Ext.getCmp('ItemHistoryDataWindow_Id');
        if (existingWin) {
            existingWin.close();
        }
        
        // 创建新窗口
        var dataWin = Ext.create('AP.view.historyQuery.ItemHistoryDataWindow');
        
        // 设置子组件值（注意：窗口可能还没渲染，使用 afterrender 或直接 setValue 如果组件已存在）
        dataWin.on('afterrender', function() {
            Ext.getCmp('HistoryDataItemName_Id').setValue(itemName);
            Ext.getCmp('HistoryDataItemCode_Id').setValue(cellInfo.column);
            Ext.getCmp('HistoryDataItemType_Id').setValue(cellInfo.type);
            Ext.getCmp('HistoryDataItemResolutionMode_Id').setValue(cellInfo.resolutionMode);
            if((cellInfo.type==0||cellInfo.type==5) && cellInfo.resolutionMode==0){
            	Ext.getCmp('HistoryDataItemBitIndex_Id').setValue(cellInfo.bitIndex);
            }else{
            	Ext.getCmp('HistoryDataItemBitIndex_Id').setValue('');
            }
            
            
            Ext.getCmp('ItemHistoryDataStartDate_Id').setValue(Ext.getCmp('HistoryQueryStartDate_Id').getValue());
            Ext.getCmp('ItemHistoryDataStartTime_Hour_Id').setValue(Ext.getCmp('HistoryQueryStartTime_Hour_Id').getValue());
            Ext.getCmp('ItemHistoryDataStartTime_Minute_Id').setValue(Ext.getCmp('HistoryQueryStartTime_Minute_Id').getValue());
            
            Ext.getCmp('ItemHistoryDataEndDate_Id').setValue(Ext.getCmp('HistoryQueryEndDate_Id').getValue());
            Ext.getCmp('ItemHistoryDataEndTime_Hour_Id').setValue(Ext.getCmp('HistoryQueryEndTime_Hour_Id').getValue());
            Ext.getCmp('ItemHistoryDataEndTime_Minute_Id').setValue(Ext.getCmp('HistoryQueryEndTime_Minute_Id').getValue());
            
            var gridPanel = Ext.getCmp("ItemHistoryQueryDataGridPanel_Id");
            if(isNotVal(gridPanel)){
            	gridPanel.getStore().loadPage(1);
            }else{
            	Ext.create('AP.store.historyQuery.ItemHistoryDataStore');
            }
        }, { single: true });
        dataWin.show();
    }, 50);
	
}

function viewItemHistoryData(row,col){
	if(deviceHistoryQueryDataJspreadsheetHelper!=null && deviceHistoryQueryDataJspreadsheetHelper.sheet!=null && row>0){
		if(col%2==1){
			col=(col-1)/2;
		}else{
			col=col/2;
		}
		
		var cellInfo=null;
		for(var i=0;i<deviceHistoryQueryDataJspreadsheetHelper.CellInfo.length;i++){
			if(deviceHistoryQueryDataJspreadsheetHelper.CellInfo[i].row==row && deviceHistoryQueryDataJspreadsheetHelper.CellInfo[i].col==col){
				cellInfo=deviceHistoryQueryDataJspreadsheetHelper.CellInfo[i];
			}
		}
		if(cellInfo!=null){
			var itemName=deviceHistoryQueryDataJspreadsheetHelper.sheet.getValueFromCoords(col*2,row);
			var itemValue=deviceHistoryQueryDataJspreadsheetHelper.sheet.getValueFromCoords(col*2+1,row);
			var info=itemName+':'+itemValue;
			if(cellInfo.type==0){
				if(cellInfo.resolutionMode==2){
					info+=',采集数据量';
					if(cellInfo.columnDataType.toUpperCase()!='string'.toUpperCase() && isNumber(itemValue)){
						viewItemHistoryCurve(itemName,itemValue,cellInfo);
					}else{
						viewItemHistoryDataTable(itemName,itemValue,cellInfo);
					}
				}else if(cellInfo.resolutionMode==0){
					info+=',采集开关量';
					viewItemHistoryDataTable(itemName,itemValue,cellInfo);
				}else if(cellInfo.resolutionMode==1){
					info+=',采集枚举量';
					viewItemHistoryDataTable(itemName,itemValue,cellInfo);
				}
			}else if(cellInfo.type==1){
				info+=',计算项';
				if(isNumByCalculateItemCode(cellInfo.column)){
					viewItemHistoryCurve(itemName,itemValue,cellInfo);
				}else{
					viewItemHistoryDataTable(itemName,itemValue,cellInfo);
				}
//				if(isNumber(itemValue)){
//					viewItemHistoryCurve(itemName,itemValue,cellInfo);
//				}else{
//					viewItemHistoryDataTable(itemName,itemValue,cellInfo);
//				}
			}else if(cellInfo.type==3){
				info+=',录入项';
				if(isNumber(itemValue)){
					viewItemHistoryCurve(itemName,itemValue,cellInfo);
				}else{
					viewItemHistoryDataTable(itemName,itemValue,cellInfo);
				}
			}else if(cellInfo.type==5){
				if(cellInfo.resolutionMode==2){
					info+=',协议拓展项数据量';
					if(isNumber(itemValue)){
						viewItemHistoryCurve(itemName,itemValue,cellInfo);
					}else{
						viewItemHistoryDataTable(itemName,itemValue,cellInfo);
					}
				}else if(cellInfo.resolutionMode==0){
					info+=',协议拓展项开关量';
					viewItemHistoryDataTable(itemName,itemValue,cellInfo);
				}else if(cellInfo.resolutionMode==1){
					info+=',协议拓展项枚举量';
					viewItemHistoryDataTable(itemName,itemValue,cellInfo);
				}else if(cellInfo.resolutionMode==7){
					info+=',协议拓展项数值运算项';
					if(isNumber(itemValue)){
						viewItemHistoryCurve(itemName,itemValue,cellInfo);
					}else{
						viewItemHistoryDataTable(itemName,itemValue,cellInfo);
					}
				}	
			}
			console.log(info);
		}
	}
	
}

function CreateDeviceHistoryQueryDataTable(recordId,deviceId,deviceName,deviceType,calculateType){
	if(deviceHistoryQueryDataJspreadsheetHelper!=null){
		if(deviceHistoryQueryDataJspreadsheetHelper.destroy!=undefined){
			deviceHistoryQueryDataJspreadsheetHelper.destroy();
		}
		deviceHistoryQueryDataJspreadsheetHelper=null;
	}
	
	if(Ext.getCmp("HistoryQueryDataDetailsPanel_Id")!=undefined){
		Ext.getCmp("HistoryQueryDataDetailsPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	var startDate=Ext.getCmp('HistoryQueryStartDate_Id').rawValue;
	var startTime_Hour=Ext.getCmp('HistoryQueryStartTime_Hour_Id').getValue();
	var startTime_Minute=Ext.getCmp('HistoryQueryStartTime_Minute_Id').getValue();
	var startTime_Second=0;

    var endDate=Ext.getCmp('HistoryQueryEndDate_Id').rawValue;
    var endTime_Hour=Ext.getCmp('HistoryQueryEndTime_Hour_Id').getValue();
	var endTime_Minute=Ext.getCmp('HistoryQueryEndTime_Minute_Id').getValue();
	var endTime_Second=0;
	Ext.Ajax.request({
		method:'POST',
		url:context + '/historyQueryController/getDeviceHistoryDetailsData',
		success:function(response) {
			var panel=Ext.getCmp("HistoryQueryDataDetailsPanel_Id");
			if(panel!=undefined && panel.getEl){
				panel.getEl().unmask();
			}
			if(panel==undefined){
				return;
			}
			try{
				var result = Ext.JSON.decode(response.responseText);
				var totalRoot = result.totalRoot || [];
				if(deviceHistoryQueryDataJspreadsheetHelper==null || deviceHistoryQueryDataJspreadsheetHelper.sheet==null){
					deviceHistoryQueryDataJspreadsheetHelper = DeviceHistoryQueryDataJspreadsheetHelper.createNew("HistoryQueryDataDetailsDiv_Id");
					deviceHistoryQueryDataJspreadsheetHelper.CellInfo=result.CellInfo || [];
					if(totalRoot.length==0){
						var emptyRows=[];
						for(var i=0;i<30;i++){emptyRows.push({});}
						deviceHistoryQueryDataJspreadsheetHelper.sourceData=emptyRows;
						deviceHistoryQueryDataJspreadsheetHelper.createTable(emptyRows);
					}else{
						deviceHistoryQueryDataJspreadsheetHelper.sourceData=totalRoot;
						deviceHistoryQueryDataJspreadsheetHelper.createTable(totalRoot);
					}
				}else{
					deviceHistoryQueryDataJspreadsheetHelper.CellInfo=result.CellInfo || [];
					deviceHistoryQueryDataJspreadsheetHelper.sourceData=totalRoot;
					deviceHistoryQueryDataJspreadsheetHelper.loadData(totalRoot);
				}
			}catch(e){
				console.error(e);
			}
		},
		failure:function(){
			var panel=Ext.getCmp("HistoryQueryDataDetailsPanel_Id");
			if(panel!=undefined && panel.getEl){
				panel.getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			recordId: recordId,
			deviceType: deviceType,
			deviceId: deviceId,
			deviceName: deviceName,
			calculateType: calculateType,
			startDate:getDateAndTime(startDate,startTime_Hour,startTime_Minute,startTime_Second),
            endDate:getDateAndTime(endDate,endTime_Hour,endTime_Minute,endTime_Second)
        }
	});
};

function fitHistoryQueryDataJspColumns(helper, instance, containerWidth) {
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
			var baseW = parseInt(cols[i]._baseWidth, 10) || parseInt(cols[i].width, 10) || 100;
			visible.push({ index: i, baseWidth: baseW });
			totalBase += baseW;
		}
		if (visible.length === 0 || totalBase <= 0) return;
		var rowHeadW = 0;
		try {
			var rh = instance.table.querySelector('td.jss_row');
			if (rh && rh.offsetWidth) rowHeadW = rh.offsetWidth;
		} catch (e) {}
		var avail = containerWidth - rowHeadW - 5;
		if (avail <= 0) return;
		var widths = [];
		var total = 0;
		for (var j = 0; j < visible.length; j++) {
			var nw = Math.floor(avail * (visible[j].baseWidth / totalBase));
			if (nw < 20) nw = 20;
			widths.push(nw);
			total += nw;
		}
		if (total < avail) {
			widths[widths.length - 1] += (avail - total);
		}
		for (var k = 0; k < visible.length; k++) {
			try {
				instance.setWidth(visible[k].index, widths[k]);
			} catch (e2) {}
		}
	}, 40);
}

function bindHistoryQueryDataJspTooltip(helper, element) {
	$(element).off('.jspHistoryDataTip');
	$(element).on('mouseover.jspHistoryDataTip', 'td[data-y]', function (e) {
		var x = parseInt($(this).attr('data-x'), 10);
		var y = parseInt($(this).attr('data-y'), 10);
		if (isNaN(x) || isNaN(y) || !helper.sheet) return;
		var rawValue = helper.sheet.getValueFromCoords(x, y);
		if (helper.normalize) rawValue = helper.normalize(rawValue);
		if (!isNotVal(rawValue)) return;
		var showValue = String(rawValue);
		var rowChar = 90;
		if (showValue.length > rowChar) {
			var arr = [];
			var index = 0;
			while (index < showValue.length) {
				arr.push(showValue.slice(index, index += rowChar));
			}
			showValue = arr.join('<br>');
		}
		var td = this;
		if (!isNotVal(td.tip)) {
			td.tip = Ext.create('Ext.tip.ToolTip', {
				target: e.target,
				maxWidth: 900,
				html: showValue
			});
			if (helper._tips) helper._tips.push(td.tip);
		} else {
			td.tip.setHtml(showValue);
		}
	});
}

var DeviceHistoryQueryDataJspreadsheetHelper = {
		createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.validresult=true;//数据校验
	        helper.colHeaders=[];
	        helper.columns=[];
	        helper.fields=['name1','value1','name2','value2','name3','value3'];
	        helper.CellInfo=[];
	        helper.sourceData=[];
	        helper._loading=false;
	        helper._resizeTimer=null;
	        helper._tips=[];

	        helper.normalize = function (v) {
	            if (v === '\u00A0') return '';
	            return (v === null || v === undefined) ? '' : v;
	        };

	        helper.to2DArray = function (data) {
	            var list = data || [];
	            var rows = [];
	            for (var i = 0; i < list.length; i++) {
	                var row = list[i] || {};
	                var arr = [];
	                if (Array.isArray(row)) {
	                    for (var j = 0; j < helper.fields.length; j++) {
	                        arr.push(helper.normalize(row[j]));
	                    }
	                } else {
	                    for (var k = 0; k < helper.fields.length; k++) {
	                        arr.push(helper.normalize(row[helper.fields[k]]));
	                    }
	                }
	                rows.push(arr);
	            }
	            if (rows.length === 0) {
	                for (var n = 0; n < 30; n++) {
	                    rows.push(['', '', '', '', '', '']);
	                }
	            }
	            return rows;
	        };

	        helper.renderCell = function (td, value, x, y) {
	            if (!td) return;
	            x = parseInt(x, 10);
	            y = parseInt(y, 10);
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';
	            td.style.textAlign = 'center';
	            td.style.color = '#000000';
	            td.style.backgroundColor = '';
	            td.style.fontWeight = '';
	            td.style.fontStyle = '';
	            td.style.fontSize = '';
	            td.style.border = '';
	            td.style.height = '';
	            if (y == 0) {
	                td.style.fontSize = '20px';
	                td.style.height = '40px';
	            }
	            if (y % 2 == 1 && y > 0) {
	                td.style.backgroundColor = '#f5f5f5';
	            }
	            var AlarmShowStyle = null;
	            try {
	                var styleCmp = Ext.getCmp("AlarmShowStyle_Id");
	                if (styleCmp && isNotVal(styleCmp.getValue())) {
	                    AlarmShowStyle = Ext.JSON.decode(styleCmp.getValue());
	                }
	            } catch (e) {}
	            for (var i = 0; i < helper.CellInfo.length; i++) {
	                var info = helper.CellInfo[i];
	                if (isNotVal(info.historyColor)) {
	                    var row2 = info.row;
	                    var col2 = info.col * 2;
	                    if (y == row2 && x == col2) {
	                        td.style.color = '#' + info.historyColor;
	                    }
	                }
	                if (isNotVal(info.historyBgColor)) {
	                    var row2b = info.row;
	                    var col2b = info.col * 2;
	                    if (y == row2b && x == col2b) {
	                        td.style.backgroundColor = '#' + info.historyBgColor;
	                    }
	                }
	                if (info.alarmLevel >= 0) {
	                    var row2c = info.row;
	                    var col2c = info.col * 2 + 1;
	                    if (y == row2c && x == col2c) {
	                        if (info.alarmLevel > 0) {
	                            td.style.fontWeight = 'bold';
	                        }
	                        if (AlarmShowStyle && AlarmShowStyle.Data) {
	                            if (info.alarmLevel == 0) {
	                                if (AlarmShowStyle.Data.Normal.Opacity != 0) {
	                                    td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.Normal.BackgroundColor, AlarmShowStyle.Data.Normal.Opacity);
	                                }
	                                td.style.color = '#' + AlarmShowStyle.Data.Normal.Color;
	                            } else if (info.alarmLevel == 100) {
	                                if (AlarmShowStyle.Data.FirstLevel.Opacity != 0) {
	                                    td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.FirstLevel.BackgroundColor, AlarmShowStyle.Data.FirstLevel.Opacity);
	                                }
	                                td.style.color = '#' + AlarmShowStyle.Data.FirstLevel.Color;
	                            } else if (info.alarmLevel == 200) {
	                                if (AlarmShowStyle.Data.SecondLevel.Opacity != 0) {
	                                    td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.SecondLevel.BackgroundColor, AlarmShowStyle.Data.SecondLevel.Opacity);
	                                }
	                                td.style.color = '#' + AlarmShowStyle.Data.SecondLevel.Color;
	                            } else if (info.alarmLevel == 300) {
	                                if (AlarmShowStyle.Data.ThirdLevel.Opacity != 0) {
	                                    td.style.backgroundColor = color16ToRgba('#' + AlarmShowStyle.Data.ThirdLevel.BackgroundColor, AlarmShowStyle.Data.ThirdLevel.Opacity);
	                                }
	                                td.style.color = '#' + AlarmShowStyle.Data.ThirdLevel.Color;
	                            }
	                        }
	                    }
	                }
	            }
	        };

	        helper.buildColumns = function () {
	            var cols = [];
	            for (var i = 0; i < helper.fields.length; i++) {
	                cols.push({
	                    type: 'text',
	                    title: '',
	                    name: helper.fields[i],
	                    width: (i % 2 === 0) ? 120 : 80,
	                    _baseWidth: (i % 2 === 0) ? 30 : 20,
	                    readOnly: true,
	                    align: 'center',
	                    render: (function () {
	                        return function (td, value, x, y) {
	                            helper.renderCell(td, value, x, y);
	                        };
	                    })()
	                });
	            }
	            helper.columns = cols;
	            return cols;
	        };

	        helper.destroyTips = function () {
	            if (!helper._tips) return;
	            for (var i = 0; i < helper._tips.length; i++) {
	                try {
	                    if (helper._tips[i] && !helper._tips[i].isDestroyed) {
	                        helper._tips[i].destroy();
	                    }
	                } catch (e) {}
	            }
	            helper._tips = [];
	        };

	        helper.applyLayout = function (element) {
	            if (!element) element = document.getElementById(helper.divid);
	            if (!element || !helper.sheet) return;
	            try {
	                var thead = element.querySelector('.jss_worksheet thead');
	                if (thead) thead.style.display = 'none';
	            } catch (e) {}
	            try {
	                if (typeof helper.sheet.hideIndex === 'function') {
	                    helper.sheet.hideIndex();
	                }
	            } catch (e2) {}
	            try {
	                var mergeCells = helper.sheet.options && helper.sheet.options.mergeCells;
	                if (!mergeCells || !mergeCells['A1']) {
	                    helper.sheet.setMerge('A1', 6, 1);
	                }
	            } catch (e3) {}
	        };

	        helper.getSheetRoot = function () {
	            var el = document.getElementById(helper.divid);
	            if (!el) return null;
	            return el.querySelector('.jss_spreadsheet') || el;
	        };

	        helper.focusSheet = function () {
	            var sheet = helper.sheet;
	            if (!sheet) return;
	            try { jspreadsheet.current = sheet; } catch (e) {}
	            var root = sheet.element || helper.getSheetRoot();
	            if (!root) return;
	            try { root.focus({ preventScroll: true }); } catch (e) {
	                try { root.focus(); } catch (e2) {}
	            }
	        };

	        helper.getSelectionText = function (sheet) {
	            if (!sheet || !sheet.selectedCell) return '';
	            var sel = sheet.selectedCell;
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

	        helper.copySelection = function () {
	            var sheet = helper.sheet;
	            if (!sheet) return;
	            var text = helper.getSelectionText(sheet);
	            if (!text) return;
	            if (navigator.clipboard && navigator.clipboard.writeText) {
	                try {
	                    navigator.clipboard.writeText(text);
	                    return;
	                } catch (e) {}
	            }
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
	            } catch (e2) {}
	            document.body.removeChild(ta);
	        };

	        helper.bindEvents = function (element) {
	            $(element).off('.jspHistoryDataEvents');
	            $(element).on('dblclick.jspHistoryDataEvents', 'td[data-y]', function (e) {
	                if (!helper.sheet) return;
	                var x = parseInt($(this).attr('data-x'), 10);
	                var y = parseInt($(this).attr('data-y'), 10);
	                if (isNaN(x) || isNaN(y)) return;
	                viewItemHistoryData(y, x);
	            });
	            $(element).on('mousedown.jspHistoryDataEvents', 'td[data-y]', function (e) {
	                if (!helper.sheet) return;
	                if (!helper.sheet.edition
	                        || !helper.sheet.edition[0]) {
	                    helper.focusSheet();
	                }
	            });
	            if (!element.__jspHistoryDataKeys) {
	                element.__jspHistoryDataKeys = true;
	                element.addEventListener('keydown', function (ev) {
	                    if (!ev || (!ev.ctrlKey && !ev.metaKey) || ev.altKey || ev.shiftKey) return;
	                    var key = String(ev.key || '').toLowerCase();
	                    if (key !== 'c') return;
	                    var sheet = helper.sheet;
	                    if (!sheet || (sheet.edition && sheet.edition[0])) return;
	                    if (window.getSelection && String(window.getSelection())) return;
	                    if (!sheet.selectedCell) return;
	                    ev.preventDefault();
	                    ev.stopPropagation();
	                    helper.copySelection();
	                }, true);
	            }
	            bindHistoryQueryDataJspTooltip(helper, element);
	        };

	        helper.fitColumns = function (containerWidth) {
	            if (!helper.sheet) return;
	            fitHistoryQueryDataJspColumns(helper, helper.sheet, containerWidth);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            var columns = helper.buildColumns();
	            var rows = helper.to2DArray(data);
	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                contextMenu: function () { return false; },
	                onload: function () {
	                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
	                        helper.sheet = worksheets[0];
	                    }
	                    helper.applyLayout(element);
	                    helper.bindEvents(element);
	                    helper.fitColumns(element.clientWidth);
	                    try {
	                    	if (helper.sheet && typeof helper.sheet.resetSelection === 'function') {
	                    		helper.sheet.resetSelection();
	                    	}
	                    } catch (e) {}
	                },
	                onbeforechange: function (instance, cell, x, y, value) {
	                    return instance.getValueFromCoords(x, y);
	                },
	                worksheets: [{
	                    data: rows,
	                    columns: columns,
	                    defaultRowHeight: 23,
	                    rows: [{ height: 40 }],
	                    minDimensions: [6, 1],
	                    allowInsertRow: false,
	                    allowManualInsertRow: false,
	                    allowInsertColumn: false,
	                    allowDeleteRow: false,
	                    allowDeleteColumn: false,
	                    columnSorting: false,
	                    columnResize: false,
	                    rowResize: false,
	                    columnDrag: false,
	                    rowDrag: false
	                }]
	            });
	            helper.sheet = worksheets[0];
	        };

	        helper.loadData = function (data) {
	            if (!helper.sheet) return;
	            var rows = helper.to2DArray(data);
	            helper.destroyTips();
	            helper._loading = true;
	            try {
	                helper.sheet.setData(rows);
	            } catch (e) {
	                console.error(e);
	            } finally {
	                helper._loading = false;
	            }
	            helper.applyLayout();
	            helper.fitColumns();
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) {
	                clearTimeout(helper._resizeTimer);
	            }
	            helper._resizeTimer = null;
	            helper.destroyTips();
	            var element = document.getElementById(helper.divid);
	            if (element) {
	                $(element).off('.jspHistoryDataTip').off('.jspHistoryDataEvents');
	            }
	            if (helper.sheet) {
	                try {
	                    jspreadsheet.destroy(helper.sheet);
	                } catch (e) {}
	                helper.sheet = null;
	            }
	        };

	        return helper;
	    }
};

function exportDeviceHistoryQueryDetailsData(recordId,deviceId,deviceName,deviceType,calculateType) {
	var startDate=Ext.getCmp('HistoryQueryStartDate_Id').rawValue;
	var startTime_Hour=Ext.getCmp('HistoryQueryStartTime_Hour_Id').getValue();
	var startTime_Minute=Ext.getCmp('HistoryQueryStartTime_Minute_Id').getValue();
	var startTime_Second=0;

    var endDate=Ext.getCmp('HistoryQueryEndDate_Id').rawValue;
    var endTime_Hour=Ext.getCmp('HistoryQueryEndTime_Hour_Id').getValue();
	var endTime_Minute=Ext.getCmp('HistoryQueryEndTime_Minute_Id').getValue();
	var endTime_Second=0;
	
	var timestamp=new Date().getTime();
	var key='exportDeviceHistoryQueryDetailsData_'+deviceId+'_'+timestamp;
	var maskPanelId='HistoryQueryDataDetailsPanel_Id';
	var url = context + '/historyQueryController/exportDeviceHistoryQueryDetailsData';
    var param = "&recordId=" + recordId
    + "&deviceId=" + deviceId
    + "&deviceName=" + URLencode(URLencode(deviceName))
    + "&deviceType=" + deviceType
    + '&calculateType='+calculateType
    + "&startDate=" + getDateAndTime(startDate,startTime_Hour,startTime_Minute,startTime_Second)
    + "&endDate=" + getDateAndTime(endDate,endTime_Hour,endTime_Minute,endTime_Second)
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    openExcelWindow(url + '?flag=true' + param);
};
