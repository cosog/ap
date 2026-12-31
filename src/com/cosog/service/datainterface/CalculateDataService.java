package com.cosog.service.datainterface;

import java.io.BufferedInputStream;
import java.io.IOException;
import java.lang.reflect.Proxy;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Map.Entry;
import java.util.concurrent.TimeUnit;

import org.apache.commons.lang.StringUtils;
import org.hibernate.engine.jdbc.SerializableBlobProxy;
import org.hibernate.engine.jdbc.SerializableClobProxy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.cosog.model.DataMapping;
import com.cosog.model.KeyValue;
import com.cosog.model.ReportTemplate;
import com.cosog.model.ReportUnitItem;
import com.cosog.model.calculate.AcqInstanceOwnItem;
import com.cosog.model.calculate.CommResponseData;
import com.cosog.model.calculate.DeviceInfo;
import com.cosog.model.calculate.EnergyCalculateResponseData;
import com.cosog.model.calculate.PCPCalculateRequestData;
import com.cosog.model.calculate.SRPCalculateRequestData;
import com.cosog.model.calculate.SRPCalculateResponseData;
import com.cosog.model.calculate.SRPProductionData;
import com.cosog.model.calculate.TimeEffResponseData;
import com.cosog.model.calculate.TotalAnalysisRequestData;
import com.cosog.model.calculate.TotalAnalysisResponseData;
import com.cosog.model.drive.AcquisitionGroupResolutionData;
import com.cosog.model.drive.AcquisitionItemInfo;
import com.cosog.model.drive.ModbusProtocolConfig;
import com.cosog.service.base.BaseService;
import com.cosog.service.base.CommonDataService;
import com.cosog.task.MemoryDataManagerTask;
import com.cosog.thread.calculate.ThreadPool;
import com.cosog.thread.calculate.TimingTotalCalculateThread;
import com.cosog.common.lifecycle.AppLifecycle;
import com.cosog.common.lifecycle.ShutdownAbortException;
import com.cosog.utils.AlarmInfoMap;
import com.cosog.utils.CalculateUtils;
import com.cosog.utils.Config;
import com.cosog.utils.DeviceAlarmInfo;
import com.cosog.utils.DeviceAlarmInfo.AlarmInfo;
import com.cosog.utils.DeviceAlarmInfoMap;
import com.cosog.utils.OracleJdbcUtis;
import com.cosog.utils.StringManagerUtils;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import oracle.sql.BLOB;
import oracle.sql.CLOB;

@SuppressWarnings("deprecation")
@Service("calculateDataService")
public class CalculateDataService<T> extends BaseService<T> {
	@Autowired
	private CommonDataService commonDataService;
	
	public void saveAlarmInfo(int deviceId,String deviceType,String acqTime,List<AcquisitionItemInfo> acquisitionItemInfoList) throws SQLException{
		getBaseDao().saveAlarmInfo(deviceId,deviceType,acqTime,acquisitionItemInfoList);
	}
	
	public void saveAndSendAlarmInfo(int deviceId,String deviceName,String deviceType,String deviceTypeName,
			String acqTime,List<AcquisitionItemInfo> acquisitionItemInfoList) throws SQLException{
		boolean isSendSMS=false;
		boolean isSendMail=false;
		StringBuffer SMSContent = new StringBuffer();
		StringBuffer EMailContent = new StringBuffer();
		SMSContent.append(deviceTypeName+deviceName+"于"+acqTime+"发生报警:");
		Map<String, String> alarmInfoMap=AlarmInfoMap.getMapObject();
		List<AcquisitionItemInfo> saveAcquisitionItemInfoList=new ArrayList<AcquisitionItemInfo>();
		
		for(int i=0;i<acquisitionItemInfoList.size();i++){

			if(acquisitionItemInfoList.get(i).getAlarmLevel()>0 && acquisitionItemInfoList.get(i).getTriggerAlarm()){
				String alarmLevelName="";
				if(acquisitionItemInfoList.get(i).getAlarmLevel()==100){
					alarmLevelName="一级报警";
				}else if(acquisitionItemInfoList.get(i).getAlarmLevel()==200){
					alarmLevelName="二级报警";
				}else if(acquisitionItemInfoList.get(i).getAlarmLevel()==300){
					alarmLevelName="三级报警";
				}
				if(acquisitionItemInfoList.get(i).getTriggerAlarm()){
					saveAcquisitionItemInfoList.add(acquisitionItemInfoList.get(i));
					if(acquisitionItemInfoList.get(i).getIsSendMessage()==1){//如果该报警项发送短信
						isSendSMS=true;
						if(acquisitionItemInfoList.get(i).getAlarmType()==3){
							SMSContent.append(acquisitionItemInfoList.get(i).getTitle()+":"+acquisitionItemInfoList.get(i).getAlarmInfo()+",报警级别:"+alarmLevelName);
						}else if(acquisitionItemInfoList.get(i).getAlarmType()==2){
							SMSContent.append(acquisitionItemInfoList.get(i).getTitle()+":"+acquisitionItemInfoList.get(i).getAlarmInfo()+",报警级别:"+alarmLevelName);
						}else if(acquisitionItemInfoList.get(i).getAlarmType()==1){
							SMSContent.append(acquisitionItemInfoList.get(i).getTitle()+acquisitionItemInfoList.get(i).getAlarmInfo()
									+",报警值"+acquisitionItemInfoList.get(i).getValue()
									+",限值"+acquisitionItemInfoList.get(i).getAlarmLimit()
									+",回差"+acquisitionItemInfoList.get(i).getHystersis()
									+",报警级别:"+alarmLevelName
									+";");
						}else{
							SMSContent.append(acquisitionItemInfoList.get(i).getAlarmInfo()+",报警级别:"+alarmLevelName);
						}
					}
					if(acquisitionItemInfoList.get(i).getIsSendMail()==1){
						isSendMail=true;
						if(acquisitionItemInfoList.get(i).getAlarmType()==3){
							EMailContent.append(acquisitionItemInfoList.get(i).getTitle()+":"+acquisitionItemInfoList.get(i).getAlarmInfo()+",报警级别:"+alarmLevelName);
						}else if(acquisitionItemInfoList.get(i).getAlarmType()==2){
							EMailContent.append(acquisitionItemInfoList.get(i).getTitle()+":"+acquisitionItemInfoList.get(i).getAlarmInfo()+",报警级别:"+alarmLevelName);
						}else if(acquisitionItemInfoList.get(i).getAlarmType()==1){
							EMailContent.append(acquisitionItemInfoList.get(i).getTitle()+acquisitionItemInfoList.get(i).getAlarmInfo()
									+",报警值"+acquisitionItemInfoList.get(i).getValue()
									+",限值"+acquisitionItemInfoList.get(i).getAlarmLimit()
									+",回差"+acquisitionItemInfoList.get(i).getHystersis()
									+",报警级别:"+alarmLevelName
									+";");
						}else{
							EMailContent.append(acquisitionItemInfoList.get(i).getAlarmInfo()+",报警级别:"+alarmLevelName);
						}
					}
				}
			}else{
				try{
					String keyIndex=deviceId+","+deviceType+","+(acquisitionItemInfoList.get(i).getColumn()+"_"+acquisitionItemInfoList.get(i).getBitIndex());
					boolean reset=false;
					Iterator<String> it = alarmInfoMap.keySet().iterator();
					while(it.hasNext()){
						if(it.next().indexOf(keyIndex)>=0){
							 reset=true;
							 it.remove();
							 break;
						 }
					}
				}catch(Exception e){
				}
			}
		}
		
		if(saveAcquisitionItemInfoList.size()>0){
			// ★ 1. 调用Dao执行入库，内部会将 alertId 回填到 saveAcquisitionItemInfoList 中的对象上
	        getBaseDao().saveAlarmInfo(deviceId,deviceType,acqTime,saveAcquisitionItemInfoList);
	        
	        // ★ 2. 将回填的 alertId 同步到内存中，并自动继承“已确认”状态（双重校验机制）
	        Map<Integer, DeviceAlarmInfo> deviceAlarmInfoMap = DeviceAlarmInfoMap.getDeviceAlarmInfoMap();
	        DeviceAlarmInfo deviceAlarmInfo = deviceAlarmInfoMap.get(deviceId);
	        if(deviceAlarmInfo != null && deviceAlarmInfo.getAlarmInfoMap() != null){
	            for(AcquisitionItemInfo info : saveAcquisitionItemInfoList){
	                String alarmKey = deviceId + "_" + info.getColumn();
	                if(StringManagerUtils.isNotNull(info.getBitIndex())){
	                    alarmKey += "_" + info.getBitIndex();
	                }
	                AlarmInfo memAlarmInfo = deviceAlarmInfo.getAlarmInfoMap().get(alarmKey);
	                
	                // 不仅要 Key 匹配上，还要二次校验报警信息是否完全一致（防止内存对象被同项的高报/低报覆盖）
	                // ★ isMatch 判断（null 安全 + 双值都匹配才算同一报警）
	                boolean isMatch = false;
	                if (memAlarmInfo != null && memAlarmInfo.getAlarmLevel() == info.getAlarmLevel()) {
	                    if (info.getAlarmType() == 2 || info.getAlarmType() == 5) {
	                        String memInfo = memAlarmInfo.getAlarmInfo() == null ? "" : memAlarmInfo.getAlarmInfo();
	                        String curInfo = info.getAlarmInfo() == null ? "" : info.getAlarmInfo();
	                        if (memInfo.equals(curInfo)) {
	                            isMatch = true;
	                        }
	                    } else {
	                        String memVal = memAlarmInfo.getValue() == null ? "" : memAlarmInfo.getValue();
	                        String curVal = info.getValue() == null ? "" : info.getValue();
	                        String memRaw = memAlarmInfo.getRawValue() == null ? "" : memAlarmInfo.getRawValue();
	                        String curRaw = info.getRawValue() == null ? "" : info.getRawValue();
	                        if (memVal.equals(curVal) && memRaw.equals(curRaw)) {
	                            isMatch = true;
	                        }
	                    }
	                }

	                if (isMatch && info.getAlertId() != null) {
	                    // 内存中“确实确认过”的判定：ackUser / ackIp / ackTime 三者都非空
	                    // 仅靠 alertId == null 不可靠：新建 AlarmInfo 时 alertId 默认也是 null
	                    boolean ackedInMemory = StringManagerUtils.isNotNull(memAlarmInfo.getAckUser())
	                            && StringManagerUtils.isNotNull(memAlarmInfo.getAckIp())
	                            && StringManagerUtils.isNotNull(memAlarmInfo.getAckTime());

	                    String inheritUser = null;
	                    String inheritIP = null;
	                    String inheritTime = null;

	                    if (ackedInMemory) {
	                        // 本轮报警周期内用户确认过 → 直接继承
	                        inheritUser = memAlarmInfo.getAckUser();
	                        inheritIP   = memAlarmInfo.getAckIp();
	                        inheritTime = memAlarmInfo.getAckTime();
	                    } else {
	                        // 内存里没确认过（系统重启、或新周期新对象），去历史表查“最近一条”同测点同报警特征记录
	                        // 注意：这里不能把 recoverytime is null 放进 where，
	                        // 否则会跳过最新已恢复记录、命中更古早的未恢复脏记录
	                        String prevAckSql = "select * from ( "
	                                          + "  select nvl(t.ack_status,0) as ack_status, t.ack_user, "
	                                          + "         to_char(t.ack_time,'yyyy-mm-dd hh24:mi:ss') as ack_time, "
	                                          + "         t.ack_ip, t.recoverytime, t.id "
	                                          + "  from tbl_alarminfo_hist t "
	                                          + "  where t.deviceid = " + deviceId
	                                          + "    and t.itemcode = '" + info.getColumn().replace("'", "''") + "'"
	                                          + "    and t.alarmlevel = " + info.getAlarmLevel()
	                                          + "    and t.alarmtype = " + info.getAlarmType();

	                        if (info.getAlarmType() == 2 || info.getAlarmType() == 5) {
	                            String alarmInfoVal = info.getAlarmInfo() == null ? "" : info.getAlarmInfo();
	                            if (StringManagerUtils.isNotNull(alarmInfoVal)) {
	                                prevAckSql += " and t.alarminfo = '" + alarmInfoVal.replace("'", "''") + "'";
	                            } else {
	                                prevAckSql += " and (t.alarminfo is null or t.alarminfo = '')";
	                            }
	                        } else {
	                        	String rawValue = info.getRawValue();
	                        	if (StringManagerUtils.isNotNull(rawValue)) {
	                        	    prevAckSql += " and t.alarmvalue = " + (StringManagerUtils.isNum(rawValue) ? rawValue : "'" + rawValue.replace("'", "''") + "'");
	                        	} else {
	                        	    prevAckSql += " and t.alarmvalue is null";
	                        	}
	                        }

	                        if (StringManagerUtils.isNotNull(info.getBitIndex())) {
	                            prevAckSql += " and t.bitindex = " + info.getBitIndex();
	                        } else {
	                            prevAckSql += " and t.bitindex is null";
	                        }

	                        prevAckSql += "    and t.id < " + info.getAlertId();
	                        prevAckSql += "  order by t.id desc ";   // 按 id 倒序取最近一条
	                        prevAckSql += ") where rownum = 1";

	                        List<?> prevList = getBaseDao().findCallSql(prevAckSql);
	                        if (prevList != null && !prevList.isEmpty()) {
	                            Object[] row = (Object[]) prevList.get(0);
	                            int prevAckStatus = StringManagerUtils.stringToInteger(row[0] + "");
	                            String prevUser = row[1] == null ? null : row[1].toString();
	                            String prevTime = row[2] == null ? null : row[2].toString();
	                            String prevIP   = row[3] == null ? null : row[3].toString();
	                            boolean prevRecovered = row[4] != null;

	                            // ★ 最近一条必须“已确认且未恢复”才继承；
	                            //   已恢复说明中间经历过正常状态，属于新报警周期，必须重新确认
	                            if (prevAckStatus == 1 && !prevRecovered
	                                    && StringManagerUtils.isNotNull(prevUser)
	                                    && StringManagerUtils.isNotNull(prevTime)) {
	                                inheritUser = prevUser;
	                                inheritIP   = prevIP;
	                                inheritTime = prevTime;
	                            }
	                        }
	                    }

	                    if (StringManagerUtils.isNotNull(inheritUser) && StringManagerUtils.isNotNull(inheritTime)) {
	                        String safeUser = inheritUser.replace("'", "''");
	                        String safeIP = (inheritIP != null && !inheritIP.trim().isEmpty())
	                                ? inheritIP.replace("'", "''") : "127.0.0.1";

	                        String updateHistAckSql = "update tbl_alarminfo_hist t "
	                                + " set t.ack_status = 1, "
	                                + "     t.ack_user   = '" + safeUser + "', "
	                                + "     t.ack_ip     = '" + safeIP + "', "
	                                + "     t.ack_time   = to_date('" + inheritTime + "','yyyy-mm-dd hh24:mi:ss') "
	                                + " where t.id = " + info.getAlertId();
	                        getBaseDao().updateOrDeleteBySql(updateHistAckSql);
	                    }
	                    // 不继承时：新插入的行本身就是未确认状态，无需 update；只把 alertId 回填到内存
	                    memAlarmInfo.setAlertId(info.getAlertId());
		                 
		                 // ★ 消警继承（与 ack 继承并列）
		                 int inheritSuppressStatus = 0;
		                 String inheritSuppressReason = null;
		                 String inheritSuppressUser = null;
		                 String inheritSuppressTime = null;
		                 String inheritSuppressIp = null;
		                 String inheritSuppressEndTime = null;
	
		                 // 内存优先
		                 if (memAlarmInfo.getSuppressStatus() == 2
		                     && StringManagerUtils.isNotNull(memAlarmInfo.getSuppressEndTime())
		                     && memAlarmInfo.getSuppressEndTime().compareTo(acqTime) > 0) {
		                     inheritSuppressStatus = 2;
		                     inheritSuppressReason = memAlarmInfo.getSuppressReason();
		                     inheritSuppressUser = memAlarmInfo.getSuppressUser();
		                     inheritSuppressTime = memAlarmInfo.getSuppressTime();
		                     inheritSuppressIp = memAlarmInfo.getSuppressIp();
		                     inheritSuppressEndTime = memAlarmInfo.getSuppressEndTime();
		                 } else {
		                     // 历史表最近一条（id < 新 alertId，order by id desc）
		                     String prevSuppressSql = "select * from ( "
		                         + "  select nvl(t.suppress_status,0) as suppress_status, "
		                         + "         t.suppress_reason, t.suppress_user, "
		                         + "         to_char(t.suppress_time,'yyyy-mm-dd hh24:mi:ss') as suppress_time, "
		                         + "         t.suppress_ip, "
		                         + "         to_char(t.suppress_end_time,'yyyy-mm-dd hh24:mi:ss') as suppress_end_time, "
		                         + "         t.recoverytime, t.id "
		                         + "  from tbl_alarminfo_hist t "
		                         + "  where t.deviceid = " + deviceId
		                         + "    and t.itemcode = '" + info.getColumn().replace("'", "''") + "'"
		                         + "    and t.alarmlevel = " + info.getAlarmLevel()
		                         + "    and t.alarmtype = " + info.getAlarmType();
		                     if (info.getAlarmType() == 2 || info.getAlarmType() == 5) {
		                         String ai = info.getAlarmInfo() == null ? "" : info.getAlarmInfo();
		                         if (StringManagerUtils.isNotNull(ai)) {
		                             prevSuppressSql += " and t.alarminfo = '" + ai.replace("'", "''") + "'";
		                         } else {
		                             prevSuppressSql += " and (t.alarminfo is null or t.alarminfo = '')";
		                         }
		                     } else {
		                         String rv = info.getRawValue();
		                         if (StringManagerUtils.isNotNull(rv)) {
		                             prevSuppressSql += " and t.alarmvalue = " 
		                                 + (StringManagerUtils.isNum(rv) ? rv : "'" + rv.replace("'", "''") + "'");
		                         } else {
		                             prevSuppressSql += " and t.alarmvalue is null";
		                         }
		                     }
		                     if (StringManagerUtils.isNotNull(info.getBitIndex())) {
		                         prevSuppressSql += " and t.bitindex = " + info.getBitIndex();
		                     } else {
		                         prevSuppressSql += " and t.bitindex is null";
		                     }
		                     prevSuppressSql += "    and t.id < " + info.getAlertId();
		                     prevSuppressSql += "  order by t.id desc ";
		                     prevSuppressSql += ") where rownum = 1";
	
		                     List<?> prevSuppressList = getBaseDao().findCallSql(prevSuppressSql);
		                     if (prevSuppressList != null && !prevSuppressList.isEmpty()) {
		                         Object[] row = (Object[]) prevSuppressList.get(0);
		                         int prevStatus = StringManagerUtils.stringToInteger(row[0] + "");
		                         String prevEndTime = row[5] == null ? null : row[5].toString();
		                         boolean prevRecovered = row[6] != null;
		                         if (prevStatus == 2 && !prevRecovered 
		                             && StringManagerUtils.isNotNull(prevEndTime)
		                             && prevEndTime.compareTo(acqTime) > 0) {
		                             inheritSuppressStatus = 2;
		                             inheritSuppressReason = row[1] == null ? null : row[1].toString();
		                             inheritSuppressUser = row[2] == null ? null : row[2].toString();
		                             inheritSuppressTime = row[3] == null ? null : row[3].toString();
		                             inheritSuppressIp = row[4] == null ? null : row[4].toString();
		                             inheritSuppressEndTime = prevEndTime;
		                         }
		                     }
		                 }
	
		                 //继承成功 → update 本次新插入的 hist 行
		                 if (inheritSuppressStatus == 2) {
		                     String safeReason = inheritSuppressReason == null ? "" : inheritSuppressReason.replace("'", "''");
		                     String safeUser = inheritSuppressUser == null ? "" : inheritSuppressUser.replace("'", "''");
		                     String safeIp = inheritSuppressIp == null ? "" : inheritSuppressIp.replace("'", "''");
		                     String updateHistSuppress = "update tbl_alarminfo_hist t set "
		                         + " t.suppress_status = 2, "
		                         + " t.suppress_reason = '" + safeReason + "', "
		                         + " t.suppress_user = '" + safeUser + "', "
		                         + " t.suppress_time = to_date('" + inheritSuppressTime + "','yyyy-mm-dd hh24:mi:ss'), "
		                         + " t.suppress_ip = '" + safeIp + "', "
		                         + " t.suppress_end_time = to_date('" + inheritSuppressEndTime + "','yyyy-mm-dd hh24:mi:ss') "
		                         + " where t.id = " + info.getAlertId();
		                     getBaseDao().updateOrDeleteBySql(updateHistSuppress);
	
		                     // 同步内存
		                     memAlarmInfo.setSuppressStatus(2);
		                     memAlarmInfo.setSuppressReason(inheritSuppressReason);
		                     memAlarmInfo.setSuppressUser(inheritSuppressUser);
		                     memAlarmInfo.setSuppressTime(inheritSuppressTime);
		                     memAlarmInfo.setSuppressIp(inheritSuppressIp);
		                     memAlarmInfo.setSuppressEndTime(inheritSuppressEndTime);
		                 }
	                    
	                    
	                }
	            }
	        }
		}
		
		if(isSendSMS || isSendMail){
			sendAlarmSMS(deviceName,deviceType,deviceTypeName,isSendSMS,isSendMail,SMSContent.toString(),EMailContent.toString());
		}
	}
	
	public void sendAlarmSMS(String deviceName,String deviceType,String deviceTypeName,boolean isSendSMS,boolean isSendMail,String SMSContent,String EMailContent) throws SQLException{
		String SMSUrl=Config.getInstance().configFile.getAd().getRw().getWriteSMS();
		String deviceTableName="tbl_device";
		
		String userSql="select u.user_id,u.user_phone,u.user_receivesms,u.user_in_email,u.user_receivemail "
				+ " from tbl_user u,tbl_role r "
				+ " where u.user_enable=1 and u.user_type=r.role_id "
				+ " and ("
				+ "	u.user_orgid in ("
				+ "		select org_id from tbl_org t "
				+ "		start with org_id=( select t2.orgid from "+deviceTableName+" t2 where t2.deviceName='"+deviceName+"' and t2.devicetype="+deviceType+" ) "
				+ "		connect by prior  org_parent=org_id"
				+ " ) or u.user_orgid=0"
				+ " )";
		List<?> list = this.findCallSql(userSql);
		List<String> receivingEMailAccount=new ArrayList<String>();
		for(int i=0;i<list.size();i++){
			Object[] obj=(Object[]) list.get(i);
			if(isSendSMS&&"1".equalsIgnoreCase(obj[2]+"") && StringManagerUtils.isNotNull(obj[1]+"") && StringManagerUtils.isPhoneLegal(obj[1]+"")){
				StringBuffer sendContent = new StringBuffer();
				sendContent.append("{\"Mobile\":\""+obj[1]+"\",\"Value\":\""+SMSContent+"\"}");
				StringManagerUtils.sendPostMethod(SMSUrl, sendContent.toString(), "utf-8",0,0);
			}
			if("1".equalsIgnoreCase(obj[4]+"") && StringManagerUtils.isNotNull(obj[3]+"") && StringManagerUtils.isMailLegal(obj[3]+"")){
				receivingEMailAccount.add(obj[3]+"");
			}
		}
		if(isSendMail&&receivingEMailAccount.size()>0){
			StringManagerUtils.sendEMail(deviceTypeName+deviceName+"报警", EMailContent, receivingEMailAccount);
		}
	}
	
	public String getObjectToSRPCalculateRequestData(Object[] object) throws SQLException, IOException, ParseException{
		Gson gson = new Gson();
		java.lang.reflect.Type type=null;
		String result="";
		try{
			String productionData=object[10].toString();
			
			type = new TypeToken<SRPCalculateRequestData>() {}.getType();
			SRPCalculateRequestData calculateRequestData=gson.fromJson(productionData, type);
			if(calculateRequestData==null){
				calculateRequestData=new SRPCalculateRequestData();
				calculateRequestData.init();
			}
			
			calculateRequestData.setWellName(object[0]+"");
			calculateRequestData.setScene(object[1]+"");

			//功图数据
			calculateRequestData.setFESDiagram(new SRPCalculateRequestData.FESDiagram());
	        calculateRequestData.getFESDiagram().setAcqTime(object[2]+"");
	        calculateRequestData.getFESDiagram().setSrc(StringManagerUtils.stringToInteger(object[3]+""));
	        calculateRequestData.getFESDiagram().setStroke(StringManagerUtils.stringToFloat(object[4]+""));
	        calculateRequestData.getFESDiagram().setSPM(StringManagerUtils.stringToFloat(object[5]+""));
			
	        List<Float> F=new ArrayList<Float>();
	        List<Float> S=new ArrayList<Float>();
	        List<Float> Watt=new ArrayList<Float>();
	        List<Float> I=new ArrayList<Float>();
	        
	        int count =Integer.MAX_VALUE;
	        
	        SerializableClobProxy proxy=null;
	        CLOB realClob =null;
	        String clobStr="";
	        String[] curveData=null;
	        if(object[6]!=null){//位移曲线
	        	proxy = (SerializableClobProxy)Proxy.getInvocationHandler(object[6]);
				realClob = (CLOB) proxy.getWrappedClob();
				clobStr=StringManagerUtils.CLOBtoString(realClob);
				curveData=clobStr.split(",");
				for(int i=0;i<curveData.length && i<count;i++){
					S.add(StringManagerUtils.stringToFloat(curveData[i]));
				}
	        }
	        if(object[7]!=null){//载荷曲线
	        	proxy = (SerializableClobProxy)Proxy.getInvocationHandler(object[7]);
				realClob = (CLOB) proxy.getWrappedClob();
				clobStr=StringManagerUtils.CLOBtoString(realClob);
				curveData=clobStr.split(",");
				for(int i=0;i<curveData.length && i<count;i++){
					F.add(StringManagerUtils.stringToFloat(curveData[i]));
				}
	        }
	        if(object[8]!=null){//功率曲线
	        	proxy = (SerializableClobProxy)Proxy.getInvocationHandler(object[8]);
				realClob = (CLOB) proxy.getWrappedClob();
				clobStr=StringManagerUtils.CLOBtoString(realClob);
				if(StringManagerUtils.isNotNull(clobStr)){
					curveData=clobStr.split(",");
					for(int i=0;i<curveData.length && i<count;i++){
						Watt.add(StringManagerUtils.stringToFloat(curveData[i]));
					}
				}
	        }
	        if(object[9]!=null){//电流曲线
	        	proxy = (SerializableClobProxy)Proxy.getInvocationHandler(object[9]);
				realClob = (CLOB) proxy.getWrappedClob();
				clobStr=StringManagerUtils.CLOBtoString(realClob);
				if(StringManagerUtils.isNotNull(clobStr)){
					curveData=clobStr.split(",");
					for(int i=0;i<curveData.length && i<count;i++){
						I.add(StringManagerUtils.stringToFloat(curveData[i]));
					}
				}
	        }
	        calculateRequestData.getFESDiagram().setF(F);
	        calculateRequestData.getFESDiagram().setS(S);
	        calculateRequestData.getFESDiagram().setWatt(Watt);
	        calculateRequestData.getFESDiagram().setI(I);
	        
	        result=calculateRequestData.toString();
	        
		}catch(Exception e){
			e.printStackTrace();
			return "";
		}
		return result;
	}
	
	public String getObjectToRPMCalculateRequestData(Object[] object) throws SQLException, IOException, ParseException{
		Gson gson = new Gson();
		java.lang.reflect.Type type=null;
		String result="";
		try{
			String productionData=object[4].toString();
			type = new TypeToken<PCPCalculateRequestData>() {}.getType();
			PCPCalculateRequestData calculateRequestData=gson.fromJson(productionData, type);
			if(calculateRequestData==null){
				calculateRequestData=new PCPCalculateRequestData();
				calculateRequestData.init();
			}
			calculateRequestData.setWellName(object[0]+"");
			calculateRequestData.setScene(object[1]+"");
			
			
			calculateRequestData.setAcqTime(object[2]+"");
			calculateRequestData.setRPM(StringManagerUtils.stringToFloat(object[3]+""));
			
			result=calculateRequestData.toString();
		}catch(Exception e){
			e.printStackTrace();
			return "";
		}
		return result;
	}
	
	public void AcquisitionDataDailyCalculation(String tatalDate,String deviceIdStr) throws ParseException{
		String date="";
		if(!StringManagerUtils.isNotNull(tatalDate)){
			date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(StringManagerUtils.getCurrentTime("yyyy-MM-dd")),-1);
		}else{
			date=tatalDate;
		}
		int offsetHour=Config.getInstance().configFile.getAp().getReport().getOffsetHour();
		String statusSql="select t2.id, t2.devicename,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,"
				+ "t.commstatus,t.commtimeefficiency,t.commtime,t.commrange,"
				+ "t.runstatus,t.runtimeefficiency,t.runtime,t.runrange "
				+ " from tbl_acqdata_hist t,tbl_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t.acqTime=( select max(t3.acqTime) from tbl_acqdata_hist t3 where t3.deviceId=t.deviceId and t3.checksign=1 and t3.acqTime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and  to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 )";
		if(StringManagerUtils.isNotNull(deviceIdStr)){
			statusSql+=" and t2.id in("+deviceIdStr+")";
		}
		statusSql+=" order by t2.id";
		List<?> statusQueryList = findCallSql(statusSql);
		for (int i=0;i<statusQueryList.size();i++) {
			Object[] obj=(Object[]) statusQueryList.get(i);
			String deviceId=obj[0]+"";
			String deviceName=obj[1]+"";
			 
			int commStatus=0;
			float commTime=0;
			float commTimeEfficiency=0;
			String commRange="";
			int runStatus=0;
			float runTime=0;
			float runTimeEfficiency=0;
			String runRange="";
			 
			try{
				TimeEffResponseData timeEffResponseData=null;
				CommResponseData commResponseData=null;

				if(obj[3]!=null&&StringManagerUtils.stringToInteger(obj[3]+"")>=1){
					commStatus=StringManagerUtils.stringToInteger(obj[3]+"");
				}
				String commTotalRequestData="{"
						+ "\"AKString\":\"\","
						+ "\"WellName\":\""+deviceName+"\","
						+ "\"OffsetHour\":"+offsetHour+","
						+ "\"Last\":{"
						+ "\"AcqTime\": \""+obj[2]+"\","
						+ "\"CommStatus\": "+(commStatus>=1)+","
						+ "\"CommEfficiency\": {"
						+ "\"Efficiency\": "+obj[4]+","
						+ "\"Time\": "+obj[5]+","
						+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(obj[6]))+""
						+ "}"
						+ "},"
						+ "\"Current\": {"
						+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
						+ "\"CommStatus\":true"
						+ "}"
						+ "}";
				commResponseData=CalculateUtils.commCalculate(commTotalRequestData);
				if(commResponseData!=null&&commResponseData.getResultStatus()==1&&commResponseData.getDaily().getCommEfficiency().getRange()!=null&&commResponseData.getDaily().getCommEfficiency().getRange().size()>0){
					commTime=commResponseData.getDaily().getCommEfficiency().getTime();
					commTimeEfficiency=commResponseData.getDaily().getCommEfficiency().getEfficiency();
					commRange=commResponseData.getDaily().getCommEfficiency().getRangeString();
				}
				
				
				if(obj[7]!=null&&StringManagerUtils.stringToInteger(obj[7]+"")>=1){
					runStatus=StringManagerUtils.stringToInteger(obj[7]+"");
				}
				String runTotalRequestData="{"
						+ "\"AKString\":\"\","
						+ "\"WellName\":\""+deviceName+"\","
						+ "\"OffsetHour\":"+offsetHour+","
						+ "\"Last\":{"
						+ "\"AcqTime\": \""+obj[2]+"\","
						+ "\"RunStatus\": "+(runStatus>=1)+","
						+ "\"RunEfficiency\": {"
						+ "\"Efficiency\": "+obj[8]+","
						+ "\"Time\": "+obj[9]+","
						+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(obj[10]))+""
						+ "}"
						+ "},"
						+ "\"Current\": {"
						+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
						+ "\"RunStatus\":true"
						+ "}"
						+ "}";
				timeEffResponseData=CalculateUtils.runCalculate(runTotalRequestData);
				if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1&&timeEffResponseData.getDaily().getRunEfficiency().getRange()!=null&&timeEffResponseData.getDaily().getRunEfficiency().getRange().size()>0){
					runTime=timeEffResponseData.getDaily().getRunEfficiency().getTime();
					runTimeEfficiency=timeEffResponseData.getDaily().getRunEfficiency().getEfficiency();
					runRange=timeEffResponseData.getDaily().getRunEfficiency().getRangeString();
				}
				
				String updatesql="update tbl_dailycalculationdata t set t.commStatus="+commStatus+",t.commTime="+commTime+",t.commTimeEfficiency="+commTimeEfficiency+","
				 		+ " t.runStatus="+runStatus+",t.runTime="+runTime+",t.runTimeEfficiency="+runTimeEfficiency+","
				 		+ " t.commRange=?,"
				 		+ " t.runRange=?"
				 		+ " where t.deviceid="+deviceId+" and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
				 List<String> totalDataClobCont=new ArrayList<String>();
				 totalDataClobCont.add(commRange);
				 totalDataClobCont.add(runRange);
				 try {
					 OracleJdbcUtis.executeSqlUpdateClob(updatesql, totalDataClobCont);
				 } catch (SQLException e) {
					e.printStackTrace();
				 }
			}catch(Exception e){
				 e.printStackTrace();
			}
		}
	}
	
	public void AcquisitionDataDailyCalculation2(String tatalDate,String deviceIdStr) throws ParseException{
		String date="";
		Gson gson = new Gson();
		java.lang.reflect.Type type=null;
		Map<String,DataMapping> loadProtocolMappingColumnMap=MemoryDataManagerTask.getProtocolMappingColumn();
		if(!StringManagerUtils.isNotNull(tatalDate)){
			date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(StringManagerUtils.getCurrentTime("yyyy-MM-dd")),-1);
		}else{
			date=tatalDate;
		}
		int offsetHour=Config.getInstance().configFile.getAp().getReport().getOffsetHour();
		
		
		String wellSql="select t.id,t.devicename from tbl_device t where 1=1";
		
		String commStatusSql="select t2.id, t2.devicename,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,"
				+ "t.commstatus,t.commtimeefficiency,t.commtime,t.commrange"
				+ " from tbl_acqdata_hist t,tbl_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t.acqTime=( select max(t3.acqTime) from tbl_acqdata_hist t3 where t3.deviceId=t.deviceId and t3.checksign=1 and t3.acqTime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and  to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 )";
		String runStatusSql="select t2.id, t2.devicename,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,"
				+ "t.runstatus,t.runtimeefficiency,t.runtime,t.runrange "
				+ " from tbl_acqdata_hist t,tbl_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t.acqTime=( select max(t3.acqTime) from tbl_acqdata_hist t3 where t3.deviceId=t.deviceId and t3.commstatus=1 and t3.checksign=1 and t3.acqTime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and  to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 )";
		String totalStatusSql="select t2.id,t.commstatus,t.commtime,t.commtimeefficiency,t.commrange,t.runstatus,t.runtime,t.runtimeefficiency,t.runrange "
				+ " from tbl_dailycalculationdata t,tbl_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
		if(StringManagerUtils.isNotNull(deviceIdStr)){
			wellSql+=" and t.id in ("+deviceIdStr+")";
			commStatusSql+=" and t2.id in("+deviceIdStr+")";
			runStatusSql+=" and t2.id in("+deviceIdStr+")";
			totalStatusSql+=" and t2.id in ("+deviceIdStr+")";
		}
		wellSql+=" order by t.id";
		commStatusSql+=" order by t2.id";
		runStatusSql+=" order by t2.id";
		totalStatusSql+=" order by t2.id";
		List<?> statusList=null;
		
		List<?> commStatusQueryList=null;
		List<?> runStatusQueryList=null;
		
		if(!StringManagerUtils.isNotNull(tatalDate)){//如果是跨天汇总
			commStatusQueryList = findCallSql(commStatusSql);
			runStatusQueryList = findCallSql(runStatusSql);
		}else{
			statusList = findCallSql(totalStatusSql);
		}
		

		CommResponseData.Range dateTimeRange= StringManagerUtils.getTimeRange(date,Config.getInstance().configFile.getAp().getReport().getOffsetHour());
		
		

		String sql="select t.deviceId,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,t.acqdata";
		
		String newestDailyTotalDataSql="select t.id,t.deviceid,t.acqtime,t.itemcolumn,t.itemname,t.totalvalue,t.todayvalue "
				+ " from tbl_dailytotalcalculate_hist t,"
				+ " (select deviceid,max(acqtime) as acqtime,itemcolumn  "
				+ "  from tbl_dailytotalcalculate_hist "
				+ "  where acqtime between to_date('"+dateTimeRange.getStartTime()+"','yyyy-mm-dd hh24:mi:ss') and to_date('"+dateTimeRange.getEndTime()+"','yyyy-mm-dd hh24:mi:ss') "
				+ "  group by deviceid,itemcolumn) v "
				+ " where t.deviceid=v.deviceid and t.acqtime=v.acqtime and t.itemcolumn=v.itemcolumn"
				+ " and t.acqtime between to_date('"+dateTimeRange.getStartTime()+"','yyyy-mm-dd hh24:mi:ss') and to_date('"+dateTimeRange.getEndTime()+"','yyyy-mm-dd hh24:mi:ss') ";
		
		
		
		sql+=" from tbl_acqdata_hist t "
			+ " where t.acqtime between to_date('"+dateTimeRange.getStartTime()+"','yyyy-mm-dd hh24:mi:ss') and to_date('"+dateTimeRange.getEndTime()+"','yyyy-mm-dd hh24:mi:ss') "
			+ " and t.checksign=1";
		if(StringManagerUtils.isNotNull(deviceIdStr)){
			sql+=" and t.deviceId="+deviceIdStr;
			newestDailyTotalDataSql+=" and t.deviceid="+deviceIdStr;
		}
		
		sql+="order by t.deviceid,t.acqTime";
		newestDailyTotalDataSql+=" order by t.deviceid";
		
		List<?> totalList=findCallSql(sql);
		List<?> newestDailyTotalDataList=findCallSql(newestDailyTotalDataSql);
		
		Map< Integer,Map<String,List<KeyValue>> > acqDataMap=new LinkedHashMap<>();
		
		for(int i=0;i<totalList.size();i++){
			Object[] obj=(Object[]) totalList.get(i);
			int deviceId=StringManagerUtils.stringToInteger(obj[0]+"");
			String acqTime=obj[1]+"";
			String acqData=StringManagerUtils.CLOBObjectToString(obj[2]);
			
			type = new TypeToken<List<KeyValue>>() {}.getType();
			List<KeyValue> acqDataList=gson.fromJson(acqData, type);
			
			if(acqDataMap.containsKey(deviceId)){
				Map<String,List<KeyValue>> deviceAcqDataMap=acqDataMap.get(deviceId);
				deviceAcqDataMap.put(acqTime, acqDataList);
				acqDataMap.put(deviceId, deviceAcqDataMap);
			}else{
				Map<String,List<KeyValue>> deviceAcqDataMap=new LinkedHashMap<>();
				deviceAcqDataMap.put(acqTime, acqDataList);
				acqDataMap.put(deviceId, deviceAcqDataMap);
			}
		}
		
		Iterator<Map.Entry< Integer,Map<String,List<KeyValue>> >> iterator = acqDataMap.entrySet().iterator();
		while (iterator.hasNext()) {
			 Map.Entry< Integer,Map<String,List<KeyValue>> > entry = iterator.next();
			 int deviceId = entry.getKey();
			 
			 DeviceInfo deviceInfo=MemoryDataManagerTask.getDeviceInfo(deviceId+"");
			 AcqInstanceOwnItem acqInstanceOwnItem=null;
			 ModbusProtocolConfig.Protocol protocol=null;
			 if(deviceInfo!=null){
				 acqInstanceOwnItem=MemoryDataManagerTask.getAcqInstanceOwnItemByCode(deviceInfo.getInstanceCode());
				 if(acqInstanceOwnItem!=null){
					 protocol=MemoryDataManagerTask.getProtocolByCode(acqInstanceOwnItem.getProtocolCode());
				 }
			 }
			 
			 
			 
			 Map<String,List<KeyValue>> deviceAcqDataMap = entry.getValue();
			 List<KeyValue> deviceTotalDataList=new ArrayList<>();
			 Map<String,List<String>> itemDataMap=new LinkedHashMap<>();
			 
			 int commStatus=0;
			 float commTime=0;
			 float commTimeEfficiency=0;
			 String commRange="";
			 int runStatus=0;
			 float runTime=0;
			 float runTimeEfficiency=0;
			 String runRange="";
			 
			 try{
				 TimeEffResponseData timeEffResponseData=null;
				 CommResponseData commResponseData=null;
				 if(!StringManagerUtils.isNotNull(tatalDate)){//如果是跨天汇总
						for(int j=0;j<commStatusQueryList.size();j++){
							Object[] commStatusObj=(Object[]) commStatusQueryList.get(j);
							if((deviceId+"").equals(commStatusObj[0].toString())){
								if(commStatusObj[3]!=null&&StringManagerUtils.stringToInteger(commStatusObj[3]+"")>=1){
									commStatus=StringManagerUtils.stringToInteger(commStatusObj[3]+"");
								}
								String commTotalRequestData="{"
										+ "\"AKString\":\"\","
										+ "\"WellName\":\""+deviceIdStr+"\","
										+ "\"OffsetHour\":"+offsetHour+","
										+ "\"Last\":{"
										+ "\"AcqTime\": \""+commStatusObj[2]+"\","
										+ "\"CommStatus\": "+(commStatus>=1)+","
										+ "\"CommEfficiency\": {"
										+ "\"Efficiency\": "+commStatusObj[4]+","
										+ "\"Time\": "+commStatusObj[5]+","
										+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(commStatusObj[6]))+""
										+ "}"
										+ "},"
										+ "\"Current\": {"
										+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
										+ "\"CommStatus\":true"
										+ "}"
										+ "}";
								commResponseData=CalculateUtils.commCalculate(commTotalRequestData);
								if(commResponseData!=null&&commResponseData.getResultStatus()==1&&commResponseData.getDaily().getCommEfficiency().getRange()!=null&&commResponseData.getDaily().getCommEfficiency().getRange().size()>0){
									commTime=commResponseData.getDaily().getCommEfficiency().getTime();
									commTimeEfficiency=commResponseData.getDaily().getCommEfficiency().getEfficiency();
									commRange=commResponseData.getDaily().getCommEfficiency().getRangeString();
								}
								break;
							}
						}
						
						for(int j=0;j<runStatusQueryList.size();j++){
							Object[] runStatusObj=(Object[]) runStatusQueryList.get(j);
							if(deviceIdStr.equals(runStatusObj[0].toString())){		
								if(runStatusObj[3]!=null&&StringManagerUtils.stringToInteger(runStatusObj[3]+"")>=1){
									runStatus=StringManagerUtils.stringToInteger(runStatusObj[3]+"");
								}
								String runTotalRequestData="{"
										+ "\"AKString\":\"\","
										+ "\"WellName\":\""+deviceIdStr+"\","
										+ "\"OffsetHour\":"+offsetHour+","
										+ "\"Last\":{"
										+ "\"AcqTime\": \""+runStatusObj[2]+"\","
										+ "\"RunStatus\": "+(runStatus>=1)+","
										+ "\"RunEfficiency\": {"
										+ "\"Efficiency\": "+runStatusObj[4]+","
										+ "\"Time\": "+runStatusObj[5]+","
										+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(runStatusObj[6]))+""
										+ "}"
										+ "},"
										+ "\"Current\": {"
										+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
										+ "\"RunStatus\":true"
										+ "}"
										+ "}";
								timeEffResponseData=CalculateUtils.runCalculate(runTotalRequestData);
								if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1&&timeEffResponseData.getDaily().getRunEfficiency().getRange()!=null&&timeEffResponseData.getDaily().getRunEfficiency().getRange().size()>0){
									runTime=timeEffResponseData.getDaily().getRunEfficiency().getTime();
									runTimeEfficiency=timeEffResponseData.getDaily().getRunEfficiency().getEfficiency();
									runRange=timeEffResponseData.getDaily().getRunEfficiency().getRangeString();
								}
								break;
							}
						}
					}else{
						for(int j=0;j<statusList.size();j++){
							Object[] statusObj=(Object[]) statusList.get(j);
							if(deviceIdStr.equals(statusObj[0].toString())){
								commStatus=StringManagerUtils.stringToInteger(statusObj[1]+"");
								commTime=StringManagerUtils.stringToFloat(statusObj[2]+"");
								commTimeEfficiency=StringManagerUtils.stringToFloat(statusObj[3]+"");
								commRange=StringManagerUtils.CLOBObjectToString(statusObj[4]);
								
								runStatus=StringManagerUtils.stringToInteger(statusObj[5]+"");
								runTime=StringManagerUtils.stringToFloat(statusObj[6]+"");
								runTimeEfficiency=StringManagerUtils.stringToFloat(statusObj[7]+"");
								runRange=StringManagerUtils.CLOBObjectToString(statusObj[8]);
								break;
							}
						}
					}
			 }catch(Exception e){
				 e.printStackTrace();
			 }
			 
			 
			 Iterator<Map.Entry<String,List<KeyValue>>> deviceAcqDataIterator = deviceAcqDataMap.entrySet().iterator();
			 while (deviceAcqDataIterator.hasNext()) {
				 Map.Entry<String,List<KeyValue>> deviceAcqDataEntry = deviceAcqDataIterator.next();
				 String acqTime=deviceAcqDataEntry.getKey();
				 List<KeyValue> deviceAcqDataList=deviceAcqDataEntry.getValue();
				 
				 if(deviceAcqDataList!=null){
					 for(KeyValue keyValue:deviceAcqDataList){
						 if(itemDataMap.containsKey(keyValue.getKey())){
							 List<String> itemDataList=itemDataMap.get(keyValue.getKey());
							 itemDataList.add(keyValue.getValue());
							 itemDataMap.put(keyValue.getKey(), itemDataList);
						 }else{
							 List<String> itemDataList=new ArrayList<>();
							 itemDataList.add(keyValue.getValue());
							 itemDataMap.put(keyValue.getKey(), itemDataList);
						 }
					 }
				 }
			 }
			 
			 if(itemDataMap.size()>0){
				 Iterator<Map.Entry<String,List<String>>> itemDataMapIterator = itemDataMap.entrySet().iterator();
				 while (itemDataMapIterator.hasNext()) {
					 Map.Entry<String,List<String>> itemDataEntry = itemDataMapIterator.next();
					 String itemCode=itemDataEntry.getKey();
					 
					 ModbusProtocolConfig.Items item=null;
					 DataMapping dataMapping=null;
					 if(loadProtocolMappingColumnMap!=null){
						 dataMapping=loadProtocolMappingColumnMap.get(itemCode);
						 if(dataMapping!=null){
							 item=MemoryDataManagerTask.getProtocolItem(protocol,  dataMapping.getName());
						 }
					 }
					 
					 List<String> itemDataList=itemDataEntry.getValue();
					 String maxValue=" ",minValue=" ",avgValue=" ",newestValue=" ",oldestValue=" ",dailyTotalValue=" ";
					 String tatalValue="";
					 
					 if(itemDataList!=null && itemDataList.size()>0 ){
						 oldestValue=itemDataList.get(0);
						 newestValue=itemDataList.get(itemDataList.size()-1);
						 
						 maxValue=itemDataList.get(0);
						 minValue=itemDataList.get(0);
						 
						 float sumValue=0;
						 int count=0;
						 for(String itemDataStr:itemDataList){
							 if(StringManagerUtils.isNotNull(itemDataStr)){
								 float itemData=StringManagerUtils.stringToFloat(itemDataStr);
								 sumValue+=itemData;
								 count++;
								 if(StringManagerUtils.stringToFloat(maxValue)<itemData){
									 maxValue=itemDataStr;
								 }
								 if(StringManagerUtils.stringToFloat(minValue)>itemData){
									 minValue=itemDataStr;
								 }
							 }
						 }
						 if(count>0){
							 avgValue=StringManagerUtils.stringToFloat((sumValue/count)+"",3)+"";
						 }
					 }
					 
					 
					 String totalColumn=(itemCode+"_total").toUpperCase();
					 for(Object newestDailyTotalData:newestDailyTotalDataList){
						 Object[] newestDailyTotalDataObj = (Object[])newestDailyTotalData;
						 if(deviceId==StringManagerUtils.stringToInteger(newestDailyTotalDataObj[1]+"") && totalColumn.equalsIgnoreCase(newestDailyTotalDataObj[3]+"")){
							dailyTotalValue=newestDailyTotalDataObj[6]+"";
							break;
						}
					}
					 
					if(item!=null && item.getQuantity()==1 
								&& ("int".equalsIgnoreCase(item.getIFDataType()) || "float".equalsIgnoreCase(item.getIFDataType()) || "float32".equalsIgnoreCase(item.getIFDataType()) || "float64".equalsIgnoreCase(item.getIFDataType())  )
								){
						tatalValue=(maxValue+";"+minValue+";"+avgValue+";"+oldestValue+";"+newestValue+";"+dailyTotalValue).replaceAll("null", "");
					}else{
						tatalValue=newestValue;
					}
					 
					KeyValue keyValue=new KeyValue(itemCode,tatalValue);
					deviceTotalDataList.add(keyValue);
				}
			 }
			 
			 String updatesql="update tbl_dailycalculationdata t set t.commStatus="+commStatus+",t.commTime="+commTime+",t.commTimeEfficiency="+commTimeEfficiency+","
			 		+ " t.runStatus="+runStatus+",t.runTime="+runTime+",t.runTimeEfficiency="+runTimeEfficiency+","
			 		+ " t.commRange=?,"
			 		+ " t.runRange=?,"
			 		+ " t.calData=?  where t.deviceid="+deviceId+" and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
			 List<String> totalDataClobCont=new ArrayList<String>();
			 totalDataClobCont.add(commRange);
			 totalDataClobCont.add(runRange);
			 totalDataClobCont.add(new Gson().toJson(deviceTotalDataList));
			 try {
				OracleJdbcUtis.executeSqlUpdateClob(updatesql, totalDataClobCont);
			} catch (SQLException e) {
				e.printStackTrace();
			}
		}
	
	}
	
	public List<String> getFSDiagramDailyCalculationRequestData(String tatalDate,String deviceIds) throws ParseException{
		String date="";
		Gson gson = new Gson();
		java.lang.reflect.Type type=null;
		if(!StringManagerUtils.isNotNull(tatalDate)){
			date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(StringManagerUtils.getCurrentTime("yyyy-MM-dd")),-1);
		}else{
			date=tatalDate;
		}
		int offsetHour=Config.getInstance().configFile.getAp().getReport().getOffsetHour();
		
		StringBuffer dataSbf=null;
		List<String> requestDataList=new ArrayList<String>();
		String sql="select t.id,t.devicename from viw_device t where t.calculatetype=1";
		String fesDiagramSql="select t2.id, to_char(t.fesdiagramacqtime,'yyyy-mm-dd hh24:mi:ss'),t.resultcode,"
				+ "t.stroke,t.spm,t.fmax,t.fmin,t.fullnesscoefficient,"
				+ "t.theoreticalproduction,t.liquidvolumetricproduction,t.oilvolumetricproduction,t.watervolumetricproduction,"
				+ "t.liquidweightproduction,t.oilweightproduction,t.waterweightproduction,"
				+ "t.productiondata,"
				+ "t.pumpeff,t.pumpeff1,t.pumpeff2,t.pumpeff3,t.pumpeff4,"
				+ "t.wattdegreebalance,t.idegreebalance,t.deltaradius,"
				+ "t.surfacesystemefficiency,t.welldownsystemefficiency,t.systemefficiency,t.energyper100mlift,"
				+ "t.calcProducingfluidLevel,t.levelDifferenceValue,"
				+ "t.submergence,"
				+ "t.rpm "
				+ " from tbl_srpacqdata_hist t,viw_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t2.calculateType=1"
				+ " and t.fesdiagramacqtime between to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24 and to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 "
				+ " and t.resultstatus=1 ";
		String commStatusSql="select t2.id, t2.devicename,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,"
				+ "t.commstatus,t.commtimeefficiency,t.commtime,t.commrange"
				+ " from tbl_srpacqdata_hist t,viw_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t2.calculateType=1"
				+ " and t.acqTime=( select max(t3.acqTime) from tbl_srpacqdata_hist t3 where t3.deviceId=t.deviceId and t3.acqTime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and  to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 )";
		String runStatusSql="select t2.id, t2.devicename,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,"
				+ "t.runstatus,t.runtimeefficiency,t.runtime,t.runrange "
				+ " from tbl_srpacqdata_hist t,viw_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t2.calculateType=1"
				+ " and t.acqTime=( select max(t3.acqTime) from tbl_srpacqdata_hist t3 where t3.deviceId=t.deviceId and t3.commstatus=1 and t3.acqTime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and  to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 )";
		String totalStatusSql="select t2.id,t.commstatus,t.commtime,t.commtimeefficiency,t.commrange,t.runstatus,t.runtime,t.runtimeefficiency,t.runrange "
				+ " from tbl_srpdailycalculationdata t,viw_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t2.calculateType=1"
				+ " and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
		if(StringManagerUtils.isNotNull(deviceIds)){
			sql+=" and t.id in ("+deviceIds+")";
			fesDiagramSql+=" and t2.id in ("+deviceIds+")";
			commStatusSql+=" and t2.id in("+deviceIds+")";
			runStatusSql+=" and t2.id in("+deviceIds+")";
			totalStatusSql+=" and t2.id in ("+deviceIds+")";
		}
		sql+=" order by t.id";
		fesDiagramSql+= " order by t2.id,t.fesdiagramacqtime,t.acqtime";
		commStatusSql+=" order by t2.id";
		runStatusSql+=" order by t2.id";
		totalStatusSql+=" order by t2.id";
		List<?> welllist = findCallSql(sql);
		List<?> singleresultlist = findCallSql(fesDiagramSql);
		List<?> statusList=null;
		
		List<?> commStatusQueryList=null;
		List<?> runStatusQueryList=null;
		
		if(!StringManagerUtils.isNotNull(tatalDate)){//如果是跨天汇总
			commStatusQueryList = findCallSql(commStatusSql);
			runStatusQueryList = findCallSql(runStatusSql);
		}else{
			statusList = findCallSql(totalStatusSql);
		}
		for(int i=0;i<welllist.size();i++){
			try{
				Object[] wellObj=(Object[]) welllist.get(i);
				String deviceId=wellObj[0]+"";
				String deviceName=wellObj[1]+"";
				TimeEffResponseData timeEffResponseData=null;
				CommResponseData commResponseData=null;
				
				boolean commStatus=false;
				float commTime=0;
				float commTimeEfficiency=0;
				String commRange="";
				
				boolean runStatus=false;
				float runTime=0;
				float runTimeEfficiency=0;
				String runRange="";
				
				if(!StringManagerUtils.isNotNull(tatalDate)){//如果是跨天汇总
					for(int j=0;j<commStatusQueryList.size();j++){
						Object[] commStatusObj=(Object[]) commStatusQueryList.get(j);
						if(deviceId.equals(commStatusObj[0].toString())){
							if(commStatusObj[3]!=null&&StringManagerUtils.stringToInteger(commStatusObj[3]+"")>=1){
								commStatus=true;
							}
							String commTotalRequestData="{"
									+ "\"AKString\":\"\","
									+ "\"WellName\":\""+deviceName+"\","
									+ "\"OffsetHour\":"+offsetHour+","
									+ "\"Last\":{"
									+ "\"AcqTime\": \""+commStatusObj[2]+"\","
									+ "\"CommStatus\": "+commStatus+","
									+ "\"CommEfficiency\": {"
									+ "\"Efficiency\": "+commStatusObj[4]+","
									+ "\"Time\": "+commStatusObj[5]+","
									+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(commStatusObj[6]))+""
									+ "}"
									+ "},"
									+ "\"Current\": {"
									+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
									+ "\"CommStatus\":true"
									+ "}"
									+ "}";
							commResponseData=CalculateUtils.commCalculate(commTotalRequestData);
							if(commResponseData!=null&&commResponseData.getResultStatus()==1&&commResponseData.getDaily().getCommEfficiency().getRange()!=null&&commResponseData.getDaily().getCommEfficiency().getRange().size()>0){
								commStatus=commResponseData.getDaily().getCommStatus();
								commTime=commResponseData.getDaily().getCommEfficiency().getTime();
								commTimeEfficiency=commResponseData.getDaily().getCommEfficiency().getEfficiency();
								commRange=commResponseData.getDaily().getCommEfficiency().getRangeString();
							}
							break;
						}
					}
					
					for(int j=0;j<runStatusQueryList.size();j++){
						Object[] runStatusObj=(Object[]) runStatusQueryList.get(j);
						if(deviceId.equals(runStatusObj[0].toString())){		
							if(runStatusObj[3]!=null&&StringManagerUtils.stringToInteger(runStatusObj[3]+"")>=1){
								runStatus=true;
							}
							String runTotalRequestData="{"
									+ "\"AKString\":\"\","
									+ "\"WellName\":\""+deviceName+"\","
									+ "\"OffsetHour\":"+offsetHour+","
									+ "\"Last\":{"
									+ "\"AcqTime\": \""+runStatusObj[2]+"\","
									+ "\"RunStatus\": "+runStatus+","
									+ "\"RunEfficiency\": {"
									+ "\"Efficiency\": "+runStatusObj[4]+","
									+ "\"Time\": "+runStatusObj[5]+","
									+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(runStatusObj[6]))+""
									+ "}"
									+ "},"
									+ "\"Current\": {"
									+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
									+ "\"RunStatus\":true"
									+ "}"
									+ "}";
							timeEffResponseData=CalculateUtils.runCalculate(runTotalRequestData);
							if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1&&timeEffResponseData.getDaily().getRunEfficiency().getRange()!=null&&timeEffResponseData.getDaily().getRunEfficiency().getRange().size()>0){
								runStatus=timeEffResponseData.getDaily().getRunStatus();
								runTime=timeEffResponseData.getDaily().getRunEfficiency().getTime();
								runTimeEfficiency=timeEffResponseData.getDaily().getRunEfficiency().getEfficiency();
								runRange=timeEffResponseData.getDaily().getRunEfficiency().getRangeString();
							}
							break;
						}
					}
				}else{
					for(int j=0;j<statusList.size();j++){
						Object[] statusObj=(Object[]) statusList.get(j);
						if(deviceId.equals(statusObj[0].toString())){
							commStatus=StringManagerUtils.stringToInteger(statusObj[1]+"")>=1;
							commTime=StringManagerUtils.stringToFloat(statusObj[2]+"");
							commTimeEfficiency=StringManagerUtils.stringToFloat(statusObj[3]+"");
							commRange=StringManagerUtils.CLOBObjectToString(statusObj[4]);
							
							runStatus=StringManagerUtils.stringToInteger(statusObj[5]+"")==1;
							runTime=StringManagerUtils.stringToFloat(statusObj[6]+"");
							runTimeEfficiency=StringManagerUtils.stringToFloat(statusObj[7]+"");
							runRange=StringManagerUtils.CLOBObjectToString(statusObj[8]);
							break;
						}
					}
				}
				
				
				List<String> acqTimeList=new ArrayList<String>();
				List<Integer> commStatusList=new ArrayList<Integer>();
				List<Integer> runStatusList=new ArrayList<Integer>();
				
				List<Float> rpmList=new ArrayList<Float>();
				
				List<Integer> ResultCodeList=new ArrayList<Integer>();
				List<Float> strokeList=new ArrayList<Float>();
				List<Float> spmList=new ArrayList<Float>();
				
				List<Float> FMaxList=new ArrayList<Float>();
				List<Float> FMinList=new ArrayList<Float>();
				
				List<Float> fullnessCoefficientList=new ArrayList<Float>();
				
				List<Float> theoreticalProductionList=new ArrayList<Float>();
				List<Float> liquidVolumetricProductionList=new ArrayList<Float>();
				List<Float> oilVolumetricProductionList=new ArrayList<Float>();
				List<Float> waterVolumetricProductionList=new ArrayList<Float>();
				List<Float> volumeWaterCutList=new ArrayList<Float>();
				
				List<Float> liquidWeightProductionList=new ArrayList<Float>();
				List<Float> oilWeightProductionList=new ArrayList<Float>();
				List<Float> waterWeightProductionList=new ArrayList<Float>();
				List<Float> weightWaterCutList=new ArrayList<Float>();
				
				List<Float> pumpEffList=new ArrayList<Float>();
				List<Float> pumpEff1List=new ArrayList<Float>();
				List<Float> pumpEff2List=new ArrayList<Float>();
				List<Float> pumpEff3List=new ArrayList<Float>();
				List<Float> pumpEff4List=new ArrayList<Float>();
				
				
				List<Float> wattDegreeBalanceList=new ArrayList<Float>();
				List<Float> iDegreeBalanceList=new ArrayList<Float>();
				List<Float> deltaRadiusList=new ArrayList<Float>();
				
				List<Float> surfaceSystemEfficiencyList=new ArrayList<Float>();
				List<Float> wellDownSystemEfficiencyList=new ArrayList<Float>();
				List<Float> systemEfficiencyList=new ArrayList<Float>();
				List<Float> energyPer100mLiftList=new ArrayList<Float>();
				
				List<Float> pumpSettingDepthList=new ArrayList<Float>();
				List<Float> producingfluidLevelList=new ArrayList<Float>();
				List<Float> calcProducingfluidLevelList=new ArrayList<Float>();
				List<Float> levelDifferenceValueList=new ArrayList<Float>();
				List<Float> submergenceList=new ArrayList<Float>();
				
				List<Float> tubingPressureList=new ArrayList<Float>();
				List<Float> casingPressureList=new ArrayList<Float>();
				
				
				Map<String,Object[]> resultMap=new LinkedHashMap<>();
				for(int j=0;j<singleresultlist.size();j++){
					Object[] resuleObj=(Object[]) singleresultlist.get(j);
					if(deviceId.toString().equals(resuleObj[0].toString())){
						
						if(resultMap.containsKey(resuleObj[1]+"") ){
        					if(StringManagerUtils.stringToInteger(resultMap.get(resuleObj[1]+"")[2]+"")==1232){
        						if(StringManagerUtils.stringToInteger(resuleObj[2]+"")!=1232){
        							resultMap.put(resuleObj[1]+"", resuleObj);
        						}
        					}
        					else if(StringManagerUtils.stringToFloat(resultMap.get(resuleObj[1]+"")[12]+"")<StringManagerUtils.stringToFloat(resuleObj[12]+"")){
        						resultMap.put(resuleObj[1]+"", resuleObj);
        					}
        				}else{
        					resultMap.put(resuleObj[1]+"", resuleObj);
        				}
					}
				}
				
				for (Map.Entry<String,Object[]> entry : resultMap.entrySet()) {
					try{
						Object[] resuleObj=entry.getValue();
						
						String productionData=resuleObj[15].toString();
						type = new TypeToken<SRPCalculateRequestData>() {}.getType();
						SRPCalculateRequestData srpProductionData=gson.fromJson(productionData, type);
						
						acqTimeList.add(resuleObj[1]+"");
						commStatusList.add(commStatus?1:0);
						runStatusList.add(runStatus?1:0);
					
						ResultCodeList.add(StringManagerUtils.stringToInteger(resuleObj[2]+""));
						strokeList.add(StringManagerUtils.stringToFloat(resuleObj[3]+""));
						spmList.add(StringManagerUtils.stringToFloat(resuleObj[4]+""));
						FMaxList.add(StringManagerUtils.stringToFloat(resuleObj[5]+""));
						FMinList.add(StringManagerUtils.stringToFloat(resuleObj[6]+""));
						fullnessCoefficientList.add(StringManagerUtils.stringToFloat(resuleObj[7]+""));
						
						theoreticalProductionList.add(StringManagerUtils.stringToFloat(resuleObj[8]+""));
						liquidVolumetricProductionList.add(StringManagerUtils.stringToFloat(resuleObj[9]+""));
						oilVolumetricProductionList.add(StringManagerUtils.stringToFloat(resuleObj[10]+""));
						waterVolumetricProductionList.add(StringManagerUtils.stringToFloat(resuleObj[11]+""));
						
						if(srpProductionData!=null&&srpProductionData.getProduction()!=null){
							volumeWaterCutList.add(srpProductionData.getProduction().getWaterCut());
						}else{
							volumeWaterCutList.add(0.0f);
						}
						
						liquidWeightProductionList.add(StringManagerUtils.stringToFloat(resuleObj[12]+""));
						oilWeightProductionList.add(StringManagerUtils.stringToFloat(resuleObj[13]+""));
						waterWeightProductionList.add(StringManagerUtils.stringToFloat(resuleObj[14]+""));
						if(srpProductionData!=null&&srpProductionData.getProduction()!=null){
							weightWaterCutList.add(srpProductionData.getProduction().getWeightWaterCut());
						}else{
							weightWaterCutList.add(0.0f);
						}
						
						if(srpProductionData!=null&&srpProductionData.getProduction()!=null){
							tubingPressureList.add(srpProductionData.getProduction().getTubingPressure());
							casingPressureList.add(srpProductionData.getProduction().getCasingPressure());
							pumpSettingDepthList.add(srpProductionData.getProduction().getPumpSettingDepth());
							producingfluidLevelList.add(srpProductionData.getProduction().getProducingfluidLevel());
						}else{
							tubingPressureList.add(0.0f);
							casingPressureList.add(0.0f);
							pumpSettingDepthList.add(0.0f);
							producingfluidLevelList.add(0.0f);
						}
						
						pumpEffList.add(StringManagerUtils.stringToFloat(resuleObj[16]+""));
						pumpEff1List.add(StringManagerUtils.stringToFloat(resuleObj[17]+""));
						pumpEff2List.add(StringManagerUtils.stringToFloat(resuleObj[18]+""));
						pumpEff3List.add(StringManagerUtils.stringToFloat(resuleObj[19]+""));
						pumpEff4List.add(StringManagerUtils.stringToFloat(resuleObj[20]+""));
						
						wattDegreeBalanceList.add(StringManagerUtils.stringToFloat(resuleObj[21]+""));
						iDegreeBalanceList.add(StringManagerUtils.stringToFloat(resuleObj[22]+""));
						deltaRadiusList.add(StringManagerUtils.stringToFloat(resuleObj[23]+""));
						
						surfaceSystemEfficiencyList.add(StringManagerUtils.stringToFloat(resuleObj[24]+""));
						wellDownSystemEfficiencyList.add(StringManagerUtils.stringToFloat(resuleObj[25]+""));
						systemEfficiencyList.add(StringManagerUtils.stringToFloat(resuleObj[26]+""));
						energyPer100mLiftList.add(StringManagerUtils.stringToFloat(resuleObj[27]+""));
						
						calcProducingfluidLevelList.add(StringManagerUtils.stringToFloat(resuleObj[28]+""));
						levelDifferenceValueList.add(StringManagerUtils.stringToFloat(resuleObj[29]+""));
						submergenceList.add(StringManagerUtils.stringToFloat(resuleObj[30]+""));
						
						rpmList.add(StringManagerUtils.stringToFloat(resuleObj[31]+""));
					}catch(Exception e){
                		e.printStackTrace();
                	}
				}
				
				
				dataSbf = new StringBuffer();
				dataSbf.append("{\"AKString\":\"\",");
				dataSbf.append("\"WellName\":\""+deviceId+"\",");
				dataSbf.append("\"CurrentCommStatus\":"+(commStatus?1:0)+",");
				dataSbf.append("\"CurrentRunStatus\":"+(runStatus?1:0)+",");
				dataSbf.append("\"Date\":\""+date+"\",");
				dataSbf.append("\"OffsetHour\":"+offsetHour+",");
				dataSbf.append("\"AcqTime\":["+StringManagerUtils.joinStringArr(acqTimeList, ",")+"],");
				dataSbf.append("\"CommStatus\":["+StringUtils.join(commStatusList, ",")+"],");
				dataSbf.append("\"CommTime\":"+commTime+",");
				dataSbf.append("\"CommTimeEfficiency\":"+commTimeEfficiency+",");
				dataSbf.append("\"CommRange\":\""+commRange+"\",");
				dataSbf.append("\"RunStatus\":["+StringUtils.join(runStatusList, ",")+"],");
				dataSbf.append("\"RunTime\":"+runTime+",");
				dataSbf.append("\"RunTimeEfficiency\":"+runTimeEfficiency+",");
				dataSbf.append("\"RunRange\":\""+runRange+"\",");
				dataSbf.append("\"ResultCode\":["+StringUtils.join(ResultCodeList, ",")+"],");
				dataSbf.append("\"TheoreticalProduction\":["+StringUtils.join(theoreticalProductionList, ",")+"],");
				dataSbf.append("\"LiquidVolumetricProduction\":["+StringUtils.join(liquidVolumetricProductionList, ",")+"],");
				dataSbf.append("\"OilVolumetricProduction\":["+StringUtils.join(oilVolumetricProductionList, ",")+"],");
				dataSbf.append("\"WaterVolumetricProduction\":["+StringUtils.join(waterVolumetricProductionList, ",")+"],");
				dataSbf.append("\"VolumeWaterCut\":["+StringUtils.join(volumeWaterCutList, ",")+"],");
				dataSbf.append("\"LiquidWeightProduction\":["+StringUtils.join(liquidWeightProductionList, ",")+"],");
				dataSbf.append("\"OilWeightProduction\":["+StringUtils.join(oilWeightProductionList, ",")+"],");
				dataSbf.append("\"WaterWeightProduction\":["+StringUtils.join(waterWeightProductionList, ",")+"],");
				dataSbf.append("\"WeightWaterCut\":["+StringUtils.join(weightWaterCutList, ",")+"],");
				dataSbf.append("\"SurfaceSystemEfficiency\":["+StringUtils.join(surfaceSystemEfficiencyList, ",")+"],");
				dataSbf.append("\"WellDownSystemEfficiency\":["+StringUtils.join(wellDownSystemEfficiencyList, ",")+"],");
				dataSbf.append("\"SystemEfficiency\":["+StringUtils.join(systemEfficiencyList, ",")+"],");
				dataSbf.append("\"EnergyPer100mLift\":["+StringUtils.join(energyPer100mLiftList, ",")+"],");
				dataSbf.append("\"Stroke\":["+StringUtils.join(strokeList, ",")+"],");
				dataSbf.append("\"SPM\":["+StringUtils.join(spmList, ",")+"],");
				dataSbf.append("\"FMax\":["+StringUtils.join(FMaxList, ",")+"],");
				dataSbf.append("\"FMin\":["+StringUtils.join(FMinList, ",")+"],");
				dataSbf.append("\"FullnessCoefficient\":["+StringUtils.join(fullnessCoefficientList, ",")+"],");
				dataSbf.append("\"PumpEff\":["+StringUtils.join(pumpEffList, ",")+"],");
				dataSbf.append("\"PumpEff1\":["+StringUtils.join(pumpEff1List, ",")+"],");
				dataSbf.append("\"PumpEff2\":["+StringUtils.join(pumpEff2List, ",")+"],");
				dataSbf.append("\"PumpEff3\":["+StringUtils.join(pumpEff3List, ",")+"],");
				dataSbf.append("\"PumpEff4\":["+StringUtils.join(pumpEff4List, ",")+"],");
				dataSbf.append("\"WattDegreeBalance\":["+StringUtils.join(wattDegreeBalanceList, ",")+"],");
				dataSbf.append("\"IDegreeBalance\":["+StringUtils.join(iDegreeBalanceList, ",")+"],");
				dataSbf.append("\"DeltaRadius\":["+StringUtils.join(deltaRadiusList, ",")+"],");
				dataSbf.append("\"PumpSettingDepth\":["+StringUtils.join(pumpSettingDepthList, ",")+"],");
				dataSbf.append("\"ProducingfluidLevel\":["+StringUtils.join(producingfluidLevelList, ",")+"],");
				dataSbf.append("\"CalcProducingfluidLevel\":["+StringUtils.join(calcProducingfluidLevelList, ",")+"],");
				dataSbf.append("\"LevelDifferenceValue\":["+StringUtils.join(levelDifferenceValueList, ",")+"],");
				dataSbf.append("\"InputLevelSubmergence\":["+StringUtils.join(submergenceList, ",")+"],");
				dataSbf.append("\"TubingPressure\":["+StringUtils.join(tubingPressureList, ",")+"],");
				dataSbf.append("\"CasingPressure\":["+StringUtils.join(casingPressureList, ",")+"],");
				dataSbf.append("\"RPM\":["+StringUtils.join(rpmList, ",")+"]");
				dataSbf.append("}");
				requestDataList.add(dataSbf.toString());
				
				if(StringManagerUtils.stringToInteger(deviceId)==262 || StringManagerUtils.stringToInteger(deviceId)==1){
					System.out.println("抽油机井跨天汇总,井名:"+deviceName+",日期:"+date+",请求数据:"+dataSbf.toString());
				}
			}catch(Exception e){
				e.printStackTrace();
				continue;
			}
		}
		return requestDataList;
	}
	
	public List<String> AcquisitionDataTimingTotalCalculation(String timeStr,String deviceIdStr){
		ThreadPool executor = new ThreadPool("AcquisitionDataTinmingTotalCalculate",
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getCorePoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getMaximumPoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getKeepAliveTime(), 
				TimeUnit.SECONDS, 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getWattingCount());
		
		String sql="select t.id,t.devicename,t3.singleWellDailyReportTemplate,t2.unitid "
				+ " from tbl_device t "
				+ " left outer join tbl_protocolreportinstance t2 on t.reportinstancecode=t2.code"
				+ " left outer join tbl_report_unit_conf t3 on t2.unitid=t3.id "
				+ " where 1=1";
		if(StringManagerUtils.isNotNull(deviceIdStr)){
			sql+= " and t.id in ("+deviceIdStr+")";
		}
		sql+= " order by t.id";
		List<?> welllist = findCallSql(sql);
		for(int i=0;i<welllist.size();i++){
			try{
				Object[] wellObj=(Object[]) welllist.get(i);
				int deviceId=StringManagerUtils.stringToInteger(wellObj[0]+"");
				String deviceName=wellObj[1]+"";
				String templateCode=(wellObj[2]+"").replaceAll("null", ""); 
				String reportUnitId=wellObj[3]+"";
				TimingTotalCalculateThread thread=new TimingTotalCalculateThread(deviceId, deviceId, deviceName, timeStr, templateCode,
						reportUnitId, 0);
				executor.execute(thread);
			}catch(Exception e){
				e.printStackTrace();
				continue;
			}
		}
		
		while (!executor.isCompletedByTaskCount()) {
			if(!AppLifecycle.isRunning()){ throw new ShutdownAbortException("application is stopping, abort waiting"); }
			try {
				Thread.sleep(1000*1);
			} catch (InterruptedException e) {
				Thread.currentThread().interrupt();
				throw new ShutdownAbortException("waiting interrupted during shutdown");
			}
		    }
		
		return null;
	}
	
	public List<String> SRPTimingTotalCalculation(String timeStr){
		ThreadPool executor = new ThreadPool("SRPTinmingTotalCalculate",
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getCorePoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getMaximumPoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getKeepAliveTime(), 
				TimeUnit.SECONDS, 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getWattingCount());
		
		String sql="select t.id,t.devicename,t3.singleWellDailyReportTemplate,t2.unitid "
				+ " from viw_device t "
				+ " left outer join tbl_protocolreportinstance t2 on t.reportinstancecode=t2.code"
				+ " left outer join tbl_report_unit_conf t3 on t2.unitid=t3.id "
				+ " where 1=1"
				+ " and t.calculateType=1"
				+ " order by t.id";
		List<?> welllist = findCallSql(sql);
		for(int i=0;i<welllist.size();i++){
			try{
				Object[] wellObj=(Object[]) welllist.get(i);
				int deviceId=StringManagerUtils.stringToInteger(wellObj[0]+"");
				String deviceName=wellObj[1]+"";
				String templateCode=(wellObj[2]+"").replaceAll("null", ""); 
				String reportUnitId=wellObj[3]+"";
				TimingTotalCalculateThread thread=new TimingTotalCalculateThread(deviceId, deviceId, deviceName, timeStr, templateCode,
						reportUnitId, 1);
				executor.execute(thread);
			}catch(Exception e){
				e.printStackTrace();
				continue;
			}
		}
		
		while (!executor.isCompletedByTaskCount()) {
			if(!AppLifecycle.isRunning()){ throw new ShutdownAbortException("application is stopping, abort waiting"); }
			try {
				Thread.sleep(1000*1);
			} catch (InterruptedException e) {
				Thread.currentThread().interrupt();
				throw new ShutdownAbortException("waiting interrupted during shutdown");
			}
		    }
		
		return null;
	}
	
	public List<String> AcquisitionDataTimingRecord(String timeStr,String deviceIdStr){
		ThreadPool executor = new ThreadPool("AcquisitionDataTinmingRecord",
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getCorePoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getMaximumPoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getKeepAliveTime(), 
				TimeUnit.SECONDS, 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getWattingCount());
		
		String sql="select t.id,t.devicename,t3.singleWellDailyReportTemplate,t2.unitid "
				+ " from tbl_device t "
				+ " left outer join tbl_protocolreportinstance t2 on t.reportinstancecode=t2.code"
				+ " left outer join tbl_report_unit_conf t3 on t2.unitid=t3.id "
				+ " where 1=1";
//		sql+=" and t.id=1";
		if(StringManagerUtils.isNotNull(deviceIdStr)){
			sql+= " and t.id in ("+deviceIdStr+")";
		}
		sql+= " order by t.id";
		List<?> welllist = findCallSql(sql);
		for(int i=0;i<welllist.size();i++){
			try{
				Object[] wellObj=(Object[]) welllist.get(i);
				int deviceId=StringManagerUtils.stringToInteger(wellObj[0]+"");
				String deviceName=wellObj[1]+"";
				String templateCode=(wellObj[2]+"").replaceAll("null", ""); 
				String reportUnitId=wellObj[3]+"";
				TimingTotalCalculateThread thread=new TimingTotalCalculateThread(deviceId, deviceId, deviceName, timeStr, templateCode,
						reportUnitId, 10);
				executor.execute(thread);
			}catch(Exception e){
				e.printStackTrace();
				continue;
			}
		}
		
		while (!executor.isCompletedByTaskCount()) {
			if(!AppLifecycle.isRunning()){ throw new ShutdownAbortException("application is stopping, abort waiting"); }
			try {
				Thread.sleep(1000*1);
			} catch (InterruptedException e) {
				Thread.currentThread().interrupt();
				throw new ShutdownAbortException("waiting interrupted during shutdown");
			}
		    }
		
		return null;
	}
	
	public List<String> getRPMDailyCalculationRequestData(String tatalDate,String deviceIds) throws ParseException{
		String date="";
		Gson gson = new Gson();
		java.lang.reflect.Type type=null;
		if(!StringManagerUtils.isNotNull(tatalDate)){
			date=StringManagerUtils.addDay(StringManagerUtils.stringToDate(StringManagerUtils.getCurrentTime("yyyy-MM-dd")),-1);
		}else{
			date=tatalDate;
		}
		int offsetHour=Config.getInstance().configFile.getAp().getReport().getOffsetHour();
		
		StringBuffer dataSbf=null;
		List<String> requestDataList=new ArrayList<String>();
		String sql="select t.id,t.deviceName from viw_device t where t.calculateType=2 ";
		String rpmSql="select t2.id, "
				+ "to_char(t.acqtime,'yyyy-mm-dd hh24:mi:ss'),t.rpm,"
				+ "t.theoreticalproduction,t.liquidvolumetricproduction,t.oilvolumetricproduction,t.watervolumetricproduction,"
				+ "t.liquidweightproduction,t.oilweightproduction,t.waterweightproduction,"
				+ "t.productiondata,"
				+ "t.pumpeff,t.pumpeff1,t.pumpeff2,"
				+ "t.systemefficiency,t.energyper100mlift,"
				+ "t.submergence "
				+ " from tbl_pcpacqdata_hist t,viw_device t2 "
				+ " where t.deviceId=t2.id "
				+ " and t2.calculateType=2"
				+ " and t.acqtime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 "
				+ " and t.resultstatus=1 ";
		String commStatusSql="select t2.id, t2.deviceName,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,"
				+ "t.commstatus,t.commtimeefficiency,t.commtime,t.commrange "
				+ " from tbl_pcpacqdata_hist t,viw_device t2 "
				+ " where t.deviceId=t2.id and t2.calculateType=2 and t.acqTime=( select max(t3.acqTime) from tbl_pcpacqdata_hist t3 where t3.deviceId=t.deviceId and t3.acqTime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and  to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 )";
		
		String runStatusSql="select t2.id, t2.deviceName,to_char(t.acqTime,'yyyy-mm-dd hh24:mi:ss') as acqTime,"
				+ "t.runstatus,t.runtimeefficiency,t.runtime,t.runrange "
				+ " from tbl_pcpacqdata_hist t,viw_device t2 "
				+ " where t.deviceId=t2.id and t2.calculateType=2 and t.acqTime=( select max(t3.acqTime) from tbl_pcpacqdata_hist t3 where t3.deviceId=t.deviceId and t3.commstatus=1 and t3.acqTime between to_date('"+date+"','yyyy-mm-dd') +"+offsetHour+"/24 and  to_date('"+date+"','yyyy-mm-dd')+"+offsetHour+"/24+1 )";
		
		String totalStatusSql="select t2.id,t.commstatus,t.commtime,t.commtimeefficiency,t.commrange,t.runstatus,t.runtime,t.runtimeefficiency,t.runrange "
				+ " from tbl_pcpdailycalculationdata t,viw_device t2 "
				+ " where t.deviceId=t2.id and t2.calculateType=2"
				+ " and t.caldate=to_date('"+date+"','yyyy-mm-dd')";
		if(StringManagerUtils.isNotNull(deviceIds)){
			sql+=" and t.id in ("+deviceIds+")";
			rpmSql+=" and t2.id in ("+deviceIds+")";
			commStatusSql+=" and t2.id in("+deviceIds+")";
			runStatusSql+=" and t2.id in("+deviceIds+")";
			totalStatusSql+=" and t2.id in ("+deviceIds+")";
		}
		sql+=" order by t.id";
		rpmSql+= " order by t2.id,t.acqtime";
		commStatusSql+=" order by t2.id";
		runStatusSql+=" order by t2.id";
		totalStatusSql+=" order by t2.id";
		List<?> welllist = findCallSql(sql);
		List<?> singleResultlist = findCallSql(rpmSql);
		List<?> statusList=null;
		List<?> commStatusQueryList=null;
		List<?> runStatusQueryList=null;
		
		if(!StringManagerUtils.isNotNull(tatalDate)){//如果是跨天汇总
			commStatusQueryList = findCallSql(commStatusSql);
			runStatusQueryList = findCallSql(runStatusSql);
		}else{
			statusList = findCallSql(totalStatusSql);
		}
		
		for(int i=0;i<welllist.size();i++){
			try{
				Object[] wellObj=(Object[]) welllist.get(i);
				String deviceId=wellObj[0]+"";
				String deviceName=wellObj[1]+"";
				TimeEffResponseData timeEffResponseData=null;
				CommResponseData commResponseData=null;
				
				boolean commStatus=false;
				float commTime=0;
				float commTimeEfficiency=0;
				String commRange="";
				
				boolean runStatus=false;
				float runTime=0;
				float runTimeEfficiency=0;
				String runRange="";
				
				if(!StringManagerUtils.isNotNull(tatalDate)){//如果是跨天汇总
					for(int j=0;j<commStatusQueryList.size();j++){
						Object[] commStatusObj=(Object[]) commStatusQueryList.get(j);
						if(deviceId.equals(commStatusObj[0].toString())){
							if(commStatusObj[3]!=null&&StringManagerUtils.stringToInteger(commStatusObj[3]+"")>=1){
								commStatus=true;
							}
							String commTotalRequestData="{"
									+ "\"AKString\":\"\","
									+ "\"WellName\":\""+deviceName+"\","
									+ "\"OffsetHour\":"+offsetHour+","
									+ "\"Last\":{"
									+ "\"AcqTime\": \""+commStatusObj[2]+"\","
									+ "\"CommStatus\": "+commStatus+","
									+ "\"CommEfficiency\": {"
									+ "\"Efficiency\": "+commStatusObj[4]+","
									+ "\"Time\": "+commStatusObj[5]+","
									+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(commStatusObj[6]))+""
									+ "}"
									+ "},"
									+ "\"Current\": {"
									+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
									+ "\"CommStatus\":true"
									+ "}"
									+ "}";
							commResponseData=CalculateUtils.commCalculate(commTotalRequestData);
							if(commResponseData!=null&&commResponseData.getResultStatus()==1&&commResponseData.getDaily().getCommEfficiency().getRange()!=null&&commResponseData.getDaily().getCommEfficiency().getRange().size()>0){
								commStatus=commResponseData.getDaily().getCommStatus();
								commTime=commResponseData.getDaily().getCommEfficiency().getTime();
								commTimeEfficiency=commResponseData.getDaily().getCommEfficiency().getEfficiency();
								commRange=commResponseData.getDaily().getCommEfficiency().getRangeString();
							}
							break;
						}
					}
					
					for(int j=0;j<runStatusQueryList.size();j++){
						Object[] runStatusObj=(Object[]) runStatusQueryList.get(j);
						if(deviceId.equals(runStatusObj[0].toString())){		
							if(runStatusObj[3]!=null&&StringManagerUtils.stringToInteger(runStatusObj[3]+"")>=1){
								runStatus=true;
							}
							String runTotalRequestData="{"
									+ "\"AKString\":\"\","
									+ "\"WellName\":\""+deviceName+"\","
									+ "\"OffsetHour\":"+offsetHour+","
									+ "\"Last\":{"
									+ "\"AcqTime\": \""+runStatusObj[2]+"\","
									+ "\"RunStatus\": "+runStatus+","
									+ "\"RunEfficiency\": {"
									+ "\"Efficiency\": "+runStatusObj[4]+","
									+ "\"Time\": "+runStatusObj[5]+","
									+ "\"Range\": "+StringManagerUtils.getWellRuningRangeJson(StringManagerUtils.CLOBObjectToString(runStatusObj[6]))+""
									+ "}"
									+ "},"
									+ "\"Current\": {"
									+ "\"AcqTime\":\""+StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss")+"\","
									+ "\"RunStatus\":true"
									+ "}"
									+ "}";
							timeEffResponseData=CalculateUtils.runCalculate(runTotalRequestData);
							if(timeEffResponseData!=null&&timeEffResponseData.getResultStatus()==1&&timeEffResponseData.getDaily().getRunEfficiency().getRange()!=null&&timeEffResponseData.getDaily().getRunEfficiency().getRange().size()>0){
								runStatus=timeEffResponseData.getDaily().getRunStatus();
								runTime=timeEffResponseData.getDaily().getRunEfficiency().getTime();
								runTimeEfficiency=timeEffResponseData.getDaily().getRunEfficiency().getEfficiency();
								runRange=timeEffResponseData.getDaily().getRunEfficiency().getRangeString();
							}
							break;
						}
					}
				}else{
					for(int j=0;j<statusList.size();j++){
						Object[] statusObj=(Object[]) statusList.get(j);
						if(deviceId.equals(statusObj[0].toString())){
							commStatus=StringManagerUtils.stringToInteger(statusObj[1]+"")==1;
							commTime=StringManagerUtils.stringToFloat(statusObj[2]+"");
							commTimeEfficiency=StringManagerUtils.stringToFloat(statusObj[3]+"");
							commRange=StringManagerUtils.CLOBObjectToString(statusObj[4]);
							
							runStatus=StringManagerUtils.stringToInteger(statusObj[5]+"")==1;
							runTime=StringManagerUtils.stringToFloat(statusObj[6]+"");
							runTimeEfficiency=StringManagerUtils.stringToFloat(statusObj[7]+"");
							runRange=StringManagerUtils.CLOBObjectToString(statusObj[8]);
							break;
						}
					}
				}
				
				
				List<String> acqTimeList=new ArrayList<String>();
				List<Integer> commStatusList=new ArrayList<Integer>();
				List<Integer> runStatusList=new ArrayList<Integer>();
				
				List<Float> rpmList=new ArrayList<Float>();
				
				List<Float> theoreticalProductionList=new ArrayList<Float>();
				List<Float> liquidVolumetricProductionList=new ArrayList<Float>();
				List<Float> oilVolumetricProductionList=new ArrayList<Float>();
				List<Float> waterVolumetricProductionList=new ArrayList<Float>();
				List<Float> volumeWaterCutList=new ArrayList<Float>();
				
				List<Float> liquidWeightProductionList=new ArrayList<Float>();
				List<Float> oilWeightProductionList=new ArrayList<Float>();
				List<Float> waterWeightProductionList=new ArrayList<Float>();
				List<Float> weightWaterCutList=new ArrayList<Float>();
				
				List<Float> pumpEffList=new ArrayList<Float>();
				List<Float> pumpEff1List=new ArrayList<Float>();
				List<Float> pumpEff2List=new ArrayList<Float>();
				
				List<Float> systemEfficiencyList=new ArrayList<Float>();
				List<Float> energyPer100mLiftList=new ArrayList<Float>();
				
				List<Float> pumpSettingDepthList=new ArrayList<Float>();
				List<Float> producingfluidLevelList=new ArrayList<Float>();
				List<Float> submergenceList=new ArrayList<Float>();
				
				List<Float> tubingPressureList=new ArrayList<Float>();
				List<Float> casingPressureList=new ArrayList<Float>();
				
				for(int j=0;j<singleResultlist.size();j++){
					Object[] resuleObj=(Object[]) singleResultlist.get(j);
					if(deviceId.toString().equals(resuleObj[0].toString())){
						String productionData=resuleObj[10].toString();
						type = new TypeToken<PCPCalculateRequestData>() {}.getType();
						PCPCalculateRequestData pcpProductionData=gson.fromJson(productionData, type);
						
						acqTimeList.add(resuleObj[1]+"");
						commStatusList.add(commStatus?1:0);
						runStatusList.add(runStatus?1:0);
						rpmList.add(StringManagerUtils.stringToFloat(resuleObj[2]+""));
						
						theoreticalProductionList.add(StringManagerUtils.stringToFloat(resuleObj[3]+""));
						liquidVolumetricProductionList.add(StringManagerUtils.stringToFloat(resuleObj[4]+""));
						oilVolumetricProductionList.add(StringManagerUtils.stringToFloat(resuleObj[5]+""));
						waterVolumetricProductionList.add(StringManagerUtils.stringToFloat(resuleObj[6]+""));
						
						if(pcpProductionData!=null&&pcpProductionData.getProduction()!=null){
							volumeWaterCutList.add(pcpProductionData.getProduction().getWaterCut());
						}else{
							volumeWaterCutList.add(0.0f);
						}
						
						
						liquidWeightProductionList.add(StringManagerUtils.stringToFloat(resuleObj[7]+""));
						oilWeightProductionList.add(StringManagerUtils.stringToFloat(resuleObj[8]+""));
						waterWeightProductionList.add(StringManagerUtils.stringToFloat(resuleObj[9]+""));
						if(pcpProductionData!=null&&pcpProductionData.getProduction()!=null){
							weightWaterCutList.add(pcpProductionData.getProduction().getWeightWaterCut());
						}else{
							weightWaterCutList.add(0.0f);
						}
						
						pumpEffList.add(StringManagerUtils.stringToFloat(resuleObj[11]+""));
						pumpEff1List.add(StringManagerUtils.stringToFloat(resuleObj[12]+""));
						pumpEff2List.add(StringManagerUtils.stringToFloat(resuleObj[13]+""));
						
						systemEfficiencyList.add(StringManagerUtils.stringToFloat(resuleObj[14]+""));
						energyPer100mLiftList.add(StringManagerUtils.stringToFloat(resuleObj[15]+""));
						
						if(pcpProductionData!=null&&pcpProductionData.getProduction()!=null){
							tubingPressureList.add(pcpProductionData.getProduction().getTubingPressure());
							casingPressureList.add(pcpProductionData.getProduction().getCasingPressure());
							pumpSettingDepthList.add(pcpProductionData.getProduction().getPumpSettingDepth());
							producingfluidLevelList.add(pcpProductionData.getProduction().getProducingfluidLevel());
						}else{
							tubingPressureList.add(0.0f);
							casingPressureList.add(0.0f);
							pumpSettingDepthList.add(0.0f);
							producingfluidLevelList.add(0.0f);
						}
						submergenceList.add(StringManagerUtils.stringToFloat(resuleObj[16]+""));
					}
				}
				
				dataSbf = new StringBuffer();
				dataSbf.append("{\"AKString\":\"\",");
				dataSbf.append("\"WellName\":\""+deviceId+"\",");
				dataSbf.append("\"CurrentCommStatus\":"+(commStatus?1:0)+",");
				dataSbf.append("\"CurrentRunStatus\":"+(runStatus?1:0)+",");
				dataSbf.append("\"Date\":\""+date+"\",");
				dataSbf.append("\"OffsetHour\":"+offsetHour+",");
				dataSbf.append("\"AcqTime\":["+StringManagerUtils.joinStringArr(acqTimeList, ",")+"],");
				dataSbf.append("\"CommStatus\":["+StringUtils.join(commStatusList, ",")+"],");
				dataSbf.append("\"CommTime\":"+commTime+",");
				dataSbf.append("\"CommTimeEfficiency\":"+commTimeEfficiency+",");
				dataSbf.append("\"CommRange\":\""+commRange+"\",");
				dataSbf.append("\"RunStatus\":["+StringUtils.join(runStatusList, ",")+"],");
				dataSbf.append("\"RunTime\":"+runTime+",");
				dataSbf.append("\"RunTimeEfficiency\":"+runTimeEfficiency+",");
				dataSbf.append("\"RunRange\":\""+runRange+"\",");
				dataSbf.append("\"RPM\":["+StringUtils.join(rpmList, ",")+"],");
				dataSbf.append("\"PumpSettingDepth\":["+StringUtils.join(pumpSettingDepthList, ",")+"],");
				dataSbf.append("\"ProducingfluidLevel\":["+StringUtils.join(producingfluidLevelList, ",")+"],");
				dataSbf.append("\"InputLevelSubmergence\":["+StringUtils.join(submergenceList, ",")+"],");
				dataSbf.append("\"TubingPressure\":["+StringUtils.join(tubingPressureList, ",")+"],");
				dataSbf.append("\"CasingPressure\":["+StringUtils.join(casingPressureList, ",")+"],");
				dataSbf.append("\"TheoreticalProduction\":["+StringUtils.join(theoreticalProductionList, ",")+"],");
				dataSbf.append("\"LiquidVolumetricProduction\":["+StringUtils.join(liquidVolumetricProductionList, ",")+"],");
				dataSbf.append("\"OilVolumetricProduction\":["+StringUtils.join(oilVolumetricProductionList, ",")+"],");
				dataSbf.append("\"WaterVolumetricProduction\":["+StringUtils.join(waterVolumetricProductionList, ",")+"],");
				dataSbf.append("\"VolumeWaterCut\":["+StringUtils.join(volumeWaterCutList, ",")+"],");
				dataSbf.append("\"LiquidWeightProduction\":["+StringUtils.join(liquidWeightProductionList, ",")+"],");
				dataSbf.append("\"OilWeightProduction\":["+StringUtils.join(oilWeightProductionList, ",")+"],");
				dataSbf.append("\"WaterWeightProduction\":["+StringUtils.join(waterWeightProductionList, ",")+"],");
				dataSbf.append("\"WeightWaterCut\":["+StringUtils.join(weightWaterCutList, ",")+"],");
				dataSbf.append("\"SystemEfficiency\":["+StringUtils.join(systemEfficiencyList, ",")+"],");
				dataSbf.append("\"EnergyPer100mLift\":["+StringUtils.join(energyPer100mLiftList, ",")+"],");
				dataSbf.append("\"PumpEff\":["+StringUtils.join(pumpEffList, ",")+"],");
				dataSbf.append("\"PumpEff1\":["+StringUtils.join(pumpEff1List, ",")+"],");
				dataSbf.append("\"PumpEff2\":["+StringUtils.join(pumpEff2List, ",")+"]");
				dataSbf.append("}");
				requestDataList.add(dataSbf.toString());
			}catch(Exception e){
				e.printStackTrace();
				continue;
			}
		}
		return requestDataList;
	}
	
	public List<String> PCPTimingTotalCalculation(String timeStr){
		ThreadPool executor = new ThreadPool("PCPTinmingTotalCalculate",
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getCorePoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getMaximumPoolSize(), 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getKeepAliveTime(), 
				TimeUnit.SECONDS, 
				Config.getInstance().configFile.getAp().getThreadPool().getTimingTotalCalculate().getWattingCount());
		
		String sql="select t.id,t.deviceName,t3.singleWellDailyReportTemplate,t2.unitid "
				+ " from viw_device t "
				+ " left outer join tbl_protocolreportinstance t2 on t.reportinstancecode=t2.code"
				+ " left outer join tbl_report_unit_conf t3 on t2.unitid=t3.id "
				+ " where t.calculateType=2"
				+ " order by t.id";
		List<?> welllist = findCallSql(sql);
		for(int i=0;i<welllist.size();i++){
			try{
				Object[] wellObj=(Object[]) welllist.get(i);
				int deviceId=StringManagerUtils.stringToInteger(wellObj[0]+"");
				String deviceName=wellObj[1]+"";
				String templateCode=(wellObj[2]+"").replaceAll("null", ""); 
				String reportUnitId=wellObj[3]+"";
				TimingTotalCalculateThread thread=new TimingTotalCalculateThread(deviceId, deviceId, deviceName, timeStr, templateCode,
						reportUnitId, 2);
				executor.execute(thread);
			}catch(Exception e){
				e.printStackTrace();
				continue;
			}
		}
		
		while (!executor.isCompletedByTaskCount()) {
			if(!AppLifecycle.isRunning()){ throw new ShutdownAbortException("application is stopping, abort waiting"); }
			try {
				Thread.sleep(1000*1);
			} catch (InterruptedException e) {
				Thread.currentThread().interrupt();
				throw new ShutdownAbortException("waiting interrupted during shutdown");
			}
		    }
		
		return null;
	}
	
	public void saveFSDiagramDailyCalculationData(TotalAnalysisResponseData totalAnalysisResponseData,TotalAnalysisRequestData totalAnalysisRequestData,String tatalDate) throws SQLException, ParseException{
		int recordCount=totalAnalysisRequestData.getAcqTime()!=null?totalAnalysisRequestData.getAcqTime().size():0;
		this.getBaseDao().saveFESDiagramTotalCalculateData(totalAnalysisResponseData,totalAnalysisRequestData,tatalDate,recordCount);
	}
	
	public void saveRPMTotalCalculateData(TotalAnalysisResponseData totalAnalysisResponseData,TotalAnalysisRequestData totalAnalysisRequestData,String tatalDate) throws SQLException, ParseException{
		int recordCount=totalAnalysisRequestData.getAcqTime()!=null?totalAnalysisRequestData.getAcqTime().size():0;
		this.getBaseDao().saveRPMTotalCalculateData(totalAnalysisResponseData,totalAnalysisRequestData,tatalDate,recordCount);
	}
	
	public void saveFSDiagramTimingTotalCalculationData(TotalAnalysisResponseData totalAnalysisResponseData,TotalAnalysisRequestData totalAnalysisRequestData,String timeStr) throws SQLException, ParseException{
		int recordCount=totalAnalysisRequestData.getAcqTime()!=null?totalAnalysisRequestData.getAcqTime().size():0;
		this.getBaseDao().saveFSDiagramTimingTotalCalculationData(totalAnalysisResponseData,totalAnalysisRequestData,timeStr,recordCount);
	}
	
	public void saveRPMTimingTotalCalculateData(TotalAnalysisResponseData totalAnalysisResponseData,TotalAnalysisRequestData totalAnalysisRequestData,String timeStr) throws SQLException, ParseException{
		int recordCount=totalAnalysisRequestData.getAcqTime()!=null?totalAnalysisRequestData.getAcqTime().size():0;
		this.getBaseDao().saveRPMTimingTotalCalculateData(totalAnalysisResponseData,totalAnalysisRequestData,timeStr,recordCount);
	}
	
	@SuppressWarnings("unused")
	public void initDailyReportData(int calculateType){
		String deviceTableName="tbl_device";
		String tableName="tbl_dailycalculationdata";
		if(calculateType==1){
			tableName="tbl_pcpdailycalculationdata";
		}else if(calculateType==2){
			tableName="tbl_pcpdailycalculationdata";
		}
		
		
		boolean initResult=this.getBaseDao().initDailyReportData();
		
		String instanceSql="select t.id,t.code,t.unitid,t2.singleWellRangeReportTemplate "
				+ " from tbl_protocolreportinstance t,tbl_report_unit_conf t2 "
				+ " where t.unitid=t2.id ";
		List<?> instanceList = this.findCallSql(instanceSql);
		if(instanceList.size()>0){
			ReportTemplate reportTemplate=MemoryDataManagerTask.getReportTemplateConfig();
			if(reportTemplate!=null && reportTemplate.getClasses0()!=null && reportTemplate.getClasses0().getSingleWellRangeReportTemplate()!=null && reportTemplate.getClasses0().getSingleWellRangeReportTemplate().size()>0){
				for(int i=0;i<instanceList.size();i++){
					Object[] instanceObj=(Object[]) instanceList.get(i);
					String instanceCode=(instanceObj[1]+"").replaceAll("null", "");
					String unitId=(instanceObj[2]+"").replaceAll("null", "");
					String templateCode=(instanceObj[3]+"").replaceAll("null", "");
					if(StringManagerUtils.isNotNull(templateCode)){
						for(int j=0;j<reportTemplate.getClasses0().getSingleWellRangeReportTemplate().size();j++){
							ReportTemplate.Template template=reportTemplate.getClasses0().getSingleWellRangeReportTemplate().get(j);
							if(templateCode.equalsIgnoreCase(template.getTemplateCode())){
								if(template.getEditable()!=null && template.getEditable().size()>0){
									String reportItemSql="select t.itemname,t.itemcode,t.sort,t.datatype "
											+ " from TBL_REPORT_ITEMS2UNIT_CONF t "
											+ " where t.unitid="+unitId+" "
											+ " and t.sort>=0"
											+ " and t.reporttype=0"
											+ " order by t.sort";
									List<ReportUnitItem> reportItemList=new ArrayList<ReportUnitItem>();
									List<?> reportItemQuertList = this.findCallSql(reportItemSql);
									
									for(int k=0;k<reportItemQuertList.size();k++){
										Object[] reportItemObj=(Object[]) reportItemQuertList.get(k);
										ReportUnitItem reportUnitItem=new ReportUnitItem();
										reportUnitItem.setItemName(reportItemObj[0]+"");
										reportUnitItem.setItemCode(reportItemObj[1]+"");
										reportUnitItem.setSort(StringManagerUtils.stringToInteger(reportItemObj[2]+""));
										reportUnitItem.setDataType(StringManagerUtils.stringToInteger(reportItemObj[3]+""));
										
										
										for(int l=0;l<template.getEditable().size();l++){
											ReportTemplate.Editable editable=template.getEditable().get(l);
											if(editable.getStartRow()>=template.getHeader().size() && reportUnitItem.getSort()-1>=editable.getStartColumn() && reportUnitItem.getSort()-1<=editable.getEndColumn()){//索引起始不同
												reportItemList.add(reportUnitItem);
												break;
											}
										}
									}
									if(reportItemList.size()>0){
										StringBuffer updateColBuff = new StringBuffer();
										for(int m=0;m<reportItemList.size();m++){
											updateColBuff.append(reportItemList.get(m).getItemCode()+",");
										}
										if(updateColBuff.toString().endsWith(",")){
											updateColBuff.deleteCharAt(updateColBuff.length() - 1);
										}
										
										String updateSql="update "+tableName+" t set ("+updateColBuff+")="
												+ " (select "+updateColBuff+" from "+tableName+" t2 "
														+ " where t2.deviceId=t.deviceId and t2.caldate=to_date(to_char(sysdate,'yyyy-mm-dd'),'yyyy-mm-dd')-1) "
												+ " where t.caldate=to_date(to_char(sysdate,'yyyy-mm-dd'),'yyyy-mm-dd') "
												+ " and t.deviceId in ( select t3.id from "+deviceTableName+" t3 where t3.reportinstancecode='"+instanceCode+"'   )";
										try {
											int r=this.getBaseDao().updateOrDeleteBySql(updateSql);
										} catch (Exception e) {
											// TODO Auto-generated catch block
											e.printStackTrace();
											continue;
										}
									}
								}
								break;
							}
						}
					}
				}
			}
		}
	}
	/**
	 * 批量保存日报数据（插入 + 更新，同一事务）
	 */
	public int[] batchSaveDailyCal(List<Object[]> toInsert, List<Object[]> toUpdate) {
	    return getBaseDao().batchSaveDailyCal(toInsert, toUpdate);
	}
}