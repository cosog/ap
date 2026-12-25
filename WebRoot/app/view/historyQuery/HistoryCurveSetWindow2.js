var deviceHistoryCurveSetJspreadsheetHelper=null;
var deviceHistoryCurveDataFilterSetJspreadsheetHelper=null;
Ext.define("AP.view.historyQuery.HistoryCurveSetWindow", {
    extend: 'Ext.window.Window',
    alias: 'widget.historyCurveSetWindow',
    id: 'HistoryCurveSetWindow_Id',
    layout: 'fit',
    title: loginUserLanguageResource.historyDiagramSet,
    border: false,
    hidden: false,
    constrainHeader:true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
//    constrain: true,
//    closable: 'sides',
//    collapsible: true,
//    closeAction: 'destroy',
//    maximizable: true,
//    minimizable: true,
    closable: false,          // 禁用内置按钮，完全自定义
    maximizable: false,
    minimizable: false,
    collapsible: false,
    width: '50%',
    minWidth: 300,
    height: '60%',
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    padding:0,
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
        	layout:'border',
        	id:'HistoryCurveSetWindowPanel_Id',
            tbar:[{
                xtype: 'label',
                margin: '0 0 0 0',
                html: '<font color=red>'+loginUserLanguageResource.diagramSetTooltip+'</font>'
            },'->',{
                xtype: 'button',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function (v, o) {
                	var activeId = Ext.getCmp("HistoryQueryRootTabPanel").getActiveTab().id;
                	var deviceType=getDeviceTypeFromTabId("HistoryQueryRootTabPanel");
                	var selectRowId="HistoryQueryInfoDeviceListSelectRow_Id";
                	var gridPanelId="HistoryQueryDeviceListGridPanel_Id";
                	var divId="historyQueryCurveDiv_Id";
                	
                	var deviceName='';
                	var deviceId=0;
                	var selectRow= Ext.getCmp(selectRowId).getValue();
                	if(Ext.getCmp("HistoryQueryDeviceListGridPanel_Id").getSelectionModel().getSelection().length>0){
                		deviceName = Ext.getCmp(gridPanelId).getSelectionModel().getSelection()[0].data.deviceName;
                		deviceId=Ext.getCmp(gridPanelId).getSelectionModel().getSelection()[0].data.id;
                	}
                	
                	var chart = APChart.get(divId);
                	var chartOpt = chart ? chart.getOption() : null;
                	var chartYAxis = (chartOpt && chartOpt.yAxis) || [];
                	var chartSeries = (chartOpt && chartOpt.series) || [];
                	var curveSetData = deviceHistoryCurveSetJspreadsheetHelper.getData();
                	var curveDataFilterSetData=deviceHistoryCurveDataFilterSetJspreadsheetHelper.getData();
                	
                	var graphicSetData={};
                	graphicSetData.History=[];
                	graphicSetData.HistoryDataFilter={};
                	var dataFilterValues=deviceHistoryCurveDataFilterSetJspreadsheetHelper.getColumnData('value');
                	graphicSetData.HistoryDataFilter.commData=dataFilterValues.length>0?dataFilterValues[0]:false;
                	graphicSetData.HistoryDataFilter.exceptionData=dataFilterValues.length>1?dataFilterValues[1]:false;
                	
                	Ext.Array.each(curveSetData, function (name, index, countriesItSelf) {
                		var maxValue=null,minValue=null;
                		if(isNotVal(curveSetData[index][1])){
                			maxValue=parseFloat(curveSetData[index][1]);
                		}
                		if(isNotVal(curveSetData[index][2])){
                			minValue=parseFloat(curveSetData[index][2]);
                		}
                		
                		for(var i=0;i<chartYAxis.length;i++){
                			var match=false;
                			for(var j=0;j<chartSeries.length;j++){
                				if((chartSeries[j].yAxisIndex || 0)!==i){
                					continue;
                				}
                				var serieName=chartSeries[j].name;
                				if(serieName==curveSetData[index][0] || (serieName||'').replace('（','(').split('(')[0]==curveSetData[index][0].replace('（','(').split('(')[0]){
                					match=true;
                					var axisPatch={yAxis:[]};
                					axisPatch.yAxis[i]={max: maxValue,min: minValue};
                					chart.setOption(axisPatch);
                					break;
                				}
                			}
                			if(match){
                				break;
                			}
                		}

                		var graphicInfo={};
                		graphicInfo.yAxisMaxValue=isNotVal(curveSetData[index][1])?curveSetData[index][1]:"";
                		graphicInfo.yAxisMinValue=isNotVal(curveSetData[index][2])?curveSetData[index][2]:"";
                		graphicInfo.itemCode=curveSetData[index][3];
                		graphicInfo.itemType=curveSetData[index][4];
                		
                		graphicSetData.History.push(graphicInfo);
                	});
                	
                	
                	
                	Ext.Ajax.request({
                		method:'POST',
                		url:context + '/historyQueryController/setHistoryDataGraphicInfo',
                		success:function(response) {
                			var result =  Ext.JSON.decode(response.responseText);
                			if (result.success) {
                				var curveSetWin = Ext.getCmp("HistoryCurveSetWindowPanel_Id") || (v && v.up ? v.up('window') : null);
                				if (curveSetWin) {
                					curveSetWin.close();
                				}
                				Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                			}
                		},
                		failure:function(){
                			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
                		},
                		params: {
                			deviceName:deviceName,
                			deviceId:deviceId,
                			deviceType:deviceType,
                			graphicSetData:JSON.stringify(graphicSetData)
                        }
                	});
                }
            }],
        	items:[{
        		region: 'center',
        		title: loginUserLanguageResource.yAxisConfig,
        		layout: 'fit',
        		html: '<div id="HistoryCurveSetTableDiv_Id" style="width:100%;height:100%;margin:0 0 0 0;overflow:auto;box-sizing:border-box;"></div>',
        		listeners: {
        			resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                    	if(deviceHistoryCurveSetJspreadsheetHelper!=null
                    			&& deviceHistoryCurveSetJspreadsheetHelper.sheet!=null){
                    		deviceHistoryCurveSetJspreadsheetHelper.fitColumns();
                    	}else{
                  			CreateDeviceHistoryCurveSetTable();
                    	}
                    }
        		}
        	},{
        		region: 'east',
        		title: loginUserLanguageResource.dataFilter,
        		width:'40%',
        		collapsible: true,
                split: true,
        		layout: 'fit',
        		html: '<div id="HistoryCurveDataFilterSetTableDiv_Id" style="width:100%;height:100%;margin:0 0 0 0;overflow:auto;box-sizing:border-box;"></div>',
        		listeners: {
        			resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                    	if(deviceHistoryCurveDataFilterSetJspreadsheetHelper!=null
                    			&& deviceHistoryCurveDataFilterSetJspreadsheetHelper.sheet!=null){
                    		deviceHistoryCurveDataFilterSetJspreadsheetHelper.fitColumns();
                    	}
                    }
        		}
        	}],
            listeners: {
                beforeclose: function ( panel, eOpts) {
                	destroyHistoryCurveJspHelpers();
                },
                beforeDestroy: function ( panel, eOpts) {
                	destroyHistoryCurveJspHelpers();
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
                    var panel = Ext.getCmp('HistoryCurveSetWindowPanel_Id');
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
                    var panel = Ext.getCmp('HistoryCurveSetWindowPanel_Id');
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

                    win._panel = win.down('#HistoryCurveSetWindowPanel_Id');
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
                        var panel = Ext.getCmp('HistoryCurveSetWindowPanel_Id');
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
                            var panel = Ext.getCmp('HistoryCurveSetWindowPanel_Id');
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


function destroyHistoryCurveJspHelpers() {
	if(deviceHistoryCurveSetJspreadsheetHelper!=null){
		deviceHistoryCurveSetJspreadsheetHelper.destroy();
		deviceHistoryCurveSetJspreadsheetHelper=null;
	}
	if(deviceHistoryCurveDataFilterSetJspreadsheetHelper!=null){
		deviceHistoryCurveDataFilterSetJspreadsheetHelper.destroy();
		deviceHistoryCurveDataFilterSetJspreadsheetHelper=null;
	}
}

function ensureHistoryCurveJspStyle() {
	if (document.getElementById('HistoryCurveJspStyle_Id')) return;
	var head = document.head || document.getElementsByTagName('head')[0];
	if (!head) return;
	var style = document.createElement('style');
	style.id = 'HistoryCurveJspStyle_Id';
	style.type = 'text/css';
	style.textContent = '#HistoryCurveSetTableDiv_Id .jss_worksheet > tbody > tr > td.readonly,'
		+ '#HistoryCurveDataFilterSetTableDiv_Id .jss_worksheet > tbody > tr > td.readonly'
		+ '{color:#000000!important;}'
		+ '#HistoryCurveSetTableDiv_Id .jss_worksheet thead td,'
		+ '#HistoryCurveDataFilterSetTableDiv_Id .jss_worksheet thead td'
		+ '{text-align:center!important;}';
	head.appendChild(style);
}

function bindHistoryCurveJspTooltip(helper, element) {
	if (!helper || !element) return;
	$(element).off('.jspHistoryCurveTip');
	$(element).on('mouseover.jspHistoryCurveTip', 'td[data-y]', function (e) {
		if (!helper.sheet) return;
		var x = parseInt($(this).attr('data-x'), 10);
		var y = parseInt($(this).attr('data-y'), 10);
		if (isNaN(x) || isNaN(y)) return;
		var cols = helper.sheet.options.columns || [];
		if (cols[x] && cols[x].type === 'hidden') return;
		var rawValue = helper.sheet.getValueFromCoords(x, y);
		if (helper.normalize) rawValue = helper.normalize(rawValue);
		if (typeof rawValue === 'boolean' || !isNotVal(rawValue)) return;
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

function buildHistoryCurveJspHelper(helper) {
	helper.sheet = null;
	helper.validresult = true;
	helper.colHeaders = [];
	helper.columns = [];
	if (helper.hiddenColumns === undefined) helper.hiddenColumns = [];
	if (helper.baseWidths === undefined) helper.baseWidths = [];
	if (helper.checkboxColumn === undefined) helper.checkboxColumn = -1;
	helper._fitBase = null;
	helper._resizeTimer = null;
	helper._observer = null;
	helper._loading = false;
	helper._applyingLayout = false;
	helper._programmatic = false;
	helper._tips = [];

	helper.normalize = function (v) {
		if (v === '\u00A0') return '';
		return (v === null || v === undefined) ? '' : v;
	};

	helper.toBool = function (v) {
		return v === true || v === 1 || v === '1' || v === 'true';
	};

	helper.to2DArray = function (data) {
		var list = data || [];
		var rows = [];
		for (var i = 0; i < list.length; i++) {
			var row = list[i] || {};
			var arr = [];
			for (var j = 0; j < helper.fields.length; j++) {
				var v = Array.isArray(row) ? row[j] : row[helper.fields[j]];
				if (j === helper.checkboxColumn) {
					arr.push(helper.toBool(v));
				} else {
					arr.push(helper.normalize(v));
				}
			}
			rows.push(arr);
		}
		return rows;
	};

	helper.getData = function () {
		return helper.sheet ? (helper.sheet.getData() || []) : [];
	};

	helper.getColumnData = function (field) {
		var idx = helper.fields.indexOf(field);
		if (idx < 0 || !helper.sheet) return [];
		var data = helper.getData();
		var out = [];
		for (var y = 0; y < data.length; y++) {
			var row = data[y] || [];
			var v = helper.sheet.getValueFromCoords(idx, y);
			if (v === undefined && idx < row.length) v = row[idx];
			if (idx === helper.checkboxColumn) {
				out.push(helper.toBool(v));
			} else {
				out.push(helper.normalize(v));
			}
		}
		return out;
	};

	helper.setCellValue = function (row, field, value) {
		var idx = helper.fields.indexOf(field);
		if (idx < 0 || !helper.sheet) return;
		helper._programmatic = true;
		try {
			helper.sheet.setValueFromCoords(idx, parseInt(row, 10), value, true);
		} finally {
			helper._programmatic = false;
		}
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
		if (x === 0) {
			td.style.backgroundColor = 'rgb(245, 245, 245)';
			if (td.classList) td.classList.add('readonly');
			td.ondblclick = function (e) {
				e.stopPropagation();
				e.preventDefault();
				return false;
			};
		} else if (x !== helper.checkboxColumn) {
			td.style.backgroundColor = '#FFFFFF';
		}
	};

	helper.buildColumns = function () {
		var cols = [];
		for (var i = 0; i < helper.fields.length; i++) {
			var isHidden = helper.hiddenColumns.indexOf(i) >= 0;
			var baseW = helper.baseWidths[i] || 1;
			var col = {
				type: isHidden ? 'hidden' : (i === helper.checkboxColumn ? 'checkbox' : 'text'),
				name: helper.fields[i],
				data: helper.fields[i],
				title: helper.colHeaders[i] || '',
				width: baseW * 100,
				_baseWidth: baseW,
				align: 'center',
				readOnly: isHidden || i === 0,
				render: (function () {
					return function (td, value, x, y) {
						helper.renderCell(td, value, x, y);
					};
				})()
			};
			cols.push(col);
		}
		helper.columns = cols;
		return cols;
	};

	helper.applyStyles = function () {
		if (!helper.sheet) return;
		var data = helper.getData();
		for (var y = 0; y < data.length; y++) {
			for (var x = 0; x < helper.fields.length; x++) {
				if (helper.hiddenColumns.indexOf(x) >= 0) continue;
				var td = helper.sheet.getCell(x, y);
				if (td) helper.renderCell(td, data[y][x], x, y);
			}
		}
	};

	helper.resolveUsableWidth = function () {
		var container = document.getElementById(helper.divid);
		if (!container) return 0;
		var usable = container.clientWidth;
		if (usable <= 0) return 0;
		var rowHeadW = 0;
		try {
			var rh = helper.sheet.table.querySelector('td.jss_row');
			if (rh && rh.offsetWidth) rowHeadW = rh.offsetWidth;
		} catch (e) {}
		var content = container.querySelector('.jss_content');
		var els = [container];
		if (content) els.push(content);
		for (var i = 0; i < els.length; i++) {
			var cs = window.getComputedStyle(els[i]);
			usable -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
		}
		if (content && content.offsetWidth > content.clientWidth) {
			usable -= (content.offsetWidth - content.clientWidth);
		}
		usable -= rowHeadW + 2;
		return Math.floor(usable);
	};

	helper.fitColumns = function () {
		if (!helper.sheet) return;
		if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
		helper._resizeTimer = setTimeout(function () {
			if (!helper.sheet) return;
			var avail = helper.resolveUsableWidth();
			if (avail <= 0) return;
			var cols = helper.sheet.options.columns || [];
			if (!helper._fitBase) {
				helper._fitBase = [];
				for (var i = 0; i < cols.length; i++) {
					helper._fitBase[i] = (cols[i].type === 'hidden') ? 0
						: (parseInt(cols[i]._baseWidth, 10) || parseInt(cols[i].width, 10) || 100);
				}
			}
			var visible = [];
			var totalBase = 0;
			for (var j = 0; j < cols.length; j++) {
				if (cols[j].type === 'hidden') continue;
				visible.push(j);
				totalBase += helper._fitBase[j] || 100;
			}
			if (visible.length === 0 || totalBase <= 0) return;
			var widths = [];
			var total = 0;
			for (var k = 0; k < visible.length; k++) {
				var idx = visible[k];
				var w = Math.floor(avail * ((helper._fitBase[idx] || 100) / totalBase));
				if (w < 20) w = 20;
				widths.push({ index: idx, width: w });
				total += w;
			}
			if (total < avail) {
				widths[widths.length - 1].width += (avail - total);
			} else if (total > avail) {
				var scale = avail / total;
				var acc = 0;
				for (var m = 0; m < widths.length; m++) {
					var cw = (m === widths.length - 1) ? Math.max(1, avail - acc)
						: Math.max(1, Math.floor(widths[m].width * scale));
					acc += cw;
					widths[m].width = cw;
				}
			}
			helper._applyingLayout = true;
			try {
				for (var n = 0; n < widths.length; n++) {
					var cur = parseInt(cols[widths[n].index].width, 10) || 0;
					if (Math.abs(cur - widths[n].width) >= 1) {
						helper.sheet.setWidth(widths[n].index, widths[n].width);
					}
				}
			} finally {
				helper._applyingLayout = false;
			}
		}, 30);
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

	helper.bindResize = function () {
		var container = document.getElementById(helper.divid);
		if (!container || typeof ResizeObserver !== 'function') return;
		if (helper._observer) {
			try { helper._observer.disconnect(); } catch (e) {}
		}
		helper._observer = new ResizeObserver(function () {
			helper.fitColumns();
		});
		helper._observer.observe(container);
	};

	helper.createTable = function (data) {
		helper.destroy();
		ensureHistoryCurveJspStyle();
		$('#' + helper.divid).empty();
		var element = document.getElementById(helper.divid);
		if (!element) return;
		var columns = helper.buildColumns();
		var rows = helper.to2DArray(data);
		helper._fitBase = null;
		helper._loading = true;
		var worksheets = jspreadsheet(element, {
			tableOverflow: true,
			tableWidth: '100%',
			contextMenu: function () { return false; },
			onload: function () {
				if (!helper.sheet && worksheets) helper.sheet = worksheets[0];
				helper._loading = false;
				helper.applyStyles();
				helper.fitColumns();
				helper.bindResize();
				bindHistoryCurveJspTooltip(helper, element);
			},
			onbeforechange: function (instance, cell, x, y, value) {
				x = parseInt(x, 10);
				y = parseInt(y, 10);
				var oldValue = instance.getValueFromCoords(x, y);
				if (helper._programmatic) return value;
				if (helper._applyingLayout || helper._loading) return oldValue;
				var col = (instance.options && instance.options.columns) ? instance.options.columns[x] : null;
				if (!col || col.readOnly) return oldValue;
				return value;
			},
			worksheets: [{
				data: rows,
				columns: columns,
				defaultRowHeight: 23,
				minDimensions: [helper.fields.length, 0],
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
	};

	helper.loadData = function (data) {
		helper.createTable(data);
	};

	helper.destroy = function () {
		if (helper._resizeTimer) {
			clearTimeout(helper._resizeTimer);
			helper._resizeTimer = null;
		}
		if (helper._observer) {
			try { helper._observer.disconnect(); } catch (e) {}
			helper._observer = null;
		}
		helper.destroyTips();
		var element = document.getElementById(helper.divid);
		if (element) {
			$(element).off('.jspHistoryCurveTip');
		}
		if (helper.sheet) {
			try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
			helper.sheet = null;
		}
	};

	return helper;
}

function CreateDeviceHistoryCurveSetTable(){
	var activeId = Ext.getCmp("HistoryQueryRootTabPanel").getActiveTab().id;
	
	var deviceType=0;
	var selectRowId="HistoryQueryInfoDeviceListSelectRow_Id";
	var gridPanelId="HistoryQueryDeviceListGridPanel_Id";
	var divId="historyQueryCurveDiv_Id";
	
	var deviceName='';
	var deviceId=0;
	var selectRow= Ext.getCmp(selectRowId).getValue();
	if(Ext.getCmp("HistoryQueryDeviceListGridPanel_Id").getSelectionModel().getSelection().length>0){
		deviceName = Ext.getCmp(gridPanelId).getSelectionModel().getSelection()[0].data.deviceName;
		deviceId=Ext.getCmp(gridPanelId).getSelectionModel().getSelection()[0].data.id;
	}
	
	destroyHistoryCurveJspHelpers();
	
	Ext.Ajax.request({
		method:'POST',
		url:context + '/historyQueryController/getHistoryQueryCurveSetData',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			if(deviceHistoryCurveSetJspreadsheetHelper==null || deviceHistoryCurveSetJspreadsheetHelper.sheet==undefined){
				deviceHistoryCurveSetJspreadsheetHelper = DeviceHistoryCurveSetJspreadsheetHelper.createNew("HistoryCurveSetTableDiv_Id");
				var colHeaders="['"+loginUserLanguageResource.curve+"','"+loginUserLanguageResource.yAxisMaxSetValue+"','"+loginUserLanguageResource.yAxisMinSetValue+"','"+loginUserLanguageResource.itemCode+"','"+loginUserLanguageResource.itemType+"']";
				deviceHistoryCurveSetJspreadsheetHelper.colHeaders=Ext.JSON.decode(colHeaders);
				deviceHistoryCurveSetJspreadsheetHelper.createTable(result.totalRoot);
			}else{
				deviceHistoryCurveSetJspreadsheetHelper.loadData(result.totalRoot);
			}
			
			
			if(deviceHistoryCurveDataFilterSetJspreadsheetHelper==null || deviceHistoryCurveDataFilterSetJspreadsheetHelper.sheet==undefined){
				deviceHistoryCurveDataFilterSetJspreadsheetHelper = DeviceHistoryCurveDataFilterSetJspreadsheetHelper.createNew("HistoryCurveDataFilterSetTableDiv_Id");
				var colHeaders="['"+loginUserLanguageResource.name+"','"+loginUserLanguageResource.whetherDisplay+"']";
				deviceHistoryCurveDataFilterSetJspreadsheetHelper.colHeaders=Ext.JSON.decode(colHeaders);
				deviceHistoryCurveDataFilterSetJspreadsheetHelper.createTable(result.dataFilterTotalRoot);
			}else{
				deviceHistoryCurveDataFilterSetJspreadsheetHelper.loadData(result.dataFilterTotalRoot);
			}
			
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			deviceName:deviceName,
			deviceId:deviceId,
			deviceType:deviceType
        }
	});
};

var DeviceHistoryCurveSetJspreadsheetHelper = {
		createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.fields = ['curveName','yAxisMaxValue','yAxisMinValue','itemCode','itemType'];
	        helper.baseWidths = [2,1,1,1,1];
	        helper.hiddenColumns = [3,4];
	        return buildHistoryCurveJspHelper(helper);
	    }
};

var DeviceHistoryCurveDataFilterSetJspreadsheetHelper = {
		createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.fields = ['title','value'];
	        helper.baseWidths = [2,1];
	        helper.hiddenColumns = [];
	        helper.checkboxColumn = 1;
	        return buildHistoryCurveJspHelper(helper);
	    }
};
