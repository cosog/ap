var deviceControlValueJspreadsheetHelper=null;
Ext.define("AP.view.realTimeMonitoring.DeviceControlCheckPassWindow", {
    extend: 'Ext.window.Window',
    alias: 'widget.deviceControlCheckPassWindow',
    id: 'DeviceControlCheckPassWindow_Id',
    layout: 'fit',
    title:loginUserLanguageResource.deviceControl,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader:true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
//    constrain: true,
    closable: false,          // 禁用内置按钮，完全自定义
    maximizable: false,
    minimizable: false,
    collapsible: false,
    width: 800,
    minWidth: 800,
    height: 410,
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    padding:0,
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
        	layout:'border',
            tbar:[{
                xtype: 'label',
                margin: '0 0 0 5',
                id:'DeviceControlShowInfo_Id',
                html: ''
            },{
                id: 'DeviceControlDeviceId_Id',//选择的设备Id
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                id: 'DeviceControlDeviceName_Id',//选择的设备
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                id: 'DeviceControlItemName_Id',//选择的项名称
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                id: 'DeviceControlItemUnit_Id',//选择的项单位
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                id: 'DeviceControlDeviceType_Id',//选择的设备类型
                xtype: 'textfield',
                value: 0,
                hidden: true
            },{
                id: 'DeviceControlShowType_Id',//显示类型 0-不显示 1-输入框 2-下拉框
                xtype: 'textfield',
                value: 0,
                hidden: true
            },{
                id: 'DeviceControlStoreDataType_Id',//存储数据类型
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                id: 'DeviceControlQuantity_Id',//存储数据类型
                xtype: 'textfield',
                value: 0,
                hidden: true
            },{
                id: 'DeviceControlType_Id',//控制项
                xtype: 'textfield',
                value: '',
                hidden: true
            },{
                id: 'DeviceControlItemMeaning_Id',//项含义
                xtype: 'textfield',
                value: '',
                hidden: true
            },'->',{
                xtype: 'button',
                text: loginUserLanguageResource.uplink,
                iconCls: 'uplink',
                id:'DeviceControlDataUplinkBtn_Id',
                handler: function (v, o) {
                	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
            		if(resolutionMode!=1){
            			deviceDataUplinkFun();
            		}
                }
            },{
                xtype: 'button',
                text: loginUserLanguageResource.downlink,
                iconCls: 'downlink',
                id:'DeviceControlConfirmBtn_Id',
                handler: function (v, o) {
                	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
            		if(resolutionMode!=1){
            			deviceControlFun();
            		}
                }
            }],
        	items:[{
        		region: 'center',
        		layout: 'fit',
        		id:'DeviceControlValueTablePanel_Id',
        		html: '<div id="DeviceControlValueTableDiv_Id" style="width:100%;height:100%;margin:0 0 0 0;overflow:auto;box-sizing:border-box;"></div>',
        		listeners: {
        			resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                    	if(deviceControlValueJspreadsheetHelper!=null
                    			&& deviceControlValueJspreadsheetHelper.sheet!=null){
                    		deviceControlValueJspreadsheetHelper.fitColumns();
                    	}else{
                    		var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
                    		if(resolutionMode==0){
                    			Ext.create('AP.store.realTimeMonitoring.DeviceControlSwitchingValueStore');
                    		}if(resolutionMode==1){
                    			Ext.create('AP.store.realTimeMonitoring.DeviceControlEnumValueStore');
                    		}else{
                    			CreateDeviceControlValueTable();
                    		}
                    	}
                    }
        		}
        	}],
            listeners: {
                beforeclose: function ( panel, eOpts) {
                	if(deviceControlValueJspreadsheetHelper!=null){
    					deviceControlValueJspreadsheetHelper.destroy();
    					deviceControlValueJspreadsheetHelper=null;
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
                    var panel = Ext.getCmp('DeviceControlValueTablePanel_Id');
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
                    var panel = Ext.getCmp('DeviceControlValueTablePanel_Id');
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

                    win._panel = win.down('#DeviceControlValueTablePanel_Id');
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
                        var panel = Ext.getCmp('DeviceControlValueTablePanel_Id');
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
                            var panel = Ext.getCmp('DeviceControlValueTablePanel_Id');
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

function createDeviceControlButtonRenderer(buttonText, clickHandler, bgColor, hoverColor = null) {
    if (!hoverColor) {
        // 简单提亮颜色（或者手动传参）
        hoverColor = bgColor === '#409eff' ? '#66b1ff' :
                     bgColor === '#67c23a' ? '#85ce61' :
                     bgColor === '#e6a23c' ? '#ebb563' : '#909399';
    }
    return function(td, value, x, y, instance, opts) {
        if (!td) return;
        td.innerHTML = '';
        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.justifyContent = 'center';
        container.style.gap = '8px';
        
        const btn = document.createElement('button');
        btn.textContent = buttonText;
        
        // 公共样式
        btn.style.padding = '2px 14px';
        btn.style.fontSize = '12px';
        btn.style.fontWeight = '500';
        btn.style.border = 'none';
        btn.style.borderRadius = '20px';
        btn.style.cursor = 'pointer';
        btn.style.backgroundColor = bgColor;
        btn.style.color = 'white';
        btn.style.transition = 'all 0.2s';
        btn.style.boxShadow = '0 1px 2px rgba(0,0,0,0.1)';
        
        // 悬停效果
        btn.addEventListener('mouseenter', () => {
            btn.style.backgroundColor = hoverColor;
            btn.style.transform = 'translateY(-1px)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.backgroundColor = bgColor;
            btn.style.transform = 'translateY(0)';
        });
        
        btn.onclick = (e) => {
            e.stopPropagation();
            clickHandler(instance, td, y, x, value);
        };
        
        container.appendChild(btn);
        td.appendChild(container);
        return td;
    };
}

function deviceControlFunRenderer(){
	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
	if(resolutionMode!=1){
		deviceControlFun();
	}
}

function deviceDataUplinkFunRenderer(){
	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
	if(resolutionMode!=1){
		deviceDataUplinkFun();
	}
}

function CreateDeviceControlValueTable(){
	var deviceId= Ext.getCmp('DeviceControlDeviceId_Id').getValue();
	var deviceName= Ext.getCmp('DeviceControlDeviceName_Id').getValue();
	var deviceType= Ext.getCmp('DeviceControlDeviceType_Id').getValue();
	var controlType= Ext.getCmp('DeviceControlType_Id').getValue();
	var storeDataType= Ext.getCmp('DeviceControlStoreDataType_Id').getValue();
	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
	var quantity= Ext.getCmp('DeviceControlQuantity_Id').getValue();
	Ext.Ajax.request({
		method:'POST',
		url:context + '/realTimeMonitoringController/getDeviceControlValueList',
		success:function(response) {
			var result =  Ext.JSON.decode(response.responseText);
			var totalRoot = result.totalRoot || [];
			if(deviceControlValueJspreadsheetHelper==null || deviceControlValueJspreadsheetHelper.sheet==undefined){
				deviceControlValueJspreadsheetHelper = DeviceControlValueJspreadsheetHelper.createNew("DeviceControlValueTableDiv_Id");
			}
			var helper = deviceControlValueJspreadsheetHelper;
			
			var uplinkColumn={
                    render: createDeviceControlButtonRenderer(
                    		loginUserLanguageResource.uplink,
                            function (instance, td, row, col, value) {
                            	deviceDataUplinkFunRenderer();
                            },
                            '#409eff'  // 蓝色
                        ),
                    readOnly: true
                };
			var downlinkColumn={
                    render: createDeviceControlButtonRenderer(
                    		loginUserLanguageResource.downlink,
                            function (instance, td, row, col, value) {
                            	deviceControlFunRenderer();
                            },
                            '#67c23a'  // 绿色
                        ),
                    readOnly: true
                };
			
			var colHeaderList=[loginUserLanguageResource.idx,loginUserLanguageResource.uplinkValue,loginUserLanguageResource.uplink,loginUserLanguageResource.downlinkValue,loginUserLanguageResource.downlink];
			var dropdownSource=null;
			if(resolutionMode==1 && quantity==1){
				var itemMeaning=Ext.getCmp('DeviceControlItemMeaning_Id').getValue();
				itemMeaning=Ext.JSON.decode(itemMeaning);
				if(isNotVal(itemMeaning) && itemMeaning.length>0){
					var itemMeaningArr=[];
					for(var i=0;i<itemMeaning.length;i++){
						itemMeaningArr.push(itemMeaning[i][1]);
					}
					dropdownSource=itemMeaningArr;
				}
			}
			var upperDataType=String(storeDataType).toUpperCase();
			var isTextValue=(upperDataType=='BCD' || upperDataType=='STRING');
			
			if(totalRoot.length==1){//当只有一行时显示行内按钮
				Ext.getCmp("DeviceControlConfirmBtn_Id").hide();
				Ext.getCmp("DeviceControlDataUplinkBtn_Id").hide();
				helper.hiddenColumns=[];
			}else{
				helper.hiddenColumns=[2,4];
			}
			helper.colHeaders=colHeaderList;
			helper.dropdownSource=dropdownSource;
			helper.validateNumeric=!isTextValue && !dropdownSource;
			helper.uplinkColumn=uplinkColumn;
			helper.downlinkColumn=downlinkColumn;
			helper.createTable(totalRoot);
		},
		failure:function(){
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			deviceId: deviceId,
        	deviceName: deviceName,
        	deviceType: deviceType,
            controlType: controlType
        }
	});
};

var DeviceControlValueJspreadsheetHelper = {
		createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.validresult = true;
	        helper.colHeaders = [];
	        helper.columns = [];
	        helper.colWidths = [20, 50, 50, 50, 50];
	        helper.fields = ['index', 'uplinkStatus', 'uplink', 'value', 'downlink'];
	        helper.hiddenColumns = [];
	        helper.dropdownSource = null;
	        helper.validateNumeric = false;
	        helper.uplinkColumn = null;
	        helper.downlinkColumn = null;
	        helper._fitBase = null;
	        helper._resizeTimer = null;
	        helper._observer = null;
	        helper._loading = false;
	        helper._applyingLayout = false;

	        helper.normalize = function (v) {
	            if (v === '\u00A0') return '';
	            return (v === null || v === undefined) ? '' : String(v);
	        };

	        helper.to2DArray = function (data) {
	            var list = data || [];
	            var rows = [];
	            for (var i = 0; i < list.length; i++) {
	                var row = list[i] || {};
	                if (Array.isArray(row)) {
	                    rows.push([
	                        helper.normalize(row[0]),
	                        helper.normalize(row[1]),
	                        helper.normalize(row[2]),
	                        helper.normalize(row[3]),
	                        helper.normalize(row[4])
	                    ]);
	                } else {
	                    rows.push([
	                        helper.normalize(row.index),
	                        helper.normalize(row.uplinkStatus),
	                        helper.normalize(row.uplink),
	                        helper.normalize(row.value),
	                        helper.normalize(row.downlink)
	                    ]);
	                }
	            }
	            return rows;
	        };

	        helper.fieldToIndex = function (field) {
	            var key = String(field || '').toLowerCase();
	            for (var i = 0; i < helper.fields.length; i++) {
	                if (helper.fields[i].toLowerCase() === key) return i;
	            }
	            return -1;
	        };

	        helper.getColumnData = function (field) {
	            var idx = helper.fieldToIndex(field);
	            if (idx < 0 || !helper.sheet) return [];
	            var rows = helper.sheet.getData() || [];
	            var out = [];
	            for (var y = 0; y < rows.length; y++) {
	                out.push(helper.normalize(helper.sheet.getValueFromCoords(idx, y)));
	            }
	            return out;
	        };

	        helper.setCellValue = function (row, field, value) {
	            var idx = helper.fieldToIndex(field);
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
	            if (x === 0 || x === 1) {
	                td.style.backgroundColor = 'rgb(245, 245, 245)';
	                if (td.classList) td.classList.add('readonly');
	                td.ondblclick = function (e) {
	                    e.stopPropagation();
	                    e.preventDefault();
	                    return false;
	                };
	            } else if (x === 3) {
	                td.style.backgroundColor = '#FFFFFF';
	            }
	        };

	        helper.buildColumns = function () {
	            var hidden = helper.hiddenColumns || [];
	            var isHidden = function (i) { return hidden.indexOf(i) >= 0; };
	            var readOnlyRender = function (td, value, x, y) {
	                helper.renderCell(td, value, x, y);
	            };
	            var valueCol = {
	                type: isHidden(3) ? 'hidden' : (helper.dropdownSource ? 'dropdown' : 'text'),
	                title: helper.colHeaders[3] || '',
	                width: helper.colWidths[3] || 50,
	                align: 'center',
	                render: readOnlyRender
	            };
	            if (helper.dropdownSource) {
	                valueCol.source = helper.dropdownSource;
	            }
	            var cols = [
	                {
	                    type: isHidden(0) ? 'hidden' : 'text',
	                    title: helper.colHeaders[0] || '',
	                    width: helper.colWidths[0] || 20,
	                    align: 'center',
	                    readOnly: true,
	                    render: readOnlyRender
	                },
	                {
	                    type: isHidden(1) ? 'hidden' : 'text',
	                    title: helper.colHeaders[1] || '',
	                    width: helper.colWidths[1] || 50,
	                    align: 'center',
	                    readOnly: true,
	                    render: readOnlyRender
	                },
	                {
	                    type: isHidden(2) ? 'hidden' : 'text',
	                    title: helper.colHeaders[2] || '',
	                    width: helper.colWidths[2] || 50,
	                    align: 'center',
	                    readOnly: true,
	                    render: helper.uplinkColumn ? helper.uplinkColumn.render : null
	                },
	                valueCol,
	                {
	                    type: isHidden(4) ? 'hidden' : 'text',
	                    title: helper.colHeaders[4] || '',
	                    width: helper.colWidths[4] || 50,
	                    align: 'center',
	                    readOnly: true,
	                    render: helper.downlinkColumn ? helper.downlinkColumn.render : null
	                }
	            ];
	            helper.columns = cols;
	            return cols;
	        };

	        helper.applyValidation = function () {
	            if (!helper.sheet) return;
	            var valueIdx = helper.fieldToIndex('value');
	            var rows = helper.sheet.getData() || [];
	            for (var y = 0; y < rows.length; y++) {
	                var td = helper.sheet.getCell(valueIdx, y);
	                if (!td) continue;
	                if (!helper.validateNumeric) {
	                    td.style.background = '#FFFFFF';
	                    continue;
	                }
	                var v = helper.normalize(helper.sheet.getValueFromCoords(valueIdx, y));
	                var valid = true;
	                jspreadsheetDataCheck_Num_Nullable(v, function (result) { valid = result; }, y, valueIdx, helper);
	                if (!valid) {
	                    td.style.background = '#f09614';
	                } else {
	                    td.style.background = '#FFFFFF';
	                }
	            }
	        };

	        helper.applyLayout = function (instance) {
	            if (!instance) return;
	            try {
	                if (typeof instance.hideIndex === 'function') instance.hideIndex();
	            } catch (e) {}
	        };

	        helper.resolveUsableWidth = function () {
	            var container = document.getElementById(helper.divid);
	            if (!container) return 0;
	            var usable = container.clientWidth;
	            if (usable <= 0) return 0;
	            var els = [container];
	            var content = container.querySelector('.jss_content');
	            if (content) els.push(content);
	            for (var i = 0; i < els.length; i++) {
	                var cs = window.getComputedStyle(els[i]);
	                usable -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
	            }
	            if (content && content.offsetWidth > content.clientWidth) {
	                usable -= (content.offsetWidth - content.clientWidth);
	            }
	            usable -= 2;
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
	                            : (parseInt(cols[i]._baseWidth, 10) || parseInt(cols[i].width, 10) || 50);
	                    }
	                }
	                var visible = [];
	                var totalBase = 0;
	                for (var j = 0; j < cols.length; j++) {
	                    if (cols[j].type === 'hidden') continue;
	                    visible.push(j);
	                    totalBase += helper._fitBase[j] || 50;
	                }
	                if (visible.length === 0 || totalBase <= 0) return;
	                var widths = [];
	                var total = 0;
	                for (var k = 0; k < visible.length; k++) {
	                    var idx = visible[k];
	                    var w = Math.floor(avail * ((helper._fitBase[idx] || 50) / totalBase));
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
	                    helper.applyLayout(helper.sheet);
	                    helper.fitColumns();
	                    helper.bindResize();
	                    helper._loading = false;
	                    helper.applyValidation();
	                },
	                onbeforechange: function (instance, cell, x, y, value) {
	                    x = parseInt(x, 10);
	                    y = parseInt(y, 10);
	                    var oldValue = instance.getValueFromCoords(x, y);
	                    if (helper._programmatic) return value;
	                    if (helper._applyingLayout || helper._loading) return oldValue;
	                    if (helper.fieldToIndex('value') !== x) return oldValue;
	                    if (helper.dropdownSource) {
	                        var v = helper.normalize(value);
	                        if (v !== '' && v !== helper.normalize(oldValue)
	                                && helper.dropdownSource.indexOf(v) < 0) {
	                            return oldValue;
	                        }
	                    }
	                    return value;
	                },
	                onchange: function (instance, cell, x, y, value, oldValue) {
	                    x = parseInt(x, 10);
	                    y = parseInt(y, 10);
	                    if (helper._applyingLayout || helper._loading) return;
	                    if (helper.fieldToIndex('value') === x) {
	                        helper.applyValidation();
	                    }
	                },
	                worksheets: [{
	                    data: rows,
	                    columns: columns,
	                    defaultRowHeight: 23,
	                    minDimensions: [5, 0],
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
	            if (helper.sheet) {
	                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
	                helper.sheet = null;
	            }
	        };
	        return helper;
	    }
};



function renderEnumValueControlBtn(btn){
	var record = btn.up().getWidgetRecord();
    var text = record.data.meaning;
    
    var btnWidth=btn.width;
    var textLength=getLabelWidth(text,loginUserLanguage);
    if(textLength>btnWidth){
    	btn.setWidth(textLength);
    }
    
    btn.setText(text);
	btn.setTooltip(text);
}

function enumValueControlBtnHandler(btn){
	var record = btn.up().getWidgetRecord();
	var value = record.data.value;


	var all_loading = new Ext.LoadMask({
        msg: loginUserLanguageResource.commandSending+'...',
        target: Ext.getCmp('DeviceControlCheckPassWindow_Id')
    });
	all_loading.show();
	
	
	var controlValue=value;
	var storeDataType= Ext.getCmp('DeviceControlStoreDataType_Id').getValue();
	var quantity= Ext.getCmp('DeviceControlQuantity_Id').getValue();
	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
	

	Ext.Ajax.request({
        url: context + '/realTimeMonitoringController/deviceControlOperationWhitoutPass',
        method: "POST",
        params: {
        	deviceId: Ext.getCmp('DeviceControlDeviceId_Id').getValue(),
        	deviceName: Ext.getCmp('DeviceControlDeviceName_Id').getValue(),
        	deviceType: Ext.getCmp('DeviceControlDeviceType_Id').getValue(),
            controlType: Ext.getCmp('DeviceControlType_Id').getValue(),
            controlValue: controlValue,
            storeDataType: storeDataType,
            quantity: quantity
        },
        success: function (response, action) {
        	all_loading.hide();
        	var result =  Ext.JSON.decode(response.responseText);
        	
        	if (result.flag == false) {
//        		Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
                Ext.MessageBox.show({
                    title: loginUserLanguageResource.tip,
                    msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                    icon: Ext.MessageBox.INFO,
                    buttons: Ext.Msg.OK,
                    fn: function () {
                        window.location.href = context + "/login";
                    }
                });
            } else if (result.flag == true && result.error == false) {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
            }  else if (result.flag == true && result.error == true) {
//            	Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
            } 
        },
        failure: function () {
        	all_loading.hide();
//        	Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
        }
    });
}

function renderSwitchingValueControlBtn(btn){
	var record = btn.up().getWidgetRecord();
    var text = record.data.status;
    
    var btnWidth=btn.width;
    var textLength=getLabelWidth(text,loginUserLanguage);
    if(textLength>btnWidth){
    	btn.setWidth(textLength);
    }
    
    btn.setText(text);
	btn.setTooltip(text);
}

function switchingValueControlBtnHandler(btn){
	var record = btn.up().getWidgetRecord();
	var value = record.data.value;
	var bitIndex = record.data.bitIndex;

	var all_loading = new Ext.LoadMask({
        msg: loginUserLanguageResource.commandSending+'...',
        target: Ext.getCmp('DeviceControlCheckPassWindow_Id')
    });
	all_loading.show();
	
	
	var controlValue=value;
	var storeDataType= Ext.getCmp('DeviceControlStoreDataType_Id').getValue();
	var quantity= Ext.getCmp('DeviceControlQuantity_Id').getValue();
	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
	
	Ext.Ajax.request({
        url: context + '/realTimeMonitoringController/deviceControlOperationWhitoutPass',
        method: "POST",
        params: {
        	deviceId: Ext.getCmp('DeviceControlDeviceId_Id').getValue(),
        	deviceName: Ext.getCmp('DeviceControlDeviceName_Id').getValue(),
        	deviceType: Ext.getCmp('DeviceControlDeviceType_Id').getValue(),
            controlType: Ext.getCmp('DeviceControlType_Id').getValue(),
            bitIndex: bitIndex,
            controlValue: controlValue,
            storeDataType: storeDataType,
            quantity: quantity
        },
        success: function (response, action) {
        	all_loading.hide();
        	var result =  Ext.JSON.decode(response.responseText);
        	
        	if (result.flag == false) {
//        		Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
                Ext.MessageBox.show({
                    title: loginUserLanguageResource.tip,
                    msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                    icon: Ext.MessageBox.INFO,
                    buttons: Ext.Msg.OK,
                    fn: function () {
                        window.location.href = context + "/login";
                    }
                });
            } else if (result.flag == true && result.error == false) {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
            }  else if (result.flag == true && result.error == true) {
//            	Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
            } 
        },
        failure: function () {
        	all_loading.hide();
//        	Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
        }
    });
}

function deviceControlFun(){
	var all_loading = new Ext.LoadMask({
        msg: loginUserLanguageResource.commandSending+'...',
        target: Ext.getCmp('DeviceControlCheckPassWindow_Id')
    });
	
	
	var isValid=true;
	var controlValue='';
	var storeDataType= Ext.getCmp('DeviceControlStoreDataType_Id').getValue();
	var quantity= Ext.getCmp('DeviceControlQuantity_Id').getValue();
	var resolutionMode= Ext.getCmp('DeviceControlShowType_Id').getValue();
	if(deviceControlValueJspreadsheetHelper!=null && deviceControlValueJspreadsheetHelper.sheet!=null){
		var controlValueData=deviceControlValueJspreadsheetHelper.getColumnData('value');
		if(resolutionMode==1 && quantity==1){
			var itemMeaning=Ext.getCmp('DeviceControlItemMeaning_Id').getValue();
			itemMeaning=Ext.JSON.decode(itemMeaning);
			var controlValue='';
			if(isNotVal(itemMeaning) && itemMeaning.length>0){
				for(var i=0;i<itemMeaning.length;i++){
					if(controlValueData[0]==itemMeaning[i][1]){
						controlValue=itemMeaning[i][0];
						break;
					}
				}
			}
			if(!isNumber(controlValue)){
				isValid=false;
			}
		}else{
			for(var i=0;i<controlValueData.length;i++){
    			
    			if(isNotVal(controlValueData[i])){
    				controlValue+=controlValueData[i];
    			}else{
    				controlValue+=" ";
    			}
    			
    			if(i<controlValueData.length-1){
    				controlValue+=',';
    			}
    			if( !(storeDataType.toUpperCase()=='BCD' || storeDataType.toUpperCase()=='STRING') ){
    				if( isNotVal(controlValueData[i]) && (!isNumber(controlValueData[i])) ){
    					isValid=false;
    				}
    			}
    		}
		}
	}else{
		isValid=false;
	}
	if(isValid){
		var deviceName=Ext.getCmp("DeviceControlDeviceName_Id").getValue();
		var itemName=Ext.getCmp("DeviceControlItemName_Id").getValue();
		var itemUnit=Ext.getCmp("DeviceControlItemUnit_Id").getValue();
		
		var tipInfo=loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font>";
    	tipInfo+="</br>"+(itemName+(isNotVal(itemUnit)?"("+itemUnit+")":""))+":<font color=red>"+controlValue+"</font>";
    	tipInfo+="</br>"+loginUserLanguageResource.confirmOperation;
    	
    	Ext.Msg.confirm(loginUserLanguageResource.tip, tipInfo, function (btn) {
    	    if (btn == "yes") {
    	    	all_loading.show();
    	    	Ext.Ajax.request({
    	            url: context + '/realTimeMonitoringController/deviceControlOperationWhitoutPass',
    	            method: "POST",
    	            params: {
    	            	deviceId: Ext.getCmp('DeviceControlDeviceId_Id').getValue(),
    	            	deviceName: Ext.getCmp('DeviceControlDeviceName_Id').getValue(),
    	            	deviceType: Ext.getCmp('DeviceControlDeviceType_Id').getValue(),
    	                controlType: Ext.getCmp('DeviceControlType_Id').getValue(),
    	                controlValue: controlValue,
    	                storeDataType: storeDataType,
    	                quantity: quantity
    	            },
    	            success: function (response, action) {
    	            	all_loading.hide();
    	            	var result =  Ext.JSON.decode(response.responseText);
    	            	
    	            	if (result.flag == false) {
//    	            		Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
    	                    Ext.MessageBox.show({
    	                        title: loginUserLanguageResource.tip,
    	                        msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
    	                        icon: Ext.MessageBox.INFO,
    	                        buttons: Ext.Msg.OK,
    	                        fn: function () {
    	                            window.location.href = context + "/login";
    	                        }
    	                    });
    	                } else if (result.flag == true && result.error == false) {
    	                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
    	                }  else if (result.flag == true && result.error == true) {
//    	                	Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
    	                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
    	                } 
    	            },
    	            failure: function () {
    	            	all_loading.hide();
//    	            	Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
    	                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
    	            }
    	        });
    	    }
    	});
	}else{
		all_loading.hide();
		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.dataFormattingError+"</font>");
	}
}

function deviceDataUplinkFun(){
	var all_loading = new Ext.LoadMask({
        msg: loginUserLanguageResource.commandSending+'...',
        target: Ext.getCmp('DeviceControlCheckPassWindow_Id')
    });
	

	all_loading.show();
	Ext.Ajax.request({
        url: context + '/wellInformationManagerController/deviceDataUplink',
        method: "POST",
        params: {
        	deviceId: Ext.getCmp('DeviceControlDeviceId_Id').getValue(),
        	deviceName: Ext.getCmp('DeviceControlDeviceName_Id').getValue(),
            controlType: Ext.getCmp('DeviceControlType_Id').getValue()
        },
        success: function (response, action) {
        	all_loading.hide();
        	var result =  Ext.JSON.decode(response.responseText);
        	
        	if (result.flag == false) {
//        		Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
                Ext.MessageBox.show({
                    title: loginUserLanguageResource.tip,
                    msg: "<font color=red>" + loginUserLanguageResource.sessionExpired + "。</font>",
                    icon: Ext.MessageBox.INFO,
                    buttons: Ext.Msg.OK,
                    fn: function () {
                        window.location.href = context + "/login";
                    }
                });
            } else if (result.flag == true && result.error == false) {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + result.msg + "</font>");
            }  else if (result.flag == true && result.error == true) {
            	var uplinkStatusData=deviceControlValueJspreadsheetHelper.getColumnData('uplinkStatus');
            	
            	var uplinkData=result.data.split(",");;
            	
            	for(var i=0;i<uplinkData.length;i++){
            		if(uplinkStatusData.length>i){
            			deviceControlValueJspreadsheetHelper.setCellValue(i,'uplinkStatus',uplinkData[i]);
            		}
            	}
            } 
        },
        failure: function () {
        	all_loading.hide();
//        	Ext.getCmp("DeviceControlCheckPassWindow_Id").close();
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
        }
    });


}