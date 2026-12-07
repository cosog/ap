Ext.define("AP.view.acquisitionUnit.ModbusProtocolReportUnitClasses1ConfigInfoView", {
    extend: 'Ext.panel.Panel',
    alias: 'widget.modbusProtocolReportUnitClasses1ConfigInfoView',
    layout: 'fit',
    iframe: true,
    border: false,
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
        	items:[{
        		layout: "border",
        		items:[{
                    region: 'center',
                    title: loginUserLanguageResource.reportTemplate,
                    id: 'ReportUnitClasses1TemplateTableInfoPanel_Id',
                    layout: 'fit',
                    border: false,
                    autoScroll: true,
                    scrollable: true,
                    html: '<div class="ReportUnitClasses1TemplateTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ReportUnitClasses1TemplateTableInfoDiv_id"></div></div>',
                    listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if (hydrologicalWellDailyReportTemplateJspreadsheetHelper
                                    && hydrologicalWellDailyReportTemplateJspreadsheetHelper.sheet) {
                                    hydrologicalWellDailyReportTemplateJspreadsheetHelper.resize(
                                        hydrologicalWellDailyReportTemplateJspreadsheetHelper.sheet, width);
                                }
                        }
                    }
            	}, {
                    region: 'south',
                    height: '50%',
                    title: loginUserLanguageResource.reportContentConfig,
                    collapsible: true,
                    split: true,
                    layout: 'fit',
                    border: false,
                    autoScroll: true,
                    scrollable: true,
                    id: "ReportUnitClasses1ContentConfigTableInfoPanel_Id",
                    layout: 'fit',
                    html: '<div class="ReportUnitClasses1ContentConfigTableInfoContainer" style="width:100%;height:100%;"><div class="con" id="ReportUnitClasses1ContentConfigTableInfoDiv_id"></div></div>',
                    listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if (hydrologicalWellDailyReportContentJspreadsheetHelper
                                    && hydrologicalWellDailyReportContentJspreadsheetHelper.sheet) {
                                    hydrologicalWellDailyReportContentJspreadsheetHelper.resizeColumnsToFit(
                                        hydrologicalWellDailyReportContentJspreadsheetHelper.sheet, width);
                                }
                        }
                    }
            	}]
        	}],
        	listeners: {
    			beforeclose: function ( panel, eOpts) {
    				
    			},
    			afterrender: function ( panel, eOpts) {
    				
    			}
    		}
        });
        me.callParent(arguments);
    }
});