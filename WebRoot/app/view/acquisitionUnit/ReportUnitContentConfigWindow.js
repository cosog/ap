var reportUnitContentConfigColInfoJspreadsheetHelper = null;
var reportUnitContentConfigJspreadsheetHelper = null;

Ext.define("AP.view.acquisitionUnit.ReportUnitContentConfigWindow", {
    extend: 'Ext.window.Window',
    id: 'ReportUnitContentConfigWindow_Id',
    alias: 'widget.reportUnitContentConfigWindow',
    layout: 'fit',
    title: loginUserLanguageResource.reportContentConfig,
    border: false,
    hidden: false,
    constrainHeader: true,
    closable: false,
    maximizable: false,
    minimizable: false,
    collapsible: false,
    width: '80%',
    height: '90%',
    draggable: true,
    modal: true,
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
            tbar: [{
                xtype: "hidden", id: 'ReportUnitContentConfig_Classes', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_UnitClasses', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_UnitId', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_UnitName', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_ReportType', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_CalculateType', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_SelectedRow', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_SelectedCol', value: ''
            }, {
                xtype: "hidden", id: 'ReportUnitContentConfig_TemplateCode', value: ''
            }, {
                xtype: 'button',
                text: '重新加载',
                hidden: true,
                handler: function () {
                    CreateReportUnitContentConfigTable();
                }
            }, '->', {
                xtype: 'button',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function () {
                    var unitId = Ext.getCmp("ReportUnitContentConfig_UnitId").getValue();
                    var reportType = Ext.getCmp("ReportUnitContentConfig_ReportType").getValue();
                    var calculateType = Ext.getCmp("ReportUnitContentConfig_CalculateType").getValue();
                    var unitClasses = Ext.getCmp("ReportUnitContentConfig_UnitClasses").getValue();
                    var row = Ext.getCmp("ReportUnitContentConfig_SelectedRow").getValue();
                    var sort = parseInt(row) + 1;
                    
                    var itemsConfigData = reportUnitContentConfigColInfoJspreadsheetHelper.getData();
                    grantReportUnitContentItemsPermission(unitId, reportType, calculateType, sort, unitClasses, itemsConfigData);
                }
            }],
            layout: 'border',
            id: "ReportUnitContentConfigWindowPanel_Id",
            items: [{
                region: 'west',
                width: '30%',
                layout: 'fit',
                autoScroll: true,
                scrollable: true,
                html: '<div id="ReportUnitContentConfigColInfoDiv_Id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        if (reportUnitContentConfigColInfoJspreadsheetHelper && reportUnitContentConfigColInfoJspreadsheetHelper.sheet) {
                            reportUnitContentConfigColInfoJspreadsheetHelper.resizeColumnsToFit(
                                reportUnitContentConfigColInfoJspreadsheetHelper.sheet, width);
                        } else {
                            CreateReportUnitContentConfigColInfoTable();
                        }
                    }
                }
            }, {
                region: 'center',
                id: 'ReportUnitContentConfigPanel_Id',
                layout: 'fit',
                autoScroll: true,
                scrollable: true,
                html: '<div id="ReportUnitContentConfigDiv_Id" style="width:100%;height:100%;"></div>',
                listeners: {
                    resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        if (reportUnitContentConfigJspreadsheetHelper && reportUnitContentConfigJspreadsheetHelper.sheet) {
                            reportUnitContentConfigJspreadsheetHelper.resizeColumnsToFit(
                                reportUnitContentConfigJspreadsheetHelper.sheet, width);
                        } else {
                            CreateReportUnitContentConfigTable();
                        }
                    }
                }
            }],
            listeners: {
                beforeclose: function (panel, eOpts) {
                    if (reportUnitContentConfigColInfoJspreadsheetHelper != null) {
                        reportUnitContentConfigColInfoJspreadsheetHelper.destroy();
                        reportUnitContentConfigColInfoJspreadsheetHelper = null;
                    }
                    if (reportUnitContentConfigJspreadsheetHelper != null) {
                        reportUnitContentConfigJspreadsheetHelper.destroy();
                        reportUnitContentConfigJspreadsheetHelper = null;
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
                    var panel = Ext.getCmp('ReportUnitContentConfigWindowPanel_Id');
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
                    var panel = Ext.getCmp('ReportUnitContentConfigWindowPanel_Id');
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

                    win._panel = win.down('#ReportUnitContentConfigWindowPanel_Id');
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

                        btn.addEventListener('pointerdown', function (e) {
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

                        btn.addEventListener('pointerup', function (e) {
                            this.style.background = 'transparent';
                            this.style.color = defaultColor;
                        }, { passive: false });

                        btn.addEventListener('pointerleave', function (e) {
                            this.style.background = 'transparent';
                            this.style.color = defaultColor;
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
                        var panel = Ext.getCmp('ReportUnitContentConfigWindowPanel_Id');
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
                            var panel = Ext.getCmp('ReportUnitContentConfigWindowPanel_Id');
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

function CreateReportUnitContentConfigTable() {
    if (reportUnitContentConfigJspreadsheetHelper != null) {
        reportUnitContentConfigJspreadsheetHelper.destroy();
        reportUnitContentConfigJspreadsheetHelper = null;
    }

    var unitId = Ext.getCmp("ReportUnitContentConfig_UnitId").getValue();
    var reportType = Ext.getCmp("ReportUnitContentConfig_ReportType").getValue();
    var calculateType = Ext.getCmp("ReportUnitContentConfig_CalculateType").getValue();
    var row = Ext.getCmp("ReportUnitContentConfig_SelectedRow").getValue();
    var col = Ext.getCmp("ReportUnitContentConfig_SelectedCol").getValue();
    var unitClasses = Ext.getCmp("ReportUnitContentConfig_UnitClasses").getValue();
    
    if (Ext.getCmp("ReportUnitContentConfigPanel_Id") != undefined) {
        Ext.getCmp("ReportUnitContentConfigPanel_Id").el.mask(loginUserLanguageResource.updateWait + '...').show();
    }

    Ext.Ajax.request({
        method: 'POST',
        async: false,
        url: context + '/acquisitionUnitManagerController/getReportUnitContentConfigItemsData',
        success: function (response) {
            if (Ext.getCmp("ReportUnitContentConfigPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitContentConfigPanel_Id").getEl().unmask();
            }
            var result = Ext.JSON.decode(response.responseText);
            
            reportUnitContentConfigJspreadsheetHelper = ReportUnitContentConfigJspreadsheetHelper.createNew("ReportUnitContentConfigDiv_Id");

            var colHeaders = [' ', loginUserLanguageResource.idx, loginUserLanguageResource.dataColumn, loginUserLanguageResource.unit, loginUserLanguageResource.dataSource, loginUserLanguageResource.totalType, loginUserLanguageResource.showLevel, '小数位数', loginUserLanguageResource.reportCurve, '', '', '', ''];
            var columns = [
                { data: 'checked', type: 'radio' },
                { data: 'id' },
                { data: 'showTitle' },
                { data: 'unit' },
                { data: 'dataSource' },
                { data: 'totalType', type: 'dropdown', strict: true, allowInvalid: false, source: [loginUserLanguageResource.maxValue, loginUserLanguageResource.minValue, loginUserLanguageResource.avgValue, loginUserLanguageResource.newestValue, loginUserLanguageResource.oldestValue, loginUserLanguageResource.dailyTotalValue] },
                { data: 'showLevel', type: 'text' },
                { data: 'prec', type: 'text' },
                { data: 'reportCurveConfShowValue' },
                { data: 'reportCurveConf' },
                { data: 'code' },
                { data: 'dataType' },
                { data: 'remark' },
                { data: 'bitIndex' },
                { data: 'title' }
            ];
            
            if (reportType == 0) {
                colHeaders = [' ', loginUserLanguageResource.idx, loginUserLanguageResource.dataColumn, loginUserLanguageResource.unit, loginUserLanguageResource.dataSource, loginUserLanguageResource.totalType, loginUserLanguageResource.showLevel, loginUserLanguageResource.prec, loginUserLanguageResource.reportCurve, '', '', '', ''];
                columns = [
                    { data: 'checked', type: 'radio' },
                    { data: 'id' },
                    { data: 'showTitle' },
                    { data: 'unit' },
                    { data: 'dataSource' },
                    { data: 'totalType', type: 'dropdown', strict: true, allowInvalid: false, source: [loginUserLanguageResource.maxValue, loginUserLanguageResource.minValue, loginUserLanguageResource.avgValue, loginUserLanguageResource.newestValue, loginUserLanguageResource.oldestValue, loginUserLanguageResource.dailyTotalValue] },
                    { data: 'showLevel', type: 'text' },
                    { data: 'prec', type: 'text' },
                    { data: 'reportCurveConfShowValue' },
                    { data: 'reportCurveConf' },
                    { data: 'code' },
                    { data: 'dataType' },
                    { data: 'remark' },
                    { data: 'bitIndex' },
                    { data: 'title' }
                ];
            } else if (reportType == 1) {
                colHeaders = [' ', loginUserLanguageResource.idx, loginUserLanguageResource.dataColumn, loginUserLanguageResource.unit, loginUserLanguageResource.dataSource, loginUserLanguageResource.totalType, loginUserLanguageResource.showLevel, loginUserLanguageResource.prec, loginUserLanguageResource.sumSign, loginUserLanguageResource.averageSign, loginUserLanguageResource.reportCurve, loginUserLanguageResource.curveStatType, '', '', '', ''];
                columns = [
                    { data: 'checked', type: 'radio' },
                    { data: 'id' },
                    { data: 'showTitle' },
                    { data: 'unit' },
                    { data: 'dataSource' },
                    { data: 'totalType', type: 'dropdown', strict: true, allowInvalid: false, source: [loginUserLanguageResource.maxValue, loginUserLanguageResource.minValue, loginUserLanguageResource.avgValue, loginUserLanguageResource.newestValue, loginUserLanguageResource.oldestValue, loginUserLanguageResource.dailyTotalValue] },
                    { data: 'showLevel', type: 'text' },
                    { data: 'prec', type: 'text' },
                    { data: 'sumSign', type: 'checkbox' },
                    { data: 'averageSign', type: 'checkbox' },
                    { data: 'reportCurveConfShowValue' },
                    { data: 'curveStatType', type: 'dropdown', strict: true, allowInvalid: false, source: [loginUserLanguageResource.curveStatType_sum, loginUserLanguageResource.curveStatType_avg] },
                    { data: 'reportCurveConf' },
                    { data: 'code' },
                    { data: 'dataType' },
                    { data: 'remark' },
                    { data: 'bitIndex' },
                    { data: 'title' }
                ];
            } else if (reportType == 2) {
                colHeaders = [' ', loginUserLanguageResource.idx, loginUserLanguageResource.dataColumn, loginUserLanguageResource.unit, loginUserLanguageResource.dataSource, loginUserLanguageResource.totalType, loginUserLanguageResource.showLevel, loginUserLanguageResource.prec, loginUserLanguageResource.reportCurve, '', '', '', ''];
                columns = [
                    { data: 'checked', type: 'radio' },
                    { data: 'id' },
                    { data: 'showTitle' },
                    { data: 'unit' },
                    { data: 'dataSource' },
                    { data: 'totalType', type: 'dropdown', strict: true, allowInvalid: false, source: [loginUserLanguageResource.maxValue, loginUserLanguageResource.minValue, loginUserLanguageResource.avgValue, loginUserLanguageResource.newestValue, loginUserLanguageResource.oldestValue, loginUserLanguageResource.dailyTotalValue] },
                    { data: 'showLevel', type: 'text' },
                    { data: 'prec', type: 'text' },
                    { data: 'reportCurveConfShowValue' },
                    { data: 'reportCurveConf' },
                    { data: 'code' },
                    { data: 'dataType' },
                    { data: 'remark' },
                    { data: 'bitIndex' },
                    { data: 'title' }
                ];
            }

            reportUnitContentConfigJspreadsheetHelper.colHeaders = colHeaders;
            reportUnitContentConfigJspreadsheetHelper.columns = columns;

            reportUnitContentConfigJspreadsheetHelper.hiddenColumns = [9, 10, 11, 12, 13, 14];
            reportUnitContentConfigJspreadsheetHelper.colWidths = [50, 50, 150, 80, 60, 90, 60, 60, 110, 85];

            if (unitClasses == 1) {
                reportUnitContentConfigJspreadsheetHelper.hiddenColumns = [5, 9, 10, 11, 12, 13, 14];
                reportUnitContentConfigJspreadsheetHelper.colWidths = [50, 50, 150, 80, 60, 90, 60, 60, 110, 85];
            } else {
                if (reportType == 0) {
                    reportUnitContentConfigJspreadsheetHelper.hiddenColumns = [9, 10, 11, 12, 13, 14];
                    reportUnitContentConfigJspreadsheetHelper.colWidths = [50, 50, 150, 80, 60, 90, 60, 60, 110, 85];
                } else if (reportType == 1) {
                    reportUnitContentConfigJspreadsheetHelper.hiddenColumns = [12, 13, 14, 15, 16, 17];
                    reportUnitContentConfigJspreadsheetHelper.colWidths = [50, 50, 150, 80, 60, 100, 60, 60, 40, 40, 100, 85];
                } else if (reportType == 2) {
                    reportUnitContentConfigJspreadsheetHelper.hiddenColumns = [9, 10, 11, 12, 13, 14];
                    reportUnitContentConfigJspreadsheetHelper.colWidths = [50, 50, 150, 80, 60, 90, 60, 60, 110, 85];
                }
            }

            reportUnitContentConfigJspreadsheetHelper.createTable(result.totalRoot);

            for (var i = 0; i < result.totalRoot.length; i++) {
                if (result.totalRoot[i].checked) {
                    if (typeof reportUnitContentConfigJspreadsheetHelper.sheet.selectRow === 'function') {
                        reportUnitContentConfigJspreadsheetHelper.sheet.selectRow(i);
                    } else {
                        reportUnitContentConfigJspreadsheetHelper.sheet.updateSelectionFromCoords(0, i, 0, i);
                    }
                    break;
                }
            }
        },
        failure: function () {
            if (Ext.getCmp("ReportUnitContentConfigPanel_Id") != undefined) {
                Ext.getCmp("ReportUnitContentConfigPanel_Id").getEl().unmask();
            }
            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
        },
        params: {
            unitId: unitId, reportType: reportType, calculateType: calculateType,
            unitClasses: unitClasses, row: row, col: col
        }
    });
}

var ReportUnitContentConfigJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.extraData = [];
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            var reportType = parseInt(Ext.getCmp("ReportUnitContentConfig_ReportType").getValue());
	            helper.extraData = data.map(function (row) {
	                return { reportCurveConf: row.reportCurveConf };
	            });
	            
	            return data.map(function (row) {
	                // 处理后台返回的布尔/字符串
	                var sumSignVal = (row.sumSign == 'true' || row.sumSign === true || row.sumSign == 1) ? 1 : 0;
	                var averageSignVal = (row.averageSign == 'true' || row.averageSign === true || row.averageSign == 1) ? 1 : 0;

	                if (reportType == 1) {
	                    // ✅ 区域报表列顺序：多出 求和(8) 求平均(9) 曲线类型(11)
	                    return [
	                        row.checked ? 1 : 0, row.id, row.showTitle, row.unit, row.dataSource,
	                        row.totalType, row.showLevel, row.prec, 
	                        sumSignVal, 
	                        averageSignVal, 
	                        row.reportCurveConfShowValue, 
	                        row.curveStatType, 
	                        row.reportCurveConf, row.code, row.dataType, 
	                        row.remark, row.bitIndex, row.title
	                    ];
	                } else {
	                    // ✅ 单井/班报表列顺序：求和、求平均、曲线类型放入隐藏列
	                    return [
	                        row.checked ? 1 : 0, row.id, row.showTitle, row.unit, row.dataSource,
	                        row.totalType, row.showLevel, row.prec, 
	                        row.reportCurveConfShowValue, 
	                        sumSignVal, averageSignVal, row.curveStatType, 
	                        row.reportCurveConf, row.code, row.dataType, 
	                        row.remark, row.bitIndex, row.title
	                    ];
	                }
	            });
	        };

	        helper.getData = function () {
	            if (!helper.sheet) return [];
	            var reportType = parseInt(Ext.getCmp("ReportUnitContentConfig_ReportType").getValue());
	            return helper.sheet.getData().map(function (row, i) {
	                var extra = helper.extraData[i] || {};
	                if (reportType == 1) {
	                    return [
	                        row[0] == 1 || row[0] === true, row[1], row[2], row[3], row[4],
	                        row[5], row[6], row[7], 
	                        row[8] == 1 || row[8] === true, 
	                        row[9] == 1 || row[9] === true, 
	                        row[10], row[11], row[12],
	                        row[13], row[14], row[15], row[16], row[17], extra.reportCurveConf
	                    ];
	                } else {
	                    return [
	                        row[0] == 1 || row[0] === true, row[1], row[2], row[3], row[4],
	                        row[5], row[6], row[7], 
	                        row[8], 
	                        row[9] == 1 || row[9] === true, 
	                        row[10] == 1 || row[10] === true, 
	                        row[11], row[12],
	                        row[13], row[14], row[15], row[16], row[17], extra.reportCurveConf
	                    ];
	                }
	            });
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < helper.sheet.options.columns.length; c++) {
	                        if (helper.sheet.options.columns[c].type === 'hidden') continue;
	                        var el = helper.sheet.getCell(c, r);
	                        if (el) el.style.setProperty('color', '#000000', 'important');
	                    }
	                }
	            }, 100);
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var cols = instance.options.columns;
	                var visibleCols = [];
	                var totalBaseWidth = 0;
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i].type !== 'hidden') {
	                        var w = cols[i].width || 100;
	                        visibleCols.push({ index: i, width: w });
	                        totalBaseWidth += w;
	                    }
	                }
	                var availableWidth = containerWidth - 5;
	                if (totalBaseWidth > 0 && availableWidth > totalBaseWidth) {
	                    var ratio = availableWidth / totalBaseWidth;
	                    for (var j = 0; j < visibleCols.length; j++) {
	                        instance.setWidth(visibleCols[j].index, Math.floor(visibleCols[j].width * ratio));
	                    }
	                }
	            }, 50);
	        };

	        helper.curveRenderer = function (td, value, x, y) {
	            if (value && value.split(';').length == 3) {
	                var arr = value.split(';');
	                td.style.backgroundColor = '#' + arr[2];
	            }
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);

	            var reportType = parseInt(Ext.getCmp("ReportUnitContentConfig_ReportType").getValue());
	            var curveColIndex = (reportType == 1) ? 10 : 8;
	            var columns = [];

	            if (reportType == 0 || reportType == 2) {
	                columns = [
	                    { type: 'radio', title: ' ', width: 50 }, 
	                    { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true }, 
	                    { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true }, 
	                    { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true }, 
	                    { type: 'text', title: loginUserLanguageResource.dataSource, width: 60, readOnly: true }, 
	                    { type: 'dropdown', title: loginUserLanguageResource.totalType, width: 90, source: [loginUserLanguageResource.maxValue, loginUserLanguageResource.minValue, loginUserLanguageResource.avgValue, loginUserLanguageResource.newestValue, loginUserLanguageResource.oldestValue, loginUserLanguageResource.dailyTotalValue] }, 
	                    { type: 'text', title: loginUserLanguageResource.showLevel, width: 60 }, 
	                    { type: 'text', title: loginUserLanguageResource.prec, width: 60 }, 
	                    { type: 'text', title: loginUserLanguageResource.reportCurve, width: 110 },
	                    { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 },
	                    { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 },
	                    { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 }
	                ];
	            } else if (reportType == 1) {
	                columns = [
	                    { type: 'radio', title: ' ', width: 50 }, 
	                    { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true }, 
	                    { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true }, 
	                    { type: 'text', title: loginUserLanguageResource.unit, width: 80, readOnly: true }, 
	                    { type: 'text', title: loginUserLanguageResource.dataSource, width: 60, readOnly: true }, 
	                    { type: 'dropdown', title: loginUserLanguageResource.totalType, width: 100, source: [loginUserLanguageResource.maxValue, loginUserLanguageResource.minValue, loginUserLanguageResource.avgValue, loginUserLanguageResource.newestValue, loginUserLanguageResource.oldestValue, loginUserLanguageResource.dailyTotalValue] }, 
	                    { type: 'text', title: loginUserLanguageResource.showLevel, width: 60 }, 
	                    { type: 'text', title: loginUserLanguageResource.prec, width: 60 }, 
	                    { type: 'checkbox', title: loginUserLanguageResource.sumSign, width: 40 }, 
	                    { type: 'checkbox', title: loginUserLanguageResource.averageSign, width: 40 }, 
	                    { type: 'text', title: loginUserLanguageResource.reportCurve, width: 100 },
	                    { type: 'dropdown', title: loginUserLanguageResource.curveStatType, width: 85, source: [loginUserLanguageResource.curveStatType_sum, loginUserLanguageResource.curveStatType_avg] },
	                    { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 },
	                    { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 }, { type: 'hidden', width: 85 }
	                ];
	            }

	            columns[curveColIndex].render = helper.curveRenderer;

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableWidth: '100%',
	                contextMenu: false,
	                
	                oneditionstart: function (worksheet, cell, x, y) {
	                    x = parseInt(x); y = parseInt(y);
	                    
	                    var editFlag = parseInt(Ext.getCmp("ProtocolConfigModuleEditFlag").getValue());
	                    if (editFlag !== 1) return false;
	                    
	                    var reportUnitTreeSelectedRow = Ext.getCmp("ModbusProtocolReportUnitConfigSelectRow_Id").getValue();
	                    if (reportUnitTreeSelectedRow == '') return false;
	                    
	                    var selectedItem = Ext.getCmp("ModbusProtocolReportUnitConfigTreeGridPanel_Id").getStore().getAt(reportUnitTreeSelectedRow);
	                    if (!selectedItem || selectedItem.data.classes == 0) return false;
	                    
	                    if (x >= 1 && x <= 4) return false;

	                    var rowData = worksheet.getData()[y];
	                    var checked = rowData[0] == 1 || rowData[0] === true || rowData[0] === '1';
	                    if (!checked && x !== 0) return false;

	                    if (x === curveColIndex && checked) {
	                        var selectedTableType = (reportType == 1) ? 22 : (reportType == 2 ? 23 : 21);
	                        
	                        setTimeout(function() {
	                            try {
	                                var CurveConfigWindow = Ext.create("AP.view.acquisitionUnit.CurveConfigWindow");
	                                Ext.getCmp("curveConfigSelectedTableType_Id").setValue(selectedTableType);
	                                Ext.getCmp("curveConfigSelectedRow_Id").setValue(y);
	                                Ext.getCmp("curveConfigSelectedCol_Id").setValue(x);
	                                
	                                CurveConfigWindow.show();
	                                CurveConfigWindow.toFront();

	                                var curveConfig = helper.extraData[y] ? helper.extraData[y].reportCurveConf : null;
	                                var value = 'ff0000';
	                                
	                                if (isNotVal(curveConfig)) {
	                                    Ext.getCmp("curveConfigSort_Id").setValue(curveConfig.sort);
	                                    Ext.getCmp("curveConfigLineWidth_Id").setValue(curveConfig.lineWidth);
	                                    Ext.getCmp("curveConfigDashStyleComb_Id").setValue(curveConfig.dashStyle);
	                                    Ext.getCmp("curveConfigYAxisOppositeComb_Id").setValue(curveConfig.yAxisOpposite);
	                                    Ext.getCmp('curveConfigColor_id').setValue(curveConfig.color);
	                                    if (Ext.getCmp('curveConfigColor_id').inputEl) {
	                                        Ext.getCmp('curveConfigColor_id').inputEl.applyStyles({ background: '#' + curveConfig.color });
	                                    }
	                                } else {
	                                    Ext.getCmp('curveConfigColor_id').setValue(value);
	                                    if (Ext.getCmp('curveConfigColor_id').inputEl) {
	                                        Ext.getCmp('curveConfigColor_id').inputEl.applyStyles({ background: '#' + value });
	                                    }
	                                }
	                            } catch (e) {
	                                console.error("打开曲线配置窗口失败:", e);
	                            }
	                        }, 10);

	                        return false; 
	                    }
	                },

	                onchange: function (instance, cell, x, y, value, oldValue) {
	                    x = parseInt(x); y = parseInt(y);
	                    
	                    var leftRow = parseInt(Ext.getCmp("ReportUnitContentConfig_SelectedRow").getValue());
	                    if (isNaN(leftRow) || leftRow < 0) return;

	                    if (x === 0 && (value == 1 || value === true || value === '1')) {
	                        var allData = instance.getData();
	                        for (var i = 0; i < allData.length; i++) {
	                            if (i !== y && (allData[i][0] == 1 || allData[i][0] === true || allData[i][0] === '1')) {
	                                instance.setValueFromCoords(0, i, 0, true); 
	                            }
	                        }
	                    }

	                    var rowData = instance.getData()[y];
	                    var isChecked = rowData[0] == 1 || rowData[0] === true || rowData[0] === '1';

	                    if (reportUnitContentConfigColInfoJspreadsheetHelper) {
	                        if (x === 0) {
	                            if (isChecked) {
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemName', rowData[17]);
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'unit', rowData[3]);
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'dataSource', rowData[4]);
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'totalType', rowData[5]);
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'showLevel', rowData[6]);
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'prec', rowData[7]);
	                                
	                                if (reportType == 1) {
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'sumSign', rowData[8] == 1 || rowData[8] === true);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'averageSign', rowData[9] == 1 || rowData[9] === true);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConfShowValue', rowData[10]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'curveStatType', rowData[11]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConf', rowData[12]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'dataType', rowData[14]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemCode', rowData[13]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'remark', rowData[15]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemBitIndex', rowData[16]);
	                                } else {
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConfShowValue', rowData[8]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'dataType', rowData[14]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemCode', rowData[13]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'remark', rowData[15]);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemBitIndex', rowData[16]);
	                                    // 单井报表默认无求和/求平均
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'sumSign', null);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'averageSign', null);
	                                    reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'curveStatType', null);
	                                }
	                            } else {
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemName', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'unit', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'dataSource', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'totalType', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'showLevel', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'prec', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConfShowValue', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConf', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'dataType', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemCode', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'remark', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'itemBitIndex', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'sumSign', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'averageSign', '');
	                                reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'curveStatType', '');
	                            }
	                        } else if (isChecked) {
	                            if (x === 5) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'totalType', value);
	                            else if (x === 6) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'showLevel', value);
	                            else if (x === 7) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'prec', value);
	                            else if (reportType == 1) {
	                                if (x === 8) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'sumSign', value == 1 || value === true);
	                                else if (x === 9) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'averageSign', value == 1 || value === true);
	                                else if (x === 10) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConfShowValue', value);
	                                else if (x === 11) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'curveStatType', value);
	                                else if (x === 12) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConf', value);
	                            } else {
	                                if (x === 8) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConfShowValue', value);
	                                else if (x === 12) reportUnitContentConfigColInfoJspreadsheetHelper.setDataAtRowProp(leftRow, 'reportCurveConf', value);
	                            }
	                        }

	                        setTimeout(function() { 
	                            reportUnitContentConfigColInfoJspreadsheetHelper.updateStyle(leftRow); 
	                        }, 100);
	                    }
	                },
	                
	                worksheets: [{
	                    columnResize: true,
	                    data: helper.to2DArray(data),
	                    columns: columns,
	                    cells: function (cell, col, row, prop) {
	                        if (col >= 1 && col <= 4) return { readOnly: true };
	                        return {};
	                    }
	                }],
	                
	                onload: function () {
	                    helper.applyReadOnlyStyles();
	                }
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

var ReportUnitContentConfigColInfoJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.divid = divid;
	        helper.sheet = null;
	        helper.rawData = [];
	        helper.extraData = []; 
	        helper._resizeTimer = null;

	        helper.to2DArray = function (data) {
	            // 左侧表只展示前 3 列，但全量数据保存在 extraData 中
	            helper.extraData = data.map(function (row) {
	                return {
	                    id: row.id, headerName: row.headerName, itemName: row.itemName, unit: row.unit, dataSource: row.dataSource,
	                    totalType: row.totalType, showLevel: row.showLevel, sort: row.sort, prec: row.prec, sumSign: row.sumSign,
	                    averageSign: row.averageSign, reportCurveConfShowValue: row.reportCurveConfShowValue, 
	                    reportCurveConf: row.reportCurveConf, curveStatType: row.curveStatType, dataType: row.dataType, 
	                    itemCode: row.itemCode, remark: row.remark, itemBitIndex: row.itemBitIndex
	                };
	            });
	            return helper.extraData.map(function (row) {
	                return [row.id, row.headerName, row.itemName];
	            });
	        };
	        
	        // 返回 19 列的完整二维数组，供保存使用
	        helper.getData = function () {
	            return helper.extraData.map(function (row) {
	                return [
	                    row.id, row.headerName, row.itemName, row.unit, row.dataSource,
	                    row.totalType, row.showLevel, row.sort, row.prec, row.sumSign,
	                    row.averageSign, row.reportCurveConfShowValue, row.reportCurveConf, row.curveStatType,
	                    row.dataType, row.itemCode, row.remark, 0, row.itemBitIndex // 第17项是 dataChange，固定填0或不填，看后端要求
	                ];
	            });
	        };

	        // ✅ 接收右侧表的数据覆盖，同时刷新左侧界面文字
	        helper.setDataAtRowProp = function (row, prop, value) {
	            if (helper.extraData[row]) {
	                helper.extraData[row][prop] = value;
	                
	                // 如果覆盖的是字段名称(itemName)，界面第 3 列（索引 2）需要同步刷新
	                if (prop === 'itemName' && helper.sheet) {
	                    helper.sheet.setValueFromCoords(2, row, value, true);
	                }
	            }
	        };

	        // ✅ 纯内存比对
	        helper.rowDataChange = function (row) {
	            if (!helper.extraData[row] || !helper.rawData[row]) return false;
	            var current = helper.extraData[row];
	            var raw = helper.rawData[row];
	            var reportType = parseInt(Ext.getCmp("ReportUnitContentConfig_ReportType").getValue());
	            
	            var currCurve = current.reportCurveConf ? (typeof current.reportCurveConf === 'string' ? current.reportCurveConf : JSON.stringify(current.reportCurveConf)) : '';
	            var rawCurve = raw.reportCurveConf ? (typeof raw.reportCurveConf === 'string' ? raw.reportCurveConf : JSON.stringify(raw.reportCurveConf)) : '';

	            if (reportType == 0 || reportType == 2) {
	                return (!isEquals(current.itemName, raw.itemName) || !isEquals(current.totalType, raw.totalType) || 
	                        !isEquals(current.showLevel, raw.showLevel) || !isEquals(current.prec, raw.prec) || 
	                        !isEquals(current.reportCurveConfShowValue, raw.reportCurveConfShowValue) || !isEquals(currCurve, rawCurve) || 
	                        !isEquals(current.dataType, raw.dataType) || !isEquals(current.itemCode, raw.itemCode) || 
	                        !isEquals(current.itemBitIndex, raw.itemBitIndex));
	            } else if (reportType == 1) {
	                return (!isEquals(current.itemName, raw.itemName) || !isEquals(current.totalType, raw.totalType) || 
	                        !isEquals(current.showLevel, raw.showLevel) || !isEquals(current.prec, raw.prec) || 
	                        current.sumSign != raw.sumSign || current.averageSign != raw.averageSign || 
	                        !isEquals(current.reportCurveConfShowValue, raw.reportCurveConfShowValue) || !isEquals(currCurve, rawCurve) || 
	                        !isEquals(current.curveStatType, raw.curveStatType) || !isEquals(current.dataType, raw.dataType) || 
	                        !isEquals(current.itemCode, raw.itemCode) || !isEquals(current.itemBitIndex, raw.itemBitIndex));
	            }
	            return false;
	        };

	        helper.updateStyle = function (row) {
	            if (!helper.sheet) return;
	            var isChanged = helper.rowDataChange(row);
	            var cell = helper.sheet.getCell(2, row); // 第2列：字段名称
	            if (cell) {
	                cell.style.setProperty('background-color', isChanged ? 'rgb(255, 76, 66)' : 'rgb(255, 255, 255)', 'important');
	            }
	        };

	        helper.applyReadOnlyStyles = function () {
	            setTimeout(function () {
	                if (!helper.sheet) return;
	                var d = helper.sheet.getData();
	                for (var r = 0; r < d.length; r++) {
	                    for (var c = 0; c < 3; c++) {
	                        var el = helper.sheet.getCell(c, r);
	                        if (el) el.style.setProperty('color', '#000000', 'important'); 
	                    }
	                }
	            }, 50);
	        };

	        helper.resizeColumnsToFit = function (instance, containerWidth) {
	            if (!instance || !containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                var availableWidth = containerWidth - 50 - 5;
	                if (availableWidth > 0) {
	                    var avg = Math.floor(availableWidth / 2);
	                    instance.setWidth(0, 50);
	                    instance.setWidth(1, avg);
	                    instance.setWidth(2, avg);
	                }
	            }, 50);
	        };

	        helper.createTable = function (data) {
	            $('#' + helper.divid).empty();
	            var element = document.getElementById(helper.divid);

	            var cols = [
	                { type: 'text', title: loginUserLanguageResource.idx, width: 50, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.fiedName, width: 150, readOnly: true },
	                { type: 'text', title: loginUserLanguageResource.dataColumn, width: 150, readOnly: true }
	            ];

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true, tableWidth: '100%',
	                contextMenu: false,
	                onselection: function (instance, x1, y1, x2, y2, origin) {
	                    if (y1 >= 0) {
	                        var startRow = Math.min(y1, y2);
	                        Ext.getCmp("ReportUnitContentConfig_SelectedRow").setValue(startRow);
	                        CreateReportUnitContentConfigTable();
	                    }
	                },
	                worksheets: [{
	                    columnResize: true,
	                    data: helper.to2DArray(data),
	                    columns: cols,
	                    cells: function(cell, col, row, prop) {
	                        cell.style.setProperty('color', '#000000', 'important');
	                        return { readOnly: true };
	                    }
	                }]
	            });
	            helper.sheet = worksheets[0];
	            if (helper.sheet && typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();

	            setTimeout(function () {
	                for (var r = 0; r < data.length; r++) {
	                    helper.updateStyle(r);
	                }
	            }, 50);
	            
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

	function CreateReportUnitContentConfigColInfoTable() {
	    if (reportUnitContentConfigColInfoJspreadsheetHelper != null) {
	        reportUnitContentConfigColInfoJspreadsheetHelper.destroy();
	        reportUnitContentConfigColInfoJspreadsheetHelper = null;
	    }
	    
	    var calculateType = Ext.getCmp("ReportUnitContentConfig_CalculateType").getValue();
	    var reportType = Ext.getCmp("ReportUnitContentConfig_ReportType").getValue();
	    var unitId = Ext.getCmp("ReportUnitContentConfig_UnitId").getValue();
	    var classes = Ext.getCmp("ReportUnitContentConfig_Classes").getValue();
	    var unitClasses = Ext.getCmp("ReportUnitContentConfig_UnitClasses").getValue();
	    var templateCode = Ext.getCmp("ReportUnitContentConfig_TemplateCode").getValue();
	    var row = Ext.getCmp("ReportUnitContentConfig_SelectedRow").getValue();
	    
	    Ext.Ajax.request({
	        method: 'POST',
	        url: context + '/acquisitionUnitManagerController/getReportUnitTotalCalItemsConfigData',
	        success: function (response) {
	            var result = Ext.JSON.decode(response.responseText);
	            
	            reportUnitContentConfigColInfoJspreadsheetHelper = ReportUnitContentConfigColInfoJspreadsheetHelper.createNew("ReportUnitContentConfigColInfoDiv_Id");
	            reportUnitContentConfigColInfoJspreadsheetHelper.rawData = result.rawData;
	            reportUnitContentConfigColInfoJspreadsheetHelper.createTable(result.totalRoot);
	            
	            var targetRow = parseInt(row);
	            if (targetRow >= 0) {
	                reportUnitContentConfigColInfoJspreadsheetHelper.sheet.updateSelectionFromCoords(0, targetRow, 0, targetRow);
	            }
	        },
	        failure: function () {
	            Ext.MessageBox.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
	        },
	        params: {
	            calculateType: calculateType, reportType: reportType, unitId: unitId,
	            templateCode: templateCode, classes: classes, unitClasses: unitClasses, row: row
	        }
	    });
	}

function grantReportUnitContentItemsPermission(unitId, reportType, calculateType, sort, unitClasses, itemsConfigData) {
    var addUrl = context + '/acquisitionUnitManagerController/grantReportUnitContentItemsPermission';
    var saveData = {};
    saveData.itemList = [];
    Ext.MessageBox.msgButtons['ok'].text = "<img style=\"border:0;position:absolute;right:50px;top:1px;\" src=\'" + context + "/images/zh_CN/accept.png'/>&nbsp;&nbsp;&nbsp;" + loginUserLanguageResource.confirm;
    if (!isNotVal(unitId)) {
        return false
    }
    Ext.Array.each(itemsConfigData, function (name, index, countriesItSelf) {
        if (reportUnitContentConfigColInfoJspreadsheetHelper.rowDataChange(index)) {
            var item = {};
            item.matrix = '0,0,0';
            if (reportType == 0) {
                item.itemName = itemsConfigData[index][2];
                item.totalType = 0;
                item.dataSource = itemsConfigData[index][4];
                item.itemShowLevel = itemsConfigData[index][6];
                item.itemSort = index + 1;
                
                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(itemsConfigData[index][11]) && isNotVal(itemsConfigData[index][12])) {
                    reportCurveConfig = itemsConfigData[index][12];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }
                
                item.reportCurveConf = reportCurveConfigStr;
                
                item.itemCode = itemsConfigData[index][15];
                item.dataType = itemsConfigData[index][14];
                
                if (item.dataType == 2) {
                    item.itemPrec = itemsConfigData[index][8];
                    if (unitClasses == 1) {
                        item.totalType = 4;
                    } else {
                        if (itemsConfigData[index][5] == loginUserLanguageResource.maxValue) {
                            item.totalType = 1;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.minValue) {
                            item.totalType = 2;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.avgValue) {
                            item.totalType = 3;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.newestValue) {
                            item.totalType = 4;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.oldestValue) {
                            item.totalType = 5;
                        } else if (itemsConfigData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                            item.totalType = 6;
                        }
                    }
                }
            } else if (reportType == 2) {
                item.itemName = itemsConfigData[index][2];
                item.totalType = 0;
                item.dataSource = itemsConfigData[index][4];
                item.itemShowLevel = itemsConfigData[index][6];
                item.itemSort = index + 1;
                
                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(itemsConfigData[index][11]) && isNotVal(itemsConfigData[index][12])) {
                    reportCurveConfig = itemsConfigData[index][12];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }
                
                item.reportCurveConf = reportCurveConfigStr;
                
                item.itemCode = itemsConfigData[index][15];
                item.dataType = itemsConfigData[index][14];
                
                if (item.dataType == 2) {
                    item.itemPrec = itemsConfigData[index][8];
                    if (itemsConfigData[index][5] == loginUserLanguageResource.maxValue) {
                        item.totalType = 1;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.minValue) {
                        item.totalType = 2;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.avgValue) {
                        item.totalType = 3;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.newestValue) {
                        item.totalType = 4;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.oldestValue) {
                        item.totalType = 5;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                        item.totalType = 6;
                    }
                }
            } else if (reportType == 1) {
                item.itemName = itemsConfigData[index][2];
                item.totalType = 0;
                item.dataSource = itemsConfigData[index][4];
                item.itemShowLevel = itemsConfigData[index][6];
                item.itemSort = index + 1;
                item.sumSign = '0';
                if ((itemsConfigData[index][9] + '') === 'true') {
                    item.sumSign = '1';
                }
                item.averageSign = '0';
                if ((itemsConfigData[index][10] + '') === 'true') {
                    item.averageSign = '1';
                }
                var reportCurveConfig = null;
                var reportCurveConfigStr = "";
                if (isNotVal(itemsConfigData[index][11]) && isNotVal(itemsConfigData[index][12])) {
                    reportCurveConfig = itemsConfigData[index][12];
                    reportCurveConfigStr = JSON.stringify(reportCurveConfig);
                }
                
                item.reportCurveConf = reportCurveConfigStr;
                
                item.curveStatType = itemsConfigData[index][13];
                if (item.curveStatType == loginUserLanguageResource.curveStatType_sum) {
                    item.curveStatType = '1';
                } else if (item.curveStatType == loginUserLanguageResource.curveStatType_avg) {
                    item.curveStatType = '2';
                } else if (item.curveStatType == loginUserLanguageResource.curveStatType_max) {
                    item.curveStatType = '3';
                } else if (item.curveStatType == loginUserLanguageResource.curveStatType_min) {
                    item.curveStatType = '4';
                }
                
                item.dataType = itemsConfigData[index][14] + "";
                item.itemCode = itemsConfigData[index][15];
                
                if (item.dataType == 2) {
                    item.itemPrec = itemsConfigData[index][8];
                    if (itemsConfigData[index][5] == loginUserLanguageResource.maxValue) {
                        item.totalType = 1;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.minValue) {
                        item.totalType = 2;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.avgValue) {
                        item.totalType = 3;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.newestValue) {
                        item.totalType = 4;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.oldestValue) {
                        item.totalType = 5;
                    } else if (itemsConfigData[index][5] == loginUserLanguageResource.dailyTotalValue) {
                        item.totalType = 6;
                    }
                }
            }
            saveData.itemList.push(item);
        }
    });
    if (saveData.itemList.length > 0) {
        Ext.Ajax.request({
            url: addUrl,
            method: "POST",
            params: {
                unitId: unitId,
                reportType: reportType,
                calculateType: calculateType,
                sort: sort,
                saveData: JSON.stringify(saveData)
            },
            success: function (response) {
                var result = Ext.JSON.decode(response.responseText);
                
                if (result.msg == true) {
                    Ext.Msg.alert(
                        loginUserLanguageResource.tip,
                        loginUserLanguageResource.savedSuccessfully,
                        function () {
                            CreateReportUnitContentConfigColInfoTable();
                            CreateReportUnitContentConfigTable();

                            if (unitClasses == 1) {
                                CreateHydrologicalWellDailyReportConfigItemsInfoTable();
                            } else if (unitClasses == 2) {
                                CreateClasses2ReportContentInfoTable();
                            } else {
                                if (reportType == 0) {
                                    CreateSingleWellRangeReportTotalItemsInfoTable();
                                } else if (reportType == 1) {
                                    CreateproductionReportTotalItemsInfoTable();
                                } else if (reportType == 2) {
                                    CreateSingleWellDailyReportTotalItemsInfoTable();
                                }
                            }
                        }
                    );
                }
                if (result.msg == false) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>SORRY！" + loginUserLanguageResource.saveFailed + "</font>");
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + " </font>】:" + loginUserLanguageResource.contactAdmin);
            }
        });
    } else {
        Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
    }
    
    return false;
}