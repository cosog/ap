var websocketClient = null;
graghMinWidth = 300;
dynamometerCardMinHeight= 350;
otherCardMinHeight= 300;
defaultWellComboxSize=10000;
comboxPagingStatus=0;//0-不分页  大于0分页
isShowMap=true;//是否显示地图 true-显示   false-不显示
recordCount=1000;//后台电子表格总行数
var chartTitleFontSize='14px';

Ext.define('AP.view.Viewport', {
    extend: 'Ext.container.Viewport',
    requires : [
        'AP.alert.AlarmSoundManager',
        'AP.alert.AlarmManager',
        'AP.view.alert.AlarmWindow'
    ],
    id: 'frame_imivport_ids',
    layout: 'border',
    items: [{
            id: 'frame_north',
            region: 'north',
            height: 60,
            border: false,
            bodyStyle: {
                'z-index': 999
            },
//            items: [{
//                xtype: 'toolbar',
//                dock: 'top',
//                items: [{
//                    text: '选项',
//                    menu: Ext.create('Ext.menu.Menu', {
//                        items: [
//                            { text: '选项1', handler: function() { console.log('选项1被点击'); } },
//                            { text: '选项2', handler: function() { console.log('选项2被点击'); } }
//                        ]
//                    })
//                }]
//            }],
            html: '<div id="bannerDiv">'
            	+'<img id="bannerLogoImg" style="display:none;"/>'
            	+'<span id="bannerTitle">bannerTitle</span>' 
            	+'<div id="bannerToolbar"><a href="#" id="banner_exit" onclick="userLoginOut()"><span id="banner_exit_text"></span></a></div>'
            	+'<div id="bannerToolbar"><a href="#" id="banner_help" onclick="showHelpDocumentWinFn()"><span id="banner_help_text"></span></a></div>' 
//            	+'<div id="menu"><ul><li><a href="" class="drop">语言</a><div class="dropdown_1column"><div class="col_1"><ul class="simple"><li><a href="">中文</a></li><li><a href="">英文</a></li><li><a href="">俄文</a</li></ul></div></div></li></ul></div>'
            	+'</div>'
    }, {
            id: 'center_ids',
            region: 'center',
            border: false,
            split: true,
            bodyStyle: {
                'z-index': 1
            },
            layout: {
                type: 'border'
            },
            defaults: {
                split: true
            },
            items: [
                {
                    id: "frame_center_ids",
                    region: 'center',
                    xtype: 'tabpanel',
                    layout: 'fit',
                    closeAction: 'destroy',
                    items: [],
                    listeners: {
                        tabchange: function (tabPanel, newCard, oldCard, obj) {
                            var tabPanel = Ext.getCmp("frame_center_ids");
                            var tabnums = tabPanel.items.getCount();
                            var curValues = Ext.getCmp("tabNums_Id").getValue();
                            var curId = newCard.id;
                            var modules = curId.split("_");
                            var cyrData = "";
                            if (modules.length > 2) {
                                if (curId.indexOf("diagnosis") > -1) {
                                    var secondBottomTab_Id = Ext.getCmp("secondBottomTab_Id").getValue();
                                    cyrData = changeTabId(curId, secondBottomTab_Id);
                                } else if (curId.indexOf("compute") > -1) {
                                    var productBottomTab_Id = Ext.getCmp("productBottomTab_Id").getValue();
                                    cyrData = changeTabId(curId, productBottomTab_Id);

                                } else if (curId.indexOf("image") > -1) {
                                    var imageBottomTab_Id = Ext.getCmp("imageBottomTab_Id").getValue();
                                    cyrData = changeTabId(curId, imageBottomTab_Id);
                                }
                                addPanelEps(curId, cyrData, curId);
                            } else {
                                addPanelEps(curId, curId, curId);
                            }
                            Ext.getCmp("tabNums_Id").setValue(tabnums);
                        },
                        delay: 300
                    }
      }]
   }, {
            region: 'west',
            border: false,
            layout: 'border',
            collapsible: true,
            split: true,
            flex: 0.11,
            items: [{
                region: 'south',
                height: '50%',
                layout: 'fit',
                border: false,
                id: 'frame_west',
                split: true,
                hidden: false,
                collapsible: true,
                autoDestroy: true,
                items: [{
                    xtype: 'iframeView'
           }]
       }, {
                id: 'MainModuleShow_Id',
                region: 'center',
                split: false,
                height: '50%',
                collapsible: false,
                layout: 'fit',
                border: false,
                autoDestroy: true
       }]
   	}],
    listeners: {
        afterrender: function (panel, eOpts) {
            initBannerDisplayInformation();
            var baseUrl = getBaseUrl().replace("https", "ws").replace("http", "ws");
            var moduleCode = "ApWebSocketClient_" + user_;
            if ('WebSocket' in window) {
                websocketClient = new ReconnectingWebSocket(baseUrl + "/websocketServer/" + moduleCode+"?loginUserLanguage="+loginUserLanguage);
                websocketClient.debug = false;  // 关闭调试日志
                websocketClient.reconnectInterval = 1000;
                websocketClient.timeoutInterval = 2000;
                websocketClient.maxReconnectInterval = 30000;
                websocketClient.reconnectDecay = 1.5;
                websocketClient.automaticOpen = true;
            } else if ('MozWebSocket' in window) {
                websocketClient = new MozWebSocket(baseUrl + "/websocketServer/" + moduleCode);
            } else {
                websocketClient = new SockJS(getBaseUrl() + "/websocketServer/" + moduleCode);
            }
            websocketClient.onopen = function (evt) {
                websocketOnOpen(evt);
                Ext.defer(function () {
                    if (typeof alarmAlert !== 'undefined' && alarmAlert &&
                        AP.alert && AP.alert.AlarmManager &&
                        Ext.isFunction(AP.alert.AlarmManager.loadPendingAlarms)) {
                        AP.alert.AlarmManager.loadPendingAlarms();
                    }
                }, 1000);
            };
            websocketClient.onmessage = websocketOnMessage;
            websocketClient.onerror = websocketOnError;
            websocketClient.onclose = websocketOnClose;

            // ★ 只有开启时才加载音频配置、解锁音频
            if (typeof alarmAlert !== 'undefined' && alarmAlert) {
                AP.alert.AlarmSoundManager.initUnlock();
                AP.alert.AlarmSoundManager.loadConfig();
            }
        },
        beforeclose: function (panel, eOpts) {
            websocketClose(websocketClient);
            if (typeof alarmAlert !== 'undefined' && alarmAlert) {
                AP.alert.AlarmSoundManager.stop();
            }
            if (typeof AP !== 'undefined' && AP.alert && AP.alert.AlarmManager) {
                AP.alert.AlarmManager.reset();
            }
        }
    }
});

function websocketOnOpen(openEvt) {
    //  alert(openEvt.Data);
}

function getZoom(){
	return parseFloat(document.body.style.zoom) || 1;
}

//function setZoom(zoom){
//	document.body.style.zoom=zoom;
//}

function zoomIn(){
	var zoom=getZoom();
	setZoom(zoom+0.1);
}

function zoomOut(){
	var zoom=getZoom();
	if(zoom>0.2){
		setZoom(zoom-0.1);
	}
}

function setZoom () {
    $(document).ready(function () {
        $('body').css('zoom', '90%');
    });
}

function windowZoom(){
	
	setZoom();
	
//	const currentWindow=window;
//	zoomOut();
	
//	zoomOut();
	
//	var zoomLevel = currentWindow.devicePixelRatio;
//	
//	currentWindow.document.body.style.zoom=0.9;
//	currentWindow.document.body.style.cssText += '; -moz-transform: scale(' + 0.9 + ');-moz-transform-origin: 0 0; '; 
	
//	alert(detectZoom());
	
//	var event = jQuery.Event("keydown");
//	event.which = 107;       // Key code for +
//	event.ctrlkey = true;     
//	$(document).trigger(event);
	
//	var event = new KeyboardEvent('keydown', { key: 'Minus' });
//	document.body.dispatchEvent(event);
}

//判断pc浏览器是否缩放，若返回100则为默认无缩放，如果大于100则是放大，否则缩小
function detectZoom(){
    var ratio = 0,
    screen = window.screen,
    ua = navigator.userAgent.toLowerCase();
    if (window.devicePixelRatio !== undefined) {
        ratio = window.devicePixelRatio;
    }else if (ua.indexOf('msie')) {
        if (screen.deviceXDPI && screen.logicalXDPI) {
            ratio = screen.deviceXDPI / screen.logicalXDPI;
        }
    }else if (window.outerWidth !== undefined && window.innerWidth !== undefined) {
        ratio = window.outerWidth / window.innerWidth;
    }
    if (ratio){
        ratio = Math.round(ratio * 100);
    }
    return ratio;
};

//function parseWebSocketMessages(raw) {
//    var list = [], str = raw, idx;
//    if (!str) return list;
//    while ((idx = str.indexOf('}{')) >= 0) {
//        list.push(str.substring(0, idx + 1));
//        str = str.substring(idx + 1);
//    }
//    if (str && str.length > 1) list.push(str);
//    return list;
//}

function parseWebSocketMessages(raw) {
    var list = [];
    if (!raw) return list;
    var depth = 0;
    var inString = false;
    var escape = false;
    var start = -1;
    for (var i = 0; i < raw.length; i++) {
        var ch = raw.charAt(i);
        if (inString) {
            if (escape) {
                escape = false;
            } else if (ch === '\\') {
                escape = true;
            } else if (ch === '"') {
                inString = false;
            }
            continue;
        }
        if (ch === '"') {
            inString = true;
            continue;
        }
        if (ch === '{') {
            if (depth === 0) start = i;
            depth++;
        } else if (ch === '}') {
            depth--;
            if (depth === 0 && start >= 0) {
                list.push(raw.substring(start, i + 1));
                start = -1;
            }
        }
    }
    // 兜底：若一条都没切出来（如单条消息本身不是 { 开头），保持原逻辑原样返回
    if (list.length === 0 && raw.length > 1) {
        list.push(raw);
    }
    return list;
}

function websocketOnMessage(evt) {
    var messages = parseWebSocketMessages(evt.data);
    for (var mi = 0; mi < messages.length; mi++) {
        var data;
        try { data = Ext.JSON.decode(messages[mi]); } catch (e) { continue; }
        if (!data || !data.functionCode) continue;
        
        
     // ★ 新增：拦截角色报警权限变更指令
        if (data.functionCode.toUpperCase() === 'ROLE_ALARM_ALERT_CHANGED') {
            var hasAlertRight = (data.alarmAlert == 1);
            
            window.alarmAlert = hasAlertRight; 
            alarmAlert = hasAlertRight;
            
            if (!hasAlertRight) {
                // 失去权限：清空界面，停止声音
                if (window.AP && AP.alert && AP.alert.AlarmManager) {
                    AP.alert.AlarmManager.clearAllForPermissionLoss();
                }
                Ext.toast({ html: '您的角色报警提醒权限已被管理员关闭', title: '权限变更', width: 300, align: 'br' });
            } else {
                // 获得权限：初始化声音，拉取未确认报警
                if (window.AP && AP.alert && AP.alert.AlarmManager) {
                    if (AP.alert.AlarmSoundManager) {
                        AP.alert.AlarmSoundManager.initUnlock();
                        AP.alert.AlarmSoundManager.loadConfig();
                    }
                    AP.alert.AlarmManager.loadPendingAlarms();
                }
                Ext.toast({ html: '您的角色报警提醒权限已被管理员开启', title: '权限变更', width: 300, align: 'br' });
            }
            continue; // 处理完权限变更，不再走后续业务逻辑
        }

        // ★ 只有开启时才处理报警，避免加载 AlarmWindow / AlarmSoundManager
        if (typeof alarmAlert !== 'undefined' && alarmAlert) {
            try {
                AP.alert.AlarmManager.handle(data);
            } catch (e) {
                if (window.console) console.error('alarm handle error', e);
            }
        }

        try {
            handleBusinessMessage(data);
        } catch (e) {
            if (window.console) console.error('business handle error', e);
        }
    }
}

function handleBusinessMessage(data) {
    var centerTab = Ext.getCmp("frame_center_ids");
    var activeId = (centerTab && centerTab.getActiveTab()) ? centerTab.getActiveTab().id : '';

    var leftOrgCmp = Ext.getCmp('leftOrg_Id');
    var leftOrg_Id = leftOrgCmp ? leftOrgCmp.getValue() : '';
    var orgIdArr = leftOrg_Id ? leftOrg_Id.split(",") : [];
    
    if (data.functionCode.toUpperCase() == "adExitAndDeviceOffline".toUpperCase()) { //ad退出，所有设备离线
        if (activeId.toUpperCase() == "DeviceRealTimeMonitoring".toUpperCase()) {
            var statTabActiveId = Ext.getCmp("RealTimeMonitoringStatTabPanel").getActiveTab()!=undefined?Ext.getCmp("RealTimeMonitoringStatTabPanel").getActiveTab().id:'';
            if(statTabActiveId=="RealTimeMonitoringFESdiagramResultStatGraphPanel_Id"){
				loadAndInitFESdiagramResultStat(true);
			}else if(statTabActiveId=="RealTimeMonitoringStatGraphPanel_Id"){
				loadAndInitCommStatusStat(true);
			}else if(statTabActiveId=="RealTimeMonitoringRunStatusStatGraphPanel_Id"){
				loadAndInitRunStatusStat(true);
			}else if(statTabActiveId=="RealTimeMonitoringNumStatusStatGraphPanel_Id"){
				loadAndInitNumStatusStat(true);
			}else if(statTabActiveId=="RealTimeMonitoringDeviceTypeStatGraphPanel_Id"){
				loadAndInitDeviceTypeStat(true);
			}
            Ext.getCmp('RealTimeMonitoringDeviceListComb_Id').setValue('');
            Ext.getCmp('RealTimeMonitoringDeviceListComb_Id').setRawValue('');
            var gridPanel = Ext.getCmp("RealTimeMonitoringListGridPanel_Id");
            if (isNotVal(gridPanel)) {
                gridPanel.getSelectionModel().deselectAll(true);
                gridPanel.getStore().load();
            }
        }
    } else if (data.functionCode.toUpperCase() == "deviceRealTimeMonitoringData".toUpperCase()) { //接收到推送的实时监控数据
        if (activeId.toUpperCase() == "DeviceRealTimeMonitoring".toUpperCase()) {
        	var deviceType=getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
        	var deviceTypeArr = deviceType.split(",");
        	
        	if (isExist(orgIdArr,data.orgId+"")>0 && isExist(deviceTypeArr,data.deviceType+"")>0) {
        		//更新通信状态统计
                getDeviceCommStatusTotal();
                getDeviceRunStatusTotal();
                getDeviceNumStatusTotal();
                getDeviceFESDiagramResultTotal();

                var isSelectWell = false;
                var commStatusChange = false;
                //更新设备概览列表
                var RealTimeMonitoringListGridPanel = Ext.getCmp("RealTimeMonitoringListGridPanel_Id");
                if (isNotVal(RealTimeMonitoringListGridPanel)) {
                    if (RealTimeMonitoringListGridPanel.getSelectionModel().getSelection().length > 0) {
                        var selectedWellId = RealTimeMonitoringListGridPanel.getSelectionModel().getSelection()[0].data.id;
                        if (selectedWellId == data.deviceId) {
                            isSelectWell = true;
                            if (RealTimeMonitoringListGridPanel.getSelectionModel().getSelection()[0].data.commStatus == 0) {
                                commStatusChange = true;
                            }
                        }
                    }

                    var store = RealTimeMonitoringListGridPanel.getStore();
                    for (var i = 0; i < store.getCount(); i++) {
                        var record = store.getAt(i);
                        if (record.data.id == data.deviceId) {
                        	var alarmInfo=[];
                            for (var j = 0; j < data.allItemInfo.length; j++) {
                            	var item = data.allItemInfo[j];
                                if(item.suppressStatus != 2 && item.alarmLevel > 0 && !item.pendingDelay){
                                    alarmInfo.push({
                                        item: item.column,
                                        alarmLevel: item.alarmLevel,
                                        triggerAlarm: item.triggerAlarm !== false  // ★ 带上 triggerAlarm 标识
                                    });
                                }
                                
                                for (let item in record.data) {
                                    if (item.toUpperCase() == data.allItemInfo[j].column.toUpperCase()) {
                                        record.set(item, data.allItemInfo[j].value);
                                        if (item.toUpperCase() == "runStatusName".toUpperCase()) {
                                            record.set("runStatus", parseInt(data.allItemInfo[j].rawValue));
                                        }
                                        break;
                                    }
                                }
                            }
                            record.set("commStatusName", loginUserLanguageResource.online);
                            record.set("commStatus", 1);
                            record.set("acqTime", data.acqTime);
                            record.set("commAlarmLevel", data.commAlarmLevel);
                            record.set("runAlarmLevel", data.runAlarmLevel);
                            record.set("resultAlarmLevel", data.resultAlarmLevel);
                            
                            record.set("alarmInfo", alarmInfo);
                            
                            record.commit();
                            break;
                        }
                    }
                }
                
             
                
                //更新实时表和实时曲线
                if (isSelectWell) {
                    var tabPanel = Ext.getCmp("RealTimeMonitoringCurveAndTableTabPanel");
                    var activeId = tabPanel.getActiveTab().id;
                    if (activeId == "RealTimeMonitoringCurveTabPanel_Id") {
                        //更新实时曲线
                        var container = $('#realTimeMonitoringCurveContainer');
                        if (container != undefined && container.length > 0) {
                            var containerChildren = container[0].children;
                            if (containerChildren != undefined && containerChildren.length > 0) {
                                for (var i = 0; i < containerChildren.length; i++) {
                                    var chart = $("#" + containerChildren[i].id).highcharts();
                                    if (isNotVal(chart)) {
                                        var series = chart.series[0];
                                        for (var j = 0; j < data.CellInfo.length; j++) {
                                            if (series.name.split("(")[0] == data.CellInfo[j].columnName) {
                                                var translation = false; //添加点动作  是否平移
                                                if (series.data.length > 100) {
                                                    translation = true;
                                                }
                                                series.addPoint([Date.parse(data.acqTime.replace(/-/g, '/')), parseFloat(data.CellInfo[j].rawValue)], true, translation);
                                                break;
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    } else if (activeId == "RealTimeMonitoringTableTabPanel_Id") {
                        //更新实时数据表
                        if (isNotVal(deviceRealTimeMonitoringDataJspreadsheetHelper) && isNotVal(deviceRealTimeMonitoringDataJspreadsheetHelper.sheet)) {
                            deviceRealTimeMonitoringDataJspreadsheetHelper.CellInfo = data.CellInfo;
                            deviceRealTimeMonitoringDataJspreadsheetHelper.sourceData=data.totalRoot;
                            deviceRealTimeMonitoringDataJspreadsheetHelper.loadData(data.totalRoot);
                        }
                    } else if (activeId == "RealTimeMonitoringFSDiagramAnalysisTabPanel_Id") {
                        //井筒分析
                    	if(data.wellBoreChartsData!=undefined 
//                    			&& data.wellBoreChartsData.resultStatus==1
                    			){
                    		if(isNotVal(data.wellBoreChartsData.pumpFSDiagramData)){
                        		showFSDiagramFromPumpcard(data.wellBoreChartsData, "FSDiagramAnalysisSingleWellboreDetailsDiv1_id"); // 调用画泵功图的函数
                        	}else{
                        		showSurfaceCard(data.wellBoreChartsData, "FSDiagramAnalysisSingleWellboreDetailsDiv1_id");
                        	}
                            showRodPress(data.wellBoreChartsData, "FSDiagramAnalysisSingleWellboreDetailsDiv2_id"); // 调用画杆柱应力的函数
                            showPumpCard(data.wellBoreChartsData, "FSDiagramAnalysisSingleWellboreDetailsDiv3_id"); // 调用画泵功图的函数
                            showPumpEfficiency(data.wellBoreChartsData, "FSDiagramAnalysisSingleWellboreDetailsDiv4_id"); // 调用画泵效组成的函数
                    	}
                    } else if (activeId == "RealTimeMonitoringFSDiagramAnalysisSurfaceTabPanel_Id") {
                        //地面分析
                    	if(data.surfaceChartsData!=undefined 
//                    			&& data.surfaceChartsData.resultStatus==1
                    			){
                    		var deltaRadius = parseFloat(data.surfaceChartsData.deltaRadius);
                            var expectedTorqueChartTitle = "扭矩曲线";
                            if (Math.abs(deltaRadius) > 0) {
                                if (deltaRadius > 0) {
                                    expectedTorqueChartTitle = "外移" + deltaRadius + "cm" + expectedTorqueChartTitle;
                                } else {
                                    expectedTorqueChartTitle = "內移" + Math.abs(deltaRadius) + "cm" + expectedTorqueChartTitle;
                                }
                            } else {
                                expectedTorqueChartTitle = "预期扭矩曲线";
                            }
                            showPSDiagram(data.surfaceChartsData, "FSDiagramAnalysisSingleSurfaceDetailsDiv1_id");
                            showASDiagram(data.surfaceChartsData, "FSDiagramAnalysisSingleSurfaceDetailsDiv3_id");
                            showBalanceAnalysisCurveChart(
                            		data.surfaceChartsData.crankAngle, 
                            		data.surfaceChartsData.loadRorque, 
                            		data.surfaceChartsData.crankTorque, 
                            		data.surfaceChartsData.currentBalanceTorque, 
                            		data.surfaceChartsData.currentNetTorque,
                            		"目前扭矩曲线", 
                            		data.surfaceChartsData.deviceName ,
                            		data.surfaceChartsData.acqTime, 
                            		"FSDiagramAnalysisSingleSurfaceDetailsDiv2_id"
                                );
                            showBalanceAnalysisCurveChart(
                            		data.surfaceChartsData.crankAngle, 
                            		data.surfaceChartsData.loadRorque, 
                            		data.surfaceChartsData.crankTorque, 
                            		data.surfaceChartsData.expectedBalanceTorque, 
                            		data.surfaceChartsData.expectedNetTorque,
                            		expectedTorqueChartTitle, 
                            		data.surfaceChartsData.deviceName,
                            		data.surfaceChartsData.acqTime, 
                            		"FSDiagramAnalysisSingleSurfaceDetailsDiv4_id"
                            	);
                    	}
                    }
                    if (commStatusChange) {
                		var rightTabPanel = Ext.getCmp("RealTimeMonitoringRightTabPanel");
                    	if(isNotVal(rightTabPanel) && !rightTabPanel.isHidden() ){
                			var rightTabPanelActiveTabId=rightTabPanel.getActiveTab().id;
                    		if(rightTabPanelActiveTabId=='RealTimeMonitoringRightControlAndVideoPanel' ){
                    			var controlGridPanel=Ext.getCmp("RealTimeMonitoringControlDataGridPanel_Id");
                    			if(isNotVal(controlGridPanel)){
                    				controlGridPanel.getStore().load();
                    			}
                    		}
                		}
                	}
                }
        	}
        	
        	// ★★★ 更新场景模型上绑定的项的实时值
            try {
                var curveTabPanel = Ext.getCmp("RealTimeMonitoringCurveAndTableTabPanel");
                if (isNotVal(curveTabPanel)) {
                    var activeTab = curveTabPanel.getActiveTab();
                    if (activeTab && activeTab.id === "RealTimeMonitoringSceneModelTabPanel_Id") {
                        var scenePanel = Ext.getCmp("RealTimeMonitoringSceneModelPanel_Id");
                        if (scenePanel && Ext.isFunction(scenePanel.updateRealtimeValuesFromPush)) {
                            scenePanel.updateRealtimeValuesFromPush(data.deviceId, data.allItemInfo);
                        }
                    }
                }
            } catch (e) {
                // 静默失败，不影响主流程
            }
        } else if (activeId.toUpperCase() == "UpstreamAndDownstreamInteraction".toUpperCase()) {
            var gridPanel = Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListGridPanel_Id");
            if (isNotVal(gridPanel)) {
                var store = gridPanel.getStore();
                //更新概览表
                for (var i = 0; i < store.getCount(); i++) {
                    var record = store.getAt(i);
                    if (record.data.id == data.deviceId) {
                        record.set("commStatusName", loginUserLanguageResource.online);
                        record.set("commStatus", 1);
                        record.commit();
                        var selectedWellId = parseInt(Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListSelectRow_Id").getValue());
                        if (selectedWellId == record.data.id) { //如果选中的是更新的井
                            if (parseInt(record.data.commStatus) == 0) {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").disable();
                            } else {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").enable();
                            }
                        }
                        break;
                    }
                }
            }
        }
    } else if (data.functionCode.toUpperCase() == "deviceRealTimeMonitoringStatusData".toUpperCase()) { //接收到推送的通信数据
        if (activeId.toUpperCase() == "DeviceRealTimeMonitoring".toUpperCase()) {
        	var deviceType=getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
        	var deviceTypeArr = deviceType.split(",");
            if (isExist(orgIdArr,data.orgId+"")>0 && isExist(deviceTypeArr,data.deviceType+"")>0) {
                //更新通信状态统计
                getDeviceCommStatusTotal();
                getDeviceRunStatusTotal();
                getDeviceNumStatusTotal();

                var isSelectWell = false;
                var commStatusChange = false;
                var gridPanel = Ext.getCmp("RealTimeMonitoringListGridPanel_Id");
                if (isNotVal(gridPanel)) {
                    if (gridPanel.getSelectionModel().getSelection().length > 0) {
                        var selectedWellId = gridPanel.getSelectionModel().getSelection()[0].data.id;
                        if (selectedWellId == data.deviceId) {
                            isSelectWell = true;
                            if (gridPanel.getSelectionModel().getSelection()[0].data.commStatus != data.commStatus) {
                                commStatusChange = true;
                            }
                        }
                    }

                    var store = gridPanel.getStore();
                    //更新概览表
                    var haveDevice = false;
                    var selectedCommStatusStatValue = Ext.getCmp("RealTimeMonitoringStatSelectCommStatus_Id").getValue();
                    for (var i = 0; i < store.getCount(); i++) {
                        var record = store.getAt(i);
                        if (record.data.id == data.deviceId) {
                            haveDevice = true;
                            var alarmInfo=record.data.alarmInfo;
                            if(alarmInfo==undefined || alarmInfo.length==undefined){
                            	alarmInfo=[];
                            }
                            var isRealCommAlarm = (data.commAlarmLevel > 0 && !data.pendingDelay && data.suppressStatus != 2);
                            
                            var existCommAlarm=false;
                            for(var j=0;j<alarmInfo.length;j++){
                            	if(alarmInfo[j].item.toUpperCase()=="commStatusName".toUpperCase()   ){
                            		existCommAlarm=true;
                            		if(isRealCommAlarm){
                            			alarmInfo[j].alarmLevel=data.commAlarmLevel;
                            		}else{
                            			alarmInfo.splice(j, 1);
                            		}
                            		break;
                            	}
                            }
                            
                            if (!existCommAlarm && isRealCommAlarm) {
                                alarmInfo.push({
                                    item: 'commStatusName',
                                    alarmLevel: data.commAlarmLevel,
                                    triggerAlarm: data.triggerAlarm !== false
                                });
                            }
                            
                            record.set("commStatusName", data.commStatusName);
                            record.set("commStatus", data.commStatus);
                            record.set("commTime", data.commTime);
                            record.set("commTimeEfficiency", data.commTimeEfficiency);
                            record.set("commRange", data.commRange);
                            record.set("commAlarmLevel", data.commAlarmLevel);
                            record.set("acqTime", data.acqTime);
                            record.set("alarmInfo", alarmInfo);
                            
                            record.commit();
                            break;
                        }
                    }
//                    if ((!haveDevice) &&
//                        (selectedCommStatusStatValue == '' || selectedCommStatusStatValue == data.commStatusName)
//                    ) {
//                        store.loadPage(1);
//                    }
                    //更新实时表
                    if (isSelectWell) {
                        var tabPanel = Ext.getCmp("RealTimeMonitoringCurveAndTableTabPanel");
                        var activeId = tabPanel.getActiveTab().id;
                        if (activeId == "RealTimeMonitoringTableTabPanel_Id") {
                            if (isNotVal(deviceRealTimeMonitoringDataJspreadsheetHelper) && isNotVal(deviceRealTimeMonitoringDataJspreadsheetHelper.sheet)) {
                                var value = data.deviceName + ":" + data.acqTime + " " + (data.commStatus > 0 ? loginUserLanguageResource.goOnline : "离线");
                                try {
                                    deviceRealTimeMonitoringDataJspreadsheetHelper.setTitleCell(value);
                                } catch (e) {}
                            }
                        }
                        if (commStatusChange) {
                        	if(!Ext.getCmp("RealTimeMonitoringRightTabPanel").isHidden() ){
                        		var rightTabPanel = Ext.getCmp("RealTimeMonitoringRightTabPanel");
                            	if(isNotVal(rightTabPanel)){
                            		var rightTabPanelActiveTabId=rightTabPanel.getActiveTab().id;
                            		if(rightTabPanelActiveTabId=='RealTimeMonitoringRightControlAndVideoPanel' ){
                            			var controlGridPanel=Ext.getCmp("RealTimeMonitoringControlDataGridPanel_Id");
                            			if(isNotVal(controlGridPanel)){
                            				controlGridPanel.getStore().load();
                            			}
                            		}
                            	}
                        	}
                        }
                    }
                }
            }
            
            // 更新场景模型上绑定的项的通信状态
            try {
                var curveTabPanel = Ext.getCmp("RealTimeMonitoringCurveAndTableTabPanel");
                if (isNotVal(curveTabPanel)) {
                    var activeTab = curveTabPanel.getActiveTab();
                    if (activeTab && activeTab.id === "RealTimeMonitoringSceneModelTabPanel_Id") {
                        var scenePanel = Ext.getCmp("RealTimeMonitoringSceneModelPanel_Id");
                        if (scenePanel && Ext.isFunction(scenePanel.updateRealtimeCommStatus)) {
                            scenePanel.updateRealtimeCommStatus(data.deviceId, data.commStatus);
                        }
                    }
                }
            } catch (e) {
            	
            }
        } else if (activeId.toUpperCase() == "UpstreamAndDownstreamInteraction".toUpperCase()) {
            var gridPanel = Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListGridPanel_Id");
            if (isNotVal(gridPanel)) {
                var store = gridPanel.getStore();
                //更新概览表
                for (var i = 0; i < store.getCount(); i++) {
                    var record = store.getAt(i);
                    if (record.data.id == data.deviceId) {
                        record.set("commStatusName", data.commStatusName);
                        record.set("commStatus", data.commStatus);
                        record.commit();
                        var selectedWellId = parseInt(Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListSelectRow_Id").getValue());
                        if (selectedWellId == record.data.id) { //如果选中的是更新的井
                            if (parseInt(record.data.commStatus) == 0) {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").disable();
                            } else {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").enable();
                            }
                        }
                        break;
                    }
                }
            }
        }
    } else if (data.functionCode.toUpperCase() == "DBMonitoringData".toUpperCase()) {
        if (activeId.toUpperCase() == "DeviceRealTimeMonitoring".toUpperCase()) {
            // 表空间更新（与 ResourceMonitoringData 逻辑一致）
            var tableDot = (data.dbConnStatus == 1) ? '#52c41a' : '#ccc';
            var tableText = loginUserLanguageResource.resourcesMonitoring_tablespaces;
            var tableTextColor = '';
            var tableBlink = (data.dbConnStatus != 1);
            if (data.dbConnStatus == 1) {
                tableText = loginUserLanguageResource.resourcesMonitoring_tablespaces + ':' + data.tableSpaceUsedPercent + ';' + data.undoTableSpaceUsedPercent;
                if (data.tableSpaceUsedPercentAlarmLevel == 1) tableTextColor = '#F09614';
                else if (data.tableSpaceUsedPercentAlarmLevel == 2) tableTextColor = '#DC2828';
            }
            // 直接调用 updateWithDot（已在 ResourceMonitoringData 中定义）
            updateWithDot('tableSpaceSizeProbeLabel_id', tableDot, tableText, tableTextColor, tableBlink);
        }
    } else if (data.functionCode.toUpperCase() == "ResourceMonitoringData".toUpperCase()) {
        if (activeId.toUpperCase() == "DeviceRealTimeMonitoring".toUpperCase()) {
            // 辅助函数：更新纯文本（CPU、内存）
            function updatePlain(id, text, color) {
                var cmp = Ext.getCmp(id);
                if (cmp) {
                    var html = text;
                    if (color) html = '<span style="color:' + color + ';">' + text + '</span>';
                    cmp.setHtml(html);
                }
            }
            // 辅助函数：更新带圆点的项（表空间、缓存、AD、AC），并控制闪烁
            function updateWithDot(id, dotColor, text, textColor, blink) {
                var cmp = Ext.getCmp(id);
                if (cmp) {
                    // 圆点：inline-block，与文本统一 line-height 和 vertical-align
                	var dotHtml = '<span style="display:inline-block; vertical-align:middle; line-height:1.4; font-size:18px; color:' + dotColor + '; margin-bottom:3px;">●</span>';
                    // 文本：同样 inline-block，统一 vertical-align 和 line-height
                    var textHtml = textColor 
                        ? '<span style="display:inline-block; vertical-align:middle; line-height:1.4; color:' + textColor + ';">' + text + '</span>' 
                        : '<span style="display:inline-block; vertical-align:middle; line-height:1.4;">' + text + '</span>';
                    cmp.setHtml(dotHtml + ' ' + textHtml);
                    // 闪烁控制
                    if (blink) {
                        cmp.getEl().addCls('resource-blink');
                    } else {
                        cmp.getEl().removeCls('resource-blink');
                    }
                }
            }

            // CPU
            var cpuColor = '';
            if (data.cpuUsedPercentAlarmLevel == 1) cpuColor = '#F09614';
            else if (data.cpuUsedPercentAlarmLevel == 2) cpuColor = '#DC2828';
            updatePlain('CPUUsedPercentLabel_id', 
                        loginUserLanguageResource.resourcesMonitoring_cpu + ':' + data.cpuUsedPercent, 
                        cpuColor);

            // 内存
            var memColor = '';
            if (data.memUsedPercentAlarmLevel == 1) memColor = '#F09614';
            else if (data.memUsedPercentAlarmLevel == 2) memColor = '#DC2828';
            updatePlain('memUsedPercentLabel_id', 
                        loginUserLanguageResource.resourcesMonitoring_mem + ':' + data.memUsedPercent, 
                        memColor);

            // 表空间
            var tableDot = (data.dbConnStatus == 1) ? '#52c41a' : '#ccc';
            var tableText = loginUserLanguageResource.resourcesMonitoring_tablespaces;
            var tableTextColor = '';
            var tableBlink = (data.dbConnStatus != 1);
            if (data.dbConnStatus == 1) {
                tableText = loginUserLanguageResource.resourcesMonitoring_tablespaces + ':' + data.tableSpaceUsedPercent + ';' + data.undoTableSpaceUsedPercent + '';
                if (data.tableSpaceUsedPercentAlarmLevel == 1) tableTextColor = '#F09614';
                else if (data.tableSpaceUsedPercentAlarmLevel == 2) tableTextColor = '#DC2828';
            }
            updateWithDot('tableSpaceSizeProbeLabel_id', tableDot, tableText, tableTextColor, tableBlink);

            // 缓存
            var redisDot = (data.redisStatus == 1) ? '#52c41a' : '#ccc';
            var redisBlink = (data.redisStatus != 1);
            var redisText = (data.redisStatus == 1) ? 
                            loginUserLanguageResource.resourcesMonitoring_cache + ':' + data.cacheUsedMemory + 'm/' + data.cacheMaxMemory + 'm' :
                            loginUserLanguageResource.resourcesMonitoring_cache;
            updateWithDot('redisRunStatusProbeLabel_id', redisDot, redisText, null, redisBlink);

            // AD
            var adDot = (data.adRunStatus == 1) ? '#52c41a' : '#ccc';
            var adBlink = (data.adRunStatus != 1);
            updateWithDot('adRunStatusProbeLabel_id', adDot, loginUserLanguageResource.resourcesMonitoring_ad, null, adBlink);

            // AC
            var acDot = (data.acRunStatus == 1) ? '#52c41a' : '#ccc';
            var acBlink = (data.acRunStatus != 1);
            updateWithDot('acRunStatusProbeLabel_id', acDot, loginUserLanguageResource.resourcesMonitoring_ac, null, acBlink);

            // License
            var licenseCmp = Ext.getCmp('adLicenseStatusProbeLabel_id');
            if (licenseCmp) {
                if (data.licenseSign) {
                    var licenseHtml = '<span style="color:#DC2828;">License:' + data.deviceAmount + '/' + data.license + '</span>';
                    licenseCmp.setHtml(licenseHtml);
                    licenseCmp.show();
                } else {
                    licenseCmp.hide();
                }
            }
        }
    } else if (data.functionCode.toUpperCase() == "srpUpOnlineData".toUpperCase()) { //接收到推送 uponline 数据
        if (activeId.toUpperCase() == "UpstreamAndDownstreamInteraction".toUpperCase()) {
            var gridPanel = Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListGridPanel_Id");
            if (isNotVal(gridPanel)) {
                var store = gridPanel.getStore();
                //更新概览表
                for (var i = 0; i < store.getCount(); i++) {
                    var record = store.getAt(i);
                    if (record.data.signinId == data.signinId) {
                        record.set("upCommStatusName", (data.commStatus == 1 ? loginUserLanguageResource.goOnline : "离线"));
                        record.set("upCommStatus", data.commStatus);
                        record.commit();
                        var selectedWellId = parseInt(Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListSelectRow_Id").getValue());
                        if (selectedWellId == record.data.id) { //如果选中的是更新的井
                            if (parseInt(record.data.downCommStatus) == 0) {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").disable();
                            } else if (parseInt(record.data.downCommStatus) == 1) {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").enable();
                            }
                        }
                    }
                }
            }
        }
    } else if (data.functionCode.toUpperCase() == "srpDownOnlineData".toUpperCase()) { //接收到推送 uponline 数据
        if (activeId.toUpperCase() == "UpstreamAndDownstreamInteraction".toUpperCase()) {
            var gridPanel = Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListGridPanel_Id");
            if (isNotVal(gridPanel)) {
                var store = gridPanel.getStore();
                //更新概览表
                for (var i = 0; i < store.getCount(); i++) {
                    var record = store.getAt(i);
                    if (record.data.signinId == data.signinId) {
                        record.set("downCommStatusName", (data.commStatus == 1 ? loginUserLanguageResource.goOnline : "离线"));
                        record.set("downCommStatus", data.commStatus);
                        record.commit();
                        var selectedWellId = parseInt(Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListSelectRow_Id").getValue());
                        if (selectedWellId == record.data.id) { //如果选中的是更新的井
                            if (parseInt(record.data.downCommStatus) == 0) {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").disable();
                            } else if (parseInt(record.data.downCommStatus) == 1) {
                                Ext.getCmp("UpstreamAndDownstreamInteractionSendBtn_Id").enable();
                            }
                        }
                    }
                }
            }
        }
    } else if (data.functionCode.toUpperCase() == "adExitAndDeviceOffline_srp".toUpperCase()) {
        if (activeId.toUpperCase() == "UpstreamAndDownstreamInteraction".toUpperCase()) {
            Ext.getCmp('UpstreamAndDownstreamInteractionDeviceListComb_Id').setValue('');
            Ext.getCmp('UpstreamAndDownstreamInteractionDeviceListComb_Id').setRawValue('');
            var gridPanel = Ext.getCmp("UpstreamAndDownstreamInteractionDeviceListGridPanel_Id");
            if (isNotVal(gridPanel)) {
                gridPanel.getSelectionModel().deselectAll(true);
                gridPanel.getStore().load();
            }
        }
    } else if (data.functionCode.toUpperCase() == "ALARMACKED") {
        if (typeof alarmAlert !== 'undefined' && alarmAlert) {
            try {
            	AP.alert.AlarmManager.onRemoteAck(data.alertIds, data.ackUser, data.ackIp, data.ackTime);
            } catch (e) {
                if (window.console) console.error('remote ack error', e);
            }
        }
    } else if (data.functionCode.toUpperCase() == "ALARMSUPPRESSED") {
        if (typeof alarmAlert !== 'undefined' && alarmAlert) {
            try {
                AP.alert.AlarmManager.onRemoteSuppress(
                    data.alertIds, data.suppressReason, data.suppressUser,
                    data.suppressIp, data.suppressTime, data.suppressEndTime
                );
            } catch (e) {
                if (window.console) console.error('remote suppress error', e);
            }
        }
    } else if (data.functionCode.toUpperCase() == "ALARMCANCELSUPPRESSED") {
        // 处理取消消警
        if (typeof alarmAlert !== 'undefined' && alarmAlert) {
            var alertIds = data.alertIds || [];
            var idSet = {};
            Ext.Array.each(alertIds, function(id){ idSet[id] = true; });
            
            Ext.Object.each(AP.alert.AlarmManager.alarms, function(key, alarm) {
                if (alarm.alertId && idSet[alarm.alertId]) {
                    alarm.suppressStatus = 0;
                    alarm.suppressReason = '';
                    alarm.suppressUser = '';
                    alarm.suppressIp = '';
                    alarm.suppressTime = '';
                    alarm.suppressEndTime = '';
                    
                    if (AP.alert.AlarmManager.win) {
                        AP.alert.AlarmManager.win.syncAlarmNode(alarm);
                    }
                }
            });
            if (AP.alert.AlarmManager.win) {
                AP.alert.AlarmManager.win.updateToolbar();
                AP.alert.AlarmManager._refreshSoundAfterAck();
            }
        }
    } else if (data.functionCode.toUpperCase() == "DatabaseDataCleaning".toUpperCase()) {
    	
    }
}

function websocketOnOpen() {
    //	alert("WebSocket连接成功");
}

function websocketOnError() {
    //	alert("WebSocket连接发生错误");
}

function websocketOnClose() {
    //	alert("WebSocket连接关闭");
}

function websocketClose(websocket) {
    if (websocket != null) {
        websocket.close();
    }
}

function getDeviceFESDiagramResultTotal() {
    var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var deviceType=getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
    var tabPanel=Ext.getCmp("RealTimeMonitoringStatTabPanel");
    var statTabActiveId = tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:'';
    if (statTabActiveId == "RealTimeMonitoringFESdiagramResultStatGraphPanel_Id") {
        Ext.Ajax.request({
            method: 'POST',
            url: context + '/realTimeMonitoringController/getRealTimeMonitoringFESDiagramResultStatData',
            success: function (response) {
                var result = Ext.JSON.decode(response.responseText);
                Ext.getCmp("AlarmShowStyle_Id").setValue(JSON.stringify(result.AlarmShowStyle));

                if (isNotVal($("#RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id"))) {
                    var chart = $("#RealTimeMonitoringFESdiagramResultStatGraphPanelPieDiv_Id").highcharts();
                    if (isNotVal(chart)) {
                        var series = chart.series[0];
                        var pieDataStr = "[";
                        var datalist = result.totalRoot;
                        for (var i = 0; i < datalist.length; i++) {
                            pieDataStr += "['" + datalist[i].item + "'," + datalist[i].count + "],";
                        }
                        if (stringEndWith(pieDataStr, ",")) {
                            pieDataStr = pieDataStr.substring(0, pieDataStr.length - 1);
                        }
                        pieDataStr += "]";
                        var pieData = Ext.JSON.decode(pieDataStr);
                        series.setData(pieData);
                    }
                }


            },
            failure: function () {
                Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
            },
            params: {
                orgId: orgId,
                deviceType: deviceType
            }
        });
    }
}

function getDeviceCommStatusTotal() {
    var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var deviceType=getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
    var tabPanel=Ext.getCmp("RealTimeMonitoringStatTabPanel");
    var statTabActiveId = tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:'';
    if (statTabActiveId == "RealTimeMonitoringStatGraphPanel_Id") {
        Ext.Ajax.request({
            method: 'POST',
            url: context + '/realTimeMonitoringController/getRealTimeMonitoringCommStatusStatData',
            success: function (response) {
                var result = Ext.JSON.decode(response.responseText);
                var all = result.all;
                var online = result.online;
                var goOnline = result.goOnline;
                var offline = result.offline;
                var chart = $("#RealTimeMonitoringStatGraphPanelPieDiv_Id").highcharts();

                if (isNotVal(chart)) {
                    var series = chart.series[0];
                    var colors = [];
                    var alarmShowStyle = Ext.JSON.decode(Ext.getCmp("AlarmShowStyle_Id").getValue());
                    var pieData = [];
                    var datalist = result.totalRoot;
                    for (var i = 0; i < datalist.length; i++) {
                        if (datalist[i].itemCode != 'all') {
                            if (datalist[i].count > 0) {
                                var singleData = {};
                                singleData.name = datalist[i].item;
                                singleData.y = datalist[i].count;

                                if (datalist[i].itemCode == 'online') {
                                    singleData.color = '#' + alarmShowStyle.Comm.online.Color;
                                } else if (datalist[i].itemCode == 'goOnline') {
                                    singleData.color = '#' + alarmShowStyle.Comm.goOnline.Color;
                                } else if (datalist[i].itemCode == 'offline') {
                                    singleData.color = '#' + alarmShowStyle.Comm.offline.Color;
                                }
                                pieData.push(singleData);
                            }
                        }
                    }
                    series.setData(pieData);
                }
            },
            failure: function () {
                Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
            },
            params: {
                orgId: orgId,
                deviceType: deviceType
            }
        });
    }
}

function getDeviceRunStatusTotal() {
    var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var deviceType=getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
    
    var tabPanel=Ext.getCmp("RealTimeMonitoringStatTabPanel");
    var statTabActiveId = tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:'';
    
    if (statTabActiveId == "RealTimeMonitoringRunStatusStatGraphPanel_Id") {
        Ext.Ajax.request({
            method: 'POST',
            url: context + '/realTimeMonitoringController/getRealTimeMonitoringRunStatusStatData',
            success: function (response) {
                var result = Ext.JSON.decode(response.responseText);
                Ext.getCmp("AlarmShowStyle_Id").setValue(JSON.stringify(result.AlarmShowStyle));
                var chart = $("#RealTimeMonitoringRunStatusStatGraphPanelPieDiv_Id").highcharts();

                if (isNotVal(chart)) {
                    var series = chart.series[0];
                    var colors = [];
                    var alarmShowStyle = Ext.JSON.decode(Ext.getCmp("AlarmShowStyle_Id").getValue());
                    var pieData = [];
                    var datalist = result.totalRoot;
                    for (var i = 0; i < datalist.length; i++) {
                        if (datalist[i].itemCode != 'all') {
                            if (datalist[i].count > 0) {
                                var singleData = {};
                                singleData.name = datalist[i].item;
                                singleData.y = datalist[i].count;

                                if (datalist[i].itemCode == 'run') {
                                    singleData.color = '#' + alarmShowStyle.Run.run.Color;
                                } else if (datalist[i].itemCode == 'stop') {
                                    singleData.color = '#' + alarmShowStyle.Run.stop.Color;
                                } else if (datalist[i].itemCode == 'goOnline') {
                                    singleData.color = '#' + alarmShowStyle.Comm.goOnline.Color;
                                } else if (datalist[i].itemCode == 'offline') {
                                    singleData.color = '#' + alarmShowStyle.Comm.offline.Color;
                                }  else {
                                	singleData.color = '#' + alarmShowStyle.Run.noData.Color;
                                }
                                pieData.push(singleData);
                            }
                        }
                    }
                    series.setData(pieData);
                }
            },
            failure: function () {
                Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
            },
            params: {
                orgId: orgId,
                deviceType: deviceType
            }
        });
    }
}

function getDeviceNumStatusTotal() {
    var orgId = Ext.getCmp('leftOrg_Id').getValue();
    var deviceType=getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
    
    var tabPanel=Ext.getCmp("RealTimeMonitoringStatTabPanel");
    var statTabActiveId = tabPanel.getActiveTab()!=undefined?tabPanel.getActiveTab().id:'';
    
    if (statTabActiveId == "RealTimeMonitoringNumStatusStatGraphPanel_Id") {
        Ext.Ajax.request({
            method: 'POST',
            url: context + '/realTimeMonitoringController/getRealTimeMonitoringNumStatusStatData',
            success: function (response) {
                var result = Ext.JSON.decode(response.responseText);
                Ext.getCmp("AlarmShowStyle_Id").setValue(JSON.stringify(result.AlarmShowStyle));
                var chart = $("#RealTimeMonitoringNumStatusStatGraphPanelPieDiv_Id").highcharts();

                if (isNotVal(chart)) {
                    var series = chart.series[0];
                    var colors = [];
                    var alarmShowStyle = Ext.JSON.decode(Ext.getCmp("AlarmShowStyle_Id").getValue());
                    var pieData = [];
                    var datalist = result.totalRoot;
                    for(var i=0;i<datalist.length;i++){
                		if(datalist[i].itemCode!='all'){
                			if(datalist[i].count>0){
                				var singleData={};
                				singleData.name=datalist[i].item;
                				singleData.y=datalist[i].count;
                				singleData.level=datalist[i].level;
                				
                				if(datalist[i].level==0){
                					singleData.color='#'+alarmShowStyle.Data.Normal.BackgroundColor;
                				}else if(datalist[i].level==100){
                					singleData.color='#'+alarmShowStyle.Data.FirstLevel.BackgroundColor;
                				}else if(datalist[i].level==200){
                					singleData.color='#'+alarmShowStyle.Data.SecondLevel.BackgroundColor;
                				}else if(datalist[i].level==300){
                					singleData.color='#'+alarmShowStyle.Data.ThirdLevel.BackgroundColor;
                				}
                				pieData.push(singleData);
                			}
                		}
                	}
                    series.setData(pieData);
                }
            },
            failure: function () {
                Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
            },
            params: {
                orgId: orgId,
                deviceType: deviceType
            }
        });
    }
}

function fullscreen() {
    document.getElementById('bannerToolbar2').style.display = 'none';
    document.getElementById('bannerToolbar3').style.display = '';
    var el = document.documentElement;
    var rfs = el.requestFullScreen || el.webkitRequestFullScreen || el.mozRequestFullScreen || el.msRequestFullScreen;
    if (typeof rfs != "undefined" && rfs) {
        rfs.call(el);
    } else if (typeof window.ActiveXObject != "undefined") {
        var wscript = new ActiveXObject("WScript.Shell");
        if (wscript != null) {
            wscript.SendKeys("{F11}");
        }
    }
}

function exitFullscreen() {
    document.getElementById('bannerToolbar3').style.display = 'none';
    document.getElementById('bannerToolbar2').style.display = '';

    var elem = document;
    if (elem.webkitCancelFullScreen) {
        elem.webkitCancelFullScreen();
    } else if (elem.mozCancelFullScreen) {
        elem.mozCancelFullScreen();
    } else if (elem.cancelFullScreen) {
        elem.cancelFullScreen();
    } else if (elem.exitFullscreen) {
        elem.exitFullscreen();
    } else {
        //浏览器不支持全屏API或已被禁用
    }
}

//重置密码
function resetPwdFn() {
    var showResetPwdWin = Ext.create("AP.view.orgAndUser.SysUserEditPwdWin");
    showResetPwdWin.show();
    return false;
}

//帮助文档窗口
function showHelpDocumentWinFn() {
	if(showHelp){
		var tabPanel = Ext.getCmp("frame_center_ids");
	    var getTabId = tabPanel.getComponent("HelpDocPanel");
	    if (!getTabId) {
	        var url=context+'/readme/ap/ap.html';//\ap\readme\ap
	    	tabPanel.add(Ext.create("AP.view.help.HelpDocPanel", {
	            id: 'HelpDocPanel',
	            closable: true,
	            iconCls: 'help',
	            closeAction: 'destroy',
	            title: loginUserLanguageResource.help,
	            listeners: {
	                afterrender: function () {},
	                delay: 150
	            }
	        })).show();
	    }
	    tabPanel.setActiveTab("HelpDocPanel");
	}
    return false;
}

//注销session
function invalidateSession() {
    Ext.Ajax.request({
        method: 'POST',
        url: context + '/userManagerController/invalidateSession',
        success: function (response) {

        },
        failure: function () {
            Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
        },
        params: {}
    });
    return false;
}

function switchLanguage(languageValue){
	if(parseInt(languageValue)!=parseInt(loginUserLanguageValue)){
		Ext.Ajax.request({
			method:'POST',
			async :  false,
			url:context + '/userManagerController/switchUserLanguage',
			success:function(response) {
				window.location.href = context+"/home";
			},
			failure:function(){
			},
			params: {
				languageValue:languageValue
	        }
		});
	}
}

function mOver(obj) {
    var obj_ = obj;
    obj_.style.color = 'blue';
}

function mOut(obj) {
    var obj_ = obj;
    obj_.style.color = '';
}

function changeTabId(val, id) {
    var data_ = val.split("_");
    var tabId_ = "";
    Ext.Array.each(data_,
        function (name, index, countriesItSelf) {
            var str_ = name;
            if (index == countriesItSelf.length - 1) {
                if (id != "") {
                    tabId_ += id;
                } else {
                    tabId_ += str_;
                }
            } else {
                tabId_ += str_ + "_";
            }

        });
    return tabId_;
}