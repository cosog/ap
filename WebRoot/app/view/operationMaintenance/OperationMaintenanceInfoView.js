var loginUserOperationMaintenanceModuleRight=getRoleModuleRight('OperationMaintenance');
var lowerComputerProgramUpgradeJspreadsheetHelper = null;
Ext.define("AP.view.operationMaintenance.OperationMaintenanceInfoView", {
    extend: 'Ext.panel.Panel',
    alias: 'widget.moduleInfoView',
    layout: 'fit',
    iframe: true,
    border: false,
//    bodyStyle: 'background-color:#ffffff;',
    initComponent: function () {
        var me = this;
        
        var languageComboxStore = new Ext.data.SimpleStore({
            fields: [{
                name: "boxkey",
                type: "string"
            }, {
                name: "boxval",
                type: "string"
            }],
            proxy: {
                url: context + '/userManagerController/loadLanguageNameList',
                type: "ajax",
                actionMethods: {
                    read: 'POST'
                },
                reader: {
                    type: 'json'
                }
            },
            autoLoad: false
        });
        
        
        var languageCombox = Ext.create(
                'Ext.form.field.ComboBox', {
                    fieldLabel: loginUserLanguageResource.loginInterfaceLanguage,
                    id: 'operationMaintenance_LogonLanguageCombox_Id',
                    anchor: '100%',
                    value: '',
                    name:'operationMaintenance.loginLanguage',
                    store: languageComboxStore,
                    emptyText: '--'+loginUserLanguageResource.selectLanguage+'--',
                    blankText: '--'+loginUserLanguageResource.selectLanguage+'--',
                    typeAhead: true,
                    allowBlank: false,
                    blankText: loginUserLanguageResource.required,
                    triggerAction: 'all',
                    displayField: "boxval",
                    valueField: "boxkey",
                    listeners: {
                        select: function () {
                        	
                        }
                    }
                });
        
        var deviceListCombStore = new Ext.data.JsonStore({
            pageSize: defaultWellComboxSize,
            fields: [{
                name: "boxkey",
                type: "string"
            }, {
                name: "boxval",
                type: "string"
            }],
            proxy: {
                url: context + '/wellInformationManagerController/loadWellComboxList',
                type: "ajax",
                actionMethods: {
                    read: 'POST'
                },
                reader: {
                    type: 'json',
                    rootProperty: 'list',
                    totalProperty: 'totals'
                }
            },
            autoLoad: true,
            listeners: {
                beforeload: function (store, options) {
                    var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
                    var deviceName='';
                    if(isNotVal(Ext.getCmp('lowerComputerProgramUpgradeDeviceListComb_Id'))){
                    	deviceName = Ext.getCmp('lowerComputerProgramUpgradeDeviceListComb_Id').getValue();
                    }
                    var new_params = {
                        orgId: leftOrg_Id,
                        deviceName: deviceName
                    };
                    Ext.apply(store.proxy.extraParams, new_params);
                }
            }
        });

        var deviceListDeviceCombo = Ext.create(
            'Ext.form.field.ComboBox', {
                fieldLabel: loginUserLanguageResource.deviceName,
                id: "lowerComputerProgramUpgradeDeviceListComb_Id",
                labelWidth: getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage),
                width: (getLabelWidth(loginUserLanguageResource.deviceName,loginUserLanguage)+110),
                labelAlign: 'left',
                queryMode: 'remote',
                typeAhead: true,
                store: deviceListCombStore,
                autoSelect: false,
                editable: true,
                triggerAction: 'all',
                displayField: "boxval",
                valueField: "boxkey",
                pageSize: comboxPagingStatus,
                minChars: 0,
                emptyText: '--'+loginUserLanguageResource.all+'--',
                blankText: '--'+loginUserLanguageResource.all+'--',
                listeners: {
                    expand: function (sm, selections) {
                    	deviceListDeviceCombo.getStore().loadPage(1); // 加载井下拉框的store
                    },
                    select: function (combo, record, index) {
                    	loadLowerComputerProgramUpgradeDeviceList();
                    }
                }
            });
        
        Ext.apply(me, {
        	items:[{
        		xtype: 'tabpanel',
        		id:"OperationMaintenanceTabPanel_Id",
        		activeTab: 0,
        		border: false,
        		tabPosition: 'top',
        		items:[{
        			title: loginUserLanguageResource.automatedOperationsManagement,
        			id:'OperationMaintenanceBasicInfoPanel_Id',
    				iconCls: 'check3',
    				layout: 'border',
    				bodyStyle: 'background-color:#ffffff;',
    				tbar: [{
                        xtype: 'button',
                        name: 'RoleNameBtn_Id',
                        text: loginUserLanguageResource.refresh,
                        iconCls: 'note-refresh',
                        handler: function () {
                        	loadOemOperationConfigInfo();
                        }
            		},'->',{
    	                xtype: 'button',
    	                text: loginUserLanguageResource.save,
    	                disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
    	                iconCls: 'save',
    	                hidden:false,
    	                handler: function (v, o) {
				        	var OperationMaintenanceBasicInfoSubForm = Ext.getCmp("OperationMaintenanceBasicInfoPanel_Id").down('form');
				        	if (OperationMaintenanceBasicInfoSubForm.isValid()) {
				        		var configFile={};
				        		configFile.others={};
				        		configFile.others.loginLanguage=Ext.getCmp('operationMaintenance_LogonLanguageCombox_Id').getValue();
				        		configFile.others.showLogo=Ext.getCmp('operationMaintenance_showLogo_Id').getValue();
				        		configFile.others.printLog=Ext.getCmp('operationMaintenance_printLog_Id').getValue();
				        		configFile.others.printAdLog=Ext.getCmp('operationMaintenance_printAdLog_Id').getValue();
				        		configFile.others.printExceptionLog=Ext.getCmp('operationMaintenance_printExceptionLog_Id').getValue();
				        		configFile.others.timeEfficiencyUnit=Ext.getCmp('operationMaintenance_timeEfficiencyUnit1_Id').getValue()?1:2;
				        		configFile.others.resourceMonitoringSaveData=Ext.getCmp('operationMaintenance_resourceMonitoringSaveData_Id').getValue();
				        		configFile.others.exportLimit=Ext.getCmp('operationMaintenance_exportLimit_Id').getValue();
				        		configFile.others.simulateAcqEnable=Ext.getCmp('operationMaintenance_simulateAcqEnable_Id').getValue();
				        		configFile.others.sendCycle=Ext.getCmp('operationMaintenance_sendCycle_Id').getValue();
				        		
				        		configFile.databaseMaintenance={};
				        		configFile.databaseMaintenance.cycle=Ext.getCmp('operationMaintenance_databaseMaintenanceCycle_Id').getValue();
				        		configFile.databaseMaintenance.startTime=Ext.getCmp('operationMaintenance_databaseMaintenanceStartTime_Id').getValue();
				        		configFile.databaseMaintenance.endTime=Ext.getCmp('operationMaintenance_databaseMaintenanceEndTime_Id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig={};
				        		configFile.databaseMaintenance.tableConfig.acqdata_hist={};
				        		configFile.databaseMaintenance.tableConfig.acqdata_hist.enabled=Ext.getCmp('operationMaintenance_acqdata_hist_enabled_Id').getValue();
				        		configFile.databaseMaintenance.tableConfig.acqdata_hist.retentionTime=Ext.getCmp('operationMaintenance_acqdata_hist_retentionTime_Id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig.acqrawdata={};
				        		configFile.databaseMaintenance.tableConfig.acqrawdata.enabled=Ext.getCmp('operationMaintenance_acqrawdata_enabled_id').getValue();
				        		configFile.databaseMaintenance.tableConfig.acqrawdata.retentionTime=Ext.getCmp('operationMaintenance_acqrawdata_retentionTime_id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig.alarminfo_hist={}
				        		configFile.databaseMaintenance.tableConfig.alarminfo_hist.enabled=Ext.getCmp('operationMaintenance_alarminfo_hist_enabled_id').getValue();
				        		configFile.databaseMaintenance.tableConfig.alarminfo_hist.retentionTime=Ext.getCmp('operationMaintenance_alarminfo_hist_retentionTime_id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig.dailytotalcalculate_hist={};
				        		configFile.databaseMaintenance.tableConfig.dailytotalcalculate_hist.enabled=Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_enabled_id').getValue();
				        		configFile.databaseMaintenance.tableConfig.dailytotalcalculate_hist.retentionTime=Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_retentionTime_id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig.dailycalculationdata={};
				        		configFile.databaseMaintenance.tableConfig.dailycalculationdata.enabled=Ext.getCmp('operationMaintenance_dailycalculationdata_enabled_id').getValue();
				        		configFile.databaseMaintenance.tableConfig.dailycalculationdata.retentionTime=Ext.getCmp('operationMaintenance_dailycalculationdata_retentionTime_id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig.timingcalculationdata={};
				        		configFile.databaseMaintenance.tableConfig.timingcalculationdata.enabled=Ext.getCmp('operationMaintenance_timingcalculationdata_enabled_id').getValue();
				        		configFile.databaseMaintenance.tableConfig.timingcalculationdata.retentionTime=Ext.getCmp('operationMaintenance_timingcalculationdata_retentionTim_id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig.timingrecorddata={};
				        		configFile.databaseMaintenance.tableConfig.timingrecorddata.enabled=Ext.getCmp('operationMaintenance_timingrecorddata_enabled_id').getValue();
				        		configFile.databaseMaintenance.tableConfig.timingrecorddata.retentionTime=Ext.getCmp('operationMaintenance_timingrecorddata_retentionTim_id').getValue();
				        		
				        		configFile.databaseMaintenance.tableConfig.acqdata_vacuate={};
				        		configFile.databaseMaintenance.tableConfig.acqdata_vacuate.enabled=Ext.getCmp('operationMaintenance_acqdata_vacuate_enabled_id').getValue();
				        		configFile.databaseMaintenance.tableConfig.acqdata_vacuate.retentionTime=Ext.getCmp('operationMaintenance_acqdata_vacuate_retentionTim_id').getValue();
				        		
				        		configFile.dataVacuate={};
				        		configFile.dataVacuate.vacuateRecord=Ext.getCmp('operationMaintenance_vacuateRecord_Id').getValue();
				        		configFile.dataVacuate.saveInterval=Ext.getCmp('operationMaintenance_vacuateSaveInterval_Id').getValue();
				        		configFile.dataVacuate.saveIntervalWaveRange=Ext.getCmp('operationMaintenance_vacuateSaveIntervalWaveRange_Id').getValue();
				        		configFile.dataVacuate.vacuateThreshold=Ext.getCmp('operationMaintenance_vacuateThreshold_Id').getValue();
				        		
				        		configFile.report={};
				        		configFile.report.offsetHour=Ext.getCmp('operationMaintenance_reportOffsetHour_Id').getValue();
				        		configFile.report.interval=Ext.getCmp('operationMaintenance_reportInterval_Id').getValue();
				        		
				        		OperationMaintenanceBasicInfoSubForm.getForm().submit({
    				                url: context + '/operationMaintenanceController/updateOemConfigInfo',
    				                clientValidation: false, // 进行客户端验证
    				                method: "POST",
    				                params: {
    				                	configFile: JSON.stringify(configFile)
    				                },
    				                waitMsg: loginUserLanguageResource.submittingData,
    				                waitTitle: loginUserLanguageResource.wait,
    				                success: function (response, action) {
    				                    if (action.result.msg == true) {
    				                        Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=blue>" + loginUserLanguageResource.savedSuccessfully + "</font>");
    				                        loadOemOperationConfigInfo();
    				                    }
    				                    if (action.result.msg == false) {
    				                        Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.saveFailed);
    				                    }
    				                },
    				                failure: function () {
    				                    Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font> 】:" + loginUserLanguageResource.contactAdmin);
    				                }
    				            });
				        	}
				        }
    	    		}],
    				items:[{
    	            	region: 'center',
    					height:'1500px',
    					xtype:'form',
    					border: false,
    		            id: "OperationMaintenanceBasicInfoSubFormId",
    					bodyPadding: 10,
    					items: [{
    				        xtype: 'form',
    				        bodyPadding: 10,
    				        fieldDefaults: {
    				            labelAlign: 'right',
    				            labelWidth: 100,
    				            msgTarget: 'side'
    				        },
    				        items: [
    				            // 第一个 FieldSet
    				            {
    				            	xtype: 'fieldset',
    				            	title: loginUserLanguageResource.basicInformation,
    				            	layout: 'column',
    				            	defaults: {
    				                    layout: 'form',
    				                    xtype: 'container',
    				                    defaultType: 'textfield',
    				                    style: 'width: 33%'
    				                },
    				                items: [{
    				                    items: [
    				                    	languageCombox,
    						                {
    				                        	xtype: 'fieldcontainer',
    				                            fieldLabel : loginUserLanguageResource.timeEfficiencyUnit,
    				                            defaultType: 'radiofield',
    				                            anchor: '100%',
    				                            defaults: {
    				                                flex: 1
    				                            },
    				                            layout: 'hbox',
    				                            items: [
    				                                {
    				                                    boxLabel: loginUserLanguageResource.decimals+'&nbsp;&nbsp;',
    				                                    name:'operationMaintenance.timeEfficiencyUnit',
    				                                    inputValue: '1',
    				                                    id: 'operationMaintenance_timeEfficiencyUnit1_Id'
    				                                }, {
    				                                    boxLabel:  loginUserLanguageResource.percent,
    				                                    name:'operationMaintenance.timeEfficiencyUnit',
    				                                    checked:true,
    				                                    inputValue:'2',
    				                                    id:'operationMaintenance_timeEfficiencyUnit2_Id'
    				                                }
    				                            ]
    				                        },{
                                        	    xtype: 'checkboxfield',
                                        	    fieldLabel: loginUserLanguageResource.sendSimulationData,
                                        	    name: 'operationMaintenance.simulateAcqEnable',
                                        	    id: 'operationMaintenance_simulateAcqEnable_Id',
                                        	    checked: false
    				                        },
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.exportDataLimits,
    				                        	xtype: 'numberfield',
    				                        	name:'operationMaintenance.exportLimit',
    				                        	id:'operationMaintenance_exportLimit_Id',
    				                        	minValue: 1,
    				                        	maxValue: 1000000
    				                        }
    				                    ]
    				                }, {
    				                    items: [
    				                        {
                                        	    xtype: 'checkboxfield',
                                        	    fieldLabel: loginUserLanguageResource.displayTheLogo,
                                        	    name: 'operationMaintenance.showLogo',
                                        	    id: 'operationMaintenance_showLogo_Id',
                                        	    checked: false
    				                        },
    				                        { 
    				                        	fieldLabel: loginUserLanguageResource.resourceMonitoringLimit ,
    				                        	xtype: 'numberfield',
    				                        	name:'operationMaintenance.resourceMonitoringSaveData',
    				                        	id:'operationMaintenance_resourceMonitoringSaveData_Id',
    				                        	minValue: 1
    				                        },
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.simulateDataSendingCycles+'(s)',
    				                        	xtype: 'numberfield',
    				                        	name:'operationMaintenance.sendCycle',
    				                        	id:'operationMaintenance_sendCycle_Id',
    				                        	minValue: 1
    				                        }
    				                    ]
    				                }, {
    				                    items: [
    				                    	{
                                        	    xtype: 'checkboxfield',
                                        	    fieldLabel: loginUserLanguageResource.printExceptionLogs,
                                        	    name: 'operationMaintenance.printExceptionLog',
                                        	    id: 'operationMaintenance_printExceptionLog_Id',
                                        	    checked: false
    				                        },{
                                        	    xtype: 'checkboxfield',
                                        	    fieldLabel: loginUserLanguageResource.printLogs,
                                        	    name: 'operationMaintenance.printLog',
                                        	    id: 'operationMaintenance_printLog_Id',
                                        	    checked: false
    				                        },{
                                        	    xtype: 'checkboxfield',
                                        	    fieldLabel: loginUserLanguageResource.printAdLogs,
                                        	    name: 'operationMaintenance.printAdLog',
                                        	    id: 'operationMaintenance_printAdLog_Id',
                                        	    checked: false
    				                        }
    				                    ]
    				                }]
    				            },
    				        	{
    				            	xtype: 'fieldset',
    				            	title: loginUserLanguageResource.historicalDataMaintenance,
    				            	layout: 'column',
    				            	defaults: {
    				                    layout: 'form',
    				                    xtype: 'container',
    				                    defaultType: 'textfield',
    				                    style: 'width: 33%'
    				                },
    				                items: [{
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.executionCycle+'('+loginUserLanguageResource.day+')',
    				                        	xtype: 'numberfield',
    				                        	name:'operationMaintenance.databaseMaintenanceCycle',
    				                        	id:'operationMaintenance_databaseMaintenanceCycle_Id',
    				                        	minValue: 0,
    						                    allowBlank: false,
    						                    listeners: {
    						                    	change ( field, newValue, oldValue, eOpts) {
    						                    		if(newValue<=0){
    						                    			Ext.getCmp('operationMaintenance_databaseMaintenanceStartTime_Id').disable();
    						                    			Ext.getCmp('operationMaintenance_databaseMaintenanceEndTime_Id').disable();
    						                    			
    						                    			Ext.getCmp('operationMaintenance_acqdata_hist_enabled_Id').disable();
    						                    			Ext.getCmp('operationMaintenance_acqrawdata_enabled_id').disable();
    						                    			Ext.getCmp('operationMaintenance_alarminfo_hist_enabled_id').disable();
    						                    			Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_enabled_id').disable();
    						                    			Ext.getCmp('operationMaintenance_dailycalculationdata_enabled_id').disable();
    						                    			Ext.getCmp('operationMaintenance_timingcalculationdata_enabled_id').disable();
    						                    			Ext.getCmp('operationMaintenance_timingrecorddata_enabled_id').disable();
    						                    			Ext.getCmp('operationMaintenance_acqdata_vacuate_enabled_id').disable();
    						                    			
    						                    			Ext.getCmp('operationMaintenance_acqdata_hist_retentionTime_Id').disable();
    						                    			Ext.getCmp('operationMaintenance_acqrawdata_retentionTime_id').disable();
    						                    			Ext.getCmp('operationMaintenance_alarminfo_hist_retentionTime_id').disable();
    						                    			Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_retentionTime_id').disable();
    						                    			Ext.getCmp('operationMaintenance_dailycalculationdata_retentionTime_id').disable();
    						                    			Ext.getCmp('operationMaintenance_timingcalculationdata_retentionTim_id').disable();
    						                    			Ext.getCmp('operationMaintenance_timingrecorddata_retentionTim_id').disable();
    						                    			Ext.getCmp('operationMaintenance_acqdata_vacuate_retentionTim_id').disable();
    						                    		}else if(oldValue<=0 && newValue>0){
    						                    			Ext.getCmp('operationMaintenance_databaseMaintenanceStartTime_Id').enable();
    						                    			Ext.getCmp('operationMaintenance_databaseMaintenanceEndTime_Id').enable();
    						                    			
    						                    			Ext.getCmp('operationMaintenance_acqdata_hist_enabled_Id').enable();
    						                    			Ext.getCmp('operationMaintenance_acqrawdata_enabled_id').enable();
    						                    			Ext.getCmp('operationMaintenance_alarminfo_hist_enabled_id').enable();
    						                    			Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_enabled_id').enable();
    						                    			Ext.getCmp('operationMaintenance_dailycalculationdata_enabled_id').enable();
    						                    			Ext.getCmp('operationMaintenance_timingcalculationdata_enabled_id').enable();
    						                    			Ext.getCmp('operationMaintenance_timingrecorddata_enabled_id').enable();
    						                    			Ext.getCmp('operationMaintenance_acqdata_vacuate_enabled_id').enable();
    						                    			
    						                    			Ext.getCmp('operationMaintenance_acqdata_hist_retentionTime_Id').enable();
    						                    			Ext.getCmp('operationMaintenance_acqrawdata_retentionTime_id').enable();
    						                    			Ext.getCmp('operationMaintenance_alarminfo_hist_retentionTime_id').enable();
    						                    			Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_retentionTime_id').enable();
    						                    			Ext.getCmp('operationMaintenance_dailycalculationdata_retentionTime_id').enable();
    						                    			Ext.getCmp('operationMaintenance_timingcalculationdata_retentionTim_id').enable();
    						                    			Ext.getCmp('operationMaintenance_timingrecorddata_retentionTim_id').enable();
    						                    			Ext.getCmp('operationMaintenance_acqdata_vacuate_retentionTim_id').enable();
    						                    		}
    						            			}
    						                    }
    						                },
    						                {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.historicalDataTable,
    					                        name: 'operationMaintenance.acqdata_hist_enabled',
    					                        id:'operationMaintenance_acqdata_hist_enabled_Id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    },
    						                {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.sourceDataTable,
    					                        name: 'operationMaintenance.acqrawdata_enabled',
    					                        id: 'operationMaintenance_acqrawdata_enabled_id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    },
    						                {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.alarmHistoryTable,
    					                        name: 'operationMaintenance.alarminfo_hist_enabled',
    					                        id: 'operationMaintenance_alarminfo_hist_enabled_id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    },
    						                {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.dailyTotalCalculateTable,
    					                        name: 'operationMaintenance.dailytotalcalculate_hist_enabled',
    					                        id: 'operationMaintenance_dailytotalcalculate_hist_enabled_id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    },
    						                {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.dailyCalculationTable,
    					                        name: 'operationMaintenance.dailycalculationdata_enabled',
    					                        id: 'operationMaintenance_dailycalculationdata_enabled_id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    },
    						                {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.timingCalculationTable,
    					                        name: 'operationMaintenance.timingcalculationdata_enabled',
    					                        id: 'operationMaintenance_timingcalculationdata_enabled_id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    },
    					                    {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.timingRecordTable,
    					                        name: 'operationMaintenance.timingrecorddata_enabled',
    					                        id: 'operationMaintenance_timingrecorddata_enabled_id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    },
    						                {
    					                    	xtype: 'checkboxfield',
    					                        fieldLabel: loginUserLanguageResource.acqdataVacuateTable,
    					                        name: 'operationMaintenance.acqdata_vacuate_enabled',
    					                        id: 'operationMaintenance_acqdata_vacuate_enabled_id',
    					                        boxLabel: loginUserLanguageResource.enable
    					                    }
    				                    ]
    				                }, {
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.executionTime,
    				                        	name:'operationMaintenance.databaseMaintenanceStartTime',
    				                        	id:'operationMaintenance_databaseMaintenanceStartTime_Id',
    						                    allowBlank: false
    						                },
    				                        { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.acqdata_hist_retentionTime',
    					                        id:'operationMaintenance_acqdata_hist_retentionTime_Id',
    				                        	minValue: 1
    						                },
    				                        { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.acqrawdata_retentionTime',
    					                        id: 'operationMaintenance_acqrawdata_retentionTime_id',
    				                        	minValue: 1
    						                },
    				                        { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.alarminfo_hist_retentionTime',
    					                        id: 'operationMaintenance_alarminfo_hist_retentionTime_id',
    				                        	minValue: 1
    						                },
    				                        { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.dailytotalcalculate_hist_retentionTime',
    					                        id: 'operationMaintenance_dailytotalcalculate_hist_retentionTime_id',
    				                        	minValue: 1
    						                },
    				                        { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.dailycalculationdata_retentionTime',
    					                        id: 'operationMaintenance_dailycalculationdata_retentionTime_id',
    				                        	minValue: 1
    						                },
    				                        { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.timingcalculationdata_retentionTim',
    					                        id: 'operationMaintenance_timingcalculationdata_retentionTim_id',
    				                        	minValue: 1
    						                },
    						                { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.timingrecorddata_retentionTim',
    					                        id: 'operationMaintenance_timingrecorddata_retentionTim_id',
    				                        	minValue: 1
    						                },
    				                        { 
    						                	fieldLabel: loginUserLanguageResource.dataRetentionTime+'('+loginUserLanguageResource.day+')',
    						                	xtype: 'numberfield',
    						                	name: 'operationMaintenance.acqdata_vacuate_retentionTim',
    					                        id: 'operationMaintenance_acqdata_vacuate_retentionTim_id',
    				                        	minValue: 1
    						                }
    				                    ]
    				                }, {
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.endTime,
    				                        	name:'operationMaintenance.databaseMaintenanceEndTime',
    				                        	id:'operationMaintenance_databaseMaintenanceEndTime_Id',
    						                    allowBlank: false
    						                }
    				                    ]
    				                }]
    				            },{
    				            	xtype: 'fieldset',
    				            	title: loginUserLanguageResource.dataSparseness,
    				            	layout: 'column',
    				            	defaults: {
    				                    layout: 'form',
    				                    xtype: 'container',
    				                    defaultType: 'textfield',
    				                    style: 'width: 33%'
    				                },
    				                items: [{
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.sparseRecordCount,
    						                    allowBlank: false,
    						                	xtype: 'numberfield',
    						                	name:'operationMaintenance.vacuateRecord',
    				                        	id:'operationMaintenance_vacuateRecord_Id',
    				                        	minValue: 1
    						                },
    						                {
    				                        	fieldLabel: loginUserLanguageResource.vacuateSaveIntervalWaveRange+'('+loginUserLanguageResource.minute+')',
    						                    allowBlank: false,
    						                	xtype: 'numberfield',
    						                	name:'operationMaintenance.vacuateSaveIntervalWaveRange',
    				                        	id:'operationMaintenance_vacuateSaveIntervalWaveRange_Id',
    				                        	minValue: 0
    						                }
    				                    ]
    				                }, {
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.vacuateSaveInterval+'('+loginUserLanguageResource.minute+')',
    						                    allowBlank: false,
    						                	xtype: 'numberfield',
    						                	name:'operationMaintenance.vacuateSaveInterval',
    				                        	id:'operationMaintenance_vacuateSaveInterval_Id',
    				                        	minValue: 1
    						                }
    				                    ]
    				                }, {
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.vacuateThreshold+'('+loginUserLanguageResource.recordsGreaterThan+')',
//    				                        	tpl:'查询总记录数超过该值，将从抽稀表中查询数据',
    						                    allowBlank: false,
    						                	xtype: 'numberfield',
    						                	name:'operationMaintenance.vacuateThreshold',
    				                        	id:'operationMaintenance_vacuateThreshold_Id',
    				                        	minValue: 1
    						                }
    				                    ]
    				                }]
    				            },{
    				            	xtype: 'fieldset',
    				            	title: loginUserLanguageResource.reportConfig,
    				            	layout: 'column',
    				            	defaults: {
    				                    layout: 'form',
    				                    xtype: 'container',
    				                    defaultType: 'textfield',
    				                    style: 'width: 33%'
    				                },
    				                items: [{
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.offsetTime+'('+loginUserLanguageResource.hour+')',
    						                    allowBlank: false,
    						                	xtype: 'numberfield',
    						                	name:'operationMaintenance.reportOffsetHour',
    				                        	id:'operationMaintenance_reportOffsetHour_Id',
    				                        	minValue: 0,
    				                        	maxValue: 12
    						                }
    				                    ]
    				                }, {
    				                    items: [
    				                        {
    				                        	fieldLabel: loginUserLanguageResource.deviceHourlyReportInterval+'('+loginUserLanguageResource.hour+')',
    						                    allowBlank: false,
    						                	xtype: 'numberfield',
    						                	name:'operationMaintenance.reportInterval',
    				                        	id:'operationMaintenance_reportInterval_Id',
    				                        	minValue: 1,
    				                        	maxValue: 12
    						                }
    				                    ]
    				                }]
    				            }
    				        ]
    				    }]
    	            }]
        		},{
        			title: loginUserLanguageResource.backupAndRecovery,
        			id:'OperationMaintenanceBackupsInfoTabPanel_Id',
        			xtype: 'tabpanel',
        			activeTab: 0,
        			border: false,
	        		tabPosition: 'left',
	        		items:[{
	        			title: loginUserLanguageResource.exportData,
	        			id:'BatchExportModuleTreePanel_Id',
	        			iconCls: 'check3',
                    	tbar:[{
                            xtype: 'button',
                            text: loginUserLanguageResource.selectAll,
                            disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                            pressed: false,
                            handler: function (v, o) {
                            	backupDataSelectAll(true);
                            }
                        },{
                            xtype: 'button',
                            text: loginUserLanguageResource.deselectAll,
                            disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                            pressed: false,
                            handler: function (v, o) {
                            	backupDataSelectAll(false);
                            }
                        },'->', {
                    		xtype: 'button',
                    		text: loginUserLanguageResource.exportData,
                    		iconCls: 'export',
                    		disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                    		hidden: false,
                    		handler: function (v, o) {
                    			oneKeyBackupData();
                    		}
                    	},{
                        	id: 'BatchExportModuleDataListSelectRow_Id',
                        	xtype: 'textfield',
                            value: -1,
                            hidden: true
                        },{
                        	id: 'BatchExportModuleDataListSelectCode_Id',
                        	xtype: 'textfield',
                            value: '',
                            hidden: true
                        }]
	        		},{
        				title: loginUserLanguageResource.importData,
        				id:'OperationMaintenanceDataImportTabPanel_Id',
            			layout: 'border',
            			items:[{
            				region: 'west',
            				title: loginUserLanguageResource.featureList,
            				width:'20%',
            				layout: 'fit',
            				id:'BatchImportModuleTreePanel_Id'
            			},{
            				region: 'center',
            				title: loginUserLanguageResource.backupDataImport,
            				layout: 'fit',
            				id:'OperationMaintenanceDataImportPanel_Id',
            				collapsible: true,
            				tbar:[{
                                xtype: 'button',
                                text: loginUserLanguageResource.previousStep,
                                iconCls: 'forward',
                                id:'OperationMaintenanceImportDataForwardBtn_Id',
                                disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                                handler: function (v, o) {
                                	var selectRow=Ext.getCmp("BatchExportModuleDataListSelectRow_Id").getValue();
                                	var gridPanel = Ext.getCmp("BatchImportModuleTreeGridPanel_Id");
                                	if(parseInt(selectRow)>0){
                                		gridPanel.getSelectionModel().deselectAll(true);
                                    	gridPanel.getSelectionModel().select(parseInt(selectRow)-1, true);
                                	}
                                }
                            },{
                                xtype: 'form',
                                id: 'OperationMaintenanceImportForm_Id',
                                width: 500,
                                bodyPadding: 0,
                                frame: true,
                                items: [{
                                    xtype: 'filefield',
                                    id: 'OperationMaintenanceImportFilefield_Id',
                                    disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                                    name: 'file',
                                    fieldLabel: loginUserLanguageResource.uploadFile,
                                    labelWidth: (getLabelWidth(loginUserLanguageResource.uploadFile, loginUserLanguage)),
                                    width: '100%',
                                    msgTarget: 'side',
                                    allowBlank: true,
                                    anchor: '100%',
                                    draggable: true,
                                    buttonText: loginUserLanguageResource.selectUploadFile,
                                    accept: '.json',
                                    listeners: {
                                        change: function (cmp) {
                                        	submitOperationMaintenanceImportedFile();
                                        }
                                    }
                        	    }]
                    		},{
                            	xtype: 'label',
                            	id: 'OperationMaintenanceImportDataTipLabel_Id',
                            	hidden:true,
                            	html: ''
                            },'->',{
                    			xtype: 'button',
                                text: loginUserLanguageResource.save,
                                iconCls: 'save',
                                id:'OperationMaintenanceImportDataSaveBtn_Id',
                                disabled: true,
                                handler: function (v, o) {
                                    var gridStore = Ext.getCmp("ImportBackupContentGridPanel_Id").getStore();
                                    var count = gridStore.getCount();
                                    var overlayCount = 0;
                                    var collisionCount = 0;
                                    for (var i = 0; i < count; i++) {
                                        if (gridStore.getAt(i).data.saveSign == 1) {
                                            overlayCount++;
                                        } else if (gridStore.getAt(i).data.saveSign == 2) {
                                            collisionCount++;
                                        }
                                    }
                                    if (overlayCount > 0 || collisionCount > 0) {
                                    	var info = loginUserLanguageResource.collisionInfo4+"?";
                                        Ext.Msg.confirm(loginUserLanguageResource.tip, info, function (btn) {
                                            if (btn == "yes") {
                                                saveBackupsData();
                                            }
                                        });
                                    } else {
                                        saveBackupsData();
                                    }
                                }
                    		},{
                                xtype: 'button',
                                text: loginUserLanguageResource.nextStep,
                                iconCls: 'backwards',
                                id:'OperationMaintenanceImportDataBackwardBtn_Id',
                                disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                                handler: function (v, o) {
                                	var selectRow=Ext.getCmp("BatchExportModuleDataListSelectRow_Id").getValue();
                                	var gridPanel = Ext.getCmp("BatchImportModuleTreeGridPanel_Id");
                                	if(parseInt(selectRow)>=0){
                                		gridPanel.getSelectionModel().deselectAll(true);
                                    	gridPanel.getSelectionModel().select(parseInt(selectRow)+1, true);
                                	}
                                }
                            },{
                            	id: 'OperationMaintenanceImportDataCheckSign_Id',
                            	xtype: 'textfield',
                                value: 1,
                                hidden: true
                            }]
            			}]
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
	        			tabchange: function (tabPanel, newCard,oldCard, obj) {
	    					if(newCard.id=="BatchExportModuleTreePanel_Id"){
	    						var treeGridPanel = Ext.getCmp("BatchExportModuleTreeGridPanel_Id");
	    			            if (isNotVal(treeGridPanel)) {
	    			            	treeGridPanel.getStore().load();
	    			            }else{
	    			            	Ext.create("AP.store.operationMaintenance.BatchExportModuleTreeInfoStore");
	    			            }
	    					}else if(newCard.id=="OperationMaintenanceDataImportTabPanel_Id"){
	    						var treeGridPanel = Ext.getCmp("BatchImportModuleTreeGridPanel_Id");
	    			            if (isNotVal(treeGridPanel)) {
	    			            	treeGridPanel.getStore().load();
	    			            }else{
	    			            	Ext.create("AP.store.operationMaintenance.BatchImportModuleTreeInfoStore");
	    			            }
	    					}
	    				}
	    			}
        		},{
        			title: loginUserLanguageResource.oemConfig,
        			id:'OperationMaintenanceOEMInfoTabPanel_Id',
        			layout: 'border',
        			hidden: true,
        		    bodyStyle: 'background-color:#ffffff;',
        		    tbar: ['->',{
    	                xtype: 'button',
    	                text: loginUserLanguageResource.save,
    	                disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
    	                iconCls: 'save',
    	                hidden:false,
    	                handler: function (v, o) {
				        	var OperationMaintenanceOEMInfoSubForm = Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id").down('form');
				        	if (OperationMaintenanceOEMInfoSubForm.isValid()) {
				        		
				        	}
				        }
    	    		}],
        		    items: [{
        		    	region: 'center',
        		        height: '1500px',
        		        xtype: 'form',
        		        border: false,
        		        id: "OperationMaintenanceOEMInfoSubFormId",
        		        bodyPadding: 10,
        		        items: [{
        		        	xtype: 'form',
        		            bodyPadding: 10,
        		            fieldDefaults: {
        		                labelAlign: 'right',
//        		                labelWidth: 100,
        		                msgTarget: 'side'
        		            },
        		            items: [{
        		            	xtype: 'fieldset',
        	                    title: '项目名称及简介',
        	                    layout: 'column',
        	                    defaults: {
        	                        layout: 'form',
        	                        xtype: 'container',
        	                        defaultType: 'textfield',
        	                        width: '100%'
        	                    },
        	                    items: [{
        	                    	columnWidth: 1,
        	                    	items: [{
        	                    		fieldLabel: '项目名称'+ '<font color=red>*</font>',
    	                                name: 'operationMaintenance.databaseMaintenanceProjectName',
    	                                id: 'operationMaintenance_OEM_ProjectName_Id',
    	                                anchor: '100%',
    	                                allowBlank: false
        	                    	},{
        	                    		fieldLabel: '项目简介'+ '<font color=red>*</font>',
        	                    		xtype: 'textarea',
        	                    		width: '100%',
        	                    		anchor: '100%',
    	                                name: 'operationMaintenance.databaseMaintenanceProjectProfile',
    	                                id: 'operationMaintenance_OEM_ProjectProfile_Id',
    	                                allowBlank: false
        	                    	}]
        	                    }]
        		            },{
        		            	xtype: 'fieldset',
        	                    title: '背景及图标',
        	                    layout: 'column',
        	                    defaults: {
        	                        layout: 'form',
        	                        xtype: 'container',
        	                        defaultType: 'textfield',
        	                        width: '100%'
        	                    },
        	                    items: [{
        	                    	columnWidth: 1,
        	                    	items: [
//        	                    		{
//        	                    		xtype: 'filefield',
//        	                            emptyText: '请选择项目logo...',
//        	                            fieldLabel: '项目logo',
//        	                            name: 'operationMaintenance.databaseMaintenanceProjectLogo',
//        	                            buttonText: '上传',
//        	                            buttonConfig: {
//        	                                iconCls: 'file-uploads-image-add'
//        	                            }
//        	                    	},
        	                    	{
        	                    	    xtype: 'fieldcontainer',
        	                    	    fieldLabel: '项目logo',
        	                    	    layout: 'hbox',
        	                    	    items: [{
        	                    	        xtype: 'filefield',
        	                    	        name: 'operationMaintenance.databaseMaintenanceProjectLogo',
        	                    	        id: 'operationMaintenance_OEM_ProjectLogo_Id',
//        	                    	        flex: 1,
        	                    	        width:500,
        	                    	        margin: '0 5 0 0',
        	                    	        buttonText: '上传', // filefield自带的按钮文字
        	                    	        emptyText: '请选择项目logo...',
        	                    	        buttonConfig: {
        	                    	            // 可以自定义filefield按钮的样式
        	                    	            cls: 'x-btn-default'
        	                    	        }
        	                    	    }, {
        	                    	        xtype: 'button',
        	                    	        text: '修改',
//        	                    	        width: 60,
        	                    	        cls: 'x-btn-default', // 确保样式一致
        	                    	        style: {
        	                    	            // 如果需要更精确的样式匹配，可以添加一些调整
        	                    	            'margin-top': '0px'
        	                    	        },
        	                    	        handler: function() {
        	                    	            console.log('浏览按钮被点击');
        	                    	            // 这里可以触发自定义的文件浏览逻辑
        	                    	        }
        	                    	    }]
        	                    	},{
        	                    	    xtype: 'fieldcontainer',
        	                    	    fieldLabel: '网页logo',
        	                    	    layout: 'hbox',
        	                    	    items: [{
        	                    	        xtype: 'filefield',
        	                    	        name: 'operationMaintenance.databaseMaintenanceProjectFavicon',
        	                    	        id: 'operationMaintenance_OEM_ProjectFavicon_Id',
//        	                    	        flex: 1,
        	                    	        width:500,
        	                    	        margin: '0 5 0 0',
        	                    	        buttonText: '上传', // filefield自带的按钮文字
        	                    	        emptyText: '请选择网页logo...',
        	                    	        buttonConfig: {
        	                    	            // 可以自定义filefield按钮的样式
        	                    	            cls: 'x-btn-default'
        	                    	        }
        	                    	    }, {
        	                    	        xtype: 'button',
        	                    	        text: '修改',
//        	                    	        width: 60,
        	                    	        cls: 'x-btn-default', // 确保样式一致
        	                    	        style: {
        	                    	            // 如果需要更精确的样式匹配，可以添加一些调整
        	                    	            'margin-top': '0px'
        	                    	        },
        	                    	        handler: function() {
        	                    	            console.log('浏览按钮被点击');
        	                    	            // 这里可以触发自定义的文件浏览逻辑
        	                    	        }
        	                    	    }]
        	                    	},{
        	                    	    xtype: 'fieldcontainer',
        	                    	    fieldLabel: '登录界面背景图',
        	                    	    layout: 'hbox',
        	                    	    items: [{
        	                    	        xtype: 'filefield',
        	                    	        name: 'operationMaintenance.databaseMaintenanceLoginBackgroundImage',
        	                    	        id: 'operationMaintenance_OEM_ProjectLoginBackgroundImage_Id',
//        	                    	        flex: 1,
        	                    	        width:500,
        	                    	        margin: '0 5 0 0',
        	                    	        buttonText: '上传', // filefield自带的按钮文字
        	                    	        emptyText: '请选择图片...',
        	                    	        buttonConfig: {
        	                    	            // 可以自定义filefield按钮的样式
        	                    	            cls: 'x-btn-default'
        	                    	        }
        	                    	    }, {
        	                    	        xtype: 'button',
        	                    	        text: '修改',
//        	                    	        width: 60,
        	                    	        cls: 'x-btn-default', // 确保样式一致
        	                    	        style: {
        	                    	            // 如果需要更精确的样式匹配，可以添加一些调整
        	                    	            'margin-top': '0px'
        	                    	        },
        	                    	        handler: function() {
        	                    	            console.log('浏览按钮被点击');
        	                    	            // 这里可以触发自定义的文件浏览逻辑
        	                    	        }
        	                    	    }]
        	                    	},{
        	                    	    xtype: 'fieldcontainer',
        	                    	    fieldLabel: '帮助按钮图标',
        	                    	    layout: 'hbox',
        	                    	    items: [{
        	                    	        xtype: 'filefield',
        	                    	        name: 'operationMaintenance.databaseMaintenanceHelpButtonIcon',
        	                    	        id: 'operationMaintenance_OEM_HelpButtonIcon_Id',
//        	                    	        flex: 1,
        	                    	        width:500,
        	                    	        margin: '0 5 0 0',
        	                    	        buttonText: '上传', // filefield自带的按钮文字
        	                    	        emptyText: '请选择图片...',
        	                    	        buttonConfig: {
        	                    	            // 可以自定义filefield按钮的样式
        	                    	            cls: 'x-btn-default'
        	                    	        }
        	                    	    }, {
        	                    	        xtype: 'button',
        	                    	        text: '修改',
//        	                    	        width: 60,
        	                    	        cls: 'x-btn-default', // 确保样式一致
        	                    	        style: {
        	                    	            // 如果需要更精确的样式匹配，可以添加一些调整
        	                    	            'margin-top': '0px'
        	                    	        },
        	                    	        handler: function() {
        	                    	            console.log('浏览按钮被点击');
        	                    	            // 这里可以触发自定义的文件浏览逻辑
        	                    	        }
        	                    	    }]
        	                    	},{
        	                    	    xtype: 'fieldcontainer',
        	                    	    fieldLabel: '退出按钮图标',
        	                    	    layout: 'hbox',
        	                    	    items: [{
        	                    	        xtype: 'filefield',
        	                    	        name: 'operationMaintenance.databaseMaintenanceExitButtonIcon',
        	                    	        id: 'operationMaintenance_OEM_ExitButtonIcon_Id',
//        	                    	        flex: 1,
        	                    	        width:500,
        	                    	        margin: '0 5 0 0',
        	                    	        buttonText: '上传', // filefield自带的按钮文字
        	                    	        emptyText: '请选择图片...',
        	                    	        buttonConfig: {
        	                    	            // 可以自定义filefield按钮的样式
        	                    	            cls: 'x-btn-default'
        	                    	        }
        	                    	    }, {
        	                    	        xtype: 'button',
        	                    	        text: '修改',
//        	                    	        width: 60,
        	                    	        cls: 'x-btn-default', // 确保样式一致
        	                    	        style: {
        	                    	            // 如果需要更精确的样式匹配，可以添加一些调整
        	                    	            'margin-top': '0px'
        	                    	        },
        	                    	        handler: function() {
        	                    	            console.log('浏览按钮被点击');
        	                    	            // 这里可以触发自定义的文件浏览逻辑
        	                    	        }
        	                    	    }]
        	                    	},{
        	                    	    xtype: 'fieldcontainer',
        	                    	    fieldLabel: '语言切换按钮图标',
        	                    	    layout: 'hbox',
        	                    	    items: [{
        	                    	        xtype: 'filefield',
        	                    	        name: 'operationMaintenance.databaseMaintenanceSwitchButtonIcon',
        	                    	        id: 'operationMaintenance_OEM_SwitchButtonIcon_Id',
//        	                    	        flex: 1,
        	                    	        width:500,
        	                    	        margin: '0 5 0 0',
        	                    	        buttonText: '上传', // filefield自带的按钮文字
        	                    	        emptyText: '请选择图片...',
        	                    	        buttonConfig: {
        	                    	            // 可以自定义filefield按钮的样式
        	                    	            cls: 'x-btn-default'
        	                    	        }
        	                    	    }, {
        	                    	        xtype: 'button',
        	                    	        text: '修改',
//        	                    	        width: 60,
        	                    	        cls: 'x-btn-default', // 确保样式一致
        	                    	        style: {
        	                    	            // 如果需要更精确的样式匹配，可以添加一些调整
        	                    	            'margin-top': '0px'
        	                    	        },
        	                    	        handler: function() {
        	                    	            console.log('浏览按钮被点击');
        	                    	            // 这里可以触发自定义的文件浏览逻辑
        	                    	        }
        	                    	    }]
        	                    	},{
        	                    	    xtype: 'fieldcontainer',
        	                    	    fieldLabel: '禁用语言切换按钮图标',
        	                    	    layout: 'hbox',
        	                    	    items: [{
        	                    	        xtype: 'filefield',
        	                    	        name: 'operationMaintenance.databaseMaintenanceSwitchDisabledButtonIcon',
        	                    	        id: 'operationMaintenance_OEM_SwitchDisabledButtonIcon_Id',
//        	                    	        flex: 1,
        	                    	        width:500,
        	                    	        margin: '0 5 0 0',
        	                    	        buttonText: '上传', // filefield自带的按钮文字
        	                    	        emptyText: '请选择图片...',
        	                    	        buttonConfig: {
        	                    	            // 可以自定义filefield按钮的样式
        	                    	            cls: 'x-btn-default'
        	                    	        }
        	                    	    }, {
        	                    	        xtype: 'button',
        	                    	        text: '修改',
//        	                    	        width: 60,
        	                    	        cls: 'x-btn-default', // 确保样式一致
        	                    	        style: {
        	                    	            // 如果需要更精确的样式匹配，可以添加一些调整
        	                    	            'margin-top': '0px'
        	                    	        },
        	                    	        handler: function() {
        	                    	            console.log('浏览按钮被点击');
        	                    	            // 这里可以触发自定义的文件浏览逻辑
        	                    	        }
        	                    	    }]
        	                    	}]
        	                    }]
        		            }]
        		        }]
        		    }]
        		},{
        			title: loginUserLanguageResource.tagManagement,
        			id:'OperationMaintenanceTabManagerTabPanel_Id',
        			xtype: 'tabpanel',
        			activeTab: 0,
        			border: false,
	        		tabPosition: 'left',
	        		items:[{
	        			title: loginUserLanguageResource.projectTag,
	        			id:'OperationMaintenanceDeviceTypeMaintenancePanel_Id',
	        			iconCls: 'check3',
	        			layout: 'border',
	        			tbar: [{
	                        xtype: 'button',
	                        name: 'RoleNameBtn_Id',
	                        text: loginUserLanguageResource.refresh,
	                        iconCls: 'note-refresh',
	                        handler: function () {
	                        	var deviceTypeMaintenanceTreeGridView = Ext.getCmp("deviceTypeMaintenanceTreeGridView_Id");
                                if (isNotVal(deviceTypeMaintenanceTreeGridView)) {
                                	deviceTypeMaintenanceTreeGridView.getStore().load();
                                }else{
                                	Ext.create("AP.store.operationMaintenance.TabManagerInfoStore");
                                }
	                        }
	            		},'->',{
	    	                xtype: 'button',
	    	                text: loginUserLanguageResource.save,
	    	                disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
	    	                iconCls: 'save',
	    	                hidden:false,
	    	                handler: function (v, o) {
	    	                	var deviceTypeMaintenanceTreeGridView = Ext.getCmp("deviceTypeMaintenanceTreeGridView_Id");
	    	                	
//	    	                	var modifiedCells=getExtjsModifiedCells(deviceTypeMaintenanceTreeGridView);
	    	                	var store=deviceTypeMaintenanceTreeGridView.getStore();
	    	                	var modifiedRecords = store.getModifiedRecords();
	    	                	

    	                		var modifiedDeviceTypes=[];
    	                		
    	                		modifiedRecords.forEach(function(record) {
    	                			modifiedDeviceTypes.push({
    	                				id: record.data.deviceTypeId,
    	                				name_zh_CN: record.data.text_zh_CN,
    	                				name_en: record.data.text_en,
    	                				name_ru: record.data.text_ru,
    	                				parentId: record.data.parentNodeId,
    	                				sortNum: isNotVal(record.data.sortNum) && isNumber(record.data.sortNum)?record.data.sortNum:null,
    	                				status: record.data.deviceTypeEnable?1:0
    	                	        });
    	                	    });
    	                		
    	                		
    	                		var selectDeviceTypeId = 0;
    	                		var selectionModel = deviceTypeMaintenanceTreeGridView.getSelectionModel();
    	                		var selectionRecord = selectionModel.getSelection();
    	                		if (selectionRecord.length > 0) {
    	                			selectDeviceTypeId = selectionRecord[0].data.deviceTypeId;
    	                		}
    	                	
    	                		var contentConfig={};
		                		contentConfig.DeviceRealTimeMonitoring={};
		                		contentConfig.DeviceHistoryQuery={};
		                		contentConfig.AlarmQuery={};
		                		
		                		contentConfig.DeviceRealTimeMonitoring.FESDiagramStatPie=false;
		                		contentConfig.DeviceRealTimeMonitoring.CommStatusStatPie=false;
		                		contentConfig.DeviceRealTimeMonitoring.RunStatusStatPie=false;
		                		contentConfig.DeviceRealTimeMonitoring.NumStatusStatPie=false;
		                		
		                		contentConfig.DeviceHistoryQuery.FESDiagramStatPie=false;
		                		contentConfig.DeviceHistoryQuery.CommStatusStatPie=false;
		                		contentConfig.DeviceHistoryQuery.RunStatusStatPie=false;
		                		contentConfig.DeviceHistoryQuery.NumStatusStatPie=false;
		                		
		                		contentConfig.AlarmQuery.FESDiagramResultAlarm=false;
		                		contentConfig.AlarmQuery.RunStatusAlarm=false;
		                		contentConfig.AlarmQuery.CommStatusAlarm=false;
		                		contentConfig.AlarmQuery.NumericValueAlarm=false;
		                		contentConfig.AlarmQuery.EnumValueAlarm=false;
		                		contentConfig.AlarmQuery.SwitchingValueAlarm=false;
		                		
		                		var projectTabConfigTreeGridView = Ext.getCmp("projectTabConfigTreeGridView_Id");
		                		if(isNotVal(projectTabConfigTreeGridView)){
		                			var selected = projectTabConfigTreeGridView.getChecked();
		                			Ext.Array.each(selected, function (name, index, countriesItSelf) {
		                		        var code = selected[index].get('code')
		                		        if(code.toUpperCase()=='realtimeMonitoringModule_FESResultStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceRealTimeMonitoring.FESDiagramStatPie=true;
		                		        }else if(code.toUpperCase()=='realtimeMonitoringModule_commStatusStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceRealTimeMonitoring.CommStatusStatPie=true;
		                		        }else if(code.toUpperCase()=='realtimeMonitoringModule_runStatusStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceRealTimeMonitoring.RunStatusStatPie=true;
		                		        }else if(code.toUpperCase()=='realtimeMonitoringModule_numStatusStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceRealTimeMonitoring.NumStatusStatPie=true;
		                		        }
		                		        
		                		        else if(code.toUpperCase()=='historyQueryModule_FESResultStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceHistoryQuery.FESDiagramStatPie=true;
		                		        }else if(code.toUpperCase()=='historyQueryModule_commStatusStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceHistoryQuery.CommStatusStatPie=true;
		                		        }else if(code.toUpperCase()=='historyQueryModule_runStatusStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceHistoryQuery.RunStatusStatPie=true;
		                		        }else if(code.toUpperCase()=='historyQueryModule_numStatusStatisticsPieChart'.toUpperCase()){
		                		        	contentConfig.DeviceHistoryQuery.NumStatusStatPie=true;
		                		        }

		                		        else if(code.toUpperCase()=='alarmQueryModule_numericValueAlarm'.toUpperCase()){
		                		        	contentConfig.AlarmQuery.NumericValueAlarm=true;
		                		        }
		                		        else if(code.toUpperCase()=='alarmQueryModule_enumValueAlarm'.toUpperCase()){
		                		        	contentConfig.AlarmQuery.EnumValueAlarm=true;
		                		        }
		                		        else if(code.toUpperCase()=='alarmQueryModule_switchingValueAlarm'.toUpperCase()){
		                		        	contentConfig.AlarmQuery.SwitchingValueAlarm=true;
		                		        }
		                		        else if(code.toUpperCase()=='alarmQueryModule_commStatusAlarm'.toUpperCase()){
		                		        	contentConfig.AlarmQuery.CommStatusAlarm=true;
		                		        }
		                		        else if(code.toUpperCase()=='alarmQueryModule_runStatusAlarm'.toUpperCase()){
		                		        	contentConfig.AlarmQuery.RunStatusAlarm=true;
		                		        }
		                		        else if(code.toUpperCase()=='alarmQueryModule_FESDiagramResultAlarm'.toUpperCase()){
		                		        	contentConfig.AlarmQuery.FESDiagramResultAlarm=true;
		                		        }
		                		    });
		                		}
    	                		
    	                		
    	                		Ext.Ajax.request({
    	                			method:'POST',
    	                			url:context + '/operationMaintenanceController/saveDeviceTypeMaintenanceData',
    	                			success:function(response) {
    	                				var data=Ext.JSON.decode(response.responseText);
    	                				
    	                				if (data.success) {
    	                	            	Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
    	                	            	store.commitChanges();
    	                	            } else {
    	                	            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
    	                	            }
    	                			},
    	                			failure:function(){
    	                				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
    	                			},
    	                			params: {
    	                				data:JSON.stringify(modifiedDeviceTypes),
    	                				selectDeviceTypeId: selectDeviceTypeId,
    	                				contentConfig: JSON.stringify(contentConfig)
    	                	        }
    	                		});
	    	                }
	    	    		}],
	        		    items: [{
	        		        region: 'west',
	        		        title: loginUserLanguageResource.deviceTypeList,
	        		        width: '45%',
	        		        layout: 'fit',
	        		        collapsible: true,
	        		        id: 'OperationMaintenanceDeviceTypeMaintenanceListPanel_Id'
	        		    }, {
	        		        region: 'center',
	        		        title: loginUserLanguageResource.displayContentConfig,
	        		        id: 'OperationMaintenanceDeviceTypeContentConfigPanel_Id',
	        		        layout: 'fit'
	        		    }]
	        		},{
	        			title: loginUserLanguageResource.deviceTag,
	        			id:'OperationMaintenanceDeviceTabManagerTabPanel_Id',
	        			layout: 'border',
	        			tbar:[{
	                        xtype: 'button',
	                        name: 'RoleNameBtn_Id',
	                        text: loginUserLanguageResource.refresh,
	                        iconCls: 'note-refresh',
	                        handler: function () {
	                        	var operationMaintenanceDeviceTabManagerGridView = Ext.getCmp("operationMaintenanceDeviceTabManagerGridView_Id");
	                            if (isNotVal(operationMaintenanceDeviceTabManagerGridView)) {
	                            	operationMaintenanceDeviceTabManagerGridView.getStore().load();
	                            }else{
	                            	Ext.create("AP.store.operationMaintenance.DeviceTabManagerInfoStore");
	                            }
	                        }
	            		},{
	                        id: 'DeviceTabManagerInstanceSelectId_Id',
	                        xtype: 'textfield',
	                        value: 0,
	                        hidden: true
	                    },{
	                        id: 'addDeviceTabManagerInstanceSelectName_Id',
	                        xtype: 'textfield',
	                        value: '',
	                        hidden: true
	                    }, '->', {
	                        xtype: 'button',
	                        text: loginUserLanguageResource.add,
	                        disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
	                        iconCls: 'add',
	                        handler: function () {
	                        	var functionTabInfoWindow = Ext.create("AP.view.operationMaintenance.DeviceTabManagerInfoWindow");
	                        	functionTabInfoWindow.show();
	                        }
	            		},'-',{
	                        xtype: 'button',
	                        text: loginUserLanguageResource.deleteData,
	                        disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
	                        iconCls: 'delete',
	                        handler: function () {
	                        	var selectInstanceId=[];
	                        	var selectInstanceNameList=[];
	                        	var operationMaintenanceDeviceTabManagerGridView = Ext.getCmp("operationMaintenanceDeviceTabManagerGridView_Id");
	    	                	var selectionModel = operationMaintenanceDeviceTabManagerGridView.getSelectionModel();
	    	                    var selectionRecord = selectionModel.getSelection();
	    	                	if(selectionRecord.length>0){
	    	                		selectionRecord.forEach(function(record) {
	    	                			selectInstanceId.push(record.data.instanceId);
	    	                			var selectInstanceName='';
	    	                			if(loginUserLanguage.toUpperCase()=='ZH_CN'){
	    	                				selectInstanceName=record.data.name_zh_CN;
	    	                			}else if(loginUserLanguage.toUpperCase()=='EN'){
	    	                				selectInstanceName=record.data.name_en;
	    	                			}else if(loginUserLanguage.toUpperCase()=='RU'){
	    	                				selectInstanceName=record.data.name_ru;
	    	                			}
	    	                			selectInstanceNameList.push(selectInstanceName);
	    	                	    });
	    	                		
	    	                		var deleteInfo=loginUserLanguageResource.confirmDelete;
	    	                		if(selectInstanceId.length==1){
	    	                			deleteInfo=loginUserLanguageResource.deviceTagInstance+":<font color=red>"+selectInstanceNameList[0]+"</font>" 
	    								+"</br>"+loginUserLanguageResource.confirmDelete;
	    	                		}else{
	    	                			deleteInfo=loginUserLanguageResource.sparseRecordCount+":<font color=red>"+selectInstanceId.length+"</font>" 
	    								+"</br>"+loginUserLanguageResource.confirmDelete;
	    	                		}

	    	                		Ext.Msg.confirm(loginUserLanguageResource.tip, deleteInfo, function (btn) {
	    	                            if (btn == "yes") {
	    	    	                		Ext.Ajax.request({
	    	    	                			method:'POST',
	    	    	                			url:context + '/operationMaintenanceController/deleteDeviceTabManagerInstance',
	    	    	                			success:function(response) {
	    	    	                				var data=Ext.JSON.decode(response.responseText);
	    	    	                				if (data.success) {
	    	    	                					Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.deleteSuccessfully);
	    	    	                	            	Ext.getCmp("operationMaintenanceDeviceTabManagerGridView_Id").getStore().load();
	    	    	                	            } else {
	    	    	                	            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.deleteFailed+"</font>");
	    	    	                	            }
	    	    	                			},
	    	    	                			failure:function(){
	    	    	                				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
	    	    	                			},
	    	    	                			params: {
	    	    	                				instanceIds: selectInstanceId.join(",")
	    	    	                	        }
	    	    	                		});
	    	                            }
	    	                        });
	    	                	} else {
	    	                        Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
	    	                    }
	                        	
	                        }
	            		},'-',{
	                        xtype: 'button',
	                        text: loginUserLanguageResource.save,
	                        disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
	                        iconCls: 'save',
	                        handler: function () {
	    	                	var operationMaintenanceDeviceTabManagerGridView = Ext.getCmp("operationMaintenanceDeviceTabManagerGridView_Id");
	    	                	
	    	                	var store=operationMaintenanceDeviceTabManagerGridView.getStore();
	    	                	var modifiedRecords = store.getModifiedRecords();
	    	                	
	    	                	var selectInstanceId=0;
	    	                	var selectionModel = operationMaintenanceDeviceTabManagerGridView.getSelectionModel();
	    	                    var selectionRecord = selectionModel.getSelection();
	    	                	if(selectionRecord.length>0){
	    	                		selectInstanceId=selectionRecord[0].data.instanceId;
	    	                	}
	    	                	
		                		var modifiedTabDisplayInstance=[];
		                		
		                		modifiedRecords.forEach(function(record) {
		                			var tabDisplayInstance={};
		                			tabDisplayInstance.id=record.data.instanceId;
		                			tabDisplayInstance.name_zh_CN=record.data.name_zh_CN;
		                			tabDisplayInstance.name_en=record.data.name_en;
		                			tabDisplayInstance.name_ru=record.data.name_ru;
		                			if(isNotVal(record.data.sort) && isNumber(record.data.sort)){
		                				tabDisplayInstance.sort=record.data.sort;
		                			}
		                			tabDisplayInstance.calculateType=0;
		                			if(record.data.calculateType==loginUserLanguageResource.SRPCalculate){
		                				tabDisplayInstance.calculateType=1;
		                			}else if(record.data.calculateType==loginUserLanguageResource.PCPCalculate){
		                				tabDisplayInstance.calculateType=2;
		                			}
		                			
		                			modifiedTabDisplayInstance.push(tabDisplayInstance);
		                	    });
		                		
		                		var instanceConfig={};
		                		instanceConfig.DeviceRealTimeMonitoring={};
		                		instanceConfig.DeviceHistoryQuery={};
		                		instanceConfig.PrimaryDevice={};
		                		
		                		instanceConfig.DeviceRealTimeMonitoring.SceneModel=Ext.getCmp('calculationModel_showRealtimeSceneModel_Id').getValue();
		                		instanceConfig.DeviceRealTimeMonitoring.WellboreAnalysis=Ext.getCmp('calculationModel_showRealtimeWellboreAnalysis_Id').getValue();
		                		instanceConfig.DeviceRealTimeMonitoring.SurfaceAnalysis=Ext.getCmp('calculationModel_showRealtimeSurfaceAnalysis_Id').getValue();
		                		instanceConfig.DeviceRealTimeMonitoring.TrendCurve=Ext.getCmp('calculationModel_showRealtimeTrendCurve_Id').getValue();
		                		instanceConfig.DeviceRealTimeMonitoring.DynamicData=Ext.getCmp('calculationModel_showRealtimeDynamicData_Id').getValue();
		                		instanceConfig.DeviceRealTimeMonitoring.DeviceControl=Ext.getCmp('calculationModel_showRealtimeDeviceControl_Id').getValue();
		                		instanceConfig.DeviceRealTimeMonitoring.DeviceInformation=Ext.getCmp('calculationModel_showRealtimeDeviceInformation_Id').getValue();
		                		
		                		instanceConfig.DeviceRealTimeMonitoring.RodStressChart_MaxRodStress=Ext.getCmp('calculationModel_rodStressChart_maxRodStress_Id').getValue();
		                		instanceConfig.DeviceRealTimeMonitoring.RodStressChart_RodStressRange=Ext.getCmp('calculationModel_rodStressChart_rodStressRange_Id').getValue();
		                		
		                		
		                		
		                		instanceConfig.DeviceHistoryQuery.TrendCurve=Ext.getCmp('calculationModel_showHistoryTrendCurve_Id').getValue();
		                		instanceConfig.DeviceHistoryQuery.TiledDiagram=Ext.getCmp('calculationModel_showHistoryTiledDiagram_Id').getValue();
		                		instanceConfig.DeviceHistoryQuery.DiagramOverlay=Ext.getCmp('calculationModel_showHistoryDiagramOverlay_Id').getValue();
		                		
		                		instanceConfig.PrimaryDevice.AdditionalInformation=Ext.getCmp('calculationModel_showPrimaryDeviceAdditionalInformation_Id').getValue();
		                		instanceConfig.PrimaryDevice.AuxiliaryDevice=Ext.getCmp('calculationModel_showPrimaryDeviceAuxiliaryDevice_Id').getValue();
		                		instanceConfig.PrimaryDevice.VideoConfig=Ext.getCmp('calculationModel_showPrimaryDeviceVideoConfig_Id').getValue();
		                		instanceConfig.PrimaryDevice.CalculateDataConfig=Ext.getCmp('calculationModel_showPrimaryDeviceCalculateDataConfig_Id').getValue();
		                		instanceConfig.PrimaryDevice.FSDiagramConstruction=Ext.getCmp('calculationModel_showPrimaryDeviceFSDiagramConstruction_Id').getValue();
		                		instanceConfig.PrimaryDevice.SystemParameterConfig=Ext.getCmp('calculationModel_showPrimaryDeviceSystemParameterConfiguration_Id').getValue();
		                		
		                		instanceConfig.PrimaryDevice.IntelligentFrequencyConversion=Ext.getCmp('calculationModel_showPrimaryDeviceIntelligentFrequencyConversion_Id').getValue();
		                		instanceConfig.PrimaryDevice.InterlockProtection=Ext.getCmp('calculationModel_showPrimaryDeviceInterlockProtection_Id').getValue();
		                		instanceConfig.PrimaryDevice.DiagramFiltering=Ext.getCmp('calculationModel_showPrimaryDeviceDiagramFiltering_Id').getValue();
		                		
		                		instanceConfig.PrimaryDevice.SceneModel=Ext.getCmp('calculationModel_showSceneModel_Id').getValue();
		                		instanceConfig.PrimaryDevice.CBMParameters=Ext.getCmp('calculationModel_showPrimaryDeviceCBMParameters_Id').getValue();
		                		Ext.Ajax.request({
		                			method:'POST',
		                			url:context + '/operationMaintenanceController/saveDeviceTabManagerInstance',
		                			success:function(response) {
		                				var data=Ext.JSON.decode(response.responseText);
		                				
		                				if (data.success) {
		                	            	Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.savedSuccessfully);
		                	            	store.commitChanges();
		                	            	
		                	            	Ext.getCmp("operationMaintenanceDeviceTabManagerGridView_Id").getStore().load();
		                	            } else {
		                	            	Ext.MessageBox.alert(loginUserLanguageResource.tip,"<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
		                	            }
		                			},
		                			failure:function(){
		                				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		                			},
		                			params: {
		                				data: JSON.stringify(modifiedTabDisplayInstance),
		                				selectInstanceId: selectInstanceId,
		                				instanceConfig: JSON.stringify(instanceConfig)
		                	        }
		                		});
		                	
	                        }
	            		}],
	        			items:[{
	        				region: 'west',
	        				title: loginUserLanguageResource.instanceList,
	        				width:'45%',
	        				layout: 'fit',
	        				collapsible: true,
	        				id:'OperationMaintenanceDeviceTabManangerPanel_Id'
	        			},{
	        				region: 'center',
	        				title: loginUserLanguageResource.displayContentConfig,
	        				id:'OperationMaintenanceDeviceTabManagerContentConfigPanel_Id',
	        				layout: 'border',
	        			    bodyStyle: 'background-color:#ffffff;',
	                        items: [{
	                            region: 'center',
	                            height: '1500px',
	                            xtype: 'form',
	                            border: false,
	                            id: "OperationMaintenanceDeviceTabManagerContentSubFormId",
	                            bodyPadding: 10,
	                            items: [{
	                                xtype: 'form',
	                                bodyPadding: 10,
	                                fieldDefaults: {
	                                    labelAlign: 'right',
	                                    labelWidth: 100,
	                                    msgTarget: 'side'
	                                },
	                                items: [
	        				            // 第一个 FieldSet
	                                    {
	                                        xtype: 'fieldset',
	                                        title: loginUserLanguageResource.realtimeMonitoringModule,
	                                        layout: 'column',
	                                        defaults: {
	                                            layout: 'form',
	                                            xtype: 'container',
	                                            defaultType: 'textfield',
	                                            style: 'width: 33%'
	                                        },
	                                        items: [{
	                                            items: [{
                                            			xtype: 'checkboxfield',
                                            			fieldLabel: loginUserLanguageResource.sceneModel,
                                            			name: 'calculationModel.showRealtimeSceneModel',
                                            			id: 'calculationModel_showRealtimeSceneModel_Id',
                                            			checked: false
                                            		},{
    	    				                        	xtype: 'checkboxfield',
    	                                        	    fieldLabel: loginUserLanguageResource.trendCurve,
    	                                        	    name: 'calculationModel.showRealtimeTrendCurve',
    	                                        	    id: 'calculationModel_showRealtimeTrendCurve_Id',
    	                                        	    checked: false
    	    				                        },{
    	    				                        	xtype: 'checkboxfield',
    	                                        	    fieldLabel: loginUserLanguageResource.deviceInformation,
    	                                        	    name: 'calculationModel.showRealtimeDeviceInformation',
    	                                        	    id: 'calculationModel_showRealtimeDeviceInformation_Id',
    	                                        	    checked: false
    	    				                        }]
	        				                }, {
	                                            items: [{
                                            		xtype: 'checkboxfield',
                                            	    fieldLabel: loginUserLanguageResource.wellboreAnalysis,
                                            	    name: 'calculationModel.showRealtimeWellboreAnalysis',
                                            	    id: 'calculationModel_showRealtimeWellboreAnalysis_Id',
                                            	    checked: false
                                            	},{
                                            		xtype: 'checkboxfield',
                                            	    fieldLabel: loginUserLanguageResource.dynamicData,
                                            	    name: 'calculationModel.showRealtimeDynamicData',
                                            	    id: 'calculationModel_showRealtimeDynamicData_Id',
                                            	    checked: false
                                            	}]
	        				                }, {
	                                            items: [{
	                                            	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.surfaceAnalysis,
	                                        	    name: 'calculationModel.showRealtimeSurfaceAnalysis',
	                                        	    id: 'calculationModel_showRealtimeSurfaceAnalysis_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.deviceControl,
	                                        	    name: 'calculationModel.showRealtimeDeviceControl',
	                                        	    id: 'calculationModel_showRealtimeDeviceControl_Id',
	                                        	    checked: false
	    				                        }]
	        				                },{
	        				                    xtype: 'container',        // 外层容器，负责占满整行
	        				                    style: 'width: 100%',      // 覆盖默认的33%，实现跨列
	        				                    layout: 'form',            // 保持与内部一致
	        				                    items: [
	        				                        {
	        				                            xtype: 'checkboxgroup',
	        				                            fieldLabel: loginUserLanguageResource.rodStressChartDisplayContent,
	        				                            labelWidth: 100,
	        				                            // 使用 hbox 布局让选项强制在一行（或通过 columns 和宽度控制）
	        				                            layout: {
	        				                                type: 'hbox',
	        				                                align: 'middle'
	        				                            },
	        				                            defaults: {
	        				                                margin: '0 15 0 0'   // 选项之间的右间隙
	        				                            },
	        				                            items: [
	        				                                {
	        				                                	boxLabel: loginUserLanguageResource.maxRodStress,
	                                                            name: 'calculationModel.rodStressChart_maxRodStress',
	                                                            id: 'calculationModel_rodStressChart_maxRodStress_Id',
	        				                                    checked: false,
	        				                                    flex: 1          // 可选，让选项均匀分布
	        				                                },
	        				                                {
	        				                                	boxLabel: loginUserLanguageResource.rodStressRange,
	                                                            name: 'calculationModel.rodStressChart_rodStressRange',
	                                                            id: 'calculationModel_rodStressChart_rodStressRange_Id',
	        				                                    checked: false,
	        				                                    flex: 1
	        				                                }
	        				                            ]
	        				                        }
	        				                    ]
	        				                }]
	        				            },{
	                                        xtype: 'fieldset',
	                                        title: loginUserLanguageResource.historyQueryModule,
	                                        layout: 'column',
	                                        defaults: {
	                                            layout: 'form',
	                                            xtype: 'container',
	                                            defaultType: 'textfield',
	                                            style: 'width: 33%'
	                                        },
	                                        items: [{
	                                            items: [{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.trendCurve,
	                                        	    name: 'calculationModel.showHistoryTrendCurve',
	                                        	    id: 'calculationModel_showHistoryTrendCurve_Id',
	                                        	    checked: false
	    				                        }]
	        				                }, {
	                                            items: [{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.tiledDiagram,
	                                        	    name: 'calculationModel.showHistoryTiledDiagram',
	                                        	    id: 'calculationModel_showHistoryTiledDiagram_Id',
	                                        	    checked: false
	    				                        }]
	        				                }, {
	                                            items: [{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.diagramOverlay,
	                                        	    name: 'calculationModel.showHistoryDiagramOverlay',
	                                        	    id: 'calculationModel_showHistoryDiagramOverlay_Id',
	                                        	    checked: false
	    				                        }]
	        				                }]
	        				            },{
	                                        xtype: 'fieldset',
	                                        title: loginUserLanguageResource.primaryDeviceModule,
	                                        layout: 'column',
	                                        defaults: {
	                                            layout: 'form',
	                                            xtype: 'container',
	                                            defaultType: 'textfield',
	                                            style: 'width: 33%'
	                                        },
	                                        items: [{
	                                            items: [{
	                                            	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.additionalInformation,
	                                        	    name: 'calculationModel.showPrimaryDeviceAdditionalInformation',
	                                        	    id: 'calculationModel_showPrimaryDeviceAdditionalInformation_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.calculateDataConfig,
	                                        	    name: 'calculationModel.showPrimaryDeviceCalculateDataConfig',
	                                        	    id: 'calculationModel_showPrimaryDeviceCalculateDataConfig_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.intelligentFrequencyConversion,
	                                        	    name: 'calculationModel.showPrimaryDeviceIntelligentFrequencyConversion',
	                                        	    id: 'calculationModel_showPrimaryDeviceIntelligentFrequencyConversion_Id',
	                                        	    checked: false
	    				                        },{
	                                            	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.sceneModel,
	                                        	    name: 'calculationModel.showSceneModel',
	                                        	    id: 'calculationModel_showSceneModel_Id',
	                                        	    checked: false
	    				                        }]
	        				                }, {
	                                            items: [{
	                                            	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.auxiliaryDevice,
	                                        	    name: 'calculationModel.showPrimaryDeviceAuxiliaryDevice',
	                                        	    id: 'calculationModel_showPrimaryDeviceAuxiliaryDevice_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.fsDiagramConstruction,
	                                        	    name: 'calculationModel.showPrimaryDeviceFSDiagramConstruction',
	                                        	    id: 'calculationModel_showPrimaryDeviceFSDiagramConstruction_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.interlockProtection,
	                                        	    name: 'calculationModel.showPrimaryDeviceInterlockProtection',
	                                        	    id: 'calculationModel_showPrimaryDeviceInterlockProtection_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.CBMParameters,
	                                        	    name: 'calculationModel.showPrimaryDeviceCBMParameters',
	                                        	    id: 'calculationModel_showPrimaryDeviceCBMParameters_Id',
	                                        	    checked: false
	    				                        }]
	        				                }, {
	                                            items: [{
	                                            	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.videoConfig,
	                                        	    name: 'calculationModel.showPrimaryDeviceVideoConfig',
	                                        	    id: 'calculationModel_showPrimaryDeviceVideoConfig_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.systemParameterConfiguration,
	                                        	    name: 'calculationModel.showPrimaryDeviceSystemParameterConfiguration',
	                                        	    id: 'calculationModel_showPrimaryDeviceSystemParameterConfiguration_Id',
	                                        	    checked: false
	    				                        },{
	    				                        	xtype: 'checkboxfield',
	                                        	    fieldLabel: loginUserLanguageResource.diagramFiltering,
	                                        	    name: 'calculationModel.showPrimaryDeviceDiagramFiltering',
	                                        	    id: 'calculationModel_showPrimaryDeviceDiagramFiltering_Id',
	                                        	    checked: false
	    				                        }]
	        				                }]
	        				            }
	        				        ]
	        				    }]
	        	            }]
	        			}]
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
	        			tabchange: function (tabPanel, newCard,oldCard, obj) {
	    					if(newCard.id=="OperationMaintenanceDeviceTypeMaintenancePanel_Id"){
        						var deviceTypeMaintenanceTreeGridView = Ext.getCmp("deviceTypeMaintenanceTreeGridView_Id");
                                if (isNotVal(deviceTypeMaintenanceTreeGridView)) {
                                	deviceTypeMaintenanceTreeGridView.getStore().load();
                                }else{
                                	Ext.create("AP.store.operationMaintenance.TabManagerInfoStore");
                                }
        					}else if(newCard.id=="OperationMaintenanceDeviceTabManagerTabPanel_Id"){
        						var operationMaintenanceDeviceTabManagerGridView = Ext.getCmp("operationMaintenanceDeviceTabManagerGridView_Id");
                                if (isNotVal(operationMaintenanceDeviceTabManagerGridView)) {
                                	operationMaintenanceDeviceTabManagerGridView.getStore().load();
                                }else{
                                	Ext.create("AP.store.operationMaintenance.DeviceTabManagerInfoStore");
                                }
        					}
	    				}
	    			}
        		},{
        			title: loginUserLanguageResource.memoryCurve,
        			id:'OperationMaintenanceMonitorCurveTabPanel_Id',
        			hidden: true,
        			layout: 'fit',
        		    tbar: [{
                        xtype: 'button',
                        text: loginUserLanguageResource.refresh,
                        iconCls: 'note-refresh',
                        hidden:false,
                        handler: function (v, o) {
                        	
                        	
                        	Ext.getCmp('OperationMaintenanceMonitorCurveStartDate_Id').setValue('');
                        	Ext.getCmp('OperationMaintenanceMonitorCurveStartDate_Id').setRawValue('');
                        	Ext.getCmp('OperationMaintenanceMonitorCurveStartTime_Hour_Id').setValue('');
                        	Ext.getCmp('OperationMaintenanceMonitorCurveStartTime_Minute_Id').setValue('');
                        	
                            Ext.getCmp('OperationMaintenanceMonitorCurveEndDate_Id').setValue('');
                            Ext.getCmp('OperationMaintenanceMonitorCurveEndDate_Id').setRawValue('');
                            Ext.getCmp('OperationMaintenanceMonitorCurveEndTime_Hour_Id').setValue('');
                        	Ext.getCmp('OperationMaintenanceMonitorCurveEndTime_Minute_Id').setValue('');
                        	
                        	getOperationMaintenanceMonitorCurveData();
                        }
            		},'-',{
                        xtype: 'datefield',
                        anchor: '100%',
                        fieldLabel: loginUserLanguageResource.range,
                        labelWidth: getLabelWidth(loginUserLanguageResource.range,loginUserLanguage),
                        width: getLabelWidth(loginUserLanguageResource.range,loginUserLanguage)+100,
                        format: 'Y-m-d',
                        value: '',
                        editable:false,
                        id: 'OperationMaintenanceMonitorCurveStartDate_Id',
                        listeners: {
                        	select: function (combo, record, index) {
                        		
                        	}
                        }
                    },{
                    	xtype: 'numberfield',
                    	id: 'OperationMaintenanceMonitorCurveStartTime_Hour_Id',
                        fieldLabel: loginUserLanguageResource.hour,
                        labelWidth: getLabelWidth(loginUserLanguageResource.hour,loginUserLanguage),
                        width: getLabelWidth(loginUserLanguageResource.hour,loginUserLanguage)+45,
                        minValue: 0,
                        maxValue: 23,
                        value:'',
                        msgTarget: 'none',
                        regex:/^(2[0-3]|[0-1]?\d|\*|-|\/)$/,
                        listeners: {
                        	blur: function (field, event, eOpts) {
                        		var r = /^(2[0-3]|[0-1]?\d|\*|-|\/)$/;
                        		var flag=r.test(field.value);
                        		if(!flag){
                        			Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                        			field.focus(true, 100);
                        		}
                            }
                        }
                    },{
                    	xtype: 'numberfield',
                    	id: 'OperationMaintenanceMonitorCurveStartTime_Minute_Id',
                    	fieldLabel: loginUserLanguageResource.minute,
                        labelWidth: getLabelWidth(loginUserLanguageResource.minute,loginUserLanguage),
                        width: getLabelWidth(loginUserLanguageResource.minute,loginUserLanguage)+45,
                        minValue: 0,
                        maxValue: 59,
                        value:'',
                        msgTarget: 'none',
                        regex:/^[1-5]?\d([\/-][1-5]?\d)?$/,
                        listeners: {
                        	blur: function (field, event, eOpts) {
                        		var r = /^[1-5]?\d([\/-][1-5]?\d)?$/;
                        		var flag=r.test(field.value);
                        		if(!flag){
                        			Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                        			field.focus(true, 100);
                        		}
                            }
                        }
                    },{
                        xtype: 'datefield',
                        anchor: '100%',
                        fieldLabel: loginUserLanguageResource.timeTo,
                        labelWidth: getLabelWidth(loginUserLanguageResource.timeTo,loginUserLanguage),
                        width: getLabelWidth(loginUserLanguageResource.timeTo,loginUserLanguage)+95,
                        format: 'Y-m-d',
                        value: '',
                        editable:false,
                        id: 'OperationMaintenanceMonitorCurveEndDate_Id',
                        listeners: {
                        	select: function (combo, record, index) {
                        		
                        	}
                        }
                    },{
                    	xtype: 'numberfield',
                    	id: 'OperationMaintenanceMonitorCurveEndTime_Hour_Id',
                    	fieldLabel: loginUserLanguageResource.hour,
                        labelWidth: getLabelWidth(loginUserLanguageResource.hour,loginUserLanguage),
                        width: getLabelWidth(loginUserLanguageResource.hour,loginUserLanguage)+45,
                        minValue: 0,
                        maxValue: 23,
                        value:'',
                        msgTarget: 'none',
                        regex:/^(2[0-3]|[0-1]?\d|\*|-|\/)$/,
                        listeners: {
                        	blur: function (field, event, eOpts) {
                        		var r = /^(2[0-3]|[0-1]?\d|\*|-|\/)$/;
                        		var flag=r.test(field.value);
                        		if(!flag){
                        			Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                        			field.focus(true, 100);
                        		}
                            }
                        }
                    },{
                    	xtype: 'numberfield',
                    	id: 'OperationMaintenanceMonitorCurveEndTime_Minute_Id',
                        fieldLabel: loginUserLanguageResource.minute,
                        labelWidth: getLabelWidth(loginUserLanguageResource.minute,loginUserLanguage),
                        width: getLabelWidth(loginUserLanguageResource.minute,loginUserLanguage)+45,
                        minValue: 0,
                        maxValue: 59,
                        value:'',
                        msgTarget: 'none',
                        regex:/^[1-5]?\d([\/-][1-5]?\d)?$/,
                        listeners: {
                        	blur: function (field, event, eOpts) {
                        		var r = /^[1-5]?\d([\/-][1-5]?\d)?$/;
                        		var flag=r.test(field.value);
                        		if(!flag){
                        			Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                        			field.focus(true, 100);
                        		}
                            }
                        }
                    },'-',{
                        xtype: 'button',
                        text: loginUserLanguageResource.search,
                        iconCls: 'search',
                        handler: function () {
                        	var r = /^(2[0-3]|[0-1]?\d|\*|-|\/)$/;
                        	var r2 = /^[1-5]?\d([\/-][1-5]?\d)?$/;
                        	var startTime_Hour=Ext.getCmp('OperationMaintenanceMonitorCurveStartTime_Hour_Id').getValue();
                        	if(!r.test(startTime_Hour)){
                        		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                        		Ext.getCmp('OperationMaintenanceMonitorCurveStartTime_Hour_Id').focus(true, 100);
                        		return;
                        	}
                        	var startTime_Minute=Ext.getCmp('OperationMaintenanceMonitorCurveStartTime_Minute_Id').getValue();
                        	if(!r2.test(startTime_Minute)){
                        		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                        		Ext.getCmp('OperationMaintenanceMonitorCurveStartTime_Minute_Id').focus(true, 100);
                        		return;
                        	}
                        	
                        	var endTime_Hour=Ext.getCmp('OperationMaintenanceMonitorCurveEndTime_Hour_Id').getValue();
                        	if(!r.test(endTime_Hour)){
                        		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                        		Ext.getCmp('OperationMaintenanceMonitorCurveEndTime_Hour_Id').focus(true, 100);
                        		return;
                        	}
                        	var endTime_Minute=Ext.getCmp('OperationMaintenanceMonitorCurveEndTime_Minute_Id').getValue();
                        	if(!r2.test(endTime_Minute)){
                        		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                        		Ext.getCmp('OperationMaintenanceMonitorCurveEndTime_Minute_Id').focus(true, 100);
                        		return;
                        	}
                        	
                        	getOperationMaintenanceMonitorCurveData();
                        }
                    }],
        		    html: '<div id="OperationMaintenanceMonitorCurveDiv_Id" style="width:100%;height:100%;"></div>',
        	        listeners: {
        	            resize: function (abstractcomponent, adjWidth, adjHeight, options) {
        	                if ($("#OperationMaintenanceMonitorCurveDiv_Id").highcharts() != undefined) {
        	                	highchartsResize("OperationMaintenanceMonitorCurveDiv_Id");
        	                }
        	            }
        	        }
        		},{
        			title: loginUserLanguageResource.lowerComputerProgramUpgrade,
        			id:'OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id',
        			layout: 'fit',
        			autoScroll: true,
        			scrollable: true,
            		tbar:{
            			xtype:"container",
            			border:false,
            			items:[{
            				xtype:"toolbar",
            				items:[{
                                xtype: 'button',
                                text: loginUserLanguageResource.refresh,
                                iconCls: 'note-refresh',
                                hidden:false,
                                handler: function (v, o) {
                                	loadLowerComputerProgramUpgradeDeviceList();
                                }
                    		},'-',deviceListDeviceCombo,'->',{
                    			xtype: 'button',
                    			text: loginUserLanguageResource.boxProgramUpgrade,
                    			iconCls: 'downlink',
                    			disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                    			handler: function (v, o) {
                    				selectList=[];
                    				selectDeviceNameList=[];
                                	if(lowerComputerProgramUpgradeJspreadsheetHelper!=null && lowerComputerProgramUpgradeJspreadsheetHelper.sheet!=null){
                                    	var checkedRows=lowerComputerProgramUpgradeJspreadsheetHelper.getCheckedRows();
                                    	for(var i=0;i<checkedRows.length;i++){
                                        	selectList.push(checkedRows[i]);
                                        	selectDeviceNameList.push(lowerComputerProgramUpgradeJspreadsheetHelper.getCellValueByDataIndex(checkedRows[i],'deviceName'));
                                        }
                                	}
                                	
                                	if(selectList.length>0){
                                		var programType=programType=loginUserLanguageResource.boxProgram;
                                		var deviceName='';
                                		for(var i=0;i<selectDeviceNameList.length;i++){
                                			deviceName+=selectDeviceNameList[i];
                                			if(i!=selectDeviceNameList.length-1){
                                				deviceName+=',';
                                			}
                                		}
                                		
                                		var confirmInfo = programType+'</br>'
                                			+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
                                			+loginUserLanguageResource.confirmDownlink;
                                		Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
                                			if (btn == "yes") {
                                				for(var i=0;i<selectList.length;i++){
                                					lowerComputerProgramUpgradeJspreadsheetHelper.setCellValueByDataIndex(selectList[i],'boxDownlinkStatus',loginUserLanguageResource.waitingForDownlink);
                                				}
                                				lowerComputerProgramBatchUpgrade(selectList,'box');
                                		    }
                                		});
                                	}else{
                                		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.checkOne);
                                	}
                    			}
                    		},'-',{
                    			xtype: 'button',
                    			text: loginUserLanguageResource.acProgramUpgrade,
                    			iconCls: 'downlink',
                    			disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                    			handler: function (v, o) {
                    				selectList=[];
                    				selectDeviceNameList=[];
                                	if(lowerComputerProgramUpgradeJspreadsheetHelper!=null && lowerComputerProgramUpgradeJspreadsheetHelper.sheet!=null){
                                    	var checkedRows=lowerComputerProgramUpgradeJspreadsheetHelper.getCheckedRows();
                                    	for(var i=0;i<checkedRows.length;i++){
                                        	selectList.push(checkedRows[i]);
                                        	selectDeviceNameList.push(lowerComputerProgramUpgradeJspreadsheetHelper.getCellValueByDataIndex(checkedRows[i],'deviceName'));
                                        }
                                	}
                                	
                                	if(selectList.length>0){
                                		var programType=programType=loginUserLanguageResource.acProgram;
                                		var deviceName='';
                                		for(var i=0;i<selectDeviceNameList.length;i++){
                                			deviceName+=selectDeviceNameList[i];
                                			if(i!=selectDeviceNameList.length-1){
                                				deviceName+=',';
                                			}
                                		}
                                		
                                		var confirmInfo = programType+'</br>'
                                			+loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font></br>"
                                			+loginUserLanguageResource.confirmDownlink;
                                		Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btn) {
                                			if (btn == "yes") {
                                				for(var i=0;i<selectList.length;i++){
                                					lowerComputerProgramUpgradeJspreadsheetHelper.setCellValueByDataIndex(selectList[i],'acDownlinkStatus',loginUserLanguageResource.waitingForDownlink);
                                				}
                                				lowerComputerProgramBatchUpgrade(selectList,'ac');
                                		    }
                                		});
                                	}else{
                                		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.checkOne);
                                	}
                    			}
                    		},'-',{
                    			xtype: 'button',
                    			text: loginUserLanguageResource.statusDetection,
                    			iconCls: 'uplink',
                    			disabled:loginUserOperationMaintenanceModuleRight.editFlag!=1,
                    			handler: function (v, o) {
                    				deviceIdList=[];
                                	if(lowerComputerProgramUpgradeJspreadsheetHelper!=null && lowerComputerProgramUpgradeJspreadsheetHelper.sheet!=null){
                                    	var checkedRows=lowerComputerProgramUpgradeJspreadsheetHelper.getCheckedRows();
                                    	for(var i=0;i<checkedRows.length;i++){
                                        	deviceIdList.push(lowerComputerProgramUpgradeJspreadsheetHelper.getCellValueByDataIndex(checkedRows[i],'deviceId'));
                                        }
                                	}
                                	lowerComputerProgramVersionDataBatchUplink(deviceIdList,'');
                    			}
                    		}]
            			},{
            				xtype:"toolbar",
            				items:[{
            				    xtype: 'button',
            				    text: loginUserLanguageResource.selectAll,
            				    disabled: loginUserOperationMaintenanceModuleRight.editFlag != 1,
            				    pressed: false,
            				    handler: function (v, o) {
            				        lowerComputerProgramUpgradeSelectAll(true);
            				    }
            				}, {
            				    xtype: 'button',
            				    text: loginUserLanguageResource.deselectAll,
            				    disabled: loginUserOperationMaintenanceModuleRight.editFlag != 1,
            				    pressed: false,
            				    handler: function (v, o) {
            				        lowerComputerProgramUpgradeSelectAll(false);
            				    }
            				}]
            			}]
            		},
        		    html: '<div class="OperationMaintenanceLowerComputerProgramUpgradeContainer" style="width:100%;height:100%;"><div class="con" id="OperationMaintenanceLowerComputerProgramUpgradeDiv_Id"></div></div>',
        	        listeners: {
        	            resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
        	            	if (lowerComputerProgramUpgradeJspreadsheetHelper != null
        	            			&& lowerComputerProgramUpgradeJspreadsheetHelper.sheet != null) {
        	            		lowerComputerProgramUpgradeJspreadsheetHelper.fitColumns(width);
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
        			tabchange: function (tabPanel, newCard,oldCard, obj) {
    					if(newCard.id=="OperationMaintenanceBasicInfoPanel_Id"){
    						loadOemOperationConfigInfo();
    					}else if(newCard.id=="OperationMaintenanceBackupsInfoTabPanel_Id"){
    						var importExportActiveId = Ext.getCmp(newCard.id).getActiveTab().id;
    						if(importExportActiveId=="BatchExportModuleTreePanel_Id"){
	    						var treeGridPanel = Ext.getCmp("BatchExportModuleTreeGridPanel_Id");
	    			            if (isNotVal(treeGridPanel)) {
	    			            	treeGridPanel.getStore().load();
	    			            }else{
	    			            	Ext.create("AP.store.operationMaintenance.BatchExportModuleTreeInfoStore");
	    			            }
	    					}else if(importExportActiveId=="OperationMaintenanceDataImportTabPanel_Id"){
	    						var treeGridPanel = Ext.getCmp("BatchImportModuleTreeGridPanel_Id");
	    			            if (isNotVal(treeGridPanel)) {
	    			            	treeGridPanel.getStore().load();
	    			            }else{
	    			            	Ext.create("AP.store.operationMaintenance.BatchImportModuleTreeInfoStore");
	    			            }
	    					}
    					}else if(newCard.id=="OperationMaintenanceOEMInfoTabPanel_Id"){
    						loadOemConfigInfo();
    					}else if(newCard.id=='OperationMaintenanceMonitorCurveTabPanel_Id'){
    						getOperationMaintenanceMonitorCurveData();
    					}else if(newCard.id=='OperationMaintenanceTabManagerTabPanel_Id'){
    						var tabManagerTabPanelactiveId = Ext.getCmp("OperationMaintenanceTabManagerTabPanel_Id").getActiveTab().id;
    						if(tabManagerTabPanelactiveId=='OperationMaintenanceDeviceTypeMaintenancePanel_Id'){
        						var deviceTypeMaintenanceTreeGridView = Ext.getCmp("deviceTypeMaintenanceTreeGridView_Id");
                                if (isNotVal(deviceTypeMaintenanceTreeGridView)) {
                                	deviceTypeMaintenanceTreeGridView.getStore().load();
                                }else{
                                	Ext.create("AP.store.operationMaintenance.TabManagerInfoStore");
                                }
        					}else if(tabManagerTabPanelactiveId=='OperationMaintenanceDeviceTabManagerTabPanel_Id'){
        						var operationMaintenanceDeviceTabManagerGridView = Ext.getCmp("operationMaintenanceDeviceTabManagerGridView_Id");
                                if (isNotVal(operationMaintenanceDeviceTabManagerGridView)) {
                                	operationMaintenanceDeviceTabManagerGridView.getStore().load();
                                }else{
                                	Ext.create("AP.store.operationMaintenance.DeviceTabManagerInfoStore");
                                }
        					} 
    					}else if(newCard.id=="OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id"){
    						loadLowerComputerProgramUpgradeDeviceList();
    					}
    				}
    			}
        	}],
        	listeners: {
    			beforeclose: function ( panel, eOpts) {
    				
    			},
    			afterrender: function ( panel, eOpts) {
    				loadOemOperationConfigInfo();
    			}
    		}
        });
        me.callParent(arguments);
    }
});

function loadOemOperationConfigInfo(){
	if(Ext.getCmp("OperationMaintenanceBasicInfoPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceBasicInfoPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/operationMaintenanceController/loadOemConfigInfo',
		success:function(response) {
			if(Ext.getCmp("OperationMaintenanceBasicInfoPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceBasicInfoPanel_Id").getEl().unmask();
			}
			var data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				var configFile=data.configFile;
				initOemOperationConfigInfo(configFile);
//				alert(configFile.others.printLog);
			} else {
				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
			}
		},
		failure:function(){
			if(Ext.getCmp("OperationMaintenanceBasicInfoPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceBasicInfoPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			
		}
	});
}

function loadOemConfigInfo(){
	if(Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/operationMaintenanceController/loadOemConfigInfo',
		success:function(response) {
			if(Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id").getEl().unmask();
			}
			var data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				var configFile=data.configFile;
				initOemConfigInfo(configFile);
			} else {
				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
			}
		},
		failure:function(){
			if(Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			
		}
	});
}

function initOemConfigInfo(configFile){
	Ext.getCmp('operationMaintenance_OEM_ProjectName_Id').setValue(loginUserLanguageResource.projectName);
	Ext.getCmp('operationMaintenance_OEM_ProjectProfile_Id').setValue(loginUserLanguageResource.projectProfile);
	Ext.getCmp('operationMaintenance_OEM_ProjectLogo_Id').setRawValue(configFile.oem.logo);
	Ext.getCmp('operationMaintenance_OEM_ProjectFavicon_Id').setRawValue(configFile.oem.favicon);
	Ext.getCmp('operationMaintenance_OEM_ProjectLoginBackgroundImage_Id').setRawValue(configFile.oem.loginBackgroundImage);
	
	Ext.getCmp('operationMaintenance_OEM_HelpButtonIcon_Id').setRawValue(configFile.oem.helpButtonIcon);
	Ext.getCmp('operationMaintenance_OEM_ExitButtonIcon_Id').setRawValue(configFile.oem.exitButtonIcon);
	
	Ext.getCmp('operationMaintenance_OEM_SwitchButtonIcon_Id').setRawValue(configFile.oem.switchButtonIcon);
	Ext.getCmp('operationMaintenance_OEM_SwitchDisabledButtonIcon_Id').setRawValue(configFile.oem.switchDisabledButtonIcon);
}

function initOemOperationConfigInfo(configFile){
	Ext.getCmp('operationMaintenance_LogonLanguageCombox_Id').setRawValue(configFile.others.loginLanguage);
	Ext.getCmp('operationMaintenance_showLogo_Id').setValue(configFile.others.showLogo);
	Ext.getCmp('operationMaintenance_printLog_Id').setValue(configFile.others.printLog);
	Ext.getCmp('operationMaintenance_printAdLog_Id').setValue(configFile.others.printAdLog);
	Ext.getCmp('operationMaintenance_printExceptionLog_Id').setValue(configFile.others.printExceptionLog);
	
	if(configFile.others.timeEfficiencyUnit==1){
    	Ext.getCmp('operationMaintenance_timeEfficiencyUnit1_Id').setValue(true);
    }else{
    	Ext.getCmp('operationMaintenance_timeEfficiencyUnit2_Id').setValue(true);
    }
	Ext.getCmp('operationMaintenance_resourceMonitoringSaveData_Id').setValue(configFile.others.resourceMonitoringSaveData);
	Ext.getCmp('operationMaintenance_exportLimit_Id').setValue(configFile.others.exportLimit);
	
	Ext.getCmp('operationMaintenance_simulateAcqEnable_Id').setValue(configFile.others.simulateAcqEnable);
	Ext.getCmp('operationMaintenance_sendCycle_Id').setValue(configFile.others.sendCycle);
	
	Ext.getCmp('operationMaintenance_databaseMaintenanceCycle_Id').setValue(configFile.databaseMaintenance.cycle);
	Ext.getCmp('operationMaintenance_databaseMaintenanceStartTime_Id').setValue(configFile.databaseMaintenance.startTime);
	Ext.getCmp('operationMaintenance_databaseMaintenanceEndTime_Id').setValue(configFile.databaseMaintenance.endTime);
	
	Ext.getCmp('operationMaintenance_acqdata_hist_enabled_Id').setValue(configFile.databaseMaintenance.tableConfig.acqdata_hist.enabled);
	Ext.getCmp('operationMaintenance_acqrawdata_enabled_id').setValue(configFile.databaseMaintenance.tableConfig.acqrawdata.enabled);
	Ext.getCmp('operationMaintenance_alarminfo_hist_enabled_id').setValue(configFile.databaseMaintenance.tableConfig.alarminfo_hist.enabled);
	Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_enabled_id').setValue(configFile.databaseMaintenance.tableConfig.dailytotalcalculate_hist.enabled);
	Ext.getCmp('operationMaintenance_dailycalculationdata_enabled_id').setValue(configFile.databaseMaintenance.tableConfig.dailycalculationdata.enabled);
	Ext.getCmp('operationMaintenance_timingcalculationdata_enabled_id').setValue(configFile.databaseMaintenance.tableConfig.timingcalculationdata.enabled);
	Ext.getCmp('operationMaintenance_timingrecorddata_enabled_id').setValue(configFile.databaseMaintenance.tableConfig.timingrecorddata.enabled);
	Ext.getCmp('operationMaintenance_acqdata_vacuate_enabled_id').setValue(configFile.databaseMaintenance.tableConfig.acqdata_vacuate.enabled);
	
	Ext.getCmp('operationMaintenance_acqdata_hist_retentionTime_Id').setValue(configFile.databaseMaintenance.tableConfig.acqdata_hist.retentionTime);
	Ext.getCmp('operationMaintenance_acqrawdata_retentionTime_id').setValue(configFile.databaseMaintenance.tableConfig.acqrawdata.retentionTime);
	Ext.getCmp('operationMaintenance_alarminfo_hist_retentionTime_id').setValue(configFile.databaseMaintenance.tableConfig.alarminfo_hist.retentionTime);
	Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_retentionTime_id').setValue(configFile.databaseMaintenance.tableConfig.dailytotalcalculate_hist.retentionTime);
	Ext.getCmp('operationMaintenance_dailycalculationdata_retentionTime_id').setValue(configFile.databaseMaintenance.tableConfig.dailycalculationdata.retentionTime);
	Ext.getCmp('operationMaintenance_timingcalculationdata_retentionTim_id').setValue(configFile.databaseMaintenance.tableConfig.timingcalculationdata.retentionTime);
	Ext.getCmp('operationMaintenance_timingrecorddata_retentionTim_id').setValue(configFile.databaseMaintenance.tableConfig.timingrecorddata.retentionTime);
	Ext.getCmp('operationMaintenance_acqdata_vacuate_retentionTim_id').setValue(configFile.databaseMaintenance.tableConfig.acqdata_vacuate.retentionTime);
	
	Ext.getCmp('operationMaintenance_vacuateRecord_Id').setValue(configFile.dataVacuate.vacuateRecord);
	Ext.getCmp('operationMaintenance_vacuateSaveInterval_Id').setValue(configFile.dataVacuate.saveInterval);
	Ext.getCmp('operationMaintenance_vacuateSaveIntervalWaveRange_Id').setValue(configFile.dataVacuate.saveIntervalWaveRange);
	Ext.getCmp('operationMaintenance_vacuateThreshold_Id').setValue(configFile.dataVacuate.vacuateThreshold);
	
	Ext.getCmp('operationMaintenance_reportOffsetHour_Id').setValue(configFile.report.offsetHour);
	Ext.getCmp('operationMaintenance_reportInterval_Id').setValue(configFile.report.interval);
	
	if(configFile.others.simulateAcqEnable){
		Ext.getCmp('operationMaintenance_sendCycle_Id').enable();
	}else{
		Ext.getCmp('operationMaintenance_sendCycle_Id').disable();
	}
	
	if(configFile.databaseMaintenance.cycle<=0){
		Ext.getCmp('operationMaintenance_databaseMaintenanceStartTime_Id').disable();
		Ext.getCmp('operationMaintenance_databaseMaintenanceEndTime_Id').disable();
		
		Ext.getCmp('operationMaintenance_acqdata_hist_enabled_Id').disable();
		Ext.getCmp('operationMaintenance_acqrawdata_enabled_id').disable();
		Ext.getCmp('operationMaintenance_alarminfo_hist_enabled_id').disable();
		Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_enabled_id').disable();
		Ext.getCmp('operationMaintenance_dailycalculationdata_enabled_id').disable();
		Ext.getCmp('operationMaintenance_timingcalculationdata_enabled_id').disable();
		Ext.getCmp('operationMaintenance_timingrecorddata_enabled_id').disable();
		Ext.getCmp('operationMaintenance_acqdata_vacuate_enabled_id').disable();
		
		Ext.getCmp('operationMaintenance_acqdata_hist_retentionTime_Id').disable();
		Ext.getCmp('operationMaintenance_acqrawdata_retentionTime_id').disable();
		Ext.getCmp('operationMaintenance_alarminfo_hist_retentionTime_id').disable();
		Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_retentionTime_id').disable();
		Ext.getCmp('operationMaintenance_dailycalculationdata_retentionTime_id').disable();
		Ext.getCmp('operationMaintenance_timingcalculationdata_retentionTim_id').disable();
		Ext.getCmp('operationMaintenance_timingrecorddata_retentionTim_id').disable();
		Ext.getCmp('operationMaintenance_acqdata_vacuate_retentionTim_id').disable();
	}else{
		Ext.getCmp('operationMaintenance_databaseMaintenanceStartTime_Id').enable();
		Ext.getCmp('operationMaintenance_databaseMaintenanceEndTime_Id').enable();
		
		Ext.getCmp('operationMaintenance_acqdata_hist_enabled_Id').enable();
		Ext.getCmp('operationMaintenance_acqrawdata_enabled_id').enable();
		Ext.getCmp('operationMaintenance_alarminfo_hist_enabled_id').enable();
		Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_enabled_id').enable();
		Ext.getCmp('operationMaintenance_dailycalculationdata_enabled_id').enable();
		Ext.getCmp('operationMaintenance_timingcalculationdata_enabled_id').enable();
		Ext.getCmp('operationMaintenance_timingrecorddata_enabled_id').enable();
		Ext.getCmp('operationMaintenance_acqdata_vacuate_enabled_id').enable();
		
		Ext.getCmp('operationMaintenance_acqdata_hist_retentionTime_Id').enable();
		Ext.getCmp('operationMaintenance_acqrawdata_retentionTime_id').enable();
		Ext.getCmp('operationMaintenance_alarminfo_hist_retentionTime_id').enable();
		Ext.getCmp('operationMaintenance_dailytotalcalculate_hist_retentionTime_id').enable();
		Ext.getCmp('operationMaintenance_dailycalculationdata_retentionTime_id').enable();
		Ext.getCmp('operationMaintenance_timingcalculationdata_retentionTim_id').enable();
		Ext.getCmp('operationMaintenance_timingrecorddata_retentionTim_id').enable();
		Ext.getCmp('operationMaintenance_acqdata_vacuate_retentionTim_id').enable();
	}
	
}

function submitOperationMaintenanceImportedFile(){
	var code=Ext.getCmp("BatchExportModuleDataListSelectCode_Id").getValue();
	if(code.toUpperCase()=='module'.toUpperCase()){
		submitBackupModuleFile();
    }else if(code.toUpperCase()=='dataDictionary'.toUpperCase()){
    	submitBackupDataDictionaryFile();
    }else if(code.toUpperCase()=='organization'.toUpperCase()){
    	submitBackupOrganizationFile();
    }else if(code.toUpperCase()=='role'.toUpperCase()){
    	submitBackupImportedRoleFile();
    }else if(code.toUpperCase()=='user'.toUpperCase()){
    	submitBackupUserFile();
    }else if(code.toUpperCase()=='auxiliaryDevice'.toUpperCase()){
    	submitAuxiliaryDeviceBackupData();
    }else if(code.toUpperCase()=='primaryDevice'.toUpperCase()){
    	submitPrimaryDeviceBackupData();
    }else if(code.toUpperCase()=='protocol'.toUpperCase()){
    	submitProtocolBackupData();
    }else if(code.toUpperCase()=='acqUnit'.toUpperCase()){
    	submitAcqUnitBackupData();
    }else if(code.toUpperCase()=='displayUnit'.toUpperCase()){
    	submitDisplayUnitBackupData();
    }else if(code.toUpperCase()=='alarmUnit'.toUpperCase()){
    	submitAlarmUnitBackupData();
    }else if(code.toUpperCase()=='reportUnit'.toUpperCase()){
    	submitReportUnitBackupData();
    }else if(code.toUpperCase()=='acqInstance'.toUpperCase()){
    	submitAcqInstanceBackupData();
    }else if(code.toUpperCase()=='displayInstance'.toUpperCase()){
    	submitDisplayInstanceBackupData();
    }else if(code.toUpperCase()=='alarmInstance'.toUpperCase()){
    	submitAlarmInstanceBackupData();
    }else if(code.toUpperCase()=='reportInstance'.toUpperCase()){
    	submitReportInstanceBackupData();
    }
}

function oneKeyBackupData(){
	var records = Ext.getCmp("BatchExportModuleTreeGridPanel_Id").store.data.items;
	var selectedRecordCodeArr=[];
	
	Ext.Array.each(records, function (name, index, countriesItSelf) {
        var checked=records[index].get('checked');
        var enabled=!records[index].get('disabled');
        if(enabled && checked){
            var code = records[index].get('code');
            selectedRecordCodeArr.push(code);
        }
    });
	
	if (selectedRecordCodeArr.length > 0) {
		Ext.Array.each(selectedRecordCodeArr, function (name, index, countriesItSelf) {
	        setTimeout(() => {
	        	var code = selectedRecordCodeArr[index];
		        if(code.toUpperCase()=='module'.toUpperCase()){
		        	exportModuleBackupData();
		        }else if(code.toUpperCase()=='dataDictionary'.toUpperCase()){
		        	exportDataDictionaryBackupData();
		        }else if(code.toUpperCase()=='organization'.toUpperCase()){
		        	exportOrganizationBackupData();
		        }else if(code.toUpperCase()=='role'.toUpperCase()){
		        	exportRoleBackupData();
		        }else if(code.toUpperCase()=='user'.toUpperCase()){
		        	exportUserBackupData();
		        }else if(code.toUpperCase()=='auxiliaryDevice'.toUpperCase()){
		        	exportAuxiliaryDeviceBackupData();
		        }else if(code.toUpperCase()=='primaryDevice'.toUpperCase()){
		        	exportPrimaryDeviceBackupData();
		        }else if(code.toUpperCase()=='protocol'.toUpperCase()){
		        	exportProtocolBackupData();
		        }else if(code.toUpperCase()=='acqUnit'.toUpperCase()){
		        	exportAcqUnitBackupData();
		        }else if(code.toUpperCase()=='displayUnit'.toUpperCase()){
		        	exportDisplayUnitBackupData();
		        }else if(code.toUpperCase()=='alarmUnit'.toUpperCase()){
		        	exportAlarmUnitBackupData();
		        }else if(code.toUpperCase()=='reportUnit'.toUpperCase()){
		        	exportReportUnitBackupData();
		        }else if(code.toUpperCase()=='acqInstance'.toUpperCase()){
		        	exportAcqInstanceBackupData();
		        }else if(code.toUpperCase()=='displayInstance'.toUpperCase()){
		        	exportDisplayInstanceBackupData();
		        }else if(code.toUpperCase()=='alarmInstance'.toUpperCase()){
		        	exportAlarmInstanceBackupData();
		        }else if(code.toUpperCase()=='reportInstance'.toUpperCase()){
		        	exportReportInstanceBackupData();
		        }
	        	console.log('export data:'+code);
            }, 1000*index);
	    });
		Ext.getCmp("BatchExportModuleTreeGridPanel_Id").getStore().commitChanges();
	} else {
    	Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    }
}
function exportModuleBackupData(){
	var url = context + '/moduleManagerController/exportModuleCompleteData';
	var timestamp=new Date().getTime();
	var key='exportModuleCompleteData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.moduleExportFileName)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportDataDictionaryBackupData(){
	var url = context + '/systemdataInfoController/exportDataDictionaryCompleteData';
	var timestamp=new Date().getTime();
	var key='exportDataDictionaryCompleteData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.dataDictionaryExportFileName)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportOrganizationBackupData(){
	var url = context + '/orgManagerController/exportOrganizationCompleteData';
	
	var timestamp=new Date().getTime();
	var key='exportOrganizationCompleteData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.organizationExportFileName)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportUserBackupData(){
	var url = context + '/userManagerController/exportUserCompleteData';
	var timestamp=new Date().getTime();
	var key='exportUserCompleteData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.userExportFileName)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportRoleBackupData(){
	var url = context + '/roleManagerController/exportRoleCompleteData';
	var timestamp=new Date().getTime();
	var key='exportRoleCompleteData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.roleExportFileName)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportProtocolBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllProtocolData';
	var timestamp=new Date().getTime();
	var key='exportProtocolBackupData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportProtocol)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportAcqUnitBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllProtocolAcqUnitData';
	var timestamp=new Date().getTime();
	var key='exportAllProtocolAcqUnitData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportAcqUnit)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportDisplayUnitBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllProtocolDisplayUnitData';
	var timestamp=new Date().getTime();
	var key='exportAllProtocolDisplayUnitData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportDisplayUnit)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportAlarmUnitBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllProtocolAlarmUnitData';
	var timestamp=new Date().getTime();
	var key='exportAllProtocolAlarmUnitData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportAlarmUnit)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportReportUnitBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllReportUnitData';
	var timestamp=new Date().getTime();
	var key='exportAllReportUnitData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportReportUnit)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportAcqInstanceBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllProtocolAcqInstanceData';
	var timestamp=new Date().getTime();
	var key='exportAllProtocolAcqInstanceData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportAcqInstance)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportDisplayInstanceBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllProtocolDisplayInstanceData';
	var timestamp=new Date().getTime();
	var key='exportAllProtocolDisplayInstanceData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportDisplayInstance)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportAlarmInstanceBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllProtocolAlarmInstanceData';
	var timestamp=new Date().getTime();
	var key='exportAllProtocolAlarmInstanceData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportAlarmInstance)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportReportInstanceBackupData(){
	var url = context + '/acquisitionUnitManagerController/exportAllReportInstanceData';
	var timestamp=new Date().getTime();
	var key='exportReportInstanceBackupData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.exportReportInstance)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
    downloadFile(url + '?flag=true' + param);
}

function exportPrimaryDeviceBackupData(){
	var url = context + '/wellInformationManagerController/exportDeviceCompleteData';
	
	var timestamp=new Date().getTime();
	var key='exportPrimaryDeviceBackupData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	
	
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(loginUserLanguageResource.primaryDdeviceExportFileName)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
//    openExcelWindow(url + '?flag=true' + param);
    downloadFile(url + '?flag=true' + param);
}

function exportAuxiliaryDeviceBackupData(){
    var fileName=loginUserLanguageResource.auxiliaryDdeviceExportFileName;
    var title=fileName;
	
	var url = context + '/wellInformationManagerController/exportAuxiliaryDeviceCompleteData';
	
	var timestamp=new Date().getTime();
	var key='exportAuxiliaryDeviceBackupData'+'_'+timestamp;
	var maskPanelId='BatchExportModuleTreePanel_Id';
	
	var param = "&recordCount=10000" 
    + "&fileName=" + URLencode(URLencode(fileName)) 
    + '&key='+key;
    exportDataMask(key,maskPanelId,loginUserLanguageResource.loadingData);
//    openExcelWindow(url + '?flag=true' + param);
    downloadFile(url + '?flag=true' + param);
}

function submitBackupModuleFile() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/moduleManagerController/uploadImportedModuleFile',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupModuleContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
                Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            }
        });
    }
    return false;
};

function submitBackupDataDictionaryFile() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/systemdataInfoController/uploadImportedDataDictionaryFile',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupDataDictionaryContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
                Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            }
        });
    }
    return false;
};

function submitBackupOrganizationFile() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/orgManagerController/uploadImportedOrganizationFile',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupOrganizationContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
                Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            }
        });
    }
    return false;
};

function submitBackupImportedRoleFile() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/roleManagerController/uploadImportedRoleFile',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupRoleContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
                Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            }
        });
    }
    return false;
};

function submitBackupUserFile() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/userManagerController/uploadImportedUserFile',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupUserContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
                Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            }
        });
    }
    return false;
};

function submitProtocolBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedProtocolFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupProtocolContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitAcqUnitBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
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
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupAcqUnitContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitDisplayUnitBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedDisplayUnitFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupDisplayUnitContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitAlarmUnitBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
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
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupAlarmUnitContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitReportUnitBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedReportUnitFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupReportUnitContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitAcqInstanceBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedAcqInstanceFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupAcqInstanceContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitDisplayInstanceBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedDisplayInstanceFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupDisplayInstanceContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitAlarmInstanceBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedAlarmInstanceFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupAlarmInstanceContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitReportInstanceBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if(form.isValid()) {
        form.submit({
            url: context + '/acquisitionUnitManagerController/uploadImportedReportInstanceFile',
            timeout: 1000*60*10,
            method:'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function(response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupReportInstanceContentTreeInfoStore');
                }
            },
            failure : function() {
            	Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>"+loginUserLanguageResource.uploadFail+"</font>】");
            	Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
			}
        });
    }
    return false;
};

function submitAuxiliaryDeviceBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/wellInformationManagerController/uploadAuxiliaryDeviceBackupData',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupAuxiliaryDeviceContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
                Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            }
        });
    }
    return false;
};

function submitPrimaryDeviceBackupData() {
	Ext.getCmp('OperationMaintenanceDataImportPanel_Id').removeAll();
    var form = Ext.getCmp("OperationMaintenanceImportForm_Id");
    if (form.isValid()) {
        form.submit({
            url: context + '/wellInformationManagerController/uploadPrimaryDeviceBackupData',
            timeout: 1000 * 60 * 10,
            method: 'post',
            waitMsg: loginUserLanguageResource.uploadingFile+'...',
            success: function (response, action) {
                var result = action.result;
                if (result.flag == true) {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.loadSuccessfully);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').enable();
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.uploadDataError);
                    Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
                }

                var gridPanel = Ext.getCmp("ImportBackupContentGridPanel_Id");
                if (isNotVal(gridPanel)) {
                	gridPanel.getStore().load();
                } else {
                    Ext.create('AP.store.operationMaintenance.ImportBackupPrimaryDeviceContentTreeInfoStore');
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.uploadFail + "</font>】");
                Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            }
        });
    }
    return false;
};

adviceImportBackupDataCollisionInfoColor = function (val, o, p, e) {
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
    	return Ext.String.format('<span data-qtip="{0}">{1}</span>',Ext.String.htmlEncode(tipval),Ext.String.htmlEncode(val));
    }
}

function backupDataSelectAll(select) {
    var store= Ext.getCmp("BatchExportModuleTreeGridPanel_Id").getStore();
	store.each(function (record) {
		var enabled=!record.get('disabled');
		if(enabled){
			record.set('checked', select);
		}
    });
}

function saveBackupsData(){
	var code=Ext.getCmp("BatchExportModuleDataListSelectCode_Id").getValue();
	if(code.toUpperCase()=='module'.toUpperCase()){
		saveBackupModuleFile();
    }else if(code.toUpperCase()=='dataDictionary'.toUpperCase()){
    	saveBackupDataDictionaryFile();
    }else if(code.toUpperCase()=='organization'.toUpperCase()){
    	saveBackupOrganizationFile();
    }else if(code.toUpperCase()=='role'.toUpperCase()){
    	saveBackupImportedRoleFile();
    }else if(code.toUpperCase()=='user'.toUpperCase()){
    	saveBackupUserFile();
    }else if(code.toUpperCase()=='auxiliaryDevice'.toUpperCase()){
    	saveAuxiliaryDeviceBackupData();
    }else if(code.toUpperCase()=='primaryDevice'.toUpperCase()){
    	savePrimaryDeviceBackupData();
    }else if(code.toUpperCase()=='protocol'.toUpperCase()){
    	saveProtocolBackupData();
    }else if(code.toUpperCase()=='acqUnit'.toUpperCase()){
    	saveAcqUnitBackupData();
    }else if(code.toUpperCase()=='displayUnit'.toUpperCase()){
    	saveDisplayUnitBackupData();
    }else if(code.toUpperCase()=='alarmUnit'.toUpperCase()){
    	saveAlarmUnitBackupData();
    }else if(code.toUpperCase()=='reportUnit'.toUpperCase()){
    	saveReportUnitBackupData();
    }else if(code.toUpperCase()=='acqInstance'.toUpperCase()){
    	saveAcqInstanceBackupData();
    }else if(code.toUpperCase()=='displayInstance'.toUpperCase()){
    	saveDisplayInstanceBackupData();
    }else if(code.toUpperCase()=='alarmInstance'.toUpperCase()){
    	saveAlarmInstanceBackupData();
    }else if(code.toUpperCase()=='reportInstance'.toUpperCase()){
    	saveReportInstanceBackupData();
    }
}

function saveBackupModuleFile(){
	if(Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/moduleManagerController/saveAllImportedModule',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
            Ext.getCmp("MainIframeView_Id").getStore().load();//右侧模块导航数刷新
            
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceOEMInfoTabPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveBackupDataDictionaryFile(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/systemdataInfoController/saveAllImportedDataDictionary',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveBackupOrganizationFile(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/orgManagerController/saveAllImportedOrganization',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            
            Ext.getCmp("IframeView_Id").getStore().load();//右侧组织数刷新
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveBackupImportedRoleFile(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/roleManagerController/saveAllImportedRole',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveBackupUserFile(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/userManagerController/saveAllImportedUser',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveProtocolBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveProtocolBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveAcqUnitBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveAcqUnitBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveDisplayUnitBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveDisplayUnitBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveAlarmUnitBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveAlarmUnitBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveReportUnitBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveReportUnitBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveAcqInstanceBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveAcqInstanceBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveDisplayInstanceBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveDisplayInstanceBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveAlarmInstanceBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveAlarmInstanceBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveReportInstanceBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/acquisitionUnitManagerController/saveReportInstanceBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function saveAuxiliaryDeviceBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/wellInformationManagerController/saveAuxiliaryDeviceBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function savePrimaryDeviceBackupData(){
	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDataImportPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
        url: context + '/wellInformationManagerController/savePrimaryDeviceBackupData',
        method: "POST",
        params: {
        	
        },
        success: function (response) {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            var result = Ext.JSON.decode(response.responseText);
            if (result.success == true) {
                Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
            } else {
                Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
            }
            Ext.getCmp("ImportBackupContentGridPanel_Id").getStore().load();
            Ext.getCmp('OperationMaintenanceImportDataSaveBtn_Id').disable();
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceDataImportPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceDataImportPanel_Id").getEl().unmask();
        	}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】" + loginUserLanguageResource.contactAdmin);
        }
    });
}

function importedFilePermissionVerification(code){
	var verification={};
	verification.sign=false;
	verification.info="";
	
	
	if(code.toUpperCase()=='module'.toUpperCase()){
		
	}else if(code.toUpperCase()=='dataDictionary'.toUpperCase()){
		verification.info=loginUserLanguageResource.pleaseImportModuleData;
	}else if(code.toUpperCase()=='organization'.toUpperCase()){
		
	}else if(code.toUpperCase()=='role'.toUpperCase()){
		verification.info=loginUserLanguageResource.pleaseImportModuleData;
	}else if(code.toUpperCase()=='user'.toUpperCase()){
		verification.info=loginUserLanguageResource.pleaseImportOrgAndRoleData;
    }else if(code.toUpperCase()=='auxiliaryDevice'.toUpperCase()){
    	
    }else if(code.toUpperCase()=='primaryDevice'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportOrgAndDriverData;
    }else if(code.toUpperCase()=='protocol'.toUpperCase()){
    	
    }else if(code.toUpperCase()=='acqUnit'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportProtocolData;
    }else if(code.toUpperCase()=='displayUnit'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportAcqUnitData;
    }else if(code.toUpperCase()=='alarmUnit'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportProtocolData;
    }else if(code.toUpperCase()=='reportUnit'.toUpperCase()){
    	
    }else if(code.toUpperCase()=='acqInstance'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportAcqUnitData;
    }else if(code.toUpperCase()=='displayInstance'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportDisplayUnitData;
    }else if(code.toUpperCase()=='alarmInstance'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportAlarmUnitData;
    }else if(code.toUpperCase()=='reportInstance'.toUpperCase()){
    	verification.info=loginUserLanguageResource.pleaseImportReportUnitData;
    }
	
	var code=Ext.getCmp("BatchExportModuleDataListSelectCode_Id").getValue();
	Ext.Ajax.request({
        url: context + '/operationMaintenanceController/importedFilePermissionVerification',
        method: "POST",
        async: false,
        params: {
        	code:code
        },
        success: function (response) {
            var result = Ext.JSON.decode(response.responseText);
            verification.sign = result.success&&result.msg
        },
        failure: function () {
        	
        }
    });
	return verification;
}

function getOperationMaintenanceMonitorCurveData(){
	var startDateId="OperationMaintenanceMonitorCurveStartDate_Id";
	var startHourId="OperationMaintenanceMonitorCurveStartTime_Hour_Id";
	var startMinuteId="OperationMaintenanceMonitorCurveStartTime_Minute_Id";
	
	var endDateId="OperationMaintenanceMonitorCurveEndDate_Id";
	var endHourId="OperationMaintenanceMonitorCurveEndTime_Hour_Id";
	var endMinuteId="OperationMaintenanceMonitorCurveEndTime_Minute_Id";
	
	var divId="OperationMaintenanceMonitorCurveDiv_Id";
	var panelId="OperationMaintenanceMonitorCurveTabPanel_Id";
	
	
	var startDate=Ext.getCmp(startDateId).rawValue;
	var startTime_Hour=Ext.getCmp(startHourId).getValue();
	var startTime_Minute=Ext.getCmp(startMinuteId).getValue();
	var startTime_Second=0;
    var endDate=Ext.getCmp(endDateId).rawValue;
    var endTime_Hour=Ext.getCmp(endHourId).getValue();
	var endTime_Minute=Ext.getCmp(endMinuteId).getValue();
	var endTime_Second=0;
	

	if(Ext.getCmp(panelId)!=undefined){
		Ext.getCmp(panelId).el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/operationMaintenanceController/getOperationMaintenanceMonitorCurveData',
		success:function(response) {
			if(Ext.getCmp(panelId)!=undefined){
				Ext.getCmp(panelId).getEl().unmask();
			}
			var result =  Ext.JSON.decode(response.responseText);
			
			
			var startDate=Ext.getCmp(startDateId);
		    if(startDate.rawValue==''||null==startDate.rawValue){
		    	startDate.setValue(result.startDate.split(' ')[0]);
		    	Ext.getCmp(startHourId).setValue(result.startDate.split(' ')[1].split(':')[0]);
		    	Ext.getCmp(startMinuteId).setValue(result.startDate.split(' ')[1].split(':')[1]);
		    }
		    var endDate=Ext.getCmp(endDateId);
		    if(endDate.rawValue==''||null==endDate.rawValue){
		    	endDate.setValue(result.endDate.split(' ')[0]);
		    	Ext.getCmp(endHourId).setValue(result.endDate.split(' ')[1].split(':')[0]);
		    	Ext.getCmp(endMinuteId).setValue(result.endDate.split(' ')[1].split(':')[1]);
		    }
			
			
		    var data = result.list;
		    
		    
		    var timeFormat='%m-%d';
		    if(data.length>0 && result.minAcqTime.split(' ')[0]==result.maxAcqTime.split(' ')[0]){
			    timeFormat='%H:%M';
		    }
		    
		    var defaultColors=["#7cb5ec", "#434348", "#90ed7d", "#f7a35c", "#8085e9", "#f15c80", "#e4d354", "#2b908f", "#f45b5b", "#91e8e1"];
		    var tickInterval = 1;
		    tickInterval = Math.floor(data.length / 10) + 1;
		    if(tickInterval<100){
		    	tickInterval=100;
		    }
		    var title = loginUserLanguageResource.memoryCurve;
		    var subtitle=result.startDate+'~'+result.endDate;
		    var xTitle=loginUserLanguageResource.acqTime;
		    var legendName =result.curveItems;
		    var legendCode =result.curveItemCodes;
		    
		    
		    var color=defaultColors;
		    var yAxis=[];
		    var series = [];
		    
		    
		    for (var i = 0; i < legendName.length; i++) {
		        var maxValue=null;
		        var minValue=null;
		        var allPositive=true;//全部是非负数
		        var allNegative=true;//全部是负值
		        
		        var singleSeries={};
		        singleSeries.name=legendName[i];
		        singleSeries.code=legendCode[i];
		        singleSeries.type='spline';
		        singleSeries.lineWidth=3;
		        singleSeries.dashStyle='Solid';
		        singleSeries.marker={enabled: false};
		        singleSeries.yAxis=i;
		        singleSeries.data=[];
		        for (var j = 0; j < data.length; j++) {
		        	var pointData=[];
		        	pointData.push(Date.parse(data[j].acqTime.replace(/-/g, '/')));
		        	pointData.push(data[j].data[i]);
		        	
		        	if(parseFloat(data[j].data[i])<0){
		            	allPositive=false;
		            }else if(parseFloat(data[j].data[i])>=0){
		            	allNegative=false;
		            }
		        	
		        	singleSeries.data.push(pointData);
		        }

		        series.push(singleSeries);
		        var opposite=false;
		        
		        if(allNegative){
		        	maxValue=0;
		        }else if(allPositive){
		        	minValue=0;
		        }
		        
		        var singleAxis={
		        		max:maxValue,
		        		min:minValue,
		        		code:legendCode[i],
		        		title: {
		                    text: legendName[i],
		                    style: {
		                        color: color[i],
		                    }
		                },
		                labels: {
		                	style: {
		                        color: color[i],
		                    }
		                },
		                lineWidth: 1,
			        	tickWidth: 1,      // 刻度线宽度
		                tickLength: 5,     // 刻度线长度（可选）
		                opposite:opposite
		          };
		        yAxis.push(singleAxis);
		        
		    }
		   
		    initOperationMaintenanceMonitorCurveChartFn(series, tickInterval, divId, title, subtitle, '', yAxis, color,true,timeFormat);
		},
		failure:function(){
			if(Ext.getCmp(panelId)!=undefined){
				Ext.getCmp(panelId).getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			startDate:getDateAndTime(startDate,startTime_Hour,startTime_Minute,startTime_Second),
            endDate:getDateAndTime(endDate,endTime_Hour,endTime_Minute,endTime_Second)
        }
	});
}

function initOperationMaintenanceMonitorCurveChartFn(series, tickInterval, divId, title, subtitle, xtitle, yAxis, color,legend,timeFormat) {
	if($("#"+divId)!=undefined && $("#"+divId)[0]!=undefined){
		var isZooming = false;
        var zoomTimer = null;
        var $container = $("#" + divId);
        var panelId = "OperationMaintenanceMonitorCurveTabPanel_Id";
        
        var mychart = new Highcharts.Chart({
	        chart: {
	            renderTo: divId,
	            type: 'spline',
	            shadow: false,
	            borderWidth: 0,
	            zoomType: 'xy',
	            zooming: {
                    mouseWheel: {
                        enabled: false
                    }
                },
	            events: {
                    // 监听缩放完成事件
                    redraw: function() {
                        // 缩放完成后隐藏遮罩
                        if (isZooming) {
                            setTimeout(function() {
                                Ext.getCmp(panelId).getEl().unmask();
                                isZooming = false;
                                if (zoomTimer) clearTimeout(zoomTimer);
                            }, 300);
                        }
                    }
                }
	        },
	        time: {
	            timezoneOffset: new Date().getTimezoneOffset()   // 用户本地时区
	        },
	        credits: {
	            enabled: false
	        },
	        title: {
	            text: title,
	            style: {
	            	fontSize: chartTitleFontSize
	            }
	        },
	        subtitle: {
	            text: subtitle
	        },
	        colors: color,
	        xAxis: {
	            type: 'datetime',
	            title: {
	                text: xtitle
	            },
	            tickPixelInterval:tickInterval,
	            labels: {
	                formatter: function () {
	                	return this.axis.chart.time.dateFormat(timeFormat, this.value);
	                },
	                autoRotation:true,//自动旋转
	                rotation: -45 //倾斜度，防止数量过多显示不全  
	            },
	            events: {
                    // 当范围即将改变时触发（缩放前）
                    setExtremes: function(e) {
                        // 检查范围是否真的会改变
                        var currentMin = this.min;
                        var currentMax = this.max;
                        var newMin = e.min;
                        var newMax = e.max;
                        
                        // 如果范围没有实际变化，不显示遮罩
                        if (currentMin === newMin && currentMax === newMax) {
                            return;
                        }
                        
                        // 实际发生了缩放，显示遮罩
                        if (!isZooming) {
                            isZooming = true;
                            Ext.getCmp(panelId).el.mask(loginUserLanguageResource.loadingData).show();
                        }
                        
                        // 设置超时保护
                        if (zoomTimer) clearTimeout(zoomTimer);
                        zoomTimer = setTimeout(function() {
                            if (isZooming) {
                                Ext.getCmp(panelId).getEl().unmask();
                                isZooming = false;
                            }
                        }, 5000);
                    }
                }
	        },
	        yAxis: yAxis,
	        tooltip: {
	            crosshairs: true, //十字准线
	            shared: true,
	            style: {
	                color: '#333333',
	                fontSize: '12px',
	                padding: '8px'
	            },
	            dateTimeLabelFormats: {
	                millisecond: '%Y-%m-%d %H:%M:%S.%L',
	                second: '%Y-%m-%d %H:%M:%S',
	                minute: '%Y-%m-%d %H:%M',
	                hour: '%Y-%m-%d %H',
	                day: '%Y-%m-%d',
	                week: '%m-%d',
	                month: '%Y-%m',
	                year: '%Y'
	            }
	        },
	        plotOptions: {
	            spline: {
	                fillOpacity: 0.3,
	                shadow: true,
	                events: {
	                	legendItemClick: function(e){
	                	}
	                }
	            }
	        },
	        legend: {
	            layout: 'horizontal',//horizontal水平 vertical 垂直
	            align: 'center',  //left，center 和 right
	            verticalAlign: 'bottom',//top，middle 和 bottom
	            enabled: legend,
	            borderWidth: 0,
	            itemHiddenStyle: {
	                textDecoration: 'none'
	            }
	        },
	        series: series,
	        exporting: {
                fallbackToExportServer: false,   // 禁止回退到官方服务器
                // 可选：自定义文件名
                filename: title+'-'+subtitle,
                sourceWidth: $("#" + divId).width(),   // 容器当前宽度(px)
                sourceHeight: $("#" + divId).height(), // 容器当前高度(px)
                // 可选：让导出的图片就是 sourceWidth/sourceHeight 的大小，不缩放
                scale: 1,
                // 可选：导出失败时的回调
                error: function (err) {
                    console.error('导出失败:', err);
                },
                buttons: {
	    	    	contextButton: {
	    	    		menuItems: [
	    	    			'viewFullscreen',
	    	    			'printChart',
	    	    			'separator',
	    	    			'downloadPNG',
	    	    			'downloadJPEG',
	    	    			'downloadSVG',
	    	    			'separator',
	    	    			'downloadCSV',
	    	    			'downloadXLS'
	    	    			]
	    	    		}
	    	    }
            }
	    });
	}
};

function initDeviceTabManagerInstance(instanceId){
	if(Ext.getCmp("OperationMaintenanceDeviceTabManangerPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDeviceTabManangerPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/operationMaintenanceController/loadDeviceTabManagerInstance',
		success:function(response) {
			if(Ext.getCmp("OperationMaintenanceDeviceTabManangerPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceDeviceTabManangerPanel_Id").getEl().unmask();
			}
			var data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				var instanceConfig=data.config;
				initDeviceTabManagerInstanceConfig(instanceConfig);
			} else {
				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
			}
		},
		failure:function(){
			if(Ext.getCmp("OperationMaintenanceDeviceTabManangerPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceDeviceTabManangerPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			instanceId:instanceId
		}
	});
}

function initDeviceTabManagerInstanceConfig(instanceConfig){
	Ext.getCmp("calculationModel_showRealtimeSceneModel_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeWellboreAnalysis_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeSurfaceAnalysis_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeTrendCurve_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeDynamicData_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeDeviceControl_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeDeviceInformation_Id").setValue(false);
	Ext.getCmp("calculationModel_rodStressChart_maxRodStress_Id").setValue(false);
	Ext.getCmp("calculationModel_rodStressChart_rodStressRange_Id").setValue(false);
	
	Ext.getCmp("calculationModel_showHistoryTrendCurve_Id").setValue(false);
	Ext.getCmp("calculationModel_showHistoryTiledDiagram_Id").setValue(false);
	Ext.getCmp("calculationModel_showHistoryDiagramOverlay_Id").setValue(false);
	
	Ext.getCmp("calculationModel_showPrimaryDeviceAdditionalInformation_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceAuxiliaryDevice_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceVideoConfig_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceCalculateDataConfig_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceFSDiagramConstruction_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceSystemParameterConfiguration_Id").setValue(false);
	
	Ext.getCmp("calculationModel_showPrimaryDeviceIntelligentFrequencyConversion_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceInterlockProtection_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceDiagramFiltering_Id").setValue(false);
	
	Ext.getCmp("calculationModel_showSceneModel_Id").setValue(false);
	Ext.getCmp("calculationModel_showPrimaryDeviceCBMParameters_Id").setValue(false);
	
	if(instanceConfig!=undefined){
		if(instanceConfig.DeviceRealTimeMonitoring!=undefined){
			Ext.getCmp("calculationModel_showRealtimeSceneModel_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.SceneModel!=undefined?instanceConfig.DeviceRealTimeMonitoring.SceneModel:false);
			Ext.getCmp("calculationModel_showRealtimeWellboreAnalysis_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.WellboreAnalysis!=undefined?instanceConfig.DeviceRealTimeMonitoring.WellboreAnalysis:false);
			Ext.getCmp("calculationModel_showRealtimeSurfaceAnalysis_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.SurfaceAnalysis!=undefined?instanceConfig.DeviceRealTimeMonitoring.SurfaceAnalysis:false);
			Ext.getCmp("calculationModel_showRealtimeTrendCurve_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.TrendCurve!=undefined?instanceConfig.DeviceRealTimeMonitoring.TrendCurve:false);
			Ext.getCmp("calculationModel_showRealtimeDynamicData_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.DynamicData!=undefined?instanceConfig.DeviceRealTimeMonitoring.DynamicData:false);
			Ext.getCmp("calculationModel_showRealtimeDeviceControl_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.DeviceControl!=undefined?instanceConfig.DeviceRealTimeMonitoring.DeviceControl:false);
			Ext.getCmp("calculationModel_showRealtimeDeviceInformation_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.DeviceInformation!=undefined?instanceConfig.DeviceRealTimeMonitoring.DeviceInformation:false);
			
			Ext.getCmp("calculationModel_rodStressChart_maxRodStress_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.RodStressChart_MaxRodStress!=undefined?instanceConfig.DeviceRealTimeMonitoring.RodStressChart_MaxRodStress:false);
			Ext.getCmp("calculationModel_rodStressChart_rodStressRange_Id").setValue(instanceConfig.DeviceRealTimeMonitoring.RodStressChart_RodStressRange!=undefined?instanceConfig.DeviceRealTimeMonitoring.RodStressChart_RodStressRange:false);
		}
		
		if(instanceConfig.DeviceHistoryQuery!=undefined){
			Ext.getCmp("calculationModel_showHistoryTrendCurve_Id").setValue(instanceConfig.DeviceHistoryQuery.TrendCurve!=undefined?instanceConfig.DeviceHistoryQuery.TrendCurve:false);
			Ext.getCmp("calculationModel_showHistoryTiledDiagram_Id").setValue(instanceConfig.DeviceHistoryQuery.TiledDiagram!=undefined?instanceConfig.DeviceHistoryQuery.TiledDiagram:false);
			Ext.getCmp("calculationModel_showHistoryDiagramOverlay_Id").setValue(instanceConfig.DeviceHistoryQuery.DiagramOverlay!=undefined?instanceConfig.DeviceHistoryQuery.DiagramOverlay:false);
		}
		
		if(instanceConfig.PrimaryDevice!=undefined){
			Ext.getCmp("calculationModel_showPrimaryDeviceAdditionalInformation_Id").setValue(instanceConfig.PrimaryDevice.AdditionalInformation!=undefined?instanceConfig.PrimaryDevice.AdditionalInformation:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceAuxiliaryDevice_Id").setValue(instanceConfig.PrimaryDevice.AuxiliaryDevice!=undefined?instanceConfig.PrimaryDevice.AuxiliaryDevice:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceVideoConfig_Id").setValue(instanceConfig.PrimaryDevice.VideoConfig!=undefined?instanceConfig.PrimaryDevice.VideoConfig:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceCalculateDataConfig_Id").setValue(instanceConfig.PrimaryDevice.CalculateDataConfig!=undefined?instanceConfig.PrimaryDevice.CalculateDataConfig:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceFSDiagramConstruction_Id").setValue(instanceConfig.PrimaryDevice.FSDiagramConstruction!=undefined?instanceConfig.PrimaryDevice.FSDiagramConstruction:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceSystemParameterConfiguration_Id").setValue(instanceConfig.PrimaryDevice.SystemParameterConfig!=undefined?instanceConfig.PrimaryDevice.SystemParameterConfig:false);
			
			Ext.getCmp("calculationModel_showPrimaryDeviceIntelligentFrequencyConversion_Id").setValue(instanceConfig.PrimaryDevice.IntelligentFrequencyConversion!=undefined?instanceConfig.PrimaryDevice.IntelligentFrequencyConversion:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceInterlockProtection_Id").setValue(instanceConfig.PrimaryDevice.InterlockProtection!=undefined?instanceConfig.PrimaryDevice.InterlockProtection:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceDiagramFiltering_Id").setValue(instanceConfig.PrimaryDevice.DiagramFiltering!=undefined?instanceConfig.PrimaryDevice.DiagramFiltering:false);
			
			Ext.getCmp("calculationModel_showSceneModel_Id").setValue(instanceConfig.PrimaryDevice.SceneModel!=undefined?instanceConfig.PrimaryDevice.SceneModel:false);
			Ext.getCmp("calculationModel_showPrimaryDeviceCBMParameters_Id").setValue(instanceConfig.PrimaryDevice.CBMParameters!=undefined?instanceConfig.PrimaryDevice.CBMParameters:false);
		}
	}
}

function initDeviceTypeContentConfig(deviceTypeId,deviceTypeName){
	if(Ext.getCmp("OperationMaintenanceDeviceTypeMaintenanceListPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceDeviceTypeMaintenanceListPanel_Id").el.mask(loginUserLanguageResource.updateWait+'...').show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/operationMaintenanceController/loadDeviceTypeContentConfig',
		success:function(response) {
			if(Ext.getCmp("OperationMaintenanceDeviceTypeMaintenanceListPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceDeviceTypeMaintenanceListPanel_Id").getEl().unmask();
			}
			var data=Ext.JSON.decode(response.responseText);
			if (data.success) {
				var deviceTypeContentConfig=data.config;
				updateDeviceTypeContentConfig(deviceTypeContentConfig);
			} else {
				Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
			}
		},
		failure:function(){
			if(Ext.getCmp("OperationMaintenanceDeviceTypeMaintenanceListPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceDeviceTypeMaintenanceListPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
		},
		params: {
			deviceTypeId:deviceTypeId
		}
	});
}

function updateDeviceTypeContentConfig(deviceTypeContentConfig){
	Ext.getCmp("calculationModel_showRealtimeFESDiagramStatPie_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeCommStatusStatPie_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeRunStatusStatPie_Id").setValue(false);
	Ext.getCmp("calculationModel_showRealtimeNumStatusStatPie_Id").setValue(false);
	
	Ext.getCmp("calculationModel_showHistoryFESDiagramStatPie_Id").setValue(false);
	Ext.getCmp("calculationModel_showHistoryCommStatusStatPie_Id").setValue(false);
	Ext.getCmp("calculationModel_showHistoryRunStatusStatPie_Id").setValue(false);
	Ext.getCmp("calculationModel_showHistoryNumStatusStatPie_Id").setValue(false);
	
	Ext.getCmp("calculationModel_showAlarmQueryFESDiagramResultAlarm_Id").setValue(false);
	Ext.getCmp("calculationModel_showAlarmQueryRunStatusAlarm_Id").setValue(false);
	Ext.getCmp("calculationModel_showAlarmQueryCommStatusAlarm_Id").setValue(false);
	Ext.getCmp("calculationModel_showAlarmQueryNumericValueAlarm_Id").setValue(false);
	Ext.getCmp("calculationModel_showAlarmQueryEnumValueAlarm_Id").setValue(false);
	Ext.getCmp("calculationModel_showAlarmQuerySwitchingValueAlarm_Id").setValue(false);
	
	if(deviceTypeContentConfig!=undefined){
		if(deviceTypeContentConfig.DeviceRealTimeMonitoring!=undefined){
			Ext.getCmp("calculationModel_showRealtimeFESDiagramStatPie_Id").setValue(deviceTypeContentConfig.DeviceRealTimeMonitoring.FESDiagramStatPie!=undefined?deviceTypeContentConfig.DeviceRealTimeMonitoring.FESDiagramStatPie:false);
			Ext.getCmp("calculationModel_showRealtimeCommStatusStatPie_Id").setValue(deviceTypeContentConfig.DeviceRealTimeMonitoring.CommStatusStatPie!=undefined?deviceTypeContentConfig.DeviceRealTimeMonitoring.CommStatusStatPie:false);
			Ext.getCmp("calculationModel_showRealtimeRunStatusStatPie_Id").setValue(deviceTypeContentConfig.DeviceRealTimeMonitoring.RunStatusStatPie!=undefined?deviceTypeContentConfig.DeviceRealTimeMonitoring.RunStatusStatPie:false);
			Ext.getCmp("calculationModel_showRealtimeNumStatusStatPie_Id").setValue(deviceTypeContentConfig.DeviceRealTimeMonitoring.NumStatusStatPie!=undefined?deviceTypeContentConfig.DeviceRealTimeMonitoring.NumStatusStatPie:false);
		}
		
		if(deviceTypeContentConfig.DeviceHistoryQuery!=undefined){
			Ext.getCmp("calculationModel_showHistoryFESDiagramStatPie_Id").setValue(deviceTypeContentConfig.DeviceHistoryQuery.FESDiagramStatPie!=undefined?deviceTypeContentConfig.DeviceHistoryQuery.FESDiagramStatPie:false);
			Ext.getCmp("calculationModel_showHistoryCommStatusStatPie_Id").setValue(deviceTypeContentConfig.DeviceHistoryQuery.CommStatusStatPie!=undefined?deviceTypeContentConfig.DeviceHistoryQuery.CommStatusStatPie:false);
			Ext.getCmp("calculationModel_showHistoryRunStatusStatPie_Id").setValue(deviceTypeContentConfig.DeviceHistoryQuery.RunStatusStatPie!=undefined?deviceTypeContentConfig.DeviceHistoryQuery.RunStatusStatPie:false);
			Ext.getCmp("calculationModel_showHistoryNumStatusStatPie_Id").setValue(deviceTypeContentConfig.DeviceHistoryQuery.NumStatusStatPie!=undefined?deviceTypeContentConfig.DeviceHistoryQuery.NumStatusStatPie:false);
		}
		
		if(deviceTypeContentConfig.AlarmQuery!=undefined){
			Ext.getCmp("calculationModel_showAlarmQueryFESDiagramResultAlarm_Id").setValue(deviceTypeContentConfig.AlarmQuery.FESDiagramResultAlarm!=undefined?deviceTypeContentConfig.AlarmQuery.FESDiagramResultAlarm:false);
			Ext.getCmp("calculationModel_showAlarmQueryRunStatusAlarm_Id").setValue(deviceTypeContentConfig.AlarmQuery.RunStatusAlarm!=undefined?deviceTypeContentConfig.AlarmQuery.RunStatusAlarm:false);
			Ext.getCmp("calculationModel_showAlarmQueryCommStatusAlarm_Id").setValue(deviceTypeContentConfig.AlarmQuery.CommStatusAlarm!=undefined?deviceTypeContentConfig.AlarmQuery.CommStatusAlarm:false);
			Ext.getCmp("calculationModel_showAlarmQueryNumericValueAlarm_Id").setValue(deviceTypeContentConfig.AlarmQuery.NumericValueAlarm!=undefined?deviceTypeContentConfig.AlarmQuery.NumericValueAlarm:false);
			Ext.getCmp("calculationModel_showAlarmQueryEnumValueAlarm_Id").setValue(deviceTypeContentConfig.AlarmQuery.EnumValueAlarm!=undefined?deviceTypeContentConfig.AlarmQuery.EnumValueAlarm:false);
			Ext.getCmp("calculationModel_showAlarmQuerySwitchingValueAlarm_Id").setValue(deviceTypeContentConfig.AlarmQuery.SwitchingValueAlarm!=undefined?deviceTypeContentConfig.AlarmQuery.SwitchingValueAlarm:false);
		}
	}
}

function lowerComputerProgramVersionDataBatchUplink(deviceIdList,name){
	if(deviceIdList.length>0){
		if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
			Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
		}
		Ext.Ajax.request({
	        url: context + '/wellInformationManagerController/lowerComputerProgramVersionDataBatchUplink',
	        method: "POST",
	        params: {
	        	deviceIds: deviceIdList.join(","),
	        	name:name
	        },
	        success: function (response, action) {
	        	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
	            	Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
	    		}
	        	var result =  Ext.JSON.decode(response.responseText);

	        	if (result.flag == false) {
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
	            	var helper = lowerComputerProgramUpgradeJspreadsheetHelper;
	            	for(var i=0;i<helper.rowsCount();i++){
	            		var deviceId = helper.getCellValueByDataIndex(i,'deviceId');
	            		for(var j=0;j<result.uplinkData.length;j++){
	            			if(result.uplinkData[j].deviceId==deviceId){
	            				helper.setCellValueByDataIndex(i,'lowerComputerDeviceId',result.uplinkData[j].lowerComputerDeviceId);
	            				helper.setCellValueByDataIndex(i,'RPCStatus',result.uplinkData[j].RPCStatus);
	            				if(name=='box'){
	            	            	helper.setCellValueByDataIndex(i,'boxVersion',result.uplinkData[j].boxVersion);
	            	            	}else if(name=='ac'){
	            	            		helper.setCellValueByDataIndex(i,'acVersion',result.uplinkData[j].acVersion);
	            	            	}else if(name==''){
	            	            		helper.setCellValueByDataIndex(i,'boxVersion',result.uplinkData[j].boxVersion);
	            	            		helper.setCellValueByDataIndex(i,'acVersion',result.uplinkData[j].acVersion);
	            	            	}
	            				break;
	            			}
	            		}
	            	}
	            	helper.showVersionColumns(name);
	            	helper.render();
	            }
	        },
	        failure: function () {
	        	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
	            	Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
	    		}
	            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
	        }
	    });
	}else{
		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.checkOne);
	}

}

function lowerComputerProgramVersionDataUplink(row,name){
	var helper = lowerComputerProgramUpgradeJspreadsheetHelper;
	var deviceId=helper.getCellValueByDataIndex(row,'deviceId');
	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").el.mask(loginUserLanguageResource.commandSending+'...').show();
	}

	Ext.Ajax.request({
        url: context + '/wellInformationManagerController/lowerComputerProgramVersionDataUplink',
        method: "POST",
        params: {
        	deviceId: deviceId,
        	name:name
        },
        success: function (response, action) {
        	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
    		}
        	var result =  Ext.JSON.decode(response.responseText);

        	if (result.flag == false) {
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
                helper.setCellValueByDataIndex(row,'lowerComputerDeviceId',result.msg);
            	if(name=='box'){
            		helper.setCellValueByDataIndex(row,'boxVersion',result.msg);
            		helper.showVersionColumns('box');
            	}else if(name=='ac'){
            		helper.setCellValueByDataIndex(row,'acVersion',result.msg);
            		helper.showVersionColumns('ac');
            	}else if(name==''){
            		helper.setCellValueByDataIndex(row,'boxVersion',result.msg);
            		helper.setCellValueByDataIndex(row,'acVersion',result.msg);
            		helper.showVersionColumns('');
            	}

            	helper.setCellValueByDataIndex(row,'RPCStatus',loginUserLanguageResource.unknown);

            	helper.render();

            }  else if (result.flag == true && result.error == true) {
            	helper.setCellValueByDataIndex(row,'lowerComputerDeviceId',result.lowerComputerDeviceId);
            	if(name=='box'){
            		helper.setCellValueByDataIndex(row,'boxVersion',result.boxVersion);
            		helper.showVersionColumns('box');
            	}else if(name=='ac'){
            		helper.setCellValueByDataIndex(row,'acVersion',result.acVersion);
            		helper.showVersionColumns('ac');
            	}else if(name==''){
            		helper.setCellValueByDataIndex(row,'boxVersion',result.boxVersion);
            		helper.setCellValueByDataIndex(row,'acVersion',result.acVersion);
            		helper.showVersionColumns('');
            	}
            	helper.setCellValueByDataIndex(row,'RPCStatus',result.RPCStatus);
            	helper.render();
            }
        },
        failure: function () {
        	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
            	Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
    		}
            Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin)
        }
    });
}

function lowerComputerProgramBatchUpgrade(selectList,name) {
    var i = 0;
    function next() {
        if (i >= selectList.length) {
            console.log("所有升级任务执行完毕");
            return;
        }
        lowerComputerProgramUpgrade(selectList[i],name)
            .then(function(result) {
                console.log("第 " + (i+1) + " 次升级完成，结果：", result);
                i++;
                next();
            })
            .catch(function(error) {
                console.error("第 " + (i+1) + " 次升级失败：", error);
                // 维持现状：会话过期等失败仍继续下一个
                i++;
                next();
            });
    }
    next();
}


function lowerComputerProgramUpgrade(row, name) {
    return new Promise((resolve, reject) => {
    	var helper = lowerComputerProgramUpgradeJspreadsheetHelper;
    	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
    		Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").el.mask(loginUserLanguageResource.downlinking+'...').show();
    	}
    	var deviceId=helper.getCellValueByDataIndex(row,'deviceId');
    	if(name=='box'){
    		helper.setCellValueByDataIndex(row,'boxDownlinkStatus',loginUserLanguageResource.downlinking+'...');
    		helper.showDownlinkColumns('box');
    	}else if(name=='ac'){
    		helper.setCellValueByDataIndex(row,'acDownlinkStatus',loginUserLanguageResource.downlinking+'...');
    		helper.showDownlinkColumns('ac');
    	}
    	helper.render();
    	Ext.Ajax.request({
            url: context + '/wellInformationManagerController/lowerComputerProgramUpgrade',
            method: "POST",
            timeout: 10*60*1000, //超时时间 10分钟
            params: {
            	deviceId: deviceId,
            	name:name
            },
            success: function (response, action) {
            	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
                	Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
        		}
            	var result =  Ext.JSON.decode(response.responseText);

            	if (result.flag == false) {
                	if(name=='box'){
                		helper.setCellValueByDataIndex(row,'boxDownlinkStatus',loginUserLanguageResource.sessionExpired);
                	}else if(name=='ac'){
                		helper.setCellValueByDataIndex(row,'acDownlinkStatus',loginUserLanguageResource.sessionExpired);
                	}
                	reject(new Error(loginUserLanguageResource.sessionExpired));  // 维持现状：进入 catch 后批处理继续
                    return;
                } else if (result.flag == true && result.error == false) {
                	if(name=='box'){
                		helper.setCellValueByDataIndex(row,'boxDownlinkStatus',result.msg);
                	}else if(name=='ac'){
                		helper.setCellValueByDataIndex(row,'acDownlinkStatus',result.msg);
                	}
                	helper.render();

                }  else if (result.flag == true && result.error == true) {
                	if(name=='box'){
                		helper.setCellValueByDataIndex(row,'boxDownlinkStatus',result.msg);
                		helper.setCellValueByDataIndex(row,'boxUpdateStatus',result.msg);
                		helper.setCellValueByDataIndex(row,'boxUpdateTime',result.updateTime);
                	}else if(name=='ac'){
                		helper.setCellValueByDataIndex(row,'acDownlinkStatus',result.msg);
                		helper.setCellValueByDataIndex(row,'acUpdateStatus',result.msg);
                		helper.setCellValueByDataIndex(row,'acUpdateTime',result.updateTime);
                	}
                }
            	resolve(result);
            },
            failure: function () {
            	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
                	Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
        		}
                Ext.Msg.alert(loginUserLanguageResource.tip, "【<font color=red>" + loginUserLanguageResource.exceptionThrow + "</font>】:" + loginUserLanguageResource.contactAdmin);
                reject(new Error("请求失败"));
            }
        });
    });
}

//通用按钮渲染器工厂
function loadLowerComputerProgramUpgradeDeviceList(){
	var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
	var deviceName='';
    if(isNotVal(Ext.getCmp('lowerComputerProgramUpgradeDeviceListComb_Id'))){
    	deviceName = Ext.getCmp('lowerComputerProgramUpgradeDeviceListComb_Id').getValue();
    }
	if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
		Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	Ext.Ajax.request({
		method:'POST',
		url:context + '/operationMaintenanceController/loadLowerComputerProgramUpgradeDeviceList',
		success:function(response) {
			if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
	    	}
			var result =  Ext.JSON.decode(response.responseText);

			// 构造本次列结构（多级表头 + 列定义），CE v5 nestedHeaders 用 {title,colspan} 对象
			var colHeaders=[
				[{title:'',colspan:1},{title:'',colspan:1},{title:'',colspan:1},{title:'',colspan:1},{title:'',colspan:1},
				 {title:loginUserLanguageResource.boxProgram,colspan:5},{title:loginUserLanguageResource.acProgram,colspan:5},
				 {title:'',colspan:1},{title:'',colspan:1}],
				[' ',loginUserLanguageResource.idx,loginUserLanguageResource.deviceName,
				loginUserLanguageResource.uplink,
				loginUserLanguageResource.RPCStatus,
				loginUserLanguageResource.boxProgramVersion,loginUserLanguageResource.updateStatus,loginUserLanguageResource.updateTime,loginUserLanguageResource.downlinkStatus,loginUserLanguageResource.downlink,
				loginUserLanguageResource.boxProgramVersion,loginUserLanguageResource.updateStatus,loginUserLanguageResource.updateTime,loginUserLanguageResource.downlinkStatus,loginUserLanguageResource.downlink,
				'lowerComputerDeviceId',
				'deviceId']
			];
			var columns=[{data:'checked',type:'checkbox'},
	        	{data:'id'},
				{data:'deviceName'},
				{data:'uplink'},
				{data:'RPCStatus'},
				{data:'boxVersion'},
				{data:'boxUpdateStatus'},
				{data:'boxUpdateTime'},
				{data:'boxDownlinkStatus'},
				{data:'uplink'},
				{data:'acVersion'},
				{data:'acUpdateStatus'},
				{data:'acUpdateTime'},
				{data:'acDownlinkStatus'},
				{data:'uplink'},
				{data:'lowerComputerDeviceId'},
				{data:'deviceId'}
			];
			var signature = Ext.JSON.encode({h:colHeaders, c:columns});

			if(lowerComputerProgramUpgradeJspreadsheetHelper==null){
				lowerComputerProgramUpgradeJspreadsheetHelper = LowerComputerProgramUpgradeJspreadsheetHelper.createNew("OperationMaintenanceLowerComputerProgramUpgradeDiv_Id");
			}
			lowerComputerProgramUpgradeJspreadsheetHelper.colHeaders=colHeaders;
			lowerComputerProgramUpgradeJspreadsheetHelper.columns=columns;

			// 模块关闭后 Div 被销毁，全局 helper 仍持有脱离 DOM 的旧 sheet；重开时必须强制重建
			var _hlp = lowerComputerProgramUpgradeJspreadsheetHelper;
			var _dom = document.getElementById(_hlp.divid);
			if (_hlp.sheet && (!_dom || !_hlp.sheet.table || !_dom.contains(_hlp.sheet.table))) {
				_hlp.sheet = null;
			}
			var needRebuild = (_hlp._columnSignature !== signature) || (_hlp.sheet == null);

			if(result.totalRoot.length==0){
            	lowerComputerProgramUpgradeJspreadsheetHelper.hiddenRows = [0];
            	if(needRebuild){
            		lowerComputerProgramUpgradeJspreadsheetHelper.createTable([{}]);
            	}else{
            		lowerComputerProgramUpgradeJspreadsheetHelper.loadData([{}]);
            	}
            }else{
            	lowerComputerProgramUpgradeJspreadsheetHelper.hiddenRows = [];
            	if(needRebuild){
            		lowerComputerProgramUpgradeJspreadsheetHelper.createTable(result.totalRoot);
            	}else{
            		lowerComputerProgramUpgradeJspreadsheetHelper.loadData(result.totalRoot);
            	}
            }
			if(needRebuild){
				lowerComputerProgramUpgradeJspreadsheetHelper._columnSignature = signature;
			}

			if(result.totalRoot.length>0){
				var selectRow=0;
				var selectedDeviceId=parseInt(Ext.getCmp("selectedDeviceId_global").getValue());
				for(var i=0;i<result.totalRoot.length;i++){
					if(result.totalRoot[i].deviceId==selectedDeviceId){
						selectRow=i;
						break;
					}
				}
				try {
					lowerComputerProgramUpgradeJspreadsheetHelper.sheet.updateSelectionFromCoords(
						lowerComputerProgramUpgradeJspreadsheetHelper.COL.deviceName, selectRow,
						lowerComputerProgramUpgradeJspreadsheetHelper.COL.deviceName, selectRow);
				} catch (e) {}
				var recordDeviceId=lowerComputerProgramUpgradeJspreadsheetHelper.getCellValueByDataIndex(selectRow,'deviceId');
				var combDeviceName=Ext.getCmp('lowerComputerProgramUpgradeDeviceListComb_Id').getValue();
        		if(combDeviceName!=''){
            		Ext.getCmp("selectedDeviceId_global").setValue(recordDeviceId);
        		}
			}
		},
		failure:function(){
			if(Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id")!=undefined){
				Ext.getCmp("OperationMaintenanceLowerComputerProgramUpgradeTabPanel_Id").getEl().unmask();
	    	}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			orgId: leftOrg_Id,
			deviceName: deviceName
	    }
	});

}

var LowerComputerProgramUpgradeJspreadsheetHelper = {
	    createNew: function (divid) {
	        var helper = {};
	        helper.sheet = null;
	        helper.divid = divid;
	        helper.colHeaders = [];
	        helper.columns = [];
	        helper.rows = [];
	        // 数据列映射：x(列索引) <-> dataIndex。三个按钮列共用 uplink，但各自独立 x，不参与数据读写。
	        helper.fields = [];
	        helper.dataIndexMap = {};
	        helper._columnSignature = '';
	        helper._resizeTimer = null;

	        // hidden 列的初始索引（boxVersion/boxDownlinkStatus/acVersion/acDownlinkStatus/lowerComputerDeviceId/deviceId）
	        helper.HIDDEN_COLS = [5, 8, 10, 13, 15, 16];
	        // boxtype/ac 版本列显示所需列索引
	        helper.COL = {
	            checked: 0, id: 1, deviceName: 2,
	            btnStatus: 3, RPCStatus: 4,
	            boxVersion: 5, boxUpdateStatus: 6, boxUpdateTime: 7, boxDownlinkStatus: 8, btnBoxDown: 9,
	            acVersion: 10, acUpdateStatus: 11, acUpdateTime: 12, acDownlinkStatus: 13, btnAcDown: 14,
	            lowerComputerDeviceId: 15, deviceId: 16
	        };

	        helper.normalize = function (v) {
	            if (v === null || v === undefined) return '';
	            return v;
	        };

	        // 二维数组 <-> 对象数组
	        helper.toRows = function (data) {
	            var rows = [];
	            for (var i = 0; i < data.length; i++) {
	                var src = data[i] || {};
	                var row = [];
	                for (var j = 0; j < helper.fields.length; j++) {
	                    var f = helper.fields[j];
	                    var v = src[f];
	                    if (f === 'checked') {
	                        row.push(v === true || v === 'true' || v === 1 || v === '1');
	                    } else {
	                        row.push(v === undefined || v === null ? '' : v);
	                    }
	                }
	                rows.push(row);
	            }
	            return rows;
	        };

	        helper.rowsCount = function () {
	            if (!helper.sheet) return 0;
	            return helper.sheet.getData().length;
	        };

	        helper.getCellValueByDataIndex = function (row, dataIndex) {
	            var x = helper.dataIndexMap[dataIndex];
	            if (x === undefined || !helper.sheet) return '';
	            return helper.normalize(helper.sheet.getValueFromCoords(x, parseInt(row, 10)));
	        };

	        helper.setCellValueByDataIndex = function (row, dataIndex, value) {
	            var x = helper.dataIndexMap[dataIndex];
	            if (x === undefined || !helper.sheet) return;
	            helper.sheet.setValueFromCoords(x, parseInt(row, 10), value, true);
	        };

	        // 动态显示列：CE v5 隐藏列用 type:'hidden' + hideColumn，显示时需同时改 type 为 text
        helper.showColumn = function (x) {
            if (!helper.sheet) return;
            try {
                helper.sheet.showColumn(x);
                var col = helper.sheet.options.columns[x];
                if (col) col.type = 'text';
                // 显示列后重建分组表头并按新可见列数重新铺满
                helper.refreshNestedHeaders();
                helper.fitColumns();
            } catch (e) {}
        };
        helper.hideColumn = function (x) {
            if (!helper.sheet) return;
            try {
                helper.sheet.hideColumn(x);
                // hideColumn() 只做 display:none；setData 重建单元格时按 type 重新渲染，
                // 若 type 仍是 text，隐藏列会重现。必须同时把 type 改回 hidden 才能持久隐藏。
                var col = helper.sheet.options.columns[x];
                if (col) col.type = 'hidden';
                helper.refreshNestedHeaders();
                helper.fitColumns();
            } catch (e) {}
        };
	        // 按 name 显示版本列（name='box'/'ac'/''），与原 showColumns 行为一致
	        helper.showVersionColumns = function (name) {
	            if (name == 'box') helper.showColumn(helper.COL.boxVersion);
	            else if (name == 'ac') helper.showColumn(helper.COL.acVersion);
	            else if (name == '') { helper.showColumn(helper.COL.boxVersion); helper.showColumn(helper.COL.acVersion); }
	        };
        helper.showDownlinkColumns = function (name) {
            if (name == 'box') helper.showColumn(helper.COL.boxDownlinkStatus);
            else if (name == 'ac') helper.showColumn(helper.COL.acDownlinkStatus);
        };

	        helper.render = function () {
	            // hidden 列切成 text 后，单元格 DOM 可能未渲染文本，
	            // 用 setData(getData()) 整体重绘一次确保版本/状态值显示出来（与 DeviceInfoPanel 一致）。
	            if (!helper.sheet) return;
	            try { helper.sheet.setData(helper.sheet.getData()); } catch (e) {}
	        };

	        // ---- 按钮渲染（Jspreadsheet columns[x].render(td, value, x, y, instance, config)）----
	        helper.createButtonRenderer = function (buttonText, clickHandler, bgColor, type, hoverColor) {
	            if (!hoverColor) {
	                hoverColor = bgColor === '#409eff' ? '#66b1ff' :
	                             bgColor === '#67c23a' ? '#85ce61' :
	                             bgColor === '#e6a23c' ? '#ebb563' : '#909399';
	            }
	            return function (td, value, x, y, instance, config) {
	                td.innerHTML = '';
	                var container = document.createElement('div');
	                container.style.display = 'flex';
	                container.style.justifyContent = 'center';
	                container.style.gap = '8px';

	                var btn = document.createElement('button');
	                btn.type = 'button';
	                btn.textContent = buttonText;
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

	                btn.addEventListener('mouseenter', function () {
	                    btn.style.backgroundColor = hoverColor;
	                    btn.style.transform = 'translateY(-1px)';
	                });
	                btn.addEventListener('mouseleave', function () {
	                    btn.style.backgroundColor = bgColor;
	                    btn.style.transform = 'translateY(0)';
	                });

	                btn.onclick = function (e) {
	                    e.stopPropagation();
	                    if (type == 1 || type == 2) {
	                        var deviceName = helper.getCellValueByDataIndex(y, 'deviceName');
	                        var programType = type == 1 ? loginUserLanguageResource.boxProgram : loginUserLanguageResource.acProgram;
	                        var confirmInfo = programType + '</br>'
	                            + loginUserLanguageResource.deviceName + ":<font color=red>" + deviceName + "</font></br>"
	                            + loginUserLanguageResource.confirmDownlink;
	                        Ext.Msg.confirm(loginUserLanguageResource.tip, confirmInfo, function (btnVal) {
	                            if (btnVal == 'yes') clickHandler(y);
	                        });
	                    } else {
	                        clickHandler(y);
	                    }
	                };
	                container.appendChild(btn);
	                td.appendChild(container);
	            };
	        };

	        // 下行状态列颜色：下行中绿、待下行橙
	        helper.renderDownlinkStatus = function (td, value, x, y) {
	            var v = helper.normalize(value);
	            if (v == loginUserLanguageResource.downlinking + '...') {
	                td.style.backgroundColor = '#13f500';
	            } else if (v == loginUserLanguageResource.waitingForDownlink) {
	                td.style.backgroundColor = '#f09614';
	            } else {
	                td.style.backgroundColor = '#ffffff';
	            }
	            // 只读格会被库 CSS 刷成灰字，这里显式恢复黑字并居中
	            td.style.color = '#000000';
	            td.style.textAlign = 'center';
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';
	        };

	        // 普通只读单元格：白底（与原 Handsontable 内容区一致，不要灰底）+ 黑字不换行省略
	        helper.renderReadonly = function (td, value, x, y) {
	            td.style.backgroundColor = '#ffffff';
	            td.style.color = '#000000';
	            td.style.textAlign = 'center';
	            td.style.whiteSpace = 'nowrap';
	            td.style.overflow = 'hidden';
	            td.style.textOverflow = 'ellipsis';
	        };

	        // 依据 colHeaders 生成列配置；按钮列独立 name，不参与数据读写
	        helper.buildColumns = function () {
	            var cols = [];
	            var headers = (helper.colHeaders && helper.colHeaders.length > 1) ? helper.colHeaders[1] : [];
	            var editFlag = loginUserOperationMaintenanceModuleRight.editFlag;
	            helper.fields = [];
	            helper.dataIndexMap = {};
	            for (var i = 0; i < helper.columns.length; i++) {
	                var src = helper.columns[i] || {};
	                var dataIndex = src.data;
	                var title = headers[i] !== undefined ? headers[i] : (src.title || '');
	                var isCheck = (i === helper.COL.checked);
	                var isHidden = helper.HIDDEN_COLS.indexOf(i) >= 0;
	                var isBtn = (i === helper.COL.btnStatus || i === helper.COL.btnBoxDown || i === helper.COL.btnAcDown);

	                var cfg = {
	                    type: isCheck ? 'checkbox' : 'text',
	                    title: title,
	                    name: 'c' + i,
	                    width: isCheck ? 50 : (isBtn ? 100 : (i === helper.COL.id ? 50 : 100)),
	                    align: 'center',
	                    readOnly: !(isCheck && editFlag == 1),
	                    render: helper.renderReadonly
	                };
	                if (isHidden) cfg.type = 'hidden';
	                // checkbox 与序号列固定宽度，resize 时不参与铺满分配
                if (isCheck || i === helper.COL.id) cfg._fixedWidth = true;

	                if (isBtn) {
	                    var btnRenderer = null;
	                    if (i === helper.COL.btnStatus) {
	                        btnRenderer = helper.createButtonRenderer(
	                            loginUserLanguageResource.statusDetection,
	                            function (row) { lowerComputerProgramVersionDataUplink(row, ''); },
	                            '#409eff', 0);
	                    } else if (i === helper.COL.btnBoxDown) {
	                        btnRenderer = helper.createButtonRenderer(
	                            loginUserLanguageResource.programDownlink,
	                            function (row) {
	                                lowerComputerProgramUpgrade(row, 'box').then(function (result) {
	                                    console.log("升级完成，结果：", result);
	                                }).catch(function (error) {
	                                    console.error("升级失败：", error);
	                                });
	                            },
	                            '#67c23a', 1);
	                    } else if (i === helper.COL.btnAcDown) {
	                        btnRenderer = helper.createButtonRenderer(
	                            loginUserLanguageResource.programDownlink,
	                            function (row) {
	                                lowerComputerProgramUpgrade(row, 'ac').then(function (result) {
	                                    console.log("升级完成，结果：", result);
	                                }).catch(function (error) {
	                                    console.error("升级失败：", error);
	                                });
	                            },
	                            '#e6a23c', 2);
	                    }
	                    cfg.render = btnRenderer;
	                    helper.fields.push('__btn_' + i + '__');
	                } else {
	                    helper.fields.push(dataIndex);
	                    helper.dataIndexMap[dataIndex] = i;
	                    if (i === helper.COL.boxDownlinkStatus || i === helper.COL.acDownlinkStatus) {
	                        cfg.render = helper.renderDownlinkStatus;
	                    }
	                }
	                cols.push(cfg);
	            }
	            return cols;
	        };

	        // CE v5 nestedHeaders：每个元素为 {title, colspan} 对象（不用 Handsontable 的 label/纯字符串）
	        // 关键差异：CE v5 的 nestedHeaders 每一项都是「额外分组行」，列名行由 columns[x].title 单独生成。
	        // Handsontable 的 nestedHeaders 最后一行就是列名行，迁移时不能把 colHeaders[1] 也塞进来，
	        // 否则会多出一行表头，且隐藏列的列名会在该行被显示出来。这里只放 colHeaders[0] 分组行。
        // 按给定可见性函数把 Handsontable 的「源列 colspan」折算成 CE v5 的「可见列 colspan」。
        // dataColumn 保留该分组覆盖的全部源列下标，供动态重建 nested header 的 td 使用。
        helper.buildNestedGroups = function (isVisible) {
            var h = helper.colHeaders || [];
            var raw = h[0] || [];
            var groups = [];
            var cursor = 0;
            for (var i = 0; i < raw.length; i++) {
                var item = raw[i];
                var isObj = item && typeof item === 'object';
                var title = isObj ? (item.title || item.label || '') : (typeof item === 'string' ? item : '');
                var span = isObj ? (item.colspan || 1) : 1;
                // CE v5 的 nestedHeaders colspan 统计「可见列」：createNestedHeader 会自动吞掉
                // type:'hidden' 的列并让循环多走一格（jspreadsheet.js:175147）。原 Handsontable
                // 的 colspan 按全部源列计算，直接照搬会让每个分组右移该组隐藏列的数量。
                var dataCols = [];
                var visible = 0;
                for (var k = 0; k < span; k++) {
                    var idx = cursor + k;
                    dataCols.push(idx);
                    if (isVisible(idx)) visible++;
                }
                cursor += span;
                // 整组都是隐藏列时 CE 不需要该分组单元格
                if (visible > 0) groups.push({ title: title, colspan: visible, dataColumn: dataCols.join(',') });
            }
            return groups;
        };

        helper.buildNestedHeaders = function () {
            var hidden = helper.HIDDEN_COLS || [];
            var groups = helper.buildNestedGroups(function (x) { return hidden.indexOf(x) < 0; });
            var row0 = [];
            for (var i = 0; i < groups.length; i++) {
                row0.push({ title: groups[i].title, colspan: groups[i].colspan });
            }
            return [row0];
        };

        // CE v5 的 showColumn/hideColumn 只切 display，不会重算 nested header 的 td
        // （源码 293068/293457）。显示隐藏列后必须按当前可见性重建分组 td，
        // 否则分组仍按旧列数覆盖：后续列跑出分组、表头出现无 td 覆盖的白底空白。
        helper.refreshNestedHeaders = function () {
            if (!helper.sheet || !helper.sheet.table) return;
            var tr = helper.sheet.table.querySelector('tr.jss_nested');
            if (!tr) return;
            var cols = helper.sheet.options.columns || [];
            var groups = helper.buildNestedGroups(function (x) {
                var cfg = cols[x];
                if (!cfg || cfg.type === 'hidden') return false;
                var th = helper.sheet.headers[x];
                if (th && th.style.display === 'none') return false;
                return true;
            });
            var oldTds = [];
            for (var i = 0; i < tr.children.length; i++) {
                var child = tr.children[i];
                if (!child.classList || !child.classList.contains('jss_selectall')) oldTds.push(child);
            }
            for (var j = 0; j < oldTds.length; j++) tr.removeChild(oldTds[j]);
            for (var m = 0; m < groups.length; m++) {
                var td = document.createElement('td');
                td.setAttribute('data-column', groups[m].dataColumn);
                td.setAttribute('colspan', groups[m].colspan);
                td.setAttribute('align', 'center');
                td.textContent = groups[m].title;
                tr.appendChild(td);
            }
        };

	        helper.fitColumns = function (containerWidth) {
	            if (!helper.sheet) return;
	            if (!containerWidth) {
	                var container = document.getElementById(helper.divid);
	                if (container && container.parentNode) containerWidth = container.parentNode.clientWidth;
	                else if (container) containerWidth = container.clientWidth;
	            }
	            if (!containerWidth) return;
	            if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
	            helper._resizeTimer = setTimeout(function () {
	                if (!helper.sheet) return;
	                var cols = helper.sheet.options.columns || [];
	                var idxs = [], base = [], total = 0;
	                for (var i = 0; i < cols.length; i++) {
	                    if (cols[i]._fixedWidth) continue;
	                    // 隐藏列不占视觉宽度，必须排除出宽度预算，否则比例被摊薄、右侧铺不满
	                    if (cols[i].type === 'hidden') continue;
	                    if (helper.sheet.headers[i] && helper.sheet.headers[i].style.display === 'none') continue;
	                    if (!helper._baseWidths || helper._baseWidths[i] === undefined) {
	                        var w = helper.sheet.getWidth(i);
	                        helper._baseWidths = helper._baseWidths || [];
	                        helper._baseWidths[i] = w || 100;
	                    }
	                    idxs.push(i);
	                    base.push(helper._baseWidths[i]);
	                    total += helper._baseWidths[i];
	                }
	                if (!idxs.length) return;
                var fixedTotal = 0;
                for (var k = 0; k < cols.length; k++) {
                    if (cols[k]._fixedWidth) fixedTotal += (helper.sheet.getWidth(k) || 50);
                }
                // 显示隐藏列后列数变多，必须按比例「缩小」而不只是放大，
                // 且列宽之和不超过容器宽度，否则会出现横向滚动条。
                var available = containerWidth - 6 - fixedTotal;
                if (available > 0) {
                    var ratio = available / total;
                    var widths = base.map(function (w) { return Math.max(30, Math.floor(w * ratio)); });
                    helper.sheet.setWidth(idxs, widths);
                }
	            }, 30);
	        };

	        helper.bindTooltip = function () {
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
	            $(element).off('mouseover.jspLoadTooltip').on('mouseover.jspLoadTooltip', 'td[data-x]', function (e) {
	                if (!helper.sheet) return;
	                var x = parseInt($(this).attr('data-x'), 10);
	                var y = parseInt($(this).attr('data-y'), 10);
	                if (isNaN(x) || isNaN(y)) return;
	                var row = helper.sheet.getData()[y];
	                if (!row) return;
	                var rawValue = row[x];
	                if (!isNotVal(rawValue) || String(rawValue).length <= 90) return;
	                var showValue = String(rawValue), arr = [], idx = 0;
	                while (idx < showValue.length) arr.push(showValue.slice(idx, idx += 90));
	                var td = this;
	                if (!isNotVal(td.tip)) {
	                    td.tip = Ext.create('Ext.tip.ToolTip', { target: e.target, maxWidth: 900, html: arr.join('<br>') });
	                } else {
	                    td.tip.setHtml(arr.join('<br>'));
	                }
	            });
	        };

	        helper.getCheckedRows = function () {
	            var rows = [];
	            if (!helper.sheet) return rows;
	            var data = helper.sheet.getData();
	            var x = helper.dataIndexMap['checked'];
	            if (x === undefined) return rows;
	            for (var y = 0; y < data.length; y++) {
	                if (data[y][x] === true) rows.push(y);
	            }
	            return rows;
	        };

	        helper.setAllChecked = function (selected) {
	            if (!helper.sheet) return;
	            var x = helper.dataIndexMap['checked'];
	            if (x === undefined) return;
	            var data = helper.sheet.getData();
	            for (var y = 0; y < data.length; y++) {
	                helper.sheet.setValueFromCoords(x, y, selected, true);
	            }
	        };

	        helper.applyLayout = function () {
	            if (!helper.sheet) return;
	            // 隐藏库自带行号列（原 Handsontable rowHeaders:false）。源码 hideIndex() 给 table 加 jss_hidden_index，
	            // CSS 隐藏每行的第一列，data-x 仍从 0 起，不影响按列索引读写。
	            try { helper.sheet.hideIndex(); } catch (e) {}
	            // 恢复隐藏列初始状态（每次加载都回到初始隐藏，与原 destroy 重建行为一致）
	            for (var i = 0; i < helper.HIDDEN_COLS.length; i++) helper.hideColumn(helper.HIDDEN_COLS[i]);
	            // 隐藏空数据占位行
	            if (helper.hiddenRows && helper.hiddenRows.length) {
	                for (var r = 0; r < helper.hiddenRows.length; r++) {
	                    try { helper.sheet.hideRow(helper.hiddenRows[r]); } catch (e) {}
	                }
	            }
	        };

	        helper.createTable = function (data) {
	            var element = document.getElementById(helper.divid);
	            if (!element) return;
            $(element).empty();
            // 先断开旧 sheet 引用，避免 onload 回调仍拿到已销毁的实例
            helper.sheet = null;
            helper._baseWidths = null;
            helper.rows = data || [];

	            var columnsCfg = helper.buildColumns();
	            var sheetData = helper.toRows(data);
	            var self = this;

	            var worksheets = jspreadsheet(element, {
	                tableOverflow: true,
	                tableHeight: '100%',
	                tableWidth: '100%',
	                columnHeaderHeight: [28, 28],
	                contextMenu: function (worksheet, x, y, e, items, section) {
	                    if (section !== 'cell') return items;
	                    var keep = [];
	                    for (var i = 0; i < items.length; i++) {
	                        var t = String(items[i].title || '').toLowerCase();
	                        var sc = String(items[i].shortcut || '').toLowerCase();
	                        if (t.indexOf('copy') >= 0 || sc.indexOf('ctrl+c') >= 0 || sc.indexOf('cmd+c') >= 0
	                            || t.indexOf('cut') >= 0 || sc.indexOf('ctrl+x') >= 0 || sc.indexOf('cmd+x') >= 0) {
	                            if (t.indexOf('copy') >= 0 || sc.indexOf('ctrl+c') >= 0 || sc.indexOf('cmd+c') >= 0) {
	                                items[i].title = loginUserLanguageResource.contextMenu_copy || items[i].title;
	                            } else {
	                                items[i].title = loginUserLanguageResource.contextMenu_cut || items[i].title;
	                            }
	                            keep.push(items[i]);
	                        }
	                    }
	                    return keep;
	                },
	                onselection: function (instance, x1, y1, x2, y2, origin) {
	                    if (y1 < 0 && y2 < 0) return;
	                    var startRow = Math.min(y1 < 0 ? 0 : y1, y2 < 0 ? 0 : y2);
	                    var recordDeviceId = helper.getCellValueByDataIndex(startRow, 'deviceId');
	                    Ext.getCmp("selectedDeviceId_global").setValue(recordDeviceId);
	                },
	                onload: function (instance) {
	                    if (instance && !helper.sheet) helper.sheet = instance;
	                    helper.applyLayout();
	                    helper.bindTooltip();
	                    // 初次加载铺满容器（原 Handsontable stretchH:'all'），此前只有 resize 才调用
	                    helper.fitColumns();
	                },
	                worksheets: [{
	                    data: sheetData,
	                    columns: columnsCfg,
	                    nestedHeaders: helper.buildNestedHeaders(),
	                    minDimensions: [columnsCfg.length, Math.max(sheetData.length, 1)],
	                    // 原 Handsontable columnSorting:true。CE v5 的配置项是 columnSorting，
	                    // 源码按 options.columnSorting 判断，columnSort 是无效残留。
	                    columnSorting: true,
	                    columnResize: true,
	                    rowResize: false,
	                    allowInsertRow: false,
	                    allowInsertColumn: false,
	                    allowDeleteRow: false,
	                    allowDeleteColumn: false
	                }]
	            });

	            helper.sheet = worksheets[0];
	            helper.sheet.updateSelectionFromCoords(helper.COL.deviceName, 0, helper.COL.deviceName, 0);
	        };

	        // 复用工作表：列结构签名一致时用 setData 刷数据，避免翻页/刷新 destroy 重建闪烁
        helper.loadData = function (data) {
            // 模块关闭后 Div 被销毁，旧 sheet 脱离 DOM；此时不能复用，必须重建
            var element = document.getElementById(helper.divid);
            if (!helper.sheet || !element || !helper.sheet.table || !element.contains(helper.sheet.table)) {
                helper.sheet = null;
                helper.createTable(data);
                return;
            }
	            helper.rows = data || [];
	            helper.hiddenRows = helper.hiddenRows || [];
            helper.sheet.setData(helper.toRows(data));
            helper.applyLayout();
            helper.bindTooltip();
            helper.fitColumns();
            helper.sheet.updateSelectionFromCoords(helper.COL.deviceName, 0, helper.COL.deviceName, 0);
	        };

	        helper.destroy = function () {
	            if (helper._resizeTimer) { clearTimeout(helper._resizeTimer); helper._resizeTimer = null; }
	            var element = document.getElementById(helper.divid);
	            if (element) $(element).off('.jspLoadTooltip');
	            if (helper.sheet) {
	                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
	                helper.sheet = null;
	            }
	            helper.rows = [];
	        };

	        helper.clearContainer = function () { helper.rows = []; };

	        return helper;
	    }
};

function lowerComputerProgramUpgradeSelectAll(selected) {
	if(lowerComputerProgramUpgradeJspreadsheetHelper!=undefined && lowerComputerProgramUpgradeJspreadsheetHelper.sheet!=null){
		lowerComputerProgramUpgradeJspreadsheetHelper.setAllChecked(selected);
	}
}