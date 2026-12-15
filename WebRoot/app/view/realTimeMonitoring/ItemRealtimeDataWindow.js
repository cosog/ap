var itemRealtimeDataJspreadsheetHelper = null;
var itemRealtimeDataLoading = false;

Ext.define("AP.view.realTimeMonitoring.ItemRealtimeDataWindow", {
    extend: 'Ext.window.Window',
    alias: 'widget.itemRealtimeDataWindow',
    id: 'ItemRealtimeDataWindow_Id',
    layout: 'fit',
    title: loginUserLanguageResource.dynamicData,
    border: false,
    hidden: false,
    constrainHeader: true,
    closable: false,
    maximizable: false,
    minimizable: false,
    width: 500,
    minWidth: 500,
    height: '80%',
    draggable: true,
    modal: true,

    initComponent: function () {
        var me = this;

        Ext.apply(me, {
            tbar: [
                { id: 'RealtimeDataItemName_Id',           xtype: 'textfield', value: '', hidden: true },
                { id: 'RealtimeDataItemCode_Id',           xtype: 'textfield', value: '', hidden: true },
                { id: 'RealtimeDataItemType_Id',           xtype: 'textfield', value: '', hidden: true },
                { id: 'RealtimeDataItemResolutionMode_Id', xtype: 'textfield', value: '', hidden: true },
                { id: 'RealtimeDataItemBitIndex_Id',       xtype: 'textfield', value: '', hidden: true },
                // ★ 新增：用于"场景模型标注双击"时携带绑定设备信息
                //   从实时监控动态数据表进入时这些字段为空，函数内部会回退到旧逻辑
                { id: 'RealtimeDataDeviceId_Id',           xtype: 'textfield', value: '', hidden: true },
                { id: 'RealtimeDataDeviceName_Id',         xtype: 'textfield', value: '', hidden: true },
                { id: 'RealtimeDataCalculateType_Id',      xtype: 'textfield', value: '', hidden: true },
                '->',
                { xtype: 'button', text: loginUserLanguageResource.exportData, iconCls: 'export', handler: exportItemRealtimeDataTable },
                '-',
                { id: 'ItemRealtimeDataCount_Id', xtype: 'component', tpl: loginUserLanguageResource.totalCount + ':{count}', hidden: false }
            ],
            items: [{
                id: 'ItemRealtimeDataPanel_Id',
                layout: 'fit',
            	autoScroll: true,
            	scrollable: true,
                autoScroll: false,
                html: '<div id="ItemRealtimeDataDiv_Id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (thisPanel, adjWidth, adjHeight, options) {
                        if (itemRealtimeDataJspreadsheetHelper != null
                        		&& itemRealtimeDataJspreadsheetHelper.sheet != null) {
                            itemRealtimeDataJspreadsheetHelper.fitColumns(adjWidth);
                        } else {
                            CreateItemRealtimeDataTable();
                        }
                    }
                }
            }],
            listeners: {
                beforeclose: function (panel) {
                    if (itemRealtimeDataJspreadsheetHelper) {
                        if (itemRealtimeDataJspreadsheetHelper.destroy) {
                            itemRealtimeDataJspreadsheetHelper.destroy();
                        }
                        itemRealtimeDataJspreadsheetHelper = null;
                    }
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
                    var panel = Ext.getCmp('ItemRealtimeDataPanel_Id');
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
                    var panel = Ext.getCmp('ItemRealtimeDataPanel_Id');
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

                    win._panel = win.down('#ItemRealtimeDataPanel_Id');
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

                        btn.addEventListener('pointerdown', function(e) {
                            e.preventDefault();
                            e.stopPropagation();
                            if (isClose) {
                                this.style.background = '#e81123';
                                this.style.color = '#ffffff';
                            } else {
                                this.style.background = 'rgba(0,0,0,0.15)';
                            }
                            clickHandler(e);
                            this.releasePointerCapture(e.pointerId);
                        }, { passive: false });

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
                        var panel = Ext.getCmp('ItemRealtimeDataPanel_Id');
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
                            var panel = Ext.getCmp('ItemRealtimeDataPanel_Id');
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

// ---------- 以下为原有函数，兼容原有路径 ----------

/**
 * 从窗口隐藏字段取设备信息；为空时回退到实时表选中行。
 * 返回 {deviceId, deviceName, calculateType}
 */
function _resolveItemRealtimeDeviceInfo(deviceIdFieldId, deviceNameFieldId, calcTypeFieldId) {
    var gridPanelId = "RealTimeMonitoringListGridPanel_Id";
    var result = { deviceId: '', deviceName: '', calculateType: '' };

    var devIdField = Ext.getCmp(deviceIdFieldId);
    if (devIdField && isNotVal(devIdField.getValue())) {
        result.deviceId = devIdField.getValue();
        var devNameField = Ext.getCmp(deviceNameFieldId);
        result.deviceName = (devNameField && isNotVal(devNameField.getValue())) ? devNameField.getValue() : '';
        var calcTypeField = Ext.getCmp(calcTypeFieldId);
        result.calculateType = (calcTypeField && isNotVal(calcTypeField.getValue())) ? calcTypeField.getValue() : 0;
    }

    // 回退：旧路径 —— 从实时表选中行取
    if (!isNotVal(result.deviceId) || result.deviceId === 0 || result.deviceId === '0') {
        if (Ext.getCmp(gridPanelId) && Ext.getCmp(gridPanelId).getSelectionModel().getSelection().length > 0) {
            var sel = Ext.getCmp(gridPanelId).getSelectionModel().getSelection()[0].data;
            result.calculateType = sel.calculateType;
            result.deviceId = sel.id;
            result.deviceName = sel.deviceName;
        }
    }
    return result;
}

function exportItemRealtimeDataTable() {
    var itemName = Ext.getCmp("RealtimeDataItemName_Id").getValue();
    var itemCode = Ext.getCmp("RealtimeDataItemCode_Id").getValue();
    var itemType = Ext.getCmp("RealtimeDataItemType_Id").getValue();
    var itemResolutionMode = Ext.getCmp("RealtimeDataItemResolutionMode_Id").getValue();
    var itemBitIndex = Ext.getCmp("RealtimeDataItemBitIndex_Id").getValue();

    var dev = _resolveItemRealtimeDeviceInfo(
        "RealtimeDataDeviceId_Id", "RealtimeDataDeviceName_Id", "RealtimeDataCalculateType_Id");

    var deviceId = dev.deviceId;
    var deviceName = dev.deviceName;
    var calculateType = dev.calculateType;

    var timestamp = new Date().getTime();
    var key = 'exportItemRealTimeData_' + deviceId + '_' + itemCode + '_' + timestamp;
    var maskPanelId = 'ItemRealtimeDataPanel_Id';
    var url = context + '/realTimeMonitoringController/exportItemRealTimeData';
    var param = "&deviceId=" + deviceId +
        "&deviceName=" + URLencode(URLencode(deviceName)) +
        '&calculateType=' + calculateType +
        "&itemName=" + URLencode(URLencode(itemName)) +
        '&itemCode=' + itemCode +
        '&itemType=' + itemType +
        '&itemResolutionMode=' + itemResolutionMode +
        '&itemBitIndex=' + itemBitIndex +
        '&key=' + key;

    exportDataMask(key, maskPanelId, loginUserLanguageResource.loadingData);
    openExcelWindow(url + '?flag=true' + param);
}

function CreateItemRealtimeDataTable() {
    var itemName = Ext.getCmp("RealtimeDataItemName_Id").getValue();
    var itemCode = Ext.getCmp("RealtimeDataItemCode_Id").getValue();
    var itemType = Ext.getCmp("RealtimeDataItemType_Id").getValue();
    var itemResolutionMode = Ext.getCmp("RealtimeDataItemResolutionMode_Id").getValue();
    var itemBitIndex = Ext.getCmp("RealtimeDataItemBitIndex_Id").getValue();

    var dev = _resolveItemRealtimeDeviceInfo(
        "RealtimeDataDeviceId_Id", "RealtimeDataDeviceName_Id", "RealtimeDataCalculateType_Id");

    var deviceId = dev.deviceId;
    var deviceName = dev.deviceName;
    var calculateType = dev.calculateType;

    if (itemRealtimeDataLoading) return;

    if (itemRealtimeDataJspreadsheetHelper != null) {
        if (itemRealtimeDataJspreadsheetHelper.destroy != undefined) {
            itemRealtimeDataJspreadsheetHelper.destroy();
        }
        itemRealtimeDataJspreadsheetHelper = null;
    }

    if (Ext.getCmp("ItemRealtimeDataPanel_Id") != undefined) {
        Ext.getCmp("ItemRealtimeDataPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
    }
    itemRealtimeDataLoading = true;
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/realTimeMonitoringController/getItemRealTimeData',
        success: function (response) {
            itemRealtimeDataLoading = false;
            if (isNotVal(Ext.getCmp("ItemRealtimeDataPanel_Id"))) {
                Ext.getCmp("ItemRealtimeDataPanel_Id").getEl().unmask();
            } else {
                return;
            }
            try {
                var result = Ext.JSON.decode(response.responseText);
                updateTotalRecords(result.totalCount, "ItemRealtimeDataCount_Id");
                var totalRoot = result.totalRoot || [];
                if (itemRealtimeDataJspreadsheetHelper == null || itemRealtimeDataJspreadsheetHelper.sheet == null) {
                    itemRealtimeDataJspreadsheetHelper = ItemRealtimeDataJspreadsheetHelper.createNew("ItemRealtimeDataDiv_Id");
                    itemRealtimeDataJspreadsheetHelper.colHeaders = [loginUserLanguageResource.acqTime, itemName];
                    itemRealtimeDataJspreadsheetHelper.columns = [{ data: 'acqTime' }, { data: 'data' }];
                    itemRealtimeDataJspreadsheetHelper.createTable(totalRoot);
                } else {
                    itemRealtimeDataJspreadsheetHelper.loadData(totalRoot);
                }
            } catch (e) {
                console.error(e);
            }
        },
        failure: function () {
            itemRealtimeDataLoading = false;
            var panel = Ext.getCmp("ItemRealtimeDataPanel_Id");
            if (panel != undefined) {
                panel.getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            deviceName: deviceName,
            deviceId: deviceId,
            calculateType: calculateType,
            itemName: itemName,
            itemCode: itemCode,
            itemType: itemType,
            itemResolutionMode: itemResolutionMode,
            itemBitIndex: itemBitIndex
        }
    });
};

function fitItemRealtimeJspColumns(helper, instance, containerWidth) {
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

function bindItemRealtimeJspTooltip(helper, element) {
	$(element).off('.jspItemRealtimeTip');
	$(element).on('mouseover.jspItemRealtimeTip', 'td[data-y]', function (e) {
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

var ItemRealtimeDataJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;
        helper.validresult = true;
        helper.colHeaders = [];
        helper.columns = [];
        helper.fields = ['acqTime', 'data'];
        helper._loading = false;
        helper._resizeTimer = null;
        helper._tips = [];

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
                        helper.normalize(row[1])
                    ]);
                } else {
                    rows.push([
                        helper.normalize(row.acqTime),
                        helper.normalize(row.data)
                    ]);
                }
            }
            if (rows.length === 0) {
                rows.push(['', '']);
            }
            return rows;
        };

        helper.renderCell = function (td, value, x, y) {
            if (!td) return;
            td.style.whiteSpace = 'nowrap';
            td.style.overflow = 'hidden';
            td.style.textOverflow = 'ellipsis';
            td.style.textAlign = 'center';
            td.style.color = '#000000';
        };

        helper.buildColumns = function () {
            var cols = [{
                type: 'text',
                title: helper.colHeaders[0] || loginUserLanguageResource.acqTime,
                width: 200,
                _baseWidth: 2,
                readOnly: true,
                align: 'center',
                render: function (td, value, x, y) {
                    helper.renderCell(td, value, x, y);
                }
            }, {
                type: 'text',
                title: helper.colHeaders[1] || '',
                width: 300,
                _baseWidth: 3,
                readOnly: true,
                align: 'center',
                render: function (td, value, x, y) {
                    helper.renderCell(td, value, x, y);
                }
            }];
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

        helper.applyLayout = function (instance) {
            if (!instance) return;
            try {
                if (typeof applyJspFrozenColumns === 'function') {
                    applyJspFrozenColumns(instance, helper.divid, 0);
                }
            } catch (e) {}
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
            $(element).off('.jspItemRealtimeEvents');
            $(element).on('mousedown.jspItemRealtimeEvents', 'td[data-y]', function (e) {
                if (!helper.sheet) return;
                if (!helper.sheet.edition
                        || !helper.sheet.edition[0]) {
                    helper.focusSheet();
                }
            });
            if (!element.__jspItemRealtimeKeys) {
                element.__jspItemRealtimeKeys = true;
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
            bindItemRealtimeJspTooltip(helper, element);
        };

        helper.fitColumns = function (containerWidth) {
            if (!helper.sheet) return;
            fitItemRealtimeJspColumns(helper, helper.sheet, containerWidth);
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
                columnHeaderHeight: [30],
                onload: function () {
                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                        helper.sheet = worksheets[0];
                    }
                    helper.applyLayout(helper.sheet);
                    helper.bindEvents(element);
                    helper.fitColumns(element.clientWidth);
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    return instance.getValueFromCoords(x, y);
                },
                worksheets: [{
                    data: rows,
                    columns: columns,
                    defaultRowHeight: 23,
                    minDimensions: [2, 1],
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
            helper.applyLayout(helper.sheet);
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
                $(element).off('.jspItemRealtimeTip').off('.jspItemRealtimeEvents');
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
