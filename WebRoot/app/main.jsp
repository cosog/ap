<!DOCTYPE HTML>
<%@ page language="java" contentType="text/html; charset=UTF-8"
	import="java.util.*,com.cosog.model.User,com.cosog.utils.ConfigFile,com.google.gson.Gson" pageEncoding="UTF-8"%>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<%
	Gson gson = new Gson();
	String path = request.getContextPath();
   	String browserLang=(String)session.getAttribute("browserLang");
   	String viewProjectName=(String)session.getAttribute("viewProjectName");
   	String favicon=(String)session.getAttribute("favicon");
	favicon=favicon.substring(favicon.indexOf("/"),favicon.length());
   	String bannerCSS=(String)session.getAttribute("bannerCSS");
   	bannerCSS=bannerCSS.substring(bannerCSS.indexOf("/"),bannerCSS.length());
   	boolean showLogo=(boolean)session.getAttribute("showLogo");
   	String oemStaticResourceTimestamp=(String)session.getAttribute("oemStaticResourceTimestamp");
	String otherStaticResourceTimestamp=(String)session.getAttribute("otherStaticResourceTimestamp");
	
	String helpDocumentUrl=(String)session.getAttribute("helpDocumentUrl");
	
	User userLogin=(User)session.getAttribute("userLogin");
	String userLoginNo=userLogin!=null?userLogin.getUserNo()+"":"";
	String userLoginId=userLogin!=null?userLogin.getUserId():"";
	String userLoginName=userLogin!=null?userLogin.getUserName():"";
	String userLoginType=userLogin!=null?userLogin.getUserType()+"":"";
	String userLoginOrgId=userLogin!=null?userLogin.getUserOrgid()+"":"";
	String userLoginOrgIds=userLogin!=null?userLogin.getUserOrgIds():"";
	String userLoginOrgNames=userLogin!=null?userLogin.getUserOrgNames():"";
	String userLoginParentOrgids=userLogin!=null?userLogin.getUserParentOrgids():"";
	String userLoginSyncOrAsync=userLogin!=null?userLogin.getSyncOrAsync():"";
	String userLoginPicUrl=userLogin!=null?userLogin.getPicUrl():"";
	
	int loginUserRoleLevel=userLogin!=null?userLogin.getRoleLevel():0;
	int loginUserRoleShowLevel=userLogin!=null?userLogin.getRoleShowLevel():0;
	int loginUserRoleVideoKeyEdit=userLogin!=null?userLogin.getRoleVideoKeyEdit():0;
	int loginUserLanguageKeyEdit=userLogin!=null?userLogin.getRoleLanguageEdit():0;
	String loginUserLanguage=userLogin!=null?userLogin.getLanguageName()+"":"zh_CN";
	int loginUserLanguageValue=userLogin!=null?userLogin.getLanguage():0;
	int loginUserRoleAlarmAlert=userLogin!=null?userLogin.getRoleAlarmAlert():0;
	
	String loginUserLanguageListJson = gson.toJson(userLogin!=null&&userLogin.getLanguageList()!=null?userLogin.getLanguageList():new ArrayList<>());
	String loginUserLanguageResource=userLogin!=null?userLogin.getLanguageResource():"{}";
	String loginUserLanguageResourceFirstLower=userLogin!=null?userLogin.getLanguageResourceFirstLower():"{}";	
	
	String configFileJson=(String)session.getAttribute("configFile");
   	
   	String tabInfoJson=(String)session.getAttribute("tabInfo");
	
   	
   	
   	request.setAttribute("browserLang",browserLang );
   	String loadingUI="Loading UI…";
   	loadingUI=(String)session.getAttribute("loadingUI");
%>
<html>

<head>
    <!--<fmt:setBundle basename="config/messages"/>-->
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title><%=viewProjectName%></title>
    <%if(showLogo){ %>
    <link rel="Bookmark" href="<%=path+favicon%>?timestamp=<%=oemStaticResourceTimestamp%>" />
    <link rel="icon" href="<%=path+favicon%>?timestamp=<%=oemStaticResourceTimestamp%>" type="image/x-icon" />
    <link rel="shortcut icon" href="<%=path+favicon%>?timestamp=<%=oemStaticResourceTimestamp%>" type="image/x-icon" />
    <link rel="Bookmark" href="<%=path+favicon%>?timestamp=<%=oemStaticResourceTimestamp%>" type="image/x-icon" />
    <%} %>
    <meta http-equiv="pragma" content="no-cache">
    <meta http-equiv="cache-control" content="no-cache">
    <meta http-equiv="expires" content="0">
    <meta http-equiv="keywords" content="computer,mobile,internet">
    <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1" />
    <meta name="renderer" content="webkit">
    <!-- 加载类库 -->
    <jsp:include flush="true" page="./tags.jsp" />
    <script>
        var context = '<%=path%>';
        var user_ = '<%=userLoginNo%>';
        if (user_ == null || "" == (user_)) {
           // window.location.href = "../login";
            window.location.href = "<%=path%>/login";
        }
        
        var userAccount = '<%=userLoginId%>';

        var loginUserRoleLevel = <%=loginUserRoleLevel%>;
        var loginUserRoleShowLevel = <%=loginUserRoleShowLevel%>;
        var loginUserRoleReportEdit = true;
        var loginUserRoleVideoKeyEdit = <%=loginUserRoleVideoKeyEdit%>;
        var loginUserLanguageKeyEdit = <%=loginUserLanguageKeyEdit%>;
        var loginUserLanguage = '<%=loginUserLanguage%>';
        var loginUserLanguageValue = <%=loginUserLanguageValue%>;
        
        var loginUserLanguageList=JSON.parse('<%=loginUserLanguageListJson%>');
        
        var loginUserRoleAlarmAlert = <%=loginUserRoleAlarmAlert%>;
        var alarmAlert=loginUserRoleAlarmAlert==1;
        
        
        var loginUserLanguageResource='<%= loginUserLanguageResource.replace("'", "\\'") %>';
        if(isNotVal(loginUserLanguageResource)){
        	loginUserLanguageResource=JSON.parse(loginUserLanguageResource);
        }else{
        	loginUserLanguageResource={};
        }
        
        
        var loginUserLanguageResourceFirstLower='<%= loginUserLanguageResourceFirstLower.replace("'", "\\'") %>';
        if(isNotVal(loginUserLanguageResourceFirstLower)){
        	loginUserLanguageResourceFirstLower=JSON.parse(loginUserLanguageResourceFirstLower);
        }else{
        	loginUserLanguageResourceFirstLower={};
        }
        
        
        var configFile=JSON.parse('<%= configFileJson.replace("'", "\\'") %>');
        
        var oem = configFile.ap.oem;

        var bannerLogoImg = oem.logo;
        bannerLogoImg = context + bannerLogoImg.substring(bannerLogoImg.indexOf("/"), bannerLogoImg.length);

        var helpButtonIcon = oem.helpButtonIcon;
        helpButtonIcon = context + helpButtonIcon.substring(helpButtonIcon.indexOf("/"), helpButtonIcon.length);

        var exitButtonIcon = oem.exitButtonIcon;
        exitButtonIcon = context + exitButtonIcon.substring(exitButtonIcon.indexOf("/"), exitButtonIcon.length);
        
        var switchButtonIcon = oem.switchButtonIcon;
        switchButtonIcon = context + switchButtonIcon.substring(switchButtonIcon.indexOf("/"), switchButtonIcon.length);
        
        var switchDisabledButtonIcon = oem.switchDisabledButtonIcon;
        switchDisabledButtonIcon = context + switchDisabledButtonIcon.substring(switchDisabledButtonIcon.indexOf("/"), switchDisabledButtonIcon.length);
        
        var zoomInButtonIcon = oem.zoomInButtonIcon;
        zoomInButtonIcon = context + zoomInButtonIcon.substring(zoomInButtonIcon.indexOf("/"), zoomInButtonIcon.length);
        
        var zoomoutButtonIcon = oem.zoomoutButtonIcon;
        zoomoutButtonIcon = context + zoomoutButtonIcon.substring(zoomoutButtonIcon.indexOf("/"), zoomoutButtonIcon.length);

        var productionUnit = configFile.ap.others.productionUnit;
        
        var IoTConfig = configFile.ap.others.iot;     //物联网
        var sceneConfig = configFile.ap.others.scene; //应用场景 all-全部 oil-油井 cbm-煤层气井
        var moduleConfig = configFile.ap.others.module;//模块 ""-仅监测 all-全部 srp-抽油机井功图计算 pcp-螺杆泵井转速计算
        
        var pcpHidden = true;
        if(moduleConfig=='all' || moduleConfig=='pcp'){
        	pcpHidden = false
        }
        
        var onlyMonitor=false;
        if(IoTConfig && moduleConfig==""){
        	onlyMonitor=true;
        }
        
        var exportAdInitData = configFile.ap.others.exportAdInitData;
        
        var showLogo = configFile.ap.others.showLogo;
        var showHelp = configFile.ap.others.showHelp;
        var showComparativeAnalysis = configFile.ap.others.showComparativeAnalysis===true;
        
        var oemStaticResourceTimestamp = configFile.ap.oem.staticResourceTimestamp;
        var otherStaticResourceTimestamp = configFile.ap.others.otherStaticResourceTimestamp;

        //var helpDocumentUrl=oem.helpDocument;
        var helpDocumentUrl='<%=helpDocumentUrl%>';
        var helpDocumentTimestamp=oem.helpDocumentTimestamp;
        helpDocumentUrl = context + helpDocumentUrl.substring(helpDocumentUrl.indexOf("/"), helpDocumentUrl.length);
        
        var defaultComboxSize = configFile.ap.others.defaultComboxSize;
        var defaultGraghSize = configFile.ap.others.defaultGraghSize;
        
		var moduleContentConfig=configFile.ap.moduleContent;
		var videoConfigEnable=moduleContentConfig.primaryDevice.videoConfig;
			
		var emailConfig=configFile.ap.email;
        
        var defaultPageSize = configFile.ap.others.pageSize;
        
        var tabInfo=JSON.parse('<%= tabInfoJson.replace("'", "\\'") %>');
        
        var resourceMonitoringSaveData=configFile.ap.others.resourceMonitoringSaveData; 
        
        function initBannerDisplayInformation() {
            $("#banner_exit").css("background", "url(" + exitButtonIcon + "?timestamp="+oemStaticResourceTimestamp+")  no-repeat");
            $("#banner_help").css("background", "url(" + helpButtonIcon + "?timestamp="+oemStaticResourceTimestamp+")  no-repeat");
            
            if(!showLogo){
            	 $('#bannerLogoImg').css('display', 'none');
            }else{
            	$('#bannerLogoImg').css('display', 'block');
            	$("#bannerLogoImg").attr("src", bannerLogoImg + "?timestamp="+oemStaticResourceTimestamp);
            }
            $('#bannerTitle').html(loginUserLanguageResource.projectName);
            
            $('#banner_exit_text').html(loginUserLanguageResource.exit);
            $('#banner_help_text').html(loginUserLanguageResource.help);
            
            var index=1;
            if(loginUserLanguageList.length>1){
            	for(var i=loginUserLanguageList.length-1;i>=0;i--){
            		//if(loginUserLanguageValue!=loginUserLanguageList[i]){
            			//var index=loginUserLanguageList.length-i;
                    	var languageShowName='';
                    	if(loginUserLanguageList[i]==1){
                    		languageShowName=loginUserLanguageResource.language_zh_CN;
                    	}else if(loginUserLanguageList[i]==2){
                    		languageShowName=loginUserLanguageResource.language_en;
                    	}else if(loginUserLanguageList[i]==3){
                    		languageShowName=loginUserLanguageResource.language_ru;
                    	}
                    	if(loginUserLanguageList[i]==loginUserLanguageValue){
                    		document.getElementById('bannerDiv').innerHTML+='<div id="bannerToolbar"><a href="#" id="banner_language'+index+'" onclick="return false;"><span id="banner_language'+index+'_text" style="color:#808080;">'+languageShowName+'</span></a></div>';
                    	}else{
                    		document.getElementById('bannerDiv').innerHTML+='<div id="bannerToolbar"><a href="#" id="banner_language'+index+'" onclick="switchLanguage('+loginUserLanguageList[i]+')"><span id="banner_language'+index+'_text">'+languageShowName+'</span></a></div>';
                    	}
                    	
                    	
                    	if(loginUserLanguageList[i]==loginUserLanguageValue){
                    		$("#banner_language"+index).css("background", "url(" + switchDisabledButtonIcon + "?timestamp="+oemStaticResourceTimestamp+")  no-repeat");
                    	}else{
                    		$("#banner_language"+index).css("background", "url(" + switchButtonIcon + "?timestamp="+oemStaticResourceTimestamp+")  no-repeat");
                    	}
                    	
                    	index++;
            		//}
                }
            }
        }

    </script>

    <style type="text/css">
        #loading_div_id {
            position: absolute;
            left: 40%;
            top: 40%;
            padding: 2px;
            z-index: 20001;
            height: auto;
        }

        #loading_div_id .loading-indicator {
            background: white;
            color: #444;
            font: bold 20px tahoma, arial, helvetica;
            padding: 10px;
            margin: 0;
            height: auto;
        }

        #loading-msg {
            font: normal 18px arial, tahoma, sans-serif;
        }
        
        /* 禁用行的样式 - 完全阻止交互 */
		.disabled-checkcolumn .x-grid-checkcolumn {
    		opacity: 0.6;
    		cursor: not-allowed;
    		background-color: #f5f5f5;
    		pointer-events: none; /* 关键属性：阻止所有鼠标事件 */
		}

		/* 额外处理键盘导航 */
		.disabled-checkcolumn:focus {
    		outline: none;
		}
        
        /* 禁用单元格样式 */
		.disabled-numbercell {
    		opacity: 0.6;
    		/*background-color: #f5f5f5;*/
    		/*cursor: not-allowed;*/
		}

		/* 禁用状态下的输入框样式 */
		.x-form-disabled-field {
    		opacity: 0.6;
    		/*background-color: #f5f5f5;*/
    		/*cursor: not-allowed;*/
		}
        
        
        .horizontal-header .x-column-header-inner {
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .horizontal-header .x-column-header-text {
            order: 2; /* 文本在右侧 */
            margin-left: 5px;
        }
        
        .horizontal-header .x-column-header-checkbox {
            order: 1; /* 复选框在左侧 */
        }
        
        /* 网格容器样式 */
        .grid-container {
            margin: 20px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            border-radius: 8px;
            overflow: hidden;
        }
        
        /* 标题样式 */
        .title-container {
            text-align: center;
            padding: 20px;
            background: linear-gradient(135deg, #3498db, #2c3e50);
            color: white;
            border-bottom: 1px solid #ddd;
        }
        
        .title-container h1 {
            margin: 0;
            font-size: 28px;
        }
        
        .title-container p {
            margin: 10px 0 0;
            font-size: 16px;
            opacity: 0.9;
        }
        
        /* 说明卡片 */
        .info-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 20px;
            border-left: 4px solid #3498db;
        }
        
        .info-card h3 {
            margin-top: 0;
            color: #2c3e50;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f5f7fa;
            margin: 0;
            padding: 0;
        }
        
        /* 响应式调整 */
        @media (max-width: 768px) {
            .grid-container {
                margin: 10px;
            }
            
            .title-container h1 {
                font-size: 22px;
            }
        }

		/* 资源监测圆点闪烁动画 */
		@keyframes resourceBlink {
    		0% { color: #ccc; }
    		50% { color: #f0ad4e; }
    		100% { color: #ccc; }
		}
		.resource-blink > span:first-child {
    		animation: resourceBlink 1s ease-in-out infinite;
		}
		
		.res-monitor-item {
		    display: inline-block;
		    vertical-align: middle;
		    line-height: 1.4;
		    font-size: 12px;
		    margin-right: 8px;
		    padding: 0 2px;
		    cursor: pointer;
		}
		.res-monitor-item span {
		    vertical-align: middle;
		    line-height: 1.4;
		}
    </style>
    <script type="text/javascript" src="<%=path%>/app/app.js?timestamp=<%=otherStaticResourceTimestamp%>"></script>
</head>

<body>
    <!-- 加载效果 -->
    <div id="loading_div_id">
        <div class="loading-indicator">
            <img src="<%=path%>/images/loading.gif" width="32" height="32" style="margin-right:8px;float:left;vertical-align:top;" /> <span id="loading-msg"><%=loadingUI%></span>
        </div>
    </div>
    <script type="text/javascript">
        var m_DefaultPosition = '39.9,116.4'; //初始化地图，中心点
        var m_DefaultZoomLevel = 10; //初始化地图，缩放级别
        var mapHelper = null; //地图工具库返回来的操作对象
        var mapHelperOrg = null; //地图工具库返回来的操作对象
        var mapHelperWellsite = null; //地图工具库返回来的操作对象
        var mapHelperWell = null; //地图工具库返回来的操作对象

        var m_FrontData;
        var m_BackOrgData = null;
        var m_BackWellData = null;
        var m_BackWellsiteData = null;

        var m_animateOrgId = null;
        var m_animateWellsiteId = null;
        var m_animateWellId = null;
        var m_PagerSize = 5;
        var userSyncOrAsync = 1;
        var treeInfo;
        var nav_html = "";
        var user_Type = "";
        //启动Extjs
        Ext.onReady(function() {
            Ext.BLANK_IMAGE_URL = "<%=path%>/scripts/extjs/resources/themesimages/default/s.gif";
            Ext.BLANK_IMAGE_URL = "<%=path%>/scripts/extjs/resources/themes/images/default/tree/s.gif";
            var user = '<%=userLoginNo%>';
            var user_Name ='<%=userLoginName%>';
            user_Type = '<%=userLoginType%>';
            userOrg_Id = '<%=userLoginOrgId%>';
            userOrg_Ids = '<%=userLoginOrgIds%>';
            userOrg_Names = "<%=userLoginOrgNames%>";
            userParentOrg_Ids = '<%=userLoginParentOrgids%>';
            userSyncOrAsync = '<%=userLoginSyncOrAsync%>';
            pic_url = '<%=userLoginPicUrl%>';
            
            _clientWidth = document.body.clientWidth;
            
            Ext.MessageBox.buttonText.yes = loginUserLanguageResource.confirm;
            Ext.MessageBox.buttonText.no = loginUserLanguageResource.cancel;
            
            
         // 1. 从 URL 中获取 token（假设 URL 参数为 ?token=xxx）
            var token = getParameterByName('token');
            
            // 2. 保存到全局，方便使用
            window.__accessToken = token;
            
            // 3. 配置 Ext.Ajax 全局属性
            Ext.Ajax.setWithCredentials(true);               // 允许携带 Cookie
            Ext.Ajax.setDefaultHeaders({
                'X-Access-Token': token || ''                // 同时携带自定义 Token
            });
            
            // 4. 在每个请求前自动添加 token 参数（可选，如果后端也接受参数）
            Ext.Ajax.on('beforerequest', function(conn, options) {
                options.params = options.params || {};
                options.params.token = window.__accessToken; // 添加到请求参数
                options.withCredentials = true;               // 确保携带凭证
            });
            
            
            
            (function(H) {
                if (H && H.wrap) {
                    H.wrap(H.Chart.prototype, 'getDataRows', function(proceed, multiLevelHeaders) {
                        var rows = proceed.call(this, multiLevelHeaders);
                        var xAxis = this.xAxis && this.xAxis[0];
                        if (xAxis && typeof xAxis.min === 'number' && typeof xAxis.max === 'number') {
                            var min = xAxis.min, max = xAxis.max;
                            rows = rows.filter(function(row, idx) {
                                if (idx === 0) return true;
                                var xVal = (row.x !== undefined) ? row.x : row[0];
                                if (typeof xVal === 'string') xVal = Date.parse(xVal);
                                return typeof xVal === 'number' && !isNaN(xVal) && xVal >= min && xVal <= max;
                            });
                        }
                        return rows;
                    });
                }
            })(Highcharts);
            
            
         // ★ 核心：无论是不是首次登录、无论怎么刷新，只要页面加载，立刻唤醒 AudioContext
            if (typeof alarmAlert !== 'undefined' && alarmAlert === true) {
                setTimeout(function() {
                    try {
                        var Ctx = window.AudioContext || window.webkitAudioContext;
                        if (Ctx && !window._globalAudioCtx) {
                            window._globalAudioCtx = new Ctx();
                            if (window._globalAudioCtx.state === 'suspended') {
                                window._globalAudioCtx.resume();
                            }
                        }
                    } catch(e) {}
                }, 500);

                // 延迟 1.5 秒，如果还是没解锁，弹提示让用户点
                setTimeout(function() {
                    if (window.AP && AP.alert && AP.alert.AlarmSoundManager && !AP.alert.AlarmSoundManager.unlocked) {
                        
                        Ext.Msg.alert(loginUserLanguageResource.tip, '<b style="color:#dc2828;">⚠️ '+loginUserLanguageResource.tip+'</b><br/>'+loginUserLanguageResource.activateSoundTip);
                        
                        var unlockEvt = function() {
                            document.removeEventListener('click', unlockEvt, true);
                            document.removeEventListener('pointerdown', unlockEvt, true);
                            if (window.AP && AP.alert && AP.alert.AlarmSoundManager) {
                                AP.alert.AlarmSoundManager.unlocked = true;
                                if (window._globalAudioCtx && window._globalAudioCtx.state === 'suspended') {
                                    window._globalAudioCtx.resume();
                                }
                            }
                        };
                        document.addEventListener('click', unlockEvt, true);
                        document.addEventListener('pointerdown', unlockEvt, true);
                    }
                }, 1500);
            }
        });
        
     // 工具函数：从 URL 获取参数
        function getParameterByName(name) {
            var url = window.location.href;
            name = name.replace(/[\[\]]/g, '\\$&');
            var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
            var results = regex.exec(url);
            if (!results) return null;
            if (!results[2]) return '';
            return decodeURIComponent(results[2].replace(/\+/g, ' '));
        }

    </script>
</body>

</html>
