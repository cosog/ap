package com.cosog.controller.datainterface;

import java.io.PrintWriter;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

import javax.servlet.ServletInputStream;

import org.apache.commons.lang.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

import com.cosog.controller.base.BaseController;
import com.cosog.model.AlarmShowStyle;
import com.cosog.model.DataMapping;
import com.cosog.model.DataMappingColumnCalculateConfig;
import com.cosog.model.DataWriteBackConfig;
import com.cosog.model.DeviceTypeInfo;
import com.cosog.model.KeyValue;
import com.cosog.model.Org;
import com.cosog.model.ProtocolRunStatusConfig;
import com.cosog.model.RealtimeTotalInfo;
import com.cosog.model.User;
import com.cosog.model.WorkType;
import com.cosog.model.calculate.AcqInstanceOwnItem;
import com.cosog.model.calculate.AlarmInstanceOwnItem;
import com.cosog.model.calculate.CommResponseData;
import com.cosog.model.calculate.DeviceInfo;
import com.cosog.model.calculate.DiagramFilteringData;
import com.cosog.model.calculate.DisplayInstanceOwnItem;
import com.cosog.model.calculate.EnergyCalculateResponseData;
import com.cosog.model.calculate.PCPCalculateRequestData;
import com.cosog.model.calculate.PCPCalculateResponseData;
import com.cosog.model.calculate.PCPDeviceTodayData;
import com.cosog.model.calculate.SRPCalculateRequestData;
import com.cosog.model.calculate.SRPCalculateResponseData;
import com.cosog.model.calculate.SRPDeviceTodayData;
import com.cosog.model.calculate.TimeEffResponseData;
import com.cosog.model.calculate.TotalAnalysisRequestData;
import com.cosog.model.calculate.TotalAnalysisResponseData;
import com.cosog.model.calculate.UserInfo;
import com.cosog.model.calculate.DeviceInfo.DailyTotalItem;
import com.cosog.model.drive.AcqGroup;
import com.cosog.model.drive.AcqGroupDeserializer;
import com.cosog.model.drive.AcqOnline;
import com.cosog.model.drive.AcquisitionItemInfo;
import com.cosog.model.drive.ModbusProtocolConfig;
import com.cosog.service.base.CommonDataService;
import com.cosog.service.datainterface.CalculateDataService;
import com.cosog.service.mobile.MobileService;
import com.cosog.service.right.RoleManagerService;
import com.cosog.service.right.UserManagerService;
import com.cosog.task.EquipmentDriverServerTask;
import com.cosog.task.MemoryDataManagerTask;
import com.cosog.task.MemoryDataManagerTask.CalItem;
import com.cosog.task.OuterDatabaseSyncTask;
import com.cosog.thread.calculate.ThreadPool;
import com.cosog.utils.CalculateUtils;
import com.cosog.utils.Config;
import com.cosog.utils.CounterUtils;
import com.cosog.utils.DeviceAlarmInfo;
import com.cosog.utils.DeviceAlarmInfoMap;
import com.cosog.utils.DeviceTypeInfoRecursion;
import com.cosog.utils.Page;
import com.cosog.utils.ParamUtils;
import com.cosog.utils.ProtocolItemResolutionData;
import com.cosog.utils.Recursion;
import com.cosog.utils.StringManagerUtils;
import com.cosog.utils.DeviceAlarmInfo.AlarmInfo;
import com.cosog.websocket.config.WebSocketByJavax;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.reflect.TypeToken;

import net.sf.json.JSONObject;

@Controller
@RequestMapping("/api")
@Scope("prototype")
public class DriverAPIController extends BaseController{

	/**
	 * 
	 */
	private static final long serialVersionUID = 1L;
	
	@Autowired
	private CalculateDataService<?> calculateDataService;
	@Autowired
	private CommonDataService commonDataService;
	@Autowired
	private MobileService<?> mobileService;
	@Autowired
	private RoleManagerService<DeviceTypeInfo> roleTabInfoService;
	@Autowired
	private UserManagerService<User> userManagerService;
	private static boolean printInfo=false;
	@Bean
    public static WebSocketByJavax infoHandler() {
        return new WebSocketByJavax();
    }
	
	
	@RequestMapping("/acq/allDeviceOffline")
	public String AllDeviceOffline(){
		StringBuffer webSocketSendData = new StringBuffer();
		String functionCode="adExitAndDeviceOffline";
		String time=StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss");
		PrintWriter pw=null;
		try{
			List<DeviceInfo> deviceList=MemoryDataManagerTask.getDeviceInfo();
			for(int i=0;i<deviceList.size();i++){
				String realtimeTable="tbl_acqdata_latest";
				String historyTable="tbl_acqdata_hist";
				DeviceInfo deviceInfo=deviceList.get(i);
				RealtimeTotalInfo realtimeTotalInfo=MemoryDataManagerTask.getDeviceRealtimeTotalDataById(deviceInfo.getId()+"");
				if(realtimeTotalInfo==null){
					realtimeTotalInfo=new RealtimeTotalInfo();
					realtimeTotalInfo.setDeviceId(deviceInfo.getId());
					realtimeTotalInfo.setDeviceName(deviceInfo.getDeviceName());
					
					realtimeTotalInfo.setAcqTime(deviceInfo.getAcqTime());
					realtimeTotalInfo.setOnLineAcqTime(deviceInfo.getOnLineAcqTime());
					realtimeTotalInfo.setCommStatus(deviceInfo.getCommStatus());
					realtimeTotalInfo.setCommTime(deviceInfo.getCommTime());
					realtimeTotalInfo.setCommEff(deviceInfo.getCommEff());
					realtimeTotalInfo.setCommRange(deviceInfo.getCommRange());
					realtimeTotalInfo.setOnLineCommStatus(deviceInfo.getOnLineCommStatus());
					realtimeTotalInfo.setOnLineCommTime(deviceInfo.getOnLineCommTime());
					realtimeTotalInfo.setOnLineCommEff(deviceInfo.getOnLineCommEff());
					realtimeTotalInfo.setOnLineCommRange(deviceInfo.getOnLineCommRange());
					realtimeTotalInfo.setRunStatus(deviceInfo.getRunStatus());
					realtimeTotalInfo.setRunTime(deviceInfo.getRunTime());
					realtimeTotalInfo.setRunEff(deviceInfo.getRunEff());
					realtimeTotalInfo.setRunRange(deviceInfo.getRunRange());
					
					realtimeTotalInfo.setTotalItemMap(new HashMap<>());
				}
				String instanceCode=deviceInfo.getInstanceCode();
				if(!(!StringManagerUtils.isNotNull(instanceCode)||instanceCode.toUpperCase().contains("KAFKA")||instanceCode.toUpperCase().contains("SRP") || instanceCode.toUpperCase().contains("MQTT"))){
					if(deviceInfo.getOnLineCommStatus()>0){
						String commRequest="{"
								+ "\"AKString\":\"\","
								+ "\"WellName\":\""+deviceInfo.getDeviceName()+"\","
								+ "\"OffsetHour\":"+Config.getInstance().configFile.getAp().getReport().getOffsetHour()+",";
						if(StringManagerUtils.isNotNull(deviceInfo.getOnLineAcqTime())&&StringManagerUtils.isNotNull(deviceInfo.getOnLineCommRange())){
							commRequest+= "\"Last\":{"
									+ "\"AcqTime\": \""+deviceInfo.getOnLineAcqTime()+"\","
									+ "\"CommStatus\": "+(deviceInfo.getOnLineCommStatus()>0?true:false)+","
									+ "\"CommEfficiency\": {"
									+ "\"Efficiency\": "+deviceInfo.getOnLineCommEff()+","
									+ "\"Time\": "+deviceInfo.getOnLineCommTime()+","
									+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(deviceInfo.getOnLineCommRange())+""
									+ "}"
									+ "},";
						}	
						commRequest+= "\"Current\": {"
								+ "\"AcqTime\":\""+time+"\","
								+ "\"CommStatus\":false"
								+ "}"
								+ "}";
						CommResponseData commResponseData=CalculateUtils.commCalculate(commRequest);
						
						String updateRealData="update "+realtimeTable+" t set t.acqTime=to_date('"+time+"','yyyy-mm-dd hh24:mi:ss'), t.CommStatus=0";
						String updateRealCommRangeClobSql="update "+realtimeTable+" t set t.commrange=?";
						
//						String updateHistData="update "+historyTable+" t set t.acqTime=to_date('"+time+"','yyyy-mm-dd hh24:mi:ss'), t.CommStatus=0";
						String insertHistColumns="deviceid,acqTime,CommStatus";
						String insertHistValue=deviceInfo.getId()+",to_date('"+time+"','yyyy-mm-dd hh24:mi:ss'),0";
						String insertHistSql="";
						String updateHistCommRangeClobSql="update "+historyTable+" t set t.commrange=?";
						List<String> clobCont=new ArrayList<String>();
						
						if(commResponseData!=null&&commResponseData.getResultStatus()==1){
							updateRealData+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
									+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
							insertHistColumns+=",commTimeEfficiency,commTime";
							insertHistValue+=","+commResponseData.getCurrent().getCommEfficiency().getEfficiency()+","+commResponseData.getCurrent().getCommEfficiency().getTime();
							
							clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
						}
						updateRealData+=" where t.deviceId= "+deviceInfo.getId();
						updateRealCommRangeClobSql+=" where t.deviceId= "+deviceInfo.getId();
						
//						updateHistData+=" where t.deviceId= "+deviceInfo.getId()+" and t.acqtime=( select max(t2.acqtime) from "+historyTable+" t2 where t2.deviceid=t.deviceid )";
						insertHistSql="insert into "+historyTable+"("+insertHistColumns+")values("+insertHistValue+")";
						updateHistCommRangeClobSql+=" where t.deviceId= "+deviceInfo.getId()+" and t.acqtime=to_date('"+time+"','yyyy-mm-dd hh24:mi:ss')";
						
						int result=commonDataService.getBaseDao().updateOrDeleteBySql(updateRealData);
						if(result==0){
							result=commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql.replaceAll(historyTable, realtimeTable));
						}
						result=commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql);
						if(commResponseData!=null&&commResponseData.getResultStatus()==1){
							result=commonDataService.getBaseDao().executeSqlUpdateClob(updateRealCommRangeClobSql,clobCont);
							result=commonDataService.getBaseDao().executeSqlUpdateClob(updateHistCommRangeClobSql,clobCont);
						}
						
						deviceInfo.setCommStatus(0);
						deviceInfo.setOnLineCommStatus(0);
						if(commResponseData!=null && commResponseData.getResultStatus()==1){
							deviceInfo.setAcqTime(time);
							deviceInfo.setCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
							deviceInfo.setCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
							deviceInfo.setCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							
							deviceInfo.setOnLineAcqTime(time);
							deviceInfo.setOnLineCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
							deviceInfo.setOnLineCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
							deviceInfo.setOnLineCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							
							realtimeTotalInfo.setAcqTime(time);
							realtimeTotalInfo.setCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
							realtimeTotalInfo.setCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
							realtimeTotalInfo.setCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							
							realtimeTotalInfo.setOnLineAcqTime(time);
							realtimeTotalInfo.setOnLineCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
							realtimeTotalInfo.setOnLineCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
							realtimeTotalInfo.setOnLineCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
						}
						String key=deviceInfo.getId()+"";
						
						MemoryDataManagerTask.updateDeviceInfo(deviceInfo);
						MemoryDataManagerTask.updateDeviceRealtimeTotalData(realtimeTotalInfo);
					}
				}
			
			}
			webSocketSendData.append("{\"functionCode\":\""+functionCode+"\",");
			webSocketSendData.append("\"time\":\""+time+"\"");
			webSocketSendData.append("}");
			if(StringManagerUtils.isNotNull(webSocketSendData.toString())){
				infoHandler().sendMessageToBy("ApWebSocketClient", webSocketSendData.toString());
			}
			
			String json = "{\"success\":true,\"flag\":true}";
			response.setContentType("application/json;charset=utf-8");
			response.setHeader("Cache-Control", "no-cache");
			pw = response.getWriter();
			pw.print(json);
			pw.flush();
		}catch(Exception e){
			e.printStackTrace();
		}finally{
			if(pw!=null){
				pw.close();
			}
		}
		
		return null;
	}
	
	@RequestMapping(path={"/acq/id/online","/acq/online"})
	public String AcqOnlineData() {
		ServletInputStream ss=null;
		Gson gson=new Gson();
		AlarmInstanceOwnItem alarmInstanceOwnItem=null;
		String json = "{\"success\":true,\"flag\":true}";
		PrintWriter pw=null;
		try {
			if(EquipmentDriverServerTask.initFinished){
				String loginLanguage=Config.getInstance().configFile.getAp().getOthers().getLoginLanguage();
				Map<String,String> websocketClientUserLanguageMap=new HashMap<>();
				for (WebSocketByJavax item : WebSocketByJavax.clients.values()) {
					websocketClientUserLanguageMap.put(item.userId, item.loginUserLanguage);
		        }
				
				int timeEfficiencyUnitType=Config.getInstance().configFile.getAp().getOthers().getTimeEfficiencyUnit();
				int timeEfficiencyZoom=1;
				if(timeEfficiencyUnitType==2){
					timeEfficiencyZoom=100;
				}
				
				ss = request.getInputStream();
				StringBuffer webSocketSendData = new StringBuffer();
				String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
				StringManagerUtils.printLog("接收到ad推送online数据："+data,0);
				java.lang.reflect.Type type = new TypeToken<AcqOnline>() {}.getType();
				AcqOnline acqOnline=gson.fromJson(data, type);
				String acqTime=StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss");
				
				if(acqOnline!=null){
					List<DeviceInfo> deviceInfoList=new ArrayList<DeviceInfo>();
					int deviceType=0;
					String deviceTypeName="";
					int deviceId=0;
					String deviceName="";
					int orgId=0;
					String currentTime=StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss");
					
					
					List<DeviceInfo> deviceList=MemoryDataManagerTask.getDeviceInfo();
					for(int i=0;i<deviceList.size();i++){
						DeviceInfo memDeviceInfo=deviceList.get(i);
						if(acqOnline.getID().equalsIgnoreCase(memDeviceInfo.getSignInId()) && StringManagerUtils.isNotNull(memDeviceInfo.getSlave())){
							if(acqOnline.getSlave()>0 || data.contains("\"Slave\"")){
								if(acqOnline.getSlave()==StringManagerUtils.stringToInteger(memDeviceInfo.getSlave())){
									deviceInfoList.add(memDeviceInfo);
								}
							}else if(memDeviceInfo.getStatus()==1){
								deviceInfoList.add(memDeviceInfo);
							}
						}
					}
					
					
					if(deviceInfoList.size()>0){
						String realtimeTable="";
						String historyTable="";
						
						String functionCode="deviceRealTimeMonitoringStatusData";
						String alarmTableName="tbl_alarminfo_hist";
						String commRequest="";
						
						for(int i=0;i<deviceInfoList.size();i++){
							//抽油机
							DeviceInfo deviceInfo=deviceInfoList.get(i);
							
							deviceType=deviceInfo.getDeviceType();
							
							if("zh_CN".equalsIgnoreCase(loginLanguage)){
								deviceTypeName=deviceInfo.getDeviceTypeName_zh_CN();
							}else if("en".equalsIgnoreCase(loginLanguage)){
								deviceTypeName=deviceInfo.getDeviceTypeName_en();
							}else if("ru".equalsIgnoreCase(loginLanguage)){
								deviceTypeName=deviceInfo.getDeviceTypeName_ru();
							}
							
							deviceId=deviceInfo.getId();
							deviceName=deviceInfo.getDeviceName();
							orgId=deviceInfo.getOrgId();
							
							alarmTableName="tbl_alarminfo_hist";
							realtimeTable="tbl_acqdata_latest";
							historyTable="tbl_acqdata_hist";
							functionCode="deviceRealTimeMonitoringStatusData";
							int result=0;
							
							//通信报警判断
							alarmInstanceOwnItem=MemoryDataManagerTask.getAlarmInstanceOwnItemByCode(deviceInfo.getAlarmInstanceCode());
							int commAlarmLevel=0;
							boolean triggerAlarm=false;
							int suppressStatus=0;
							boolean pendingDelay=false;
							if(alarmInstanceOwnItem!=null){
								String column="commStatusName";
								Map<Integer, DeviceAlarmInfo> deviceAlarmInfoMap=DeviceAlarmInfoMap.getDeviceAlarmInfoMap();
								DeviceAlarmInfo deviceAlarmInfo=null;
								if(deviceAlarmInfoMap!=null){
									deviceAlarmInfo=deviceAlarmInfoMap.get(deviceInfo.getId());
								}
								if(deviceAlarmInfo==null){
									deviceAlarmInfo=new DeviceAlarmInfo();
									deviceAlarmInfo.setDeviceId(deviceInfo.getId());
									deviceAlarmInfo.setDeviceName(deviceInfo.getDeviceName());
									deviceAlarmInfo.setDeviceType(deviceInfo.getDeviceType());
									deviceAlarmInfo.setDeviceTypeName_zh_CN(deviceInfo.getDeviceTypeName_zh_CN());
									deviceAlarmInfo.setDeviceTypeName_en(deviceInfo.getDeviceTypeName_en());
									deviceAlarmInfo.setDeviceTypeName_ru(deviceInfo.getDeviceTypeName_ru());
								}
								
								if(deviceAlarmInfo.getAlarmInfoMap()==null){
									deviceAlarmInfo.setAlarmInfoMap(new HashMap<String,AlarmInfo>());
								}
								if(deviceAlarmInfo.getAlarmInfoTimerMap()==null){
									deviceAlarmInfo.setAlarmInfoTimerMap(new HashMap<String,ScheduledExecutorService>());
								}
								String alarmKey=deviceInfo.getId()+"_"+column+"_"+(acqOnline.getStatus()?2:0);
								boolean existAlarm=deviceAlarmInfo.getAlarmInfoMap().containsKey(alarmKey);
								boolean existAlarmTimer=deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey);
								DeviceAlarmInfo.AlarmInfo alarmInfo=null;
								if(existAlarm){
									alarmInfo=deviceAlarmInfo.getAlarmInfoMap().get(alarmKey);
								}else{
									alarmInfo=new DeviceAlarmInfo.AlarmInfo();
								}
								int isSendMessage=0,isSendMail=0,retriggerTime=0,delay=0;;
								for(int j=0;j<alarmInstanceOwnItem.getItemList().size();j++){
									if(alarmInstanceOwnItem.getItemList().get(j).getType()==3 
											&& alarmInstanceOwnItem.getItemList().get(j).getAlarmSign()==1
											&& alarmInstanceOwnItem.getItemList().get(j).getAlarmLevel()>0 
											&& (acqOnline.getStatus()?2:0)==alarmInstanceOwnItem.getItemList().get(j).getValue()
											){
										commAlarmLevel=alarmInstanceOwnItem.getItemList().get(j).getAlarmLevel();
										isSendMessage=alarmInstanceOwnItem.getItemList().get(j).getIsSendMessage();
										isSendMail=alarmInstanceOwnItem.getItemList().get(j).getIsSendMail();
										if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(j).getDelay())){
											delay=StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(j).getDelay());
										}
										if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(j).getRetriggerTime())){
											retriggerTime=StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(j).getRetriggerTime());
										}
										break;
									}
								}
								
								if(commAlarmLevel==0){
									// 1. 尝试从内存中移除
									DeviceAlarmInfo.AlarmInfo removedAlarmInfo = deviceAlarmInfo.getAlarmInfoMap().remove(alarmKey);
									
									// 2. 清理定时器残留
									if(deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)){
										if(!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()){
											deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
										}
										deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
									}
									
									// 3. 更新数据库恢复时间（★ 核心修改：兼容服务重启后第一条数据即为正常的情况）
									try {
										String recoverSql = "update " + alarmTableName + " set recoverytime = to_date('" + acqTime + "','yyyy-mm-dd hh24:mi:ss') " +
												" where deviceid = " + deviceId + 
												" and itemcode = 'commStatusName' " +
												" and recoverytime is null ";
										commonDataService.getBaseDao().updateOrDeleteBySql(recoverSql);
									} catch (Exception e) {
										e.printStackTrace();
									}
								}else{
									//人工消警到期判断
									if (alarmInfo.getSuppressStatus() == 2) {
										if (StringManagerUtils.isNotNull(alarmInfo.getSuppressEndTime())
										        && alarmInfo.getSuppressEndTime().compareTo(acqTime) <= 0) {
										        // ★ 到期：只清内存，不动 hist（保留消警历史供追溯）
										        //   下次正常触发时会 insert 新的 hist 行，旧行的 suppress_* 永久保留
										        alarmInfo.setSuppressStatus(0);
										        alarmInfo.setSuppressReason(null);
										        alarmInfo.setSuppressUser(null);
										        alarmInfo.setSuppressTime(null);
										        alarmInfo.setSuppressIp(null);
										        alarmInfo.setSuppressEndTime(null);
										    }
									}
									
									String alarmStartTime =alarmInfo.getAlarmStartTime();
									long timeDiff = 0;
									if (StringManagerUtils.isNotNull(alarmStartTime)) {
									    timeDiff = StringManagerUtils.getTimeDifference(alarmStartTime, acqTime, "yyyy-MM-dd HH:mm:ss");
									} else {
									    // ★ 关键修复：首次触发时，必定为 true，防止因为时间差为 0 被误判为持续中
									    timeDiff = Long.MAX_VALUE;
									}
									if(delay==0  //没有设置延时
											|| (delay>0 &&  deviceAlarmInfo.getAlarmInfoMap().containsKey(alarmKey)) //设置了延时且已存在报警项       
											){
										if(retriggerTime<=0 || (retriggerTime>0 && timeDiff>=retriggerTime*1000) ){
											alarmInfo.setTriggerAlarm(true);
											alarmInfo.setPendingDelay(false); 
										}else{
											alarmInfo.setTriggerAlarm(false);
											alarmInfo.setPendingDelay(false); 
										}
									}
									
									if(delay>0 && (!existAlarm || deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey))){
									    alarmInfo.setTriggerAlarm(false);
									    pendingDelay = true;
									    alarmInfo.setPendingDelay(true);
									}
									
									if(alarmInfo.getTriggerAlarm()){
										alarmInfo.setAlarmStartTime(acqTime);
									}
									
									
									alarmInfo.setAlarmTime(acqTime);
									alarmInfo.setColumn(column);
									alarmInfo.setTitle("通信状态");
									alarmInfo.setRawTitle("通信状态");
									alarmInfo.setValue((acqOnline.getStatus()?2:0)+"");
									alarmInfo.setRawValue((acqOnline.getStatus()?2:0)+"");
									alarmInfo.setDataType("2");
									alarmInfo.setAlarmLevel(commAlarmLevel);
									alarmInfo.setResolutionMode("3");
									
									alarmInfo.setAlarmInfo(acqOnline.getStatus()?"上线":"离线");
									alarmInfo.setAlarmType(3);
									alarmInfo.setDelay(delay+"");
									alarmInfo.setRetriggerTime(retriggerTime+"");
									alarmInfo.setIsSendMessage(isSendMessage);
									alarmInfo.setIsSendMail(isSendMail);
									
									deviceAlarmInfo.getAlarmInfoMap().put(alarmKey, alarmInfo);
									
									if(StringManagerUtils.stringToInteger(alarmInfo.getDelay())>0){
										if(!existAlarm && !existAlarmTimer){
											deviceAlarmInfo.addTimer(alarmKey, StringManagerUtils.stringToInteger(alarmInfo.getDelay()),alarmInfo,acqTime);
										}
									}else{
										if(deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)){
											if(!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()){
												deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
											}
											deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
										}
									}
								}
								
								if(deviceAlarmInfo.getAlarmInfoMap()==null || deviceAlarmInfo.getAlarmInfoMap().size()==0){
									deviceAlarmInfoMap.remove(deviceInfo.getId());
								}else {
									deviceAlarmInfoMap.put(deviceInfo.getId(), deviceAlarmInfo);
								}
								suppressStatus=alarmInfo.getSuppressStatus();
								if(alarmInfo.getTriggerAlarm()){
									triggerAlarm=true;
									String commAlarmSql="";
									String commRealtimeAlarmSql="";
									String alarmSMSContent=currentTime+":"+deviceName+alarmInfo.getAlarmInfo();
									commAlarmSql="insert into "+alarmTableName+" (deviceid,alarmtime,itemname,alarmtype,alarmvalue,alarminfo,alarmlevel,itemcode)"
											+ "values("+deviceId+",to_date('"+currentTime+"','yyyy-mm-dd hh24:mi:ss'),'通信状态',3,"+(acqOnline.getStatus()?2:0)+",'"+alarmInfo.getAlarmInfo()+"',"+commAlarmLevel+",'commStatusName')";
									commRealtimeAlarmSql="update  tbl_alarminfo_latest t "
											+ " set t.alarmtime=to_date('"+currentTime+"','yyyy-mm-dd hh24:mi:ss'),"
											+ " t.itemname='通信状态',"
											+ " t.alarmvalue= "+(acqOnline.getStatus()?2:0)+","
											+ " t.alarminfo='"+alarmInfo.getAlarmInfo()+"',"
											+ " t.alarmlevel="+commAlarmLevel+","
											+ " t.itemcode='commStatusName'"
											+ " where t.deviceid="+deviceId+" and t.alarmtype=3";

									result=commonDataService.getBaseDao().updateOrDeleteBySql(commAlarmSql);
									result=commonDataService.getBaseDao().updateOrDeleteBySql(commRealtimeAlarmSql);
									if(result==0){
										result=commonDataService.getBaseDao().updateOrDeleteBySql(commAlarmSql.replaceAll(alarmTableName, "tbl_alarminfo_latest"));
									}
									calculateDataService.sendAlarmSMS(deviceName, deviceType+"",deviceTypeName,isSendMessage==1,isSendMail==1,alarmSMSContent,alarmSMSContent);
								}
							}
							
							String currentAlarmSql="select t.deviceid,t.alarminfo from TBL_ACQDATA_LATEST t where t.deviceid="+deviceId;
							List<?> currentAlarmList=commonDataService.findCallSql(currentAlarmSql);
							String deviceAlarmInfo="[]";
							if(currentAlarmList.size()>0){
								Object[] obj=(Object[]) currentAlarmList.get(0);
								deviceAlarmInfo=StringManagerUtils.CLOBObjectToString(obj[1]);
								if(!StringManagerUtils.isNotNull(deviceAlarmInfo)){
									deviceAlarmInfo="[]";
								}
							}
							type = new TypeToken<List<KeyValue>>() {}.getType();
							List<KeyValue> alarmInfoList=gson.fromJson(deviceAlarmInfo, type);
							List<KeyValue> onlyCommalarmInfoList=new ArrayList<>();
							
							int commFirstLevelCount=0,commSecondLevelCount=0,commThirdLevel=0;
							int firstLevelCount=0,secondLevelCount=0,thirdLevel=0;
							
							if(commAlarmLevel>0){
								boolean existCommAlarm=false;
								for(int j=0;j<alarmInfoList.size();j++){
									if("commStatusName".equalsIgnoreCase(alarmInfoList.get(j).getKey())){
										alarmInfoList.get(j).setValue(commAlarmLevel+"");
										existCommAlarm=true;
										break;
									}
								}
								if(!existCommAlarm){
									alarmInfoList.add(new KeyValue("commStatusName",commAlarmLevel+""));
								}
								onlyCommalarmInfoList.add(new KeyValue("commStatusName",commAlarmLevel+""));
								if(commAlarmLevel==100){
									commFirstLevelCount++;
								}else if(commAlarmLevel==200){
									commSecondLevelCount++;
								}else if(commAlarmLevel==200){
									commThirdLevel++;
								}
							}else{
								for(int j=0;j<alarmInfoList.size();j++){
									if("commStatusName".equalsIgnoreCase(alarmInfoList.get(j).getKey())){
										alarmInfoList.remove(j);
										break;
									}
								}
							}
							
							for(int j=0;j<alarmInfoList.size();j++){
								if(StringManagerUtils.stringToInteger(alarmInfoList.get(j).getValue())==100){
									firstLevelCount++;
								}else if(StringManagerUtils.stringToInteger(alarmInfoList.get(j).getValue())==200){
									secondLevelCount++;
								}else if(StringManagerUtils.stringToInteger(alarmInfoList.get(j).getValue())==300){
									thirdLevel++;
								}
							}
							
							String commTime="",commTimeEfficiency="",commRange="";
							
							commRequest="{"
									+ "\"AKString\":\"\","
									+ "\"WellName\":\""+deviceInfo.getDeviceName()+"\","
									+ "\"OffsetHour\":"+Config.getInstance().configFile.getAp().getReport().getOffsetHour()+",";
							if(StringManagerUtils.isNotNull(deviceInfo.getOnLineAcqTime())&&StringManagerUtils.isNotNull(deviceInfo.getOnLineCommRange())){
								commRequest+= "\"Last\":{"
										+ "\"AcqTime\": \""+deviceInfo.getOnLineAcqTime()+"\","
										+ "\"CommStatus\": "+(deviceInfo.getOnLineCommStatus()>0?true:false)+","
										+ "\"CommEfficiency\": {"
										+ "\"Efficiency\": "+deviceInfo.getOnLineCommEff()+","
										+ "\"Time\": "+deviceInfo.getOnLineCommTime()+","
										+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(deviceInfo.getOnLineCommRange())+""
										+ "}"
										+ "},";
							}	
							commRequest+= "\"Current\": {"
									+ "\"AcqTime\":\""+acqTime+"\","
									+ "\"CommStatus\":"+acqOnline.getStatus()+""
									+ "}"
									+ "}";
							CommResponseData commResponseData=CalculateUtils.commCalculate(commRequest);
							
							String updateRealData="update "+realtimeTable+" t set t.acqTime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'), t.CommStatus="+(acqOnline.getStatus()?2:0);
							String updateRealCommRangeClobSql="update "+realtimeTable+" t "
									+ " set t.alarmlevel1="+firstLevelCount+","
									+ " t.alarmlevel2="+secondLevelCount+","
									+ " t.alarmlevel3="+thirdLevel+","
									+ " t.alarminfo=?,t.commrange=?";
							
							String insertHistColumns="deviceid,acqTime,CommStatus,runStatus,runTimeEfficiency,runTime";
							String insertHistValue=deviceId+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),"+(acqOnline.getStatus()?2:0)+",null,null,null";
							String insertHistSql="";
							
							String updateHistCommRangeClobSql="update "+historyTable+" t "
									+ " set t.alarmlevel1="+commFirstLevelCount+","
									+ " t.alarmlevel2="+commSecondLevelCount+","
									+ " t.alarmlevel3="+commThirdLevel+","
									+ " t.alarminfo=?,t.commrange=?";
							List<String> clobCont=new ArrayList<String>();
							List<String> historyClobCont=new ArrayList<String>();
							clobCont.add(new Gson().toJson(alarmInfoList));
							historyClobCont.add(new Gson().toJson(onlyCommalarmInfoList));
							
							if(commResponseData!=null&&commResponseData.getResultStatus()==1){
								commTime=commResponseData.getCurrent().getCommEfficiency().getTime()+"";
								commTimeEfficiency=commResponseData.getCurrent().getCommEfficiency().getEfficiency()*timeEfficiencyZoom+"";
								commRange=commResponseData.getCurrent().getCommEfficiency().getRangeString();
								updateRealData+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
										+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
								
								insertHistColumns+=",commTimeEfficiency,commTime";
								insertHistValue+=","+commResponseData.getCurrent().getCommEfficiency().getEfficiency()+","+commResponseData.getCurrent().getCommEfficiency().getTime();
								
								clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
								historyClobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							}else{
								clobCont.add("");
								historyClobCont.add("");
							}
							updateRealData+=" where t.deviceId= "+deviceId;
							updateRealCommRangeClobSql+=" where t.deviceId= "+deviceId;
							insertHistSql="insert into "+historyTable+"("+insertHistColumns+")values("+insertHistValue+")";
							
							updateHistCommRangeClobSql+=" where t.deviceId= "+deviceId+" and t.acqtime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
							
							result=commonDataService.getBaseDao().updateOrDeleteBySql(updateRealData);
							if(result==0){
								result=commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql.replaceAll(historyTable, realtimeTable));
							}
							result=commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql);
							if(commResponseData!=null&&commResponseData.getResultStatus()==1){
								result=commonDataService.getBaseDao().executeSqlUpdateClob(updateRealCommRangeClobSql,clobCont);
								result=commonDataService.getBaseDao().executeSqlUpdateClob(updateHistCommRangeClobSql,historyClobCont);
							}
							
							
							if(deviceInfo!=null){
								deviceInfo.setOnLineCommStatus(acqOnline.getStatus()?2:0);
								
								RealtimeTotalInfo realtimeTotalInfo=MemoryDataManagerTask.getDeviceRealtimeTotalDataById(deviceInfo.getId()+"");
								if(realtimeTotalInfo==null){
									realtimeTotalInfo=new RealtimeTotalInfo();
									realtimeTotalInfo.setDeviceId(deviceInfo.getId());
									realtimeTotalInfo.setDeviceName(deviceInfo.getDeviceName());
									
									realtimeTotalInfo.setAcqTime(deviceInfo.getAcqTime());
									realtimeTotalInfo.setOnLineAcqTime(deviceInfo.getOnLineAcqTime());
									realtimeTotalInfo.setCommStatus(deviceInfo.getCommStatus());
									realtimeTotalInfo.setCommTime(deviceInfo.getCommTime());
									realtimeTotalInfo.setCommEff(deviceInfo.getCommEff());
									realtimeTotalInfo.setCommRange(deviceInfo.getCommRange());
									realtimeTotalInfo.setOnLineCommStatus(deviceInfo.getOnLineCommStatus());
									realtimeTotalInfo.setOnLineCommTime(deviceInfo.getOnLineCommTime());
									realtimeTotalInfo.setOnLineCommEff(deviceInfo.getOnLineCommEff());
									realtimeTotalInfo.setOnLineCommRange(deviceInfo.getOnLineCommRange());
									realtimeTotalInfo.setRunStatus(deviceInfo.getRunStatus());
									realtimeTotalInfo.setRunTime(deviceInfo.getRunTime());
									realtimeTotalInfo.setRunEff(deviceInfo.getRunEff());
									realtimeTotalInfo.setRunRange(deviceInfo.getRunRange());
									
									realtimeTotalInfo.setTotalItemMap(new HashMap<>());
								}
								
								if(commResponseData!=null && commResponseData.getResultStatus()==1){
									deviceInfo.setOnLineAcqTime(acqTime);
									deviceInfo.setOnLineCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
									deviceInfo.setOnLineCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
									deviceInfo.setOnLineCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
									realtimeTotalInfo.setOnLineAcqTime(acqTime);
									realtimeTotalInfo.setOnLineCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
									realtimeTotalInfo.setOnLineCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
									realtimeTotalInfo.setOnLineCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
								}
								MemoryDataManagerTask.updateDeviceInfo(deviceInfo);
								MemoryDataManagerTask.updateDeviceRealtimeTotalData(realtimeTotalInfo);
							}
							String efficiencyStr=StringManagerUtils.dataAccuracyConversion(commTimeEfficiency,2);
							
							
							
							for (String websocketClientUserId:websocketClientUserLanguageMap.keySet()) {
								String loginUserLanguage=websocketClientUserLanguageMap.get(websocketClientUserId);
								String websocketClientUser="";
								String[] clientInfo=websocketClientUserId.split("_");
								if(clientInfo!=null && clientInfo.length==3){
									websocketClientUser=clientInfo[1];
					            }
								UserInfo userInfo=MemoryDataManagerTask.getUserInfoByNo(websocketClientUser);
								if(userInfo!=null && StringManagerUtils.existOrNot(userInfo.getOrgChildrenNode(), deviceInfo.getOrgId()) && StringManagerUtils.existOrNot(userInfo.getDeviceTypeChildrenNode(), deviceInfo.getDeviceType())){
									if(!StringManagerUtils.isNotNull(loginUserLanguage)){
										loginUserLanguage=userInfo.getLanguageName();
									}
									Map<String,String> languageResourceMap=MemoryDataManagerTask.getLanguageResource(loginUserLanguage);
									
									
									webSocketSendData = new StringBuffer();
									webSocketSendData.append("{\"functionCode\":\""+functionCode+"\",");
									webSocketSendData.append("\"deviceName\":\""+deviceName+"\",");
									webSocketSendData.append("\"deviceId\":"+deviceId+",");
									webSocketSendData.append("\"orgId\":"+orgId+",");
									webSocketSendData.append("\"deviceType\":"+deviceType+",");
									webSocketSendData.append("\"acqTime\":\""+currentTime+"\",");
									webSocketSendData.append("\"commStatus\":"+(acqOnline.getStatus()?2:0)+",");
									webSocketSendData.append("\"commStatusName\":\""+(acqOnline.getStatus()?languageResourceMap.get("goOnline"):languageResourceMap.get("offline"))+"\",");
									webSocketSendData.append("\"commTime\":\""+commTime+"\",");
									webSocketSendData.append("\"commTimeEfficiency\":\""+efficiencyStr+"\",");
									webSocketSendData.append("\"commRange\":\""+commRange+"\",");
									webSocketSendData.append("\"suppressStatus\":"+suppressStatus+",");
									webSocketSendData.append("\"triggerAlarm\":"+triggerAlarm+",");
									webSocketSendData.append("\"pendingDelay\":"+pendingDelay+","); 
									webSocketSendData.append("\"commAlarmLevel\":"+(commAlarmLevel));
									webSocketSendData.append("}");
									
									infoHandler().sendMessageToUserId(websocketClientUserId, webSocketSendData.toString());
								}
							}
						}
					}
				}else{
					json = "{\"success\":true,\"flag\":false}";
				}
				response.setContentType("application/json;charset=utf-8");
				response.setHeader("Cache-Control", "no-cache");
				pw = response.getWriter();
				pw.print(json);
				pw.flush();
			}
		} catch (Exception e1) {
			e1.printStackTrace();
		} finally{
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			if(pw!=null){
				pw.close();
			}
		}
		return null;
	}
	
	@RequestMapping("/acq/ipport/online")
	public String IPPortAcqOnlineData() {
		ServletInputStream ss=null;
		Gson gson=new Gson();
		AlarmInstanceOwnItem alarmInstanceOwnItem=null;
		PrintWriter pw=null;
		String json = "{\"success\":true,\"flag\":true}";
		try {
			if(EquipmentDriverServerTask.initFinished){
				String loginLanguage=Config.getInstance().configFile.getAp().getOthers().getLoginLanguage();
				Map<String,String> websocketClientUserLanguageMap=new HashMap<>();
				for (WebSocketByJavax item : WebSocketByJavax.clients.values()) {
					websocketClientUserLanguageMap.put(item.userId, item.loginUserLanguage);
		        }
				int timeEfficiencyUnitType=Config.getInstance().configFile.getAp().getOthers().getTimeEfficiencyUnit();
				int timeEfficiencyZoom=1;
				if(timeEfficiencyUnitType==2){
					timeEfficiencyZoom=100;
				}
				ss = request.getInputStream();
				StringBuffer webSocketSendData = new StringBuffer();
				String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
				StringManagerUtils.printLog("接收到ad推送online数据："+data,0);
				java.lang.reflect.Type type = new TypeToken<AcqOnline>() {}.getType();
				AcqOnline acqOnline=gson.fromJson(data, type);
				String acqTime=StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss");
				if(acqOnline!=null){
					List<DeviceInfo> deviceInfoList=new ArrayList<DeviceInfo>();
					int deviceType=0;
					String deviceTypeName="";
					int deviceId=0;
					String deviceName="";
					int orgId=0;
					String currentTime=StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss");
					List<DeviceInfo> deviceList=MemoryDataManagerTask.getDeviceInfo();
					for(int i=0;i<deviceList.size();i++){
						DeviceInfo memDeviceInfo=deviceList.get(i);
						if(acqOnline.getIPPort().equalsIgnoreCase(memDeviceInfo.getIpPort()) && StringManagerUtils.isNotNull(memDeviceInfo.getSlave()) && memDeviceInfo.getStatus()==1){
							if(acqOnline.getSlave()>0){
								if(acqOnline.getSlave()==StringManagerUtils.stringToInteger(memDeviceInfo.getSlave())){
									deviceInfoList.add(memDeviceInfo);
								}
							}else{
								deviceInfoList.add(memDeviceInfo);
							}
						}
					}
					
					if(deviceInfoList.size()>0 ){
						String realtimeTable="";
						String historyTable="";
						
						String functionCode="deviceRealTimeMonitoringStatusData";
						String alarmTableName="tbl_alarminfo_hist";
						String commRequest="";
						
						for(int i=0;i<deviceInfoList.size();i++){
							//抽油机
							DeviceInfo deviceInfo=deviceInfoList.get(i);
							
							deviceType=deviceInfo.getDeviceType();
							
							if("zh_CN".equalsIgnoreCase(loginLanguage)){
								deviceTypeName=deviceInfo.getDeviceTypeName_zh_CN();
							}else if("en".equalsIgnoreCase(loginLanguage)){
								deviceTypeName=deviceInfo.getDeviceTypeName_en();
							}else if("ru".equalsIgnoreCase(loginLanguage)){
								deviceTypeName=deviceInfo.getDeviceTypeName_ru();
							}
							
							deviceId=deviceInfo.getId();
							deviceName=deviceInfo.getDeviceName();
							orgId=deviceInfo.getOrgId();
							
							alarmTableName="tbl_alarminfo_hist";
							realtimeTable="tbl_acqdata_latest";
							historyTable="tbl_acqdata_hist";
							functionCode="deviceRealTimeMonitoringStatusData";
							int result=0;
							
							//通信报警判断
							alarmInstanceOwnItem=MemoryDataManagerTask.getAlarmInstanceOwnItemByCode(deviceInfo.getAlarmInstanceCode());
							int commAlarmLevel=0;
							boolean triggerAlarm=false;
							int suppressStatus=0;
							boolean pendingDelay=false; 
							if(alarmInstanceOwnItem!=null){
								String column="commStatusName";
								Map<Integer, DeviceAlarmInfo> deviceAlarmInfoMap=DeviceAlarmInfoMap.getDeviceAlarmInfoMap();
								DeviceAlarmInfo deviceAlarmInfo=null;
								if(deviceAlarmInfoMap!=null){
									deviceAlarmInfo=deviceAlarmInfoMap.get(deviceInfo.getId());
								}
								if(deviceAlarmInfo==null){
									deviceAlarmInfo=new DeviceAlarmInfo();
									deviceAlarmInfo.setDeviceId(deviceInfo.getId());
									deviceAlarmInfo.setDeviceName(deviceInfo.getDeviceName());
									deviceAlarmInfo.setDeviceType(deviceInfo.getDeviceType());
									deviceAlarmInfo.setDeviceTypeName_zh_CN(deviceInfo.getDeviceTypeName_zh_CN());
									deviceAlarmInfo.setDeviceTypeName_en(deviceInfo.getDeviceTypeName_en());
									deviceAlarmInfo.setDeviceTypeName_ru(deviceInfo.getDeviceTypeName_ru());
								}
								
								if(deviceAlarmInfo.getAlarmInfoMap()==null){
									deviceAlarmInfo.setAlarmInfoMap(new HashMap<String,AlarmInfo>());
								}
								if(deviceAlarmInfo.getAlarmInfoTimerMap()==null){
									deviceAlarmInfo.setAlarmInfoTimerMap(new HashMap<String,ScheduledExecutorService>());
								}
								String alarmKey=deviceInfo.getId()+"_"+column+"_"+(acqOnline.getStatus()?2:0);
								boolean existAlarm=deviceAlarmInfo.getAlarmInfoMap().containsKey(alarmKey);
								boolean existAlarmTimer=deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey);
								DeviceAlarmInfo.AlarmInfo alarmInfo=null;
								if(existAlarm){
									alarmInfo=deviceAlarmInfo.getAlarmInfoMap().get(alarmKey);
								}else{
									alarmInfo=new DeviceAlarmInfo.AlarmInfo();
								}
								int isSendMessage=0,isSendMail=0,retriggerTime=0,delay=0;;
								for(int j=0;j<alarmInstanceOwnItem.getItemList().size();j++){
									if(alarmInstanceOwnItem.getItemList().get(j).getType()==3 
											&& alarmInstanceOwnItem.getItemList().get(j).getAlarmSign()==1
											&& alarmInstanceOwnItem.getItemList().get(j).getAlarmLevel()>0 
											&& (acqOnline.getStatus()?2:0)==alarmInstanceOwnItem.getItemList().get(j).getValue()
											){
										commAlarmLevel=alarmInstanceOwnItem.getItemList().get(j).getAlarmLevel();
										isSendMessage=alarmInstanceOwnItem.getItemList().get(j).getIsSendMessage();
										isSendMail=alarmInstanceOwnItem.getItemList().get(j).getIsSendMail();
										if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(j).getDelay())){
											delay=StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(j).getDelay());
										}
										if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(j).getRetriggerTime())){
											retriggerTime=StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(j).getRetriggerTime());
										}
										break;
									}
								}
								
								if(commAlarmLevel==0){
									// 1. 尝试从内存中移除
									DeviceAlarmInfo.AlarmInfo removedAlarmInfo = deviceAlarmInfo.getAlarmInfoMap().remove(alarmKey);
									// 2. 清理定时器残留
									if(deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)){
										if(!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()){
											deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
										}
										deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
									}
									
									// 3. 更新数据库恢复时间（★ 核心修改：兼容服务重启后第一条数据即为正常的情况）
									try {
										String recoverSql = "update " + alarmTableName + " set recoverytime = to_date('" + acqTime + "','yyyy-mm-dd hh24:mi:ss') " +
												" where deviceid = " + deviceId + 
												" and itemcode = 'commStatusName' " +
												" and recoverytime is null ";
										commonDataService.getBaseDao().updateOrDeleteBySql(recoverSql);
									} catch (Exception e) {
										e.printStackTrace();
									}
								
								}else{
									//人工消警到期判断
									if (alarmInfo.getSuppressStatus() == 2) {
										if (StringManagerUtils.isNotNull(alarmInfo.getSuppressEndTime())
										        && alarmInfo.getSuppressEndTime().compareTo(acqTime) <= 0) {
										        // ★ 到期：只清内存，不动 hist（保留消警历史供追溯）
										        //   下次正常触发时会 insert 新的 hist 行，旧行的 suppress_* 永久保留
										        alarmInfo.setSuppressStatus(0);
										        alarmInfo.setSuppressReason(null);
										        alarmInfo.setSuppressUser(null);
										        alarmInfo.setSuppressTime(null);
										        alarmInfo.setSuppressIp(null);
										        alarmInfo.setSuppressEndTime(null);
										    }
									}
									
									String alarmStartTime =alarmInfo.getAlarmStartTime();
									long timeDiff = 0;
									if (StringManagerUtils.isNotNull(alarmStartTime)) {
									    timeDiff = StringManagerUtils.getTimeDifference(alarmStartTime, acqTime, "yyyy-MM-dd HH:mm:ss");
									} else {
									    // ★ 关键修复：首次触发时，必定为 true，防止因为时间差为 0 被误判为持续中
									    timeDiff = Long.MAX_VALUE;
									}
									if(delay==0  //没有设置延时
											|| (delay>0 &&  deviceAlarmInfo.getAlarmInfoMap().containsKey(alarmKey)) //设置了延时且已存在报警项       
											){
										if(retriggerTime<=0 || (retriggerTime>0 && timeDiff>=retriggerTime*1000) ){
											alarmInfo.setTriggerAlarm(true);
											alarmInfo.setPendingDelay(false);
										}else{
											alarmInfo.setTriggerAlarm(false);
											alarmInfo.setPendingDelay(false);
										}
									}
									
									
									if(delay>0 && (!existAlarm || deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey))){
									    alarmInfo.setTriggerAlarm(false);
									    pendingDelay = true;
									    alarmInfo.setPendingDelay(true);
									}
									
									if(alarmInfo.getTriggerAlarm()){
										alarmInfo.setAlarmStartTime(acqTime);
									}
									
									
									alarmInfo.setAlarmTime(acqTime);
									alarmInfo.setColumn(column);
									alarmInfo.setTitle("通信状态");
									alarmInfo.setRawTitle("通信状态");
									alarmInfo.setValue((acqOnline.getStatus()?2:0)+"");
									alarmInfo.setRawValue((acqOnline.getStatus()?2:0)+"");
									alarmInfo.setDataType("2");
									alarmInfo.setAlarmLevel(commAlarmLevel);
									alarmInfo.setResolutionMode("3");
									
									alarmInfo.setAlarmInfo(acqOnline.getStatus()?"上线":"离线");
									alarmInfo.setAlarmType(3);
									alarmInfo.setDelay(delay+"");
									alarmInfo.setRetriggerTime(retriggerTime+"");
									alarmInfo.setIsSendMessage(isSendMessage);
									alarmInfo.setIsSendMail(isSendMail);
									
									deviceAlarmInfo.getAlarmInfoMap().put(alarmKey, alarmInfo);
									
									if(StringManagerUtils.stringToInteger(alarmInfo.getDelay())>0){
										if(!existAlarm && !existAlarmTimer){
											deviceAlarmInfo.addTimer(alarmKey, StringManagerUtils.stringToInteger(alarmInfo.getDelay()),alarmInfo,acqTime);
										}
									}else{
										if(deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)){
											if(!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()){
												deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
											}
											deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
										}
									}
								}
								
								if(deviceAlarmInfo.getAlarmInfoMap()==null || deviceAlarmInfo.getAlarmInfoMap().size()==0){
									deviceAlarmInfoMap.remove(deviceInfo.getId());
								}else {
									deviceAlarmInfoMap.put(deviceInfo.getId(), deviceAlarmInfo);
								}
								
								suppressStatus=alarmInfo.getSuppressStatus(); 
								if(alarmInfo.getTriggerAlarm()){
									triggerAlarm=true;
									String commAlarmSql="";
									String commRealtimeAlarmSql="";
									String alarmSMSContent=currentTime+":"+deviceName+alarmInfo.getAlarmInfo();
									commAlarmSql="insert into "+alarmTableName+" (deviceid,alarmtime,itemname,alarmtype,alarmvalue,alarminfo,alarmlevel,itemcode)"
											+ "values("+deviceId+",to_date('"+currentTime+"','yyyy-mm-dd hh24:mi:ss'),'通信状态',3,"+(acqOnline.getStatus()?2:0)+",'"+alarmInfo.getAlarmInfo()+"',"+commAlarmLevel+",'commStatusName')";
									commRealtimeAlarmSql="update  tbl_alarminfo_latest t "
											+ " set t.alarmtime=to_date('"+currentTime+"','yyyy-mm-dd hh24:mi:ss'),"
											+ " t.itemname='通信状态',"
											+ " t.alarmvalue= "+(acqOnline.getStatus()?2:0)+","
											+ " t.alarminfo='"+alarmInfo.getAlarmInfo()+"',"
											+ " t.alarmlevel="+commAlarmLevel+","
											+ " t.itemcode='commStatusName'"
											+ " where t.deviceid="+deviceId+" and t.alarmtype=3";

									result=commonDataService.getBaseDao().updateOrDeleteBySql(commAlarmSql);
									result=commonDataService.getBaseDao().updateOrDeleteBySql(commRealtimeAlarmSql);
									if(result==0){
										result=commonDataService.getBaseDao().updateOrDeleteBySql(commAlarmSql.replaceAll(alarmTableName, "tbl_alarminfo_latest"));
									}
									calculateDataService.sendAlarmSMS(deviceName, deviceType+"",deviceTypeName,isSendMessage==1,isSendMail==1,alarmSMSContent,alarmSMSContent);
								}
							}
							
							String currentAlarmSql="select t.deviceid,t.alarminfo from TBL_ACQDATA_LATEST t where t.deviceid="+deviceId;
							List<?> currentAlarmList=commonDataService.findCallSql(currentAlarmSql);
							String deviceAlarmInfo="[]";
							if(currentAlarmList.size()>0){
								Object[] obj=(Object[]) currentAlarmList.get(0);
								deviceAlarmInfo=StringManagerUtils.CLOBObjectToString(obj[1]);
								if(!StringManagerUtils.isNotNull(deviceAlarmInfo)){
									deviceAlarmInfo="[]";
								}
							}
							type = new TypeToken<List<KeyValue>>() {}.getType();
							List<KeyValue> alarmInfoList=gson.fromJson(deviceAlarmInfo, type);
							List<KeyValue> onlyCommalarmInfoList=new ArrayList<>();
							
							int commFirstLevelCount=0,commSecondLevelCount=0,commThirdLevel=0;
							int firstLevelCount=0,secondLevelCount=0,thirdLevel=0;
							
							if(commAlarmLevel>0){
								boolean existCommAlarm=false;
								for(int j=0;j<alarmInfoList.size();j++){
									if("commStatusName".equalsIgnoreCase(alarmInfoList.get(j).getKey())){
										alarmInfoList.get(j).setValue(commAlarmLevel+"");
										existCommAlarm=true;
										break;
									}
								}
								if(!existCommAlarm){
									alarmInfoList.add(new KeyValue("commStatusName",commAlarmLevel+""));
								}
								onlyCommalarmInfoList.add(new KeyValue("commStatusName",commAlarmLevel+""));
								if(commAlarmLevel==100){
									commFirstLevelCount++;
								}else if(commAlarmLevel==200){
									commSecondLevelCount++;
								}else if(commAlarmLevel==200){
									commThirdLevel++;
								}
							}else{
								for(int j=0;j<alarmInfoList.size();j++){
									if("commStatusName".equalsIgnoreCase(alarmInfoList.get(j).getKey())){
										alarmInfoList.remove(j);
										break;
									}
								}
							}
							
							for(int j=0;j<alarmInfoList.size();j++){
								if(StringManagerUtils.stringToInteger(alarmInfoList.get(j).getValue())==100){
									firstLevelCount++;
								}else if(StringManagerUtils.stringToInteger(alarmInfoList.get(j).getValue())==200){
									secondLevelCount++;
								}else if(StringManagerUtils.stringToInteger(alarmInfoList.get(j).getValue())==300){
									thirdLevel++;
								}
							}


							
							
							
							String commTime="",commTimeEfficiency="",commRange="";
							
							commRequest="{"
									+ "\"AKString\":\"\","
									+ "\"WellName\":\""+deviceInfo.getDeviceName()+"\","
									+ "\"OffsetHour\":"+Config.getInstance().configFile.getAp().getReport().getOffsetHour()+",";
							if(StringManagerUtils.isNotNull(deviceInfo.getOnLineAcqTime())&&StringManagerUtils.isNotNull(deviceInfo.getOnLineCommRange())){
								commRequest+= "\"Last\":{"
										+ "\"AcqTime\": \""+deviceInfo.getOnLineAcqTime()+"\","
										+ "\"CommStatus\": "+(deviceInfo.getOnLineCommStatus()>0?true:false)+","
										+ "\"CommEfficiency\": {"
										+ "\"Efficiency\": "+deviceInfo.getOnLineCommEff()+","
										+ "\"Time\": "+deviceInfo.getOnLineCommTime()+","
										+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(deviceInfo.getOnLineCommRange())+""
										+ "}"
										+ "},";
							}	
							commRequest+= "\"Current\": {"
									+ "\"AcqTime\":\""+acqTime+"\","
									+ "\"CommStatus\":"+acqOnline.getStatus()+""
									+ "}"
									+ "}";
							CommResponseData commResponseData=CalculateUtils.commCalculate(commRequest);
							
							String updateRealData="update "+realtimeTable+" t set t.acqTime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'), t.CommStatus="+(acqOnline.getStatus()?2:0);
							String updateRealCommRangeClobSql="update "+realtimeTable+" t "
									+ " set t.alarmlevel1="+firstLevelCount+","
									+ " t.alarmlevel2="+secondLevelCount+","
									+ " t.alarmlevel3="+thirdLevel+","
									+ " t.alarminfo=?,t.commrange=?";
							
							String insertHistColumns="deviceid,acqTime,CommStatus,runStatus,runTimeEfficiency,runTime";
							String insertHistValue=deviceId+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),"+(acqOnline.getStatus()?2:0)+",null,null,null";
							String insertHistSql="";
							
							String updateHistCommRangeClobSql="update "+historyTable+" t "
									+ " set t.alarmlevel1="+commFirstLevelCount+","
									+ " t.alarmlevel2="+commSecondLevelCount+","
									+ " t.alarmlevel3="+commThirdLevel+","
									+ " t.alarminfo=?,t.commrange=?";
							List<String> clobCont=new ArrayList<String>();
							List<String> historyClobCont=new ArrayList<String>();
							clobCont.add(new Gson().toJson(alarmInfoList));
							historyClobCont.add(new Gson().toJson(onlyCommalarmInfoList));
							
							if(commResponseData!=null&&commResponseData.getResultStatus()==1){
								commTime=commResponseData.getCurrent().getCommEfficiency().getTime()+"";
								commTimeEfficiency=commResponseData.getCurrent().getCommEfficiency().getEfficiency()*timeEfficiencyZoom+"";
								commRange=commResponseData.getCurrent().getCommEfficiency().getRangeString();
								updateRealData+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
										+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
								
								insertHistColumns+=",commTimeEfficiency,commTime";
								insertHistValue+=","+commResponseData.getCurrent().getCommEfficiency().getEfficiency()+","+commResponseData.getCurrent().getCommEfficiency().getTime();
								
								clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
								historyClobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							}else{
								clobCont.add("");
								historyClobCont.add("");
							}
							updateRealData+=" where t.deviceId= "+deviceId;
							updateRealCommRangeClobSql+=" where t.deviceId= "+deviceId;
							insertHistSql="insert into "+historyTable+"("+insertHistColumns+")values("+insertHistValue+")";
							
							updateHistCommRangeClobSql+=" where t.deviceId= "+deviceId+" and t.acqtime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
							
							result=commonDataService.getBaseDao().updateOrDeleteBySql(updateRealData);
							if(result==0){
								result=commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql.replaceAll(historyTable, realtimeTable));
							}
							result=commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql);
							if(commResponseData!=null&&commResponseData.getResultStatus()==1){
								result=commonDataService.getBaseDao().executeSqlUpdateClob(updateRealCommRangeClobSql,clobCont);
								result=commonDataService.getBaseDao().executeSqlUpdateClob(updateHistCommRangeClobSql,historyClobCont);
							}
							
							
							if(deviceInfo!=null){
								deviceInfo.setOnLineCommStatus(acqOnline.getStatus()?2:0);
								
								RealtimeTotalInfo realtimeTotalInfo=MemoryDataManagerTask.getDeviceRealtimeTotalDataById(deviceInfo.getId()+"");
								if(realtimeTotalInfo==null){
									realtimeTotalInfo=new RealtimeTotalInfo();
									realtimeTotalInfo.setDeviceId(deviceInfo.getId());
									realtimeTotalInfo.setDeviceName(deviceInfo.getDeviceName());
									
									realtimeTotalInfo.setAcqTime(deviceInfo.getAcqTime());
									realtimeTotalInfo.setOnLineAcqTime(deviceInfo.getOnLineAcqTime());
									realtimeTotalInfo.setCommStatus(deviceInfo.getCommStatus());
									realtimeTotalInfo.setCommTime(deviceInfo.getCommTime());
									realtimeTotalInfo.setCommEff(deviceInfo.getCommEff());
									realtimeTotalInfo.setCommRange(deviceInfo.getCommRange());
									realtimeTotalInfo.setOnLineCommStatus(deviceInfo.getOnLineCommStatus());
									realtimeTotalInfo.setOnLineCommTime(deviceInfo.getOnLineCommTime());
									realtimeTotalInfo.setOnLineCommEff(deviceInfo.getOnLineCommEff());
									realtimeTotalInfo.setOnLineCommRange(deviceInfo.getOnLineCommRange());
									realtimeTotalInfo.setRunStatus(deviceInfo.getRunStatus());
									realtimeTotalInfo.setRunTime(deviceInfo.getRunTime());
									realtimeTotalInfo.setRunEff(deviceInfo.getRunEff());
									realtimeTotalInfo.setRunRange(deviceInfo.getRunRange());
									
									realtimeTotalInfo.setTotalItemMap(new HashMap<>());
								}
								
								if(commResponseData!=null && commResponseData.getResultStatus()==1){
									deviceInfo.setOnLineAcqTime(acqTime);
									deviceInfo.setOnLineCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
									deviceInfo.setOnLineCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
									deviceInfo.setOnLineCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
									realtimeTotalInfo.setOnLineAcqTime(acqTime);
									realtimeTotalInfo.setOnLineCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
									realtimeTotalInfo.setOnLineCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
									realtimeTotalInfo.setOnLineCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
								}
								MemoryDataManagerTask.updateDeviceInfo(deviceInfo);
								MemoryDataManagerTask.updateDeviceRealtimeTotalData(realtimeTotalInfo);
							}
							String efficiencyStr=StringManagerUtils.dataAccuracyConversion(commTimeEfficiency,2);
							
							
							
							for (String websocketClientUserId:websocketClientUserLanguageMap.keySet()) {
								String loginUserLanguage=websocketClientUserLanguageMap.get(websocketClientUserId);
								String websocketClientUser="";
								String[] clientInfo=websocketClientUserId.split("_");
								if(clientInfo!=null && clientInfo.length==3){
									websocketClientUser=clientInfo[1];
					            }
								UserInfo userInfo=MemoryDataManagerTask.getUserInfoByNo(websocketClientUser);
								if(userInfo!=null && StringManagerUtils.existOrNot(userInfo.getOrgChildrenNode(), deviceInfo.getOrgId()) && StringManagerUtils.existOrNot(userInfo.getDeviceTypeChildrenNode(), deviceInfo.getDeviceType())){
									if(!StringManagerUtils.isNotNull(loginUserLanguage)){
										loginUserLanguage=userInfo.getLanguageName();
									}
									Map<String,String> languageResourceMap=MemoryDataManagerTask.getLanguageResource(loginUserLanguage);
									
									webSocketSendData = new StringBuffer();
									webSocketSendData.append("{\"functionCode\":\""+functionCode+"\",");
									webSocketSendData.append("\"deviceName\":\""+deviceName+"\",");
									webSocketSendData.append("\"deviceId\":"+deviceId+",");
									webSocketSendData.append("\"orgId\":"+orgId+",");
									webSocketSendData.append("\"deviceType\":"+deviceType+",");
									webSocketSendData.append("\"acqTime\":\""+currentTime+"\",");
									webSocketSendData.append("\"commStatus\":"+(acqOnline.getStatus()?2:0)+",");
									webSocketSendData.append("\"commStatusName\":\""+(acqOnline.getStatus()?languageResourceMap.get("goOnline"):languageResourceMap.get("offline"))+"\",");
									webSocketSendData.append("\"commTime\":\""+commTime+"\",");
									webSocketSendData.append("\"commTimeEfficiency\":\""+efficiencyStr+"\",");
									webSocketSendData.append("\"commRange\":\""+commRange+"\",");
									webSocketSendData.append("\"suppressStatus\":"+suppressStatus+","); 
									webSocketSendData.append("\"triggerAlarm\":"+triggerAlarm+",");
									webSocketSendData.append("\"pendingDelay\":"+pendingDelay+",");
									webSocketSendData.append("\"commAlarmLevel\":"+(commAlarmLevel));
									webSocketSendData.append("}");
									
									infoHandler().sendMessageToUserId(websocketClientUserId, webSocketSendData.toString());
								}
							}
						}
					}
				}else{
					json = "{\"success\":true,\"flag\":false}";
				}
				
				response.setContentType("application/json;charset=utf-8");
				response.setHeader("Cache-Control", "no-cache");
				pw = response.getWriter();
				pw.print(json);
				pw.flush();
			}
		} catch (Exception e1) {
			e1.printStackTrace();
		} finally{
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			if(pw!=null){
				pw.close();
			}
		}
		return null;
	}
	
	@RequestMapping(path={"/acq/id/group","/acq/group"})
	public String AcqGroupData(){
		CounterUtils.incr();
		ServletInputStream ss=null;
		String json = "{\"success\":true,\"flag\":true}";
		PrintWriter pw=null;
		try {
			if(EquipmentDriverServerTask.initFinished){
				ss = request.getInputStream();
				String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
				StringManagerUtils.printLog(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"接收到ad推送group数据："+data,0);

//				Gson gson=new Gson();
//				java.lang.reflect.Type type = new TypeToken<AcqGroup>() {}.getType();
//				AcqGroup acqGroup=gson.fromJson(data, type);
				
				Gson gson = new GsonBuilder()
					    .registerTypeAdapter(AcqGroup.class, new AcqGroupDeserializer())
					    .create();

					AcqGroup acqGroup = gson.fromJson(data, AcqGroup.class);
				
				
				if(acqGroup!=null){
					if(acqGroup.getHighLowByte()==null){
						acqGroup.setHighLowByte(new ArrayList<>());
						for(int i=0;i<acqGroup.getAddr().size();i++){
							acqGroup.getHighLowByte().add("");
						}
					}
					DeviceInfo deviceInfo=MemoryDataManagerTask.getDeviceInfo(acqGroup.getID(), acqGroup.getSlave());
					if(deviceInfo!=null){
						long t1=System.nanoTime();
						this.DataProcessing(deviceInfo,acqGroup,data);
						long t2=System.nanoTime();
						printDenugInfo(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+":"+deviceInfo.getDeviceName()+"采集组数据处理耗时:"+StringManagerUtils.getTimeDiff(t1, t2));
					}else{
						StringManagerUtils.printLog(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"接收到ad推送group数据无对应设备："+acqGroup.getID()+","+acqGroup.getSlave(),0);
					}
				}else{
					json = "{\"success\":true,\"flag\":false}";
				}
				response.setContentType("application/json;charset=utf-8");
				response.setHeader("Cache-Control", "no-cache");
				pw = response.getWriter();
				pw.print(json);
				pw.flush();
			}
		} catch (Exception e1) {
			e1.printStackTrace();
		} finally{
			CounterUtils.decr();
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			if(pw!=null){
				pw.close();
			}
		}
		return null;
	}
	
	@RequestMapping("/acq/ipport/group")
	public String IPPortAcqGroupData(){
		CounterUtils.incr();
		ServletInputStream ss=null;
		String json = "{\"success\":true,\"flag\":true}";
		PrintWriter pw=null;
		try {
			if(EquipmentDriverServerTask.initFinished){
				ss = request.getInputStream();
				Gson gson=new Gson();
				String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
				StringManagerUtils.printLog(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"接收到ad推送group数据："+data,0);
				java.lang.reflect.Type type = new TypeToken<AcqGroup>() {}.getType();
				AcqGroup acqGroup=gson.fromJson(data, type);
				if(acqGroup!=null){
					if(acqGroup.getHighLowByte()==null){
						acqGroup.setHighLowByte(new ArrayList<>());
						for(int i=0;i<acqGroup.getAddr().size();i++){
							acqGroup.getHighLowByte().add("");
						}
					}
					DeviceInfo deviceInfo=MemoryDataManagerTask.getDeviceInfoByIPPort(acqGroup.getIPPort(), acqGroup.getSlave());
					if(deviceInfo!=null){
						long t1=System.nanoTime();
						this.DataProcessing(deviceInfo,acqGroup,data);
						long t2=System.nanoTime();
						printDenugInfo(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+":"+deviceInfo.getDeviceName()+"采集组数据处理耗时:"+StringManagerUtils.getTimeDiff(t1, t2));
					}else{
						StringManagerUtils.printLog(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"接收到ad推送group数据无对应设备："+acqGroup.getIPPort()+","+acqGroup.getSlave(),0);
					}
				}else{
					json = "{\"success\":true,\"flag\":false}";
				}
				response.setContentType("application/json;charset=utf-8");
				response.setHeader("Cache-Control", "no-cache");
				pw = response.getWriter();
				pw.print(json);
				pw.flush();
			}
		} catch (Exception e1) {
			e1.printStackTrace();
		} finally{
			CounterUtils.decr();
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			if(pw!=null){
				pw.close();
			}
		}
		
		return null;
	}
	
	@RequestMapping("/upgrade/result")
	public String ProgramUpgradeResultPushURL(){
		CounterUtils.incr();
		ServletInputStream ss=null;
		String json = "{\"ResultStatus\":1}";
		PrintWriter pw=null;
		StringBuffer webSocketSendData = new StringBuffer();
		String functionCode="lowerComputerProgramUpgradeResult";
		try {
			ss = request.getInputStream();
			Gson gson=new Gson();
			String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
			StringManagerUtils.printLog(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"接收到ad推送下位机程序升级结果数据："+data,0);
//			java.lang.reflect.Type type = new TypeToken<AcqGroup>() {}.getType();
//			AcqGroup acqGroup=gson.fromJson(data, type);
//			data="{\"ID\":\"1904c9d76920b324\",\"Name\":\"box\",\"ResultStatus\":1}";
			if(StringManagerUtils.isNotNull(data)){
				webSocketSendData.append("{\"functionCode\":\""+functionCode+"\",");
				webSocketSendData.append("\"data\":"+data+"");
				webSocketSendData.append("}");
				if(StringManagerUtils.isNotNull(webSocketSendData.toString())){
					infoHandler().sendMessageToBy("ApWebSocketClient", webSocketSendData.toString());
				}
			}else{
				json = "{\"ResultStatus\":0}";
			}
			response.setContentType("application/json;charset=utf-8");
			response.setHeader("Cache-Control", "no-cache");
			pw = response.getWriter();
			pw.print(json);
			pw.flush();
		
		} catch (Exception e1) {
			e1.printStackTrace();
		} finally{
			CounterUtils.decr();
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			if(pw!=null){
				pw.close();
			}
		}
		
		return null;
	}
	
	public List<AcquisitionItemInfo> DataAlarmProcessing(List<ProtocolItemResolutionData> protocolItemResolutionDataList,
	        AlarmInstanceOwnItem alarmInstanceOwnItem,List<AcquisitionItemInfo> acquisitionItemInfoList,
	        DeviceInfo deviceInfo,String acqTime){
	    Map<Integer, DeviceAlarmInfo> deviceAlarmInfoMap=DeviceAlarmInfoMap.getDeviceAlarmInfoMap();
	    DeviceAlarmInfo deviceAlarmInfo=null;
	    if(deviceAlarmInfoMap!=null){
	        deviceAlarmInfo=deviceAlarmInfoMap.get(deviceInfo.getId());
	    }
	    if(deviceAlarmInfo==null){
	        deviceAlarmInfo=new DeviceAlarmInfo();
	        deviceAlarmInfo.setDeviceId(deviceInfo.getId());
	        deviceAlarmInfo.setDeviceName(deviceInfo.getDeviceName());
	        deviceAlarmInfo.setDeviceType(deviceInfo.getDeviceType());
	        deviceAlarmInfo.setDeviceTypeName_zh_CN(deviceInfo.getDeviceTypeName_zh_CN());
	        deviceAlarmInfo.setDeviceTypeName_en(deviceInfo.getDeviceTypeName_en());
	        deviceAlarmInfo.setDeviceTypeName_ru(deviceInfo.getDeviceTypeName_ru());
	    }
	    
	    if(deviceAlarmInfo.getAlarmInfoMap()==null){
	        deviceAlarmInfo.setAlarmInfoMap(new HashMap<String,AlarmInfo>());
	    }
	    if(deviceAlarmInfo.getAlarmInfoTimerMap()==null){
	        deviceAlarmInfo.setAlarmInfoTimerMap(new HashMap<String,ScheduledExecutorService>());
	    }
	    
	    for(int i=0;i<protocolItemResolutionDataList.size();i++){
	        int alarmLevel=0;
	        
	        AcquisitionItemInfo acquisitionItemInfo=new AcquisitionItemInfo();
	        acquisitionItemInfo.setAddr(StringManagerUtils.stringToInteger(protocolItemResolutionDataList.get(i).getAddr()));
	        acquisitionItemInfo.setColumn(protocolItemResolutionDataList.get(i).getColumn());
	        acquisitionItemInfo.setTitle(protocolItemResolutionDataList.get(i).getColumnName());
	        acquisitionItemInfo.setRawTitle(protocolItemResolutionDataList.get(i).getRawColumnName());
	        acquisitionItemInfo.setValue(protocolItemResolutionDataList.get(i).getValue());
	        acquisitionItemInfo.setRawValue(protocolItemResolutionDataList.get(i).getRawValue());
	        acquisitionItemInfo.setDataType(protocolItemResolutionDataList.get(i).getColumnDataType());
	        acquisitionItemInfo.setResolutionMode(protocolItemResolutionDataList.get(i).getResolutionMode());
	        acquisitionItemInfo.setBitIndex(protocolItemResolutionDataList.get(i).getBitIndex());
	        acquisitionItemInfo.setAlarmLevel(alarmLevel);
	        acquisitionItemInfo.setUnit(protocolItemResolutionDataList.get(i).getUnit());
	        acquisitionItemInfo.setSort(protocolItemResolutionDataList.get(i).getSort());
	        acquisitionItemInfo.setType(protocolItemResolutionDataList.get(i).getType());
	        acquisitionItemInfo.setDisplayItemId(protocolItemResolutionDataList.get(i).getDisplayItemId());
	        
	        String alarmKey=deviceInfo.getId()+"_"+acquisitionItemInfo.getColumn();
	        if (StringManagerUtils.isNotNull(acquisitionItemInfo.getBitIndex()) && !"-1".equals(acquisitionItemInfo.getBitIndex()) && !"null".equalsIgnoreCase(acquisitionItemInfo.getBitIndex())) {
	            alarmKey += "_" + acquisitionItemInfo.getBitIndex();
	        }
	        
	        boolean existAlarm=deviceAlarmInfo.getAlarmInfoMap().containsKey(alarmKey);
	        boolean existAlarmTimer=deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey);
	        DeviceAlarmInfo.AlarmInfo alarmInfo=null;
	        if(existAlarm){
	            alarmInfo=deviceAlarmInfo.getAlarmInfoMap().get(alarmKey);
	        }else{
	            alarmInfo=new DeviceAlarmInfo.AlarmInfo();
	        }
	        
	        // 拦截异常脏数据
	        String checkValue = acquisitionItemInfo.getRawValue();
	        
	        // 判定是否为数值类型的测点（数据量/枚举量），如果是，才做数字格式校验
	        boolean isNumericMode = ("1".equals(acquisitionItemInfo.getResolutionMode()) 
	                                || "2".equals(acquisitionItemInfo.getResolutionMode()) 
	                                || "7".equals(acquisitionItemInfo.getResolutionMode()));
	                                
	        // 判定是否为无效/脏数据（空数据也算）
	        boolean isInvalidData = false;
	        if (!StringManagerUtils.isNotNull(checkValue)) {
	            isInvalidData = true; // 空值/Null，拦截，不判定为恢复
	        } else if (isNumericMode && !StringManagerUtils.isNum(checkValue)) {
	            isInvalidData = true; // 数值模式下包含逗号或非法字符，拦截
	        }
	        
	        if (isInvalidData) {
	            // 取上一次的报警状态（完整继承，防止前端闪烁）
	            if (alarmInfo != null && alarmInfo.getAlarmLevel() > 0) {
		            StringManagerUtils.printLog("【无效/脏数据拦截】测点:" + acquisitionItemInfo.getTitle() + ", 异常值:" + checkValue + "，保持上一次报警状态",0);
	                acquisitionItemInfo.setAlarmLevel(alarmInfo.getAlarmLevel());
	                acquisitionItemInfo.setAlarmType(alarmInfo.getAlarmType());
	                acquisitionItemInfo.setAlarmInfo(alarmInfo.getAlarmInfo());
	                acquisitionItemInfo.setSuppressStatus(alarmInfo.getSuppressStatus()); // 继承消警状态
	                acquisitionItemInfo.setSuppressEndTime(alarmInfo.getSuppressEndTime());
	                acquisitionItemInfo.setAlertId(alarmInfo.getAlertId());               // 继承报警ID
	                acquisitionItemInfo.setTriggerAlarm(alarmInfo.getTriggerAlarm());
		            acquisitionItemInfo.setPendingDelay(alarmInfo.getPendingDelay());
	                
	                // 继承确认状态
	                if (StringManagerUtils.isNotNull(alarmInfo.getAckUser()) 
	                        && StringManagerUtils.isNotNull(alarmInfo.getAckTime())) {
	                    acquisitionItemInfo.setAckStatus(1);
	                } else {
	                    acquisitionItemInfo.setAckStatus(0);
	                }
	            } else {
	                acquisitionItemInfo.setAlarmLevel(0);
	            }
	            
	            // 阻止进入后续的报警恢复/触发逻辑，直接加入列表并 continue
	            acquisitionItemInfoList.add(acquisitionItemInfo);
	            continue; 
	        }
	        
	        // ★★★ 关键修改：记录上一次采集时的"延时检测中"状态 ★★★
	        //   - existAlarm=true  → 读取内存中上一轮采集结束时设置的 pendingDelay
	        //   - existAlarm=false → 新建对象，默认 false
	        //   用于在"延时刚结束"时强制触发第一次报警，跳过 retriggerTime 判断。
	        boolean wasPendingDelay = alarmInfo.getPendingDelay();
	        
	        for(int l=0;alarmInstanceOwnItem!=null&&l<alarmInstanceOwnItem.getItemList().size();l++){
	            int alarmSign=alarmInstanceOwnItem.getItemList().get(l).getAlarmSign();
	            if(alarmSign==1){
	                if(acquisitionItemInfo.getType()==0 || 
	                        (acquisitionItemInfo.getType()==5 && ("0".equalsIgnoreCase(acquisitionItemInfo.getResolutionMode()) || "1".equalsIgnoreCase(acquisitionItemInfo.getResolutionMode()) ) ) 
	                    ){
	                    if(acquisitionItemInfo.getResolutionMode().equalsIgnoreCase(alarmInstanceOwnItem.getItemList().get(l).getType()+"")
	                            && (acquisitionItemInfo.getColumn()).equals(alarmInstanceOwnItem.getItemList().get(l).getItemCode())
	                            ){
	                        int alarmType=alarmInstanceOwnItem.getItemList().get(l).getType();
	                        if(alarmType==2 && StringManagerUtils.isNotNull(acquisitionItemInfo.getRawValue())){//数据量报警
	                            float hystersis=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getHystersis())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(l).getHystersis()):0;
	                            float upperLimit=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit()):0;
	                            float lowerLimit=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit()):0;
	                            
	                            if(existAlarm){//如果已存在报警
	                                upperLimit=upperLimit-hystersis;
	                                lowerLimit=lowerLimit+hystersis;
	                            }
	                            
	                            if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit()) && StringManagerUtils.stringToFloat(acquisitionItemInfo.getRawValue())>upperLimit){
	                                alarmLevel=alarmInstanceOwnItem.getItemList().get(l).getAlarmLevel();
	                                acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                                acquisitionItemInfo.setHystersis(alarmInstanceOwnItem.getItemList().get(l).getHystersis());
	                                acquisitionItemInfo.setAlarmLimit(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit());
	                                acquisitionItemInfo.setAlarmInfo("高报");
	                                acquisitionItemInfo.setAlarmType(alarmType);
	                                acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(l).getDelay());
	                                acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(l).getRetriggerTime());
	                                acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(l).getIsSendMessage());
	                                acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(l).getIsSendMail());
	                            }else if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit()+"") && StringManagerUtils.stringToFloat(acquisitionItemInfo.getRawValue())<lowerLimit){
	                                alarmLevel=alarmInstanceOwnItem.getItemList().get(l).getAlarmLevel();
	                                acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                                acquisitionItemInfo.setHystersis(alarmInstanceOwnItem.getItemList().get(l).getHystersis());
	                                acquisitionItemInfo.setAlarmLimit(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit());
	                                acquisitionItemInfo.setAlarmInfo("低报");
	                                acquisitionItemInfo.setAlarmType(alarmType);
	                                acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(l).getDelay());
	                                acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(l).getRetriggerTime());
	                                acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(l).getIsSendMessage());
	                                acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(l).getIsSendMail());
	                            }
	                            break;
	                        }else if(alarmType==0  && StringManagerUtils.isNotNull(acquisitionItemInfo.getRawValue()) ){//开关量报警
	                            if(StringManagerUtils.isNotNull(acquisitionItemInfo.getBitIndex())){
	                                if(acquisitionItemInfo.getBitIndex().equals(alarmInstanceOwnItem.getItemList().get(l).getBitIndex()+"") && StringManagerUtils.stringToInteger(acquisitionItemInfo.getRawValue())==StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(l).getValue()+"")){
	                                    alarmLevel=alarmInstanceOwnItem.getItemList().get(l).getAlarmLevel();
	                                    acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                                    acquisitionItemInfo.setAlarmInfo(acquisitionItemInfo.getValue());
	                                    acquisitionItemInfo.setAlarmType(alarmType);
	                                    acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(l).getDelay());
	                                    acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(l).getRetriggerTime());
	                                    acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(l).getIsSendMessage());
	                                    acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(l).getIsSendMail());
	                                }
	                            }
	                        }else if(alarmType==1  && StringManagerUtils.isNotNull(acquisitionItemInfo.getRawValue()) ){//枚举量报警
	                            if(StringManagerUtils.stringToInteger(acquisitionItemInfo.getRawValue())==StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(l).getValue()+"")){
	                                alarmLevel=alarmInstanceOwnItem.getItemList().get(l).getAlarmLevel();
	                                acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                                acquisitionItemInfo.setAlarmInfo(acquisitionItemInfo.getValue());
	                                acquisitionItemInfo.setAlarmType(alarmType);
	                                acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(l).getDelay());
	                                acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(l).getRetriggerTime());
	                                acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(l).getIsSendMessage());
	                                acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(l).getIsSendMail());
	                            }
	                        }
	                    }
	                    
	                }else if(acquisitionItemInfo.getType()==5 && 
	                        ("".equalsIgnoreCase(acquisitionItemInfo.getResolutionMode()) || "7".equalsIgnoreCase(acquisitionItemInfo.getResolutionMode()) || "2".equalsIgnoreCase(acquisitionItemInfo.getResolutionMode()) ) 
	                        ){
	                    int alarmType=alarmInstanceOwnItem.getItemList().get(l).getType();
	                    if(alarmType==7 
	                            &&acquisitionItemInfo.getColumn().equalsIgnoreCase(alarmInstanceOwnItem.getItemList().get(l).getItemCode()) 
	                            && StringManagerUtils.isNotNull(acquisitionItemInfo.getRawValue())){//数据量报警
	                        float hystersis=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getHystersis())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(l).getHystersis()):0;
	                        float upperLimit=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit()):0;
	                        float lowerLimit=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit()):0;
	                        
	                        if(existAlarm){//如果已存在报警
	                            upperLimit=upperLimit-hystersis;
	                            lowerLimit=lowerLimit+hystersis;
	                        }
	                        
	                        if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit()+"") && StringManagerUtils.stringToFloat(acquisitionItemInfo.getRawValue())>upperLimit){
	                            alarmLevel=alarmInstanceOwnItem.getItemList().get(l).getAlarmLevel();
	                            acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                            acquisitionItemInfo.setHystersis(alarmInstanceOwnItem.getItemList().get(l).getHystersis());
	                            acquisitionItemInfo.setAlarmLimit(alarmInstanceOwnItem.getItemList().get(l).getUpperLimit());
	                            acquisitionItemInfo.setAlarmInfo("高报");
	                            acquisitionItemInfo.setAlarmType(alarmType);
	                            acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(l).getDelay());
	                            acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(l).getRetriggerTime());
	                            acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(l).getIsSendMessage());
	                            acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(l).getIsSendMail());
	                        }else if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit()+"") && StringManagerUtils.stringToFloat(acquisitionItemInfo.getRawValue())<lowerLimit){
	                            alarmLevel=alarmInstanceOwnItem.getItemList().get(l).getAlarmLevel();
	                            acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                            acquisitionItemInfo.setHystersis(alarmInstanceOwnItem.getItemList().get(l).getHystersis());
	                            acquisitionItemInfo.setAlarmLimit(alarmInstanceOwnItem.getItemList().get(l).getLowerLimit());
	                            acquisitionItemInfo.setAlarmInfo("低报");
	                            acquisitionItemInfo.setAlarmType(alarmType);
	                            acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(l).getDelay());
	                            acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(l).getRetriggerTime());
	                            acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(l).getIsSendMessage());
	                            acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(l).getIsSendMail());
	                        }
	                        break;
	                    }
	                }
	            }
	        }
	        
	        if(acquisitionItemInfo.getAlarmLevel()==0){
	            acquisitionItemInfo.setPendingDelay(false);   // 恢复项不参与 delay
	            // 1. 尝试从内存中移除（兼容系统运行期间正常恢复的场景）
	            DeviceAlarmInfo.AlarmInfo removedAlarmInfo = deviceAlarmInfo.getAlarmInfoMap().remove(alarmKey);
	            
	            // 2. 清理定时器残留
	            if(deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)){
	                if(!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()){
	                    deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
	                }
	                deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
	            }
	            
	            // 3. 更新数据库恢复时间
	            try {
	                String column = removedAlarmInfo != null ? removedAlarmInfo.getColumn() : acquisitionItemInfo.getColumn();
	                String bitIndex = removedAlarmInfo != null ? removedAlarmInfo.getBitIndex() : acquisitionItemInfo.getBitIndex();
	                
	                String recoverSql = "update tbl_alarminfo_hist t set "
	                        + " t.recoverytime = to_date('" + acqTime + "','yyyy-mm-dd hh24:mi:ss'), "
	                        + " t.suppress_status = CASE WHEN nvl(t.suppress_status, 0) = 2 THEN 2 ELSE 1 END "
	                        + " where t.deviceid = " + deviceInfo.getId() 
	                        + " and t.itemcode ='" + column.replace("'", "''") + "' "
	                        + " and t.recoverytime is null ";
	                
	                if (StringManagerUtils.isNotNull(bitIndex)) {
	                    recoverSql += " and bitindex = " + bitIndex;
	                }
	                commonDataService.getBaseDao().updateOrDeleteBySql(recoverSql);
	            } catch (Exception e) {
	                e.printStackTrace();
	            }
	        }else{
	            // 人工消警到期判断
	            if (alarmInfo.getSuppressStatus() == 2) {
	                if (StringManagerUtils.isNotNull(alarmInfo.getSuppressEndTime())
	                        && alarmInfo.getSuppressEndTime().compareTo(acqTime) <= 0) {
	                    alarmInfo.setSuppressStatus(0);
	                    alarmInfo.setSuppressReason(null);
	                    alarmInfo.setSuppressUser(null);
	                    alarmInfo.setSuppressTime(null);
	                    alarmInfo.setSuppressIp(null);
	                    alarmInfo.setSuppressEndTime(null);
	                }
	            }
	            
	            // ★ 严格判定报警状态
	            boolean triggerAlarm = false;
	            boolean pendingDelay = false;
	            int alarmDelay = StringManagerUtils.stringToInteger(acquisitionItemInfo.getAlarmDelay());
	            int retriggerTime = StringManagerUtils.stringToInteger(acquisitionItemInfo.getRetriggerTime());

	            // 判断是否还在延时中
	            boolean isDelayChecking = false;
	            if (alarmDelay > 0) {
	                if (!existAlarm) {
	                    isDelayChecking = true;
	                } else if (existAlarmTimer) {
	                    isDelayChecking = true;
	                }
	            }

	            // ★ 双重保险：如果时间已经超过延时时间，强制判定延时结束
	            if (isDelayChecking && StringManagerUtils.isNotNull(alarmInfo.getAlarmTime())) {
	                long delayDiff = StringManagerUtils.getTimeDifference(alarmInfo.getAlarmTime(), acqTime, "yyyy-MM-dd HH:mm:ss");
	                if (delayDiff >= alarmDelay * 1000) {
	                    isDelayChecking = false;
	                    // 时间到了但定时器没清理，强行杀掉
	                    if (existAlarmTimer) {
	                        if (!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()) {
	                            deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
	                        }
	                        deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
	                    }
	                }
	            }

	            if (isDelayChecking) {
	                // 1. 仍在"延时持续检测"中
	                pendingDelay = true;
	                triggerAlarm = false;
	                // ★ 核心修复：在延时中，强制清空起始时间，防止它被提前赋值导致误判！
	                alarmInfo.setAlarmStartTime(null);
	            } else {
	                // 2. 延时结束
	                pendingDelay = false;
	                
	                // ★★★ 关键修改：上一次采集仍在延时中、本次采集延时已结束 ★★★
	                //    说明这是"延时到达后的第一条采集数据"，必须强制触发报警，
	                //    跳过 retriggerTime 判断，避免被误判为"持续中"。
	                //    alarmStartTime 会在后面 if (triggerAlarm) 统一设置为 acqTime。
	                if (wasPendingDelay) {
	                    triggerAlarm = true;
	                } else {
	                    // 原有的重触发间隔判断
	                    String alarmStartTime = alarmInfo.getAlarmStartTime();
	                    long timeDiff = 0;
	                    if (StringManagerUtils.isNotNull(alarmStartTime)) {
	                        timeDiff = StringManagerUtils.getTimeDifference(alarmStartTime, acqTime, "yyyy-MM-dd HH:mm:ss");
	                    } else {
	                        timeDiff = Long.MAX_VALUE; // 首次触发，必定为无穷大
	                    }
	                    
	                    if (retriggerTime > 0 && timeDiff < retriggerTime * 1000) {
	                        triggerAlarm = false; // 在重触发间隔内，静默处理（持续中）
	                    } else {
	                        triggerAlarm = true;  // 真正触发报警（首次触发，或者间隔已满）
	                    }
	                }
	            }

	            // 赋值状态
	            alarmInfo.setTriggerAlarm(triggerAlarm);
	            acquisitionItemInfo.setTriggerAlarm(triggerAlarm);
	            alarmInfo.setPendingDelay(pendingDelay);
	            acquisitionItemInfo.setPendingDelay(pendingDelay);

	            // ★ 只有真正触发时，才记录/更新计时起点
	            if (triggerAlarm) {
	                alarmInfo.setAlarmStartTime(acqTime);
	            }
	            
	            // ---- 下面保留原有的属性赋值（不要动）----
	            alarmInfo.setAlarmTime(acqTime);
	            alarmInfo.setAddr(acquisitionItemInfo.getAddr());
	            alarmInfo.setColumn(acquisitionItemInfo.getColumn());
	            alarmInfo.setTitle(acquisitionItemInfo.getTitle());
	            alarmInfo.setRawTitle(acquisitionItemInfo.getRawTitle());
	            alarmInfo.setValue(acquisitionItemInfo.getValue());
	            alarmInfo.setRawValue(acquisitionItemInfo.getRawValue());
	            alarmInfo.setDataType(acquisitionItemInfo.getDataType());
	            alarmInfo.setUnit(acquisitionItemInfo.getUnit());
	            alarmInfo.setAlarmLevel(acquisitionItemInfo.getAlarmLevel());
	            alarmInfo.setResolutionMode(acquisitionItemInfo.getResolutionMode());
	            alarmInfo.setBitIndex(acquisitionItemInfo.getBitIndex());
	            alarmInfo.setAlarmLimit(acquisitionItemInfo.getAlarmLimit());
	            alarmInfo.setHystersis(acquisitionItemInfo.getHystersis());
	            alarmInfo.setAlarmInfo(acquisitionItemInfo.getAlarmInfo());
	            alarmInfo.setAlarmType(acquisitionItemInfo.getAlarmType());
	            alarmInfo.setDelay(acquisitionItemInfo.getAlarmDelay());
	            alarmInfo.setRetriggerTime(acquisitionItemInfo.getRetriggerTime());
	            alarmInfo.setIsSendMessage(acquisitionItemInfo.getIsSendMessage());
	            alarmInfo.setIsSendMail(acquisitionItemInfo.getIsSendMail());
	            
	            if (alarmInfo.getAlertId() != null) {
	                acquisitionItemInfo.setAlertId(alarmInfo.getAlertId());
	            }
	            
	            if (StringManagerUtils.isNotNull(alarmInfo.getAckUser())
	                    && StringManagerUtils.isNotNull(alarmInfo.getAckTime())) {
	                acquisitionItemInfo.setAckStatus(1);
	            } else {
	                acquisitionItemInfo.setAckStatus(0);
	            }
	            acquisitionItemInfo.setSuppressStatus(alarmInfo.getSuppressStatus());
	            acquisitionItemInfo.setSuppressEndTime(alarmInfo.getSuppressEndTime());
	            
	            deviceAlarmInfo.getAlarmInfoMap().put(alarmKey, alarmInfo);
	            
	            // ★ 定时器注册与清理逻辑
	            if (alarmDelay > 0) {
	                if (!existAlarm && !existAlarmTimer && pendingDelay) {
	                    deviceAlarmInfo.addTimer(alarmKey, alarmDelay, alarmInfo, acqTime);
	                }
	            } else {
	                if (deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)) {
	                    if (!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()) {
	                        deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
	                    }
	                    deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
	                }
	            }
	        }
	        acquisitionItemInfoList.add(acquisitionItemInfo);
	    }
	    
	    if(deviceAlarmInfo.getAlarmInfoMap()==null || deviceAlarmInfo.getAlarmInfoMap().size()==0){
	        deviceAlarmInfoMap.remove(deviceInfo.getId());
	    }else {
	        deviceAlarmInfoMap.put(deviceInfo.getId(), deviceAlarmInfo);
	    }
	    return acquisitionItemInfoList;
	}
	
	public List<AcquisitionItemInfo> CalculateDataAlarmProcessing(List<ProtocolItemResolutionData> calItemResolutionDataList,AlarmInstanceOwnItem alarmInstanceOwnItem,
	        List<AcquisitionItemInfo> acquisitionItemInfoList,SRPCalculateResponseData srpCalculateResponseData,DeviceInfo deviceInfo,String acqTime){
	    
	    Map<Integer, DeviceAlarmInfo> deviceAlarmInfoMap=DeviceAlarmInfoMap.getDeviceAlarmInfoMap();
	    DeviceAlarmInfo deviceAlarmInfo=null;
	    if(deviceAlarmInfoMap!=null){
	        deviceAlarmInfo=deviceAlarmInfoMap.get(deviceInfo.getId());
	    }
	    if(deviceAlarmInfo==null){
	        deviceAlarmInfo=new DeviceAlarmInfo();
	        deviceAlarmInfo.setDeviceId(deviceInfo.getId());
	        deviceAlarmInfo.setDeviceName(deviceInfo.getDeviceName());
	        deviceAlarmInfo.setDeviceType(deviceInfo.getDeviceType());
	        deviceAlarmInfo.setDeviceTypeName_zh_CN(deviceInfo.getDeviceTypeName_zh_CN());
	        deviceAlarmInfo.setDeviceTypeName_en(deviceInfo.getDeviceTypeName_en());
	        deviceAlarmInfo.setDeviceTypeName_ru(deviceInfo.getDeviceTypeName_ru());
	    }
	    
	    if(deviceAlarmInfo.getAlarmInfoMap()==null){
	        deviceAlarmInfo.setAlarmInfoMap(new HashMap<String,AlarmInfo>());
	    }
	    if(deviceAlarmInfo.getAlarmInfoTimerMap()==null){
	        deviceAlarmInfo.setAlarmInfoTimerMap(new HashMap<String,ScheduledExecutorService>());
	    }
	    
	    WorkType workType=null;
	    if(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1){
	        workType=MemoryDataManagerTask.getWorkTypeByCode(srpCalculateResponseData.getCalculationStatus().getResultCode()+"",Config.getInstance().configFile.getAp().getOthers().getLoginLanguage());
	    }
	    for(int i=0;i<calItemResolutionDataList.size();i++){
	        int alarmLevel=0;
	        AcquisitionItemInfo acquisitionItemInfo=new AcquisitionItemInfo();
	        acquisitionItemInfo.setAddr(StringManagerUtils.stringToInteger(calItemResolutionDataList.get(i).getAddr()));
	        acquisitionItemInfo.setColumn(calItemResolutionDataList.get(i).getColumn());
	        acquisitionItemInfo.setTitle(calItemResolutionDataList.get(i).getColumnName());
	        acquisitionItemInfo.setRawTitle(calItemResolutionDataList.get(i).getRawColumnName());
	        
	        acquisitionItemInfo.setValue(calItemResolutionDataList.get(i).getValue());
	        acquisitionItemInfo.setRawValue(calItemResolutionDataList.get(i).getRawValue());
	        
	        
	        acquisitionItemInfo.setDataType(calItemResolutionDataList.get(i).getColumnDataType());
	        acquisitionItemInfo.setResolutionMode(calItemResolutionDataList.get(i).getResolutionMode());
	        acquisitionItemInfo.setBitIndex(calItemResolutionDataList.get(i).getBitIndex());
	        acquisitionItemInfo.setAlarmLevel(alarmLevel);
	        acquisitionItemInfo.setUnit(calItemResolutionDataList.get(i).getUnit());
	        acquisitionItemInfo.setSort(calItemResolutionDataList.get(i).getSort());
	        acquisitionItemInfo.setType(calItemResolutionDataList.get(i).getType());
	        acquisitionItemInfo.setDisplayItemId(calItemResolutionDataList.get(i).getDisplayItemId());
	        
	        String alarmKey=deviceInfo.getId()+"_"+acquisitionItemInfo.getColumn();
	        boolean existAlarm=deviceAlarmInfo.getAlarmInfoMap().containsKey(alarmKey);
	        boolean existAlarmTimer=deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey);
	        DeviceAlarmInfo.AlarmInfo alarmInfo=null;
	        if(existAlarm){
	            alarmInfo=deviceAlarmInfo.getAlarmInfoMap().get(alarmKey);
	        }else{
	            alarmInfo=new DeviceAlarmInfo.AlarmInfo();
	        }
	        
	        // ★★★ 关键修改：记录上一次采集时的"延时检测中"状态 ★★★
	        //   用于在"延时刚结束"时强制触发第一次报警，跳过 retriggerTime 判断。
	        boolean wasPendingDelay = alarmInfo.getPendingDelay();
	        
	        if("resultCode".equalsIgnoreCase(calItemResolutionDataList.get(i).getColumn())||"resultName".equalsIgnoreCase(calItemResolutionDataList.get(i).getColumn())){
	            if(workType!=null){
	                acquisitionItemInfo.setValue(workType.getResultName());
	            }
	        }else if("optimizationSuggestion".equalsIgnoreCase(calItemResolutionDataList.get(i).getColumn())){
	            if(workType!=null){
	                acquisitionItemInfo.setValue(workType.getOptimizationSuggestion());
	                acquisitionItemInfo.setRawValue(workType.getOptimizationSuggestion());
	            }
	        }
	        
	        for(int k=0;alarmInstanceOwnItem!=null && k<alarmInstanceOwnItem.getItemList().size();k++){
	            int alarmSign=alarmInstanceOwnItem.getItemList().get(k).getAlarmSign();
	            if(alarmSign==1){
	                int delay=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(k).getDelay())?StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(k).getDelay()):0;
	                int retriggerTime=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(k).getRetriggerTime())?StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(k).getRetriggerTime()):0;
	                
	                if(("resultCode".equalsIgnoreCase(calItemResolutionDataList.get(i).getColumn())||"resultName".equalsIgnoreCase(calItemResolutionDataList.get(i).getColumn()))
	                        &&alarmInstanceOwnItem.getItemList().get(k).getType()==4
	                        &&workType!=null&&workType.getResultCode()==StringManagerUtils.stringToInteger(alarmInstanceOwnItem.getItemList().get(k).getItemCode())){
	                    alarmLevel=alarmInstanceOwnItem.getItemList().get(k).getAlarmLevel();
	                    if(alarmLevel>0){
	                        acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                        acquisitionItemInfo.setAlarmInfo(workType.getResultName());
	                        acquisitionItemInfo.setAlarmType(alarmInstanceOwnItem.getItemList().get(k).getType());
	                        acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(k).getDelay());
	                        acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(k).getIsSendMessage());
	                        acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(k).getIsSendMail());
	                        acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(k).getRetriggerTime());
	                    }
	                    break;
	                }else if(("runStatus".equalsIgnoreCase(calItemResolutionDataList.get(i).getColumn())||"runStatusName".equalsIgnoreCase(calItemResolutionDataList.get(i).getColumn()))
	                        && alarmInstanceOwnItem.getItemList().get(k).getType()==6
	                        && alarmInstanceOwnItem.getItemList().get(k).getValue()==StringManagerUtils.stringToInteger(calItemResolutionDataList.get(i).getRawValue())
	                        ){
	                    alarmLevel=alarmInstanceOwnItem.getItemList().get(k).getAlarmLevel();
	                    if(alarmLevel>0){
	                        acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                        acquisitionItemInfo.setAlarmInfo(calItemResolutionDataList.get(i).getValue());
	                        acquisitionItemInfo.setAlarmType(alarmInstanceOwnItem.getItemList().get(k).getType());
	                        acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(k).getDelay());
	                        acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(k).getIsSendMessage());
	                        acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(k).getIsSendMail());
	                        acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(k).getRetriggerTime());
	                    }
	                    break;
	                }else if(alarmInstanceOwnItem.getItemList().get(k).getType()==5&&calItemResolutionDataList.get(i).getColumn().equalsIgnoreCase(alarmInstanceOwnItem.getItemList().get(k).getItemCode())){
	                    float hystersis=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(k).getHystersis())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(k).getHystersis()):0;
	                    float upperLimit=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(k).getUpperLimit())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(k).getUpperLimit()):0;
	                    float lowerLimit=StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(k).getLowerLimit())?StringManagerUtils.stringToFloat(alarmInstanceOwnItem.getItemList().get(k).getLowerLimit()):0;
	                    if(existAlarm){//如果已存在报警
	                        upperLimit=upperLimit-hystersis;
	                        lowerLimit=lowerLimit+hystersis;
	                    }
	                    
	                    if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(k).getUpperLimit()) 
	                            && StringManagerUtils.stringToFloat(acquisitionItemInfo.getRawValue())>upperLimit){
	                        alarmLevel=alarmInstanceOwnItem.getItemList().get(k).getAlarmLevel();
	                        if(alarmLevel>0){
	                            acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                            acquisitionItemInfo.setHystersis(alarmInstanceOwnItem.getItemList().get(k).getHystersis());
	                            acquisitionItemInfo.setAlarmLimit(alarmInstanceOwnItem.getItemList().get(k).getUpperLimit());
	                            acquisitionItemInfo.setAlarmInfo("高报");
	                            acquisitionItemInfo.setAlarmType(alarmInstanceOwnItem.getItemList().get(k).getType());
	                            acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(k).getDelay());
	                            acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(k).getIsSendMessage());
	                            acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(k).getIsSendMail());
	                            acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(k).getRetriggerTime());
	                        }
	                    }else if(StringManagerUtils.isNotNull(alarmInstanceOwnItem.getItemList().get(k).getLowerLimit()) && StringManagerUtils.stringToFloat(acquisitionItemInfo.getRawValue())<lowerLimit){
	                        alarmLevel=alarmInstanceOwnItem.getItemList().get(k).getAlarmSign()>0?alarmInstanceOwnItem.getItemList().get(k).getAlarmLevel():0;
	                        if(alarmLevel>0){
	                            acquisitionItemInfo.setAlarmLevel(alarmLevel);
	                            acquisitionItemInfo.setHystersis(alarmInstanceOwnItem.getItemList().get(k).getHystersis());
	                            acquisitionItemInfo.setAlarmLimit(alarmInstanceOwnItem.getItemList().get(k).getLowerLimit());
	                            acquisitionItemInfo.setAlarmInfo("低报");
	                            acquisitionItemInfo.setAlarmType(alarmInstanceOwnItem.getItemList().get(k).getType());
	                            acquisitionItemInfo.setAlarmDelay(alarmInstanceOwnItem.getItemList().get(k).getDelay());
	                            acquisitionItemInfo.setIsSendMessage(alarmInstanceOwnItem.getItemList().get(k).getIsSendMessage());
	                            acquisitionItemInfo.setIsSendMail(alarmInstanceOwnItem.getItemList().get(k).getIsSendMail());
	                            acquisitionItemInfo.setRetriggerTime(alarmInstanceOwnItem.getItemList().get(k).getRetriggerTime());
	                        }
	                    }
	                    break;
	                }
	            }
	        }
	        
	        if(acquisitionItemInfo.getAlarmLevel()==0){
	            acquisitionItemInfo.setPendingDelay(false);   // 恢复项不参与 delay
	            // 尝试从内存中移除（兼容系统运行期间正常恢复的场景）
	            DeviceAlarmInfo.AlarmInfo removedAlarmInfo = deviceAlarmInfo.getAlarmInfoMap().remove(alarmKey);
	            
	            // 清理定时器残留
	            if(deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)){
	                if(!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()){
	                    deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
	                }
	                deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
	            }
	            
	            // 通信状态项走这里 → 额外清理 _0 / _2（AcqOnlineData 用的 key）
	            if ("commStatusName".equalsIgnoreCase(acquisitionItemInfo.getColumn())) {
	                String[] commKeys = new String[]{
	                    deviceInfo.getId() + "_commStatusName_0",
	                    deviceInfo.getId() + "_commStatusName_2"
	                };
	                for (String ck : commKeys) {
	                    if (deviceAlarmInfo.getAlarmInfoMap().containsKey(ck)) {
	                        deviceAlarmInfo.getAlarmInfoMap().remove(ck);
	                    }
	                    if (deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(ck)) {
	                        java.util.concurrent.ScheduledExecutorService _t = deviceAlarmInfo.getAlarmInfoTimerMap().get(ck);
	                        if (_t != null && !_t.isShutdown()) _t.shutdownNow();
	                        deviceAlarmInfo.getAlarmInfoTimerMap().remove(ck);
	                    }
	                }
	            }
	            
	            // 更新数据库恢复时间
	            try {
	                String column = removedAlarmInfo != null ? removedAlarmInfo.getColumn() : acquisitionItemInfo.getColumn();
	                String bitIndex = removedAlarmInfo != null ? removedAlarmInfo.getBitIndex() : acquisitionItemInfo.getBitIndex();
	                
	                String recoverSql = "update tbl_alarminfo_hist t set "
	                        + " t.recoverytime = to_date('" + acqTime + "','yyyy-mm-dd hh24:mi:ss'), "
	                        + " t.suppress_status = CASE WHEN nvl(t.suppress_status, 0) = 2 THEN 2 ELSE 1 END "
	                        + " where t.deviceid = " + deviceInfo.getId() 
	                        + " and t.itemcode ='" + column.replace("'", "''") + "' "
	                        + " and t.recoverytime is null ";
	                
	                if (StringManagerUtils.isNotNull(bitIndex)) {
	                    recoverSql += " and bitindex = " + bitIndex;
	                }
	                
	                commonDataService.getBaseDao().updateOrDeleteBySql(recoverSql);
	            } catch (Exception e) {
	                e.printStackTrace();
	            }
	        }else{
	            // 人工消警到期判断
	            if (alarmInfo.getSuppressStatus() == 2) {
	                if (StringManagerUtils.isNotNull(alarmInfo.getSuppressEndTime())
	                        && alarmInfo.getSuppressEndTime().compareTo(acqTime) <= 0) {
	                    alarmInfo.setSuppressStatus(0);
	                    alarmInfo.setSuppressReason(null);
	                    alarmInfo.setSuppressUser(null);
	                    alarmInfo.setSuppressTime(null);
	                    alarmInfo.setSuppressIp(null);
	                    alarmInfo.setSuppressEndTime(null);
	                }
	            }
	            
	            // ★ 统一判定报警的 3 个状态
	            boolean triggerAlarm = false;
	            boolean pendingDelay = false;

	            if(StringManagerUtils.stringToInteger(acquisitionItemInfo.getAlarmDelay()) > 0 
	                    && (!existAlarm || deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey))){
	                // 1. 仍在"延时持续检测"中（比如 60s 内）
	                pendingDelay = true;
	                triggerAlarm = false;
	            } else {
	                // 2. 延时结束
	                pendingDelay = false;
	                
	                // ★★★ 关键修改：上一次采集仍在延时中、本次采集延时已结束 ★★★
	                //    说明这是"延时到达后的第一条采集数据"，必须强制触发报警，
	                //    跳过 retriggerTime 判断，避免被误判为"持续中"。
	                //    alarmStartTime 会在后面 if (triggerAlarm) 统一设置为 acqTime。
	                if (wasPendingDelay) {
	                    triggerAlarm = true;
	                } else {
	                    // 原有的重触发间隔判断
	                    String alarmStartTime = alarmInfo.getAlarmStartTime();
	                    long timeDiff = 0;
	                    if (StringManagerUtils.isNotNull(alarmStartTime)) {
	                        timeDiff = StringManagerUtils.getTimeDifference(alarmStartTime, acqTime, "yyyy-MM-dd HH:mm:ss");
	                    } else {
	                        timeDiff = Long.MAX_VALUE; // 首次触发，时间差设为无穷大
	                    }
	                    int retriggerTime = StringManagerUtils.stringToInteger(acquisitionItemInfo.getRetriggerTime());
	                    
	                    if (retriggerTime > 0 && timeDiff < retriggerTime * 1000) {
	                        // 在重触发间隔内（比如 300s 内），静默处理（持续中）
	                        triggerAlarm = false; 
	                    } else {
	                        // 真正触发报警（首次触发，或者间隔已满）
	                        triggerAlarm = true;  
	                    }
	                }
	            }

	            // 赋值到内存对象
	            alarmInfo.setTriggerAlarm(triggerAlarm);
	            acquisitionItemInfo.setTriggerAlarm(triggerAlarm);
	            alarmInfo.setPendingDelay(pendingDelay);
	            acquisitionItemInfo.setPendingDelay(pendingDelay);

	            // ★ 核心修复：只有真正触发（triggerAlarm=true）时，才更新计时起点
	            if (triggerAlarm) {
	                alarmInfo.setAlarmStartTime(acqTime);
	            }
	            
	            // ---- 下面保留原有的属性赋值（不要动）----
	            alarmInfo.setAlarmTime(acqTime);
	            alarmInfo.setAddr(acquisitionItemInfo.getAddr());
	            alarmInfo.setColumn(acquisitionItemInfo.getColumn());
	            alarmInfo.setTitle(acquisitionItemInfo.getTitle());
	            alarmInfo.setRawTitle(acquisitionItemInfo.getRawTitle());
	            alarmInfo.setValue(acquisitionItemInfo.getValue());
	            alarmInfo.setRawValue(acquisitionItemInfo.getRawValue());
	            alarmInfo.setDataType(acquisitionItemInfo.getDataType());
	            alarmInfo.setUnit(acquisitionItemInfo.getUnit());
	            alarmInfo.setAlarmLevel(acquisitionItemInfo.getAlarmLevel());
	            alarmInfo.setResolutionMode(acquisitionItemInfo.getResolutionMode());
	            alarmInfo.setBitIndex(acquisitionItemInfo.getBitIndex());
	            alarmInfo.setAlarmLimit(acquisitionItemInfo.getAlarmLimit());
	            alarmInfo.setHystersis(acquisitionItemInfo.getHystersis());
	            alarmInfo.setAlarmInfo(acquisitionItemInfo.getAlarmInfo());
	            alarmInfo.setAlarmType(acquisitionItemInfo.getAlarmType());
	            alarmInfo.setDelay(acquisitionItemInfo.getAlarmDelay());
	            alarmInfo.setRetriggerTime(acquisitionItemInfo.getRetriggerTime());
	            alarmInfo.setIsSendMessage(acquisitionItemInfo.getIsSendMessage());
	            alarmInfo.setIsSendMail(acquisitionItemInfo.getIsSendMail());
	            
	            if (alarmInfo.getAlertId() != null) {
	                acquisitionItemInfo.setAlertId(alarmInfo.getAlertId());
	            }
	            
	            if (StringManagerUtils.isNotNull(alarmInfo.getAckUser())
	                    && StringManagerUtils.isNotNull(alarmInfo.getAckTime())) {
	                acquisitionItemInfo.setAckStatus(1);
	            } else {
	                acquisitionItemInfo.setAckStatus(0);
	            }
	            acquisitionItemInfo.setSuppressStatus(alarmInfo.getSuppressStatus());
	            acquisitionItemInfo.setSuppressEndTime(alarmInfo.getSuppressEndTime());
	            
	            deviceAlarmInfo.getAlarmInfoMap().put(alarmKey, alarmInfo);
	            
	            if(StringManagerUtils.stringToInteger(alarmInfo.getDelay())>0){
	                if(!existAlarm && !existAlarmTimer){
	                    deviceAlarmInfo.addTimer(alarmKey, StringManagerUtils.stringToInteger(alarmInfo.getDelay()),alarmInfo,acqTime);
	                }
	            }else{
	                if(deviceAlarmInfo.getAlarmInfoTimerMap().containsKey(alarmKey)){
	                    if(!deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).isShutdown()){
	                        deviceAlarmInfo.getAlarmInfoTimerMap().get(alarmKey).shutdownNow();
	                    }
	                    deviceAlarmInfo.getAlarmInfoTimerMap().remove(alarmKey);
	                }
	            }
	        }
	        
	        acquisitionItemInfoList.add(acquisitionItemInfo);
	    }
	    if(deviceAlarmInfo.getAlarmInfoMap()==null || deviceAlarmInfo.getAlarmInfoMap().size()==0){
	        deviceAlarmInfoMap.remove(deviceInfo.getId());
	    }else {
	        deviceAlarmInfoMap.put(deviceInfo.getId(), deviceAlarmInfo);
	    }
	    return acquisitionItemInfoList;
	}
	
	public List<AcquisitionItemInfo> InputDataAlarmProcessing(List<ProtocolItemResolutionData> inputItemItemResolutionDataList,
			AlarmInstanceOwnItem alarmInstanceOwnItem,List<AcquisitionItemInfo> acquisitionItemInfoList,
			DeviceInfo deviceInfo,String acqTime){
		for(int i=0;i<inputItemItemResolutionDataList.size();i++){
			int alarmLevel=0;
			AcquisitionItemInfo acquisitionItemInfo=new AcquisitionItemInfo();
			acquisitionItemInfo.setAddr(StringManagerUtils.stringToInteger(inputItemItemResolutionDataList.get(i).getAddr()));
			acquisitionItemInfo.setColumn(inputItemItemResolutionDataList.get(i).getColumn());
			acquisitionItemInfo.setTitle(inputItemItemResolutionDataList.get(i).getColumnName());
			acquisitionItemInfo.setRawTitle(inputItemItemResolutionDataList.get(i).getRawColumnName());
			acquisitionItemInfo.setValue(inputItemItemResolutionDataList.get(i).getValue());
			acquisitionItemInfo.setRawValue(inputItemItemResolutionDataList.get(i).getRawValue());
			acquisitionItemInfo.setDataType(inputItemItemResolutionDataList.get(i).getColumnDataType());
			acquisitionItemInfo.setResolutionMode(inputItemItemResolutionDataList.get(i).getResolutionMode());
			acquisitionItemInfo.setBitIndex(inputItemItemResolutionDataList.get(i).getBitIndex());
			
			acquisitionItemInfo.setAlarmLevel(alarmLevel);
			acquisitionItemInfo.setUnit(inputItemItemResolutionDataList.get(i).getUnit());
			acquisitionItemInfo.setSort(inputItemItemResolutionDataList.get(i).getSort());
			acquisitionItemInfo.setType(inputItemItemResolutionDataList.get(i).getType());
			acquisitionItemInfo.setDisplayItemId(inputItemItemResolutionDataList.get(i).getDisplayItemId());
			acquisitionItemInfoList.add(acquisitionItemInfo);
		}
		return acquisitionItemInfoList;
	}
	
	public void saveDailyTotalData(DeviceInfo deviceInfo){
		if(deviceInfo.getDailyTotalItemMap().size()>0){
			Iterator<Map.Entry<String, DeviceInfo.DailyTotalItem>> iterator = deviceInfo.getDailyTotalItemMap().entrySet().iterator();
			while (iterator.hasNext()) {
			    Map.Entry<String,  DeviceInfo.DailyTotalItem> entry = iterator.next();
			    String key = entry.getKey();
			    DeviceInfo.DailyTotalItem dailyTotalItem = entry.getValue();
			    try {
					commonDataService.getBaseDao().saveDailyTotalData(deviceInfo.getId(), dailyTotalItem);
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
		}
	}
	
	public void cleanDailyTotalItems(DeviceInfo deviceInfo,AcqInstanceOwnItem acqInstanceOwnItem){
		try{
			List<String> dailyTotalItemList=new ArrayList<>();
			for(AcqInstanceOwnItem.AcqItem acqItem:acqInstanceOwnItem.getItemList()){
				if(acqItem.getDailyTotalCalculate()==1){
					dailyTotalItemList.add((acqItem.getItemCode()+"_total").toUpperCase());
				}
			}
			Iterator<Map.Entry<String, DailyTotalItem>> iterator = deviceInfo.getDailyTotalItemMap().entrySet().iterator();
			while (iterator.hasNext()) {
			    Map.Entry<String,  DeviceInfo.DailyTotalItem> entry = iterator.next();
			    String key = entry.getKey();
			    DeviceInfo.DailyTotalItem value = entry.getValue();
			    if(!StringManagerUtils.existOrNot(dailyTotalItemList, key, false)){
			    	iterator.remove();
			    }
			}
		}catch(Exception e){
			e.printStackTrace();
		}
		
	}
	
	public List<ProtocolItemResolutionData> AcqDataProcessing(DeviceInfo deviceInfo,String acqTime,AcqGroup acqGroup,ModbusProtocolConfig.Protocol protocol,
			AcqInstanceOwnItem acqInstanceOwnItem,
			List<ProtocolItemResolutionData> calItemResolutionDataList,
			List<KeyValue> acqDataList){
		List<ProtocolItemResolutionData> protocolItemResolutionDataList=new ArrayList<ProtocolItemResolutionData>();
		Map<String,DataMapping> loadProtocolMappingColumnByTitleMap=MemoryDataManagerTask.getProtocolMappingColumnByTitle(0);
		Map<String,DataMapping> protocolExtendedFieldColumnByTitleMap=MemoryDataManagerTask.getProtocolMappingColumnByTitle(1);
		Map<String,String> acqDataMap=new LinkedHashMap<>();
		
		if(acqGroup!=null &&acqGroup.getAddr()!=null && protocol!=null && acqInstanceOwnItem!=null){
			for(int i=0;i<acqGroup.getAddr().size();i++){
				String acqItemHighLowByte=acqGroup.getHighLowByte()!=null?acqGroup.getHighLowByte().get(i):"";
				for(int j=0;j<protocol.getItems().size();j++){
					String protocolItemHighLowByte=protocol.getItems().get(j).getHighLowByte()!=null?protocol.getItems().get(j).getHighLowByte():"";
					if(acqGroup.getAddr().get(i)==protocol.getItems().get(j).getAddr() 
							&& acqItemHighLowByte.equalsIgnoreCase(protocolItemHighLowByte)
							&& loadProtocolMappingColumnByTitleMap.containsKey(protocol.getItems().get(j).getTitle())
							){
						String value="";
						String title=protocol.getItems().get(j).getTitle();
						DataMapping dataMappingColumn=loadProtocolMappingColumnByTitleMap.get(title);
						String columnName=dataMappingColumn.getMappingColumn();
						
						if(acqGroup.getValue()!=null && acqGroup.getValue().size()>i && acqGroup.getValue().get(i)!=null && acqGroup.getValue().get(i).size()>0){
							value=StringManagerUtils.objectListToString(acqGroup.getValue().get(i), protocol.getItems().get(j));
						}
						String rawValue=value;
						String addr=protocol.getItems().get(j).getAddr()+"";
						
						String rawTitle=title;
						String columnDataType=protocol.getItems().get(j).getIFDataType();
						String resolutionMode=protocol.getItems().get(j).getResolutionMode()+"";
						String bitIndex="";
						String unit=protocol.getItems().get(j).getUnit();
						int sort=9999;
						
						KeyValue keyValue=new KeyValue(columnName,rawValue);
						acqDataList.add(keyValue);
						acqDataMap.put(columnName,rawValue);
						
						if(StringManagerUtils.existAcqItem(acqInstanceOwnItem.getItemList(), title, false)){
							AcqInstanceOwnItem.AcqItem thisAcqItem=null;
							for(AcqInstanceOwnItem.AcqItem acqItem:acqInstanceOwnItem.getItemList()){
								if(title.equalsIgnoreCase(acqItem.getItemName())){
									thisAcqItem=acqItem;
									break;
								}
							}
							
							if(thisAcqItem!=null && thisAcqItem.getDailyTotalCalculate()==1){
								String code=(columnName+"_total").toUpperCase();
								DeviceInfo.DailyTotalItem thisDailyTotalItem=deviceInfo.getDailyTotalItemMap().get(code);
								EnergyCalculateResponseData totalCalculateResponseData=energyCalaulate(deviceInfo,thisDailyTotalItem,acqTime,StringManagerUtils.stringToFloat(rawValue));
								if(totalCalculateResponseData!=null && totalCalculateResponseData.getResultStatus()==1){
									calItemResolutionDataList.add(new ProtocolItemResolutionData(thisAcqItem.getDailyTotalCalculateName(),thisAcqItem.getDailyTotalCalculateName(),
											totalCalculateResponseData.getCurrent().getToday().getKWattH()+"",
											totalCalculateResponseData.getCurrent().getToday().getKWattH()+"","",
											code,"","","",
											unit,1,1,0)
											);
									if(thisDailyTotalItem==null){
										thisDailyTotalItem=new DeviceInfo.DailyTotalItem();
									}
									thisDailyTotalItem.setAcqTime(acqTime);
									thisDailyTotalItem.setItemColumn(code);
									thisDailyTotalItem.setItemName(thisAcqItem.getDailyTotalCalculateName());
									thisDailyTotalItem.setTotalValue(StringManagerUtils.stringToFloat(rawValue));
									thisDailyTotalItem.setTodayValue(totalCalculateResponseData.getCurrent().getToday().getKWattH());
									
									deviceInfo.getDailyTotalItemMap().put(thisDailyTotalItem.getItemColumn(), thisDailyTotalItem);
								}
							}
							if(protocol.getItems().get(j).getResolutionMode()==1||protocol.getItems().get(j).getResolutionMode()==2){//如果是枚举量或数据量
								if(protocol.getItems().get(j).getMeaning()!=null&&protocol.getItems().get(j).getMeaning().size()>0){
									for(int l=0;l<protocol.getItems().get(j).getMeaning().size();l++){
										if(StringManagerUtils.isNotNull(value)&&StringManagerUtils.stringToFloat(value)==(protocol.getItems().get(j).getMeaning().get(l).getValue())){
											value=protocol.getItems().get(j).getMeaning().get(l).getMeaning();
											break;
										}
									}
								}
								ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(rawTitle,title,value,rawValue,addr,columnName,columnDataType,resolutionMode,bitIndex,unit,sort,0,0);
								protocolItemResolutionDataList.add(protocolItemResolutionData);
							}else if(protocol.getItems().get(j).getResolutionMode()==0){//如果是开关量
								boolean isMatch=false;
								if(protocol.getItems().get(j).getMeaning()!=null&&protocol.getItems().get(j).getMeaning().size()>0){
									int maxIndex=0;
									for(int l=0;l<protocol.getItems().get(j).getMeaning().size();l++){
										if(protocol.getItems().get(j).getMeaning().get(l).getValue()>maxIndex){
											maxIndex=protocol.getItems().get(j).getMeaning().get(l).getValue();
										}
									}
									String[] valueArr=new String[maxIndex+1];
									if(StringManagerUtils.isNotNull(value)){
										valueArr=value.split(",");
									}
									for(int l=0;l<protocol.getItems().get(j).getMeaning().size();l++){
										title=protocol.getItems().get(j).getMeaning().get(l).getMeaning();
										isMatch=false;
										for(int n=0;n<acqInstanceOwnItem.getItemList().size();n++){
											if(acqInstanceOwnItem.getItemList().get(n).getItemName().equalsIgnoreCase(protocol.getItems().get(j).getTitle()) 
													&&acqInstanceOwnItem.getItemList().get(n).getBitIndex()==protocol.getItems().get(j).getMeaning().get(l).getValue()
													){
												isMatch=true;
												break;
											}
										}
										if(!isMatch){
											continue;
										}
										if(StringManagerUtils.isNotNull(value) || true){
											boolean match=false;
											for(int m=0;valueArr!=null&&m<valueArr.length;m++){
												if(m==protocol.getItems().get(j).getMeaning().get(l).getValue()){
													bitIndex=protocol.getItems().get(j).getMeaning().get(l).getValue()+"";
													
													
													String status0=StringManagerUtils.isNotNull(protocol.getItems().get(j).getMeaning().get(l).getStatus0())?protocol.getItems().get(j).getMeaning().get(l).getStatus0():"关";
													String status1=StringManagerUtils.isNotNull(protocol.getItems().get(j).getMeaning().get(l).getStatus1())?protocol.getItems().get(j).getMeaning().get(l).getStatus1():"开";
													
													
													
													if(("bool".equalsIgnoreCase(columnDataType) || "boolean".equalsIgnoreCase(columnDataType)) && StringManagerUtils.isNotNull(valueArr[m])){
														value=("true".equalsIgnoreCase(valueArr[m]) || "1".equalsIgnoreCase(valueArr[m]))?status1:status0;
														rawValue=("true".equalsIgnoreCase(valueArr[m]) || "1".equalsIgnoreCase(valueArr[m]))?"1":"0";
													}else{
														value="";
														rawValue="";
													}
													ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(rawTitle,title,value,rawValue,addr,columnName,columnDataType,resolutionMode,bitIndex,unit,sort,0,0);
													protocolItemResolutionDataList.add(protocolItemResolutionData);
													match=true;
													break;
												}
											}
											if(!match){
												value="";
												rawValue="";
												bitIndex=protocol.getItems().get(j).getMeaning().get(l).getValue()+"";
												ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(rawTitle,title,value,rawValue,addr,columnName,columnDataType,resolutionMode,bitIndex,unit,sort,0,0);
												protocolItemResolutionDataList.add(protocolItemResolutionData);
											}
										}
									}
								}else{
									ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(rawTitle,title,value,rawValue,addr,columnName,columnDataType,resolutionMode,bitIndex,unit,sort,0,0);
									protocolItemResolutionDataList.add(protocolItemResolutionData);
								}
							}else{
								ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(rawTitle,title,value,rawValue,addr,columnName,columnDataType,resolutionMode,bitIndex,unit,sort,0,0);
								protocolItemResolutionDataList.add(protocolItemResolutionData);
							}
						}
						break;
					}
				}
			}
		}
		
		if(protocol.getExtendedFields()!=null && protocol.getExtendedFields().size()>0){
			for(int i=0;i<protocol.getExtendedFields().size();i++){
				String title=protocol.getExtendedFields().get(i).getTitle();
				if(protocol.getExtendedFields().get(i).getType()==0){
					DataMapping dataMapping=protocolExtendedFieldColumnByTitleMap.get(protocol.getExtendedFields().get(i).getTitle());
					if(dataMapping!=null){
						DataMapping dataMapping1=loadProtocolMappingColumnByTitleMap.get(protocol.getExtendedFields().get(i).getTitle1());
						DataMapping dataMapping2=loadProtocolMappingColumnByTitleMap.get(protocol.getExtendedFields().get(i).getTitle2());
						String mappingColumn1=dataMapping1!=null?dataMapping1.getMappingColumn():"";
						String mappingColumn2=dataMapping2!=null?dataMapping2.getMappingColumn():"";
						String extendedField=dataMapping.getMappingColumn();
						String extendedFieldValue="";
						if(acqDataMap.containsKey(mappingColumn1)){
							String value1=acqDataMap.get(mappingColumn1);
							if(StringManagerUtils.isNum(value1)){
								extendedFieldValue=value1;
								if(acqDataMap.containsKey(mappingColumn2)){
									String value2=acqDataMap.get(mappingColumn2);
									if(StringManagerUtils.isNum(value2)){
										if(protocol.getExtendedFields().get(i).getOperation()==1){
											extendedFieldValue=(StringManagerUtils.stringToFloat(value1)+StringManagerUtils.stringToFloat(value2))+"";
										}else if(protocol.getExtendedFields().get(i).getOperation()==2){
											extendedFieldValue=(StringManagerUtils.stringToFloat(value1)-StringManagerUtils.stringToFloat(value2))+"";
										}else if(protocol.getExtendedFields().get(i).getOperation()==3){
											extendedFieldValue=(StringManagerUtils.stringToFloat(value1)*StringManagerUtils.stringToFloat(value2))+"";
										}else if(protocol.getExtendedFields().get(i).getOperation()==4){
											if(StringManagerUtils.stringToFloat(value2)!=0){
												extendedFieldValue=(StringManagerUtils.stringToFloat(value1)/StringManagerUtils.stringToFloat(value2))+"";
											}else{
												extendedFieldValue="";
											}
										}
									}
								}
								extendedFieldValue=StringManagerUtils.dataFormat(StringManagerUtils.stringToFloat(extendedFieldValue)*protocol.getExtendedFields().get(i).getRatio()+"", protocol.getExtendedFields().get(i).getPrec())+"";
							}
							
						}
						
						if(protocol.getExtendedFields().get(i).getAdditionalConditions()==1 && StringManagerUtils.stringToFloat(extendedFieldValue)<0 ){
							extendedFieldValue="";
						}
						
						KeyValue keyValue=new KeyValue(extendedField,extendedFieldValue);
						acqDataList.add(keyValue);
						
						ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(
								title,
								title,
								extendedFieldValue,
								extendedFieldValue,
								"",
								extendedField,
								"",
								"7",
								"",
								protocol.getExtendedFields().get(i).getUnit(),
								1,
								5,0);
						protocolItemResolutionDataList.add(protocolItemResolutionData);
					}
				}else if(protocol.getExtendedFields().get(i).getType()==1){
					DataMapping dataMapping=protocolExtendedFieldColumnByTitleMap.get(protocol.getExtendedFields().get(i).getTitle());
					if(dataMapping!=null){
						DataMapping dataMapping1=loadProtocolMappingColumnByTitleMap.get(protocol.getExtendedFields().get(i).getTitle1());
						String mappingColumn1=dataMapping1!=null?dataMapping1.getMappingColumn():"";
						String extendedField=dataMapping.getMappingColumn();
						String extendedFieldValue="";
						
						
						if(acqDataMap.containsKey(mappingColumn1)){
							String value1=acqDataMap.get(mappingColumn1);
							extendedFieldValue=value1;
							if(StringManagerUtils.isInteger(value1)){
								if(protocol.getExtendedFields().get(i).getResolutionMode()!=0){//数据量或枚举量
									extendedFieldValue=StringManagerUtils.getIntegerHighOrLowByte(StringManagerUtils.stringToInteger(extendedFieldValue),protocol.getExtendedFields().get(i).getHighLowByte())+"";
								}else{//开关量
									byte[] bytes=StringManagerUtils.intTo16BitArray(StringManagerUtils.stringToInteger(extendedFieldValue),protocol.getExtendedFields().get(i).getHighLowByte());
									//翻转
									org.apache.commons.lang3.ArrayUtils.reverse(bytes);
									extendedFieldValue=StringManagerUtils.join(bytes, ",");
								}
							}
						}
						
						KeyValue keyValue=new KeyValue(extendedField,extendedFieldValue);
						acqDataList.add(keyValue);
						
						if(protocol.getExtendedFields().get(i).getResolutionMode()!=0){//数据量或枚举量
							String value=extendedFieldValue;
							
							if(StringManagerUtils.isNotNull(value) && protocol.getExtendedFields().get(i).getMeaning()!=null && protocol.getExtendedFields().get(i).getMeaning().size()>0){
								for(int l=0;l<protocol.getExtendedFields().get(i).getMeaning().size();l++){
									if(StringManagerUtils.stringToFloat(value)==(protocol.getExtendedFields().get(i).getMeaning().get(l).getValue())){
										value=protocol.getExtendedFields().get(i).getMeaning().get(l).getMeaning();
										break;
									}
								}
							}
							
							ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(
									title,
									title,
									value,
									extendedFieldValue,
									"",
									extendedField,
									"",
									protocol.getExtendedFields().get(i).getResolutionMode()+"",
									"",
									protocol.getExtendedFields().get(i).getUnit(),
									1,
									5,0);
							protocolItemResolutionDataList.add(protocolItemResolutionData);
						}else{//开关量
							String value=extendedFieldValue;
							String rawValue=value;
							if(StringManagerUtils.isNotNull(value) && value.split(",").length==8 && protocol.getExtendedFields().get(i).getMeaning()!=null && protocol.getExtendedFields().get(i).getMeaning().size()>0){
								String[] valueArr=value.split(",");
								for(ModbusProtocolConfig.ItemsMeaning itemsMeaning:protocol.getExtendedFields().get(i).getMeaning()){
									int bitIndex=itemsMeaning.getValue();
									String status0=StringManagerUtils.isNotNull(itemsMeaning.getStatus0())?itemsMeaning.getStatus0():"关";
									String status1=StringManagerUtils.isNotNull(itemsMeaning.getStatus1())?itemsMeaning.getStatus1():"开";
									String rawTitle=title;
									title=itemsMeaning.getMeaning();
									
									if(valueArr.length>bitIndex){
										value=("true".equalsIgnoreCase(valueArr[bitIndex]) || "1".equalsIgnoreCase(valueArr[bitIndex]))?status1:status0;
										rawValue=("true".equalsIgnoreCase(valueArr[bitIndex]) || "1".equalsIgnoreCase(valueArr[bitIndex]))?"1":"0";
									}else{
										value="";
										rawValue="";
									}
									
									ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(
											rawTitle,
											title,
											value,
											rawValue,
											"",
											extendedField,
											"",
											protocol.getExtendedFields().get(i).getResolutionMode()+"",
											bitIndex+"",
											protocol.getExtendedFields().get(i).getUnit(),
											1,
											5,0);
									protocolItemResolutionDataList.add(protocolItemResolutionData);
								}
							}else{
								ProtocolItemResolutionData protocolItemResolutionData =new ProtocolItemResolutionData(
										title,
										title,
										extendedFieldValue,
										extendedFieldValue,
										"",
										extendedField,
										"",
										protocol.getExtendedFields().get(i).getResolutionMode()+"",
										"",
										protocol.getExtendedFields().get(i).getUnit(),
										1,
										5,0);
								protocolItemResolutionDataList.add(protocolItemResolutionData);
							}
						}
						
					}
				}
			}
		}
		
		return protocolItemResolutionDataList;
	}
	
	public int RunStatusProcessing(String rawValue,String code,String bitIndex){
		int runStatus=2;
		try{
			ProtocolRunStatusConfig protocolRunStatusConfig=MemoryDataManagerTask.getProtocolRunStatusConfig(code);
			if(protocolRunStatusConfig!=null && StringManagerUtils.isNotNull(rawValue) && StringManagerUtils.isNumber(rawValue)){
				if(protocolRunStatusConfig.getResolutionMode()==0){
					if(bitIndex.equalsIgnoreCase(protocolRunStatusConfig.getBitIndex()+"")){
						int rawRunStatus=StringManagerUtils.stringToInteger(rawValue);
						if(StringManagerUtils.existOrNot(protocolRunStatusConfig.getRunValue(), rawRunStatus)){
							runStatus=1;
						}else if(StringManagerUtils.existOrNot(protocolRunStatusConfig.getStopValue(), rawRunStatus)){
							runStatus=0;
						}
					}
				}else if(protocolRunStatusConfig.getResolutionMode()==1){
					int rawRunStatus=StringManagerUtils.stringToInteger(rawValue);
					if(StringManagerUtils.existOrNot(protocolRunStatusConfig.getRunValue(), rawRunStatus)){
						runStatus=1;
					}else if(StringManagerUtils.existOrNot(protocolRunStatusConfig.getStopValue(), rawRunStatus)){
						runStatus=0;
					}else{
					}
				}else if(protocolRunStatusConfig.getResolutionMode()==2){
					if(protocolRunStatusConfig.getRunConditionList()!=null && protocolRunStatusConfig.getRunConditionList().size()>0){
						float rawRunStatus=StringManagerUtils.stringToFloat(rawValue);
						boolean runConditionMatch=false;
						boolean stopConditionMatch=false;
						for(int k=0;k<protocolRunStatusConfig.getRunConditionList().size();k++){
							if(protocolRunStatusConfig.getRunConditionList().get(k).getLogic()==1){//大于
								if(rawRunStatus>protocolRunStatusConfig.getRunConditionList().get(k).getValue()){
									runConditionMatch=true;
								}else{
									runConditionMatch=false;
									break;
								}
							}else if(protocolRunStatusConfig.getRunConditionList().get(k).getLogic()==2){//大于等于
								if(rawRunStatus>=protocolRunStatusConfig.getRunConditionList().get(k).getValue()){
									runConditionMatch=true;
								}else{
									runConditionMatch=false;
									break;
								}
							}else if(protocolRunStatusConfig.getRunConditionList().get(k).getLogic()==3){//大于等于
								if(rawRunStatus<=protocolRunStatusConfig.getRunConditionList().get(k).getValue()){
									runConditionMatch=true;
								}else{
									runConditionMatch=false;
									break;
								}
							}else if(protocolRunStatusConfig.getRunConditionList().get(k).getLogic()==4){//小于
								if(rawRunStatus<protocolRunStatusConfig.getRunConditionList().get(k).getValue()){
									runConditionMatch=true;
								}else{
									runConditionMatch=false;
									break;
								}
							}
						}
						
						for(int k=0;k<protocolRunStatusConfig.getStopConditionList().size();k++){
							if(protocolRunStatusConfig.getStopConditionList().get(k).getLogic()==1){//大于
								if(rawRunStatus>protocolRunStatusConfig.getStopConditionList().get(k).getValue()){
									stopConditionMatch=true;
								}else{
									stopConditionMatch=false;
									break;
								}
							}else if(protocolRunStatusConfig.getStopConditionList().get(k).getLogic()==2){//大于等于
								if(rawRunStatus>=protocolRunStatusConfig.getStopConditionList().get(k).getValue()){
									stopConditionMatch=true;
								}else{
									stopConditionMatch=false;
									break;
								}
							}else if(protocolRunStatusConfig.getStopConditionList().get(k).getLogic()==3){//大于等于
								if(rawRunStatus<=protocolRunStatusConfig.getStopConditionList().get(k).getValue()){
									stopConditionMatch=true;
								}else{
									stopConditionMatch=false;
									break;
								}
							}else if(protocolRunStatusConfig.getStopConditionList().get(k).getLogic()==4){//小于
								if(rawRunStatus<protocolRunStatusConfig.getStopConditionList().get(k).getValue()){
									stopConditionMatch=true;
								}else{
									stopConditionMatch=false;
									break;
								}
							}
						}
						
						if(runConditionMatch){
							runStatus=1;
						}else if(stopConditionMatch){
							runStatus=0;
						}
					}
				}
			}
		}catch(Exception e){
			e.printStackTrace();
		}finally{
			
		}
		return runStatus;
	}
	
	public CommResponseData commEffCalaulate(DeviceInfo deviceInfo,String acqTime,int commStatus){
		CommResponseData commResponseData=null;
		String commRequest="{"
				+ "\"AKString\":\"\","
				+ "\"WellName\":\""+deviceInfo.getDeviceName()+"\","
				+ "\"OffsetHour\":"+Config.getInstance().configFile.getAp().getReport().getOffsetHour()+",";
		if(StringManagerUtils.isNotNull(deviceInfo.getOnLineAcqTime())&&StringManagerUtils.isNotNull(deviceInfo.getOnLineCommRange())){
			commRequest+= "\"Last\":{"
					+ "\"AcqTime\": \""+deviceInfo.getOnLineAcqTime()+"\","
					+ "\"CommStatus\": "+(deviceInfo.getOnLineCommStatus()>0?true:false)+","
					+ "\"CommEfficiency\": {"
					+ "\"Efficiency\": "+deviceInfo.getOnLineCommEff()+","
					+ "\"Time\": "+deviceInfo.getOnLineCommTime()+","
					+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(deviceInfo.getOnLineCommRange())+""
					+ "}"
					+ "},";
		}	
		commRequest+= "\"Current\": {"
				+ "\"AcqTime\":\""+acqTime+"\","
				+ "\"CommStatus\":"+(commStatus==1?true:false)+""
				+ "}"
				+ "}";
		commResponseData=CalculateUtils.commCalculate(commRequest);
	
		return commResponseData;
	}
	
	public TimeEffResponseData tiemEffCalaulate(DeviceInfo deviceInfo,String acqTime,int runStatus){
		TimeEffResponseData timeEffResponseData=null;
		String tiemEffRequest="{"
				+ "\"AKString\":\"\","
				+ "\"WellName\":\""+deviceInfo.getDeviceName()+"\","
				+ "\"OffsetHour\":"+Config.getInstance().configFile.getAp().getReport().getOffsetHour()+",";
		if(StringManagerUtils.isNotNull(deviceInfo.getRunStatusAcqTime())&&StringManagerUtils.isNotNull(deviceInfo.getRunRange())){
			tiemEffRequest+= "\"Last\":{"
					+ "\"AcqTime\": \""+deviceInfo.getRunStatusAcqTime()+"\","
					+ "\"RunStatus\": "+(deviceInfo.getRunStatus()==1?true:false)+","
					+ "\"RunEfficiency\": {"
					+ "\"Efficiency\": "+deviceInfo.getRunEff()+","
					+ "\"Time\": "+deviceInfo.getRunTime()+","
					+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(deviceInfo.getRunRange())+""
					+ "}"
					+ "},";
		}	
		tiemEffRequest+= "\"Current\": {"
				+ "\"AcqTime\":\""+acqTime+"\","
				+ "\"RunStatus\":"+(runStatus==1?true:false)+""
				+ "}"
				+ "}";
		timeEffResponseData=CalculateUtils.runCalculate(tiemEffRequest);
	
		return timeEffResponseData;
	}
	
	public EnergyCalculateResponseData energyCalaulate(DeviceInfo deviceInfo,DeviceInfo.DailyTotalItem thisDailyTotalItem,String acqTime,float totalKWattH){
		EnergyCalculateResponseData energyCalculateResponseData=null;

		String energyRequest="{"
				+ "\"AKString\":\"\","
				+ "\"WellName\":\""+deviceInfo.getDeviceName()+"\","
				+ "\"OffsetHour\":"+Config.getInstance().configFile.getAp().getReport().getOffsetHour()+",";
		if(thisDailyTotalItem!=null){
			energyRequest+= "\"Last\":{"
					+ "\"AcqTime\": \""+thisDailyTotalItem.getAcqTime()+"\","
					+ "\"Total\":{"
					+ "\"KWattH\":"+thisDailyTotalItem.getTotalValue()
					+ "},\"Today\":{"
					+ "\"KWattH\":"+thisDailyTotalItem.getTodayValue()
					+ "}"
					+ "},";
		}	
		energyRequest+= "\"Current\": {"
				+ "\"AcqTime\":\""+acqTime+"\","
				+ "\"Total\":{"
				+ "\"KWattH\":"+totalKWattH
				+ "}"
				+ "}"
				+ "}";
		energyCalculateResponseData=CalculateUtils.energyCalculate(energyRequest);
	
		return energyCalculateResponseData;
	}
	
	public String getWebSocketSendData(DeviceInfo deviceInfo,String acqTime,UserInfo userInfo,String loginUserLanguage,
			List<AcquisitionItemInfo> acquisitionItemInfoList,
			DisplayInstanceOwnItem displayInstanceOwnItem,int items,
			String functionCode,int commAlarmLevel,int runAlarmLevel,
			SRPCalculateResponseData srpCalculateResponseData,SRPCalculateRequestData srpCalculateRequestData,int resultAlarmLevel,
			AlarmShowStyle alarmShowStyle,
			ModbusProtocolConfig.Protocol protocol,
			int checkSign){
		StringBuffer webSocketSendData = new StringBuffer();
		StringBuffer displayItemInfo_json = new StringBuffer();
		StringBuffer allItemInfo_json = new StringBuffer();
		
		StringBuffer wellBoreChartsData = new StringBuffer();
		StringBuffer surfaceChartsData = new StringBuffer();
		
		Map<String,String>  LanguageResourceMap=MemoryDataManagerTask.getLanguageResource(loginUserLanguage);
		
		WorkType workType=null;
		if(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1){
			workType=MemoryDataManagerTask.getWorkTypeByCode(srpCalculateResponseData.getCalculationStatus().getResultCode()+"",loginUserLanguage);
		}
		
		String productionUnit=Config.getInstance().configFile.getAp().getOthers().getProductionUnit();
		//井筒分析图形数据
		StringBuffer pumpFSDiagramStrBuff = new StringBuffer();
		int rodCNT=0;
		String rodStressRatio1="0",rodStressRatio2="0",rodStressRatio3="0",rodStressRatio4="0";
		String rodStressRangeRatio1="0",rodStressRangeRatio2="0",rodStressRangeRatio3="0",rodStressRangeRatio4="0";
		if(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232){
			int curvecount=srpCalculateResponseData.getFESDiagram().getS().get(0).size();
			int pointcount=srpCalculateResponseData.getFESDiagram().getS().size();
			if(pointcount<srpCalculateResponseData.getFESDiagram().getF().size()){
				pointcount=srpCalculateResponseData.getFESDiagram().getF().size();
			}
			for(int i=0;i<curvecount;i++){
				for(int j=0;j<pointcount;j++){
					pumpFSDiagramStrBuff.append(srpCalculateResponseData.getFESDiagram().getS().get(j).get(i)+",");//位移
					pumpFSDiagramStrBuff.append(srpCalculateResponseData.getFESDiagram().getF().get(j).get(i)+",");//载荷
				}
				if(pumpFSDiagramStrBuff.toString().endsWith(",")){
					pumpFSDiagramStrBuff.deleteCharAt(pumpFSDiagramStrBuff.length() - 1);
				}
				pumpFSDiagramStrBuff.append("#");
			}
			if(pumpFSDiagramStrBuff.toString().endsWith("#")){
				pumpFSDiagramStrBuff.deleteCharAt(pumpFSDiagramStrBuff.length() - 1);
			}
		}else{
			if(srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null 
					&& srpCalculateRequestData.getFESDiagram().getS()!=null 
					&& srpCalculateRequestData.getFESDiagram().getF()!=null
					){
				for(int i=0;i<srpCalculateRequestData.getFESDiagram().getS().size() && i<srpCalculateRequestData.getFESDiagram().getF().size();i++){
					pumpFSDiagramStrBuff.append(srpCalculateRequestData.getFESDiagram().getS().get(i)+",").append(srpCalculateRequestData.getFESDiagram().getF().get(i)+",");
				}
				if(pumpFSDiagramStrBuff.toString().endsWith(",")){
		        	pumpFSDiagramStrBuff=pumpFSDiagramStrBuff.deleteCharAt(pumpFSDiagramStrBuff.length() - 1);
		        }
			}
		}
		
		if(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232){
			if(srpCalculateResponseData.getRodString()!=null && srpCalculateResponseData.getRodString().getEveryRod()!=null){
				rodCNT=srpCalculateResponseData.getRodString().getCNT();
				for(int i=0;i<srpCalculateResponseData.getRodString().getEveryRod().size();i++){
					if(i==0){
		        		rodStressRatio1=srpCalculateResponseData.getRodString().getEveryRod().get(i).getMaxStressRatio()+"";
		        		rodStressRangeRatio1=srpCalculateResponseData.getRodString().getEveryRod().get(i).getStressRangeRatio()+"";
		        	}else if(i==1){
		        		rodStressRatio2=srpCalculateResponseData.getRodString().getEveryRod().get(i).getMaxStressRatio()+"";
		        		rodStressRangeRatio2=srpCalculateResponseData.getRodString().getEveryRod().get(i).getStressRangeRatio()+"";
		        	}else if(i==2){
		        		rodStressRatio3=srpCalculateResponseData.getRodString().getEveryRod().get(i).getMaxStressRatio()+"";
		        		rodStressRangeRatio3=srpCalculateResponseData.getRodString().getEveryRod().get(i).getStressRangeRatio()+"";
		        	}else if(i==3){
		        		rodStressRatio4=srpCalculateResponseData.getRodString().getEveryRod().get(i).getMaxStressRatio()+"";
		        		rodStressRangeRatio4=srpCalculateResponseData.getRodString().getEveryRod().get(i).getStressRangeRatio()+"";
		        	}
				}
			}
		}
		wellBoreChartsData.append("{");
		surfaceChartsData.append("{");
		
		int resultStatus=0;
		if(srpCalculateResponseData!=null && srpCalculateResponseData.getCalculationStatus()!=null){
			resultStatus=srpCalculateResponseData.getCalculationStatus().getResultStatus();
		}
		if(deviceInfo.getCalculateType()==1){
			wellBoreChartsData.append("\"success\":true,");
			wellBoreChartsData.append("\"resultStatus\":"+resultStatus+",");
			wellBoreChartsData.append("\"deviceId\":"+deviceInfo.getId()+",");
			wellBoreChartsData.append("\"deviceName\":\""+deviceInfo.getDeviceName()+"\",");
			wellBoreChartsData.append("\"acqTime\":\""+(srpCalculateRequestData!=null&&srpCalculateRequestData.getFESDiagram()!=null&&srpCalculateRequestData.getFESDiagram().getAcqTime()!=null?srpCalculateRequestData.getFESDiagram().getAcqTime():"")+"\",");
			
			wellBoreChartsData.append("\"pointCount\":\""+(srpCalculateRequestData!=null&&srpCalculateRequestData.getFESDiagram()!=null?srpCalculateRequestData.getFESDiagram().getS().size():"")+"\",");
			wellBoreChartsData.append("\"upperLoadLine\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1?srpCalculateResponseData.getFESDiagram().getUpperLoadLine():"")+"\",");
			wellBoreChartsData.append("\"lowerLoadLine\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1?srpCalculateResponseData.getFESDiagram().getLowerLoadLine():"")+"\",");
			
			String fmax="",fmin="",deltaF="";
			if(srpCalculateResponseData!=null&&(srpCalculateResponseData.getCalculationStatus().getResultStatus()==1||srpCalculateResponseData.getCalculationStatus().getResultStatus()==-99)){
				if(srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getFMax()!=null&&srpCalculateResponseData.getFESDiagram().getFMax().size()>0){
					fmax=srpCalculateResponseData.getFESDiagram().getFMax().get(0)+"";
				}
				if(srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getFMin()!=null&&srpCalculateResponseData.getFESDiagram().getFMin().size()>0){
					fmin=srpCalculateResponseData.getFESDiagram().getFMin().get(0)+"";
				}
				if(srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getDeltaF()!=null&&srpCalculateResponseData.getFESDiagram().getDeltaF().size()>0){
					deltaF=srpCalculateResponseData.getFESDiagram().getDeltaF().get(0)+"";
				}
			}
			
			wellBoreChartsData.append("\"fmax\":\""+fmax+"\",");
			wellBoreChartsData.append("\"fmin\":\""+fmin+"\",");
			wellBoreChartsData.append("\"deltaF\":\""+deltaF+"\",");
			
			wellBoreChartsData.append("\"stroke\":\""+(srpCalculateRequestData!=null&&srpCalculateRequestData.getFESDiagram()!=null?srpCalculateRequestData.getFESDiagram().getStroke():"")+"\",");
			wellBoreChartsData.append("\"spm\":\""+(srpCalculateRequestData!=null&&srpCalculateRequestData.getFESDiagram()!=null?srpCalculateRequestData.getFESDiagram().getSPM():"")+"\",");
			
			wellBoreChartsData.append("\"liquidProduction\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232?(productionUnit.equalsIgnoreCase("ton")?srpCalculateResponseData.getProduction().getLiquidWeightProduction():srpCalculateResponseData.getProduction().getLiquidVolumetricProduction()):"")+"\",");
			wellBoreChartsData.append("\"resultName\":\""+(workType!=null?workType.getResultName():"")+"\",");
			wellBoreChartsData.append("\"optimizationSuggestion\":\""+(workType!=null?workType.getOptimizationSuggestion():"")+"\",");
			wellBoreChartsData.append("\"resultCode\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1?srpCalculateResponseData.getCalculationStatus().getResultCode():"")+"\",");
			
			wellBoreChartsData.append("\"rodCNT\":"+rodCNT+",");
			wellBoreChartsData.append("\"rodStressRatio1\":\""+rodStressRatio1+"\",");
			wellBoreChartsData.append("\"rodStressRatio2\":\""+rodStressRatio2+"\",");
			wellBoreChartsData.append("\"rodStressRatio3\":\""+rodStressRatio3+"\",");
			wellBoreChartsData.append("\"rodStressRatio4\":\""+rodStressRatio4+"\",");
			wellBoreChartsData.append("\"rodStressRangeRatio1\":"+rodStressRangeRatio1+",");
			wellBoreChartsData.append("\"rodStressRangeRatio2\":"+rodStressRangeRatio2+",");
			wellBoreChartsData.append("\"rodStressRangeRatio3\":"+rodStressRangeRatio3+",");
			wellBoreChartsData.append("\"rodStressRangeRatio4\":"+rodStressRangeRatio4+",");
			
			wellBoreChartsData.append("\"pumpEff1\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232?StringManagerUtils.dataAccuracyConversion(srpCalculateResponseData.getPumpEfficiency().getPumpEff1()*100+"",2):"")+"\",");
			wellBoreChartsData.append("\"pumpEff2\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232?StringManagerUtils.dataAccuracyConversion(srpCalculateResponseData.getPumpEfficiency().getPumpEff2()*100+"",2):"")+"\",");
			wellBoreChartsData.append("\"pumpEff3\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232?StringManagerUtils.dataAccuracyConversion(srpCalculateResponseData.getPumpEfficiency().getPumpEff3()*100+"",2):"")+"\",");
			wellBoreChartsData.append("\"pumpEff4\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232?StringManagerUtils.dataAccuracyConversion(srpCalculateResponseData.getPumpEfficiency().getPumpEff4()*100+"",2):"")+"\",");
			wellBoreChartsData.append("\"pumpEff\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232?StringManagerUtils.dataAccuracyConversion(srpCalculateResponseData.getPumpEfficiency().getPumpEff()*100+"",2):"")+"\",");
			
			wellBoreChartsData.append("\"pumpFSDiagramData\":\""+pumpFSDiagramStrBuff.toString()+"\",");
			wellBoreChartsData.append("\"positionCurveData\":\""+((srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null && srpCalculateRequestData.getFESDiagram().getS()!=null)?(StringUtils.join(srpCalculateRequestData.getFESDiagram().getS(), ",")):"")+"\",");
			wellBoreChartsData.append("\"loadCurveData\":\""+((srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null && srpCalculateRequestData.getFESDiagram().getF()!=null)?(StringUtils.join(srpCalculateRequestData.getFESDiagram().getF(), ",")):"")+"\"");
			
			
			
			//地面分析图形数据
			surfaceChartsData.append("\"success\":true,");
			surfaceChartsData.append("\"resultStatus\":"+resultStatus+",");
			surfaceChartsData.append("\"deviceName\":\""+deviceInfo.getDeviceName()+"\",");
			surfaceChartsData.append("\"acqTime\":\""+((srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null&&srpCalculateRequestData.getFESDiagram().getAcqTime()!=null)?srpCalculateRequestData.getFESDiagram().getAcqTime():"")+"\",");
			
			surfaceChartsData.append("\"upStrokeWattMax\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null?srpCalculateResponseData.getFESDiagram().getUpStrokeWattMax():"")+"\",");
			surfaceChartsData.append("\"downStrokeWattMax\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null?srpCalculateResponseData.getFESDiagram().getDownStrokeWattMax():"")+"\",");
			surfaceChartsData.append("\"wattDegreeBalance\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null?srpCalculateResponseData.getFESDiagram().getWattDegreeBalance():"")+"\",");
			surfaceChartsData.append("\"upStrokeIMax\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null?srpCalculateResponseData.getFESDiagram().getUpStrokeIMax():"")+"\",");
			surfaceChartsData.append("\"downStrokeIMax\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null?srpCalculateResponseData.getFESDiagram().getDownStrokeIMax():"")+"\",");
			surfaceChartsData.append("\"iDegreeBalance\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null?srpCalculateResponseData.getFESDiagram().getIDegreeBalance():"")+"\",");
			surfaceChartsData.append("\"deltaRadius\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null?StringManagerUtils.dataAccuracyConversion(srpCalculateResponseData.getFESDiagram().getDeltaRadius()*100+"",2):"")+"\",");
			
			surfaceChartsData.append("\"positionCurveData\":\""+((srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null && srpCalculateRequestData.getFESDiagram().getS()!=null)?(StringUtils.join(srpCalculateRequestData.getFESDiagram().getS(), ",")):"")+"\",");
			surfaceChartsData.append("\"loadCurveData\":\""+((srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null && srpCalculateRequestData.getFESDiagram().getF()!=null)?(StringUtils.join(srpCalculateRequestData.getFESDiagram().getF(), ",")):"")+"\",");
			surfaceChartsData.append("\"powerCurveData\":\""+((srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null && srpCalculateRequestData.getFESDiagram().getWatt()!=null)?(StringUtils.join(srpCalculateRequestData.getFESDiagram().getWatt(), ",")):"")+"\",");
			surfaceChartsData.append("\"currentCurveData\":\""+((srpCalculateRequestData!=null && srpCalculateRequestData.getFESDiagram()!=null && srpCalculateRequestData.getFESDiagram().getI()!=null)?(StringUtils.join(srpCalculateRequestData.getFESDiagram().getI(), ",")):"")+"\",");
			
			surfaceChartsData.append("\"crankAngle\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getCrankAngle()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getCrankAngle(), ","):"")+"\",");
			surfaceChartsData.append("\"loadRorque\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getLoadTorque()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getLoadTorque(), ","):"")+"\",");
			surfaceChartsData.append("\"crankTorque\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getCrankTorque()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getCrankTorque(), ","):"")+"\",");
			surfaceChartsData.append("\"currentBalanceTorque\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getCurrentBalanceTorque()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getCurrentBalanceTorque(), ","):"")+"\",");
			surfaceChartsData.append("\"currentNetTorque\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getCurrentNetTorque()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getCurrentNetTorque(), ","):"")+"\",");
			surfaceChartsData.append("\"expectedBalanceTorque\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getExpectedBalanceTorque()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getExpectedBalanceTorque(), ","):"")+"\",");
			surfaceChartsData.append("\"expectedNetTorque\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getExpectedNetTorque()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getExpectedNetTorque(), ","):"")+"\",");
			surfaceChartsData.append("\"polishrodV\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getV()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getV(), ","):"")+"\",");
			surfaceChartsData.append("\"polishrodA\":\""+(srpCalculateResponseData!=null&&srpCalculateResponseData.getFESDiagram()!=null&&srpCalculateResponseData.getFESDiagram().getA()!=null?StringUtils.join(srpCalculateResponseData.getFESDiagram().getA(), ","):"")+"\"");
		}
		wellBoreChartsData.append("}");
		surfaceChartsData.append("}");
		
		String columns = "[";
		for(int i=1;i<=items;i++){
			columns+= "{ \"header\":\""+LanguageResourceMap.get("variable")+"\",\"dataIndex\":\"name"+i+"\",\"children\":[] },"
					+ "{ \"header\":\""+LanguageResourceMap.get("value")+"\",\"dataIndex\":\"value"+i+"\",\"children\":[] }";
			if(i<items){
				columns+=",";
			}
		}
		columns+= "]";
		
		webSocketSendData.append("{ \"success\":true,\"functionCode\":\""+functionCode+"\","
				+ "\"deviceId\":"+deviceInfo.getId()+","
				+ "\"deviceName\":\""+deviceInfo.getDeviceName()+"\","
				+ "\"orgId\":"+deviceInfo.getOrgId()+","
				+ "\"deviceType\":"+deviceInfo.getDeviceType()+","
				+ "\"acqTime\":\""+acqTime+"\","
				+ "\"columns\":"+columns+","
				+ "\"checkSign\":"+checkSign+","
				+ "");
		webSocketSendData.append("\"commAlarmLevel\":"+commAlarmLevel+",");
		webSocketSendData.append("\"runAlarmLevel\":"+runAlarmLevel+",");
		webSocketSendData.append("\"resultAlarmLevel\":"+resultAlarmLevel+",");
		webSocketSendData.append("\"totalRoot\":[");
		displayItemInfo_json.append("[");
		allItemInfo_json.append("[");
		webSocketSendData.append("{\"name1\":\""+deviceInfo.getDeviceName()+":"+acqTime+" "+LanguageResourceMap.get("online")+"\"},");
		
		
		for(int j=0;j<acquisitionItemInfoList.size();j++){
			 AcquisitionItemInfo info = acquisitionItemInfoList.get(j);
			 // 计算是否是真实报警
			 boolean isSuppressed = (info.getSuppressStatus() == 2);
			 boolean pushTriggerAlarm = info.getTriggerAlarm(); 
			 int realAlarmLevel = info.getAlarmLevel();
			String column=info.getColumn();
			if(
					(info.getType()==0 && "0".equalsIgnoreCase(info.getResolutionMode()))
					|| (info.getType()==5 && "0".equalsIgnoreCase(info.getResolutionMode()))
					){
				column+="_"+info.getBitIndex();
			}
			String value=info.getValue();
			String columnName=info.getTitle();
			if(column.equalsIgnoreCase("RunStatusName") || column.equalsIgnoreCase("RunStatus")){
				if(StringManagerUtils.stringToInteger(info.getRawValue())==1){
					value=LanguageResourceMap.get("run");
				}else if(StringManagerUtils.isNotNull(info.getRawValue()) && StringManagerUtils.stringToInteger(info.getRawValue())==0){
					value=LanguageResourceMap.get("stop");
				}else{
					value=LanguageResourceMap.get("emptyMsg");
				}
				columnName=LanguageResourceMap.get("runStatus");
			}else if(column.equalsIgnoreCase("ResultName") || column.equalsIgnoreCase("ResultCode")){
				workType=MemoryDataManagerTask.getWorkTypeByCode(info.getRawValue(),loginUserLanguage);
				if(workType!=null){
					value=workType.getResultName();
				}
				columnName=LanguageResourceMap.get("FSDiagramWorkType");
			}
			
			//将 triggerAlarm 和 alertId 带给前端
			String alarmInfo=info.getAlarmInfo();
			if(StringManagerUtils.isNotNull(alarmInfo)){
				if(info.getAlarmType()==2 || info.getAlarmType()==5){
					if(StringManagerUtils.existOrNot(MemoryDataManagerTask.getLanguageResourceValueList("highAlarm"), alarmInfo, true)){
						alarmInfo=LanguageResourceMap.get("highAlarm");
					}else if(StringManagerUtils.existOrNot(MemoryDataManagerTask.getLanguageResourceValueList("lowAlarm"), alarmInfo, true)){
						alarmInfo=LanguageResourceMap.get("lowAlarm");
					}
				}else{
					alarmInfo=value;
				}
			}
			allItemInfo_json.append("{\"columnName\":\""+columnName+"\","
		            + "\"column\":\""+column+"\","
		            + "\"value\":\""+value+"\","
		            + "\"rawValue\":\""+info.getRawValue()+"\","
		            + "\"columnDataType\":\""+info.getDataType()+"\","
		            + "\"resolutionMode\":\""+info.getResolutionMode()+"\","
		            + "\"triggerAlarm\":" + pushTriggerAlarm + ","
		            + "\"pendingDelay\":" + info.getPendingDelay() + "," 
		            + "\"alertId\":" + (info.getAlertId() != null ? info.getAlertId() : "null") + ","
		            + "\"alarmType\":"+(info.getAlarmType())+","
		            + "\"alarminfo\":\""+(alarmInfo)+"\","
		            + "\"ackStatus\":" + (info.getAckStatus() != null ? info.getAckStatus() : "null") + ","
		            + "\"suppressStatus\":" + info.getSuppressStatus() + ","
		            + "\"suppressEndTime\":\"" + (info.getSuppressEndTime() != null ? info.getSuppressEndTime() : "") + "\","
		            + "\"alarmLevel\":"+realAlarmLevel+"},");
		}
		
		
		//筛选
		List<AcquisitionItemInfo> userAcquisitionItemInfoList=new ArrayList<AcquisitionItemInfo>();
		
		List<AcquisitionItemInfo> displayItemInfoList=new ArrayList<AcquisitionItemInfo>();
		for(DisplayInstanceOwnItem.DisplayItem displayItem:displayInstanceOwnItem.getItemList()){
			if(displayItem.getType()!=2){
				AcquisitionItemInfo acquisitionItemInfo=StringManagerUtils.getAcquisitionItem(acquisitionItemInfoList,displayItem);
				if(acquisitionItemInfo!=null){
					acquisitionItemInfo.setDisplayItemId(displayItem.getItemId());
					displayItemInfoList.add(acquisitionItemInfo);
				}else{
					acquisitionItemInfo=new AcquisitionItemInfo();
					String title=displayItem.getItemName();
					if(displayItem.getType()==0){
						ModbusProtocolConfig.Items item=MemoryDataManagerTask.getProtocolItem(protocol, displayItem.getItemName());
						if(item!=null){
							acquisitionItemInfo.setAddr(item.getAddr());
							acquisitionItemInfo.setDataType(item.getIFDataType());
							acquisitionItemInfo.setResolutionMode(item.getResolutionMode()+"");
							acquisitionItemInfo.setUnit(item.getUnit());
							acquisitionItemInfo.setType(0);
						}
					}else if(displayItem.getType()==5){
						ModbusProtocolConfig.ExtendedField extendedField=MemoryDataManagerTask.getProtocolExtendedField(protocol, displayItem.getItemName());
						if(extendedField!=null){
							if(extendedField.getType()==1 && extendedField.getResolutionMode()==0){
								ModbusProtocolConfig.ItemsMeaning itemsMeaning=MemoryDataManagerTask.getProtocolItemMeaning(extendedField, displayItem.getBitIndex()+"");
								if(itemsMeaning!=null){
									title=itemsMeaning.getMeaning();
								}
							}
							
							acquisitionItemInfo.setUnit(extendedField.getUnit());
							
						}
					}else if(displayItem.getType()==1){
						if(!displayItem.getItemCode().toUpperCase().endsWith("_TOTAL")){
							CalItem calItem=MemoryDataManagerTask.getCalItemByCode(displayItem.getItemCode(), "zh_CN");
							if(calItem!=null){
								acquisitionItemInfo.setUnit(calItem.getUnit());
							}
						}else{
							ModbusProtocolConfig.Items sourceItem=MemoryDataManagerTask.getProtocolItemByMappingColumn(protocol, displayItem.getItemCode().toUpperCase().replace("_TOTAL", ""));
							if(sourceItem!=null){
								acquisitionItemInfo.setUnit(sourceItem.getUnit());
							}
						}
					}else if(displayItem.getType()==3){
						CalItem calItem=MemoryDataManagerTask.getInputItemByCode(displayItem.getItemCode(), "zh_CN");
						if(calItem!=null){
							acquisitionItemInfo.setUnit(calItem.getUnit());
						}
					}
					
					
					acquisitionItemInfo.setColumn(displayItem.getItemCode());
					acquisitionItemInfo.setTitle(title);
					acquisitionItemInfo.setRawTitle(displayItem.getItemName());
					acquisitionItemInfo.setValue("");
					acquisitionItemInfo.setRawValue("");
					
					acquisitionItemInfo.setBitIndex(displayItem.getBitIndex()+"");
					acquisitionItemInfo.setAlarmLevel(0);
					acquisitionItemInfo.setSort(displayItem.getRealtimeSort());
					acquisitionItemInfo.setDisplayItemId(displayItem.getItemId());
					
					displayItemInfoList.add(acquisitionItemInfo);
				}
			}
		}
		
		
		
		for(int j=0;j<displayItemInfoList.size();j++){
			if(StringManagerUtils.existDisplayItemCode(displayInstanceOwnItem.getItemList(), displayItemInfoList.get(j).getColumn(), false,0,1)){
				for(int k=0;k<displayInstanceOwnItem.getItemList().size();k++){
					if(displayItemInfoList.get(j).getColumn().equalsIgnoreCase(displayInstanceOwnItem.getItemList().get(k).getItemCode()) 
							&& displayInstanceOwnItem.getItemList().get(k).getType()!=2
							){
						if(displayInstanceOwnItem.getItemList().get(k).getShowLevel()==0
								||displayInstanceOwnItem.getItemList().get(k).getShowLevel()>=userInfo.getRoleShowLevel()
								){
							
							boolean match=false;
							if(displayItemInfoList.get(j).getType()==0 && "0".equalsIgnoreCase(displayItemInfoList.get(j).getResolutionMode())){//开关量
								if(StringManagerUtils.stringToInteger(displayItemInfoList.get(j).getBitIndex())==displayInstanceOwnItem.getItemList().get(k).getBitIndex()   ){
									match=true;
								}else{
									continue;
								}
							}else{
								match=true;
							}
							
							if(match){
								displayItemInfoList.get(j).setSort(displayInstanceOwnItem.getItemList().get(k).getRealtimeSort());
								displayItemInfoList.get(j).setDisplayItemId(displayInstanceOwnItem.getItemList().get(k).getItemId());
								userAcquisitionItemInfoList.add(displayItemInfoList.get(j));
							}
						}
						break;
					}
				}
			}
		}
		if(allItemInfo_json.toString().endsWith(",")){
			allItemInfo_json.deleteCharAt(allItemInfo_json.length() - 1);
		}
		allItemInfo_json.append("]");
		
		//排序
		Collections.sort(userAcquisitionItemInfoList);
		//插入排序间隔的空项
		List<AcquisitionItemInfo> finalAcquisitionItemInfoList=new ArrayList<AcquisitionItemInfo>();
		for(int j=0;j<userAcquisitionItemInfoList.size();j++){
			if(j>0&&userAcquisitionItemInfoList.get(j).getSort()<9999
					&&userAcquisitionItemInfoList.get(j).getSort()-userAcquisitionItemInfoList.get(j-1).getSort()>1
				){
					int def=userAcquisitionItemInfoList.get(j).getSort()-userAcquisitionItemInfoList.get(j-1).getSort();
					for(int k=1;k<def;k++){
						AcquisitionItemInfo acquisitionItemInfo=new AcquisitionItemInfo();
						finalAcquisitionItemInfoList.add(acquisitionItemInfo);
					}
				}
				finalAcquisitionItemInfoList.add(userAcquisitionItemInfoList.get(j));
		}
		
		int row=1;
		if(finalAcquisitionItemInfoList.size()%items==0){
			row=finalAcquisitionItemInfoList.size()/items+1;
		}else{
			row=finalAcquisitionItemInfoList.size()/items+2;
		}
		
		for(int j=1;j<row;j++){
			webSocketSendData.append("{");
			for(int k=0;k<items;k++){
				int index=items*(j-1)+k;
				String columnName="";
				String rawColumnName="";
				String value="";
				String rawValue="";
				String column="";
				String columnDataType="";
				String resolutionMode="";
				String bitIndex="";
				String unit="";
				int alarmLevel=0;
				boolean triggerAlarm = false;
				int suppressStatus=0;
				boolean pendingDelay=false;
				
				String realtimeColor="";
				String realtimeBgColor="";
				String historyColor="";
				String historyBgColor="";
				
				int type=0;
				if(index<finalAcquisitionItemInfoList.size() 
						&& StringManagerUtils.isNotNull(finalAcquisitionItemInfoList.get(index).getTitle())
						){
					AcquisitionItemInfo info = finalAcquisitionItemInfoList.get(index);
					columnName=info.getTitle();
					rawColumnName=info.getRawTitle();
					value=info.getValue();
					rawValue=info.getRawValue();
					column=info.getColumn();
					columnDataType=info.getDataType();
					resolutionMode=info.getResolutionMode()+"";
					alarmLevel=info.getAlarmLevel();
					unit=info.getUnit();
					bitIndex=info.getBitIndex();
					type=info.getType();
					triggerAlarm = info.getTriggerAlarm();
					suppressStatus=info.getSuppressStatus();
					pendingDelay=info.getPendingDelay();
					
					if(info.getType()==1){
						CalItem calItem=MemoryDataManagerTask.getCalItemByCode(column, loginUserLanguage);
						if(calItem!=null){
							columnName=calItem.getName();
							unit=calItem.getUnit();
						}
						if(column.equalsIgnoreCase("RunStatusName") || column.equalsIgnoreCase("RunStatus")){
							if(StringManagerUtils.stringToInteger(rawValue)==1){
								value=LanguageResourceMap.get("run");
							}else if(StringManagerUtils.isNotNull(rawValue) && StringManagerUtils.stringToInteger(rawValue)==0){
								value=LanguageResourceMap.get("stop");
							}else{
								value=LanguageResourceMap.get("emptyMsg");
							}
						}else if(column.equalsIgnoreCase("ResultName") || column.equalsIgnoreCase("ResultCode")){
							workType=MemoryDataManagerTask.getWorkTypeByCode(rawValue,loginUserLanguage);
							if(workType!=null){
								value=workType.getResultName();
							}
						}
					}else if(info.getType()==3){
						CalItem calItem=MemoryDataManagerTask.getInputItemByCode(column, loginUserLanguage);
						if(calItem!=null){
							columnName=calItem.getName();
							unit=calItem.getUnit();
						}
					}
					for(DisplayInstanceOwnItem.DisplayItem displayItem:displayInstanceOwnItem.getItemList()){
						if("0".equalsIgnoreCase(resolutionMode) 
								&& displayItem.getItemCode().equalsIgnoreCase(info.getColumn())  
								&& displayItem.getBitIndex()==StringManagerUtils.stringToInteger(info.getBitIndex())
								){//开关量
							realtimeColor=displayItem.getRealtimeColor()!=null?displayItem.getRealtimeColor():"";
							realtimeBgColor=displayItem.getRealtimeBgColor()!=null?displayItem.getRealtimeBgColor():"";
							historyColor=displayItem.getHistoryColor()!=null?displayItem.getHistoryColor():"";
							historyBgColor=displayItem.getHistoryBgColor()!=null?displayItem.getHistoryBgColor():"";
							
							if(displayItem.getSwitchingValueShowType()==1){
								columnName=rawColumnName+"/"+columnName;
							}
							break;
						}else if(displayItem.getItemCode().equalsIgnoreCase(info.getColumn())){
							realtimeColor=displayItem.getRealtimeColor()!=null?displayItem.getRealtimeColor():"";
							realtimeBgColor=displayItem.getRealtimeBgColor()!=null?displayItem.getRealtimeBgColor():"";
							historyColor=displayItem.getHistoryColor()!=null?displayItem.getHistoryColor():"";
							historyBgColor=displayItem.getHistoryBgColor()!=null?displayItem.getHistoryBgColor():"";
							break;
						}
					}
				}
				
				if(StringManagerUtils.isNotNull(columnName) && StringManagerUtils.isNotNull(unit) && StringManagerUtils.isNotNull(unit.replaceAll(" ", "")) ){
					webSocketSendData.append("\"name"+(k+1)+"\":\""+(columnName+"("+unit+")")+"\",");
				}else{
					webSocketSendData.append("\"name"+(k+1)+"\":\""+columnName+"\",");
				}
				webSocketSendData.append("\"value"+(k+1)+"\":\""+value+"\",");
				displayItemInfo_json.append("{\"row\":"+j+","
						+ "\"col\":"+k+","
						+ "\"columnName\":\""+columnName+"\","
						+ "\"column\":\""+column+"\","
						+ "\"bitIndex\":\""+bitIndex+"\","
						+ "\"value\":\""+value+"\","
						+ "\"rawValue\":\""+rawValue+"\","
						+ "\"columnDataType\":\""+columnDataType+"\","
						+ "\"resolutionMode\":\""+resolutionMode+"\","
						+ "\"realtimeColor\":\""+realtimeColor+"\","
						+ "\"realtimeBgColor\":\""+realtimeBgColor+"\","
						+ "\"historyColor\":\""+historyColor+"\","
						+ "\"historyBgColor\":\""+historyBgColor+"\","
						+ "\"type\":\""+type+"\","
						+ "\"triggerAlarm\":" + triggerAlarm + ","
						+ "\"suppressStatus\":" + suppressStatus + ","
						+ "\"pendingDelay\":" + pendingDelay + ","
						+ "\"alarmLevel\":"+alarmLevel+"},");
			}
			if(webSocketSendData.toString().endsWith(",")){
				webSocketSendData.deleteCharAt(webSocketSendData.length() - 1);
			}
			webSocketSendData.append("},");
		}
		if(webSocketSendData.toString().endsWith(",")){
			webSocketSendData.deleteCharAt(webSocketSendData.length() - 1);
		}
		
		if(displayItemInfo_json.toString().endsWith(",")){
			displayItemInfo_json.deleteCharAt(displayItemInfo_json.length() - 1);
		}
		displayItemInfo_json.append("]");
		
		webSocketSendData.append("]");
		webSocketSendData.append(",\"CellInfo\":"+displayItemInfo_json);
		webSocketSendData.append(",\"allItemInfo\":"+allItemInfo_json);
		webSocketSendData.append(",\"wellBoreChartsData\":"+wellBoreChartsData);
		webSocketSendData.append(",\"surfaceChartsData\":"+surfaceChartsData);
		webSocketSendData.append(",\"AlarmShowStyle\":"+new Gson().toJson(alarmShowStyle)+"}");
		
//		StringManagerUtils.printLog(webSocketSendData.toString(),0);
		return webSocketSendData.toString();
	}
	
	public boolean acqGroupDataCheck(ModbusProtocolConfig.Protocol protocol,AcqGroup acqGroup){
		boolean r=true;
		if(acqGroup.getAddr().size()!=acqGroup.getValue().size()){
			return false;
		}
		for(int i=0;i<acqGroup.getAddr().size();i++){
			for(int j=0;j<protocol.getItems().size();j++){
				if(acqGroup.getAddr().get(i)==protocol.getItems().get(j).getAddr() && protocol.getItems().get(j).getResolutionMode()!=0){
					if( !(
							acqGroup.getValue().get(i)!=null 
//							&& (acqGroup.getValue().get(i).size()==protocol.getItems().get(j).getQuantity())
							) 
							){
						r=false;
					}
					
					break;
				}
			}
		}
		return r;
	}
	
	@SuppressWarnings({ "unchecked", "static-access", "unused" })
	public String DataProcessing(DeviceInfo deviceInfo,AcqGroup acqGroup,String data){
		String acqTime=StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss");
//		StringManagerUtils.printLog("采集数据处理前内存情况,设备名称:"+deviceInfo.getDeviceName()+",采集时间:"+acqTime);
//		StringManagerUtils.printLog(AdvancedMemoryMonitorUtils.getFormattedMemoryUsageKB());
		
		String language=Config.getInstance().configFile.getAp().getOthers().getLoginLanguage();
		Map<String,String> languageResourceMap=MemoryDataManagerTask.getLanguageResource(language);
		Map<String,String> websocketClientUserLanguageMap=new HashMap<>();
		for (WebSocketByJavax item : WebSocketByJavax.clients.values()) {
			websocketClientUserLanguageMap.put(item.userId, item.loginUserLanguage);
        }
		String deviceTypeName="";
		if("zh_CN".equalsIgnoreCase(language)){
			deviceTypeName=deviceInfo.getDeviceTypeName_zh_CN();
		}else if("en".equalsIgnoreCase(language)){
			deviceTypeName=deviceInfo.getDeviceTypeName_en();
		}else if("ru".equalsIgnoreCase(language)){
			deviceTypeName=deviceInfo.getDeviceTypeName_ru();
		}
		
		boolean save=false;
		boolean saveVacuateData=false;
		boolean alarm=false;
		try{
			AlarmShowStyle alarmShowStyle=MemoryDataManagerTask.getAlarmShowStyle();
			
			Map<String,DataMapping> loadProtocolMappingColumnByTitleMap=MemoryDataManagerTask.getProtocolMappingColumnByTitle(0);
			Map<String,DataMapping> protocolExtendedFieldColumnByTitleMap=MemoryDataManagerTask.getProtocolMappingColumnByTitle(1);
			
			String realtimeTable="tbl_acqdata_latest";
			String historyTable="tbl_acqdata_hist";
			String rawDataTable="tbl_acqrawdata";
			String totalDataTable="tbl_dailycalculationdata";
			String functionCode="deviceRealTimeMonitoringData";
			String vacuateTable="tbl_acqdata_vacuate";
			
			int timeEfficiencyUnitType=Config.getInstance().configFile.getAp().getOthers().getTimeEfficiencyUnit();
			int timeEfficiencyZoom=1;
			if(timeEfficiencyUnitType==2){
				timeEfficiencyZoom=100;
			}
			if(acqGroup!=null){
				String protocolCode="";
				List<KeyValue> acqDataList=new ArrayList<>();
				List<KeyValue> acqDataAlarmList=new ArrayList<>();
				List<KeyValue> realtimeDataAlarmList=new ArrayList<>();
				int firstLevelCount=0,secondLevelCount=0,thirdLevel=0;
				int firstLevelCount_r=0,secondLevelCount_r=0,thirdLevel_r=0;
				
				AcqInstanceOwnItem acqInstanceOwnItem=MemoryDataManagerTask.getAcqInstanceOwnItemByCode(deviceInfo.getInstanceCode());
				String acqProtocolType="";
				if(acqInstanceOwnItem!=null){
					protocolCode=acqInstanceOwnItem.getProtocolCode();
					acqProtocolType=acqInstanceOwnItem.getAcqProtocolType();
				}
				DisplayInstanceOwnItem displayInstanceOwnItem=MemoryDataManagerTask.getDisplayInstanceOwnItemByCode(deviceInfo.getDisplayInstanceCode());
				AlarmInstanceOwnItem alarmInstanceOwnItem=MemoryDataManagerTask.getAlarmInstanceOwnItemByCode(deviceInfo.getAlarmInstanceCode());
				ModbusProtocolConfig.Protocol protocol=MemoryDataManagerTask.getProtocolByCode(protocolCode);
				
				if(protocol!=null){
					String lastSaveTime=deviceInfo.getSaveTime();
					String lastVacuateDataSaveTime=deviceInfo.getVacuateDataSaveTime();
					
					
					int save_cycle=acqInstanceOwnItem.getGroupSavingInterval();
					int acq_cycle=acqInstanceOwnItem.getGroupTimingInterval();
					
					boolean isSameDay=StringManagerUtils.isSameDay(lastSaveTime, acqTime, "yyyy-MM-dd HH:mm:ss");
					
					String date=StringManagerUtils.getCurrentTime("yyyy-MM-dd");
					
					if(!StringManagerUtils.timeMatchDate(acqTime, date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){
						date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(date),-1);
					}
					
					CommResponseData.Range dateTimeRange= StringManagerUtils.getTimeRange(date,Config.getInstance().configFile.getAp().getReport().getOffsetHour());
					
					long timeDiff=StringManagerUtils.getTimeDifference(lastSaveTime, acqTime, "yyyy-MM-dd HH:mm:ss");
					if(save_cycle<=acq_cycle || timeDiff>=save_cycle*1000){
						save=true;
					}
					
					timeDiff=StringManagerUtils.getTimeDifference(lastVacuateDataSaveTime, acqTime, "yyyy-MM-dd HH:mm:ss");
					
					int vacuateSaveIntervalWaveRange=Config.getInstance().configFile.getAp().getDataVacuate().getSaveIntervalWaveRange();
					if(vacuateSaveIntervalWaveRange>0){
						int waveRange=StringManagerUtils.getRandomData(vacuateSaveIntervalWaveRange);//获取范围内随机数
						saveVacuateData=(timeDiff>= (Config.getInstance().configFile.getAp().getDataVacuate().getSaveInterval()*60*1000+waveRange*60*1000));
					}else{
						saveVacuateData=(timeDiff>= Config.getInstance().configFile.getAp().getDataVacuate().getSaveInterval()*60*1000);
					}
					
					CommResponseData commResponseData=null;
					TimeEffResponseData timeEffResponseData=null;
					
					
					WorkType workType=null;
					PCPCalculateResponseData pcpCalculateResponseData=null;
					
					
					
					SRPCalculateReturnData srpCalculateReturnData=new SRPCalculateReturnData();
					
					PCPCalculateReturnData pcpCalculateReturnData=new PCPCalculateReturnData();
					
					RealtimeTotalInfo realtimeTotalInfo=MemoryDataManagerTask.getDeviceRealtimeTotalDataById(deviceInfo.getId()+"");
					if(realtimeTotalInfo==null){
						realtimeTotalInfo=new RealtimeTotalInfo();
						realtimeTotalInfo.setDeviceId(deviceInfo.getId());
						realtimeTotalInfo.setDeviceName(deviceInfo.getDeviceName());
						
						realtimeTotalInfo.setAcqTime(deviceInfo.getAcqTime());
						realtimeTotalInfo.setOnLineAcqTime(deviceInfo.getOnLineAcqTime());
						realtimeTotalInfo.setCommStatus(deviceInfo.getCommStatus());
						realtimeTotalInfo.setCommTime(deviceInfo.getCommTime());
						realtimeTotalInfo.setCommEff(deviceInfo.getCommEff());
						realtimeTotalInfo.setCommRange(deviceInfo.getCommRange());
						realtimeTotalInfo.setOnLineCommStatus(deviceInfo.getOnLineCommStatus());
						realtimeTotalInfo.setOnLineCommTime(deviceInfo.getOnLineCommTime());
						realtimeTotalInfo.setOnLineCommEff(deviceInfo.getOnLineCommEff());
						realtimeTotalInfo.setOnLineCommRange(deviceInfo.getOnLineCommRange());
						realtimeTotalInfo.setRunStatus(deviceInfo.getRunStatus());
						realtimeTotalInfo.setRunTime(deviceInfo.getRunTime());
						realtimeTotalInfo.setRunEff(deviceInfo.getRunEff());
						realtimeTotalInfo.setRunRange(deviceInfo.getRunRange());
						
						realtimeTotalInfo.setTotalItemMap(new HashMap<>());
					}else{
						if(!StringManagerUtils.timeMatchDate(realtimeTotalInfo.getAcqTime(), date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){//如果跨天 清理数据
							realtimeTotalInfo.setTotalItemMap(new HashMap<>());
						}
					}
					
					
					
					boolean isAcqRunStatus=false;
					int runStatus=2;
					int checkSign=acqGroupDataCheck(protocol,acqGroup)?1:0;
					
					//进行通信计算
					commResponseData=commEffCalaulate(deviceInfo,acqTime,1);
					
					String updateRealtimeData="update "+realtimeTable+" t set t.acqTime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),t.CommStatus=1";
					String insertHistColumns="deviceid,acqTime,checkSign,CommStatus";
					String insertHistValue=deviceInfo.getId()+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),"+checkSign+",1";
					String insertHistSql="";
					
					String updateTotalDataSql="update "+totalDataTable+" t set t.CommStatus=1";
					
					List<AcquisitionItemInfo> acquisitionItemInfoList=new ArrayList<AcquisitionItemInfo>();
					List<ProtocolItemResolutionData> calItemResolutionDataList=new ArrayList<ProtocolItemResolutionData>();
					
					List<ProtocolItemResolutionData> protocolItemResolutionDataList=AcqDataProcessing(deviceInfo,acqTime,acqGroup,protocol,acqInstanceOwnItem,calItemResolutionDataList,acqDataList);
					cleanDailyTotalItems(deviceInfo,acqInstanceOwnItem);
					
					if(protocolItemResolutionDataList!=null && protocolItemResolutionDataList.size()>0){
						Map<String,DailyTotalItem> dailyTotalItemMap=deviceInfo.getDailyTotalItemMap();
						for(int i=0;i<protocolItemResolutionDataList.size();i++){
							DataMapping dataMappingColumn=null;
							ModbusProtocolConfig.Items item=null;
							ModbusProtocolConfig.ExtendedField extendedField=null;
							int isExtendedField=0;
							if(protocolItemResolutionDataList.get(i).getColumn().toUpperCase().startsWith("EXTENDEDFIELD_")){
								isExtendedField=0;
								dataMappingColumn=protocolExtendedFieldColumnByTitleMap.get(protocolItemResolutionDataList.get(i).getRawColumnName());
								extendedField=MemoryDataManagerTask.getProtocolExtendedField(protocol, protocolItemResolutionDataList.get(i).getRawColumnName());
							}else{
								dataMappingColumn=loadProtocolMappingColumnByTitleMap.get(protocolItemResolutionDataList.get(i).getRawColumnName());
								item=MemoryDataManagerTask.getProtocolItem(protocol, protocolItemResolutionDataList.get(i).getRawColumnName());
							}
							
							
							String mappingColumn="";
							if(dataMappingColumn!=null){
								mappingColumn=dataMappingColumn.getMappingColumn();
							}
							
							String rawValue=protocolItemResolutionDataList.get(i).getRawValue();
							if(runStatus==2){
								runStatus=RunStatusProcessing(rawValue,(protocol.getCode()+"_"+mappingColumn).toUpperCase(),protocolItemResolutionDataList.get(i).getBitIndex());
							}
							
							if(runStatus==2){
								isAcqRunStatus=false;
							}else{
								isAcqRunStatus=true;
							}
							//计算采集数据实时汇总
							if(checkSign==1 && StringManagerUtils.isNum(rawValue)){
								if(StringManagerUtils.stringToInteger(protocolItemResolutionDataList.get(i).getResolutionMode())==2){
									float newValue=StringManagerUtils.stringToFloat(rawValue);
									Map<String, RealtimeTotalInfo.TotalItem> totalItemMap=realtimeTotalInfo.getTotalItemMap();
									RealtimeTotalInfo.TotalItem totalItem=totalItemMap.get(mappingColumn);
									if(totalItem==null){
										totalItem=new RealtimeTotalInfo.TotalItem();
										totalItem.setItem(mappingColumn);
										totalItem.setTotalStatus(new RealtimeTotalInfo.ItemTotalStatus());
										totalItem.getTotalStatus().setCalTime(acqTime);
										totalItem.getTotalStatus().setCount(1);
										totalItem.getTotalStatus().setSum(newValue);
										totalItem.getTotalStatus().setMaxValue(newValue);
										totalItem.getTotalStatus().setMinValue(newValue);
										totalItem.getTotalStatus().setAvgValue(newValue);
										totalItem.getTotalStatus().setOldestValue(newValue);
										totalItem.getTotalStatus().setNewestValue(newValue);
									}else{
										if(totalItem.getTotalStatus()==null){
											totalItem.setTotalStatus(new RealtimeTotalInfo.ItemTotalStatus());
										}
										totalItem.getTotalStatus().setCalTime(acqTime);
										totalItem.getTotalStatus().setCount(totalItem.getTotalStatus().getCount()+1);
										totalItem.getTotalStatus().setSum(totalItem.getTotalStatus().getSum()+newValue);
										float avgValue=totalItem.getTotalStatus().getSum()/totalItem.getTotalStatus().getCount();
										
										if(isExtendedField==0){
											if(item!=null){
												avgValue=StringManagerUtils.stringToFloat(avgValue+"",item.getPrec());
											}else{
												
											}
										}else if(isExtendedField==1){
											if(extendedField!=null){
												avgValue=StringManagerUtils.stringToFloat(avgValue+"",extendedField.getPrec());
											}else{
												
											}
										}
										
										totalItem.getTotalStatus().setAvgValue(avgValue);
										
										
										if(newValue>totalItem.getTotalStatus().getMaxValue()){
											totalItem.getTotalStatus().setMaxValue(newValue);
										}
										if(newValue<totalItem.getTotalStatus().getMinValue()){
											totalItem.getTotalStatus().setMinValue(newValue);
										}
										totalItem.getTotalStatus().setNewestValue(newValue);
									}
									//判断该项是否进行日汇总计算
									String totalCode=(mappingColumn+"_total").toUpperCase();
									if(dailyTotalItemMap!=null && dailyTotalItemMap.containsKey(totalCode)){
										totalItem.getTotalStatus().setDailyTotalSign(true);
										totalItem.getTotalStatus().setDailyTotalValue(dailyTotalItemMap.get(totalCode).getTodayValue());
									}
									totalItemMap.put(mappingColumn, totalItem);
								}else if(StringManagerUtils.stringToInteger(protocolItemResolutionDataList.get(i).getResolutionMode())==1){
									float newValue=StringManagerUtils.stringToFloat(rawValue);
									Map<String, RealtimeTotalInfo.TotalItem> totalItemMap=realtimeTotalInfo.getTotalItemMap();
									RealtimeTotalInfo.TotalItem totalItem=totalItemMap.get(mappingColumn);
									if(totalItem==null){
										totalItem=new RealtimeTotalInfo.TotalItem();
										totalItem.setItem(mappingColumn);
										totalItem.setTotalStatus(new RealtimeTotalInfo.ItemTotalStatus());
										totalItem.getTotalStatus().setCalTime(acqTime);
										totalItem.getTotalStatus().setCount(1);
										totalItem.getTotalStatus().setSum(newValue);
										totalItem.getTotalStatus().setMaxValue(newValue);
										totalItem.getTotalStatus().setMinValue(newValue);
										totalItem.getTotalStatus().setAvgValue(newValue);
										totalItem.getTotalStatus().setOldestValue(newValue);
										totalItem.getTotalStatus().setNewestValue(newValue);
									}else{
										if(totalItem.getTotalStatus()==null){
											totalItem.setTotalStatus(new RealtimeTotalInfo.ItemTotalStatus());
										}
										totalItem.getTotalStatus().setCalTime(acqTime);
										totalItem.getTotalStatus().setCount(totalItem.getTotalStatus().getCount()+1);
										totalItem.getTotalStatus().setSum(newValue);
										float avgValue=newValue;
										
										if(isExtendedField==0){
											if(item!=null){
												avgValue=StringManagerUtils.stringToFloat(avgValue+"",item.getPrec());
											}else{
												
											}
										}else if(isExtendedField==1){
											if(extendedField!=null){
												avgValue=StringManagerUtils.stringToFloat(avgValue+"",extendedField.getPrec());
											}else{
												
											}
										}
										
										totalItem.getTotalStatus().setAvgValue(avgValue);
										
										
										if(newValue>totalItem.getTotalStatus().getMaxValue()){
											totalItem.getTotalStatus().setMaxValue(newValue);
										}
										if(newValue<totalItem.getTotalStatus().getMinValue()){
											totalItem.getTotalStatus().setMinValue(newValue);
										}
										totalItem.getTotalStatus().setNewestValue(newValue);
									}
									//判断该项是否进行日汇总计算
									String totalCode=(mappingColumn+"_total").toUpperCase();
									if(dailyTotalItemMap!=null && dailyTotalItemMap.containsKey(totalCode)){
										totalItem.getTotalStatus().setDailyTotalSign(true);
										totalItem.getTotalStatus().setDailyTotalValue(dailyTotalItemMap.get(totalCode).getTodayValue());
									}
									totalItemMap.put(mappingColumn, totalItem);
								}
							}
						}
					}
					if(isAcqRunStatus){
						timeEffResponseData=tiemEffCalaulate(deviceInfo,acqTime,runStatus);
					}
					//通信
					deviceInfo.setAcqTime(acqTime);
					deviceInfo.setCommStatus(1);
					
					
					deviceInfo.setOnLineCommStatus(1);
					calItemResolutionDataList.add(new ProtocolItemResolutionData("通信状态","通信状态","在线","1","","commStatusName","","","","",1,1,0));
					if(commResponseData!=null&&commResponseData.getResultStatus()==1){
						deviceInfo.setOnLineAcqTime(acqTime);
						
						updateRealtimeData+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
								+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
						insertHistColumns+=",commTimeEfficiency,commTime";
						insertHistValue+=","+commResponseData.getCurrent().getCommEfficiency().getEfficiency()+","+commResponseData.getCurrent().getCommEfficiency().getTime();
						
						updateTotalDataSql+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
								+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
						
						deviceInfo.setCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
						deviceInfo.setCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
						deviceInfo.setCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
						
						deviceInfo.setOnLineCommTime(commResponseData.getCurrent().getCommEfficiency().getTime());
						deviceInfo.setOnLineCommEff(commResponseData.getCurrent().getCommEfficiency().getEfficiency());
						deviceInfo.setOnLineCommRange(commResponseData.getCurrent().getCommEfficiency().getRangeString());
						
						String efficiencyStr=StringManagerUtils.dataAccuracyConversion(commResponseData.getCurrent().getCommEfficiency().getEfficiency()*timeEfficiencyZoom+"",2);
						calItemResolutionDataList.add(new ProtocolItemResolutionData("通信时间","通信时间",commResponseData.getCurrent().getCommEfficiency().getTime()+"",commResponseData.getCurrent().getCommEfficiency().getTime()+"","","commTime","","","","",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("通信时率","通信时率",efficiencyStr,efficiencyStr,"","commtimeEfficiency","","","","",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("通信区间","通信区间",commResponseData.getCurrent().getCommEfficiency().getRangeString(),commResponseData.getCurrent().getCommEfficiency().getRangeString(),"","commRange","","","","",1,1,0));
					}
					updateRealtimeData+=",t.runStatus= "+runStatus;
					insertHistColumns+=",runStatus";
					insertHistValue+=","+runStatus;
					updateTotalDataSql+=",t.runStatus= "+runStatus;
					calItemResolutionDataList.add(new ProtocolItemResolutionData("运行状态","运行状态",runStatus==1?"运行":(runStatus==0?"停止":languageResourceMap.get("emptyMsg")),runStatus+"","","runStatusName","","","","",1,1,0));
					
					if(timeEffResponseData!=null && timeEffResponseData.getResultStatus()==1){
						updateRealtimeData+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
								+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
						insertHistColumns+=",runTimeEfficiency,runTime";
						insertHistValue+=","+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()+","+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
						updateTotalDataSql+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
								+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
						
						deviceInfo.setRunStatusAcqTime(acqTime);
						deviceInfo.setRunStatus(runStatus);
						deviceInfo.setRunTime(timeEffResponseData.getCurrent().getRunEfficiency().getTime());
						deviceInfo.setRunEff(timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency());
						deviceInfo.setRunRange(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
						
						String efficiencyStr=StringManagerUtils.dataAccuracyConversion(timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()*timeEfficiencyZoom+"",2);
						calItemResolutionDataList.add(new ProtocolItemResolutionData("运行时间","运行时间",timeEffResponseData.getCurrent().getRunEfficiency().getTime()+"",timeEffResponseData.getCurrent().getRunEfficiency().getTime()+"","","runTime","","","","",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("运行时率","运行时率",efficiencyStr,efficiencyStr,"","runtimeEfficiency","","","","",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("运行区间","运行区间",timeEffResponseData.getCurrent().getRunEfficiency().getRangeString(),timeEffResponseData.getCurrent().getRunEfficiency().getRangeString(),"","runRange","","","","",1,1,0));
					}
					
					List<ProtocolItemResolutionData> inputItemItemResolutionDataList=new ArrayList<>();;
					
					if(deviceInfo.getCalculateType()==1){
						srpCalculateReturnData=SRPDataProcessing(deviceInfo,acqGroup,
								commResponseData,timeEffResponseData,acqTime,
								calItemResolutionDataList,runStatus);
						inputItemItemResolutionDataList=getSRPInputItemData(deviceInfo);
						if(srpCalculateReturnData.getSrpCalculateResponseData()!=null && srpCalculateReturnData.getSrpCalculateResponseData().getCalculationStatus().getResultStatus()==1){
							workType=MemoryDataManagerTask.getWorkTypeByCode(srpCalculateReturnData.getSrpCalculateResponseData().getCalculationStatus().getResultCode()+"",Config.getInstance().configFile.getAp().getOthers().getLoginLanguage());
						}
					}else if(deviceInfo.getCalculateType()==2){
						pcpCalculateReturnData=PCPDataProcessing(deviceInfo,acqGroup,commResponseData,timeEffResponseData,
								acqTime,calItemResolutionDataList,runStatus);
						inputItemItemResolutionDataList=getPCPInputItemData(deviceInfo);
					}
					
					updateRealtimeData+=" where t.deviceId= "+deviceInfo.getId();
					insertHistSql="insert into "+historyTable+"("+insertHistColumns+")values("+insertHistValue+")";
					updateTotalDataSql+=" where t.deviceId= "+deviceInfo.getId()+" and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
					
					//排序
					Collections.sort(protocolItemResolutionDataList);
					//报警判断
//					int commAlarmLevel=0,resultAlarmLevel=0,runAlarmLevel=0;
//					if(alarmInstanceOwnItem!=null){
//						for(int i=0;i<alarmInstanceOwnItem.itemList.size();i++){
//							if(alarmInstanceOwnItem.getItemList().get(i).getType()==3 && alarmInstanceOwnItem.getItemList().get(i).getItemCode().equalsIgnoreCase("online")){
//								commAlarmLevel=alarmInstanceOwnItem.getItemList().get(i).getAlarmLevel();
//							}else if(workType!=null&&alarmInstanceOwnItem.getItemList().get(i).getType()==4 && alarmInstanceOwnItem.getItemList().get(i).getItemCode().equalsIgnoreCase(workType.getResultCode()+"")){
//								resultAlarmLevel=alarmInstanceOwnItem.getItemList().get(i).getAlarmLevel();
//							}else if(alarmInstanceOwnItem.getItemList().get(i).getType()==6 && alarmInstanceOwnItem.getItemList().get(i).getItemCode().equalsIgnoreCase(runStatus==1?"run":(runStatus==0?"stop":languageResourceMap.get("emptyMsg")))){
//								runAlarmLevel=alarmInstanceOwnItem.getItemList().get(i).getAlarmLevel();
//							}
//						}
//					}
					
					acquisitionItemInfoList=DataAlarmProcessing(protocolItemResolutionDataList,alarmInstanceOwnItem,acquisitionItemInfoList,deviceInfo,acqTime);
					acquisitionItemInfoList=CalculateDataAlarmProcessing(calItemResolutionDataList,alarmInstanceOwnItem,acquisitionItemInfoList,srpCalculateReturnData.getSrpCalculateResponseData(),deviceInfo,acqTime);
					acquisitionItemInfoList=InputDataAlarmProcessing(inputItemItemResolutionDataList,alarmInstanceOwnItem,acquisitionItemInfoList,deviceInfo,acqTime);
					
					int commAlarmLevel=0,resultAlarmLevel=0,runAlarmLevel=0;
					// 从经过 DataAlarmProcessing 处理后的数据中获取，确保只有真正触发才推送级别
					for(AcquisitionItemInfo info : acquisitionItemInfoList) {
					    if (!info.getTriggerAlarm()) continue;
					    if ("commStatusName".equalsIgnoreCase(info.getColumn())) {
					        commAlarmLevel = info.getAlarmLevel();
					    } else if ("runStatusName".equalsIgnoreCase(info.getColumn())) {
					        runAlarmLevel = info.getAlarmLevel();
					    } else if ("resultName".equalsIgnoreCase(info.getColumn()) || "resultCode".equalsIgnoreCase(info.getColumn())) {
					        resultAlarmLevel = info.getAlarmLevel();
					    }
					}
					
					
					for(AcquisitionItemInfo acquisitionItemInfo: acquisitionItemInfoList){
					    boolean isSuppressed = (acquisitionItemInfo.getSuppressStatus() == 2);
					    boolean isPendingDelay = acquisitionItemInfo.getPendingDelay(); // ★ 新增：获取持续检测状态

					    // ★ 修改：增加 !isPendingDelay 判断，只有真正处于报警或持续中状态，才写入实时表和统计
					    if(acquisitionItemInfo.getAlarmLevel() > 0 && !isSuppressed && !isPendingDelay){
					        if (acquisitionItemInfo.getTriggerAlarm()) {
					            alarm = true; // 只有真正触发才保存历史入库
					        }
					        
					        // 统一累加报警数量
					        if(acquisitionItemInfo.getAlarmLevel()==100){
					            firstLevelCount_r++;
					            if (acquisitionItemInfo.getTriggerAlarm()) {
					            	firstLevelCount++;
						        }
					        }else if(acquisitionItemInfo.getAlarmLevel()==200){
					            secondLevelCount_r++;
					            if (acquisitionItemInfo.getTriggerAlarm()) {
					            	secondLevelCount++;
						        }
					        }else if(acquisitionItemInfo.getAlarmLevel()==300){
					            thirdLevel_r++;
					            if (acquisitionItemInfo.getTriggerAlarm()) {
					            	thirdLevel++;
						        }
					        }
					        
					        String column=acquisitionItemInfo.getColumn();
					        if( (acquisitionItemInfo.getType()==0 && "0".equalsIgnoreCase(acquisitionItemInfo.getResolutionMode()))
					                || (acquisitionItemInfo.getType()==5 && "0".equalsIgnoreCase(acquisitionItemInfo.getResolutionMode()))){
					            column+="_"+acquisitionItemInfo.getBitIndex();
					        }
					        
					        // 写入实时表的 alarminfo 字段
					        realtimeDataAlarmList.add(new KeyValue(column,acquisitionItemInfo.getAlarmLevel()+""));
					        
					        if (acquisitionItemInfo.getTriggerAlarm()) {
					            acqDataAlarmList.add(new KeyValue(column,acquisitionItemInfo.getAlarmLevel()+""));
					        }
					    }
					}
					
					//添加新采集数据至内存
					Map<String,String> everyDataMap =new LinkedHashMap<>();
					everyDataMap.put("deviceId", deviceInfo.getId()+"");
					everyDataMap.put("acqTime", acqTime);
					everyDataMap.put("commStatus", "1");
					everyDataMap.put("checkSign", checkSign+"");
					
					for(AcquisitionItemInfo acquisitionItemInfo: acquisitionItemInfoList){
						everyDataMap.put(acquisitionItemInfo.getColumn().toUpperCase(), acquisitionItemInfo.getRawValue());
					}
					for(KeyValue keyValue: acqDataList){
						everyDataMap.put(keyValue.getKey().toUpperCase(), keyValue.getValue());
					}
					
					
					MemoryDataManagerTask.updateDeviceRealtimeAcqData(deviceInfo.getId()+"", acqTime, everyDataMap,language);
					
					//如果跨天,删除非当天采集的数据
//					isSameDay=false;
					if(!isSameDay){
						MemoryDataManagerTask.delDeviceRealtimeAcqData(deviceInfo.getId()+"", StringManagerUtils.getCurrentTime());
					}
					
					//更新实时数据
					int result=commonDataService.getBaseDao().updateOrDeleteBySql(updateRealtimeData);
					if(result==0){
						updateRealtimeData=insertHistSql.replace(historyTable, realtimeTable);
						result=commonDataService.getBaseDao().updateOrDeleteBySql(updateRealtimeData);
					}
					
					//更新数据库实时clob数据
					List<String> clobCont=new ArrayList<String>();
					clobCont.add(new Gson().toJson(acqDataList));
					clobCont.add(new Gson().toJson(realtimeDataAlarmList));
					String updateRealClobSql="update "+realtimeTable+" t "
							+ " set t.alarmlevel1="+firstLevelCount_r+","
							+ " t.alarmlevel2="+secondLevelCount_r+","
							+ " t.alarmlevel3="+thirdLevel_r+","
							+ " t.acqdata=?,t.alarminfo=? ";
					if(commResponseData!=null&&commResponseData.getResultStatus()==1){
						updateRealClobSql+=",t.commrange=?";
						clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
						if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
							updateRealClobSql+=", t.runrange=?";
							clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
						}
						
					}		
					updateRealClobSql+=" where t.deviceid="+deviceInfo.getId();
					commonDataService.getBaseDao().executeSqlUpdateClob(updateRealClobSql,clobCont);
					
					if(deviceInfo.getCalculateType()==1){
						saveSRPCalculateRealtimeData(deviceInfo,acqTime,
								commResponseData,timeEffResponseData,
								srpCalculateReturnData,saveVacuateData
								);
					}else if(deviceInfo.getCalculateType()==2){
						savePCPCalculateRealtimeData(deviceInfo,acqTime,
								commResponseData,timeEffResponseData,
								pcpCalculateReturnData,saveVacuateData
								);
					}
					
					
					//如果满足单组入库间隔或者有报警，保存历史数据
					if(save || alarm){
						if(deviceInfo.getCalculateType()==1){
							saveSRPCalculateData(deviceInfo,acqTime,
									commResponseData,timeEffResponseData,
									srpCalculateReturnData,saveVacuateData
									);
							SRPDeviceTodayData deviceTodayData=MemoryDataManagerTask.getSRPDeviceTodayDataById(deviceInfo.getId());
							if(deviceTodayData!=null && deviceTodayData.getSRPCalculateList()!=null){
								for(int i=0;i<deviceTodayData.getSRPCalculateList().size();i++){
									if(acqTime.equalsIgnoreCase(deviceTodayData.getSRPCalculateList().get(i).getAcqTime())){
										deviceTodayData.getSRPCalculateList().get(i).setSaveHistory(1);
										break;
									}
								}
								MemoryDataManagerTask.updateSRPDeviceTodayDataDeviceInfo(deviceTodayData);
							}
						}else if(deviceInfo.getCalculateType()==2){
							savePCPCalculateData(deviceInfo,acqTime,
									commResponseData,timeEffResponseData,
									pcpCalculateReturnData,saveVacuateData
									);
							PCPDeviceTodayData deviceTodayData=MemoryDataManagerTask.getPCPDeviceTodayDataById(deviceInfo.getId());
							if(deviceTodayData!=null && deviceTodayData.getPCPCalculateList()!=null){
								for(int i=0;i<deviceTodayData.getPCPCalculateList().size();i++){
									if(acqTime.equalsIgnoreCase(deviceTodayData.getPCPCalculateList().get(i).getAcqTime())){
										deviceTodayData.getPCPCalculateList().get(i).setSaveHistory(1);
										break;
									}
								}
								MemoryDataManagerTask.updatePCPDeviceTodayDataDeviceInfo(deviceTodayData);
							}
						}
						
						if(Config.getInstance().configFile.getAp().getOthers().getSaveAcqRawData()){
							String rawData=acqGroup.getRawData();
							if(StringManagerUtils.isNotNull(rawData)){
								if(rawData.length()>4000){
									rawData=rawData.substring(0,4000);
								}
								String saveRawDataSql="insert into "+rawDataTable+"(deviceid,acqtime,rawdata)values("+deviceInfo.getId()+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),'"+rawData+"' )";
								commonDataService.getBaseDao().updateOrDeleteBySql(saveRawDataSql);
							}else{
								rawData=data.replaceAll(" ", "").replaceAll("\r\n", "\n").replaceAll("\n", "");
								String saveRawDataSql="insert into "+rawDataTable+"(deviceid,acqtime,acqgroupdata)values("+deviceInfo.getId()+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),? )";
								clobCont=new ArrayList<String>();
								clobCont.add(rawData);
								commonDataService.getBaseDao().executeSqlUpdateClob(saveRawDataSql,clobCont);
							}
						}
						
						deviceInfo.setSaveTime(acqTime);
						commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql);
						commonDataService.getBaseDao().updateOrDeleteBySql(updateTotalDataSql);
						
						//更新历史clob数据
						clobCont=new ArrayList<String>();
						clobCont.add(new Gson().toJson(acqDataList));
						clobCont.add(new Gson().toJson(acqDataAlarmList));
						String updateHistoryClobSql="update "+historyTable+" t "
								+ " set t.alarmlevel1="+firstLevelCount+","
								+ " t.alarmlevel2="+secondLevelCount+","
								+ " t.alarmlevel3="+thirdLevel+","
								+ " t.acqdata=?,alarminfo=? ";
						if(commResponseData!=null&&commResponseData.getResultStatus()==1){
							updateHistoryClobSql+=",t.commrange=?";
							clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
								updateHistoryClobSql+=", t.runrange=?";
								clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
							}
						}		
						updateHistoryClobSql+="where t.deviceid="+deviceInfo.getId() +" and t.acqTime="+"to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
						commonDataService.getBaseDao().executeSqlUpdateClob(updateHistoryClobSql,clobCont);
						
						//更新汇总clob数据
						String totalCalData="";
						List<KeyValue> deviceTotalDataList=new ArrayList<>();
						Map<String, RealtimeTotalInfo.TotalItem> totalItemMap=realtimeTotalInfo.getTotalItemMap();
						Iterator<Map.Entry<String, RealtimeTotalInfo.TotalItem>> totalItemMapIterator = totalItemMap.entrySet().iterator();
						while (totalItemMapIterator.hasNext()) {
							Map.Entry<String, RealtimeTotalInfo.TotalItem> entry = totalItemMapIterator.next();
							 String itemCode=entry.getKey();
							 String tatalValue="";
							 RealtimeTotalInfo.TotalItem totalItem=entry.getValue();
							 tatalValue=(totalItem.getTotalStatus().getMaxValue()+";"
							 +totalItem.getTotalStatus().getMinValue()+";"
							 +totalItem.getTotalStatus().getAvgValue()+";"
							 +totalItem.getTotalStatus().getOldestValue()+";"
							 +totalItem.getTotalStatus().getNewestValue()+";"
							 +(totalItem.getTotalStatus().getDailyTotalSign()?totalItem.getTotalStatus().getDailyTotalValue():" ")).replaceAll("null", "");
							 
							 KeyValue keyValue=new KeyValue(itemCode,tatalValue);
							 deviceTotalDataList.add(keyValue);
						}
						totalCalData=new Gson().toJson(deviceTotalDataList);
						
						if(commResponseData!=null&&commResponseData.getResultStatus()==1){
							List<String> totalClobCont=new ArrayList<String>();
							String updateTotalRangeClobSql="update "+totalDataTable+" t set t.caldata=?, t.commrange=?";
							totalClobCont.add(totalCalData);
							totalClobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
								updateTotalRangeClobSql+=", t.runrange=?";
								totalClobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
							}
							updateTotalRangeClobSql+=" where t.deviceId= "+deviceInfo.getId()+" and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
							
							commonDataService.getBaseDao().executeSqlUpdateClob(updateTotalRangeClobSql,totalClobCont);
						}
						
						
						//保存日汇总数据
						saveDailyTotalData(deviceInfo);
						//统计
//						CalculateDataManagerTask.acquisitionDataTotalCalculate(deviceInfo.getId()+"", date);
						//报警项
						if(alarm){
							calculateDataService.saveAndSendAlarmInfo(deviceInfo.getId(),deviceInfo.getDeviceName(),deviceInfo.getDeviceType()+"",deviceTypeName,acqTime,acquisitionItemInfoList);
						}
					}
					
					if(saveVacuateData){
						commonDataService.getBaseDao().updateOrDeleteBySql(insertHistSql.replaceAll(historyTable, vacuateTable));
						
						clobCont=new ArrayList<String>();
						clobCont.add(new Gson().toJson(acqDataList));
						clobCont.add(new Gson().toJson(acqDataAlarmList));
						String updateHistoryClobSql="update "+vacuateTable+" t "
								+ " set t.alarmlevel1="+firstLevelCount+","
								+ " t.alarmlevel2="+secondLevelCount+","
								+ " t.alarmlevel3="+thirdLevel+","
								+ " t.acqdata=?,t.alarminfo=? ";
						if(commResponseData!=null&&commResponseData.getResultStatus()==1){
							updateHistoryClobSql+=",t.commrange=?";
							clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
							if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
								updateHistoryClobSql+=", t.runrange=?";
								clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
							}
						}		
						updateHistoryClobSql+="where t.deviceid="+deviceInfo.getId() +" and t.acqTime="+"to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
						commonDataService.getBaseDao().executeSqlUpdateClob(updateHistoryClobSql,clobCont);
						
						deviceInfo.setVacuateDataSaveTime(acqTime);
					}
					
					//放入内存数据库中
					MemoryDataManagerTask.updateDeviceInfo(deviceInfo);
					if(deviceInfo.getCalculateType()==1){
						MemoryDataManagerTask.updateSRPWellFESDIagramCalculateData(deviceInfo.getId(),srpCalculateReturnData);
					}
					
					
					//实时汇总放入内存数据库中
					realtimeTotalInfo.setDeviceId(deviceInfo.getId());
					realtimeTotalInfo.setDeviceName(deviceInfo.getDeviceName());
					realtimeTotalInfo.setAcqTime(deviceInfo.getAcqTime());
					realtimeTotalInfo.setOnLineAcqTime(deviceInfo.getOnLineAcqTime());
					realtimeTotalInfo.setCommStatus(deviceInfo.getCommStatus());
					realtimeTotalInfo.setCommTime(deviceInfo.getCommTime());
					realtimeTotalInfo.setCommEff(deviceInfo.getCommEff());
					realtimeTotalInfo.setCommRange(deviceInfo.getCommRange());
					realtimeTotalInfo.setOnLineCommStatus(deviceInfo.getOnLineCommStatus());
					realtimeTotalInfo.setOnLineCommTime(deviceInfo.getOnLineCommTime());
					realtimeTotalInfo.setOnLineCommEff(deviceInfo.getOnLineCommEff());
					realtimeTotalInfo.setOnLineCommRange(deviceInfo.getOnLineCommRange());
					realtimeTotalInfo.setRunStatus(deviceInfo.getRunStatus());
					realtimeTotalInfo.setRunTime(deviceInfo.getRunTime());
					realtimeTotalInfo.setRunEff(deviceInfo.getRunEff());
					realtimeTotalInfo.setRunRange(deviceInfo.getRunRange());
					MemoryDataManagerTask.updateDeviceRealtimeTotalData(realtimeTotalInfo);
					//实时汇总放入数据库中
					String updateSql="update tbl_realtimetotalcalculationdata t set "
							+ " t.calTime=to_date('"+realtimeTotalInfo.getAcqTime()+"','yyyy-mm-dd hh24:mi:ss'),"
							+ " t.commStatus="+realtimeTotalInfo.getCommStatus()+","
							+ " t.commTime="+realtimeTotalInfo.getCommTime()+","
							+ " t.commtimeefficiency="+realtimeTotalInfo.getCommEff()+","
							+ " t.commRange=?,"
							+ " t.runStatus="+realtimeTotalInfo.getRunStatus()+","
							+ " t.runTime="+realtimeTotalInfo.getRunTime()+","
							+ " t.runtimeefficiency="+realtimeTotalInfo.getRunEff()+","
							+ " t.runRange=?,"
							+ " t.caldata=?"
							+ " where t.deviceId="+realtimeTotalInfo.getDeviceId();
					String calData=new Gson().toJson(realtimeTotalInfo.getTotalItemMap());
					List<String> totalDataClobCont=new ArrayList<String>();
					totalDataClobCont.add(realtimeTotalInfo.getCommRange());
					totalDataClobCont.add(realtimeTotalInfo.getRunRange());
					totalDataClobCont.add(calData);
					try {
						int r=commonDataService.getBaseDao().executeSqlUpdateClob(updateSql, totalDataClobCont);
						if(r==0){
							String insertSql="insert into tbl_realtimetotalcalculationdata("
									+ "deviceId,calTime,"
									+ "commStatus,commTime,commtimeefficiency,commRange,"
									+ "runStatus,runTime,runtimeefficiency,runRange,"
									+ "caldata) "
									+ " values ("
									+ realtimeTotalInfo.getDeviceId()+","
									+ " to_date('"+realtimeTotalInfo.getAcqTime()+"','yyyy-mm-dd hh24:mi:ss'),"
									+realtimeTotalInfo.getCommStatus()+","
									+realtimeTotalInfo.getCommTime()+","
									+realtimeTotalInfo.getCommEff()+","
									+ "?,"
									+realtimeTotalInfo.getRunStatus()+","
									+realtimeTotalInfo.getRunTime()+","
									+realtimeTotalInfo.getRunEff()+","
									+ "?,"
									+ "?"	
									+")";
							r=commonDataService.getBaseDao().executeSqlUpdateClob(insertSql, totalDataClobCont);
							r++;
						}
					} catch (Exception e) {
						e.printStackTrace();
					}
					
					//处理websocket推送
					if(displayInstanceOwnItem!=null && websocketClientUserLanguageMap.size()>0){
						for (String websocketClientUserId:websocketClientUserLanguageMap.keySet()) {
							String loginUserLanguage=websocketClientUserLanguageMap.get(websocketClientUserId);
							String websocketClientUser="";
							String[] clientInfo=websocketClientUserId.split("_");
							if(clientInfo!=null && clientInfo.length==3){
								websocketClientUser=clientInfo[1];
				            }
							UserInfo userInfo=MemoryDataManagerTask.getUserInfoByNo(websocketClientUser);
							if(userInfo!=null && StringManagerUtils.existOrNot(userInfo.getOrgChildrenNode(), deviceInfo.getOrgId()) && StringManagerUtils.existOrNot(userInfo.getDeviceTypeChildrenNode(), deviceInfo.getDeviceType())){
								int items=3;
								if(!StringManagerUtils.isNotNull(loginUserLanguage)){
									loginUserLanguage=userInfo.getLanguageName();
								}
								String webSocketSendDataStr=getWebSocketSendData(deviceInfo,acqTime,userInfo,loginUserLanguage,acquisitionItemInfoList,displayInstanceOwnItem,items,functionCode,commAlarmLevel,runAlarmLevel,
										srpCalculateReturnData.getSrpCalculateResponseData(),srpCalculateReturnData.getSrpCalculateRequestData(),resultAlarmLevel,
										alarmShowStyle,
										protocol,
										checkSign);
//								StringManagerUtils.printLog(webSocketSendDataStr,0);
//								System.out.println(webSocketSendDataStr);
								infoHandler().sendMessageToUserId(websocketClientUserId, webSocketSendDataStr);
							}
						}
					}
				}
			}
		}catch(Exception e){
			e.printStackTrace();
		}finally{
			
		}
		
//		StringManagerUtils.printLog("采集数据处理后内存情况,设备名称:"+deviceInfo.getDeviceName()+",采集时间:"+acqTime);
//		StringManagerUtils.printLog(AdvancedMemoryMonitorUtils.getFormattedMemoryUsageKB());
		return null;
	}
	
	public void SaveFESDiagramCalData(DeviceInfo deviceInfo,
			CommResponseData commResponseData,TimeEffResponseData timeEffResponseData,
			String acqTime,int runStatus,
			SRPCalculateRequestData srpCalculateRequestData,SRPCalculateResponseData srpCalculateResponseData){
		String realtimeTable="tbl_srpacqdata_latest";
		String historyTable="tbl_srpacqdata_hist";
		String totalDataTable="tbl_srpdailycalculationdata";
		
		String updateRealtimeData="update "+realtimeTable+" t set t.acqTime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),t.CommStatus=1,t.runStatus="+runStatus;
		
		
		String insertHistColumns="deviceid,acqTime,CommStatus,runStatus";
		String insertHistValue=deviceInfo.getId()+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),1,"+runStatus;
		String insertHistSql="";
		
		String updateTotalDataSql="update "+totalDataTable+" t set t.CommStatus=1,t.runStatus="+runStatus;
		
		if(commResponseData!=null&&commResponseData.getResultStatus()==1){
			updateRealtimeData+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
					+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
			insertHistColumns+=",commTimeEfficiency,commTime";
			insertHistValue+=","+commResponseData.getCurrent().getCommEfficiency().getEfficiency()+","+commResponseData.getCurrent().getCommEfficiency().getTime();
			
			updateTotalDataSql+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
					+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
		}
		if(timeEffResponseData!=null && timeEffResponseData.getResultStatus()==1){
			updateRealtimeData+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
					+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
			insertHistColumns+=",runTimeEfficiency,runTime";
			insertHistValue+=","+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()+","+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
			updateTotalDataSql+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
					+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
		}
		
		
		updateTotalDataSql+=",t.TubingPressure="+srpCalculateRequestData.getProduction().getTubingPressure()+"";
		updateTotalDataSql+=",t.CasingPressure="+srpCalculateRequestData.getProduction().getCasingPressure()+"";
		updateTotalDataSql+=",t.ProducingfluidLevel="+srpCalculateRequestData.getProduction().getProducingfluidLevel()+"";
		updateTotalDataSql+=",t.Stroke="+srpCalculateRequestData.getFESDiagram().getStroke()+"";
		updateTotalDataSql+=",t.TubingPressure="+srpCalculateRequestData.getProduction().getTubingPressure()+"";
		updateTotalDataSql+=",t.TubingPressure="+srpCalculateRequestData.getProduction().getTubingPressure()+"";
		
		if(srpCalculateResponseData!=null && srpCalculateResponseData.getCalculationStatus().getResultStatus()==1 
				&& srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232
				&& srpCalculateResponseData.getProduction().getProducingfluidLevel()>=0
				&& !updateTotalDataSql.toLowerCase().contains("producingfluidLevel")){
			updateTotalDataSql+=",t.producingfluidLevel= "+srpCalculateResponseData.getProduction().getProducingfluidLevel();
		}
	}
	
	public void saveSRPCalculateRealtimeData(DeviceInfo deviceInfo,String acqTime,
			CommResponseData commResponseData,TimeEffResponseData timeEffResponseData,
			SRPCalculateReturnData srpCalculateReturnData,boolean saveVacuateData
			){
		if(srpCalculateReturnData!=null){
			String SRPRealtimeTable="tbl_srpacqdata_latest";
			String SRPHistoryTable="tbl_srpacqdata_hist";
			
			String date=StringManagerUtils.getCurrentTime("yyyy-MM-dd");
			if(!StringManagerUtils.timeMatchDate(acqTime, date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){
				date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(date),-1);
			}
			
			if(srpCalculateReturnData.getUpdateSRPRealtimeData()!=null){
				int result=commonDataService.getBaseDao().updateOrDeleteBySql(srpCalculateReturnData.getUpdateSRPRealtimeData());
				if(result==0){
					result=commonDataService.getBaseDao().updateOrDeleteBySql(srpCalculateReturnData.getInsertSRPHistSql().replace(SRPHistoryTable, SRPRealtimeTable));
				}
			}
			
			
			if(commResponseData!=null&&commResponseData.getResultStatus()==1){
				List<String> clobCont=new ArrayList<String>();
				String updateRealRangeClobSql="update "+SRPRealtimeTable+" t set t.commrange=?";
				clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
				if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
					updateRealRangeClobSql+=", t.runrange=?";
					clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
				}
				updateRealRangeClobSql+=" where t.deviceid="+deviceInfo.getId();
				commonDataService.getBaseDao().executeSqlUpdateClob(updateRealRangeClobSql,clobCont);
			}
			
			try {
				commonDataService.getBaseDao().saveAcqFESDiagramAndCalculateData(deviceInfo,srpCalculateReturnData.getSrpCalculateRequestData(),srpCalculateReturnData.getSrpCalculateResponseData(),srpCalculateReturnData.getFesDiagramEnabled());
			} catch (Exception e) {
				e.printStackTrace();
			}
		}
	}
	
	public void saveSRPCalculateData(DeviceInfo deviceInfo,String acqTime,
			CommResponseData commResponseData,TimeEffResponseData timeEffResponseData,
			SRPCalculateReturnData srpCalculateReturnData,boolean saveVacuateData
			){
		if(srpCalculateReturnData!=null){
			String SRPRealtimeTable="tbl_srpacqdata_latest";
			String SRPHistoryTable="tbl_srpacqdata_hist";
			String SRPTotalDataTable="tbl_srpdailycalculationdata";
			String SRPVacuateTable="tbl_srpacqdata_vacuate";
			
			String date=StringManagerUtils.getCurrentTime("yyyy-MM-dd");
			if(!StringManagerUtils.timeMatchDate(acqTime, date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){
				date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(date),-1);
			}
			
			int result=commonDataService.getBaseDao().updateOrDeleteBySql(srpCalculateReturnData.getUpdateSRPRealtimeData());
			if(result==0){
				result=commonDataService.getBaseDao().updateOrDeleteBySql(srpCalculateReturnData.getInsertSRPHistSql().replace(SRPHistoryTable, SRPRealtimeTable));
			}
			
			commonDataService.getBaseDao().updateOrDeleteBySql(srpCalculateReturnData.getInsertSRPHistSql());
			commonDataService.getBaseDao().updateOrDeleteBySql(srpCalculateReturnData.getUpdateSRPTotalDataSql());
			
			if(commResponseData!=null&&commResponseData.getResultStatus()==1){
				List<String> clobCont=new ArrayList<String>();
				String updateRealRangeClobSql="update "+SRPRealtimeTable+" t set t.commrange=?";
				String updateHisRangeClobSql="update "+SRPHistoryTable+" t set t.commrange=?";
				String updateTotalRangeClobSql="update "+SRPTotalDataTable+" t set t.commrange=?";
				clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
				if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
					updateRealRangeClobSql+=", t.runrange=?";
					updateHisRangeClobSql+=", t.runrange=?";
					updateTotalRangeClobSql+=", t.runrange=?";
					clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
				}
				updateRealRangeClobSql+=" where t.deviceid="+deviceInfo.getId();
				updateHisRangeClobSql+=" where t.deviceid="+deviceInfo.getId() +" and t.acqTime="+"to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
				updateTotalRangeClobSql+=" where t.deviceId= "+deviceInfo.getId()+"and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
				commonDataService.getBaseDao().executeSqlUpdateClob(updateRealRangeClobSql,clobCont);
				commonDataService.getBaseDao().executeSqlUpdateClob(updateHisRangeClobSql,clobCont);
				commonDataService.getBaseDao().executeSqlUpdateClob(updateTotalRangeClobSql,clobCont);
			}
			
			if(srpCalculateReturnData.getFESDiagramCalculate() || srpCalculateReturnData.getIsAcqCalResultData()){
				try {
					commonDataService.getBaseDao().saveAcqFESDiagramAndCalculateData(deviceInfo,srpCalculateReturnData.getSrpCalculateRequestData(),srpCalculateReturnData.getSrpCalculateResponseData(),srpCalculateReturnData.getFesDiagramEnabled());
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			
			if(srpCalculateReturnData.getTotalAnalysisResponseData()!=null&&srpCalculateReturnData.getTotalAnalysisResponseData().getResultStatus()==1){//保存汇总数据
				int recordCount=srpCalculateReturnData.getTotalAnalysisRequestData().getAcqTime()!=null?srpCalculateReturnData.getTotalAnalysisRequestData().getAcqTime().size():0;
				try {
					commonDataService.getBaseDao().saveFESDiagramTotalCalculateData(deviceInfo,srpCalculateReturnData.getTotalAnalysisResponseData(),srpCalculateReturnData.getTotalAnalysisRequestData(),date,recordCount);
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			
			if(saveVacuateData){
				commonDataService.getBaseDao().updateOrDeleteBySql(srpCalculateReturnData.getInsertSRPHistSql().replaceAll(SRPHistoryTable, SRPVacuateTable));
				if(commResponseData!=null&&commResponseData.getResultStatus()==1){
					List<String> clobCont=new ArrayList<String>();
					String updateHisRangeClobSql="update "+SRPVacuateTable+" t set t.commrange=?";
					clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
					if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
						updateHisRangeClobSql+=", t.runrange=?";
						clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
					}
					updateHisRangeClobSql+=" where t.deviceid="+deviceInfo.getId() +" and t.acqTime="+"to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
					commonDataService.getBaseDao().executeSqlUpdateClob(updateHisRangeClobSql,clobCont);
				}
			
				if(srpCalculateReturnData.getFESDiagramCalculate() || srpCalculateReturnData.getIsAcqCalResultData()){
					try {
						commonDataService.getBaseDao().saveVacuateFESDiagramAndCalculateData(deviceInfo,srpCalculateReturnData.getSrpCalculateRequestData(),srpCalculateReturnData.getSrpCalculateResponseData(),srpCalculateReturnData.getFesDiagramEnabled());
					} catch (Exception e) {
						e.printStackTrace();
					}
				}
			}
		}
	}
	
	@SuppressWarnings("unused")
	public SRPCalculateReturnData SRPDataProcessing(DeviceInfo deviceInfo,AcqGroup acqGroup,
			CommResponseData commResponseData,TimeEffResponseData timeEffResponseData,String acqTime,
			List<ProtocolItemResolutionData> calItemResolutionDataList,int runStatus
			){
		Gson gson=new Gson();
		java.lang.reflect.Type type=null;
		
		DataWriteBackConfig dataWriteBackConfig=MemoryDataManagerTask.getDataWriteBackConfig();
		
		SRPDeviceTodayData deviceTodayData=null;
		SRPCalculateReturnData srpCalculateReturnData=new SRPCalculateReturnData();
		
		SRPCalculateResponseData srpCalculateResponseData=null;
		TotalAnalysisRequestData totalAnalysisRequestData=null;
		TotalAnalysisResponseData totalAnalysisResponseData=null;
		
		srpCalculateReturnData.setSrpCalculateRequestData(new SRPCalculateRequestData());
		srpCalculateReturnData.getSrpCalculateRequestData().init();
		try{
			int FESDiagramCheckSign=1;
			Map<String,DataMapping> loadProtocolMappingColumnByTitleMap=MemoryDataManagerTask.getProtocolMappingColumnByTitle(0);
			
			String SRPRealtimeTable="tbl_srpacqdata_latest";
			String SRPHistoryTable="tbl_srpacqdata_hist";
			String SRPTotalDataTable="tbl_srpdailycalculationdata";
			String SRPVacuateTable="tbl_srpacqdata_vacuate";
			if(acqGroup!=null){
				String protocolCode="";
				String acqProtocolType="";
				AcqInstanceOwnItem acqInstanceOwnItem=MemoryDataManagerTask.getAcqInstanceOwnItemByCode(deviceInfo.getInstanceCode());
				if(acqInstanceOwnItem!=null){
					protocolCode=acqInstanceOwnItem.getProtocolCode();
					acqProtocolType=acqInstanceOwnItem.getAcqProtocolType();
				}
				ModbusProtocolConfig.Protocol protocol=MemoryDataManagerTask.getProtocolByCode(protocolCode);
				
				if(protocol!=null){
					String date=StringManagerUtils.getCurrentTime("yyyy-MM-dd");
					if(!StringManagerUtils.timeMatchDate(acqTime, date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){
						date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(date),-1);
					}
					
					updateRequestData(srpCalculateReturnData.getSrpCalculateRequestData(),deviceInfo);
					
					String totalRequestData="";
					
					boolean isAcqRPMData=false;
					
					int acqResultCode=0;
					int acqResultStatus=1;
					float acqFMax=0,acqFMin=0,acqFullnessCoefficient=0,
					acqUpperLoadLine=0,acqLowerLoadLine=0,
					acqTheoreticalProduction=0,
					acqLiquidVolumetricProduction=0,acqOilVolumetricProduction=0,acqWaterVolumetricProduction=0,
					acqAvailablePlungerStrokeProd_v=0,acqPumpClearanceLeakProd_v=0,acqTVLeakVolumetricProduction=0,acqSVLeakVolumetricProduction=0,acqGasInfluenceProd_v=0,
					acqLiquidWeightProduction=0,acqOilWeightProduction=0,acqWaterWeightProduction=0,
					acqAvailablePlungerStrokeProd_w=0,acqPumpClearanceLeakProd_w=0,acqTVLeakWeightProduction=0,acqSVLeakWeightProduction=0,acqGasInfluenceProd_w=0,
					acqAverageWatt=0,acqPolishRodPower=0,acqWaterPower=0,acqSurfaceSystemEfficiency=0,acqWellDownSystemEfficiency=0,acqSystemEfficiency=0,acqEnergyPer100mLift=0,acqArea=0,
					acqRodFlexLength=0,acqTubingFlexLength=0,acqInertiaLength=0,acqPumpEff1=0,acqPumpEff2=0,acqPumpEff3=0,acqPumpEff4=0,acqPumpEff=0,
					acqCalcProducingfluidLevel=0,acqLevelDifferenceValue=0,
					acqUpStrokeWattMax=0,acqDownStrokeWattMax=0,acqWattDegreeBalance=0,acqUpStrokeIMax=0,acqDownStrokeIMax=0,acqIDegreeBalance=0,acqDeltaRadius=0,
					acqSubmergence=0,
					acqRPM=0;
					
					
					String updateSRPRealtimeData="update "+SRPRealtimeTable+" t set t.acqTime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),t.CommStatus=1,t.runStatus="+runStatus;
					
					
					String insertHistColumns="deviceid,acqTime,CommStatus,runStatus";
					String insertHistValue=deviceInfo.getId()+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),1,"+runStatus;
					String insertSRPHistSql="";
					
					String updateSRPTotalDataSql="update "+SRPTotalDataTable+" t set t.CommStatus=1,t.runStatus="+runStatus;
					
					if(commResponseData!=null&&commResponseData.getResultStatus()==1){
						updateSRPRealtimeData+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
								+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
						insertHistColumns+=",commTimeEfficiency,commTime";
						insertHistValue+=","+commResponseData.getCurrent().getCommEfficiency().getEfficiency()+","+commResponseData.getCurrent().getCommEfficiency().getTime();
						
						updateSRPTotalDataSql+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
								+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
					}
					if(timeEffResponseData!=null && timeEffResponseData.getResultStatus()==1){
						updateSRPRealtimeData+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
								+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
						insertHistColumns+=",runTimeEfficiency,runTime";
						insertHistValue+=","+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()+","+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
						updateSRPTotalDataSql+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
								+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
					}
					
					int FESDiagramAcqCount=0;
					boolean FESDiagramCalculate=false;
					boolean isAcqCalResultData=false;
					int fDataPrec=0,iDataPrec=0,wattDataPrec=0;
					for(int i=0;acqGroup.getAddr()!=null &&i<acqGroup.getAddr().size();i++){
						for(int j=0;j<protocol.getItems().size();j++){
							if(acqGroup.getAddr().get(i)==protocol.getItems().get(j).getAddr() && loadProtocolMappingColumnByTitleMap.containsKey(protocol.getItems().get(j).getTitle())){
								String value="";
								DataMapping dataMappingColumn=loadProtocolMappingColumnByTitleMap.get(protocol.getItems().get(j).getTitle());
								String columnName=dataMappingColumn.getMappingColumn();
								DataMappingColumnCalculateConfig dataMappingColumnCalculateConfig=MemoryDataManagerTask.getDataMappingColumnCalculateConfig(protocolCode, columnName);
								String calColumn=dataMappingColumnCalculateConfig!=null?dataMappingColumnCalculateConfig.getCalColumn():"";
								int calculateEnable=dataMappingColumnCalculateConfig!=null?dataMappingColumnCalculateConfig.getCalculateEnable():0;
								
								if(acqGroup.getValue()!=null&&acqGroup.getValue().size()>i&&acqGroup.getValue().get(i)!=null ){
									value=StringManagerUtils.objectListToString(acqGroup.getValue().get(i), protocol.getItems().get(j));
								}
								String rawValue=value;
								String addr=protocol.getItems().get(j).getAddr()+"";
								String title=protocol.getItems().get(j).getTitle();
								String rawTitle=title;
								String columnDataType=protocol.getItems().get(j).getIFDataType();
								String resolutionMode=protocol.getItems().get(j).getResolutionMode()+"";
								String bitIndex="";
								String unit=protocol.getItems().get(j).getUnit();
								int alarmLevel=0;
								int sort=9999;
								
								int prec=protocol.getItems().get(j).getPrec();
								
								if(calculateEnable==1 && StringManagerUtils.existAcqItem(acqInstanceOwnItem.getItemList(), title, false)){
									for(AcqInstanceOwnItem.AcqItem acqItem:acqInstanceOwnItem.getItemList()){
										
									}
									
									String saveValue=rawValue;
									if(protocol.getItems().get(j).getQuantity()==1&&rawValue.length()>50){
										saveValue=rawValue.substring(0, 50);
									}
									
									if("TubingPressure".equalsIgnoreCase(calColumn)){//油压
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null){
												srpCalculateReturnData.getSrpCalculateRequestData().getProduction().setTubingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getProduction()!=null){
												deviceInfo.getSrpCalculateRequestData().getProduction().setTubingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											updateSRPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("CasingPressure".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null){
												srpCalculateReturnData.getSrpCalculateRequestData().getProduction().setCasingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getProduction()!=null){
												deviceInfo.getSrpCalculateRequestData().getProduction().setCasingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											updateSRPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("WellHeadTemperature".equalsIgnoreCase(calColumn)){//油压
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null){
												srpCalculateReturnData.getSrpCalculateRequestData().getProduction().setWellHeadTemperature(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getProduction()!=null){
												deviceInfo.getSrpCalculateRequestData().getProduction().setWellHeadTemperature(StringManagerUtils.stringToFloat(rawValue));
											}
										}
									}else if("ProducingfluidLevel".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null){
												srpCalculateReturnData.getSrpCalculateRequestData().getProduction().setProducingfluidLevel(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getProduction()!=null){
												deviceInfo.getSrpCalculateRequestData().getProduction().setProducingfluidLevel(StringManagerUtils.stringToFloat(rawValue));
											}
											updateSRPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("BottomHolePressure".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											updateSRPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("VolumeWaterCut".equalsIgnoreCase(calColumn) || "WaterCut".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null){
												srpCalculateReturnData.getSrpCalculateRequestData().getProduction().setWaterCut(StringManagerUtils.stringToFloat(rawValue));
												srpCalculateReturnData.getSrpCalculateRequestData().getProduction().setWeightWaterCut(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getSrpCalculateRequestData()!=null&&deviceInfo.getSrpCalculateRequestData().getProduction()!=null){
												deviceInfo.getSrpCalculateRequestData().getProduction().setWaterCut(StringManagerUtils.stringToFloat(rawValue));
												deviceInfo.getSrpCalculateRequestData().getProduction().setWeightWaterCut(StringManagerUtils.stringToFloat(rawValue));
											}
										}
									}else if("RealtimeLiquidVolumetricProduction".equalsIgnoreCase(calColumn)
											|| "RealtimeOilVolumetricProduction".equalsIgnoreCase(calColumn)
											|| "RealtimeWaterVolumetricProduction".equalsIgnoreCase(calColumn)
											|| "RealtimeGasVolumetricProduction".equalsIgnoreCase(calColumn)
											|| "RealtimeLiquidWeightProduction".equalsIgnoreCase(calColumn)
											|| "RealtimeOilWeightProduction".equalsIgnoreCase(calColumn)
											|| "RealtimeWaterWeightProduction".equalsIgnoreCase(calColumn)
											){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											updateSRPRealtimeData+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
											insertHistColumns+=","+calColumn;
											insertHistValue+=","+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}
									else if("FESDiagramAcqCount".equalsIgnoreCase(calColumn)){
										FESDiagramAcqCount=StringManagerUtils.stringToInteger(rawValue);
										FESDiagramCalculate=true;
									}else if("FESDiagramAcqtime".equalsIgnoreCase(calColumn)){
										String FESDiagramAcqtime="";
										if(rawValue.endsWith("simulate")){
											FESDiagramAcqtime=acqTime;
										}else{
											if("bcd".equalsIgnoreCase(protocol.getItems().get(j).getStoreDataType())&&rawValue.length()==24){
									        	String[] acqTimeStrArr=StringManagerUtils.stringToStringArray(rawValue,2);
									        	if(acqTimeStrArr!=null && acqTimeStrArr.length==12){
									        		FESDiagramAcqtime=acqTimeStrArr[0]+acqTimeStrArr[1]+"-"+acqTimeStrArr[3]+"-"+acqTimeStrArr[5]+" "+acqTimeStrArr[7]+":"+acqTimeStrArr[9]+":"+acqTimeStrArr[11];
									        	}
									        }
										}
								        srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setAcqTime(FESDiagramAcqtime);
								        FESDiagramCalculate=true;
									}else if("Stroke".equalsIgnoreCase(calColumn)){
										updateSRPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setStroke(StringManagerUtils.stringToFloat(rawValue));
									}else if("SPM".equalsIgnoreCase(calColumn)){
										updateSRPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setSPM(StringManagerUtils.stringToFloat(rawValue));
									}else if("Position_Curve".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNotNull(rawValue)){
											String[] dataArr=rawValue.split(",");
											for(int k=0;k<dataArr.length;k++){
												srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getS().add(StringManagerUtils.stringToFloat(dataArr[k]));
											}
										}
										FESDiagramCalculate=true;
									}else if("Load_Curve".equalsIgnoreCase(calColumn)){
										fDataPrec=prec;
										if(StringManagerUtils.isNotNull(rawValue)){
											String[] dataArr=rawValue.split(",");
											for(int k=0;k<dataArr.length;k++){
												srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getF().add(StringManagerUtils.stringToFloat(dataArr[k]));
											}
										}
										FESDiagramCalculate=true;
									}else if("Power_Curve".equalsIgnoreCase(calColumn)){
										wattDataPrec=prec;
										if(StringManagerUtils.isNotNull(rawValue)){
											String[] dataArr=rawValue.split(",");
											for(int k=0;k<dataArr.length;k++){
												srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getWatt().add(StringManagerUtils.stringToFloat(dataArr[k]));
											}
										}
										FESDiagramCalculate=true;
									}else if("Current_Curve".equalsIgnoreCase(calColumn)){
										iDataPrec=prec;
										if(StringManagerUtils.isNotNull(rawValue)){
											String[] dataArr=rawValue.split(",");
											for(int k=0;k<dataArr.length;k++){
												srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getI().add(StringManagerUtils.stringToFloat(dataArr[k]));
											}
										}
										FESDiagramCalculate=true;
									}
									else if("ResultCode".equalsIgnoreCase(calColumn)){//功图工况
										isAcqCalResultData=true;
										acqResultCode=StringManagerUtils.stringToInteger(rawValue);
									}else if("FMax".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqFMax=StringManagerUtils.stringToFloat(rawValue);
									}else if("FMin".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqFMin=StringManagerUtils.stringToFloat(rawValue);
									}else if("FullnessCoefficient".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqFullnessCoefficient=StringManagerUtils.stringToFloat(rawValue);
									}else if("UpperLoadLine".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqUpperLoadLine=StringManagerUtils.stringToFloat(rawValue);
									}else if("LowerLoadLine".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqLowerLoadLine=StringManagerUtils.stringToFloat(rawValue);
									}else if("TheoreticalProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqTheoreticalProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("LiquidVolumetricProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqLiquidVolumetricProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("OilVolumetricProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqOilVolumetricProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("WaterVolumetricProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqWaterVolumetricProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("AvailablePlungerStrokeProd_v".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqAvailablePlungerStrokeProd_v=StringManagerUtils.stringToFloat(rawValue);
									}else if("PumpClearanceLeakProd_v".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPumpClearanceLeakProd_v=StringManagerUtils.stringToFloat(rawValue);
									}else if("TVLeakVolumetricProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqTVLeakVolumetricProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("SVLeakVolumetricProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqSVLeakVolumetricProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("GasInfluenceProd_v".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqGasInfluenceProd_v=StringManagerUtils.stringToFloat(rawValue);
									}else if("LiquidWeightProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqLiquidWeightProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("OilWeightProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqOilWeightProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("WaterWeightProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqWaterWeightProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("AvailablePlungerStrokeProd_w".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqAvailablePlungerStrokeProd_w=StringManagerUtils.stringToFloat(rawValue);
									}else if("PumpClearanceLeakProd_w".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPumpClearanceLeakProd_w=StringManagerUtils.stringToFloat(rawValue);
									}else if("TVLeakWeightProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqTVLeakWeightProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("SVLeakWeightProduction".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqSVLeakWeightProduction=StringManagerUtils.stringToFloat(rawValue);
									}else if("GasInfluenceProd_w".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqGasInfluenceProd_w=StringManagerUtils.stringToFloat(rawValue);
									}else if("AverageWatt".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqAverageWatt=StringManagerUtils.stringToFloat(rawValue);
									}else if("PolishRodPower".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPolishRodPower=StringManagerUtils.stringToFloat(rawValue);
									}else if("WaterPower".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqWaterPower=StringManagerUtils.stringToFloat(rawValue);
									}else if("SurfaceSystemEfficiency".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqSurfaceSystemEfficiency=StringManagerUtils.stringToFloat(rawValue);
									}else if("WellDownSystemEfficiency".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqWellDownSystemEfficiency=StringManagerUtils.stringToFloat(rawValue);
									}else if("SystemEfficiency".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqSystemEfficiency=StringManagerUtils.stringToFloat(rawValue);
									}else if("EnergyPer100mLift".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqEnergyPer100mLift=StringManagerUtils.stringToFloat(rawValue);
									}else if("Area".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqArea=StringManagerUtils.stringToFloat(rawValue);
									}else if("RodFlexLength".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqRodFlexLength=StringManagerUtils.stringToFloat(rawValue);
									}else if("TubingFlexLength".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqTubingFlexLength=StringManagerUtils.stringToFloat(rawValue);
									}else if("InertiaLength".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqInertiaLength=StringManagerUtils.stringToFloat(rawValue);
									}else if("PumpEff1".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPumpEff1=StringManagerUtils.stringToFloat(rawValue);
									}else if("PumpEff2".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPumpEff2=StringManagerUtils.stringToFloat(rawValue);
									}else if("PumpEff3".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPumpEff3=StringManagerUtils.stringToFloat(rawValue);
									}else if("PumpEff4".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPumpEff4=StringManagerUtils.stringToFloat(rawValue);
									}else if("PumpEff".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqPumpEff=StringManagerUtils.stringToFloat(rawValue);
									}else if("CalcProducingfluidLevel".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqCalcProducingfluidLevel=StringManagerUtils.stringToFloat(rawValue);
									}else if("LevelDifferenceValue".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqLevelDifferenceValue=StringManagerUtils.stringToFloat(rawValue);
									}else if("UpStrokeWattMax".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqUpStrokeWattMax=StringManagerUtils.stringToFloat(rawValue);
									}else if("DownStrokeWattMax".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqDownStrokeWattMax=StringManagerUtils.stringToFloat(rawValue);
									}else if("WattDegreeBalance".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqWattDegreeBalance=StringManagerUtils.stringToFloat(rawValue);
									}else if("UpStrokeIMax".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqUpStrokeIMax=StringManagerUtils.stringToFloat(rawValue);
									}else if("DownStrokeIMax".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqDownStrokeIMax=StringManagerUtils.stringToFloat(rawValue);
									}else if("IDegreeBalance".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqIDegreeBalance=StringManagerUtils.stringToFloat(rawValue);
									}else if("DeltaRadius".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqDeltaRadius=StringManagerUtils.stringToFloat(rawValue);
									}else if("Submergence".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										acqSubmergence=StringManagerUtils.stringToFloat(rawValue);
									}else if("RPM".equalsIgnoreCase(calColumn)){
										isAcqCalResultData=true;
										isAcqRPMData=true;
										acqRPM=StringManagerUtils.stringToFloat(rawValue);
									}
								}
								break;
							}
						}
					}
					
					boolean fesDiagramEnabled=false;
					if(isAcqCalResultData || FESDiagramCalculate){
						//进行功图计算
						WorkType workType=null;
						
						//如果采集了计算数据
						deviceTodayData=MemoryDataManagerTask.getSRPDeviceTodayDataById(deviceInfo.getId());
						if(isAcqCalResultData ){
							fesDiagramEnabled=true;
							
							srpCalculateResponseData=new SRPCalculateResponseData();
							srpCalculateResponseData.init();
							
							srpCalculateResponseData.setSaveHistory(0);
							srpCalculateResponseData.setAcqTime(acqTime);
							srpCalculateResponseData.getFESDiagram().setAcqTime(acqTime);
							srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setAcqTime(acqTime);
							
							srpCalculateResponseData.getCalculationStatus().setResultStatus(acqResultStatus);
							srpCalculateResponseData.getCalculationStatus().setResultCode(acqResultCode);
							
							srpCalculateResponseData.getFESDiagram().getFMax().add(acqFMax);
							srpCalculateResponseData.getFESDiagram().getFMin().add(acqFMin);
							srpCalculateResponseData.getFESDiagram().setFullnessCoefficient(acqFullnessCoefficient);
							srpCalculateResponseData.getFESDiagram().setUpperLoadLine(acqUpperLoadLine);
							srpCalculateResponseData.getFESDiagram().setLowerLoadLine(acqLowerLoadLine);
							
							srpCalculateResponseData.getProduction().setTheoreticalProduction(acqTheoreticalProduction);
							srpCalculateResponseData.getProduction().setLiquidVolumetricProduction(acqLiquidVolumetricProduction);
							srpCalculateResponseData.getProduction().setOilVolumetricProduction(acqOilVolumetricProduction);
							srpCalculateResponseData.getProduction().setWaterVolumetricProduction(acqWaterVolumetricProduction);
							srpCalculateResponseData.getProduction().setAvailablePlungerStrokeVolumetricProduction(acqAvailablePlungerStrokeProd_v);
							srpCalculateResponseData.getProduction().setPumpClearanceLeakVolumetricProduction(acqPumpClearanceLeakProd_v);
							srpCalculateResponseData.getProduction().setTVLeakVolumetricProduction(acqTVLeakVolumetricProduction);
							srpCalculateResponseData.getProduction().setSVLeakVolumetricProduction(acqSVLeakVolumetricProduction);
							srpCalculateResponseData.getProduction().setGasInfluenceVolumetricProduction(acqGasInfluenceProd_v);
							
							srpCalculateResponseData.getProduction().setLiquidWeightProduction(acqLiquidWeightProduction);
							srpCalculateResponseData.getProduction().setOilWeightProduction(acqOilWeightProduction);
							srpCalculateResponseData.getProduction().setWaterWeightProduction(acqWaterWeightProduction);
							srpCalculateResponseData.getProduction().setAvailablePlungerStrokeWeightProduction(acqAvailablePlungerStrokeProd_w);
							srpCalculateResponseData.getProduction().setPumpClearanceLeakWeightProduction(acqPumpClearanceLeakProd_w);
							srpCalculateResponseData.getProduction().setTVLeakWeightProduction(acqTVLeakWeightProduction);
							srpCalculateResponseData.getProduction().setSVLeakWeightProduction(acqSVLeakWeightProduction);
							srpCalculateResponseData.getProduction().setGasInfluenceWeightProduction(acqGasInfluenceProd_w);
							
							srpCalculateResponseData.getFESDiagram().setAvgWatt(acqAverageWatt);
							srpCalculateResponseData.getSystemEfficiency().setPolishRodPower(acqPolishRodPower);
							srpCalculateResponseData.getSystemEfficiency().setWaterPower(acqWaterPower);
							srpCalculateResponseData.getSystemEfficiency().setSurfaceSystemEfficiency(acqSurfaceSystemEfficiency);
							srpCalculateResponseData.getSystemEfficiency().setWellDownSystemEfficiency(acqWellDownSystemEfficiency);
							srpCalculateResponseData.getSystemEfficiency().setSystemEfficiency(acqSystemEfficiency);
							srpCalculateResponseData.getSystemEfficiency().setEnergyPer100mLift(acqEnergyPer100mLift);
							srpCalculateResponseData.getFESDiagram().setArea(acqArea);
							
							srpCalculateResponseData.getPumpEfficiency().setRodFlexLength(acqRodFlexLength);
							srpCalculateResponseData.getPumpEfficiency().setTubingFlexLength(acqTubingFlexLength);
							srpCalculateResponseData.getPumpEfficiency().setInertiaLength(acqInertiaLength);
							srpCalculateResponseData.getPumpEfficiency().setPumpEff1(acqPumpEff1);
							srpCalculateResponseData.getPumpEfficiency().setPumpEff2(acqPumpEff2);
							srpCalculateResponseData.getPumpEfficiency().setPumpEff3(acqPumpEff3);
							srpCalculateResponseData.getPumpEfficiency().setPumpEff4(acqPumpEff4);
							srpCalculateResponseData.getPumpEfficiency().setPumpEff(acqPumpEff);
							
							srpCalculateResponseData.getProduction().setCalcProducingfluidLevel(acqCalcProducingfluidLevel);
							srpCalculateResponseData.getProduction().setLevelDifferenceValue(acqLevelDifferenceValue);
							
							srpCalculateResponseData.getFESDiagram().setUpStrokeWattMax(acqUpStrokeWattMax);
							srpCalculateResponseData.getFESDiagram().setDownStrokeWattMax(acqDownStrokeWattMax);
							srpCalculateResponseData.getFESDiagram().setWattDegreeBalance(acqWattDegreeBalance);
							srpCalculateResponseData.getFESDiagram().setUpStrokeIMax(acqUpStrokeIMax);
							srpCalculateResponseData.getFESDiagram().setDownStrokeIMax(acqDownStrokeIMax);
							srpCalculateResponseData.getFESDiagram().setIDegreeBalance(acqIDegreeBalance);
							srpCalculateResponseData.getFESDiagram().setDeltaRadius(acqDeltaRadius);
							
							srpCalculateResponseData.getProduction().setInputLevelSubmergence(acqSubmergence);
							
							if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null){
								srpCalculateResponseData.getProduction().setWaterCut(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getWaterCut());
								srpCalculateResponseData.getProduction().setProductionGasOilRatio(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getProductionGasOilRatio());
								srpCalculateResponseData.getProduction().setTubingPressure(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getTubingPressure());
								srpCalculateResponseData.getProduction().setCasingPressure(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getCasingPressure());
								srpCalculateResponseData.getProduction().setWellHeadTemperature(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getWellHeadTemperature());
								srpCalculateResponseData.getProduction().setPumpSettingDepth(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getPumpSettingDepth());
								srpCalculateResponseData.getProduction().setProducingfluidLevel(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getProducingfluidLevel());
							}
							if(isAcqRPMData){
								srpCalculateResponseData.setRPM(acqRPM);
							}
						}
						
						if(FESDiagramCalculate ){
							fesDiagramEnabled=true;
							if(FESDiagramAcqCount>0){
								if(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getS().size()>FESDiagramAcqCount){
									List<Float> curveArr=new ArrayList<Float>();
									for(int i=0;i<FESDiagramAcqCount;i++){
										curveArr.add(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getS().get(i));
								    }
								    srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setS(curveArr);
								}

								if(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getF().size()>FESDiagramAcqCount){
									List<Float> curveArr=new ArrayList<Float>();
									for(int i=0;i<FESDiagramAcqCount;i++){
										curveArr.add(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getF().get(i));
								    }
								    srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setF(curveArr);
								}
								
								if(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getWatt().size()>FESDiagramAcqCount){
									List<Float> curveArr=new ArrayList<Float>();
									for(int i=0;i<FESDiagramAcqCount;i++){
										curveArr.add(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getWatt().get(i));
								    }
								    srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setWatt(curveArr);
								}
								
								if(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getI().size()>FESDiagramAcqCount){
									List<Float> curveArr=new ArrayList<Float>();
									for(int i=0;i<FESDiagramAcqCount;i++){
										curveArr.add(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getI().get(i));
								    }
								    srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setI(curveArr);
								}
								
								//滤波
								DiagramFilteringData diagramFilteringData=deviceInfo.getDiagramFilteringData();
								if(diagramFilteringData!=null && diagramFilteringData.getFTimes()>0){
									srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setF(StringManagerUtils.dataMedianFilter(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getF(), diagramFilteringData.getFTimes(), fDataPrec));
								}
								if(diagramFilteringData!=null && diagramFilteringData.getITimes()>0){
									srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setI(StringManagerUtils.dataMedianFilter(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getI(), diagramFilteringData.getITimes(), iDataPrec));
								}
								if(diagramFilteringData!=null && diagramFilteringData.getWattTimes()>0){
									srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().setWatt(StringManagerUtils.dataMedianFilter(srpCalculateReturnData.getSrpCalculateRequestData().getFESDiagram().getWatt(), diagramFilteringData.getWattTimes(), wattDataPrec));
								}
							}
							
							if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null && srpCalculateReturnData.getSrpCalculateRequestData().getFluidPVT()!=null){
//								float weightWaterCut=CalculateUtils.volumeWaterCutToWeightWaterCut(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getWaterCut(), srpCalculateReturnData.getSrpCalculateRequestData().getFluidPVT().getCrudeOilDensity(), srpCalculateReturnData.getSrpCalculateRequestData().getFluidPVT().getWaterDensity());
								float weightWaterCut=srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getWaterCut();
								srpCalculateReturnData.getSrpCalculateRequestData().getProduction().setWeightWaterCut(weightWaterCut);
								deviceInfo.getSrpCalculateRequestData().getProduction().setWaterCut(weightWaterCut);
							}
							
							srpCalculateResponseData=CalculateUtils.fesDiagramCalculate(gson.toJson(srpCalculateReturnData.getSrpCalculateRequestData()));
							if(srpCalculateResponseData!=null){
								srpCalculateResponseData.setSaveHistory(0);
								srpCalculateResponseData.setAcqTime(acqTime);
							}
							if(srpCalculateResponseData!=null && isAcqRPMData){
								srpCalculateResponseData.setRPM(acqRPM);
							}
						}
						//计算结果回写
						if(dataWriteBackConfig!=null && dataWriteBackConfig.isEnable() && srpCalculateResponseData!=null 
//								&& checkSign==1
								){
							ThreadPool executor = new ThreadPool("DiagramDataWriteBack",
									Config.getInstance().configFile.getAp().getThreadPool().getDataWriteBack().getCorePoolSize(), 
									Config.getInstance().configFile.getAp().getThreadPool().getDataWriteBack().getMaximumPoolSize(), 
									Config.getInstance().configFile.getAp().getThreadPool().getDataWriteBack().getKeepAliveTime(), 
									TimeUnit.SECONDS, 
									Config.getInstance().configFile.getAp().getThreadPool().getDataWriteBack().getWattingCount());
							executor.execute(new OuterDatabaseSyncTask.DiagramDataWriteBackThread(srpCalculateResponseData));
						}
						
						if(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1){
							workType=MemoryDataManagerTask.getWorkTypeByCode(srpCalculateResponseData.getCalculationStatus().getResultCode()+"",Config.getInstance().configFile.getAp().getOthers().getLoginLanguage());
							
							SRPCalculateResponseData responseResultData =new SRPCalculateResponseData(); 
							responseResultData.init();
							
							responseResultData.setSaveHistory(0);
							responseResultData.setAcqTime(acqTime);
							responseResultData.setWellName(srpCalculateResponseData.getWellName());
							responseResultData.setRPM(srpCalculateResponseData.getRPM());
							responseResultData.getCalculationStatus().setResultStatus(srpCalculateResponseData.getCalculationStatus().getResultStatus());
							responseResultData.getCalculationStatus().setResultCode(srpCalculateResponseData.getCalculationStatus().getResultCode());
							if(responseResultData.getFESDiagram()!=null && srpCalculateResponseData.getFESDiagram()!=null){
								responseResultData.getFESDiagram().setAcqTime(srpCalculateResponseData.getFESDiagram().getAcqTime());
								responseResultData.getFESDiagram().setStroke(srpCalculateResponseData.getFESDiagram().getStroke());
								responseResultData.getFESDiagram().setSPM(srpCalculateResponseData.getFESDiagram().getSPM());
								responseResultData.getFESDiagram().setFMax(srpCalculateResponseData.getFESDiagram().getFMax());;
								responseResultData.getFESDiagram().setFMin(srpCalculateResponseData.getFESDiagram().getFMin());
								responseResultData.getFESDiagram().setFullnessCoefficient(srpCalculateResponseData.getFESDiagram().getFullnessCoefficient());
								
								responseResultData.getFESDiagram().setWattDegreeBalance(srpCalculateResponseData.getFESDiagram().getWattDegreeBalance());
								responseResultData.getFESDiagram().setIDegreeBalance(srpCalculateResponseData.getFESDiagram().getIDegreeBalance());
								responseResultData.getFESDiagram().setDeltaRadius(srpCalculateResponseData.getFESDiagram().getDeltaRadius());
							}
							
							if(responseResultData.getProduction()!=null && srpCalculateResponseData.getProduction()!=null){
								responseResultData.getProduction().setTheoreticalProduction(srpCalculateResponseData.getProduction().getTheoreticalProduction());
								responseResultData.getProduction().setLiquidVolumetricProduction(srpCalculateResponseData.getProduction().getLiquidVolumetricProduction());
								responseResultData.getProduction().setOilVolumetricProduction(srpCalculateResponseData.getProduction().getOilVolumetricProduction());
								responseResultData.getProduction().setWaterVolumetricProduction(srpCalculateResponseData.getProduction().getWaterVolumetricProduction());
								responseResultData.getProduction().setLiquidWeightProduction(srpCalculateResponseData.getProduction().getLiquidWeightProduction());
								responseResultData.getProduction().setOilWeightProduction(srpCalculateResponseData.getProduction().getOilWeightProduction());
								responseResultData.getProduction().setWaterWeightProduction(srpCalculateResponseData.getProduction().getWaterWeightProduction());
								responseResultData.getProduction().setWaterCut(srpCalculateResponseData.getProduction().getWaterCut());
								
								responseResultData.getProduction().setPumpSettingDepth(srpCalculateResponseData.getProduction().getPumpSettingDepth());
								responseResultData.getProduction().setProducingfluidLevel(srpCalculateResponseData.getProduction().getProducingfluidLevel());
								responseResultData.getProduction().setCalcProducingfluidLevel(srpCalculateResponseData.getProduction().getCalcProducingfluidLevel());
								responseResultData.getProduction().setLevelDifferenceValue(srpCalculateResponseData.getProduction().getLevelDifferenceValue());
								responseResultData.getProduction().setInputLevelSubmergence(srpCalculateResponseData.getProduction().getInputLevelSubmergence());
								
								responseResultData.getProduction().setTubingPressure(srpCalculateResponseData.getProduction().getTubingPressure());
								responseResultData.getProduction().setCasingPressure(srpCalculateResponseData.getProduction().getCasingPressure());
								if(srpCalculateReturnData.getSrpCalculateRequestData().getProduction()!=null){
									responseResultData.getProduction().setWeightWaterCut(srpCalculateReturnData.getSrpCalculateRequestData().getProduction().getWeightWaterCut());
								}
							}
							
							if(responseResultData.getSystemEfficiency()!=null && srpCalculateResponseData.getSystemEfficiency()!=null){
								responseResultData.getSystemEfficiency().setSystemEfficiency(srpCalculateResponseData.getSystemEfficiency().getSystemEfficiency());
								responseResultData.getSystemEfficiency().setSurfaceSystemEfficiency(srpCalculateResponseData.getSystemEfficiency().getSurfaceSystemEfficiency());
								responseResultData.getSystemEfficiency().setWellDownSystemEfficiency(srpCalculateResponseData.getSystemEfficiency().getWellDownSystemEfficiency());
								responseResultData.getSystemEfficiency().setEnergyPer100mLift(srpCalculateResponseData.getSystemEfficiency().getEnergyPer100mLift());
							}
							
							if(responseResultData.getPumpEfficiency()!=null && srpCalculateResponseData.getPumpEfficiency()!=null){
								responseResultData.getPumpEfficiency().setPumpEff1(srpCalculateResponseData.getPumpEfficiency().getPumpEff1());
								responseResultData.getPumpEfficiency().setPumpEff2(srpCalculateResponseData.getPumpEfficiency().getPumpEff2());
								responseResultData.getPumpEfficiency().setPumpEff3(srpCalculateResponseData.getPumpEfficiency().getPumpEff3());
								responseResultData.getPumpEfficiency().setPumpEff4(srpCalculateResponseData.getPumpEfficiency().getPumpEff4());
								responseResultData.getPumpEfficiency().setPumpEff(srpCalculateResponseData.getPumpEfficiency().getPumpEff());
							}
							
							//删除非当天采集的功图数据
							if(deviceTodayData!=null){
								Iterator<SRPCalculateResponseData> it = deviceTodayData.getSRPCalculateList().iterator();
								while(it.hasNext()){
									SRPCalculateResponseData responseData=(SRPCalculateResponseData)it.next();
									if(responseData.getFESDiagram()==null 
											|| !StringManagerUtils.isNotNull(responseData.getFESDiagram().getAcqTime())
											|| !StringManagerUtils.timeMatchDate(responseData.getFESDiagram().getAcqTime(), date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())
											){
										it.remove();
									}
								}
								deviceTodayData.getSRPCalculateList().add(responseResultData);
							}else{
								deviceTodayData=new SRPDeviceTodayData();
								deviceTodayData.setId(deviceInfo.getId());
								deviceTodayData.setSRPCalculateList(new ArrayList<SRPCalculateResponseData>());
								deviceTodayData.setAcquisitionItemInfoList(new ArrayList<AcquisitionItemInfo>());
								deviceTodayData.getSRPCalculateList().add(responseResultData);
							}
						}
						
						
						calItemResolutionDataList=getFESDiagramCalItemData(srpCalculateReturnData.getSrpCalculateRequestData(),srpCalculateResponseData,calItemResolutionDataList);
						if(workType!=null){
							calItemResolutionDataList.add(new ProtocolItemResolutionData("优化建议","优化建议",workType.getOptimizationSuggestion(),workType.getOptimizationSuggestion(),"","optimizationSuggestion","","","","",1,1,0));
						}else{
							calItemResolutionDataList.add(new ProtocolItemResolutionData("优化建议","优化建议","","","","optimizationSuggestion","","","","",1,1,0));
						}
						//更新内存数据
						//功图
						if(srpCalculateResponseData!=null){
							deviceInfo.setResultStatus(srpCalculateResponseData.getCalculationStatus().getResultStatus());
							deviceInfo.setResultCode(srpCalculateResponseData.getCalculationStatus().getResultCode());
						}else{
							deviceInfo.setResultStatus(0);
							deviceInfo.setResultCode(0);
						}
						
						//更新液面反演值
						if(srpCalculateResponseData!=null && srpCalculateResponseData.getCalculationStatus().getResultStatus()==1 
								&& srpCalculateResponseData.getCalculationStatus().getResultCode()!=1232
								&& srpCalculateResponseData.getProduction().getProducingfluidLevel()>=0
								&& FESDiagramCalculate
								&& !updateSRPTotalDataSql.toLowerCase().contains("producingfluidLevel")){
							updateSRPTotalDataSql+=",t.producingfluidLevel= "+srpCalculateResponseData.getProduction().getProducingfluidLevel();
						}
						
						//同时进行了时率计算和功图计算，则进行功图汇总计算
						if(srpCalculateResponseData!=null&&srpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&timeEffResponseData!=null && timeEffResponseData.getResultStatus()==1 && deviceTodayData!=null){
							//排序
							Collections.sort(deviceTodayData.getSRPCalculateList());
							totalRequestData=CalculateUtils.getFESDiagramTotalRequestData(date, deviceInfo,deviceTodayData);
							
							type = new TypeToken<TotalAnalysisRequestData>() {}.getType();
							totalAnalysisRequestData = gson.fromJson(totalRequestData, type);
							
							totalAnalysisResponseData=CalculateUtils.totalCalculate(totalRequestData);
						}
						
						if(totalAnalysisResponseData!=null&&totalAnalysisResponseData.getResultStatus()==1){
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量",totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()+"",totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()+"","","liquidVolumetricProduction_l","","","","m^3/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量",totalAnalysisResponseData.getOilVolumetricProduction().getValue()+"",totalAnalysisResponseData.getOilVolumetricProduction().getValue()+"","","oilVolumetricProduction_l","","","","m^3/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量",totalAnalysisResponseData.getWaterVolumetricProduction().getValue()+"",totalAnalysisResponseData.getWaterVolumetricProduction().getValue()+"","","waterVolumetricProduction_l","","","","m^3/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量",totalAnalysisResponseData.getLiquidWeightProduction().getValue()+"",totalAnalysisResponseData.getLiquidWeightProduction().getValue()+"","","liquidWeightProduction_l","","","","t/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量",totalAnalysisResponseData.getOilWeightProduction().getValue()+"",totalAnalysisResponseData.getOilWeightProduction().getValue()+"","","oilWeightProduction_l","","","","t/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量",totalAnalysisResponseData.getWaterWeightProduction().getValue()+"",totalAnalysisResponseData.getWaterWeightProduction().getValue()+"","","waterWeightProduction_l","","","","t/d",1,1,0));
						}else{
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量","","","","liquidVolumetricProduction_l","","","","m^3/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量","","","","oilVolumetricProduction_l","","","","m^3/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量","","","","waterVolumetricProduction_l","","","","m^3/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量","","","","liquidWeightProduction_l","","","","t/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量","","","","oilWeightProduction_l","","","","t/d",1,1,0));
							calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量","","","","waterWeightProduction_l","","","","t/d",1,1,0));
						}
					}
					
					if(totalAnalysisResponseData!=null&&totalAnalysisResponseData.getResultStatus()==1){
						updateSRPRealtimeData+=",t.liquidvolumetricproduction_l="+totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()
								+",t.oilvolumetricproduction_l="+totalAnalysisResponseData.getOilVolumetricProduction().getValue()
								+",t.watervolumetricproduction_l="+totalAnalysisResponseData.getWaterVolumetricProduction().getValue()
								+",t.liquidweightproduction_l="+totalAnalysisResponseData.getLiquidWeightProduction().getValue()
								+",t.oilweightproduction_l="+totalAnalysisResponseData.getOilWeightProduction().getValue()
								+",t.waterweightproduction_l="+totalAnalysisResponseData.getWaterWeightProduction().getValue();
						insertHistColumns+=",liquidvolumetricproduction_l,oilvolumetricproduction_l,watervolumetricproduction_l,"
								+ "liquidweightproduction_l,oilweightproduction_l,waterweightproduction_l";
						insertHistValue+=","+totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()+","+totalAnalysisResponseData.getOilVolumetricProduction().getValue()+","+totalAnalysisResponseData.getWaterVolumetricProduction().getValue()
								+","+totalAnalysisResponseData.getLiquidWeightProduction().getValue()+","+totalAnalysisResponseData.getOilWeightProduction().getValue()+","+totalAnalysisResponseData.getWaterWeightProduction().getValue();
					}else{
						updateSRPRealtimeData+=",t.liquidvolumetricproduction_l=null"
								+",t.oilvolumetricproduction_l=null"
								+",t.watervolumetricproduction_l=null"
								+",t.liquidweightproduction_l=null"
								+",t.oilweightproduction_l=null"
								+",t.waterweightproduction_l=null";
						insertHistColumns+=",liquidvolumetricproduction_l,oilvolumetricproduction_l,watervolumetricproduction_l,"
								+ "liquidweightproduction_l,oilweightproduction_l,waterweightproduction_l";
						insertHistValue+=",null,null,null,null,null,null";
					}
					
					
					updateSRPRealtimeData+=" where t.deviceId= "+deviceInfo.getId();
					insertSRPHistSql="insert into "+SRPHistoryTable+"("+insertHistColumns+")values("+insertHistValue+")";
					
					updateSRPTotalDataSql+=" where t.deviceId= "+deviceInfo.getId()+" and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
					
					srpCalculateReturnData.setFESDiagramCalculate(FESDiagramCalculate);
					srpCalculateReturnData.setIsAcqCalResultData(isAcqCalResultData);
					srpCalculateReturnData.setFesDiagramEnabled(fesDiagramEnabled);
					
					srpCalculateReturnData.setUpdateSRPRealtimeData(updateSRPRealtimeData);
					srpCalculateReturnData.setInsertSRPHistSql(insertSRPHistSql);
					srpCalculateReturnData.setUpdateSRPTotalDataSql(updateSRPTotalDataSql);
					
					srpCalculateReturnData.setSrpCalculateResponseData(srpCalculateResponseData);
					srpCalculateReturnData.setTotalAnalysisRequestData(totalAnalysisRequestData);
					srpCalculateReturnData.setTotalAnalysisResponseData(totalAnalysisResponseData);
					
					//放入内存数据库中
					MemoryDataManagerTask.updateSRPDeviceTodayDataDeviceInfo(deviceTodayData);
				}
			}
		}catch(Exception e){
			e.printStackTrace();
		}finally{
			
		}
		return srpCalculateReturnData;
	}
	
	public void savePCPCalculateRealtimeData(DeviceInfo deviceInfo,String acqTime,
			CommResponseData commResponseData,TimeEffResponseData timeEffResponseData,
			PCPCalculateReturnData calculateReturnData,boolean saveVacuateData
			){
		if(calculateReturnData!=null){
			String PCPRealtimeTable="tbl_pcpacqdata_latest";
			String PCPHistoryTable="tbl_pcpacqdata_hist";
			
			String date=StringManagerUtils.getCurrentTime("yyyy-MM-dd");
			if(!StringManagerUtils.timeMatchDate(acqTime, date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){
				date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(date),-1);
			}
			
			int result=commonDataService.getBaseDao().updateOrDeleteBySql(calculateReturnData.getUpdatePCPRealtimeData());
			if(result==0){
				result=commonDataService.getBaseDao().updateOrDeleteBySql(calculateReturnData.getInsertPCPHistSql().replace(PCPHistoryTable, PCPRealtimeTable));
			}
			
			
			if(commResponseData!=null&&commResponseData.getResultStatus()==1){
				List<String> clobCont=new ArrayList<String>();
				String updateRealRangeClobSql="update "+PCPRealtimeTable+" t set t.commrange=?";
				clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
				if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
					updateRealRangeClobSql+=", t.runrange=?";
					clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
				}
				updateRealRangeClobSql+=" where t.deviceid="+deviceInfo.getId();
				commonDataService.getBaseDao().executeSqlUpdateClob(updateRealRangeClobSql,clobCont);
			}
			
			try {
				commonDataService.getBaseDao().saveAcqRPMAndCalculateData(deviceInfo,calculateReturnData.getCalculateRequestData(),calculateReturnData.getCalculateResponseData());
			} catch (Exception e1) {
				e1.printStackTrace();
			}
		}
	}
	
	public void savePCPCalculateData(DeviceInfo deviceInfo,String acqTime,
			CommResponseData commResponseData,TimeEffResponseData timeEffResponseData,
			PCPCalculateReturnData calculateReturnData,boolean saveVacuateData
			){
		if(calculateReturnData!=null && calculateReturnData.getCalculateResponseData()!=null){
			String PCPRealtimeTable="tbl_pcpacqdata_latest";
			String PCPHistoryTable="tbl_pcpacqdata_hist";
			String PCPTotalDataTable="tbl_pcpdailycalculationdata";
			String PCPVacuateTable="tbl_pcpacqdata_vacuate";
			
			String date=StringManagerUtils.getCurrentTime("yyyy-MM-dd");
			if(!StringManagerUtils.timeMatchDate(acqTime, date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){
				date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(date),-1);
			}
			
			int result=commonDataService.getBaseDao().updateOrDeleteBySql(calculateReturnData.getUpdatePCPRealtimeData());
			if(result==0){
				result=commonDataService.getBaseDao().updateOrDeleteBySql(calculateReturnData.getInsertPCPHistSql().replace(PCPHistoryTable, PCPRealtimeTable));
			}
			commonDataService.getBaseDao().updateOrDeleteBySql(calculateReturnData.getInsertPCPHistSql());
			commonDataService.getBaseDao().updateOrDeleteBySql(calculateReturnData.getUpdatePCPTotalDataSql());
			
			if(commResponseData!=null&&commResponseData.getResultStatus()==1){
				List<String> clobCont=new ArrayList<String>();
				String updateRealRangeClobSql="update "+PCPRealtimeTable+" t set t.commrange=?";
				String updateHisRangeClobSql="update "+PCPHistoryTable+" t set t.commrange=?";
				String updateTotalRangeClobSql="update "+PCPTotalDataTable+" t set t.commrange=?";
				clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
				if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
					updateRealRangeClobSql+=", t.runrange=?";
					updateHisRangeClobSql+=", t.runrange=?";
					updateTotalRangeClobSql+=", t.runrange=?";
					clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
				}
				updateRealRangeClobSql+=" where t.deviceid="+deviceInfo.getId();
				updateHisRangeClobSql+=" where t.deviceid="+deviceInfo.getId() +" and t.acqTime="+"to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
				updateTotalRangeClobSql+=" where t.deviceId= "+deviceInfo.getId()+"and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
				commonDataService.getBaseDao().executeSqlUpdateClob(updateRealRangeClobSql,clobCont);
				commonDataService.getBaseDao().executeSqlUpdateClob(updateHisRangeClobSql,clobCont);
				commonDataService.getBaseDao().executeSqlUpdateClob(updateTotalRangeClobSql,clobCont);
			}
			
			try {
				commonDataService.getBaseDao().saveAcqRPMAndCalculateData(deviceInfo,calculateReturnData.getCalculateRequestData(),calculateReturnData.getCalculateResponseData());
			} catch (Exception e1) {
				e1.printStackTrace();
			}
			if(calculateReturnData.getTotalAnalysisResponseData()!=null && calculateReturnData.getTotalAnalysisResponseData().getResultStatus()==1){//保存汇总数据
				int recordCount=calculateReturnData.getTotalAnalysisRequestData().getAcqTime()!=null?calculateReturnData.getTotalAnalysisRequestData().getAcqTime().size():0;
				try {
					commonDataService.getBaseDao().saveRPMTotalCalculateData(deviceInfo,calculateReturnData.getTotalAnalysisResponseData(),calculateReturnData.getTotalAnalysisRequestData(),date,recordCount);
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
			
			if(saveVacuateData){
				commonDataService.getBaseDao().updateOrDeleteBySql(calculateReturnData.getInsertPCPHistSql().replaceAll(PCPHistoryTable, PCPVacuateTable));
				if(commResponseData!=null&&commResponseData.getResultStatus()==1){
					List<String> clobCont=new ArrayList<String>();
					String updateHisRangeClobSql="update "+PCPVacuateTable+" t set t.commrange=?";
					clobCont.add(commResponseData.getCurrent().getCommEfficiency().getRangeString());
					if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1){
						updateHisRangeClobSql+=", t.runrange=?";
						clobCont.add(timeEffResponseData.getCurrent().getRunEfficiency().getRangeString());
					}
					updateHisRangeClobSql+=" where t.deviceid="+deviceInfo.getId() +" and t.acqTime="+"to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss')";
					commonDataService.getBaseDao().executeSqlUpdateClob(updateHisRangeClobSql,clobCont);
				}
				try {
					commonDataService.getBaseDao().saveVacuateRPMAndCalculateData(deviceInfo,calculateReturnData.getCalculateRequestData(),calculateReturnData.getCalculateResponseData());
				} catch (Exception e) {
					e.printStackTrace();
				}
				
			}
		}
	}
	
	public PCPCalculateReturnData PCPDataProcessing(DeviceInfo deviceInfo,AcqGroup acqGroup,CommResponseData commResponseData,TimeEffResponseData timeEffResponseData,
			String acqTime,List<ProtocolItemResolutionData> calItemResolutionDataList,int runStatus){
		
		Gson gson=new Gson();
		java.lang.reflect.Type type=null;
		PCPDeviceTodayData deviceTodayData=null;
		PCPCalculateResponseData pcpCalculateResponseData=null;
		TotalAnalysisResponseData totalAnalysisResponseData=null;
		TotalAnalysisRequestData totalAnalysisRequestData=null;
		
		PCPCalculateReturnData calculateReturnData=new PCPCalculateReturnData();
		
		try{
			Map<String,DataMapping> loadProtocolMappingColumnByTitleMap=MemoryDataManagerTask.getProtocolMappingColumnByTitle(0);
			
			String PCPRealtimeTable="tbl_pcpacqdata_latest";
			String PCPHistoryTable="tbl_pcpacqdata_hist";
			String PCPTotalDataTable="tbl_pcpdailycalculationdata";
			String PCPVacuateTable="tbl_pcpacqdata_vacuate";
			if(acqGroup!=null){
//				List<CalItem> pcpCalItemList=MemoryDataManagerTask.getPCPCalculateItem();
				String protocolCode="";
				AcqInstanceOwnItem acqInstanceOwnItem=MemoryDataManagerTask.getAcqInstanceOwnItemByCode(deviceInfo.getInstanceCode());
				if(acqInstanceOwnItem!=null){
					protocolCode=acqInstanceOwnItem.getProtocolCode();
				}
				ModbusProtocolConfig.Protocol protocol=MemoryDataManagerTask.getProtocolByCode(protocolCode);
				
				if(protocol!=null){
					String date=StringManagerUtils.getCurrentTime("yyyy-MM-dd");
					if(!StringManagerUtils.timeMatchDate(acqTime, date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())){
						date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(date),-1);
					}
					calculateReturnData.setCalculateRequestData(new PCPCalculateRequestData());
					calculateReturnData.getCalculateRequestData().init();
					updateRPMRequestData(calculateReturnData.getCalculateRequestData(),deviceInfo,acqTime);
					
					
					
					boolean isAcqRPM=false;
					
					String updatePCPRealtimeData="update "+PCPRealtimeTable+" t set t.acqTime=to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),t.CommStatus=1,t.runStatus="+runStatus;
					
					
					String insertHistColumns="deviceid,acqTime,CommStatus,runStatus";
					String insertHistValue=deviceInfo.getId()+",to_date('"+acqTime+"','yyyy-mm-dd hh24:mi:ss'),1,"+runStatus;
					String insertPCPHistSql="";
					
					String updatePCPTotalDataSql="update "+PCPTotalDataTable+" t set t.CommStatus=1,t.runStatus="+runStatus;
					
					if(commResponseData!=null&&commResponseData.getResultStatus()==1){
						updatePCPRealtimeData+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
								+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
						insertHistColumns+=",commTimeEfficiency,commTime";
						insertHistValue+=","+commResponseData.getCurrent().getCommEfficiency().getEfficiency()+","+commResponseData.getCurrent().getCommEfficiency().getTime();
						
						updatePCPTotalDataSql+=",t.commTimeEfficiency= "+commResponseData.getCurrent().getCommEfficiency().getEfficiency()
								+ " ,t.commTime= "+commResponseData.getCurrent().getCommEfficiency().getTime();
					}
					if(timeEffResponseData!=null && timeEffResponseData.getResultStatus()==1){
						updatePCPRealtimeData+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
								+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
						insertHistColumns+=",runTimeEfficiency,runTime";
						insertHistValue+=","+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()+","+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
						updatePCPTotalDataSql+=",t.runTimeEfficiency= "+timeEffResponseData.getCurrent().getRunEfficiency().getEfficiency()
								+ " ,t.runTime= "+timeEffResponseData.getCurrent().getRunEfficiency().getTime();
					}
					
					for(int i=0;acqGroup.getAddr()!=null &&i<acqGroup.getAddr().size();i++){
						for(int j=0;j<protocol.getItems().size();j++){
							if(acqGroup.getAddr().get(i)==protocol.getItems().get(j).getAddr() && loadProtocolMappingColumnByTitleMap.containsKey(protocol.getItems().get(j).getTitle())){
								String value="";
								DataMapping dataMappingColumn=loadProtocolMappingColumnByTitleMap.get(protocol.getItems().get(j).getTitle());
								String columnName=dataMappingColumn.getMappingColumn();
								DataMappingColumnCalculateConfig dataMappingColumnCalculateConfig=MemoryDataManagerTask.getDataMappingColumnCalculateConfig(protocolCode, columnName);
								String calColumn=dataMappingColumnCalculateConfig!=null?dataMappingColumnCalculateConfig.getCalColumn():"";
								int calculateEnable=dataMappingColumnCalculateConfig!=null?dataMappingColumnCalculateConfig.getCalculateEnable():0;
								if(acqGroup.getValue()!=null&&acqGroup.getValue().size()>i&&acqGroup.getValue().get(i)!=null){
									value=StringManagerUtils.objectListToString(acqGroup.getValue().get(i), protocol.getItems().get(j));
								}
								String rawValue=value;
								String addr=protocol.getItems().get(j).getAddr()+"";
								String title=protocol.getItems().get(j).getTitle();
								String rawTitle=title;
								String columnDataType=protocol.getItems().get(j).getIFDataType();
								String resolutionMode=protocol.getItems().get(j).getResolutionMode()+"";
								String bitIndex="";
								String unit=protocol.getItems().get(j).getUnit();
								int alarmLevel=0;
								int sort=9999;
								
								if(calculateEnable==1 && StringManagerUtils.existAcqItem(acqInstanceOwnItem.getItemList(), title, false)){
									String saveValue=rawValue;
									if(protocol.getItems().get(j).getQuantity()==1&&rawValue.length()>50){
										saveValue=rawValue.substring(0, 50);
									}
									
									if("TubingPressure".equalsIgnoreCase(calColumn)){//油压
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(calculateReturnData.getCalculateRequestData().getProduction()!=null){
												calculateReturnData.getCalculateRequestData().getProduction().setTubingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getPcpCalculateRequestData().getProduction()!=null){
												deviceInfo.getPcpCalculateRequestData().getProduction().setTubingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											updatePCPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("CasingPressure".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(calculateReturnData.getCalculateRequestData().getProduction()!=null){
												calculateReturnData.getCalculateRequestData().getProduction().setCasingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getPcpCalculateRequestData().getProduction()!=null){
												deviceInfo.getPcpCalculateRequestData().getProduction().setCasingPressure(StringManagerUtils.stringToFloat(rawValue));
											}
											updatePCPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("WellHeadTemperature".equalsIgnoreCase(calColumn)){//油压
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(calculateReturnData.getCalculateRequestData().getProduction()!=null){
												calculateReturnData.getCalculateRequestData().getProduction().setWellHeadTemperature(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getPcpCalculateRequestData().getProduction()!=null){
												deviceInfo.getPcpCalculateRequestData().getProduction().setWellHeadTemperature(StringManagerUtils.stringToFloat(rawValue));
											}
										}
									}else if("ProducingfluidLevel".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(calculateReturnData.getCalculateRequestData().getProduction()!=null){
												calculateReturnData.getCalculateRequestData().getProduction().setProducingfluidLevel(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getPcpCalculateRequestData().getProduction()!=null){
												deviceInfo.getPcpCalculateRequestData().getProduction().setProducingfluidLevel(StringManagerUtils.stringToFloat(rawValue));
											}
											updatePCPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("BottomHolePressure".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											updatePCPTotalDataSql+=",t."+calColumn+"="+StringManagerUtils.stringToFloat(rawValue)+"";
										}
									}else if("VolumeWaterCut".equalsIgnoreCase(calColumn) || "WaterCut".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											if(calculateReturnData.getCalculateRequestData().getProduction()!=null){
												calculateReturnData.getCalculateRequestData().getProduction().setWaterCut(StringManagerUtils.stringToFloat(rawValue));
											}
											if(deviceInfo.getPcpCalculateRequestData().getProduction()!=null){
												deviceInfo.getPcpCalculateRequestData().getProduction().setWaterCut(StringManagerUtils.stringToFloat(rawValue));
											}
										}
									}else if("RPM".equalsIgnoreCase(calColumn)){
										if(StringManagerUtils.isNum(rawValue) || StringManagerUtils.isNumber(rawValue)){
											isAcqRPM=true;
											calculateReturnData.getCalculateRequestData().setRPM(StringManagerUtils.stringToFloat(rawValue));
										}
									}
								}
								break;
							}
						}
					}
					
					//进行转速计算
					deviceTodayData=MemoryDataManagerTask.getPCPDeviceTodayDataById(deviceInfo.getId());
					if(isAcqRPM){
						if(calculateReturnData.getCalculateRequestData().getProduction()!=null && calculateReturnData.getCalculateRequestData().getFluidPVT()!=null){
							float weightWaterCut=CalculateUtils.volumeWaterCutToWeightWaterCut(calculateReturnData.getCalculateRequestData().getProduction().getWaterCut(), calculateReturnData.getCalculateRequestData().getFluidPVT().getCrudeOilDensity(), calculateReturnData.getCalculateRequestData().getFluidPVT().getWaterDensity());
							calculateReturnData.getCalculateRequestData().getProduction().setWeightWaterCut(weightWaterCut);
						}
						pcpCalculateResponseData=CalculateUtils.rpmCalculate(gson.toJson(calculateReturnData.getCalculateRequestData()));
						if(pcpCalculateResponseData!=null){
							pcpCalculateResponseData.setSaveHistory(0);
						}
						if(pcpCalculateResponseData!=null&&pcpCalculateResponseData.getCalculationStatus().getResultStatus()==1){
							PCPCalculateResponseData responseResultData =new PCPCalculateResponseData(); 
							responseResultData.init();
							
							responseResultData.setSaveHistory(0);
							responseResultData.setWellName(pcpCalculateResponseData.getWellName());
							responseResultData.setAcqTime(pcpCalculateResponseData.getAcqTime());
							responseResultData.setRPM(pcpCalculateResponseData.getRPM());
							responseResultData.getCalculationStatus().setResultStatus(pcpCalculateResponseData.getCalculationStatus().getResultStatus());
							responseResultData.getCalculationStatus().setResultCode(pcpCalculateResponseData.getCalculationStatus().getResultCode());
							
							if(responseResultData.getProduction()!=null && pcpCalculateResponseData.getProduction()!=null){
								responseResultData.getProduction().setTheoreticalProduction(pcpCalculateResponseData.getProduction().getTheoreticalProduction());
								responseResultData.getProduction().setLiquidVolumetricProduction(pcpCalculateResponseData.getProduction().getLiquidVolumetricProduction());
								responseResultData.getProduction().setOilVolumetricProduction(pcpCalculateResponseData.getProduction().getOilVolumetricProduction());
								responseResultData.getProduction().setWaterVolumetricProduction(pcpCalculateResponseData.getProduction().getWaterVolumetricProduction());
								responseResultData.getProduction().setLiquidWeightProduction(pcpCalculateResponseData.getProduction().getLiquidWeightProduction());
								responseResultData.getProduction().setOilWeightProduction(pcpCalculateResponseData.getProduction().getOilWeightProduction());
								responseResultData.getProduction().setWaterWeightProduction(pcpCalculateResponseData.getProduction().getWaterWeightProduction());
								responseResultData.getProduction().setWaterCut(pcpCalculateResponseData.getProduction().getWaterCut());
								
								responseResultData.getProduction().setPumpSettingDepth(pcpCalculateResponseData.getProduction().getPumpSettingDepth());
								responseResultData.getProduction().setProducingfluidLevel(pcpCalculateResponseData.getProduction().getProducingfluidLevel());
								responseResultData.getProduction().setInputLevelSubmergence(pcpCalculateResponseData.getProduction().getInputLevelSubmergence());
								responseResultData.getProduction().setTubingPressure(pcpCalculateResponseData.getProduction().getTubingPressure());
								responseResultData.getProduction().setCasingPressure(pcpCalculateResponseData.getProduction().getCasingPressure());
								
								if(calculateReturnData.getCalculateRequestData().getProduction()!=null){
									responseResultData.getProduction().setWeightWaterCut(calculateReturnData.getCalculateRequestData().getProduction().getWeightWaterCut());
								}
							}
							
							if(responseResultData.getSystemEfficiency()!=null && pcpCalculateResponseData.getSystemEfficiency()!=null){
								responseResultData.getSystemEfficiency().setSystemEfficiency(pcpCalculateResponseData.getSystemEfficiency().getSystemEfficiency());
								responseResultData.getSystemEfficiency().setEnergyPer100mLift(pcpCalculateResponseData.getSystemEfficiency().getEnergyPer100mLift());
							}
							
							if(responseResultData.getPumpEfficiency()!=null && pcpCalculateResponseData.getPumpEfficiency()!=null){
								responseResultData.getPumpEfficiency().setPumpEff1(pcpCalculateResponseData.getPumpEfficiency().getPumpEff1());
								responseResultData.getPumpEfficiency().setPumpEff2(pcpCalculateResponseData.getPumpEfficiency().getPumpEff2());
								responseResultData.getPumpEfficiency().setPumpEff(pcpCalculateResponseData.getPumpEfficiency().getPumpEff());
							}
							
							
							//删除非当天采集的转速数据
							
							if(deviceTodayData!=null){
								Iterator<PCPCalculateResponseData> it = deviceTodayData.getPCPCalculateList().iterator();
								while(it.hasNext()){
									PCPCalculateResponseData responseData=(PCPCalculateResponseData)it.next();
									if(!StringManagerUtils.isNotNull(responseData.getAcqTime())
											|| !StringManagerUtils.timeMatchDate(responseData.getAcqTime(), date, Config.getInstance().configFile.getAp().getReport().getOffsetHour())  ){
										it.remove();
									}
								}
								deviceTodayData.getPCPCalculateList().add(responseResultData);
							}else{
								deviceTodayData=new PCPDeviceTodayData();
								deviceTodayData.setId(deviceInfo.getId());
								deviceTodayData.setPCPCalculateList(new ArrayList<PCPCalculateResponseData>());
								deviceTodayData.setAcquisitionItemInfoList(new ArrayList<AcquisitionItemInfo>());
								deviceTodayData.getPCPCalculateList().add(responseResultData);
							}
						}
					}
					
					calItemResolutionDataList=getRPMCalItemData(calculateReturnData.getCalculateRequestData(),pcpCalculateResponseData,calItemResolutionDataList);
					
					
					//同时进行了时率计算和转速计算，则进行转速汇总计算
					if(pcpCalculateResponseData!=null&&pcpCalculateResponseData.getCalculationStatus().getResultStatus()==1&&timeEffResponseData!=null && timeEffResponseData.getResultStatus()==1 && deviceTodayData!=null){
						//排序
						Collections.sort(deviceTodayData.getPCPCalculateList());
						String totalRequestData=CalculateUtils.getRPMTotalRequestData(date, deviceInfo,deviceTodayData);
						type = new TypeToken<TotalAnalysisRequestData>() {}.getType();
						totalAnalysisRequestData = gson.fromJson(totalRequestData, type);
						totalAnalysisResponseData=CalculateUtils.totalCalculate(totalRequestData);
					}
					
					if(totalAnalysisResponseData!=null&&totalAnalysisResponseData.getResultStatus()==1){
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量",totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()+"",totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()+"","","liquidVolumetricProduction_l","","","","m^3/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量",totalAnalysisResponseData.getOilVolumetricProduction().getValue()+"",totalAnalysisResponseData.getOilVolumetricProduction().getValue()+"","","oilVolumetricProduction_l","","","","m^3/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量",totalAnalysisResponseData.getWaterVolumetricProduction().getValue()+"",totalAnalysisResponseData.getWaterVolumetricProduction().getValue()+"","","waterVolumetricProduction_l","","","","m^3/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量",totalAnalysisResponseData.getLiquidWeightProduction().getValue()+"",totalAnalysisResponseData.getLiquidWeightProduction().getValue()+"","","liquidWeightProduction_l","","","","t/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量",totalAnalysisResponseData.getOilWeightProduction().getValue()+"",totalAnalysisResponseData.getOilWeightProduction().getValue()+"","","oilWeightProduction_l","","","","t/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量",totalAnalysisResponseData.getWaterWeightProduction().getValue()+"",totalAnalysisResponseData.getWaterWeightProduction().getValue()+"","","waterWeightProduction_l","","","","t/d",1,1,0));
						

						updatePCPRealtimeData+=",t.liquidvolumetricproduction_l="+totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()
								+",t.oilvolumetricproduction_l="+totalAnalysisResponseData.getOilVolumetricProduction().getValue()
								+",t.watervolumetricproduction_l="+totalAnalysisResponseData.getWaterVolumetricProduction().getValue()
								+",t.liquidweightproduction_l="+totalAnalysisResponseData.getLiquidWeightProduction().getValue()
								+",t.oilweightproduction_l="+totalAnalysisResponseData.getOilWeightProduction().getValue()
								+",t.waterweightproduction_l="+totalAnalysisResponseData.getWaterWeightProduction().getValue();
						insertHistColumns+=",liquidvolumetricproduction_l,oilvolumetricproduction_l,watervolumetricproduction_l,"
								+ "liquidweightproduction_l,oilweightproduction_l,waterweightproduction_l";
						insertHistValue+=","+totalAnalysisResponseData.getLiquidVolumetricProduction().getValue()+","+totalAnalysisResponseData.getOilVolumetricProduction().getValue()+","+totalAnalysisResponseData.getWaterVolumetricProduction().getValue()
								+","+totalAnalysisResponseData.getLiquidWeightProduction().getValue()+","+totalAnalysisResponseData.getOilWeightProduction().getValue()+","+totalAnalysisResponseData.getWaterWeightProduction().getValue();
					}else{
						updatePCPRealtimeData+=",t.liquidvolumetricproduction_l=null"
								+",t.oilvolumetricproduction_l=null"
								+",t.watervolumetricproduction_l=null"
								+",t.liquidweightproduction_l=null"
								+",t.oilweightproduction_l=null"
								+",t.waterweightproduction_l=null";
						insertHistColumns+=",liquidvolumetricproduction_l,oilvolumetricproduction_l,watervolumetricproduction_l,"
								+ "liquidweightproduction_l,oilweightproduction_l,waterweightproduction_l";
						insertHistValue+=",null,null,null,null,null,null";
						
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量","","","","liquidVolumetricProduction_l","","","","m^3/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量","","","","oilVolumetricProduction_l","","","","m^3/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量","","","","waterVolumetricProduction_l","","","","m^3/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产液量","日累计产液量","","","","liquidWeightProduction_l","","","","t/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产油量","日累计产油量","","","","oilWeightProduction_l","","","","t/d",1,1,0));
						calItemResolutionDataList.add(new ProtocolItemResolutionData("日累计产水量","日累计产水量","","","","waterWeightProduction_l","","","","t/d",1,1,0));
					}
					
					updatePCPRealtimeData+=" where t.deviceId= "+deviceInfo.getId();
					insertPCPHistSql="insert into "+PCPHistoryTable+"("+insertHistColumns+")values("+insertHistValue+")";
					updatePCPTotalDataSql+=" where t.deviceId= "+deviceInfo.getId()+" and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
					
					calculateReturnData.setIsAcqRPM(isAcqRPM);
					
					calculateReturnData.setUpdatePCPRealtimeData(updatePCPRealtimeData);
					calculateReturnData.setInsertPCPHistSql(insertPCPHistSql);
					calculateReturnData.setUpdatePCPTotalDataSql(updatePCPTotalDataSql);
					
					calculateReturnData.setCalculateResponseData(pcpCalculateResponseData);
					calculateReturnData.setTotalAnalysisRequestData(totalAnalysisRequestData);
					calculateReturnData.setTotalAnalysisResponseData(totalAnalysisResponseData);
					
					MemoryDataManagerTask.updatePCPDeviceTodayDataDeviceInfo(deviceTodayData);
				}
			}
		}catch(Exception e){
			e.printStackTrace();
		}finally{
			
		}
		
		return calculateReturnData;
	}
	
	public static List<ProtocolItemResolutionData> getSRPInputItemData(DeviceInfo deviceInfo){
		List<ProtocolItemResolutionData> srpInputItemList=new ArrayList<ProtocolItemResolutionData>();
		String reservoirName="油层";
		String tubingPressureName="油压";
		if(deviceInfo.getApplicationScenarios()==0){
			reservoirName="煤层";
			tubingPressureName="管压";
		}
		if(deviceInfo!=null && deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getFluidPVT()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData("原油密度","原油密度",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getCrudeOilDensity()+"",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getCrudeOilDensity()+"","","CrudeOilDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("水密度","水密度",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getWaterDensity()+"",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getWaterDensity()+"","","WaterDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("天然气相对密度","天然气相对密度",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getNaturalGasRelativeDensity()+"",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getNaturalGasRelativeDensity()+"","","NaturalGasRelativeDensity","","","","",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("饱和压力","饱和压力",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getSaturationPressure()+"",deviceInfo.getSrpCalculateRequestData().getFluidPVT().getSaturationPressure()+"","","SaturationPressure","","","","MPa",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData("原油密度","原油密度","","","","CrudeOilDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("水密度","水密度","","","","WaterDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("天然气相对密度","天然气相对密度","","","","NaturalGasRelativeDensity","","","","",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("饱和压力","饱和压力","","","","SaturationPressure","","","","MPa",1,3,0));
		}
		
		if(deviceInfo!=null && deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getReservoir()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部深度",reservoirName+"中部深度",deviceInfo.getSrpCalculateRequestData().getReservoir().getDepth()+"",deviceInfo.getSrpCalculateRequestData().getReservoir().getDepth()+"","","ReservoirDepth","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部温度",reservoirName+"中部温度",deviceInfo.getSrpCalculateRequestData().getReservoir().getTemperature()+"",deviceInfo.getSrpCalculateRequestData().getReservoir().getTemperature()+"","","ReservoirTemperature","","","","℃",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部深度",reservoirName+"中部深度","","","","ReservoirDepth","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部温度",reservoirName+"中部温度","","","","ReservoirTemperature","","","","℃",1,3,0));
		}
		
		if(deviceInfo!=null && deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getProduction()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData(tubingPressureName,tubingPressureName,deviceInfo.getSrpCalculateRequestData().getProduction().getTubingPressure()+"",deviceInfo.getSrpCalculateRequestData().getProduction().getTubingPressure()+"","","TubingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("套压","套压",deviceInfo.getSrpCalculateRequestData().getProduction().getCasingPressure()+"",deviceInfo.getSrpCalculateRequestData().getProduction().getCasingPressure()+"","","CasingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("井口温度","井口温度",deviceInfo.getSrpCalculateRequestData().getProduction().getWellHeadTemperature()+"",deviceInfo.getSrpCalculateRequestData().getProduction().getWellHeadTemperature()+"","","WellHeadTemperature","","","","℃",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("含水率","含水率",deviceInfo.getSrpCalculateRequestData().getProduction().getWaterCut()+"",deviceInfo.getSrpCalculateRequestData().getProduction().getWaterCut()+"","","WaterCut","","","","%",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("生产气油比","生产气油比",deviceInfo.getSrpCalculateRequestData().getProduction().getProductionGasOilRatio()+"",deviceInfo.getSrpCalculateRequestData().getProduction().getProductionGasOilRatio()+"","","ProductionGasOilRatio","","","","m^3/t",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("动液面","动液面",deviceInfo.getSrpCalculateRequestData().getProduction().getProducingfluidLevel()+"",deviceInfo.getSrpCalculateRequestData().getProduction().getProducingfluidLevel()+"","","ProducingfluidLevel","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("泵挂","泵挂",deviceInfo.getSrpCalculateRequestData().getProduction().getPumpSettingDepth()+"",deviceInfo.getSrpCalculateRequestData().getProduction().getPumpSettingDepth()+"","","PumpSettingDepth","","","","m",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData("油压","油压","","","","TubingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("套压","套压","","","","CasingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("井口温度","井口温度","","","","WellHeadTemperature","","","","℃",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("含水率","含水率","","","","WaterCut","","","","%",1,1,0));
			srpInputItemList.add(new ProtocolItemResolutionData("生产气油比","生产气油比","","","","ProductionGasOilRatio","","","","m^3/t",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("动液面","动液面","","","","ProducingfluidLevel","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("泵挂","泵挂","","","","PumpSettingDepth","","","","m",1,3,0));
		}
		
		if(deviceInfo!=null && deviceInfo.getSrpCalculateRequestData()!=null && deviceInfo.getSrpCalculateRequestData().getPump()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData("泵径","泵径",StringManagerUtils.multiplyDecimal(deviceInfo.getSrpCalculateRequestData().getPump().getPumpBoreDiameter(), 1000)+"",StringManagerUtils.multiplyDecimal(deviceInfo.getSrpCalculateRequestData().getPump().getPumpBoreDiameter(), 1000)+"","","PumpBoreDiameter","","","","mm",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("泵径2","泵径2",StringManagerUtils.multiplyDecimal(deviceInfo.getSrpCalculateRequestData().getPump().getPumpBoreDiameter2(), 1000)+"",StringManagerUtils.multiplyDecimal(deviceInfo.getSrpCalculateRequestData().getPump().getPumpBoreDiameter2(), 1000)+"","","PumpBoreDiameter2","","","","mm",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData("泵径","泵径","","","","PumpBoreDiameter","","","","mm",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("泵径2","泵径2","","","","PumpBoreDiameter2","","","","mm",1,3,0));
		}
		
		if(deviceInfo!=null && deviceInfo.getSrpCalculateRequestData().getManualIntervention()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData("反演液面校正值","反演液面校正值",deviceInfo.getSrpCalculateRequestData().getManualIntervention().getLevelCorrectValue()+"",deviceInfo.getSrpCalculateRequestData().getManualIntervention().getLevelCorrectValue()+"","","LevelCorrectValue","","","","MPa",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData("反演液面校正值","反演液面校正值","","","","LevelCorrectValue","","","","MPa",1,3,0));
		}
		
		return srpInputItemList;
	}
	
	public static List<ProtocolItemResolutionData> getPCPInputItemData(DeviceInfo deviceInfo){
		List<ProtocolItemResolutionData> srpInputItemList=new ArrayList<ProtocolItemResolutionData>();
		String reservoirName="油层";
		if(deviceInfo.getApplicationScenarios()==0){
			reservoirName="煤层";
		}
		if(deviceInfo!=null && deviceInfo.getPcpCalculateRequestData().getFluidPVT()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData("原油密度","原油密度",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getCrudeOilDensity()+"",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getCrudeOilDensity()+"","","CrudeOilDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("水密度","水密度",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getWaterDensity()+"",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getWaterDensity()+"","","WaterDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("天然气相对密度","天然气相对密度",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getNaturalGasRelativeDensity()+"",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getNaturalGasRelativeDensity()+"","","NaturalGasRelativeDensity","","","","",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("饱和压力","饱和压力",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getSaturationPressure()+"",deviceInfo.getPcpCalculateRequestData().getFluidPVT().getSaturationPressure()+"","","SaturationPressure","","","","MPa",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData("原油密度","原油密度","","","","CrudeOilDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("水密度","水密度","","","","WaterDensity","","","","g/cm^3",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("天然气相对密度","天然气相对密度","","","","NaturalGasRelativeDensity","","","","",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("饱和压力","饱和压力","","","","SaturationPressure","","","","MPa",1,3,0));
		}
		
		if(deviceInfo!=null && deviceInfo.getPcpCalculateRequestData().getReservoir()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部深度",reservoirName+"中部深度",deviceInfo.getPcpCalculateRequestData().getReservoir().getDepth()+"",deviceInfo.getPcpCalculateRequestData().getReservoir().getDepth()+"","","ReservoirDepth","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部温度",reservoirName+"中部温度",deviceInfo.getPcpCalculateRequestData().getReservoir().getTemperature()+"",deviceInfo.getPcpCalculateRequestData().getReservoir().getTemperature()+"","","ReservoirTemperature","","","","℃",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部深度",reservoirName+"中部深度","","","","ReservoirDepth","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData(reservoirName+"中部温度",reservoirName+"中部温度","","","","ReservoirTemperature","","","","℃",1,3,0));
		}
		
		if(deviceInfo!=null && deviceInfo.getPcpCalculateRequestData().getProduction()!=null){
			srpInputItemList.add(new ProtocolItemResolutionData("油压","油压",deviceInfo.getPcpCalculateRequestData().getProduction().getTubingPressure()+"",deviceInfo.getPcpCalculateRequestData().getProduction().getTubingPressure()+"","","TubingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("套压","套压",deviceInfo.getPcpCalculateRequestData().getProduction().getCasingPressure()+"",deviceInfo.getPcpCalculateRequestData().getProduction().getCasingPressure()+"","","CasingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("井口温度","井口温度",deviceInfo.getPcpCalculateRequestData().getProduction().getWellHeadTemperature()+"",deviceInfo.getPcpCalculateRequestData().getProduction().getWellHeadTemperature()+"","","WellHeadTemperature","","","","℃",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("含水率","含水率",deviceInfo.getPcpCalculateRequestData().getProduction().getWaterCut()+"",deviceInfo.getPcpCalculateRequestData().getProduction().getWaterCut()+"","","WaterCut","","","","%",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("生产气油比","生产气油比",deviceInfo.getPcpCalculateRequestData().getProduction().getProductionGasOilRatio()+"",deviceInfo.getPcpCalculateRequestData().getProduction().getProductionGasOilRatio()+"","","ProductionGasOilRatio","","","","m^3/t",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("动液面","动液面",deviceInfo.getPcpCalculateRequestData().getProduction().getProducingfluidLevel()+"",deviceInfo.getPcpCalculateRequestData().getProduction().getProducingfluidLevel()+"","","ProducingfluidLevel","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("泵挂","泵挂",deviceInfo.getPcpCalculateRequestData().getProduction().getPumpSettingDepth()+"",deviceInfo.getPcpCalculateRequestData().getProduction().getPumpSettingDepth()+"","","PumpSettingDepth","","","","m",1,3,0));
		}else{
			srpInputItemList.add(new ProtocolItemResolutionData("油压","油压","","","","TubingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("套压","套压","","","","CasingPressure","","","","MPa",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("井口温度","井口温度","","","","WellHeadTemperature","","","","℃",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("含水率","含水率","","","","WaterCut","","","","%",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("生产气油比","生产气油比","","","","ProductionGasOilRatio","","","","m^3/t",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("动液面","动液面","","","","ProducingfluidLevel","","","","m",1,3,0));
			srpInputItemList.add(new ProtocolItemResolutionData("泵挂","泵挂","","","","PumpSettingDepth","","","","m",1,3,0));
		}
		
		return srpInputItemList;
	}
	
	public static List<ProtocolItemResolutionData> getFESDiagramCalItemData(SRPCalculateRequestData calculateRequestData,SRPCalculateResponseData calculateResponseData,List<ProtocolItemResolutionData> FESDiagramCalItemList){
		//功图采集时间
		FESDiagramCalItemList.add(new ProtocolItemResolutionData("功图采集时间","功图采集时间",calculateRequestData.getFESDiagram().getAcqTime(),calculateRequestData.getFESDiagram().getAcqTime(),"","FESDiagramAcqtime","","","","",1,1,0));
		//冲程、冲次
		FESDiagramCalItemList.add(new ProtocolItemResolutionData("冲次","冲次",calculateRequestData.getFESDiagram().getSPM()+"",calculateRequestData.getFESDiagram().getSPM()+"","","SPM","","","","1/min",1,1,0));
		if(calculateResponseData!=null 
				&& (calculateResponseData.getCalculationStatus().getResultStatus()==1 || calculateResponseData.getCalculationStatus().getResultStatus()==-99) ){
			if(calculateResponseData.getCalculationStatus().getResultCode()!=1232){
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("冲程","冲程",calculateResponseData.getFESDiagram().getStroke()+"",calculateResponseData.getFESDiagram().getStroke()+"","","Stroke","","","","m",1,1,0));
				//工况
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("工况","工况",calculateResponseData.getCalculationStatus().getResultCode()+"",calculateResponseData.getCalculationStatus().getResultCode()+"","","resultName","","","","",1,1,0));
				
				//最大最小载荷
				String FMax="",FMin="",deltaF="";
				if(calculateResponseData.getFESDiagram().getFMax()!=null&&calculateResponseData.getFESDiagram().getFMax().size()>0){
					FMax=calculateResponseData.getFESDiagram().getFMax().get(0)+"";
				}
				if(calculateResponseData.getFESDiagram().getFMin()!=null&&calculateResponseData.getFESDiagram().getFMin().size()>0){
					FMin=calculateResponseData.getFESDiagram().getFMin().get(0)+"";
				}
				if(calculateResponseData.getFESDiagram().getDeltaF()!=null&&calculateResponseData.getFESDiagram().getDeltaF().size()>0){
					deltaF=calculateResponseData.getFESDiagram().getDeltaF().get(0)+"";
				}
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("最大载荷","最大载荷",FMax,FMax,"","FMax","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("最小载荷","最小载荷",FMin,FMin,"","FMin","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("交变载荷","交变载荷",deltaF,deltaF,"","DeltaF","","","","kN",1,1,0));
				//平衡
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大电流","上冲程最大电流",calculateResponseData.getFESDiagram().getUpStrokeIMax()+"",calculateResponseData.getFESDiagram().getUpStrokeIMax()+"","","UPSTROKEIMAX","","","","A",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大电流","下冲程最大电流",calculateResponseData.getFESDiagram().getDownStrokeIMax()+"",calculateResponseData.getFESDiagram().getDownStrokeIMax()+"","","DOWNSTROKEIMAX","","","","A",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大功率","上冲程最大功率",calculateResponseData.getFESDiagram().getUpStrokeWattMax()+"",calculateResponseData.getFESDiagram().getUpStrokeWattMax()+"","","UPSTROKEWATTMAX","","","","A",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大功率","下冲程最大功率",calculateResponseData.getFESDiagram().getDownStrokeWattMax()+"",calculateResponseData.getFESDiagram().getDownStrokeWattMax()+"","","DOWNSTROKEWATTMAX","","","","A",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("电流平衡度","电流平衡度",calculateResponseData.getFESDiagram().getIDegreeBalance()+"",calculateResponseData.getFESDiagram().getIDegreeBalance()+"","","IDEGREEBALANCE","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("功率平衡度","功率平衡度",calculateResponseData.getFESDiagram().getWattDegreeBalance()+"",calculateResponseData.getFESDiagram().getWattDegreeBalance()+"","","WATTDEGREEBALANCE","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("移动距离","移动距离",calculateResponseData.getFESDiagram().getDeltaRadius()+"",calculateResponseData.getFESDiagram().getDeltaRadius()+"","","DELTARADIUS","","","","m",1,1,0));
				
				//充满系数、抽空充满系数
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("充满系数","充满系数",calculateResponseData.getFESDiagram().getFullnessCoefficient()+"",calculateResponseData.getFESDiagram().getFullnessCoefficient()+"","","FULLNESSCOEFFICIENT","","","","小数",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽空充满系数","抽空充满系数",calculateResponseData.getFESDiagram().getNoLiquidFullnessCoefficient()+"",calculateResponseData.getFESDiagram().getNoLiquidFullnessCoefficient()+"","","NOLIQUIDFULLNESSCOEFFICIENT","","","","小数",1,1,0));
				//柱塞冲程、柱塞有效冲程、抽空柱塞有效冲程
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞冲程","柱塞冲程",calculateResponseData.getFESDiagram().getPlungerStroke()+"",calculateResponseData.getFESDiagram().getPlungerStroke()+"","","PLUNGERSTROKE","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程","柱塞有效冲程",calculateResponseData.getFESDiagram().getAvailablePlungerStroke()+"",calculateResponseData.getFESDiagram().getAvailablePlungerStroke()+"","","AVAILABLEPLUNGERSTROKE","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽空柱塞有效冲程","抽空柱塞有效冲程",calculateResponseData.getFESDiagram().getNoLiquidAvailablePlungerStroke()+"",calculateResponseData.getFESDiagram().getNoLiquidAvailablePlungerStroke()+"","","NOLIQUIDAVAILABLEPLUNGERSTROKE","","","","m",1,1,0));
				
				//上下理论载荷线
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("理论上载荷","理论上载荷",calculateResponseData.getFESDiagram().getUpperLoadLine()+"",calculateResponseData.getFESDiagram().getUpperLoadLine()+"","","UPPERLOADLINE","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("考虑沉没压力的理论上载荷","考虑沉没压力的理论上载荷",calculateResponseData.getFESDiagram().getUpperLoadLineOfExact()+"",calculateResponseData.getFESDiagram().getUpperLoadLineOfExact()+"","","UPPERLOADLINEOFEXACT","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("理论下载荷","理论下载荷",calculateResponseData.getFESDiagram().getLowerLoadLine()+"",calculateResponseData.getFESDiagram().getLowerLoadLine()+"","","LOWERLOADLINE","","","","kN",1,1,0));

				//位移最大、最小值索引
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("位移最大值索引","位移最大值索引",calculateResponseData.getFESDiagram().getSMaxIndex()+"",calculateResponseData.getFESDiagram().getSMaxIndex()+"","","SMAXINDEX","","","","",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("位移最小值索引","位移最小值索引",calculateResponseData.getFESDiagram().getSMinIndex()+"",calculateResponseData.getFESDiagram().getSMinIndex()+"","","SMININDEX","","","","",1,1,0));
				
				
				//产量
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("理论排量","理论排量",calculateResponseData.getProduction().getTheoreticalProduction()+"",calculateResponseData.getProduction().getTheoreticalProduction()+"","","THEORETICALPRODUCTION","","","","m^3/d",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量",calculateResponseData.getProduction().getLiquidVolumetricProduction()+"",calculateResponseData.getProduction().getLiquidVolumetricProduction()+"","","LIQUIDVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量",calculateResponseData.getProduction().getOilVolumetricProduction()+"",calculateResponseData.getProduction().getOilVolumetricProduction()+"","","OILVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量",calculateResponseData.getProduction().getWaterVolumetricProduction()+"",calculateResponseData.getProduction().getWaterVolumetricProduction()+"","","WATERVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量",calculateResponseData.getProduction().getAvailablePlungerStrokeVolumetricProduction()+"",calculateResponseData.getProduction().getAvailablePlungerStrokeVolumetricProduction()+"","","AVAILABLEPLUNGERSTROKEPROD_V","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量",calculateResponseData.getProduction().getPumpClearanceLeakVolumetricProduction()+"",calculateResponseData.getProduction().getPumpClearanceLeakVolumetricProduction()+"","","PUMPCLEARANCELEAKPROD_V","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量",calculateResponseData.getProduction().getTVLeakVolumetricProduction()+"",calculateResponseData.getProduction().getTVLeakVolumetricProduction()+"","","TVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量",calculateResponseData.getProduction().getSVLeakVolumetricProduction()+"",calculateResponseData.getProduction().getSVLeakVolumetricProduction()+"","","SVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("气影响","气影响",calculateResponseData.getProduction().getGasInfluenceVolumetricProduction()+"",calculateResponseData.getProduction().getGasInfluenceVolumetricProduction()+"","","GASINFLUENCEPROD_V","","","","m^3/d",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量",calculateResponseData.getProduction().getLiquidWeightProduction()+"",calculateResponseData.getProduction().getLiquidWeightProduction()+"","","LIQUIDWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量",calculateResponseData.getProduction().getOilWeightProduction()+"",calculateResponseData.getProduction().getOilWeightProduction()+"","","OILWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量",calculateResponseData.getProduction().getWaterWeightProduction()+"",calculateResponseData.getProduction().getWaterWeightProduction()+"","","WATERWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量",calculateResponseData.getProduction().getAvailablePlungerStrokeWeightProduction()+"",calculateResponseData.getProduction().getAvailablePlungerStrokeWeightProduction()+"","","AVAILABLEPLUNGERSTROKEPROD_W","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量",calculateResponseData.getProduction().getPumpClearanceLeakWeightProduction()+"",calculateResponseData.getProduction().getPumpClearanceLeakWeightProduction()+"","","PUMPCLEARANCELEAKPROD_W","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量",calculateResponseData.getProduction().getTVLeakWeightProduction()+"",calculateResponseData.getProduction().getTVLeakWeightProduction()+"","","TVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量",calculateResponseData.getProduction().getSVLeakWeightProduction()+"",calculateResponseData.getProduction().getSVLeakWeightProduction()+"","","SVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("气影响","气影响",calculateResponseData.getProduction().getGasInfluenceWeightProduction()+"",calculateResponseData.getProduction().getGasInfluenceWeightProduction()+"","","GASINFLUENCEPROD_W","","","","t/d",1,1,0));
				
				//液面校正差值、反演动液面、沉没度
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("液面校正差值","液面校正差值",calculateResponseData.getProduction().getLevelDifferenceValue()+"",calculateResponseData.getProduction().getLevelDifferenceValue()+"","","LEVELDIFFERENCEVALUE","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("反演动液面","反演动液面",calculateResponseData.getProduction().getCalcProducingfluidLevel()+"",calculateResponseData.getProduction().getCalcProducingfluidLevel()+"","","CALCPRODUCINGFLUIDLEVEL","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("沉没度","沉没度",calculateResponseData.getProduction().getInputLevelSubmergence()+"",calculateResponseData.getProduction().getInputLevelSubmergence()+"","","SUBMERGENCE","","","","m",1,1,0));
				
				//系统效率
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("有功功率","有功功率",calculateResponseData.getFESDiagram().getAvgWatt()+"",calculateResponseData.getFESDiagram().getAvgWatt()+"","","AVERAGEWATT","","","","kW",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("光杆功率","光杆功率",calculateResponseData.getSystemEfficiency().getPolishRodPower()+"",calculateResponseData.getSystemEfficiency().getPolishRodPower()+"","","POLISHRODPOWER","","","","kW",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("水功率","水功率",calculateResponseData.getSystemEfficiency().getWaterPower()+"",calculateResponseData.getSystemEfficiency().getWaterPower()+"","","WATERPOWER","","","","kW",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("地面效率","地面效率",StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getSurfaceSystemEfficiency()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getSurfaceSystemEfficiency()*100+"",2),"","SURFACESYSTEMEFFICIENCY","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("井下效率","井下效率",StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getWellDownSystemEfficiency()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getWellDownSystemEfficiency()*100+"",2),"","WELLDOWNSYSTEMEFFICIENCY","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("系统效率","系统效率",StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getSystemEfficiency()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getSystemEfficiency()*100+"",2),"","SYSTEMEFFICIENCY","","","","%",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("吨液百米耗电量","吨液百米耗电量",calculateResponseData.getSystemEfficiency().getEnergyPer100mLift()+"",calculateResponseData.getSystemEfficiency().getEnergyPer100mLift()+"","","ENERGYPER100MLIFT","","","","kW· h/100m· t",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("功图面积","功图面积",calculateResponseData.getFESDiagram().getArea()+"",calculateResponseData.getFESDiagram().getArea()+"","","AREA","","","","",1,1,0));
				
				//泵效
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽油杆伸长量","抽油杆伸长量",calculateResponseData.getPumpEfficiency().getRodFlexLength()+"",calculateResponseData.getPumpEfficiency().getRodFlexLength()+"","","RODFLEXLENGTH","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("油管伸缩量","油管伸缩量",calculateResponseData.getPumpEfficiency().getTubingFlexLength()+"",calculateResponseData.getPumpEfficiency().getTubingFlexLength()+"","","TUBINGFLEXLENGTH","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("惯性载荷增量","惯性载荷增量",calculateResponseData.getPumpEfficiency().getInertiaLength()+"",calculateResponseData.getPumpEfficiency().getInertiaLength()+"","","INERTIALENGTH","","","","m",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("冲程损失系数","冲程损失系数",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff1()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff1()*100+"",2),"","PUMPEFF1","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("充满系数","充满系数",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff2()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff2()*100+"",2),"","PUMPEFF2","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("间隙漏失系数","间隙漏失系数",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff3()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff3()*100+"",2),"","PUMPEFF3","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("液体收缩系数","液体收缩系数",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff4()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff4()*100+"",2),"","PUMPEFF4","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("总泵效","总泵效",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff()*100+"",2),"","PUMPEFF","","","","%",1,1,0));
				
				//泵入口出口参数
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口压力","泵入口压力",calculateResponseData.getProduction().getPumpIntakeP()+"",calculateResponseData.getProduction().getPumpIntakeP()+"","","PUMPINTAKEP","","","","MPa",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口温度","泵入口温度",calculateResponseData.getProduction().getPumpIntakeT()+"",calculateResponseData.getProduction().getPumpIntakeT()+"","","PUMPINTAKET","","","","℃",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口就地气液比","泵入口就地气液比",calculateResponseData.getProduction().getPumpIntakeGOL()+"",calculateResponseData.getProduction().getPumpIntakeGOL()+"","","PUMPINTAKEGOL","","","","m^3/m^3",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口粘度","泵入口粘度",calculateResponseData.getProduction().getPumpIntakeVisl()+"",calculateResponseData.getProduction().getPumpIntakeVisl()+"","","PUMPINTAKEVISL","","","","mPa·s",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口原油体积系数","泵入口原油体积系数",calculateResponseData.getProduction().getPumpIntakeBo()+"",calculateResponseData.getProduction().getPumpIntakeBo()+"","","PUMPINTAKEBO","","","","小数",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口压力","泵出口压力",calculateResponseData.getProduction().getPumpOutletP()+"",calculateResponseData.getProduction().getPumpOutletP()+"","","PUMPOUTLETP","","","","MPa",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口温度","泵出口温度",calculateResponseData.getProduction().getPumpOutletT()+"",calculateResponseData.getProduction().getPumpOutletT()+"","","PUMPOUTLETT","","","","℃",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口就地气液比","泵出口就地气液比",calculateResponseData.getProduction().getPumpOutletGOL()+"",calculateResponseData.getProduction().getPumpOutletGOL()+"","","PUMPOUTLETGOL","","","","m^3/m^3",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口粘度","泵出口粘度",calculateResponseData.getProduction().getPumpOutletVisl()+"",calculateResponseData.getProduction().getPumpOutletVisl()+"","","PUMPOUTLETVISL","","","","mPa·s",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口原油体积系数","泵出口原油体积系数",calculateResponseData.getProduction().getPumpOutletBo()+"",calculateResponseData.getProduction().getPumpOutletBo()+"","","PUMPOUTLETBO","","","","小数",1,1,0));
				
				
				//杆参数
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("杆参数","杆参数",calculateResponseData.getRodCalData()+"",calculateResponseData.getRodCalData()+"","","RODSTRING","","","","",1,1,0));
				
				if(calculateResponseData.getRodString()!=null && calculateResponseData.getRodString().getEveryRod()!=null){
					for(int i=0;i<calculateResponseData.getRodString().getEveryRod().size();i++){
						String rodGrade="";
						if(i==0){
							rodGrade="一级杆";
						}else if(i==1){
							rodGrade="二级杆";
						}else if(i==2){
							rodGrade="三级杆";
						}else if(i==3){
							rodGrade="四级杆";
						}
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最大应力百分比",rodGrade+"最大应力百分比",StringManagerUtils.dataFormat(calculateResponseData.getRodString().getEveryRod().get(i).getMaxStressRatio()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getRodString().getEveryRod().get(i).getMaxStressRatio()*100+"",2),"",("MaxRodStressRatio"+(i+1)).toUpperCase(),"","","","%",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"应力范围百分比",rodGrade+"应力范围百分比",StringManagerUtils.dataFormat(calculateResponseData.getRodString().getEveryRod().get(i).getStressRangeRatio()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getRodString().getEveryRod().get(i).getStressRangeRatio()*100+"",2),"",("RodStressRangeRatio"+(i+1)).toUpperCase(),"","","","%",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最大应力",rodGrade+"最大应力",calculateResponseData.getRodString().getEveryRod().get(i).getMaxStress()+"",calculateResponseData.getRodString().getEveryRod().get(i).getMaxStress()+"","",("RodMaxStress"+(i+1)).toUpperCase(),"","","","MPa",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最小应力",rodGrade+"最小应力",calculateResponseData.getRodString().getEveryRod().get(i).getMinStress()+"",calculateResponseData.getRodString().getEveryRod().get(i).getMinStress()+"","",("RodMinStress"+(i+1)).toUpperCase(),"","","","MPa",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"许用应力",rodGrade+"许用应力",calculateResponseData.getRodString().getEveryRod().get(i).getAllowableStress()+"",calculateResponseData.getRodString().getEveryRod().get(i).getAllowableStress()+"","",("RodAllowableStress"+(i+1)).toUpperCase(),"","","","MPa",1,1,0));
						
						float fMax=0,fMin=0;
						if(calculateResponseData.getFESDiagram().getFMax()!=null && calculateResponseData.getFESDiagram().getFMax().size()>i && calculateResponseData.getFESDiagram().getFMin().size()>i){
							fMax=calculateResponseData.getFESDiagram().getFMax().get(i);
							fMin=calculateResponseData.getFESDiagram().getFMin().get(i);
						}
						
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最大载荷",rodGrade+"最大载荷",fMax+"",fMax+"","",("RodFMax"+(i+1)).toUpperCase(),"","","","kN",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最小载荷",rodGrade+"最小载荷",fMin+"",fMin+"","",("RodFMin"+(i+1)).toUpperCase(),"","","","kN",1,1,0));
					}
				}	
			}else{
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("冲程","冲程",calculateResponseData.getFESDiagram().getStroke()+"",calculateResponseData.getFESDiagram().getStroke()+"","","Stroke","","","","m",1,1,0));
				//工况
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("工况","工况",calculateResponseData.getCalculationStatus().getResultCode()+"",calculateResponseData.getCalculationStatus().getResultCode()+"","","resultName","","","","",1,1,0));
				
				//最大最小载荷
				String FMax="",FMin="",deltaF="";
				if(calculateResponseData.getFESDiagram().getFMax()!=null&&calculateResponseData.getFESDiagram().getFMax().size()>0){
					FMax=calculateResponseData.getFESDiagram().getFMax().get(0)+"";
				}
				if(calculateResponseData.getFESDiagram().getFMin()!=null&&calculateResponseData.getFESDiagram().getFMin().size()>0){
					FMin=calculateResponseData.getFESDiagram().getFMin().get(0)+"";
				}
				if(calculateResponseData.getFESDiagram().getDeltaF()!=null&&calculateResponseData.getFESDiagram().getDeltaF().size()>0){
					deltaF=calculateResponseData.getFESDiagram().getDeltaF().get(0)+"";
				}
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("最大载荷","最大载荷",FMax,FMax,"","FMax","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("最小载荷","最小载荷",FMin,FMin,"","FMin","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("交变载荷","交变载荷",deltaF,deltaF,"","DeltaF","","","","kN",1,1,0));
				//平衡
				if(calculateResponseData.getFESDiagram().getIDegreeBalance()!=0 || calculateResponseData.getFESDiagram().getWattDegreeBalance()!=0){
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大电流","上冲程最大电流",calculateResponseData.getFESDiagram().getUpStrokeIMax()+"",calculateResponseData.getFESDiagram().getUpStrokeIMax()+"","","UPSTROKEIMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大电流","下冲程最大电流",calculateResponseData.getFESDiagram().getDownStrokeIMax()+"",calculateResponseData.getFESDiagram().getDownStrokeIMax()+"","","DOWNSTROKEIMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大功率","上冲程最大功率",calculateResponseData.getFESDiagram().getUpStrokeWattMax()+"",calculateResponseData.getFESDiagram().getUpStrokeWattMax()+"","","UPSTROKEWATTMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大功率","下冲程最大功率",calculateResponseData.getFESDiagram().getDownStrokeWattMax()+"",calculateResponseData.getFESDiagram().getDownStrokeWattMax()+"","","DOWNSTROKEWATTMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("电流平衡度","电流平衡度",calculateResponseData.getFESDiagram().getIDegreeBalance()+"",calculateResponseData.getFESDiagram().getIDegreeBalance()+"","","IDEGREEBALANCE","","","","%",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("功率平衡度","功率平衡度",calculateResponseData.getFESDiagram().getWattDegreeBalance()+"",calculateResponseData.getFESDiagram().getWattDegreeBalance()+"","","WATTDEGREEBALANCE","","","","%",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("移动距离","移动距离",calculateResponseData.getFESDiagram().getDeltaRadius()+"",calculateResponseData.getFESDiagram().getDeltaRadius()+"","","DELTARADIUS","","","","m",1,1,0));
				}else{
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大电流","上冲程最大电流","","","","UPSTROKEIMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大电流","下冲程最大电流","","","","DOWNSTROKEIMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大功率","上冲程最大功率","","","","UPSTROKEWATTMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大功率","下冲程最大功率","","","","DOWNSTROKEWATTMAX","","","","A",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("电流平衡度","电流平衡度","","","","IDEGREEBALANCE","","","","%",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("功率平衡度","功率平衡度","","","","WATTDEGREEBALANCE","","","","%",1,1,0));
					FESDiagramCalItemList.add(new ProtocolItemResolutionData("移动距离","移动距离","","","","DELTARADIUS","","","","m",1,1,0));
				}
				
				
				//充满系数、抽空充满系数
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("充满系数","充满系数","","","","FULLNESSCOEFFICIENT","","","","小数",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽空充满系数","抽空充满系数","","","","NOLIQUIDFULLNESSCOEFFICIENT","","","","小数",1,1,0));
				//柱塞冲程、柱塞有效冲程、抽空柱塞有效冲程
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞冲程","柱塞冲程","","","","PLUNGERSTROKE","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程","柱塞有效冲程","","","","AVAILABLEPLUNGERSTROKE","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽空柱塞有效冲程","抽空柱塞有效冲程","","","","NOLIQUIDAVAILABLEPLUNGERSTROKE","","","","m",1,1,0));
				
				//上下理论载荷线
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("理论上载荷","理论上载荷",calculateResponseData.getFESDiagram().getUpperLoadLine()+"",calculateResponseData.getFESDiagram().getUpperLoadLine()+"","","UPPERLOADLINE","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("考虑沉没压力的理论上载荷","考虑沉没压力的理论上载荷",calculateResponseData.getFESDiagram().getUpperLoadLineOfExact()+"",calculateResponseData.getFESDiagram().getUpperLoadLineOfExact()+"","","UPPERLOADLINEOFEXACT","","","","kN",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("理论下载荷","理论下载荷",calculateResponseData.getFESDiagram().getLowerLoadLine()+"",calculateResponseData.getFESDiagram().getLowerLoadLine()+"","","LOWERLOADLINE","","","","kN",1,1,0));

				//位移最大、最小值索引
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("位移最大值索引","位移最大值索引",calculateResponseData.getFESDiagram().getSMaxIndex()+"",calculateResponseData.getFESDiagram().getSMaxIndex()+"","","SMAXINDEX","","","","",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("位移最小值索引","位移最小值索引",calculateResponseData.getFESDiagram().getSMinIndex()+"",calculateResponseData.getFESDiagram().getSMinIndex()+"","","SMININDEX","","","","",1,1,0));
				
				
				//产量
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("理论排量","理论排量","","","","THEORETICALPRODUCTION","","","","m^3/d",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量","","","","LIQUIDVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量","","","","OILVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量","","","","WATERVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量","","","","AVAILABLEPLUNGERSTROKEPROD_V","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量","","","","PUMPCLEARANCELEAKPROD_V","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量","","","","TVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量","","","","SVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("气影响","气影响","","","","GASINFLUENCEPROD_V","","","","m^3/d",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量","","","","LIQUIDWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量","","","","OILWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量","","","","WATERWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量","","","","AVAILABLEPLUNGERSTROKEPROD_W","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量","","","","PUMPCLEARANCELEAKPROD_W","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量","","","","TVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量","","","","SVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("气影响","气影响","","","","GASINFLUENCEPROD_W","","","","t/d",1,1,0));
				
				//液面校正差值、反演动液面、沉没度
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("液面校正差值","液面校正差值","","","","LEVELDIFFERENCEVALUE","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("反演动液面","反演动液面","","","","CALCPRODUCINGFLUIDLEVEL","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("沉没度","沉没度",calculateResponseData.getProduction().getInputLevelSubmergence()+"",calculateResponseData.getProduction().getInputLevelSubmergence()+"","","SUBMERGENCE","","","","m",1,1,0));
				
				//系统效率
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("有功功率","有功功率",calculateResponseData.getFESDiagram().getAvgWatt()==0?"":calculateResponseData.getFESDiagram().getAvgWatt()+"",calculateResponseData.getFESDiagram().getAvgWatt()==0?"":calculateResponseData.getFESDiagram().getAvgWatt()+"","","AVERAGEWATT","","","","kW",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("光杆功率","光杆功率","","","","POLISHRODPOWER","","","","kW",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("水功率","水功率","","","","WATERPOWER","","","","kW",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("地面效率","地面效率","","","","SURFACESYSTEMEFFICIENCY","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("井下效率","井下效率","","","","WELLDOWNSYSTEMEFFICIENCY","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("系统效率","系统效率","","","","SYSTEMEFFICIENCY","","","","%",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("吨液百米耗电量","吨液百米耗电量","","","","ENERGYPER100MLIFT","","","","kW· h/100m· t",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("功图面积","功图面积",calculateResponseData.getFESDiagram().getArea()==0?"":calculateResponseData.getFESDiagram().getArea()+"",calculateResponseData.getFESDiagram().getArea()==0?"":calculateResponseData.getFESDiagram().getArea()+"","","AREA","","","","",1,1,0));
				
				//泵效
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽油杆伸长量","抽油杆伸长量","","","","RODFLEXLENGTH","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("油管伸缩量","油管伸缩量","","","","TUBINGFLEXLENGTH","","","","m",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("惯性载荷增量","惯性载荷增量","","","","INERTIALENGTH","","","","m",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("冲程损失系数","冲程损失系数","","","","PUMPEFF1","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("充满系数","充满系数","","","","PUMPEFF2","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("间隙漏失系数","间隙漏失系数","","","","PUMPEFF3","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("液体收缩系数","液体收缩系数","","","","PUMPEFF4","","","","%",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("总泵效","总泵效","","","","PUMPEFF","","","","%",1,1,0));
				
				//泵入口出口参数
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口压力","泵入口压力","","","","PUMPINTAKEP","","","","MPa",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口温度","泵入口温度","","","","PUMPINTAKET","","","","℃",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口就地气液比","泵入口就地气液比","","","","PUMPINTAKEGOL","","","","m^3/m^3",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口粘度","泵入口粘度","","","","PUMPINTAKEVISL","","","","mPa·s",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口原油体积系数","泵入口原油体积系数","","","","PUMPINTAKEBO","","","","小数",1,1,0));
				
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口压力","泵出口压力","","","","PUMPOUTLETP","","","","MPa",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口温度","泵出口温度","","","","PUMPOUTLETT","","","","℃",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口就地气液比","泵出口就地气液比","","","","PUMPOUTLETGOL","","","","m^3/m^3",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口粘度","泵出口粘度","","","","PUMPOUTLETVISL","","","","mPa·s",1,1,0));
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口原油体积系数","泵出口原油体积系数","","","","PUMPOUTLETBO","","","","小数",1,1,0));
				
				
				//杆参数
				FESDiagramCalItemList.add(new ProtocolItemResolutionData("杆参数","杆参数",calculateResponseData.getRodCalData()+"",calculateResponseData.getRodCalData()+"","","RODSTRING","","","","",1,1,0));
				if(calculateResponseData.getRodString()!=null && calculateResponseData.getRodString().getEveryRod()!=null){
					for(int i=0;i<calculateResponseData.getRodString().getEveryRod().size();i++){
						String rodGrade="";
						if(i==0){
							rodGrade="一级杆";
						}else if(i==1){
							rodGrade="二级杆";
						}else if(i==2){
							rodGrade="三级杆";
						}else if(i==3){
							rodGrade="四级杆";
						}
						
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最大应力百分比",rodGrade+"最大应力百分比","","","",("MaxRodStressRatio"+(i+1)).toUpperCase(),"","","","%",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"应力范围百分比",rodGrade+"应力范围百分比","","","",("RodStressRangeRatio"+(i+1)).toUpperCase(),"","","","%",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最大应力",rodGrade+"最大应力","","","",("RodMaxStress"+(i+1)).toUpperCase(),"","","","MPa",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最小应力",rodGrade+"最小应力","","","",("RodMinStress"+(i+1)).toUpperCase(),"","","","MPa",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"许用应力",rodGrade+"许用应力","","","",("RodAllowableStress"+(i+1)).toUpperCase(),"","","","MPa",1,1,0));
						
						String fMax="",fMin="";
						if(calculateResponseData.getFESDiagram().getFMax()!=null && calculateResponseData.getFESDiagram().getFMax().size()>i && calculateResponseData.getFESDiagram().getFMin().size()>i){
							fMax=calculateResponseData.getFESDiagram().getFMax().get(i)+"";
							fMin=calculateResponseData.getFESDiagram().getFMin().get(i)+"";
						}
						
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最大载荷",rodGrade+"最大载荷",fMax,fMax,"",("RodFMax"+(i+1)).toUpperCase(),"","","","kN",1,1,0));
						FESDiagramCalItemList.add(new ProtocolItemResolutionData(rodGrade+"最小载荷",rodGrade+"最小载荷",fMin,fMin,"",("RodFMin"+(i+1)).toUpperCase(),"","","","kN",1,1,0));
					}
				}
			}
		}else{
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("冲程","冲程",calculateRequestData.getFESDiagram().getStroke()+"",calculateRequestData.getFESDiagram().getStroke()+"","","Stroke","","","","m",1,1,0));
			//工况
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("工况","工况","","","","resultName","","","","",1,1,0));
			//最大最小载荷
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("最大载荷","最大载荷","","","","FMax","","","","kN",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("最小载荷","最小载荷","","","","FMin","","","","kN",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("交变载荷","交变载荷","","","","DeltaF","","","","kN",1,1,0));
			//平衡
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大电流","上冲程最大电流","","","","UPSTROKEIMAX","","","","A",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大电流","下冲程最大电流","","","","DOWNSTROKEIMAX","","","","A",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("上冲程最大功率","上冲程最大功率","","","","UPSTROKEWATTMAX","","","","A",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("下冲程最大功率","下冲程最大功率","","","","DOWNSTROKEWATTMAX","","","","A",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("电流平衡度","电流平衡度","","","","IDEGREEBALANCE","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("功率平衡度","功率平衡度","","","","WATTDEGREEBALANCE","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("移动距离","移动距离","","","","DELTARADIUS","","","","m",1,1,0));
			
			//充满系数、抽空充满系数
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("充满系数","充满系数","","","","FULLNESSCOEFFICIENT","","","","小数",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽空充满系数","抽空充满系数","","","","NOLIQUIDFULLNESSCOEFFICIENT","","","","小数",1,1,0));
			//柱塞冲程、柱塞有效冲程、抽空柱塞有效冲程
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞冲程","柱塞冲程","","","","PLUNGERSTROKE","","","","m",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程","柱塞有效冲程","","","","AVAILABLEPLUNGERSTROKE","","","","m",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽空柱塞有效冲程","抽空柱塞有效冲程","","","","NOLIQUIDAVAILABLEPLUNGERSTROKE","","","","m",1,1,0));
			
			//上下理论载荷线
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("上理论载荷线","上理论载荷线","","","","UPPERLOADLINE","","","","kN",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("考虑沉没压力的理论上载荷","考虑沉没压力的理论上载荷","","","","UPPERLOADLINEOFEXACT","","","","kN",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("下理论载荷线","下理论载荷线","","","","LOWERLOADLINE","","","","kN",1,1,0));

			//位移最大、最小值索引
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("位移最大值索引","位移最大值索引","","","","SMAXINDEX","","","","",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("位移最小值索引","位移最小值索引","","","","SMININDEX","","","","",1,1,0));
			
			
			//产量
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("理论排量","理论排量","","","","THEORETICALPRODUCTION","","","","m^3/d",1,1,0));
			
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量","","","","LIQUIDVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量","","","","OILVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量","","","","WATERVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量","","","","AVAILABLEPLUNGERSTROKEPROD_V","","","","m^3/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量","","","","PUMPCLEARANCELEAKPROD_V","","","","m^3/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量","","","","TVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量","","","","SVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("气影响","气影响","","","","GASINFLUENCEPROD_V","","","","m^3/d",1,1,0));
			
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量","","","","LIQUIDWEIGHTPRODUCTION","","","","t/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量","","","","OILWEIGHTPRODUCTION","","","","t/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量","","","","WATERWEIGHTPRODUCTION","","","","t/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量","","","","AVAILABLEPLUNGERSTROKEPROD_W","","","","t/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量","","","","PUMPCLEARANCELEAKPROD_W","","","","t/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量","","","","TVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量","","","","SVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("气影响","气影响","","","","GASINFLUENCEPROD_W","","","","t/d",1,1,0));
			
			//液面校正差值、反演动液面、沉没度
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("液面校正差值","液面校正差值","","","","LEVELDIFFERENCEVALUE","","","","m",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("反演动液面","反演动液面","","","","CALCPRODUCINGFLUIDLEVEL","","","","m",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("沉没度","沉没度","","","","SUBMERGENCE","","","","m",1,1,0));
			
			//系统效率
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("有功功率","有功功率","","","","AVERAGEWATT","","","","kW",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("光杆功率","光杆功率","","","","POLISHRODPOWER","","","","kW",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("水功率","水功率","","","","WATERPOWER","","","","kW",1,1,0));
			
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("地面效率","地面效率","","","","SURFACESYSTEMEFFICIENCY","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("井下效率","井下效率","","","","WELLDOWNSYSTEMEFFICIENCY","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("系统效率","系统效率","","","","SYSTEMEFFICIENCY","","","","%",1,1,0));
			
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("吨液百米耗电量","吨液百米耗电量","","","","ENERGYPER100MLIFT","","","","kW· h/100m· t",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("功图面积","功图面积","","","","AREA","","","","",1,1,0));
			
			//泵效
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("抽油杆伸长量","抽油杆伸长量","","","","RODFLEXLENGTH","","","","m",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("油管伸缩量","油管伸缩量","","","","TUBINGFLEXLENGTH","","","","m",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("惯性载荷增量","惯性载荷增量","","","","INERTIALENGTH","","","","m",1,1,0));
			
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("冲程损失系数","冲程损失系数","","","","PUMPEFF1","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("充满系数","充满系数","","","","PUMPEFF2","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("间隙漏失系数","间隙漏失系数","","","","PUMPEFF3","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("液体收缩系数","液体收缩系数","","","","PUMPEFF4","","","","%",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("总泵效","总泵效","","","","PUMPEFF","","","","%",1,1,0));
			
			//泵入口出口参数
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口压力","泵入口压力","","","","PUMPINTAKEP","","","","MPa",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口温度","泵入口温度","","","","PUMPINTAKET","","","","℃",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口就地气液比","泵入口就地气液比","","","","PUMPINTAKEGOL","","","","m^3/m^3",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口粘度","泵入口粘度","","","","PUMPINTAKEVISL","","","","mPa·s",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵入口原油体积系数","泵入口原油体积系数","","","","PUMPINTAKEBO","","","","小数",1,1,0));
			
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口压力","泵出口压力","","","","PUMPOUTLETP","","","","MPa",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口温度","泵出口温度","","","","PUMPOUTLETT","","","","℃",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口就地气液比","泵出口就地气液比","","","","PUMPOUTLETGOL","","","","m^3/m^3",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口粘度","泵出口粘度","","","","PUMPOUTLETVISL","","","","mPa·s",1,1,0));
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("泵出口原油体积系数","泵出口原油体积系数","","","","PUMPOUTLETBO","","","","小数",1,1,0));
			
			
			//杆参数
			FESDiagramCalItemList.add(new ProtocolItemResolutionData("杆参数","杆参数","","","","RODSTRING","","","","",1,1,0));
		}
		return FESDiagramCalItemList;
	}
	
	public static List<ProtocolItemResolutionData> getRPMCalItemData(PCPCalculateRequestData calculateRequestData,PCPCalculateResponseData calculateResponseData,
			List<ProtocolItemResolutionData> calItemList){
		if(calculateResponseData!=null&&calculateResponseData.getCalculationStatus().getResultStatus()==1){
			//产量
			calItemList.add(new ProtocolItemResolutionData("理论排量","理论排量",calculateResponseData.getProduction().getTheoreticalProduction()+"",calculateResponseData.getProduction().getTheoreticalProduction()+"","","THEORETICALPRODUCTION","","","","m^3/d",1,1,0));
			
			calItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量",calculateResponseData.getProduction().getLiquidVolumetricProduction()+"",calculateResponseData.getProduction().getLiquidVolumetricProduction()+"","","LIQUIDVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量",calculateResponseData.getProduction().getOilVolumetricProduction()+"",calculateResponseData.getProduction().getOilVolumetricProduction()+"","","OILVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量",calculateResponseData.getProduction().getWaterVolumetricProduction()+"",calculateResponseData.getProduction().getWaterVolumetricProduction()+"","","WATERVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			
			calItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量",calculateResponseData.getProduction().getLiquidWeightProduction()+"",calculateResponseData.getProduction().getLiquidWeightProduction()+"","","LIQUIDWEIGHTPRODUCTION","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量",calculateResponseData.getProduction().getOilWeightProduction()+"",calculateResponseData.getProduction().getOilWeightProduction()+"","","OILWEIGHTPRODUCTION","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量",calculateResponseData.getProduction().getWaterWeightProduction()+"",calculateResponseData.getProduction().getWaterWeightProduction()+"","","WATERWEIGHTPRODUCTION","","","","t/d",1,1,0));
			
			//系统效率
			calItemList.add(new ProtocolItemResolutionData("有功功率","有功功率",calculateResponseData.getSystemEfficiency().getMotorInputWatt()+"",calculateResponseData.getSystemEfficiency().getMotorInputWatt()+"","","AVERAGEWATT","","","","kW",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("水功率","水功率",calculateResponseData.getSystemEfficiency().getWaterPower()+"",calculateResponseData.getSystemEfficiency().getWaterPower()+"","","WATERPOWER","","","","kW",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("系统效率","系统效率",StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getSystemEfficiency()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getSystemEfficiency().getSystemEfficiency()*100+"",2),"","SYSTEMEFFICIENCY","","","","%",1,1,0));
			
			//泵效
			calItemList.add(new ProtocolItemResolutionData("容积效率","容积效率",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff1()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff1()*100+"",2),"","PUMPEFF1","","","","%",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("液体收缩系数","液体收缩系数",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff2()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff2()*100+"",2),"","PUMPEFF2","","","","%",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("总泵效","总泵效",StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff()*100+"",2),StringManagerUtils.dataFormat(calculateResponseData.getPumpEfficiency().getPumpEff()*100+"",2),"","PUMPEFF","","","","%",1,1,0));
			
			//泵入口出口参数
			calItemList.add(new ProtocolItemResolutionData("泵入口压力","泵入口压力",calculateResponseData.getProduction().getPumpIntakeP()+"",calculateResponseData.getProduction().getPumpIntakeP()+"","","PUMPINTAKEP","","","","MPa",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口温度","泵入口温度",calculateResponseData.getProduction().getPumpIntakeT()+"",calculateResponseData.getProduction().getPumpIntakeT()+"","","PUMPINTAKET","","","","℃",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口就地气液比","泵入口就地气液比",calculateResponseData.getProduction().getPumpIntakeGOL()+"",calculateResponseData.getProduction().getPumpIntakeGOL()+"","","PUMPINTAKEGOL","","","","m^3/m^3",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口粘度","泵入口粘度",calculateResponseData.getProduction().getPumpIntakeVisl()+"",calculateResponseData.getProduction().getPumpIntakeVisl()+"","","PUMPINTAKEVISL","","","","mPa·s",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口原油体积系数","泵入口原油体积系数",calculateResponseData.getProduction().getPumpIntakeBo()+"",calculateResponseData.getProduction().getPumpIntakeBo()+"","","PUMPINTAKEBO","","","","小数",1,1,0));
			
			calItemList.add(new ProtocolItemResolutionData("泵出口压力","泵出口压力",calculateResponseData.getProduction().getPumpOutletP()+"",calculateResponseData.getProduction().getPumpOutletP()+"","","PUMPOUTLETP","","","","MPa",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口温度","泵出口温度",calculateResponseData.getProduction().getPumpOutletT()+"",calculateResponseData.getProduction().getPumpOutletT()+"","","PUMPOUTLETT","","","","℃",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口就地气液比","泵出口就地气液比",calculateResponseData.getProduction().getPumpOutletGOL()+"",calculateResponseData.getProduction().getPumpOutletGOL()+"","","PUMPOUTLETGOL","","","","m^3/m^3",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口粘度","泵出口粘度",calculateResponseData.getProduction().getPumpOutletVisl()+"",calculateResponseData.getProduction().getPumpOutletVisl()+"","","PUMPOUTLETVISL","","","","mPa·s",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口原油体积系数","泵出口原油体积系数",calculateResponseData.getProduction().getPumpOutletBo()+"",calculateResponseData.getProduction().getPumpOutletBo()+"","","PUMPOUTLETBO","","","","小数",1,1,0));
			
			
			//杆参数
			calItemList.add(new ProtocolItemResolutionData("杆参数","杆参数",calculateResponseData.getRodCalData()+"",calculateResponseData.getRodCalData()+"","","RODSTRING","","","","",1,1,0));
		}else{
			//产量
			calItemList.add(new ProtocolItemResolutionData("理论排量","理论排量","","","","THEORETICALPRODUCTION","","","","m^3/d",1,1,0));
			
			calItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量","","","","LIQUIDVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量","","","","OILVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量","","","","WATERVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量","","","","AVAILABLEPLUNGERSTROKEPROD_V","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量","","","","PUMPCLEARANCELEAKPROD_V","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量","","","","TVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量","","","","SVLEAKVOLUMETRICPRODUCTION","","","","m^3/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("气影响","气影响","","","","GASINFLUENCEPROD_V","","","","m^3/d",1,1,0));
			
			calItemList.add(new ProtocolItemResolutionData("瞬时产液量","瞬时产液量","","","","LIQUIDWEIGHTPRODUCTION","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产油量","瞬时产油量","","","","OILWEIGHTPRODUCTION","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("瞬时产水量","瞬时产水量","","","","WATERWEIGHTPRODUCTION","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("柱塞有效冲程计算产量","柱塞有效冲程计算产量","","","","AVAILABLEPLUNGERSTROKEPROD_W","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵间隙漏失量","泵间隙漏失量","","","","PUMPCLEARANCELEAKPROD_W","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("游动凡尔漏失量","游动凡尔漏失量","","","","TVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("固定凡尔漏失量","固定凡尔漏失量","","","","SVLEAKWEIGHTPRODUCTION","","","","t/d",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("气影响","气影响","","","","GASINFLUENCEPROD_W","","","","t/d",1,1,0));
			
			
			
			//系统效率
			calItemList.add(new ProtocolItemResolutionData("有功功率","有功功率","","","","AVERAGEWATT","","","","kW",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("水功率","水功率","","","","WATERPOWER","","","","kW",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("系统效率","系统效率","","","","SYSTEMEFFICIENCY","","","","%",1,1,0));
			
			//泵效
			calItemList.add(new ProtocolItemResolutionData("抽油杆伸长量","抽油杆伸长量","","","","RODFLEXLENGTH","","","","m",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("油管伸缩量","油管伸缩量","","","","TUBINGFLEXLENGTH","","","","m",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("惯性载荷增量","惯性载荷增量","","","","INERTIALENGTH","","","","m",1,1,0));
			
			calItemList.add(new ProtocolItemResolutionData("容积效率","容积效率","","","","PUMPEFF1","","","","%",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("液体收缩系数","液体收缩系数","","","","PUMPEFF2","","","","%",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("总泵效","总泵效","","","","PUMPEFF","","","","%",1,1,0));
			
			//泵入口出口参数
			calItemList.add(new ProtocolItemResolutionData("泵入口压力","泵入口压力","","","","PUMPINTAKEP","","","","MPa",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口温度","泵入口温度","","","","PUMPINTAKET","","","","℃",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口就地气液比","泵入口就地气液比","","","","PUMPINTAKEGOL","","","","m^3/m^3",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口粘度","泵入口粘度","","","","PUMPINTAKEVISL","","","","mPa·s",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵入口原油体积系数","泵入口原油体积系数","","","","PUMPINTAKEBO","","","","小数",1,1,0));
			
			calItemList.add(new ProtocolItemResolutionData("泵出口压力","泵出口压力","","","","PUMPOUTLETP","","","","MPa",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口温度","泵出口温度","","","","PUMPOUTLETT","","","","℃",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口就地气液比","泵出口就地气液比","","","","PUMPOUTLETGOL","","","","m^3/m^3",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口粘度","泵出口粘度","","","","PUMPOUTLETVISL","","","","mPa·s",1,1,0));
			calItemList.add(new ProtocolItemResolutionData("泵出口原油体积系数","泵出口原油体积系数","","","","PUMPOUTLETBO","","","","小数",1,1,0));
			
			
			//杆参数
			calItemList.add(new ProtocolItemResolutionData("杆参数","杆参数","","","","RODSTRING","","","","",1,1,0));
		}
		return calItemList;
	}
	
	public void updateRequestData(SRPCalculateRequestData calculateRequestData,DeviceInfo deviceInfo){
		calculateRequestData.setWellName(deviceInfo.getDeviceName());
		
		if(deviceInfo.getApplicationScenarios()==0){
			calculateRequestData.setScene("cbm");
		}else{
			calculateRequestData.setScene("oil");
		}
		
		calculateRequestData.setFluidPVT(deviceInfo.getSrpCalculateRequestData().getFluidPVT());
		calculateRequestData.setReservoir(deviceInfo.getSrpCalculateRequestData().getReservoir());
		calculateRequestData.setRodString(deviceInfo.getSrpCalculateRequestData().getRodString());
		calculateRequestData.setTubingString(deviceInfo.getSrpCalculateRequestData().getTubingString());
		calculateRequestData.setCasingString(deviceInfo.getSrpCalculateRequestData().getCasingString());
		calculateRequestData.setPump(deviceInfo.getSrpCalculateRequestData().getPump());
		calculateRequestData.setPumpingUnit(deviceInfo.getSrpCalculateRequestData().getPumpingUnit());
		calculateRequestData.setProduction(deviceInfo.getSrpCalculateRequestData().getProduction());
		calculateRequestData.setManualIntervention(deviceInfo.getSrpCalculateRequestData().getManualIntervention());
		calculateRequestData.getFESDiagram().setSrc(deviceInfo.getSrpCalculateRequestData().getFESDiagram()!=null?deviceInfo.getSrpCalculateRequestData().getFESDiagram().getSrc():0);
		
	}
	
	public void updateRPMRequestData(PCPCalculateRequestData pcpCalculateRequestData,DeviceInfo deviceInfo,String acqTime){
		if(deviceInfo.getApplicationScenarios()==0){
			pcpCalculateRequestData.setScene("cbm");
		}else{
			pcpCalculateRequestData.setScene("oil");
		}
		pcpCalculateRequestData.setWellName(deviceInfo.getDeviceName());
		pcpCalculateRequestData.setAcqTime(acqTime);
		pcpCalculateRequestData.setFluidPVT(deviceInfo.getPcpCalculateRequestData().getFluidPVT());
		pcpCalculateRequestData.setReservoir(deviceInfo.getPcpCalculateRequestData().getReservoir());
		pcpCalculateRequestData.setRodString(deviceInfo.getPcpCalculateRequestData().getRodString());
		pcpCalculateRequestData.setTubingString(deviceInfo.getPcpCalculateRequestData().getTubingString());
		pcpCalculateRequestData.setCasingString(deviceInfo.getPcpCalculateRequestData().getCasingString());
		pcpCalculateRequestData.setPump(deviceInfo.getPcpCalculateRequestData().getPump());
		pcpCalculateRequestData.setProduction(deviceInfo.getPcpCalculateRequestData().getProduction());
		pcpCalculateRequestData.setManualIntervention(deviceInfo.getPcpCalculateRequestData().getManualIntervention());
	}
	
	@RequestMapping("/userLogin")
	public String userLogin() throws Exception {
		String user = "";
		String password = "";
		
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
		
		String language=Config.getInstance().configFile.getAp().getOthers().getLoginLanguage();
		Map<String,String> languageResourceMap=MemoryDataManagerTask.getLanguageResource(language);
		
//		data="{\"User\": \"admin\",\"Password\": \"123456\"}";
		try{
			JSONObject jsonObject = JSONObject.fromObject(data);//解析数据
			try{
				user=jsonObject.getString("User");
			}catch(Exception e){
				e.printStackTrace();
			}
			try{
				password=jsonObject.getString("Password");
			}catch(Exception e){
				e.printStackTrace();
			}
		}catch(Exception e){
			e.printStackTrace();
		}

		String result="";
		String msg="";
		int userCheckSign=this.userManagerService.userCheck(user, password);
		if(userCheckSign==-1) {
			msg=languageResourceMap.get("userNameEmpty");
		}else if (userCheckSign==-2) {
			msg=languageResourceMap.get("passwordEmpty");
		}else if (userCheckSign==-3) {
			msg=languageResourceMap.get("accountOrPasswordError");
		}else if (userCheckSign==-4) {
			msg=languageResourceMap.get("disabledUser");
		}else if (userCheckSign==1) {
			User u=this.userManagerService.getUser(user, password);
			if(u!=null){
				language=u.getLanguageName();
				languageResourceMap=MemoryDataManagerTask.getLanguageResource(language);
			}
			msg=languageResourceMap.get("loginSuccessfully");
		}
		result="{\"ResultStatus\":"+userCheckSign+",\"Msg\":\""+msg+"\"}";
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw;
		try {
			pw = response.getWriter();
			pw.print(result);
			pw.flush();
			pw.close();
		} catch (Exception e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}finally{
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
		}
		return null;
	}
	
	@SuppressWarnings("unchecked")
	@RequestMapping("/read/getOrganizationData")
	public String getOrganizationData() throws Exception {
		StringBuffer result_json = new StringBuffer();
		String orgListStr = "";
		String user = "";
		String password = "";
		String language=Config.getInstance().configFile.getAp().getOthers().getLoginLanguage();
		
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{\"User\": \"admin\",\"Password\": \"123456\"}";
		try{
			JSONObject jsonObject = JSONObject.fromObject(data);//解析数据
			try{
				user=jsonObject.getString("User");
			}catch(Exception e){
				e.printStackTrace();
			}
			try{
				password=jsonObject.getString("Password");
			}catch(Exception e){
				e.printStackTrace();
			}
		}catch(Exception e){
			e.printStackTrace();
		}finally{
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
		}
		int userCheckSign=this.userManagerService.userCheck(user, password);
		if(userCheckSign==1){
			User u=this.userManagerService.getUser(user, password);
			
			List<Org> list = (List<Org>) mobileService.getOrganizationData(Org.class, user);
			StringBuffer strBuf = new StringBuffer();
			Recursion r = new Recursion(u!=null?u.getLanguageName():language);// 递归类，将org集合构建成一棵树形菜单的json
			for (Org org : list) {
				if (!r.hasParent(list, org)) {
					orgListStr = r.recursionMobileOrgTree(list, org);
				}
			}
			orgListStr = orgListStr.replaceAll(",]", "]");
			strBuf.append(orgListStr);
			if(strBuf.toString().endsWith(",")){
				strBuf.deleteCharAt(strBuf.length() - 1);
			}
			orgListStr = strBuf.toString();
		}else{
			orgListStr="{}";
		}
		result_json.append("{\"ResultStatus\":"+userCheckSign+",\"Org\":"+orgListStr+"}");
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw = response.getWriter();
		pw.print(result_json.toString());
		pw.flush();
		pw.close();

		return null;
	}
	
	@SuppressWarnings("unchecked")
	@RequestMapping("/read/getDeviceTypeData")
	public String getDeviceTypeData() throws Exception {
		StringBuffer result_json = new StringBuffer();
		String deviceTypeListStr = "";
		String user = "";
		String password = "";
		String language=Config.getInstance().configFile.getAp().getOthers().getLoginLanguage();
		
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{\"User\": \"admin\",\"Password\": \"123456\"}";
		try{
			JSONObject jsonObject = JSONObject.fromObject(data);//解析数据
			try{
				user=jsonObject.getString("User");
			}catch(Exception e){
				e.printStackTrace();
			}
			try{
				password=jsonObject.getString("Password");
			}catch(Exception e){
				e.printStackTrace();
			}
		}catch(Exception e){
			e.printStackTrace();
		}finally{
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
		}
		int userCheckSign=this.userManagerService.userCheck(user, password);
		if(userCheckSign==1){
			User u=this.userManagerService.getUser(user, password);
			List<DeviceTypeInfo> list = this.roleTabInfoService.queryRightTabs(DeviceTypeInfo.class,u);
			StringBuffer strBuf = new StringBuffer();
			DeviceTypeInfoRecursion r = new DeviceTypeInfoRecursion();
			for (DeviceTypeInfo deviceTypeInfo : list) {
				if (!r.hasParent(list, deviceTypeInfo)) {
					deviceTypeListStr = r.recursionMobileDeviceTypeTree(list, deviceTypeInfo,u!=null?u.getLanguageName():language);
				}
			}
			deviceTypeListStr = deviceTypeListStr.replaceAll(",]", "]");
			strBuf.append(deviceTypeListStr);
			if(strBuf.toString().endsWith(",")){
				strBuf.deleteCharAt(strBuf.length() - 1);
			}
			deviceTypeListStr = strBuf.toString();
		}else{
			deviceTypeListStr="{}";
		}
		result_json.append("{\"ResultStatus\":"+userCheckSign+",\"DeviceType\":"+deviceTypeListStr+"}");
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw = response.getWriter();
		pw.print(result_json.toString());
		pw.flush();
		pw.close();

		return null;
	}
	
	/******
	 * 获取设备信息
	 * ***/
	@RequestMapping("/read/deviceInformation")
	public String getDeviceInformation() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{}";
//		data="{\"User\": \"admin\",\"Password\": \"123456\",\"LiftingType\":1,\"WellList\":[\"srp01\"]}";
		this.pager = new Page("pagerForm", request);
		String json = mobileService.getDeviceInformation(data,pager);
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw;
		try {
			pw = response.getWriter();
			pw.print(json);
			pw.flush();
			pw.close();
		} catch (Exception e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}finally{
			if(ss!=null){
				try {
					ss.close();
				} catch (Exception e) {
					e.printStackTrace();
				}
			}
		}
		return null;
	}
	
	/******
	 * 统计饼图及柱状图需要的data信息
	 * ***/
	@RequestMapping("/read/getRealtimeStatisticsData")
	public String getRealtimeStatisticsData() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{}";
//		data="{\"User\": \"admin\",\"Password\": \"123456\",\"LiftingType\":1,\"StatType\":3,\"WellList\":[\"srp01\",\"srp02\"]}";
		String json = mobileService.getRealtimeStatisticsData(data);
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw = response.getWriter();
		pw.print(json);
		pw.flush();
		pw.close();
		return null;
	}
	
	/******
	 * 查询处于某种统计值下的实时井列表及数据
	 * ***/
	@RequestMapping("/read/getDeviceRealtimeData")
	public String getDeviceRealtimeData() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{}";
//		data="{\"User\": \"admin\",\"Password\": \"123456\",\"LiftingType\":1,\"StatType\":1,\"StatValue\":\"正常\",\"WellList\":[\"srp01\",\"srp02\"]}";
		this.pager = new Page("pagerForm", request);
		String json = mobileService.getDeviceRealTimeOverview(data,pager);
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw;
		try {
			pw = response.getWriter();
			pw.print(json);
			pw.flush();
			pw.close();
		} catch (Exception e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}
		return null;
	}
	
	/******
	 * 查询处于某种统计值下的井历史数据
	 * ***/
	@RequestMapping("/read/getDeviceHistoryData")
	public String getDeviceHistoryData() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{}";
//		data="{\"User\": \"admin\",\"Password\": \"123456\",\"LiftingType\":1,\"StatType\":1,\"StatValue\":\"正常\",\"StartDate\":\"2023-08-01 00:00:00\",\"EndDate\":\"2023-08-04 23:59:59\",\"WellName\":\"srp01\"}";
		this.pager = new Page("pagerForm", request);
		String json = mobileService.getDeviceHistoryData(data,pager);
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw;
		try {
			pw = response.getWriter();
			pw.print(json);
			pw.flush();
			pw.close();
		} catch (Exception e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}
		return null;
	}
	
	@RequestMapping("/read/getLastestFESDiagramData")
	public String getLastestFESDiagramData() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{\"User\": \"admin\",\"Password\": \"123456\",\"WellName\":\"srp01\",\"AcqTime\":\"2023-08-02 02:00:00\"}";
		String json = this.mobileService.getLastestFESDiagramData(data);
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw = response.getWriter();
		pw.print(json);
		pw.flush();
		pw.close();
		return null;
	}
	
	@RequestMapping("/read/getHistoryFESDiagramData")
	public String getHistoryFESDiagramData() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{\"User\": \"admin\",\"Password\": \"123456\",\"WellName\":\"srp01\",\"StartDate\":\"2023-08-02 02:00:00\",\"EndDate\":\"2023-08-02 02:00:00\"}";
		String json = this.mobileService.getHistoryFESDiagramData(data);
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw = response.getWriter();
		pw.print(json);
		pw.flush();
		pw.close();
		return null;
	}
	
	@RequestMapping("/read/getHistoryCurveData")
	public String getHistoryCurveData() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
//		data="{\"User\": \"admin\",\"Password\": \"123456\",\"WellName\":\"srp01\",\"StartDate\":\"2023-08-02 02:00:00\",\"EndDate\":\"2023-08-02 02:00:00\"}";
		String json = this.mobileService.getHistoryCurveData(data);
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw = response.getWriter();
		pw.print(json);
		pw.flush();
		pw.close();
		return null;
	}
	
	/******
	 * 设备控制
	 * ***/
	@RequestMapping("/write/deviceControl")
	public String deviceControl() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data=StringManagerUtils.convertStreamToString(ss,"utf-8");
		this.pager = new Page("pagerForm", request);
		String json = "{\"Msg\":\"此接口为预留\"}";
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw;
		try {
			pw = response.getWriter();
			pw.print(json);
			pw.flush();
			pw.close();
		} catch (Exception e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}
		return null;
	}
	
	@RequestMapping("/updatePrintInfo")
	public String updatePrintInfo() throws Exception {
		ServletInputStream ss = request.getInputStream();
		String data = ParamUtils.getParameter(request, "data");
		DriverAPIController.printInfo=StringManagerUtils.stringToInteger(data)==1;
		this.pager = new Page("pagerForm", request);
		String json = "{\"Success\":true}";
		response.setContentType("application/json;charset=utf-8");
		response.setHeader("Cache-Control", "no-cache");
		PrintWriter pw;
		try {
			pw = response.getWriter();
			pw.print(json);
			pw.flush();
			pw.close();
		} catch (Exception e) {
			// TODO Auto-generated catch block
			e.printStackTrace();
		}
		return null;
	} 
	
	public void printDenugInfo(String info){
		if(printInfo){
			System.out.println(info);
		}
	}


	public boolean isPrintInfo() {
		return printInfo;
	}


	public void setPrintInfo(boolean printInfo) {
		this.printInfo = printInfo;
	}
	
	public static class SRPCalculateReturnData  implements Serializable {
		private static final long serialVersionUID = 1L;
		
		private boolean FESDiagramCalculate;
		private boolean isAcqCalResultData;
		private boolean fesDiagramEnabled;
		
		private String updateSRPRealtimeData;
		private String insertSRPHistSql;
		private String updateSRPTotalDataSql;
		
		private SRPCalculateRequestData srpCalculateRequestData=null;
		private SRPCalculateResponseData srpCalculateResponseData=null;
		
		private TotalAnalysisRequestData totalAnalysisRequestData=null;
		private TotalAnalysisResponseData totalAnalysisResponseData=null;
		
		public boolean getFESDiagramCalculate() {
			return FESDiagramCalculate;
		}
		public void setFESDiagramCalculate(boolean fESDiagramCalculate) {
			FESDiagramCalculate = fESDiagramCalculate;
		}
		
		public boolean getIsAcqCalResultData() {
			return isAcqCalResultData;
		}
		public void setIsAcqCalResultData(boolean isAcqCalResultData) {
			this.isAcqCalResultData = isAcqCalResultData;
		}
		
		public boolean getFesDiagramEnabled() {
			return fesDiagramEnabled;
		}
		public void setFesDiagramEnabled(boolean fesDiagramEnabled) {
			this.fesDiagramEnabled = fesDiagramEnabled;
		}
		
		public String getUpdateSRPRealtimeData() {
			return updateSRPRealtimeData;
		}
		public void setUpdateSRPRealtimeData(String updateSRPRealtimeData) {
			this.updateSRPRealtimeData = updateSRPRealtimeData;
		}
		
		public String getInsertSRPHistSql() {
			return insertSRPHistSql;
		}
		public void setInsertSRPHistSql(String insertSRPHistSql) {
			this.insertSRPHistSql = insertSRPHistSql;
		}
		
		public String getUpdateSRPTotalDataSql() {
			return updateSRPTotalDataSql;
		}
		public void setUpdateSRPTotalDataSql(String updateSRPTotalDataSql) {
			this.updateSRPTotalDataSql = updateSRPTotalDataSql;
		}
		public SRPCalculateRequestData getSrpCalculateRequestData() {
			return srpCalculateRequestData;
		}
		public void setSrpCalculateRequestData(SRPCalculateRequestData srpCalculateRequestData) {
			this.srpCalculateRequestData = srpCalculateRequestData;
		}
		public SRPCalculateResponseData getSrpCalculateResponseData() {
			return srpCalculateResponseData;
		}
		public void setSrpCalculateResponseData(SRPCalculateResponseData srpCalculateResponseData) {
			this.srpCalculateResponseData = srpCalculateResponseData;
		}
		public TotalAnalysisRequestData getTotalAnalysisRequestData() {
			return totalAnalysisRequestData;
		}
		public void setTotalAnalysisRequestData(TotalAnalysisRequestData totalAnalysisRequestData) {
			this.totalAnalysisRequestData = totalAnalysisRequestData;
		}
		public TotalAnalysisResponseData getTotalAnalysisResponseData() {
			return totalAnalysisResponseData;
		}
		public void setTotalAnalysisResponseData(TotalAnalysisResponseData totalAnalysisResponseData) {
			this.totalAnalysisResponseData = totalAnalysisResponseData;
		}
	}
	
	public static class PCPCalculateReturnData{
		private boolean isAcqRPM;
		
		private String updatePCPRealtimeData;
		private String insertPCPHistSql;
		private String updatePCPTotalDataSql;
		
		private PCPCalculateRequestData calculateRequestData=null;
		private PCPCalculateResponseData calculateResponseData=null;
		
		private TotalAnalysisRequestData totalAnalysisRequestData=null;
		private TotalAnalysisResponseData totalAnalysisResponseData=null;
		public boolean getIsAcqRPM() {
			return isAcqRPM;
		}
		public void setIsAcqRPM(boolean isAcqRPM) {
			this.isAcqRPM = isAcqRPM;
		}
		public String getUpdatePCPRealtimeData() {
			return updatePCPRealtimeData;
		}
		public void setUpdatePCPRealtimeData(String updatePCPRealtimeData) {
			this.updatePCPRealtimeData = updatePCPRealtimeData;
		}
		public String getInsertPCPHistSql() {
			return insertPCPHistSql;
		}
		public void setInsertPCPHistSql(String insertPCPHistSql) {
			this.insertPCPHistSql = insertPCPHistSql;
		}
		public String getUpdatePCPTotalDataSql() {
			return updatePCPTotalDataSql;
		}
		public void setUpdatePCPTotalDataSql(String updatePCPTotalDataSql) {
			this.updatePCPTotalDataSql = updatePCPTotalDataSql;
		}
		public PCPCalculateRequestData getCalculateRequestData() {
			return calculateRequestData;
		}
		public void setCalculateRequestData(PCPCalculateRequestData calculateRequestData) {
			this.calculateRequestData = calculateRequestData;
		}
		public PCPCalculateResponseData getCalculateResponseData() {
			return calculateResponseData;
		}
		public void setCalculateResponseData(PCPCalculateResponseData calculateResponseData) {
			this.calculateResponseData = calculateResponseData;
		}
		public TotalAnalysisRequestData getTotalAnalysisRequestData() {
			return totalAnalysisRequestData;
		}
		public void setTotalAnalysisRequestData(TotalAnalysisRequestData totalAnalysisRequestData) {
			this.totalAnalysisRequestData = totalAnalysisRequestData;
		}
		public TotalAnalysisResponseData getTotalAnalysisResponseData() {
			return totalAnalysisResponseData;
		}
		public void setTotalAnalysisResponseData(TotalAnalysisResponseData totalAnalysisResponseData) {
			this.totalAnalysisResponseData = totalAnalysisResponseData;
		}
	}
}
