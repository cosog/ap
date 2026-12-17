var srpFESDiagramCalculateMaintainingJspreadsheetHelper=null;
Ext.define("AP.view.dataMaintaining.SRPCalculateMaintainingInfoView", {
    extend: 'Ext.panel.Panel',
    alias: 'widget.SRPCalculateMaintainingInfoView',
    layout: 'fit',
    border: false,
    initComponent: function () {
        var me = this;
        var bbar = new Ext.toolbar.Paging({
        	id:'SRPFESDiagramCalculateMaintainingBbar',
            pageSize: defaultPageSize,
            displayInfo: true
        });
        
        var calculateSignStore = new Ext.data.JsonStore({
            fields: [{
                name: "boxkey",
                type: "string"
            }, {
                name: "boxval",
                type: "string"
            }],
            proxy: {
                url: context + '/calculateManagerController/getCalculateStatusList',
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
                	var orgId = Ext.getCmp('leftOrg_Id').getValue();
                	var deviceName='';
                	var deviceId=0;
                	
                	var selectRow= Ext.getCmp("DataMaintainingDeviceListSelectRow_Id").getValue();
                	if(Ext.getCmp("DataMaintainingDeviceListGridPanel_Id")!=undefined && Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection().length>0){
                		deviceName = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
                		deviceId=Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
                	}
                	
                    var startDate=Ext.getCmp('SRPCalculateMaintainingStartDate_Id').rawValue;
                    var endDate=Ext.getCmp('SRPCalculateMaintainingEndDate_Id').rawValue;
                    var timeType = Ext.getCmp('SRPCalculateMaintainingTimeType_Id').getValue();
                    var new_params = {
                    		orgId: orgId,
                    		deviceId: deviceId,
                    		deviceName: deviceName,
                            startDate:startDate,
                            endDate:endDate,
                            timeType,
                            calculateType:1
                    };
                    Ext.apply(store.proxy.extraParams, new_params);
                }
            }
        });
        var calculateSignComb = Ext.create(
                'Ext.form.field.ComboBox', {
                	fieldLabel: loginUserLanguageResource.resultStatus,
                    labelWidth: getLabelWidth(loginUserLanguageResource.resultStatus,loginUserLanguage),
                    width: (getLabelWidth(loginUserLanguageResource.resultStatus,loginUserLanguage)+100),
                    id: 'SRPCalculateMaintainingCalculateSignComBox_Id',
                    store: calculateSignStore,
                    queryMode: 'remote',
                    emptyText: '--'+loginUserLanguageResource.all+'--',
                    blankText: '--'+loginUserLanguageResource.all+'--',
                    typeAhead: false,
                    autoSelect: false,
                    allowBlank: true,
                    triggerAction: 'all',
                    editable: false,
                    displayField: "boxval",
                    valueField: "boxkey",
                    minChars: 0,
                    listeners: {
                    	expand: function (sm, selections) {
                    		calculateSignComb.clearValue();
                    		calculateSignComb.getStore().load(); // 加载井下拉框的store
                        },
                        select: function (combo, record, index) {
            				
            				var bbar=Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar");
            				if (isNotVal(bbar)) {
            					if(bbar.getStore().isEmptyStore){
            						var SRPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
            						bbar.setStore(SRPCalculateMaintainingDataStore);
            					}else{
            						bbar.getStore().loadPage(1);
            					}
            				}else{
            					Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
            				}
                        }
                    }
        });
        
        var resultNameStore = new Ext.data.JsonStore({
            fields: [{
                name: "boxkey",
                type: "string"
            }, {
                name: "boxval",
                type: "string"
            }],
            proxy: {
                url: context + '/calculateManagerController/getResultNameList',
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
            autoLoad: false,
            listeners: {
                beforeload: function (store, options) {
                	var orgId = Ext.getCmp('leftOrg_Id').getValue();
                	var deviceName='';
                	var deviceId=0;
                	
                	var selectRow= Ext.getCmp("DataMaintainingDeviceListSelectRow_Id").getValue();
                	if(Ext.getCmp("DataMaintainingDeviceListGridPanel_Id")!=undefined && Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection().length>0){
                		deviceName = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
                		deviceId=Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
                	}
                	
                	var startDate=Ext.getCmp('SRPCalculateMaintainingStartDate_Id').rawValue;
                    var startTime_Hour=Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').getValue();
                	var startTime_Minute=Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').getValue();
//                	var startTime_Second=Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').getValue();
                	var startTime_Second=0;
                	
                    var endDate=Ext.getCmp('SRPCalculateMaintainingEndDate_Id').rawValue;
                    var endTime_Hour=Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').getValue();
                	var endTime_Minute=Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').getValue();
//                	var endTime_Second=Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').getValue();
                	var endTime_Second=0;
                	var timeType = Ext.getCmp('SRPCalculateMaintainingTimeType_Id').getValue();
                    var new_params = {
                    		orgId: orgId,
                    		deviceId: deviceId,
                    		deviceName: deviceName,
                    		startDate:getDateAndTime(startDate,startTime_Hour,startTime_Minute,startTime_Second),
                            endDate:getDateAndTime(endDate,endTime_Hour,endTime_Minute,endTime_Second),
                            timeType:timeType,
                            calculateType:1
                    };
                    Ext.apply(store.proxy.extraParams, new_params);
                }
            }
        });
        var resultNameComb = Ext.create(
                'Ext.form.field.ComboBox', {
                	fieldLabel: loginUserLanguageResource.FSDiagramWorkType,
                    labelWidth: getLabelWidth(loginUserLanguageResource.FSDiagramWorkType,loginUserLanguage),
                    width: (getLabelWidth(loginUserLanguageResource.FSDiagramWorkType,loginUserLanguage)+150),
                    id: 'SRPCalculateMaintainingResultNameComBox_Id',
                    store: resultNameStore,
                    queryMode: 'remote',
                    emptyText: '--'+loginUserLanguageResource.all+'--',
                    blankText: '--'+loginUserLanguageResource.all+'--',
                    typeAhead: false,
                    autoSelect: false,
                    allowBlank: true,
                    triggerAction: 'all',
                    editable: false,
                    displayField: "boxval",
                    valueField: "boxkey",
                    minChars: 0,
                    listeners: {
                    	expand: function (sm, selections) {
                    		resultNameComb.clearValue();
                    		resultNameComb.getStore().load();
                        },
                        select: function (combo, record, index) {
            				var bbar=Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar");
            				if (isNotVal(bbar)) {
            					if(bbar.getStore().isEmptyStore){
            						var SRPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
            						bbar.setStore(SRPCalculateMaintainingDataStore);
            					}else{
            						bbar.getStore().loadPage(1);
            					}
            				}else{
            					Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
            				}
                        }
                    }
        });
        
        Ext.apply(me, {
        	layout: 'border',
            border: false,
            
            tbar:{
            	xtype:"container",
            	border:false,
            	items:[{
            	     //tbar第一行工具栏
            	     xtype:"toolbar",
            	     items : [{
            			xtype : "combobox",
            			id : 'SRPCalculateMaintainingTimeType_Id',
            			fieldLabel: loginUserLanguageResource.timeType,
        	            labelWidth: getLabelWidth(loginUserLanguageResource.timeType,loginUserLanguage),
        	            width: getLabelWidth(loginUserLanguageResource.timeType,loginUserLanguage)+120,
        				triggerAction : 'all',
        				selectOnFocus : false,
        			    forceSelection : true,
        			    value:0,
        			    allowBlank: false,
        				editable : false,
        				store : new Ext.data.SimpleStore({fields : ['value', 'text'],data: [[0, loginUserLanguageResource.FESDiagramAcqtime], [1, loginUserLanguageResource.cloudAcqtime]]}),
        				displayField : 'text',
        				valueField : 'value',
        				queryMode : 'local',
        				listeners : {
        					select:function(v,o){
        						refreshSRPCalculateMaintainingData();
        					}
        				}
                    },"-",{
                         xtype: 'datefield',
                         anchor: '100%',
                         fieldLabel: '',
                         labelWidth: 0,
                         width: 90,
                         format: 'Y-m-d',
                         id: 'SRPCalculateMaintainingStartDate_Id',
                         value: '',
                         editable:false,
                         listeners: {
                         	select: function (combo, record, index) {
                         		calculateSignComb.clearValue();
                         		resultNameComb.clearValue();
                         		var activeId = Ext.getCmp("SRPCalculateMaintainingTabPanel").getActiveTab().id;
                     			if(activeId=="SRPCalculateMaintainingPanel"){
                     				var bbar=Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar");
                     				if (isNotVal(bbar)) {
                     					if(bbar.getStore().isEmptyStore){
                     						var SRPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                     						bbar.setStore(SRPCalculateMaintainingDataStore);
                     					}else{
                     						bbar.getStore().loadPage(1);
                     					}
                     				}else{
                     					Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                     				}
                     			}else if(activeId=="SRPTotalCalculateMaintainingPanel"){
                     				var gridPanel = Ext.getCmp("SRPTotalCalculateMaintainingDataGridPanel_Id");
                     	            if (isNotVal(gridPanel)) {
                     	            	gridPanel.getStore().loadPage(1);
                     	            }else{
                     	            	Ext.create("AP.store.dataMaintaining.SRPTotalCalculateMaintainingDataStore");
                     	            }
                     			}
                             }
                         }
                     },{
                     	xtype: 'numberfield',
                     	id: 'SRPCalculateMaintainingStartTime_Hour_Id',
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
                     	id: 'SRPCalculateMaintainingStartTime_Minute_Id',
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
                     	xtype: 'numberfield',
                     	id: 'SRPCalculateMaintainingStartTime_Second_Id',
                     	hidden: true,
                     	fieldLabel: loginUserLanguageResource.second,
                         labelWidth: getLabelWidth(loginUserLanguageResource.second,loginUserLanguage),
                         width: getLabelWidth(loginUserLanguageResource.second,loginUserLanguage)+45,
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
                         			Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.secondValidData);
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
                         id: 'SRPCalculateMaintainingEndDate_Id',
                         value: '',
                         editable:false,
                         listeners: {
                         	select: function (combo, record, index) {
                         		calculateSignComb.clearValue();
                         		resultNameComb.clearValue();
                         		var activeId = Ext.getCmp("SRPCalculateMaintainingTabPanel").getActiveTab().id;
                     			if(activeId=="SRPCalculateMaintainingPanel"){
                     				var bbar=Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar");
                     				if (isNotVal(bbar)) {
                     					if(bbar.getStore().isEmptyStore){
                     						var SRPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                     						bbar.setStore(SRPCalculateMaintainingDataStore);
                     					}else{
                     						bbar.getStore().loadPage(1);
                     					}
                     				}else{
                     					Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                     				}
                     			}else if(activeId=="SRPTotalCalculateMaintainingPanel"){
                     				var gridPanel = Ext.getCmp("SRPTotalCalculateMaintainingDataGridPanel_Id");
                     	            if (isNotVal(gridPanel)) {
                     	            	gridPanel.getStore().loadPage(1);
                     	            }else{
                     	            	Ext.create("AP.store.dataMaintaining.SRPTotalCalculateMaintainingDataStore");
                     	            }
                     			}
                             }
                         }
                     },{
                     	xtype: 'numberfield',
                     	id: 'SRPCalculateMaintainingEndTime_Hour_Id',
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
                     	id: 'SRPCalculateMaintainingEndTime_Minute_Id',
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
                     	xtype: 'numberfield',
                     	id: 'SRPCalculateMaintainingEndTime_Second_Id',
                     	hidden: true,
                     	fieldLabel: loginUserLanguageResource.second,
                         labelWidth: getLabelWidth(loginUserLanguageResource.second,loginUserLanguage),
                         width: getLabelWidth(loginUserLanguageResource.second,loginUserLanguage)+45,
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
                         			Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.secondValidData);
                         			field.focus(true, 100);
                         		}
                             }
                         }
                     },"-",calculateSignComb,'-',resultNameComb,'-',{
                         xtype: 'button',
                         text: loginUserLanguageResource.search,
                         iconCls: 'search',
                         pressed: false,
                         hidden:false,
                         handler: function (v, o) {
                         	var activeId = Ext.getCmp("SRPCalculateMaintainingTabPanel").getActiveTab().id;
                 			if(activeId=="SRPCalculateMaintainingPanel"){
                 				var r = /^(2[0-3]|[0-1]?\d|\*|-|\/)$/;
                             	var r2 = /^[1-5]?\d([\/-][1-5]?\d)?$/;
                             	var startTime_Hour=Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').getValue();
                             	if(!r.test(startTime_Hour)){
                             		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                             		Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').focus(true, 100);
                             		return;
                             	}
                             	var startTime_Minute=Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').getValue();
                             	if(!r2.test(startTime_Minute)){
                             		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                             		Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').focus(true, 100);
                             		return;
                             	}
//                             	var startTime_Second=Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').getValue();
//                             	if(!r2.test(startTime_Second)){
//                             		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.secondValidData);
//                             		Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').focus(true, 100);
//                             		return;
//                             	}
                             	var startTime_Second=0;
                             	
                             	var endTime_Hour=Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').getValue();
                             	if(!r.test(endTime_Hour)){
                             		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                             		Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').focus(true, 100);
                             		return;
                             	}
                             	var endTime_Minute=Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').getValue();
                             	if(!r2.test(endTime_Minute)){
                             		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                             		Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').focus(true, 100);
                             		return;
                             	}
//                             	var endTime_Second=Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').getValue();
//                             	if(!r2.test(endTime_Second)){
//                             		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.secondValidData);
//                             		Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').focus(true, 100);
//                             		return;
//                             	}
                             	var endTime_Second=0;
                 				
                 				
                 				var bbar=Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar");
                 				if (isNotVal(bbar)) {
                 					if(bbar.getStore().isEmptyStore){
                 						var SRPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                 						bbar.setStore(SRPCalculateMaintainingDataStore);
                 					}else{
                 						bbar.getStore().loadPage(1);
                 					}
                 				}else{
                 					Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                 				}
                 			}else if(activeId=="SRPTotalCalculateMaintainingPanel"){
                 				var gridPanel = Ext.getCmp("SRPTotalCalculateMaintainingDataGridPanel_Id");
                 	            if (isNotVal(gridPanel)) {
                 	            	gridPanel.getStore().loadPage(1);
                 	            }else{
                 	            	Ext.create("AP.store.dataMaintaining.SRPTotalCalculateMaintainingDataStore");
                 	            }
                 			}
                         }
                     
             		}]
            	},{
            	     //tbar第二行工具栏
            	     xtype:"toolbar",
            	     items : ['->',{
                         xtype: 'button',
                         text: loginUserLanguageResource.editHistoryDataCalculate,
                         disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                         id:'SRPCalculateMaintainingUpdateDataBtn',
                         pressed: false,
                         iconCls: 'edit',
                         handler: function (v, o) {
                         	srpFESDiagramCalculateMaintainingJspreadsheetHelper.saveData();
                         }
                     },"-",{
                         xtype: 'button',
                         text: loginUserLanguageResource.productionDataCorrelationCalculation,
                         disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                         pressed: false,
                         iconCls: 'save',
                         id:'SRPCalculateMaintainingLinkedDataBtn',
                         handler: function (v, o) {
                         	var r = /^(2[0-3]|[0-1]?\d|\*|-|\/)$/;
                         	var r2 = /^[1-5]?\d([\/-][1-5]?\d)?$/;
                         	var startTime_Hour=Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').getValue();
                         	if(!r.test(startTime_Hour)){
                         		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                         		Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').focus(true, 100);
                         		return;
                         	}
                         	var startTime_Minute=Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').getValue();
                         	if(!r2.test(startTime_Minute)){
                         		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                         		Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').focus(true, 100);
                         		return;
                         	}
//                         	var startTime_Second=Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').getValue();
//                         	if(!r2.test(startTime_Second)){
//                         		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.secondValidData);
//                         		Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').focus(true, 100);
//                         		return;
//                         	}
                         	var startTime_Second=0;
                         	
                         	var endTime_Hour=Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').getValue();
                         	if(!r.test(endTime_Hour)){
                         		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                         		Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').focus(true, 100);
                         		return;
                         	}
                         	var endTime_Minute=Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').getValue();
                         	if(!r2.test(endTime_Minute)){
                         		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                         		Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').focus(true, 100);
                         		return;
                         	}
//                         	var endTime_Second=Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').getValue();
//                         	if(!r2.test(endTime_Second)){
//                         		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.secondValidData);
//                         		Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').focus(true, 100);
//                         		return;
//                         	}
                         	var endTime_Second=0;
                         	
                         	var orgId = Ext.getCmp('leftOrg_Id').getValue();
                            var deviceName=Ext.getCmp('SRPCalculateMaintainingWellListComBox_Id').getValue();
                            var startDate=Ext.getCmp('SRPCalculateMaintainingStartDate_Id').rawValue;
                            var startTime_Hour=Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').getValue();
                         	var startTime_Minute=Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').getValue();
//                         	var startTime_Second=Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').getValue();
                         	var startTime_Second=0;
                            var endDate=Ext.getCmp('SRPCalculateMaintainingEndDate_Id').rawValue;
                            var endTime_Hour=Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').getValue();
                         	var endTime_Minute=Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').getValue();
//                         	var endTime_Second=Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').getValue();
                         	var endTime_Second=0;
                            var calculateSign=Ext.getCmp('SRPCalculateMaintainingCalculateSignComBox_Id').getValue();
                            var deviceType=0;
                            var calculateType=1;
                            var showDeviceName=deviceName;
                         	if(deviceName == '' || deviceName == null){
                         		if(calculateType==1){
                         			showDeviceName=loginUserLanguageResource.allSRPCalculateWell;
                         		}else if(calculateType==2){
                         			showDeviceName=loginUserLanguageResource.allPCPCalculateWell;
                         		}
                         	}else{
//                         		showDeviceName+='井';
                         	}
                         	var operaName=loginUserLanguageResource.takeEffectScope+":"+showDeviceName+" "+getDateAndTime(startDate,startTime_Hour,startTime_Minute,startTime_Second)+"~"+getDateAndTime(endDate,endTime_Hour,endTime_Minute,endTime_Second)+" </br><font color=red>,"+loginUserLanguageResourceFirstLower.calculateMaintainingConfirm+"</font>"
                         	Ext.Msg.confirm(loginUserLanguageResource.tip, operaName, function (btn) {
                                 if (btn == "yes") {
                                 	Ext.Ajax.request({
                 	            		method:'POST',
                 	            		url:context + '/calculateManagerController/recalculateByProductionData',
                 	            		success:function(response) {
                 	            			var rdata=Ext.JSON.decode(response.responseText);
                 	            			if (rdata.success) {
                 	                        	Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.calculateMaintainingEditSuccessInfo);
                 	                            //保存以后重置全局容器
                 	                            srpFESDiagramCalculateMaintainingJspreadsheetHelper.clearContainer();
                 	                            Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar").getStore().loadPage(1);
                 	                        } else {
                 	                        	Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.operationFailed);

                 	                        }
                 	            		},
                 	            		failure:function(){
                 	            			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
                 	                        srpFESDiagramCalculateMaintainingJspreadsheetHelper.clearContainer();
                 	            		},
                 	            		params: {
                 	            			orgId: orgId,
                 	            			deviceName: deviceName,
                 	                        startDate:getDateAndTime(startDate,startTime_Hour,startTime_Minute,startTime_Second),
                 	                        endDate:getDateAndTime(endDate,endTime_Hour,endTime_Minute,endTime_Second),
                 	                        calculateSign:calculateSign,
                 	                        calculateType:calculateType,
                 	                        deviceType:deviceType
                 	                    }
                 	            	}); 
                                 }
                             });
                         }
                     },"-",{
                         xtype: 'button',
                         text: loginUserLanguageResource.exportRequestData,
                         disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                         pressed: false,
                         hidden: false,
                         iconCls: 'export',
                         id:'SRPCalculateMaintainingExportDataBtn',
                         handler: function (v, o) {
                        	 var helper = srpFESDiagramCalculateMaintainingJspreadsheetHelper;
                        	 var checkedList = helper ? helper.getCheckedRows() : [];
                         	if(checkedList.length>0){
                         		for(var i=0;i<checkedList.length;i++){
                         			var row=checkedList[i];
                             		var recordId=helper.getCellValueByDataIndex(row,'recordId');
                             		var deviceName=helper.getCellValueByDataIndex(row,'deviceName');
                             		var acqTime=helper.getCellValueByDataIndex(row,'acqTime');
                             		
                             		var calculateType=1;//1-抽油机井诊断计产 2-螺杆泵井诊断计产 3-抽油机井汇总计算  4-螺杆泵井汇总计算 5-电参反演地面功图计算
                             		var url=context + '/calculateManagerController/exportCalculateRequestData?recordId='+recordId+'&deviceName='+URLencode(URLencode(deviceName))+'&acqTime='+acqTime+'&calculateType='+calculateType;
                                 	downloadFile(url);
                         		}
                         	}else{
                         		Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.noSelectionRecord);
                         	}
                         }
                     },"-",{
                         xtype: 'button',
                         text: loginUserLanguageResource.deleteData,
                         disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                         pressed: false,
                         hidden: false,
                         iconCls: 'delete',
                         id:'SRPCalculateMaintainingDeleteDataBtn',
                         handler: function (v, o) {
                        	    var helper = srpFESDiagramCalculateMaintainingJspreadsheetHelper;
                        	    var checkedRows = helper ? helper.getCheckedRows() : [];
                        	    var deleteRecordList = [];
                        	    var deleteRecordAcqTimeList = [];
                        	    var deleteRecordFESDiagramAcqtimeList = [];
                        	    var deviceId = 0;
                        	    var deviceName = '';
                        	    var selectRow = Ext.getCmp("DataMaintainingDeviceListSelectRow_Id").getValue();
                        	    if (Ext.getCmp("DataMaintainingDeviceListGridPanel_Id") != undefined && Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection().length > 0) {
                        	        deviceId = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
                        	        deviceName = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
                        	    }
                        	    if (checkedRows.length > 0) {
                        	        for (var i = 0; i < checkedRows.length; i++) {
                        	            var row = checkedRows[i];
                                	    var recordId = helper.getCellValueByDataIndex(row, 'recordId');
                                	    var acqTime = helper.getCellValueByDataIndex(row, 'acqTime');
                                	    var FESDiagramAcqtime = helper.getCellValueByDataIndex(row, 'FESDiagramAcqtime');
                        	            deleteRecordList.push(recordId);
                        	            deleteRecordAcqTimeList.push(acqTime);
                        	            deleteRecordFESDiagramAcqtimeList.push(FESDiagramAcqtime);
                        	        }
                        	    }
                        	    if (deleteRecordList.length > 0) {
                        	        var deleteInfo = loginUserLanguageResource.confirmDelete;
                        	        if (deleteRecordList.length == 1) {
                        	            deleteInfo = loginUserLanguageResource.deviceName + ":<font color=red>" + deviceName + "</font>" +
                        	                "</br>" + loginUserLanguageResource.cloudAcqtime + ":<font color=red>" + deleteRecordAcqTimeList[0] + "</font>" +
                        	                "</br>" + loginUserLanguageResource.FESDiagramAcqtime + ":<font color=red>" + deleteRecordFESDiagramAcqtimeList[0] + "</font>" +
                        	                "</br>" + loginUserLanguageResource.confirmDelete;
                        	        } else {
                        	            deleteInfo = loginUserLanguageResource.deviceName + ":<font color=red>" + deviceName + "</font>" +
                        	                "</br>" + loginUserLanguageResource.sparseRecordCount + ":<font color=red>" + deleteRecordList.length + "</font>" +
                        	                "</br>" + loginUserLanguageResource.confirmDelete;
                        	        }

                        	        deleteCalculateData(deviceId, deleteRecordList, 1,deleteInfo);
                        	    } else {
                        	        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noSelectionRecord);
                        	    }
                        	}
                     },{
                         xtype: 'button',
                         text: loginUserLanguageResource.reTotalCalculate,
                         disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                         id:'SRPCalculateMaintainingReTotalBtn',
                         pressed: false,
                         hidden:true,
                         iconCls: 'edit',
                         handler: function (v, o) {
                         	ReTotalFESDiagramData();
                         }
                     },"-",{
                         xtype: 'button',
                         text: loginUserLanguageResource.exportRequestData,
                         disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                         pressed: false,
                         hidden: true,
                         iconCls: 'export',
                         id:'SRPTotalCalculateMaintainingExportDataBtn',
                         handler: function (v, o) {
                         	var gridPanel = Ext.getCmp("SRPTotalCalculateMaintainingDataGridPanel_Id");
                             var selectionModel = gridPanel.getSelectionModel();
                             var _record = selectionModel.getSelection();
                             if (_record.length>0) {
                            	 for(var i=0;i<_record.length;i++){
                            		 var recordId=_record[i].data.id;
                                 	 var deviceId=_record[i].data.deviceId;
                                 	 var deviceName=_record[i].data.deviceName;
                                 	 var calDate=_record[i].data.calDate;
                             		 var calculeteType=0;
                             		 var url=context + '/calculateManagerController/exportTotalCalculateRequestData?recordId='+recordId
                             		 +'&deviceId='+deviceId
                             		 +'&deviceName='+URLencode(URLencode(deviceName))
                             		 +'&calDate='+calDate
                             		 +'&calculeteType='+calculeteType;
                             		 downloadFile(url);
                            	 }
                             }else{
                             	Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.noSelectionRecord);
                             }
                         }
                     }]
            	}]
            },
        	items: [{
            	region: 'center',
            	xtype: 'tabpanel',
        		id:"SRPCalculateMaintainingTabPanel",
        		activeTab: 0,
        		border: false,
        		tabPosition: 'left',
        		items: [{
        			title: loginUserLanguageResource.singleRecord,
    				layout: "fit",
    				autoScroll: true,
    				scrollable: true,
    				id:'SRPCalculateMaintainingPanel',
    				iconCls: 'check3',
    				border: false,
    				tbar:[{
                        xtype: 'button',
                        text: loginUserLanguageResource.selectAll,
                        disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                        pressed: false,
                        handler: function (v, o) {
                        	var helper = srpFESDiagramCalculateMaintainingJspreadsheetHelper;
                        	if(helper){ helper.setAllChecked(true); }
                        }
                    },{
                        xtype: 'button',
                        text: loginUserLanguageResource.deselectAll,
                        disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                        pressed: false,
                        handler: function (v, o) {
                        	var helper = srpFESDiagramCalculateMaintainingJspreadsheetHelper;
                        	if(helper){ helper.setAllChecked(false); }
                        }
                    }],
    				bbar: bbar,
    				html:'<div class=SRPCalculateMaintainingContainer" style="width:100%;height:100%;"><div class="con" id="SRPCalculateMaintainingDiv_id"></div></div>',
    				listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if(srpFESDiagramCalculateMaintainingJspreadsheetHelper!=null
                        			&& srpFESDiagramCalculateMaintainingJspreadsheetHelper.sheet!=null){
                        		srpFESDiagramCalculateMaintainingJspreadsheetHelper.fitColumns(width);
                        	}
                        }
                    }
        		},{
        			title: loginUserLanguageResource.recordTotal,
    				layout: "fit",
    				id:'SRPTotalCalculateMaintainingPanel',
    				border: false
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
    					if(newCard.id=="SRPCalculateMaintainingPanel"){
    						Ext.getCmp("SRPCalculateMaintainingUpdateDataBtn").show();
    						Ext.getCmp("SRPCalculateMaintainingLinkedDataBtn").show();
    						Ext.getCmp("SRPCalculateMaintainingExportDataBtn").show();
    						Ext.getCmp("SRPCalculateMaintainingDeleteDataBtn").show();
    						Ext.getCmp("SRPCalculateMaintainingCalculateSignComBox_Id").show();
    						Ext.getCmp("SRPCalculateMaintainingReTotalBtn").hide();
    						Ext.getCmp("SRPTotalCalculateMaintainingExportDataBtn").hide();
    						
    						Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').show();
    						Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').show();
//    						Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').show();
    						Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').show();
    						Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').show();
//    						Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').show();
    						
    						
    						Ext.getCmp('SRPCalculateMaintainingResultNameComBox_Id').show();
    						Ext.getCmp('SRPCalculateMaintainingTimeType_Id').show();
    					}else if(newCard.id=="SRPTotalCalculateMaintainingPanel"){
    						Ext.getCmp("SRPCalculateMaintainingUpdateDataBtn").hide();
    						Ext.getCmp("SRPCalculateMaintainingLinkedDataBtn").hide();
    						Ext.getCmp("SRPCalculateMaintainingExportDataBtn").hide();
    						Ext.getCmp("SRPCalculateMaintainingDeleteDataBtn").hide();
    						Ext.getCmp("SRPCalculateMaintainingCalculateSignComBox_Id").hide();
    						Ext.getCmp("SRPCalculateMaintainingReTotalBtn").show();
    						Ext.getCmp("SRPTotalCalculateMaintainingExportDataBtn").show();
    						
    						Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').hide();
    						Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').hide();
//    						Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').hide();
    						Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').hide();
    						Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').hide();
//    						Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').hide();
    						
    						Ext.getCmp('SRPCalculateMaintainingResultNameComBox_Id').hide();
    						Ext.getCmp('SRPCalculateMaintainingTimeType_Id').hide();
    					}
    					refreshSRPCalculateMaintainingData();
    				}
    			}
            }]
        });
        me.callParent(arguments);
    }
});

function CreateAndLoadSRPCalculateMaintainingTable(isNew,result,divid){
	// isNew 保留以兼容既有调用签名；是否复用工作表依据"列结构签名"判断，避免翻页 destroy 造成闪烁
	var applicationScenarios=result.applicationScenarios;

	// 先构造本次列结构（checkbox + 数据列 + 隐藏 recordId 列）
	var colHeaders=[' '];
	var columns=[{data:'checked',type:'checkbox'}];
	for(var i=0;i<result.columns.length;i++){
		var colHeader=String(result.columns[i].header);
		var dataIndex=result.columns[i].dataIndex;

		if(applicationScenarios==0){
			if(dataIndex.toUpperCase() === "crudeOilDensity".toUpperCase()
					|| dataIndex.toUpperCase() === "saturationPressure".toUpperCase()
					|| dataIndex.toUpperCase() === "waterCut".toUpperCase()
					|| dataIndex.toUpperCase() === "weightWaterCut".toUpperCase()
					|| dataIndex.toUpperCase() === "productionGasOilRatio".toUpperCase() ){
				continue;
			}else if(dataIndex.toUpperCase() === "reservoirDepth".toUpperCase() || dataIndex.toUpperCase() === "reservoirTemperature".toUpperCase()){
				colHeader=colHeader.replace(loginUserLanguageResource.reservoirDepth,loginUserLanguageResource.coalSeamDepth);
				colHeader=colHeader.replace(loginUserLanguageResource.reservoirTemperature,loginUserLanguageResource.coalSeamTemperature);
			}else if(dataIndex.toUpperCase() === "TubingPressure".toUpperCase()){
				colHeader=colHeader.replace(loginUserLanguageResource.tubingPressure,loginUserLanguageResource.tubingPressure_cbm);
			}
		}

		colHeaders.push(colHeader);
		columns.push({data:dataIndex});
	}
	colHeaders.push('recordId');
	columns.push({data:'recordId',type:'hidden'});

	var resultNames = result.resultNameList||[];
	// 列头、列 dataIndex/type、下拉结果集任一变化都必须重建，否则 setData 会数据错位/下拉项过期
	var signature = JSON.stringify({
		h: colHeaders,
		c: columns.map(function(c){ return [c.data, c.type||'text']; }),
		r: resultNames
	});

	var helper = srpFESDiagramCalculateMaintainingJspreadsheetHelper;

	// 复用工作表：列结构一致时仅清空编辑缓存并刷新数据，避免翻页重建闪烁
	if(helper!=null && helper.sheet && helper._columnSignature===signature){
		helper.clearContainer();
		helper.destroyTips();
		helper.resultNameList=resultNames;
		helper.hiddenRows = (result.totalRoot.length==0) ? [0] : [];
		helper.loadData((result.totalRoot.length==0) ? [{}] : result.totalRoot);
		return;
	}

	// 列结构不一致或首次创建：销毁旧表后重建
	if(helper!=null){
		helper.clearContainer();
		helper.destroy();
		srpFESDiagramCalculateMaintainingJspreadsheetHelper=null;
	}

	srpFESDiagramCalculateMaintainingJspreadsheetHelper = SRPFESDiagramCalculateMaintainingJspreadsheetHelper.createNew(divid);
	helper = srpFESDiagramCalculateMaintainingJspreadsheetHelper;
	helper.colHeaders=colHeaders;
	helper.columns=columns;
	helper._columnSignature=signature;
	helper.resultNameList=resultNames;
	if(result.totalRoot.length==0){
		helper.hiddenRows=[0];
		helper.createTable([{}]);
	}else{
		helper.hiddenRows=[];
		helper.createTable(result.totalRoot);
	}
};
// 抽油机功图计算表 Jspreadsheet 工厂
function buildSRPCalcJspHelper(helper, eventNamespace) {
    helper.sheet = null;
    helper._resizeTimer = null;
    helper._tips = [];
    helper.rows = [];
    helper.fields = [];
    helper.dataIndexMap = {};
    // 下拉空选项统一用 \u00A0（不间断空格）占位：直接用 '' 会被 CE v5 的 jSuites 渲染成字面 "&nbsp;" 文本
    helper.EMPTY_OPTION = '\u00A0';
    helper.hiddenRows = helper.hiddenRows || [];
    helper.resultNameList = helper.resultNameList || [];
    helper.validresult = true;
    helper._loading = false;
    helper._cascading = false;
    helper.AllData = {};
    helper.updatelist = [];
    helper.delidslist = [];
    helper.insertlist = [];
    try {
        helper.editFlag = parseInt(Ext.getCmp("CalculateMaintainingModuleEditFlag").getValue(), 10) === 1;
    } catch (e) {
        helper.editFlag = false;
    }

    helper.rebuildFieldMap = function () {
        helper.fields = [];
        helper.dataIndexMap = {};
        for (var i = 0; i < helper.columns.length; i++) {
            var f = helper.columns[i].data;
            helper.fields.push(f);
            helper.dataIndexMap[f] = i;
        }
    };

    helper.normalize = function (value) {
        if (value === null || value === undefined) return '';
        var s = String(value);
        return s === helper.EMPTY_OPTION ? '' : s;
    };

    helper.rowsCount = function () {
        return helper.sheet ? helper.sheet.options.data.length : 0;
    };

    // 数据契约：原表是按 dataIndex 键控的对象数组，jspreadsheet 用二维数组，按 columns 顺序展开
    helper.toRows = function (data) {
        var rows = [];
        for (var r = 0; r < data.length; r++) {
            var obj = data[r] || {};
            var row = [];
            for (var c = 0; c < helper.columns.length; c++) {
                var field = helper.columns[c].data;
                var v = obj[field];
                if (field === 'checked') {
                    row.push(v === true || v === 'true' || v === 1 || v === '1');
                } else if (v === undefined || v === null || v === '') {
                    // 下拉列空值用 \u00A0 占位，避免显示成字面 "&nbsp;" 且保证下拉能正确显示空白项
                    row.push(helper.isDropdownField(field) ? helper.EMPTY_OPTION : '');
                } else {
                    row.push(v);
                }
            }
            rows.push(row);
        }
        return rows;
    };

    // 各下拉列 source（按 dataIndex）
    helper.dropdownSource = function (dataIndex) {
        var key = String(dataIndex).toUpperCase();
        if (key === 'ANCHORINGSTATENAME') return ['锚定', '未锚定'];
        if (key === 'BARRELTYPENAME') return [loginUserLanguageResource.barrelType_H, loginUserLanguageResource.barrelType_L];
        if (key === 'PUMPTYPENAME') return ['杆式泵', '管式泵'];
        if (key === 'PUMPGRADE') return ['1', '2', '3', '4', '5'];
        if (key === 'MANUALINTERVENTIONRESULT') {
            var src = [];
            for (var i = 0; i < helper.resultNameList.length; i++) {
                var item = helper.resultNameList[i];
                if (item === '' || item === '&nbsp;' || item === null || item === undefined) {
                    item = helper.EMPTY_OPTION;
                }
                src.push(item);
            }
            if (!src.length) src.push(helper.EMPTY_OPTION);
            return src;
        }
        if (key === 'RODGRADE1' || key === 'RODGRADE2' || key === 'RODGRADE3' || key === 'RODGRADE4') {
            return [helper.EMPTY_OPTION, 'A', 'B', 'C', 'D', 'K', 'KD', 'HL', 'HY'];
        }
        if (key === 'RODTYPENAME1' || key === 'RODTYPENAME2' || key === 'RODTYPENAME3' || key === 'RODTYPENAME4') {
            return [helper.EMPTY_OPTION, loginUserLanguageResource.rodStringTypeValue1, loginUserLanguageResource.rodStringTypeValue2, loginUserLanguageResource.rodStringTypeValue3];
        }
        return null;
    };

    // 校验字段识别（复用 CommUtils 校验函数）
    helper.isRodGradeField = function (key) {
        key = String(key).toUpperCase();
        return key === 'RODGRADE1' || key === 'RODGRADE2' || key === 'RODGRADE3' || key === 'RODGRADE4';
    };
    helper.isRodTypeField = function (key) {
        key = String(key).toUpperCase();
        return key === 'RODTYPENAME1' || key === 'RODTYPENAME2' || key === 'RODTYPENAME3' || key === 'RODTYPENAME4';
    };
    helper.legacyCheck = function (fn, value, row, col) {
        var ok = true;
        var fake = {
            getCellAt: function (r, c) {
                return helper.sheet ? helper.sheet.getCell(parseInt(c, 10), parseInt(r, 10)) : null;
            },
            columns: helper.columns
        };
        fn(value, function (result) { ok = result; }, row, col, fake);
        return ok;
    };
    helper.isValidField = function (dataIndex, value, row, col) {
        var v = helper.normalize(value);
        if (helper.isRodGradeField(dataIndex)) return helper.legacyCheck(handsontableDataCheck_RodGrade, v, row, col);
        if (helper.isRodTypeField(dataIndex)) return helper.legacyCheck(handsontableDataCheck_RodType, v, row, col);
        return helper.legacyCheck(handsontableDataCheck_Num_Nullable, v, row, col);
    };

    // 纯值校验（不依赖 DOM）：供 renderCell 标橙使用，复现原表 allowInvalid 行为
    helper.pureValidValue = function (dataIndex, value) {
        var v = helper.normalize(value);
        if (helper.isRodGradeField(dataIndex)) {
            return v === '' || ['A', 'B', 'C', 'K', 'D', 'KD', 'HL', 'HY'].indexOf(v.toUpperCase()) >= 0;
        }
        if (helper.isRodTypeField(dataIndex)) {
            return v === '' || ['钢杆', '玻璃钢杆', '空心抽油杆'].indexOf(v) >= 0;
        }
        return v === '' || !isNaN(v);
    };

    // 只读字段（renderer 灰底、不可编辑）
    helper.isReadOnlyField = function (dataIndex) {
        var k = String(dataIndex).toUpperCase();
        return k === 'ID' || k === 'DEVICENAME' || k === 'ACQTIME' || k === 'FESDIAGRAMACQTIME'
            || k === 'RESULTSTATUS' || k === 'RESULTNAME'
            || k === 'LIQUIDWEIGHTPRODUCTION' || k === 'OILWEIGHTPRODUCTION' || k === 'WATERWEIGHTPRODUCTION'
            || k === 'LIQUIDVOLUMETRICPRODUCTION' || k === 'OILVOLUMETRICPRODUCTION' || k === 'WATERVOLUMETRICPRODUCTION';
    };

    // 是否下拉列（cellProperties 里通过 source 判定）
    helper.isDropdownField = function (dataIndex) {
        return helper.dropdownSource(dataIndex) !== null;
    };

    helper.buildColumns = function () {
        var cols = [];
        for (var i = 0; i < helper.columns.length; i++) {
            var src = helper.columns[i];
            var isCheck = (i === 0);
            var isHidden = (src.type === 'hidden');
            var dataIndex = src.data;
            var type = isHidden ? 'hidden' : (isCheck ? 'checkbox' : 'text');
            var header = (helper.colHeaders && helper.colHeaders[i]) || '';
            // 序号列（dataIndex:'id'）固定 50，不参与 fitColumns 按比例拉伸；用 dataIndex 判断不依赖表头文本
            var isSeq = (String(dataIndex).toUpperCase() === 'ID');
            var w = isCheck ? 50 : (isHidden ? 50 : (isSeq ? 50 : 130));
            var cfg = {
                type: type,
                title: header,
                name: 'c' + i,
                width: w,
                _baseWidth: w,
                // checkbox 列固定 50 且不参与 fitColumns 拉伸（列少不足以铺满时也不拓宽）
                _fixedWidth: isCheck || isSeq,
                align: 'center',
                readOnly: isHidden || (!isCheck && !helper.editFlag) || (!isCheck && helper.isReadOnlyField(dataIndex)),
                render: function (td, value, x, y) {
                    helper.renderCell(td, value, x, y);
                }
            };
            // 下拉列：source + filter（CE v5 源码中 filter 函数返回数组即为展开项）
            if (!isCheck && !isHidden && helper.isDropdownField(dataIndex)) {
                cfg.type = 'dropdown';
                cfg.source = helper.dropdownSource(dataIndex);
                cfg.autocomplete = false;
                if (String(dataIndex).toUpperCase() === 'PUMPGRADE') {
                    // 泵级别级联：展开项按同行"泵筒类型"变化。
                    // CE v5 源码 _openEditor 中：filter 为函数时调用 filter(element, cell, x, y, source) 决定下拉项。
                    cfg.filter = function (element, cell, x, y, source) {
                        var barrelType = '';
                        try {
                            var bx = helper.dataIndexMap['barrelTypeName'];
                            if (bx != null && helper.sheet) barrelType = helper.normalize(helper.sheet.getValueFromCoords(bx, parseInt(y, 10)));
                        } catch (e) {}
                        if (barrelType === loginUserLanguageResource.barrelType_L) return ['1', '2', '3'];
                        return ['1', '2', '3', '4', '5'];
                    };
                }
            }
            cols.push(cfg);
        }
        return cols;
    };

    helper.renderCell = function (td, value, x, y) {
        if (!td) return;
        var dataIndex = helper.fields[x];
        var isCheck = (x === 0);
        td.style.whiteSpace = 'nowrap';
        td.style.overflow = 'hidden';
        td.style.textOverflow = 'ellipsis';
        td.style.color = '#000000';
        td.style.textAlign = 'center';
        var ro = (!isCheck && !helper.editFlag) || (!isCheck && helper.isReadOnlyField(dataIndex));
        if (ro) {
            td.style.backgroundColor = 'rgb(245, 245, 245)';
        } else if (!isCheck && !helper.isDropdownField(dataIndex) && !helper.pureValidValue(dataIndex, value)) {
            // 非法值橙底（原表 allowInvalid 行为：保留非法值并标色，不拦截写入）
            td.style.backgroundColor = '#f09614';
        }
    };

    // 冻结前 4 列（行号隐藏）：applyJspFrozenColumnsMulti 按列宽累加 left 逐列 sticky
    helper.applyFrozenColumns = function () {
        if (!helper.sheet || !helper.sheet.table) return;
        applyJspFrozenColumnsMulti(helper.sheet, helper.divid, Math.min(4, helper.columns.length), {
            showIndex: false,
            headerBg: '#f3f3f3',
            bodyBg: 'rgb(245,245,245)',
            bodyBgOf: function (x) {
                if (x === 0 && helper.editFlag) return '#ffffff';
                return null;
            },
            styleIdPrefix: 'jspSRPCalcFrozenCss'
        });
    };

    // 列头居中 + 只读字体强制黑（覆盖库 .jss_worksheet tbody td.readonly 灰字）
    helper.applyCellStyles = function () {
        if (!helper.sheet || !helper.sheet.table) return;
        var scope = '#' + helper.divid;
        var styleId = 'jspSRPCalcCellCss_' + helper.divid;
        var st = document.getElementById(styleId);
        if (!st) {
            st = document.createElement('style');
            st.id = styleId;
            st.type = 'text/css';
            (document.head || document.getElementsByTagName('head')[0]).appendChild(st);
        }
        var css = scope + ' .jss_worksheet thead td{text-align:center!important;}' +
            '\n' + scope + ' .jss_worksheet > tbody > tr > td.readonly{color:#000000!important;}';
        if (st.styleSheet) st.styleSheet.cssText = css;
        else st.textContent = css;
    };

    helper.destroyTips = function () {
        for (var i = 0; i < helper._tips.length; i++) {
            try {
                if (helper._tips[i] && !helper._tips[i].isDestroyed) helper._tips[i].destroy();
            } catch (e) {}
        }
        helper._tips = [];
    };

    helper.applyLayout = function (element) {
        if (!helper.sheet) return;
        try { helper.sheet.hideIndex(); } catch (e) {}
        helper.applyCellStyles();
        if (helper.hiddenRows && helper.hiddenRows.length) {
            try { helper.sheet.hideRow(helper.hiddenRows); } catch (e) {}
        }
        helper.applyFrozenColumns();
    };

    // Tooltip：长文本悬浮提示（原 afterOnCellMouseOver）
    helper.bindEvents = function (element) {
        $(element).off('.' + eventNamespace);
        $(element).on('mouseover.' + eventNamespace, 'td[data-y]', function (e) {
            var x = parseInt($(this).attr('data-x'), 10);
            var y = parseInt($(this).attr('data-y'), 10);
            if (isNaN(x) || isNaN(y) || x === 0 || !helper.sheet) return;
            var raw = helper.sheet.getValueFromCoords(x, y);
            if (raw === null || raw === undefined || raw === '' || raw === helper.EMPTY_OPTION) return;
            var showValue = String(raw);
            var rowChar = 90;
            if (showValue.length > rowChar) {
                var arr = [], idx = 0;
                while (idx < showValue.length) {
                    arr.push(showValue.slice(idx, idx += rowChar));
                }
                showValue = arr.join('<br>');
            }
            var td = this;
            if (!td.tip) {
                td.tip = Ext.create('Ext.tip.ToolTip', {
                    target: e.target,
                    maxWidth: rowChar * 10,
                    html: showValue
                });
                helper._tips.push(td.tip);
            } else {
                td.tip.setHtml(showValue);
            }
        });
    };

    helper.fitColumns = function (containerWidth) {
        if (!helper.sheet) return;
        if (!containerWidth) {
            var container = document.getElementById(helper.divid);
            if (container) containerWidth = container.clientWidth;
        }
        if (!containerWidth || containerWidth <= 0) return;
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        helper._resizeTimer = setTimeout(function () {
            if (!helper.sheet) return;
            var cols = helper.sheet.options.columns || [];
            var visible = [], totalBase = 0;
            for (var i = 0; i < cols.length; i++) {
                if (cols[i].type === 'hidden') continue;
                if (cols[i]._fixedWidth) continue;
                var baseW = parseInt(cols[i]._baseWidth, 10) || parseInt(cols[i].width, 10) || 100;
                visible.push({ index: i, baseWidth: baseW });
                totalBase += baseW;
            }
            if (!visible.length || totalBase <= 0) return;
            var avail = containerWidth - 5;
            if (avail <= totalBase) return;
            var widths = [], total = 0;
            for (var j = 0; j < visible.length; j++) {
                var w = Math.floor(visible[j].baseWidth * avail / totalBase);
                if (w < 20) w = 20;
                widths.push(w);
                total += w;
            }
            if (total < avail) widths[widths.length - 1] += (avail - total);
            for (var k = 0; k < visible.length; k++) {
                try { helper.sheet.setWidth(visible[k].index, widths[k]); } catch (e) {}
            }
            helper.applyFrozenColumns();
        }, 40);
    };

    helper.createTable = function (data) {
        $('#' + helper.divid).empty();
        var element = document.getElementById(helper.divid);
        if (!element) return;
        helper.destroyTips();
        helper.rebuildFieldMap();
        helper.rows = helper.toRows(data || []);
        var cols = helper.buildColumns();
        var worksheets = jspreadsheet(element, {
            tableOverflow: true,
            tableHeight: '100%',
            tableWidth: '100%',
            contextMenu: function () { return false; },
            onload: function () {
                if (!helper.sheet && worksheets && worksheets[0]) helper.sheet = worksheets[0];
                helper.applyLayout(element);
                helper.bindEvents(element);
                helper.fitColumns(element.clientWidth);
            },
            onbeforechange: function (instance, cell, x, y, value) {
                if (helper._loading) return value;
                x = parseInt(x, 10); y = parseInt(y, 10);
                var dataIndex = helper.fields[x];
                var oldValue = instance.getValueFromCoords(x, y);
                // 只读字段不可编辑（原表 editor:false）；非法值保留并标橙，不拦截写入（原表 allowInvalid）
                if (!helper.editFlag || helper.isReadOnlyField(dataIndex)) return oldValue;
                return value;
            },
            onchange: function (instance, cell, x, y, value, oldValue) {
                if (helper._loading || helper._cascading) return;
                if (value === oldValue) return;
                x = parseInt(x, 10); y = parseInt(y, 10);
                var dataIndex = helper.fields[x];
                if (dataIndex === 'checked') return;
                // 记录更新（仅已有记录：recordId > 0）
                var recordId = helper.getCellValueByDataIndex(y, 'recordId');
                if (recordId !== '' && recordId !== null && parseInt(recordId, 10) > 0) {
                    helper.updateExpressCount(helper.getRowObject(y));
                }
            },
            worksheets: [{
                data: helper.rows,
                columns: cols,
                minDimensions: [cols.length, Math.max(helper.rows.length, 1)],
                defaultRowHeight: 23,
                allowInsertRow: false,
                allowManualInsertRow: false,
                allowInsertColumn: false,
                allowDeleteRow: false,
                allowDeleteColumn: false,
                columnSorting: false,
                columnResize: true,
                rowResize: true,
                columnDrag: false,
                rowDrag: false
            }]
        });
        helper.sheet = worksheets[0];
    };

    helper.loadData = function (data) {
        helper.rebuildFieldMap();
        helper.rows = helper.toRows(data || []);
        if (!helper.sheet) {
            helper.createTable(data);
            return;
        }
        helper._loading = true;
        try {
            helper.sheet.setData(helper.rows);
        } finally {
            helper._loading = false;
        }
        helper.applyLayout(document.getElementById(helper.divid));
        helper.fitColumns();
    };

    // 全选 / 全不选
    helper.setAllChecked = function (value) {
        if (!helper.sheet) return;
        for (var y = 0; y < helper.rowsCount(); y++) {
            try { helper.sheet.setValueFromCoords(0, y, value, true); } catch (e) {}
        }
    };

    helper.getCheckedRows = function () {
        var res = [];
        if (!helper.sheet) return res;
        for (var y = 0; y < helper.rowsCount(); y++) {
            var v = helper.sheet.getValueFromCoords(0, y);
            if (v === true || v === 1 || v === 'true' || v === '1') res.push(y);
        }
        return res;
    };

    helper.getCellValueByDataIndex = function (y, dataIndex) {
        var x = helper.dataIndexMap[dataIndex];
        if (x == null || !helper.sheet) return '';
        var v = helper.sheet.getValueFromCoords(x, y);
        return v == null ? '' : v;
    };

    // 行对象（按 dataIndex 键控），用于构造保存契约
    helper.getRowObject = function (y) {
        var obj = {};
        for (var i = 0; i < helper.fields.length; i++) {
            var v = helper.sheet.getValueFromCoords(i, y);
            v = helper.normalize(v); // \u00A0 占位转回真正空串，避免存盘写入 &nbsp;
            obj[helper.fields[i]] = (v === null || v === undefined) ? '' : v;
        }
        return obj;
    };

    helper.clearContainer = function () {
        helper.AllData = {};
        helper.updatelist = [];
        helper.delidslist = [];
        helper.insertlist = [];
        helper.validresult = true;
    };

    // 更新数据（按 id 去重）
    helper.updateExpressCount = function (data) {
        if (!data || JSON.stringify(data) === '{}') return;
        var flag = true;
        $.each(helper.updatelist, function (index, node) {
            if (node.id == data.id) {
                flag = false;
                helper.updatelist[index] = data;
            }
        });
        flag && helper.updatelist.push(data);
        helper.AllData.updatelist = helper.updatelist;
    };

    // 删除优先级最高：从 updatelist 剔除被删 id
    helper.delExpressCount = function (ids) {
        $.each(ids, function (index, id) {
            if (id != null) helper.delidslist.push(id);
        });
        helper.AllData.delidslist = helper.delidslist;
    };

    helper.screening = function () {
        if (helper.updatelist.length != 0 && helper.delidslist.length != 0) {
            for (var i = 0; i < helper.delidslist.length; i++) {
                for (var j = 0; j < helper.updatelist.length; j++) {
                    if (helper.updatelist[j].id == helper.delidslist[i]) {
                        helper.updatelist.splice(j, 1);
                    }
                }
            }
            helper.AllData.updatelist = helper.updatelist;
        }
    };

    // 插入数据：id 为空/<=0 的行视为插入
    helper.insertExpressCount = function () {
        var idIndex = helper.dataIndexMap['id'];
        if (idIndex == null) return;
        for (var y = 0; y < helper.rowsCount(); y++) {
            if (helper.hiddenRows.indexOf(y) >= 0) continue; // 跳过空数据占位隐藏行
            var idVal = helper.sheet.getValueFromCoords(idIndex, y);
            if (idVal == null || idVal === '' || parseInt(idVal, 10) <= 0) {
                var rowdata = helper.getRowObject(y);
                // 跳过完全空行（无字段值），避免空数据占位行被当作插入
                var hasValue = false;
                for (var k in rowdata) {
                    if (k === 'checked') continue;
                    if (rowdata[k] !== '' && rowdata[k] != null) { hasValue = true; break; }
                }
                if (hasValue) helper.insertlist.push(rowdata);
            }
        }
        if (helper.insertlist.length != 0) {
            helper.AllData.insertlist = helper.insertlist;
        }
    };

    // 保存（修改历史数据计算）
    helper.saveData = function () {
        helper.insertExpressCount();
        if (JSON.stringify(helper.AllData) != "{}" && helper.validresult) {
            var deviceType = 0;
            var calculateType = 1;//1-抽油机诊断计产 2-螺杆泵诊断计产 3-抽油机汇总计算  4-螺杆泵汇总计算 5-电参反演地面功图计算
            var applicationScenarios = 0;
            var selectRow = Ext.getCmp("DataMaintainingDeviceListSelectRow_Id").getValue();
            if (Ext.getCmp("DataMaintainingDeviceListGridPanel_Id") != undefined && Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection().length > 0) {
                applicationScenarios = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.applicationScenarios;
            }

            Ext.Ajax.request({
                method: 'POST',
                url: context + '/calculateManagerController/saveRecalculateData',
                success: function (response) {
                    var rdata = Ext.JSON.decode(response.responseText);
                    if (rdata.success) {
                        var successInfo = loginUserLanguageResource.calculateMaintainingEditSuccessInfo;
                        srpFESDiagramCalculateMaintainingJspreadsheetHelper.clearContainer();
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, successInfo);
                        Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar").getStore().loadPage(1);
                    } else {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>" + loginUserLanguageResource.saveFailed + "</font>");
                    }
                },
                failure: function () {
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                    srpFESDiagramCalculateMaintainingJspreadsheetHelper.clearContainer();
                },
                params: {
                    data: JSON.stringify(helper.AllData),
                    deviceType: deviceType,
                    applicationScenarios: applicationScenarios,
                    calculateType: calculateType
                }
            });
        } else {
            if (!helper.validresult) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.invalidDataType);
            } else {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
            }
        }
    };

    helper.destroy = function () {
        if (helper._resizeTimer) clearTimeout(helper._resizeTimer);
        helper._resizeTimer = null;
        helper.destroyTips();
        var element = document.getElementById(helper.divid);
        if (element) $(element).off('.' + eventNamespace);
        if (helper.sheet) {
            try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
            helper.sheet = null;
        }
        try {
            var st = document.getElementById('jspSRPCalcFrozenCss_' + helper.divid);
            if (st && st.parentNode) st.parentNode.removeChild(st);
        } catch (e2) {}
        try {
            var cs = document.getElementById('jspSRPCalcCellCss_' + helper.divid);
            if (cs && cs.parentNode) cs.parentNode.removeChild(cs);
        } catch (e3) {}
    };

    return helper;
}

var SRPFESDiagramCalculateMaintainingJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = { divid: divid, columns: [], colHeaders: [], hiddenRows: [] };
        return buildSRPCalcJspHelper(helper, 'jspSRPCalcTip');
    }
};

function ReTotalFESDiagramData(){
	var gridPanel = Ext.getCmp("SRPTotalCalculateMaintainingDataGridPanel_Id");
    var selectionModel = gridPanel.getSelectionModel();
    var _record = selectionModel.getSelection();
    if (_record.length>0) {
    	var reCalculateData='';
    	Ext.Array.each(_record, function (name, index, countriesItSelf) {
    		reCalculateData+=_record[index].data.id+","+_record[index].data.deviceId+","+_record[index].data.deviceName+","+_record[index].data.calDate+";"
    	});
    	reCalculateData = reCalculateData.substring(0, reCalculateData.length - 1);
    	if(Ext.getCmp("SRPTotalCalculateMaintainingPanel")!=undefined){
        	Ext.getCmp("SRPTotalCalculateMaintainingPanel").el.mask(loginUserLanguageResource.recalculating+'...').show();
		}
    	Ext.Ajax.request({
    		method:'POST',
    		url:context + '/calculateManagerController/reTotalCalculate',
    		success:function(response) {
    			if(Ext.getCmp("SRPTotalCalculateMaintainingPanel")!=undefined){
        			Ext.getCmp("SRPTotalCalculateMaintainingPanel").getEl().unmask();
    			}
    			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.recalculationComplete);
                Ext.getCmp("SRPTotalCalculateMaintainingDataGridPanel_Id").getStore().loadPage(1);
    		},
    		failure:function(){
    			if(Ext.getCmp("SRPTotalCalculateMaintainingPanel")!=undefined){
        			Ext.getCmp("SRPTotalCalculateMaintainingPanel").getEl().unmask();
    			}
    			Ext.MessageBox.alert(loginUserLanguageResource.tip,loginUserLanguageResource.requestFailed);
    		},
    		params: {
    			deviceType: 0,
    			reCalculateDate: reCalculateData
            }
    	}); 
    }else {
        Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    }
}

function deleteCalculateData(deviceId,recordIdList,calculateType,deleteInfo){
    if (recordIdList.length>0) {
    	Ext.Msg.confirm(loginUserLanguageResource.tip, deleteInfo, function (btn) {
    		if (btn == "yes") {
    			Ext.Ajax.request({
    	    		method:'POST',
    	    		url:context + '/calculateManagerController/deleteCalculateData',
    	    		success:function(response) {
                        rdata = Ext.JSON.decode(response.responseText);
                        if (rdata.success) {
                        	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
                            //保存以后重置全局容器
                        	
                        	if(calculateType==1){
                        		var bbar=Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar");
                 				if (isNotVal(bbar)) {
                 					if(bbar.getStore().isEmptyStore){
                 						var SRPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                 						bbar.setStore(SRPCalculateMaintainingDataStore);
                 					}else{
                 						bbar.getStore().loadPage(1);
                 					}
                 				}else{
                 					Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
                 				}
                        	}else if(calculateType==2){
                        		var bbar=Ext.getCmp("PCPFESDiagramCalculateMaintainingBbar");
                 				if (isNotVal(bbar)) {
                 					if(bbar.getStore().isEmptyStore){
                 						var PCPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.PCPCalculateMaintainingDataStore');
                 						bbar.setStore(PCPCalculateMaintainingDataStore);
                 					}else{
                 						bbar.getStore().loadPage(1);
                 					}
                 				}else{
                 					Ext.create('AP.store.dataMaintaining.PCPCalculateMaintainingDataStore');
                 				}
                        	}
                        } else {
                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                        }
                    },
    	    		failure:function(){
    	    			Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
    	    		},
    	    		params: {
    	    			deviceId: deviceId,
    	    			calculateType: calculateType,
    	    			recordIds:  recordIdList.join(",")
    	            }
    	    	}); 
    		}
    	});
    }else {
        Ext.Msg.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    }
}

function resetSRPCalculateMaintainingQueryParams(){
	Ext.getCmp('SRPCalculateMaintainingStartDate_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingStartDate_Id').setRawValue('');
	Ext.getCmp('SRPCalculateMaintainingStartTime_Hour_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingStartTime_Minute_Id').setValue('');
//	Ext.getCmp('SRPCalculateMaintainingStartTime_Second_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingEndDate_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingEndDate_Id').setRawValue('');
	Ext.getCmp('SRPCalculateMaintainingEndTime_Hour_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingEndTime_Minute_Id').setValue('');
//	Ext.getCmp('SRPCalculateMaintainingEndTime_Second_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingCalculateSignComBox_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingCalculateSignComBox_Id').setRawValue('');
	Ext.getCmp('SRPCalculateMaintainingResultNameComBox_Id').setValue('');
	Ext.getCmp('SRPCalculateMaintainingResultNameComBox_Id').setRawValue('');
}

function refreshSRPCalculateMaintainingData(){
	resetSRPCalculateMaintainingQueryParams();
	
	var activeId = Ext.getCmp("SRPCalculateMaintainingTabPanel").getActiveTab().id;
	if(activeId=="SRPCalculateMaintainingPanel"){
		var bbar=Ext.getCmp("SRPFESDiagramCalculateMaintainingBbar");
		if (isNotVal(bbar)) {
			if(bbar.getStore().isEmptyStore){
				var SRPCalculateMaintainingDataStore=Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
				bbar.setStore(SRPCalculateMaintainingDataStore);
			}else{
				bbar.getStore().loadPage(1);
			}
		}else{
			Ext.create('AP.store.dataMaintaining.SRPCalculateMaintainingDataStore');
		}
	}else if(activeId=="SRPTotalCalculateMaintainingPanel"){
		var gridPanel = Ext.getCmp("SRPTotalCalculateMaintainingDataGridPanel_Id");
        if (isNotVal(gridPanel)) {
        	gridPanel.getStore().loadPage(1);
        }else{
        	Ext.create("AP.store.dataMaintaining.SRPTotalCalculateMaintainingDataStore");
        }
	}
}