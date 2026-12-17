var realtimeAcquisitionDataMaintainingJspreadsheetHelper=null;
var historyAcquisitionDataMaintainingJspreadsheetHelper=null;
Ext.define("AP.view.dataMaintaining.AcquisitionDataMaintainingInfoView", {
    extend: 'Ext.panel.Panel',
    alias: 'widget.AcquisitionDataMaintainingInfoView',
    layout: 'fit',
    border: false,
    initComponent: function () {
        var me = this;
        var bbar = new Ext.toolbar.Paging({
        	id:'RealtimeAcquisitionDataMaintainingBbar',
            pageSize: defaultPageSize,
            displayInfo: true
        });
        
        var historyAcquisitionDataBbar = new Ext.toolbar.Paging({
        	id:'HistoryAcquisitionDataMaintainingBbar',
            pageSize: defaultPageSize,
            displayInfo: true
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
                         xtype: 'datefield',
                         anchor: '100%',
                         fieldLabel: '',
                         labelWidth: 0,
                         width: 90,
                         format: 'Y-m-d',
                         id: 'AcquisitionDataMaintainingStartDate_Id',
                         value: '',
                         editable:false,
                         readOnly:true,
                         disabled:true,
                         listeners: {
                         	select: function (combo, record, index) {
                         		var activeId = Ext.getCmp("AcquisitionDataMaintainingTabPanel").getActiveTab().id;
                     			if(activeId=="RealtimeAcquisitionDataMaintainingPanel"){
        	        				var bbar=Ext.getCmp("RealtimeAcquisitionDataMaintainingBbar");
        	        				if (isNotVal(bbar)) {
        	        					if(bbar.getStore().isEmptyStore){
        	        						var RealtimeAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
        	        						bbar.setStore(RealtimeAcquisitionDataMaintainingDataStore);
        	        					}else{
        	        						bbar.getStore().loadPage(1);
        	        					}
        	        				}else{
        	        					Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
        	        				}
        	        			}else if(activeId=="HistoryAcquisitionDataMaintainingPanel"){
        	        				var bbar=Ext.getCmp("HistoryAcquisitionDataMaintainingBbar");
        	        				if (isNotVal(bbar)) {
        	        					if(bbar.getStore().isEmptyStore){
        	        						var HistoryAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
        	        						bbar.setStore(HistoryAcquisitionDataMaintainingDataStore);
        	        					}else{
        	        						bbar.getStore().loadPage(1);
        	        					}
        	        				}else{
        	        					Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
        	        				}
        	        			}
                             }
                         }
                     },{
                     	xtype: 'numberfield',
                     	id: 'AcquisitionDataMaintainingStartTime_Hour_Id',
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
                     	id: 'AcquisitionDataMaintainingStartTime_Minute_Id',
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
                     	id: 'AcquisitionDataMaintainingStartTime_Second_Id',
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
                         id: 'AcquisitionDataMaintainingEndDate_Id',
                         value: '',
                         editable:false,
                         readOnly:true,
                         disabled:true,
                         listeners: {
                         	select: function (combo, record, index) {
                         		var activeId = Ext.getCmp("AcquisitionDataMaintainingTabPanel").getActiveTab().id;
                     			if(activeId=="RealtimeAcquisitionDataMaintainingPanel"){
        	        				var bbar=Ext.getCmp("RealtimeAcquisitionDataMaintainingBbar");
        	        				if (isNotVal(bbar)) {
        	        					if(bbar.getStore().isEmptyStore){
        	        						var RealtimeAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
        	        						bbar.setStore(RealtimeAcquisitionDataMaintainingDataStore);
        	        					}else{
        	        						bbar.getStore().loadPage(1);
        	        					}
        	        				}else{
        	        					Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
        	        				}
        	        			}else if(activeId=="HistoryAcquisitionDataMaintainingPanel"){
        	        				var bbar=Ext.getCmp("HistoryAcquisitionDataMaintainingBbar");
        	        				if (isNotVal(bbar)) {
        	        					if(bbar.getStore().isEmptyStore){
        	        						var HistoryAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
        	        						bbar.setStore(HistoryAcquisitionDataMaintainingDataStore);
        	        					}else{
        	        						bbar.getStore().loadPage(1);
        	        					}
        	        				}else{
        	        					Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
        	        				}
        	        			}
                             }
                         }
                     },{
                     	xtype: 'numberfield',
                     	id: 'AcquisitionDataMaintainingEndTime_Hour_Id',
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
                     	id: 'AcquisitionDataMaintainingEndTime_Minute_Id',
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
                     	id: 'AcquisitionDataMaintainingEndTime_Second_Id',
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
                     },'-',{
                         xtype: 'button',
                         text: loginUserLanguageResource.search,
                         iconCls: 'search',
                         pressed: false,
                         hidden:false,
                         handler: function (v, o) {
                        	 var r = /^(2[0-3]|[0-1]?\d|\*|-|\/)$/;
                          	var r2 = /^[1-5]?\d([\/-][1-5]?\d)?$/;
                          	var startTime_Hour=Ext.getCmp('AcquisitionDataMaintainingStartTime_Hour_Id').getValue();
                          	if(!r.test(startTime_Hour)){
                          		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                          		Ext.getCmp('AcquisitionDataMaintainingStartTime_Hour_Id').focus(true, 100);
                          		return;
                          	}
                          	var startTime_Minute=Ext.getCmp('AcquisitionDataMaintainingStartTime_Minute_Id').getValue();
                          	if(!r2.test(startTime_Minute)){
                          		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                          		Ext.getCmp('AcquisitionDataMaintainingStartTime_Minute_Id').focus(true, 100);
                          		return;
                          	}
                          	var startTime_Second=0;
                          	
                          	var endTime_Hour=Ext.getCmp('AcquisitionDataMaintainingEndTime_Hour_Id').getValue();
                          	if(!r.test(endTime_Hour)){
                          		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.hourlyValidData);
                          		Ext.getCmp('AcquisitionDataMaintainingEndTime_Hour_Id').focus(true, 100);
                          		return;
                          	}
                          	var endTime_Minute=Ext.getCmp('AcquisitionDataMaintainingEndTime_Minute_Id').getValue();
                          	if(!r2.test(endTime_Minute)){
                          		Ext.Msg.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.invalidData+"</font>"+loginUserLanguageResource.minuteValidData);
                          		Ext.getCmp('AcquisitionDataMaintainingEndTime_Minute_Id').focus(true, 100);
                          		return;
                          	}
                          	var endTime_Second=0;
                         	var activeId = Ext.getCmp("AcquisitionDataMaintainingTabPanel").getActiveTab().id;
                 			if(activeId=="RealtimeAcquisitionDataMaintainingPanel"){
    	        				var bbar=Ext.getCmp("RealtimeAcquisitionDataMaintainingBbar");
    	        				if (isNotVal(bbar)) {
    	        					if(bbar.getStore().isEmptyStore){
    	        						var RealtimeAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
    	        						bbar.setStore(RealtimeAcquisitionDataMaintainingDataStore);
    	        					}else{
    	        						bbar.getStore().loadPage(1);
    	        					}
    	        				}else{
    	        					Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
    	        				}
    	        			}else if(activeId=="HistoryAcquisitionDataMaintainingPanel"){
    	        				var bbar=Ext.getCmp("HistoryAcquisitionDataMaintainingBbar");
    	        				if (isNotVal(bbar)) {
    	        					if(bbar.getStore().isEmptyStore){
    	        						var HistoryAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
    	        						bbar.setStore(HistoryAcquisitionDataMaintainingDataStore);
    	        					}else{
    	        						bbar.getStore().loadPage(1);
    	        					}
    	        				}else{
    	        					Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
    	        				}
    	        			}
                         }
                     
             		},'->',{
                        xtype: 'button',
                        text: loginUserLanguageResource.deleteData,
                        disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                        pressed: false,
                        hidden: false,
                        iconCls: 'delete',
                        id:'AcquisitionDataMaintainingDeleteDataBtn',
                        handler: function (v, o) {
                        	var activeId = Ext.getCmp("AcquisitionDataMaintainingTabPanel").getActiveTab().id;
    	        			if(activeId=="RealtimeAcquisitionDataMaintainingPanel"){
    	        				deleteRealtimeAcquisitionData();
    	        			}else if(activeId=="HistoryAcquisitionDataMaintainingPanel"){
    	        				deleteHistoryAcquisitionData();
    	        			}
                        }
                    }]
            	}]
            },
        	items: [{
            	region: 'center',
            	xtype: 'tabpanel',
        		id:"AcquisitionDataMaintainingTabPanel",
        		activeTab: 0,
        		border: false,
        		tabPosition: 'left',
        		items: [{
        			title: loginUserLanguageResource.realtimeMonitoring,
    				layout: "fit",
    				autoScroll: true,
    				scrollable: true,
    				id:'RealtimeAcquisitionDataMaintainingPanel',
    				iconCls: 'check3',
    				border: false,
    				tbar:[{
                        xtype: 'button',
                        text: loginUserLanguageResource.selectAll,
                        disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                        pressed: false,
                        handler: function (v, o) {
                        	var helper = realtimeAcquisitionDataMaintainingJspreadsheetHelper;
	                        	helper.setAllChecked(true);
                        }
                    },{
                        xtype: 'button',
                        text: loginUserLanguageResource.deselectAll,
                        disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                        pressed: false,
                        handler: function (v, o) {
                        	var helper = realtimeAcquisitionDataMaintainingJspreadsheetHelper;
	                        	helper.setAllChecked(false);
                        }
                    }],
    				bbar: bbar,
    				html:'<div class=AcquisitionDataMaintainingContainer" style="width:100%;height:100%;"><div class="con" id="AcquisitionDataMaintainingDiv_id"></div></div>',
    				listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if(realtimeAcquisitionDataMaintainingJspreadsheetHelper!=null && realtimeAcquisitionDataMaintainingJspreadsheetHelper.sheet!=null){
                        		realtimeAcquisitionDataMaintainingJspreadsheetHelper.fitColumns(width);
                        	}
                        }
                    }
        		},{
        			title: loginUserLanguageResource.historyQuery,
    				layout: "fit",
    				autoScroll: true,
    				scrollable: true,
    				id:'HistoryAcquisitionDataMaintainingPanel',
    				border: false,
    				tbar:[{
                        xtype: 'button',
                        text: loginUserLanguageResource.selectAll,
                        disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                        pressed: false,
                        handler: function (v, o) {
                        	var helper = historyAcquisitionDataMaintainingJspreadsheetHelper;
	                        	helper.setAllChecked(true);
                        }
                    },{
                        xtype: 'button',
                        text: loginUserLanguageResource.deselectAll,
                        disabled:loginUserCalculateMaintainingModuleRight.editFlag!=1,
                        pressed: false,
                        handler: function (v, o) {
                        	var helper = historyAcquisitionDataMaintainingJspreadsheetHelper;
	                        	helper.setAllChecked(false);
                        }
                    }],
    				bbar: historyAcquisitionDataBbar,
    				html:'<div class=HistoryAcquisitionDataMaintainingContainer" style="width:100%;height:100%;"><div class="con" id="HistoryAcquisitionDataMaintainingDiv_id"></div></div>',
    				listeners: {
                        resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                        	if(historyAcquisitionDataMaintainingJspreadsheetHelper!=null && historyAcquisitionDataMaintainingJspreadsheetHelper.sheet!=null){
                        		historyAcquisitionDataMaintainingJspreadsheetHelper.fitColumns(width);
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
        				resetAcquisitionDataMaintainingQueryParams();
        				if(newCard.id=='RealtimeAcquisitionDataMaintainingPanel'){
        					Ext.getCmp('AcquisitionDataMaintainingStartDate_Id').setReadOnly(true);
        					Ext.getCmp('AcquisitionDataMaintainingEndDate_Id').setReadOnly(true);
        					Ext.getCmp('AcquisitionDataMaintainingStartDate_Id').setDisabled(true);
        					Ext.getCmp('AcquisitionDataMaintainingEndDate_Id').setDisabled(true);
        					
        					var bbar=Ext.getCmp("RealtimeAcquisitionDataMaintainingBbar");
	        				if (isNotVal(bbar)) {
	        					if(bbar.getStore().isEmptyStore){
	        						var RealtimeAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
	        						bbar.setStore(RealtimeAcquisitionDataMaintainingDataStore);
	        					}else{
	        						bbar.getStore().loadPage(1);
	        					}
	        				}else{
	        					Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
	        				}
        				}else{
        					Ext.getCmp('AcquisitionDataMaintainingStartDate_Id').setReadOnly(false);
        					Ext.getCmp('AcquisitionDataMaintainingEndDate_Id').setReadOnly(false);
        					Ext.getCmp('AcquisitionDataMaintainingStartDate_Id').setDisabled(false);
        					Ext.getCmp('AcquisitionDataMaintainingEndDate_Id').setDisabled(false);
        					
        					var bbar=Ext.getCmp("HistoryAcquisitionDataMaintainingBbar");
	        				if (isNotVal(bbar)) {
	        					if(bbar.getStore().isEmptyStore){
	        						var HistoryAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
	        						bbar.setStore(HistoryAcquisitionDataMaintainingDataStore);
	        					}else{
	        						bbar.getStore().loadPage(1);
	        					}
	        				}else{
	        					Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
	        				}
        				}
    				}
    			}
            }]
        });
        me.callParent(arguments);
    }
});


function CreateAndLoadRealtimeAcquisitionDataMaintainingTable(isNew,result,divid){
	if(isNew&&realtimeAcquisitionDataMaintainingJspreadsheetHelper!=null){
        realtimeAcquisitionDataMaintainingJspreadsheetHelper.clearContainer();
        if(realtimeAcquisitionDataMaintainingJspreadsheetHelper!=null){ realtimeAcquisitionDataMaintainingJspreadsheetHelper.destroy(); }
        realtimeAcquisitionDataMaintainingJspreadsheetHelper=null;
	}
	var applicationScenarios=result.applicationScenarios;
	if(realtimeAcquisitionDataMaintainingJspreadsheetHelper==null){
		realtimeAcquisitionDataMaintainingJspreadsheetHelper = RealtimeAcquisitionDataMaintainingJspreadsheetHelper.createNew(divid);
		var colHeaders="[' ',";
        var columns="[{data:'checked',type:'checkbox'},";
        for(var i=0;i<result.columns.length;i++){
        	var colHeader="'" + result.columns[i].header + "'";
            var dataIndex=result.columns[i].dataIndex;
            
            colHeaders += colHeader;
        	columns+="{data:'"+dataIndex+"'}";
        	if(i<result.columns.length-1){
        		colHeaders+=",";
            	columns+=",";
        	}
        }
        colHeaders+="]";
    	columns+="]";
    	realtimeAcquisitionDataMaintainingJspreadsheetHelper.colHeaders=Ext.JSON.decode(colHeaders);
    	realtimeAcquisitionDataMaintainingJspreadsheetHelper.columns=Ext.JSON.decode(columns);
    	
    	if(result.totalRoot.length==0){
    		realtimeAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[0];
    		realtimeAcquisitionDataMaintainingJspreadsheetHelper.createTable([{}]);
        }else{
        	realtimeAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[];
        	realtimeAcquisitionDataMaintainingJspreadsheetHelper.createTable(result.totalRoot);
        }
	}else{
		if(result.totalRoot.length==0){
			realtimeAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[0];
			realtimeAcquisitionDataMaintainingJspreadsheetHelper.loadData([{}]);
    	}else{
    		realtimeAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[];
    		realtimeAcquisitionDataMaintainingJspreadsheetHelper.loadData(result.totalRoot);
    	}
	}
};


function buildAcqMaintainJspHelper(helper, eventNamespace, withRecordId) {
    helper.sheet = null;
    helper._resizeTimer = null;
    helper._tips = [];
    helper.rows = [];
    helper.dataIndexMap = {};
    helper.hiddenRows = helper.hiddenRows || [];
    helper.withRecordId = !!withRecordId;
    try {
        helper.editFlag = parseInt(Ext.getCmp("CalculateMaintainingModuleEditFlag").getValue(), 10) === 1;
    } catch (e) {
        helper.editFlag = false;
    }

    helper.rowsCount = function () {
        return helper.sheet ? helper.sheet.options.data.length : 0;
    };

    // 原表数据是按 dataIndex 键控的对象数组，jspreadsheet 用二维数组，按 columns 顺序展开。
    helper.toRows = function (data) {
        var rows = [];
        var cols = helper.columns || [];
        for (var r = 0; r < data.length; r++) {
            var obj = data[r] || {};
            var row = [];
            for (var c = 0; c < cols.length; c++) {
                var field = cols[c].data;
                var v = obj[field];
                if (c === 0) {
                    row.push(v === true || v === 'true' || v === 1 || v === '1');
                } else {
                    row.push(v === undefined || v === null ? '' : v);
                }
            }
            rows.push(row);
        }
        return rows;
    };

    helper.buildDataIndexMap = function () {
        helper.dataIndexMap = {};
        for (var i = 0; i < helper.columns.length; i++) {
            helper.dataIndexMap[helper.columns[i].data] = i;
        }
    };

    helper.buildColumns = function () {
        var cols = [];
        for (var i = 0; i < helper.columns.length; i++) {
            var src = helper.columns[i];
            var isCheck = (i === 0);
            var isHidden = helper.withRecordId && i === helper.columns.length - 1;
            var type = isHidden ? 'hidden' : (isCheck ? 'checkbox' : 'text');
            var header = (helper.colHeaders && helper.colHeaders[i]) || '';
            // 序号列固定 50，不参与 fitColumns 按比例拉伸
            // 用 dataIndex 判断，避免国际化后表头文本变化导致失效（序号列 dataIndex 固定为 id）
            var isSeq = !!(src && src.data === 'id');
            var w = isCheck ? 50 : (isHidden ? 50 : (isSeq ? 50 : 130));
            cols.push({
                type: type,
                title: header,
                name: 'c' + i,
                width: w,
                _baseWidth: w,
                // checkbox 列固定 50 且不参与 fitColumns 拉伸（列少不足以铺满时也不拓宽）
                _fixedWidth: isCheck || isSeq,
                align: 'center',
                readOnly: !isCheck || !helper.editFlag,
                render: function (td, value, x, y) {
                    helper.renderCell(td, value, x, y);
                }
            });
        }
        return cols;
    };

    helper.renderCell = function (td, value, x, y) {
        if (!td) return;
        var isCheck = (x === 0);
        td.style.whiteSpace = 'nowrap';
        td.style.overflow = 'hidden';
        td.style.textOverflow = 'ellipsis';
        td.style.color = '#000000';
        td.style.textAlign = 'center';
        // 除第一列外都是只读灰底；第一列与权限关联，可编辑时为白底（无灰），只读时灰底。
        td.style.backgroundColor = (!isCheck || !helper.editFlag) ? 'rgb(245, 245, 245)' : '#ffffff';
    };

    // 冻结前 4 列：不显示行号，left 从 0 起；改用 CommUtils 的公共多列冻结函数
    // （库 freezeColumns 硬编码 -51 行号偏移且仅滚动后生效，隐藏行号时不可用）。
    helper.applyFrozenColumns = function () {
        if (!helper.sheet || !helper.sheet.table) return;
        applyJspFrozenColumnsMulti(helper.sheet, helper.divid, Math.min(4, helper.columns.length), {
            showIndex: false,
            headerBg: '#f3f3f3',
            bodyBg: 'rgb(245,245,245)',
            // 冻结列背景由 CSS !important 控制，会盖掉 renderCell 的内联设置；
            // 第一列可编辑时按权限用白底（无灰），其余列保持只读灰底。
            bodyBgOf: function (x) {
                if (x === 0 && helper.editFlag) return '#ffffff';
                return null;
            },
            styleIdPrefix: 'jspAcqMaintFrozenCss'
        });
    };

    // 列头居中 + 只读字体强制黑色（覆盖库 .jss_worksheet > tbody > tr > td.readonly 的灰色）
    helper.applyCellStyles = function () {
        if (!helper.sheet || !helper.sheet.table) return;
        var scope = '#' + helper.divid;
        var styleId = 'jspAcqMaintCellCss_' + helper.divid;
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

    helper.bindEvents = function (element) {
        $(element).off('.' + eventNamespace);
        $(element).on('mouseover.' + eventNamespace, 'td[data-y]', function (e) {
            var x = parseInt($(this).attr('data-x'), 10);
            var y = parseInt($(this).attr('data-y'), 10);
            if (isNaN(x) || isNaN(y) || x === 0 || !helper.sheet) return;
            var raw = helper.sheet.getValueFromCoords(x, y);
            if (raw === null || raw === undefined || raw === '') return;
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
                // 固定宽度列（如序号列 50）保持原宽，不参与按比例拉伸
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
        helper.rows = helper.toRows(data || []);
        helper.buildDataIndexMap();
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
                return value;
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
        helper.rows = helper.toRows(data || []);
        helper.buildDataIndexMap();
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

    // 返回勾选行索引（checkbox 列底层存 boolean）
    helper.getCheckedRows = function () {
        var res = [];
        if (!helper.sheet) return res;
        for (var y = 0; y < helper.rowsCount(); y++) {
            var v = helper.sheet.getValueFromCoords(0, y);
            if (v === true || v === 1 || v === 'true' || v === '1') res.push(y);
        }
        return res;
    };

    // 按 dataIndex 取原始完整值（隐藏列数据同样保留在 options.data 中）
    helper.getCellValueByDataIndex = function (y, dataIndex) {
        var x = helper.dataIndexMap[dataIndex];
        if (x == null || !helper.sheet) return '';
        var v = helper.sheet.getValueFromCoords(x, y);
        return v == null ? '' : v;
    };

    // 兼容建表入口里的清理调用（原 helper 存在，list 在本模块未使用）
    helper.clearContainer = function () {
        helper.rows = [];
        helper.dataIndexMap = {};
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
            var st = document.getElementById('jspAcqMaintFrozenCss_' + helper.divid);
            if (st && st.parentNode) st.parentNode.removeChild(st);
        } catch (e2) {}
        try {
            var cs = document.getElementById('jspAcqMaintCellCss_' + helper.divid);
            if (cs && cs.parentNode) cs.parentNode.removeChild(cs);
        } catch (e3) {}
    };

    return helper;
}

var RealtimeAcquisitionDataMaintainingJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = { divid: divid, columns: [], colHeaders: [], hiddenRows: [] };
        return buildAcqMaintainJspHelper(helper, 'jspAcqMaintRealtimeTip', false);
    }
};

var HistoryAcquisitionDataMaintainingJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = { divid: divid, columns: [], colHeaders: [], hiddenRows: [] };
        return buildAcqMaintainJspHelper(helper, 'jspAcqMaintHistoryTip', true);
    }
};

function CreateAndLoadHistoryAcquisitionDataMaintainingTable(isNew,result,divid){
	if(isNew&&historyAcquisitionDataMaintainingJspreadsheetHelper!=null){
        historyAcquisitionDataMaintainingJspreadsheetHelper.clearContainer();
        if(historyAcquisitionDataMaintainingJspreadsheetHelper!=null){ historyAcquisitionDataMaintainingJspreadsheetHelper.destroy(); }
        historyAcquisitionDataMaintainingJspreadsheetHelper=null;
	}
	var applicationScenarios=result.applicationScenarios;
	if(historyAcquisitionDataMaintainingJspreadsheetHelper==null){
		historyAcquisitionDataMaintainingJspreadsheetHelper = HistoryAcquisitionDataMaintainingJspreadsheetHelper.createNew(divid);
		var colHeaders="[' ',";
        var columns="[{data:'checked',type:'checkbox'},";
        for(var i=0;i<result.columns.length;i++){
        	var colHeader="'" + result.columns[i].header + "'";
            var dataIndex=result.columns[i].dataIndex;
            
            colHeaders += colHeader;
        	columns+="{data:'"+dataIndex+"'}";
        	if(i<result.columns.length-1){
        		colHeaders+=",";
            	columns+=",";
        	}
        }
        colHeaders+=",''";
        columns+=",{data:'recordId'}";
        
        colHeaders+="]";
    	columns+="]";
    	historyAcquisitionDataMaintainingJspreadsheetHelper.colHeaders=Ext.JSON.decode(colHeaders);
    	historyAcquisitionDataMaintainingJspreadsheetHelper.columns=Ext.JSON.decode(columns);
    	
    	if(result.totalRoot.length==0){
    		historyAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[0];
    		historyAcquisitionDataMaintainingJspreadsheetHelper.createTable([{}]);
        }else{
        	historyAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[];
        	historyAcquisitionDataMaintainingJspreadsheetHelper.createTable(result.totalRoot);
        }
	}else{
		if(result.totalRoot.length==0){
			historyAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[0];
			historyAcquisitionDataMaintainingJspreadsheetHelper.loadData([{}]);
    	}else{
    		historyAcquisitionDataMaintainingJspreadsheetHelper.hiddenRows=[];
    		historyAcquisitionDataMaintainingJspreadsheetHelper.loadData(result.totalRoot);
    	}
	}
};


function resetAcquisitionDataMaintainingQueryParams(){
	Ext.getCmp('AcquisitionDataMaintainingStartDate_Id').setValue('');
	Ext.getCmp('AcquisitionDataMaintainingStartDate_Id').setRawValue('');
	Ext.getCmp('AcquisitionDataMaintainingStartTime_Hour_Id').setValue('');
	Ext.getCmp('AcquisitionDataMaintainingStartTime_Minute_Id').setValue('');
	Ext.getCmp('AcquisitionDataMaintainingEndDate_Id').setValue('');
	Ext.getCmp('AcquisitionDataMaintainingEndDate_Id').setRawValue('');
	Ext.getCmp('AcquisitionDataMaintainingEndTime_Hour_Id').setValue('');
	Ext.getCmp('AcquisitionDataMaintainingEndTime_Minute_Id').setValue('');
}

function refreshAcquisitionDataMaintainingData(){
	resetAcquisitionDataMaintainingQueryParams();
	var activeId = Ext.getCmp("AcquisitionDataMaintainingTabPanel").getActiveTab().id;
	if(activeId=="RealtimeAcquisitionDataMaintainingPanel"){
		var bbar=Ext.getCmp("RealtimeAcquisitionDataMaintainingBbar");
		if (isNotVal(bbar)) {
			if(bbar.getStore().isEmptyStore){
				var RealtimeAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
				bbar.setStore(RealtimeAcquisitionDataMaintainingDataStore);
			}else{
				bbar.getStore().loadPage(1);
			}
		}else{
			Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
		}
	}else if(activeId=="HistoryAcquisitionDataMaintainingPanel"){
		var bbar=Ext.getCmp("HistoryAcquisitionDataMaintainingBbar");
		if (isNotVal(bbar)) {
			if(bbar.getStore().isEmptyStore){
				var HistoryAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
				bbar.setStore(HistoryAcquisitionDataMaintainingDataStore);
			}else{
				bbar.getStore().loadPage(1);
			}
		}else{
			Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
		}
	}
}

function deleteRealtimeAcquisitionData() {
    var checkedRows = realtimeAcquisitionDataMaintainingJspreadsheetHelper.getCheckedRows();
    var deleteAcqTimeList = [];
    var deviceId = 0;
    var deviceName='';
    if (Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection().length > 0) {
        deviceId = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
        deviceName=Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
    }

    if (checkedRows.length > 0) {
        for (var i = 0; i < checkedRows.length; i++) {
            var acqTime = realtimeAcquisitionDataMaintainingJspreadsheetHelper.getCellValueByDataIndex(checkedRows[i], 'acqTime');
            deleteAcqTimeList.push(acqTime);
        }
    }
    if (deleteAcqTimeList.length > 0) {
    	var deleteInfo=loginUserLanguageResource.confirmDelete;
		if(deleteAcqTimeList.length==1){
			deleteInfo=loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font>" 
				+"</br>"+loginUserLanguageResource.cloudAcqtime+":<font color=red>"+deleteAcqTimeList[0]+"</font>" 
				+"</br>"+loginUserLanguageResource.confirmDelete;
		}else{
			deleteInfo=loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font>" 
			+"</br>"+loginUserLanguageResource.sparseRecordCount+":<font color=red>"+deleteAcqTimeList.length+"</font>" 
			+"</br>"+loginUserLanguageResource.confirmDelete;
		}
		
		
    	Ext.Msg.confirm(loginUserLanguageResource.tip, deleteInfo, function (btn) {
    		if (btn == "yes") {
    			Ext.Ajax.request({
    	    		method:'POST',
    	    		url:context + '/calculateManagerController/deleteRealtimeAcquisitionData',
    	    		success:function(response) {
                        rdata = Ext.JSON.decode(response.responseText);
                        if (rdata.success) {
                        	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
                        	var bbar=Ext.getCmp("RealtimeAcquisitionDataMaintainingBbar");
	        				if (isNotVal(bbar)) {
	        					if(bbar.getStore().isEmptyStore){
	        						var RealtimeAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
	        						bbar.setStore(RealtimeAcquisitionDataMaintainingDataStore);
	        					}else{
	        						bbar.getStore().loadPage(1);
	        					}
	        				}else{
	        					Ext.create('AP.store.dataMaintaining.RealtimeAcquisitionDataMaintainingDataStore');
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
    	    			calculateType: 0,
    	    			acqTimeList:  deleteAcqTimeList.join(",")
    	            }
    	    	}); 
    		}
    	});
    } else {
        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noSelectionRecord);
    }
}

function deleteHistoryAcquisitionData() {
    var checkedRows = historyAcquisitionDataMaintainingJspreadsheetHelper.getCheckedRows();
    var deleteRecordList = [];
    var deleteRecordAcqTImeList = [];
    var deviceId = 0;
    var calculateType = 0;
    var deviceName='';
    if (Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection().length > 0) {
        deviceId = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.id;
        calculateType = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.calculateType;
        deviceName = Ext.getCmp("DataMaintainingDeviceListGridPanel_Id").getSelectionModel().getSelection()[0].data.deviceName;
    }

    if (checkedRows.length > 0) {
        for (var i = 0; i < checkedRows.length; i++) {
            var recordId = historyAcquisitionDataMaintainingJspreadsheetHelper.getCellValueByDataIndex(checkedRows[i], 'recordId');
            var acqTime = historyAcquisitionDataMaintainingJspreadsheetHelper.getCellValueByDataIndex(checkedRows[i], 'acqTime');
            deleteRecordList.push(recordId);
            deleteRecordAcqTImeList.push(acqTime);
        }
    }
    if (deleteRecordList.length > 0) {
    	var deleteInfo=loginUserLanguageResource.confirmDelete;
		if(deleteRecordList.length==1){
			deleteInfo=loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font>" 
				+"</br>"+loginUserLanguageResource.cloudAcqtime+":<font color=red>"+deleteRecordAcqTImeList[0]+"</font>" 
				+"</br>"+loginUserLanguageResource.confirmDelete;
		}else{
			deleteInfo=loginUserLanguageResource.deviceName+":<font color=red>"+deviceName+"</font>" 
			+"</br>"+loginUserLanguageResource.sparseRecordCount+":<font color=red>"+deleteRecordList.length+"</font>" 
			+"</br>"+loginUserLanguageResource.confirmDelete;
		}
    	
    	
    	Ext.Msg.confirm(loginUserLanguageResource.tip, deleteInfo, function (btn) {
    		if (btn == "yes") {
    			Ext.Ajax.request({
    	    		method:'POST',
    	    		url:context + '/calculateManagerController/deleteHistoryAcquisitionData',
    	    		success:function(response) {
                        rdata = Ext.JSON.decode(response.responseText);
                        if (rdata.success) {
                        	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
                        	var bbar=Ext.getCmp("HistoryAcquisitionDataMaintainingBbar");
	        				if (isNotVal(bbar)) {
	        					if(bbar.getStore().isEmptyStore){
	        						var HistoryAcquisitionDataMaintainingDataStore=Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
	        						bbar.setStore(HistoryAcquisitionDataMaintainingDataStore);
	        					}else{
	        						bbar.getStore().loadPage(1);
	        					}
	        				}else{
	        					Ext.create('AP.store.dataMaintaining.HistoryAcquisitionDataMaintainingDataStore');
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
    	    			recordIds:  deleteRecordList.join(",")
    	            }
    	    	}); 
    		}
    	});
    } else {
        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noSelectionRecord);
    }
}
