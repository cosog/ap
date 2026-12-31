package com.cosog.utils;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.io.Reader;
import java.io.UnsupportedEncodingException;
import java.io.Writer;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryPoolMXBean;
import java.lang.management.MemoryUsage;
import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.math.RoundingMode;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.Socket;
import java.net.SocketException;
import java.net.URL;
import java.net.URLConnection;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.Blob;
import java.sql.Clob;
import java.sql.Connection;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.text.DateFormat;
import java.text.DecimalFormat;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.Date;
import java.util.Enumeration;
import java.util.GregorianCalendar;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.Random;
import java.util.ResourceBundle;
import java.util.Set;
import java.util.StringTokenizer;
import java.util.Vector;

import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.regex.PatternSyntaxException;

import javax.mail.Authenticator;
import javax.mail.MessagingException;
import javax.mail.NoSuchProviderException;
import javax.mail.PasswordAuthentication;
import javax.mail.Session;
import javax.mail.Transport;
import javax.mail.internet.InternetAddress;
import javax.mail.internet.MimeMessage;
import javax.management.MBeanServer;
import javax.management.MBeanServerFactory;
import javax.management.ObjectName;
import javax.management.Query;
import javax.servlet.http.HttpServletRequest;

import org.apache.batik.transcoder.TranscoderException;
import org.apache.batik.transcoder.TranscoderInput;
import org.apache.batik.transcoder.TranscoderOutput;
import org.apache.batik.transcoder.image.PNGTranscoder;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;
import org.w3c.dom.Node;

import org.w3c.dom.events.Event;
import org.w3c.dom.events.EventListener;
import org.w3c.dom.events.EventTarget;
import org.w3c.dom.svg.SVGDocument;

import com.cosog.model.DataMapping;
import com.cosog.model.calculate.AcqInstanceOwnItem;
import com.cosog.model.calculate.CommResponseData;
import com.cosog.model.calculate.DisplayInstanceOwnItem;
import com.cosog.model.drive.AcquisitionItemInfo;
import com.cosog.model.drive.ModbusProtocolConfig;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.sun.mail.util.MailSSLSocketFactory;

import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;
import org.hibernate.engine.jdbc.SerializableClobProxy;
import org.springframework.web.multipart.MultipartFile;

import net.sf.json.JSONObject;

/**
 * <p>
 * 描述：字符串处理工具类
 * </p>
 * 
 * @author gao 2014-06-10
 * @version 1.0
 */
@SuppressWarnings({
    "rawtypes",
    "unchecked",
    "unused"
})
public class StringManagerUtils {

    /** 未显式指定超时时的默认连接超时（秒） */
    private static final int DEFAULT_CONNECT_TIMEOUT_SECONDS = 5;
    /** 未显式指定超时时的默认读取超时（秒） */
    private static final int DEFAULT_READ_TIMEOUT_SECONDS = 60;
    private final static String DATEPATTERN = "yyyy-MM-dd";
    private static Log log = LogFactory.getLog(StringManagerUtils.class);
    // 产生唯一键
    static long currentMill = 0;
    static List randlist = new ArrayList();

    // 需要处理的特殊js字符，以免输出到html页面时出现js错误
    // 注意，“\\”必须放在最前端，因为要处理后面的特殊字符时还要用到它
    private final static String[] jsSpecialChars = { "\\", "\'", "\"" };

    // 单位字符，
    public static final char[] ascchars = { 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '`', '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '-', '_', '=', '+', '|', '\\', '[', ']', '{', '}', '\'', '\"', ';', ':', ',', '.','<', '>', '/', '?' };

	private final static int[] li_SecPosValue = { 1601, 1637, 1833, 2078, 2274,2302, 2433, 2594, 2787, 3106, 3212, 3472, 3635, 3722, 3730, 3858,4027, 4086, 4390, 4558, 4684, 4925, 5249, 5590 };
    private final static String[] lc_FirstLetter = { "a", "b", "c", "d", "e","f", "g", "h", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s","t", "w", "x", "y", "z" };

    //验证手机号码的正则表达式
    /**
     * ^ 匹配输入字符串开始的位置
     * \d 匹配一个或多个数字，其中 \ 要转义，所以是 \\d
     * $ 匹配输入字符串结尾的位置
     */
    private static final Pattern HK_PATTERN = Pattern.compile("^(5|6|8|9)\\d{7}$");
    private static final Pattern CHINA_PATTERN = Pattern.compile("^((13[0-9])|(14[0,1,4-9])|(15[0-3,5-9])|(16[2,5,6,7])|(17[0-8])|(18[0-9])|(19[0-3,5-9]))\\d{8}$");
    private static final Pattern NUM_PATTERN = Pattern.compile("[0-9]+");
    private static final Pattern COLOR_PATTERN = Pattern.compile("^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$");
    
    private static final List<DateTimeFormatter> FORMATTERS = Arrays.asList(
            DateTimeFormatter.ofPattern("H:mm"),     // 0:00
            DateTimeFormatter.ofPattern("HH:mm"),    // 00:00
            DateTimeFormatter.ofPattern("H:mm:ss"),  // 0:00:00
            DateTimeFormatter.ofPattern("HH:mm:ss")  // 00:00:00
        );

    public static String protocolItemNameToCol(String str) {
    	return "c_" + getAllFirstLetter(str);
    }

    /**
     * 取得给定汉字串的首字母串,即声母串 
     * @param str 给定汉字串 
     * @return 声母串
     */
    public static String getAllFirstLetter(String str) {
        if (str == null || str.trim().length() == 0) {
            return "";
        }

        String _str = "";
        for (int i = 0; i < str.length(); i++) {
            _str = _str + getFirstLetter(str.substring(i, i + 1));
        }

        return _str;
    }

    /**
     * 取得给定汉字的首字母,即声母 
     * @param chinese 给定的汉字 
     * @return 给定汉字的声母
     */
    public static String getFirstLetter(String chinese) {
        if (chinese == null || chinese.trim().length() == 0) {
            return "";
        }
        chinese = conversionStr(chinese, "GB2312", "ISO8859-1");

        if (chinese.length() > 1) // 判断是不是汉字  
        {
            int li_SectorCode = (int) chinese.charAt(0); // 汉字区码  
            int li_PositionCode = (int) chinese.charAt(1); // 汉字位码  
            li_SectorCode = li_SectorCode - 160;
            li_PositionCode = li_PositionCode - 160;
            int li_SecPosCode = li_SectorCode * 100 + li_PositionCode; // 汉字区位码  
            if (li_SecPosCode > 1600 && li_SecPosCode < 5590) {
                for (int i = 0; i < 23; i++) {
                    if (li_SecPosCode >= li_SecPosValue[i] &&
                        li_SecPosCode < li_SecPosValue[i + 1]) {
                        chinese = lc_FirstLetter[i];
                        break;
                    }
                }
            } else // 非汉字字符,如图形符号或ASCII码  
            {
                //              chinese = conversionStr(chinese, "ISO8859-1", "GB2312");
                //              chinese = chinese.substring(0, 1);
                //过滤掉汉字图形符号或ASCII码  
                chinese = "";
            }
        } else {
            int asciiValue = Integer.valueOf(chinese.charAt(0));
            if (!((asciiValue >= 48 && asciiValue <= 57) || (asciiValue >= 65 && asciiValue <= 90) || (asciiValue >= 97 && asciiValue <= 122))) { //如果是特殊字符
                chinese = "";
            }
        }

        return chinese;
    }

    /**
     * 字符串编码转换 
     * @param str 要转换编码的字符串 
     * @param charsetName 原来的编码 
     * @param toCharsetName 转换后的编码 
     * @return 经过编码转换后的字符串
     */
    private static String conversionStr(String str, String charsetName, String toCharsetName) {
        try {
            str = new String(str.getBytes(charsetName), toCharsetName);
        } catch (UnsupportedEncodingException ex) {
            StringManagerUtils.printLog("字符串编码转换异常：" + ex.getMessage(),2);
        }
        return str;
    }

    //    //邮件正则表达式
    private static final Pattern MAIL_PATTERN = Pattern.compile("^([a-z0-9A-Z]+[-|\\.]?)+[a-z0-9A-Z]@([a-z0-9A-Z]+(-[a-z0-9A-Z]+)?\\.)+[a-zA-Z]{2,}$");
    /**
     * 大陆号码或香港号码均可
     */
    public static boolean isPhoneLegal(String str) throws PatternSyntaxException {
        return isChinaPhoneLegal(str) || isHKPhoneLegal(str);
    }

    /**
     * 大陆手机号码11位数，匹配格式：前三位固定格式+后8位任意数
     * 此方法中前三位格式有：
     * 13+任意数
     * 145,147,149
     * 15+除4的任意数(不要写^4，这样的话字母也会被认为是正确的)
     * 166
     * 17+3,5,6,7,8
     * 18+任意数
     * 198,199
     */
    public static boolean isChinaPhoneLegal(String str) throws PatternSyntaxException {
        Matcher m = CHINA_PATTERN.matcher(str);
        return m.matches();
    }

    /**
     * 香港手机号码8位数，5|6|8|9开头+7位任意数
     */
    public static boolean isHKPhoneLegal(String str) throws PatternSyntaxException {

        Matcher m = HK_PATTERN.matcher(str);
        return m.matches();
    }
    /**
     * 邮箱
     */
    public static boolean isMailLegal(String str) throws PatternSyntaxException {
        Matcher m = MAIL_PATTERN.matcher(str);
        return m.matches();
    }

    public static void printLog(String x,int level) {//level 0-普通日志 1-ad交互日志 2-异常信息
        boolean enabled=false;
        if(level==1){
        	enabled=Config.getInstance().configFile.getAp().getOthers().getPrintAdLog();
        }else if(level==2){
        	enabled=Config.getInstance().configFile.getAp().getOthers().getPrintExceptionLog();
        }else{
        	enabled=Config.getInstance().configFile.getAp().getOthers().getPrintLog();
        }
    	
    	if (enabled) {
            System.out.println(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss") + ":" + x);
        }
    }

    public static void printLogObject(Object x) {
        if (Config.getInstance().configFile.getAp().getOthers().getPrintLog()) {
            System.out.println(x);
        }
    }

    /**
     * 16进制颜色
     */
    public static boolean isColor16(String str) throws PatternSyntaxException {
        Matcher m = COLOR_PATTERN.matcher(str);
        return m.matches();
    }

    public static Date addDate(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() + 1000 * 60 * 60 * 24);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }
    
    public static String dateToString(Date date,String formatStr) {
    	String r="";
    	try{
    		DateFormat format = new SimpleDateFormat(formatStr);
        	r = format.format(date);
    	}catch(Exception e){
    		r="";
    	}
    	
    	return r;
    }

    public static Date addDate(Date date, int addDayCount) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        long mm = (long) 1000 * 60 * 60 * 24 * addDayCount;
        Date newDate2 = new Date(date.getTime() + mm);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }

    public static String addDay(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() + 1000 * 60 * 60 * 24);
        String strdate = format.format(newDate2);
        String result = strdate;
        return result;
    }

    public static String addDay(Date date, int addDayCount) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        long mm = (long) 1000 * 60 * 60 * 24 * addDayCount;
        Date newDate2 = new Date(date.getTime() + mm);
        String strdate = format.format(newDate2);
        return strdate;
    }
    
    public static String addHour(Date date, float addHourCount) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        long mm = (long) (1000 * 60 * 60 * addHourCount);
        Date newDate2 = new Date(date.getTime() + mm);
        String strdate = format.format(newDate2);
        return strdate;
    }

    /** 
     * 计算两个日期之间相差的天数 
     * @param smdate 较小的时间
     * @param bdate  较大的时间
     * @return 相差天数
     * @throws ParseException 
     */
    public static int daysBetween(Date smdate, Date bdate) throws ParseException {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
        smdate = sdf.parse(sdf.format(smdate));
        bdate = sdf.parse(sdf.format(bdate));
        Calendar cal = Calendar.getInstance();
        cal.setTime(smdate);
        long time1 = cal.getTimeInMillis();
        cal.setTime(bdate);
        long time2 = cal.getTimeInMillis();
        long between_days = (time2 - time1) / (1000 * 3600 * 24);

        return Integer.parseInt(String.valueOf(between_days));
    }
    
    public static int daysBetween(String startDateStr,String endDateStr,String format) {
    	int r=0;
    	try {
    		DateTimeFormatter formatter = DateTimeFormatter.ofPattern(format);
        	LocalDate startDate = LocalDate.parse(startDateStr, formatter);
        	LocalDate endDate = LocalDate.parse(endDateStr, formatter);
        	long daysBetween = ChronoUnit.DAYS.between(startDate, endDate);
        	r= Integer.parseInt(String.valueOf(daysBetween));
        } catch (DateTimeParseException e) {
        	
        }
    	
    	return r;
    }
    
    public static boolean dateTimeValidation(String dateTimeStr,String format){
    	boolean r=false;
    	DateTimeFormatter formatter = DateTimeFormatter.ofPattern(format);
        try {
            LocalDateTime dateTime = LocalDateTime.parse(dateTimeStr, formatter);
            r=true;
        } catch (DateTimeParseException e) {
        	r=false;
        }
        return r;
    }

    /**
     * 加密 解密
     * 
     * @param toBeProcessed
     *            String
     * @param mode
     *            0 - 加密；其它 - 解密
     * @return String
     */
    public static String encrypt(String toBeProcessed, int mode) {
        String ret = new String();
        // 如果是空直接返回
        if (toBeProcessed == null || toBeProcessed.length() <= 0) {
            return ret;
        }
        // 处理
        int len = toBeProcessed.length();
        int i, j, k, l;
        if (mode == 0) { // 加密
            j = (int)(16 * Math.random() - 16);
            for (i = 1; i <= len; i++) {
                k = j + i % 4;
                ret = String.valueOf((char)(toBeProcessed.charAt(i - 1) + k)) + ret;
            }
            ret += String.valueOf((char)(j + 70));
        } else { // 解密
            l = len - 1;
            j = toBeProcessed.charAt(len - 1) - 70;
            for (i = 1; i <= l; i++) {
                k = j + i % 4;
                ret += String.valueOf((char)(toBeProcessed.charAt(l - i) - k));
            }
        }
        return ret;
    }

    /**
     * 过滤字符串中的非法字符
     * 
     * @param in
     * @return String
     */
    public static String escapeHTMLTags(String in ) {
        if ( in == null || in .length() <= 0) {
            return "";
        }
        // 注意，可以向_temp1末尾添加转义字符，同时也要向_temp2末尾添加替换字符串，并且要以"|"分隔
        // 对于ASCII码大于127的字符，在添加到_temp中时需要以escape方式表示，如：\u00FF表示ASCII码为255的字符
        String _temp1 = "\u0026\u00A9\u00AE\u2122\"\u003C\u003E";
        String _temp2 = "&amp;|&copy;|&reg;|&trade;|&quot;|&lt;|&gt;";

        // Init vars.
        StringBuffer ret = new StringBuffer();
        String _new = "";

        // 先将in中含有的转义后的字符串转换成一般的转义前字符，这样就会正确转换一般字符，
        // 但是会将用户输入的包含在_temp2中的转义后的字符理解成相应的原字符，
        // 比如，用户输入" "，会转换成"&nbsp;"输出，但是用户输入"&nbsp;"就会被认为是" ".
        int i;
        StringTokenizer st1 = new StringTokenizer(_temp2, "|");
        ArrayList escapeArray = new ArrayList();
        while (st1.hasMoreTokens()) {
            String strToken = st1.nextToken();
            escapeArray.add(strToken);
        }
        /*
         * for (i = 0; st1.hasMoreTokens(); i++) { in = replace(in,
         * st1.nextToken(), _temp1.substring(i, i + 1)); }
         */
        // 进行字符转义
        int _length = in .length();
        for (i = 0; i < _length; i++) {
            char t_char = in .charAt(i);
            int _index = _temp1.indexOf(t_char);
            if (_index < 0) {
                // 不存在待转义字符
                ret.append(t_char);
            } else {
                // 存在待转义字符，到_temp2中去查找相应的替换字符串
                _new = (String) escapeArray.get(_index);
                ret.append(_new);
            }
        }
        return ret.toString();
    }

    /**
     * 对输出到js中的特殊字符进行转义处理 如，将\'转换成\\\'
     * 
     * @param in
     * @return
     */
    public static String escapeJSSpecialChar(String in ) {
        String ret = new String();
        if ( in == null || in .length() <= 0) {
            return ret;
        }

        // 把in中的js specail char全部加上\
        ret = in ;
        for (int i = 0; i < jsSpecialChars.length; i++) {
            ret = replace(ret, jsSpecialChars[i], "\\" + jsSpecialChars[i]);
        }
        return ret;
    }

    public static boolean existOrNot(String data[], String key) {
        boolean flag = false;
        if(data!=null){
        	for (String d: data) {
                if (d.equalsIgnoreCase(key)) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static boolean existOrNot(String data[], String key, boolean caseSensitive) {
        boolean flag = false;
        if(data!=null){
        	for (int i = 0; i < data.length; i++) {
                boolean match = false;
                if (caseSensitive) {
                    match = data[i].equals(key);
                } else {
                    match = data[i].equalsIgnoreCase(key);
                }
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static boolean existOrNot(List < String > list, String key, boolean caseSensitive) {
        boolean flag = false;
        if(list!=null){
        	for (int i = 0; i < list.size(); i++) {
                boolean match = false;
                if (caseSensitive) {
                    match = list.get(i).equals(key);
                } else {
                    match = list.get(i).equalsIgnoreCase(key);
                }
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static boolean existOrNot(Map < String, String > map, String str, boolean caseSensitive) {
        boolean flag = false;
        if(map!=null){
        	for (String key: map.keySet()) {
                boolean match = false;
                if (caseSensitive) {
                    match = key.equals(str);
                } else {
                    match = key.equalsIgnoreCase(str);
                }
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }
    
    public static boolean dataMappingKeyExistOrNot(Map < String, DataMapping > map, String str, boolean caseSensitive) {
        boolean flag = false;
        if(map!=null){
        	for (String key: map.keySet()) {
                boolean match = false;
                if (caseSensitive) {
                    match = key.equals(str);
                } else {
                    match = key.equalsIgnoreCase(str);
                }
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static boolean existOrNot(Map < String, String > map, String keyStr, String valueStr, boolean caseSensitive) {
        boolean flag = false;
        if(map!=null){
            for (String key: map.keySet()) {
                boolean match = false;
                if (caseSensitive) {
                    match = key.equals(keyStr) && map.get(key).equals(valueStr);
                } else {
                    match = key.equalsIgnoreCase(keyStr) && map.get(key).equalsIgnoreCase(valueStr);
                }
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static boolean existOrNotByValue(Map < String, String > map, String str, boolean caseSensitive) {
        boolean flag = false;
        if(map!=null){
        	for (String key: map.keySet()) {
                boolean match = false;
                if (caseSensitive) {
                    match = map.get(key).equals(str);
                } else {
                    match = map.get(key).equalsIgnoreCase(str);
                }
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static boolean existOrNot(Map < String, Object > map, String str) {
        boolean flag = false;
        if(map!=null){
            for (String key: map.keySet()) {
                boolean match = false;
                match = key.equals(str);
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static boolean existOrNot(List < Integer > list, int key) {
        boolean flag = false;
        if(list!=null){
            for (int i = 0; i < list.size(); i++) {
                boolean match = false;
                match = list.get(i) == key;
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static String filterHtml(Object oIn) {
        // 如果是空对象，返回空字符串
        if (oIn == null) {
            return "";
        }
        String strIn = oIn.toString();
        return escapeHTMLTags(strIn);
    }

    public static String filterNull(String str) {
        if (str == null) {
            return new String();
        } else {
            return str;
        }
    }

    /**
     * 如果是null对象, 则返回""字符串
     * 
     * @param obj
     *            Object
     * @return String
     */
    public static String filterNullObject(Object obj) {
        if (obj == null) {
            return new String();
        } else {
            return obj.toString();
        }
    }

    public static Date formateComputeDate(Date date) {
        return stringToDate(formatStringDate(date));
    }

    public static String formateStringData(String str) {
        if (str == null || str == "" || str == "-9999.0") {
            str = "&nbsp;";
        }
        return str;
    }

    public static String formatReportPrecisionValue(String value) {
        DecimalFormat df = new DecimalFormat("0.00");
        String result = null;
        if (value == null || value.equals("") || value.equals("null") || value == "null") {
            result = "0";
        } else if (isNum(value) || (value.indexOf("E") > 0 && stringToDouble(value) > 0)) {
            double d = Double.parseDouble(value);
            result = "" + df.format(d);
        } else {
            result = value;
        }
        if(value.endsWith(".00")){
        	value=value.substring(0, value.indexOf(".00"));
        }
        return result;
    }

    public static Date formatSqlDate(String strDate) {
        DateFormat df = new SimpleDateFormat(DATEPATTERN);
        String str = df.format(stringToDate(strDate)); // 将java.util.Date转换为String
        // df.parse(""); //将String 转为成java.util.Date
        java.sql.Date date = java.sql.Date.valueOf(str);
        return date;
    }

    public static String formatStringDate(Date date) {
        String time = null;
        SimpleDateFormat sd = new SimpleDateFormat(DATEPATTERN);
        time = sd.format(date);
        return time;
    }

    /**
     * 如果是null字符串, 则返回""字符串
     * 
     * @param str
     *            String
     * @return String
     */
    public static String getClobContent(Clob content) {
        StringBuffer stringvalue = new StringBuffer(10000);
        try {
            BufferedReader reader = new BufferedReader(content.getCharacterStream());
            char[] temp = new char[50];
            String tmp = null;
            tmp = reader.readLine();
            while (tmp != null) {
                stringvalue.append(tmp);
                tmp = reader.readLine();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return stringvalue.toString();
    }

    public static String getCurrentDayMonth(String date) {
        SimpleDateFormat formatter = new SimpleDateFormat("yyyy-MM");
        return formatter.format(stringToDate(date));
    }

    public static String getCurrentDayYear(String date) {
        SimpleDateFormat formatter = new SimpleDateFormat("yyyy");
        return formatter.format(stringToDate(date));
    }

    public static String getCurrentMonth() {
        SimpleDateFormat formatter = new SimpleDateFormat("yyyy-MM");
        return formatter.format(new Date());
    }

    public static String getCurrentTime() {
        String time = null;
        Date now = new Date();
        SimpleDateFormat f = new SimpleDateFormat(DATEPATTERN);
        time = f.format(now);
        return time;
    }

    public static String getCurrentTime(String format) {
        String time = null;
        Date now = new Date();
        // Calendar cal = Calendar.getInstance();
        // DateFormat df = DateFormat.getDateTimeInstance();
        SimpleDateFormat f = new SimpleDateFormat(format);
        // DateFormat df = DateFormat.getDateInstance();
        time = f.format(now);
        return time;
    }

    public static String getDoublePrecisionValue(String value) {
        DecimalFormat df = new DecimalFormat("0.00");
        String result = null;
        if (value == null || value.equals("")) {
            result = "&nbsp;";
        } else {
            double d = Double.parseDouble(value);
            result = "" + df.format(d);
        }
        return result;
    }

    public static String getEachMonthFirstDay(String date) {
        String startTime = "";
        startTime = date.substring(0, 7) + "-01";
        return startTime;
    }

    /**
     * 从字符串中得到文件路径
     * 
     * @return java.lang.String
     * @param src
     *            java.lang.String
     */
    public static String getFileDir(String str) {
        int idx = str.lastIndexOf("/");
        if (idx == 0)
            return "";
        return str.substring(0, idx);
    }

    /**
     * 从字符串中得到文件名
     * 
     * @return java.lang.String
     * @param src
     *            java.lang.String
     */
    public static String getFileName(String str) {
        int idx = str.lastIndexOf("/") + 1;
        if (idx == 0)
            return "";
        return str.substring(idx);
    }

    public static String getIntPrecisionValue(String value) {
        DecimalFormat df = new DecimalFormat("0");
        String result = null;
        if (value == null || value.equals("")) {
            result = "&nbsp;";
        } else {
            double d = Double.parseDouble(value);
            result = "" + df.format(d);
        }
        return result;
    }

    public static String getLocal() {
        ResourceBundle res = ResourceBundle.getBundle("log4j");
        return res.getString("request_locale");
    }

    /**
     * 获得截取到指定长度后的字符串，多出部分用指定字符串代替。
     * 
     * @param str
     *            需要限定长度的字符串
     * @param length
     *            截取位数,汉字算两位
     * @param more
     *            有更多情况的替换字符串
     * @return 截取后的字符串
     */
    public static String getMoreString(String str, int length, String more) {
        if (str == null || str.equals(""))
            return "";
        else {
            int len = str.length();
            int curLength = 0;
            StringBuffer buf = new StringBuffer();
            boolean isSingleChar;
            boolean hasMore = false;
            for (int i = 0; i < len; i++) {
                isSingleChar = false;
                if (curLength < length) {
                    for (int j = 0; j < ascchars.length; j++) {
                        if (str.charAt(i) == ascchars[j]) {
                            buf.append(str.charAt(i));
                            curLength++;
                            isSingleChar = true;
                            break;
                        }
                    }
                    if (!isSingleChar) {
                        buf.append(str.charAt(i));
                        curLength += 2;
                    }
                } else
                    hasMore = true;
            }
            if (more == null) {
                more = "...";
            }
            if (hasMore)
                return buf.append(more).toString();
            else
                return buf.toString();
        }
    }

    public static String getNextLevel(String maxLevel, int level) {
        String ParentLevel = maxLevel.substring(0, maxLevel.length() - 3);
        String curr = maxLevel.substring(maxLevel.length() - 3, maxLevel.length());
        int iNext = Integer.parseInt(curr) + 1;
        return ParentLevel + leftPad(iNext, level, '0');
    }

    public static String getUniqueID() {
        long tempMill = System.currentTimeMillis();
        String randstr = String.valueOf((int)(10000 * Math.random()));
        synchronized(randlist) {
            if (tempMill > currentMill) {
                currentMill = tempMill;
                randlist.clear();
            } else {
                while (randlist.contains(randstr)) {
                    randstr = String.valueOf((int)(10000 * Math.random()));
                }
                randlist.add(randstr);
            }
        }
        String id = tempMill + "_" + randstr;
        return id;
    }

    public static String integerTransferString(Integer s) {
        return s.toString();
    }

    public static boolean isNotNull(String value) {
        boolean flag = false;
        //if (value != "" || value != null || StringUtils.isNotBlank(value)) {
        if (value != null && value.trim().length() > 0 && (!"".equals(value.trim())) && !"null".equalsIgnoreCase(value)) {
            flag = true;
        }
        return flag;
    }

    public static boolean isNum(String str) {
        return isNotNull(str) && str != null && (str.matches("^[-+]?(([0-9]+)([.]([0-9]+))?|([.]([0-9]+))?)$") || str.matches("^[+-]?(\\d+(\\.\\d*)?|\\.\\d+)([eE][+-]?\\d+)?$"));
    }
    
    /**
     * 判断字符串是否是数字
     */
    public static boolean isNumber(String value) {
        return isNotNull(value) && (isInteger(value) || isDouble(value));
    }
    
    public static boolean isNumberArr(String value,String sign) {
    	boolean r=true;
    	if(!isNotNull(value)){
    		r= false;
    	}else{
    		String[] valueArr=value.split(sign);
    		for(String v:valueArr){
    			if( !(isInteger(v) || isDouble(v)) ){
    				r= false;
    				break;
    			}
    		}
    	}
    	
        return r;
    }

    /**
     * 将数字转化为字符串，并格式化为指定的长度，不够位数的前面补指定字符 Input: 1, 5, '0' Output: "00001"
     * 
     * @return java.lang.String
     * @param value
     *            - 要转换的数字
     * @param number
     *            - 要补齐的位数
     * @param c
     *            char - 补充的字符
     */
    public static String leftPad(int value, int number, char c) {
        String s = "";
        String temp = (new Integer(value)).toString();
        if (temp.length() <= number) {
            for (int i = 0; i < number; i++) {
                s += c;
            }
            s = s.substring(0, number - temp.length()) + temp;
        } else {
            log.info("Error: " + number + "'s length is " + temp.length() + ", it's bigger than " + number + ".");
        }
        return s;
    }

    public static Integer longTransferInteger(Long l) {
        return new Long(l).intValue();
    }

    public static void main(String args[]) {
        String result = StringManagerUtils.replace("id,jh,gtcjsj,cl", "gtcjsj", "to_char(gtcjsj,'YYYY-MM-DD hh24:mi:ss') as gtcjsj");
        // StringManagerUtils.printLog(StringManagerUtils.getCurrentMonth());
        StringManagerUtils.printLogObject(minusMonthDate(StringManagerUtils.stringToDate("2014-01-08")));
        // StringManagerUtils.printLog(showLastMonth("2014-01-31"));
    }

    public static Date minusDate(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() - 1000 * 60 * 60 * 24);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }

    public static String minusDay(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() - 1000 * 60 * 60 * 24);
        String strdate = format.format(newDate2);
        String result = strdate;
        return result;
    }

    public static Date minusFiveDate(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() - (1000 * 60 * 60 * 24) * 3);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }

    public static Date minusFivemDate(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() - (1000 * 60 * 60 * 24) * 5);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }

    public static Date minusMonthDate(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() - (1000 * 60 * 60 * 24) * 60);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }

    public static Date minusTenDate(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() - (1000 * 60 * 60 * 24) * 10);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }

    public static Date minusTwoDate(Date date) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        Date newDate2 = new Date(date.getTime() - 1000 * 60 * 60 * 24 * 2);
        String strdate = format.format(newDate2);
        Date result = StringManagerUtils.stringToDate(strdate);
        return result;
    }

    public static String[] parseString(String data) {
        return data.split(",");
    }

    /**
     * 处理字符串中的单引号 一个单引号变为两个单引号 Liang Yong, Feb 28, 2003
     * 
     * @return java.lang.String
     * @param oldValue
     *            java.lang.String
     */
    public static String processSingleQuote(String oldValue) {
        // Process single quotes
        String newValue = new String();
        if (oldValue != null) {
            char c;
            for (int i = 0; i < oldValue.length(); i++) {
                c = oldValue.charAt(i);
                if (c == '\'') {
                    newValue += c;
                }
                newValue += c;
            }
        }
        return newValue;
    }

    /**
     * 随机生成一个指定长度的整数字符串
     * 
     * @return java.lang.String
     * @param int num - 要生成的字符串长度
     */
    public static String random(int num) {
        String ret = "";
        for (int i = 0; i < num; i++) {
            int randomInt = (int)((java.lang.Math.random()) * 10);
            ret = ret.concat(Integer.toString(randomInt));
        }
        return ret;
    }

    /**
     * 产生指定长度的随机字符串
     * 
     * @param i
     * @return String
     */
    public static String randomString(int i) {
        Random randGen = new Random();
        char numbersAndLetters[] = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

        if (i < 1)
            return null;
        char ac[] = new char[i];
        for (int j = 0; j < ac.length; j++)
            ac[j] = numbersAndLetters[randGen.nextInt(61)];

        return new String(ac);
    }

    /**
     * 将字符串str中出现的oldStr字符串替换为newStr字符串
     * 
     * @param str
     *            要进行替换操作的字符串
     * @param oldStr
     *            原字符串
     * @param newStr
     *            替换字符串
     * @return 替换以后的字符串
     */
    public static String replace(String str, String oldStr, String newStr) {
        String string = str;
        StringBuffer buf = new StringBuffer();
        int index = 0;
        int idx = string.indexOf(oldStr);
        if (idx == -1)
            buf.append(string);
        while (idx != -1) {
            buf.append(string.substring(index, idx)).append(newStr);
            index = idx + oldStr.length();
            idx = string.indexOf(oldStr, index);
            if (idx == -1)
                buf.append(string.substring(index, string.length()));
        }

        return buf.toString();
    }



    public static String replaceAll(String str) {
        String newStr = str.replaceAll("\"", "");
        String result = null;
        result = newStr.trim();
        return result;

    }

    public static String replaceStr(String strSource, String strFrom, String strTo) {
        if (strSource == null) {
            return null;
        }
        int i = 0;
        if ((i = strSource.indexOf(strFrom, i)) >= 0) {
            char[] cSrc = strSource.toCharArray();
            char[] cTo = strTo.toCharArray();
            int len = strFrom.length();
            StringBuffer buf = new StringBuffer(cSrc.length);
            buf.append(cSrc, 0, i).append(cTo);
            i += len;
            int j = i;
            while ((i = strSource.indexOf(strFrom, i)) > 0) {
                buf.append(cSrc, j, i - j).append(cTo);
                i += len;
                j = i;
            }
            buf.append(cSrc, j, cSrc.length - j);
            return buf.toString();
        }
        return strSource;
    }

    public static String showLastMonth(String date) {
        SimpleDateFormat simpleDateFormat = new SimpleDateFormat("yyyy-MM-dd");
        Calendar c = Calendar.getInstance();
        try {
            c.setTime(simpleDateFormat.parse(date));
        } catch (ParseException e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
        }
        // 前一个月的日期：2010-02-28
        c.add(Calendar.MONTH, -1);
        String month = formatStringDate(c.getTime());
        return month;
    }

    public static String spitData(String data) {
        // data = "1-2,1-2,1-3";
        StringBuilder sb = new StringBuilder("");
        String[] datas = data.split(",");
        for (int i = 0; i < datas.length; i++) {
            sb.append("'" + datas[i] + "',");
        }
        data = sb.toString();
        data = data.substring(0, data.length() - 1);
        return data;
    }

    /**
     * 把分割的字符串合成数组
     * 
     * @param src
     * @param delim
     * @return
     */
    public static String[] split(String src, String delim) {
        if (src == null || delim == null)
            return null;
        StringTokenizer st = new StringTokenizer(src, delim);
        Vector vct = new Vector();
        for (; st.hasMoreTokens(); vct.add(st.nextToken()))
        ;
        Object tks[] = vct.toArray();
        String rt[] = new String[vct.size()];
        System.arraycopy(((Object)(tks)), 0, rt, 0, vct.size());
        return rt;
    }

    public static String[] splitString(String s, String separator) {
        return s.split(separator);
    }

    public static boolean stringDataFiter(String value) {
        boolean flag = false;
        String arrays[] = {
            "id",
            "wellName",
            "jhh",
            "bj",
            "bjbz",
            "bjlx",
            "userType",
            "userTitle",
            "userOrgid",
            "userNo",
            "userPhone",
            "userPwd",
            "userName",
            "orgName",
            "resName",
            "jlxName",
            "jslxName",
            "ssjwName",
            "sszcdyName",
            "userInEmail",
            "userId",
            "zjs",
            "ygbh",
            "blx",
            "shzt",
            "roleCode",
            "dwbh",
            "yqcbh",
            "hfbz",
            "rfidkh",
            "bmbh",
            "roleFlag",
            "roleId",
            "jlx",
            "ssjw",
            "sszcdy",
            "jslx",
            "qtlx",
            "sfpfcl",
            "ccjzt",
            "bjb",
            "yjgjb",
            "ejgjb",
            "sjgjb",
            "mdzt",
            "jbh",
            "ygbh",
            "bjjb",
            "",
            "gklx",
            "jlbh",
            "bdbjlx",
            "bdbjjb",
            "ssgldw",
            "bz",
            "dmx",
            "dmy",
            "showLevel",
            "roleLevel",
            "pxbh",
            "signInId",
            "slave",
            "cycle",
            "userQuickLogin",
            "gtcjsj",
            "jsbz",
            "ExtendedDays",
            "groupTimingInterval",
            "groupSavingInterval",
            "user_id",
            "user_name",
            "userid",
            "username"
        };
        for (String str: arrays) {
            if (value.equalsIgnoreCase(str)) {
                flag = true;
            }
        }
        return flag;
    }

    public static boolean clobDataFiter(String value) {
        boolean flag = false;
        String arrays[] = {
            "COMMRANGE",
            "RUNRANGE",
            "RESULTSTRING",
            "RESULTSTRING_E"
        };
        for (String str: arrays) {
            if (value.equalsIgnoreCase(str)) {
                flag = true;
            }
        }
        return flag;

    }
    
    public static boolean generalCalColumnFiter(String value) {
        boolean flag = false;
        String arrays[] = {
        	"calDate",
            "calTime",
            "commstatus",
            "commStatusName",
            "commtime",
            "commtimeefficiency",
            "commrange",
            "runStatus",
            "runStatusName",
            "runtime",
            "runrange",
            "runtimeefficiency"
        };
        for (String str: arrays) {
            if (str.equalsIgnoreCase(value)) {
                flag = true;
            }
        }
        return flag;
    }
    
    public static boolean uplinkDataColumnFiter(String value) {
        boolean flag = false;
        String arrays[] = {
        	"write_PumpGrade",
            "write_FrequencyConversionWithFullnessCoefficientEnable",
            "write_FrequencyConversionWithRodStressExceedingEnable",
            "write_FrequencyConversionEnable_FSDiagramWorkType1201",
            "write_FrequencyConversionEnable_FSDiagramWorkType1202",
            "write_FrequencyConversionEnable_FSDiagramWorkType1203",
            "write_FrequencyConversionEnable_FSDiagramWorkType1204",
            "write_FrequencyConversionEnable_FSDiagramWorkType1205",
            "write_FrequencyConversionEnable_FSDiagramWorkType1206",
            "write_FrequencyConversionEnable_FSDiagramWorkType1207",
            "write_FrequencyConversionEnable_FSDiagramWorkType1208",
            "write_FrequencyConversionEnable_FSDiagramWorkType1209",
            "write_FrequencyConversionEnable_FSDiagramWorkType1210",
            "write_FrequencyConversionEnable_FSDiagramWorkType1212",
            "write_FrequencyConversionEnable_FSDiagramWorkType1213",
            "write_FrequencyConversionEnable_FSDiagramWorkType1214",
            "write_FrequencyConversionEnable_FSDiagramWorkType1215",
            "write_FrequencyConversionEnable_FSDiagramWorkType1216",
            "write_FrequencyConversionEnable_FSDiagramWorkType1217",
            "write_FrequencyConversionEnable_FSDiagramWorkType1218",
            "write_FrequencyConversionEnable_FSDiagramWorkType1219",
            "write_FrequencyConversionEnable_FSDiagramWorkType1220",
            "write_FrequencyConversionEnable_FSDiagramWorkType1221",
            "write_FrequencyConversionEnable_FSDiagramWorkType1222",
            "write_FrequencyConversionEnable_FSDiagramWorkType1223",
            "write_FrequencyConversionEnable_FSDiagramWorkType1224",
            "write_FrequencyConversionEnable_FSDiagramWorkType1225",
            "write_FrequencyConversionEnable_FSDiagramWorkType1226",
            "write_FrequencyConversionEnable_FSDiagramWorkType1227",
            "write_FrequencyConversionEnable_FSDiagramWorkType1230",
            "write_FrequencyConversionEnable_FSDiagramWorkType1232",
            "write_InterlockProtectionEnable",
            "write_InterlockProtectionEnable_FSDiagramWorkType1201",
            "write_InterlockProtectionEnable_FSDiagramWorkType1202",
            "write_InterlockProtectionEnable_FSDiagramWorkType1203",
            "write_InterlockProtectionEnable_FSDiagramWorkType1204",
            "write_InterlockProtectionEnable_FSDiagramWorkType1205",
            "write_InterlockProtectionEnable_FSDiagramWorkType1206",
            "write_InterlockProtectionEnable_FSDiagramWorkType1207",
            "write_InterlockProtectionEnable_FSDiagramWorkType1208",
            "write_InterlockProtectionEnable_FSDiagramWorkType1209",
            "write_InterlockProtectionEnable_FSDiagramWorkType1210",
            "write_InterlockProtectionEnable_FSDiagramWorkType1212",
            "write_InterlockProtectionEnable_FSDiagramWorkType1213",
            "write_InterlockProtectionEnable_FSDiagramWorkType1214",
            "write_InterlockProtectionEnable_FSDiagramWorkType1215",
            "write_InterlockProtectionEnable_FSDiagramWorkType1216",
            "write_InterlockProtectionEnable_FSDiagramWorkType1217",
            "write_InterlockProtectionEnable_FSDiagramWorkType1218",
            "write_InterlockProtectionEnable_FSDiagramWorkType1219",
            "write_InterlockProtectionEnable_FSDiagramWorkType1220",
            "write_InterlockProtectionEnable_FSDiagramWorkType1221",
            "write_InterlockProtectionEnable_FSDiagramWorkType1222",
            "write_InterlockProtectionEnable_FSDiagramWorkType1223",
            "write_InterlockProtectionEnable_FSDiagramWorkType1224",
            "write_InterlockProtectionEnable_FSDiagramWorkType1225",
            "write_InterlockProtectionEnable_FSDiagramWorkType1226",
            "write_InterlockProtectionEnable_FSDiagramWorkType1227",
            "write_InterlockProtectionEnable_FSDiagramWorkType1230",
            "write_InterlockProtectionEnable_FSDiagramWorkType1232"
        };
        for (String str: arrays) {
            if (str.equalsIgnoreCase(value)) {
                flag = true;
            }
        }
        return flag;
    }
    
    public static boolean rodCalColumnFiter(String value) {
        boolean flag = false;
        String arrays[] = {
        	"maxRodStressRatio1",
            "rodStressRangeRatio1",
            "rodMaxStress1",
            "rodMinStress1",
            "rodAllowableStress1",
            "rodFMax1",
            "rodFMin1",
            "maxRodStressRatio2",
            "rodStressRangeRatio2",
            "rodMaxStress2",
            "rodMinStress2",
            "rodAllowableStress2",
            "rodFMax2",
            "rodFMin2",
            "maxRodStressRatio3",
            "rodStressRangeRatio3",
            "rodMaxStress3",
            "rodMinStress3",
            "rodAllowableStress3",
            "rodFMax3",
            "rodFMin3",
            "maxRodStressRatio4",
            "rodStressRangeRatio4",
            "rodMaxStress4",
            "rodMinStress4",
            "rodAllowableStress4",
            "rodFMax4",
            "rodFMin4"
        };
        for (String str: arrays) {
            if (str.equalsIgnoreCase(value)) {
                flag = true;
            }
        }
        return flag;
    }

    public static boolean databaseColumnFiter(String value) {
        boolean flag = false;
        String arrays[] = {
            "ID",
            "WELLID",
            "ACQTIME",
            "COMMSTATUS",
            "COMMTIME",
            "COMMTIMEEFFICIENCY",
            "COMMRANGE",
            "RUNSTATUS",
            "RUNTIMEEFFICIENCY",
            "RUNTIME",
            "RUNRANGE",
            "PRODUCTIONDATA",
            "PUMPINGMODELID",
            "BALANCEINFO",
            "FESDIAGRAMACQTIME",
            "STROKE",
            "SPM",
            "FMAX",
            "FMIN",
            "POSITION_CURVE",
            "ANGLE_CURVE",
            "LOAD_CURVE",
            "POWER_CURVE",
            "CURRENT_CURVE",
            "RESULTCODE",
            "FULLNESSCOEFFICIENT",
            "UPPERLOADLINE",
            "UPPERLOADLINEOFEXACT",
            "LOWERLOADLINE",
            "PUMPFSDIAGRAM",
            "SUBMERGENCE",
            "THEORETICALPRODUCTION",
            "LIQUIDVOLUMETRICPRODUCTION",
            "OILVOLUMETRICPRODUCTION",
            "WATERVOLUMETRICPRODUCTION",
            "AVAILABLEPLUNGERSTROKEPROD_V",
            "PUMPCLEARANCELEAKPROD_V",
            "TVLEAKVOLUMETRICPRODUCTION",
            "SVLEAKVOLUMETRICPRODUCTION",
            "GASINFLUENCEPROD_V",
            "LIQUIDWEIGHTPRODUCTION",
            "OILWEIGHTPRODUCTION",
            "WATERWEIGHTPRODUCTION",
            "AVAILABLEPLUNGERSTROKEPROD_W",
            "PUMPCLEARANCELEAKPROD_W",
            "TVLEAKWEIGHTPRODUCTION",
            "SVLEAKWEIGHTPRODUCTION",
            "GASINFLUENCEPROD_W",
            "AVERAGEWATT",
            "POLISHRODPOWER",
            "WATERPOWER",
            "SURFACESYSTEMEFFICIENCY",
            "WELLDOWNSYSTEMEFFICIENCY",
            "SYSTEMEFFICIENCY",
            "ENERGYPER100MLIFT",
            "AREA",
            "RODFLEXLENGTH",
            "TUBINGFLEXLENGTH",
            "INERTIALENGTH",
            "PUMPEFF1",
            "PUMPEFF2",
            "PUMPEFF3",
            "PUMPEFF4",
            "PUMPEFF",
            "PUMPINTAKEP",
            "PUMPINTAKET",
            "PUMPINTAKEGOL",
            "PUMPINTAKEVISL",
            "PUMPINTAKEBO",
            "PUMPOUTLETP",
            "PUMPOUTLETT",
            "PUMPOUTLETGOL",
            "PUMPOUTLETVISL",
            "PUMPOUTLETBO",
            "RODSTRING",
            "PLUNGERSTROKE",
            "AVAILABLEPLUNGERSTROKE",
            "LEVELCORRECTVALUE",
            "LEVELDIFFERENCEVALUE",
            "CALCPRODUCINGFLUIDLEVEL",
            "NOLIQUIDFULLNESSCOEFFICIENT",
            "NOLIQUIDAVAILABLEPLUNGERSTROKE",
            "SMAXINDEX",
            "SMININDEX",
            "UPSTROKEIMAX",
            "DOWNSTROKEIMAX",
            "UPSTROKEWATTMAX",
            "DOWNSTROKEWATTMAX",
            "IDEGREEBALANCE",
            "WATTDEGREEBALANCE",
            "DELTARADIUS",
            "CRANKANGLE",
            "POLISHRODV",
            "POLISHRODA",
            "PR",
            "TF",
            "LOADTORQUE",
            "CRANKTORQUE",
            "CURRENTBALANCETORQUE",
            "CURRENTNETTORQUE",
            "EXPECTEDBALANCETORQUE",
            "EXPECTEDNETTORQUE",
            "WELLBORESLICE",
            "RESULTSTATUS",
            "SAVETIME",
            "RPM",
            "TORQUE",
            "REMARK"
        };
        for (String str: arrays) {
            if (str.equalsIgnoreCase(value)) {
                flag = true;
            }
        }
        return flag;
    }

    public static boolean stringIsNull(String s) {
        boolean flag = false;
        if (s == null || "".equals(s) || s.trim().length() == 0) {
            flag = true;
        }
        return flag;
    }

    public static Date stringToDate(String strDate) {
        Date s_date = null;
        SimpleDateFormat sdf = new SimpleDateFormat(DATEPATTERN);
        try {
            s_date = (Date) sdf.parse(strDate);
        } catch (ParseException e) {
            e.printStackTrace();
        }
        return s_date;
    }
    
    public static Date stringToDate(String strDate,String simeStamp) {
        Date s_date = null;
        SimpleDateFormat sdf = new SimpleDateFormat(simeStamp);
        try {
            s_date = (Date) sdf.parse(strDate);
        } catch (ParseException e) {
            e.printStackTrace();
        }
        return s_date;
    }
    
    public static long stringToTimeStamp(String time,String simeStamp) {
        Date s_date = null;
        long result=0;
        SimpleDateFormat sdf = new SimpleDateFormat(simeStamp);
        try {
            s_date = (Date) sdf.parse(time);
            result=s_date.getTime();
        } catch (ParseException e) {
            e.printStackTrace();
        }
        return result;
    }
    
    public static String timeStampToString(long time,String simeStamp) {
        DateFormat format = new SimpleDateFormat(simeStamp);
        String strdate = format.format(new Date(time));
        return strdate;
    }

    public static Timestamp stringToTimeStamp(String time) {
        DateFormat format = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        format.setLenient(false);
        Timestamp ts1 = null;
        String str_test = time;
        try {
            long time1 = format.parse(str_test).getTime();
            Timestamp ts = new Timestamp(time1);
            ts1 = Timestamp.valueOf(str_test);
        } catch (ParseException e) {
            e.printStackTrace();
        }
        return ts1;
    }

    public static Integer stringTransferInteger(String s) {
        if (s == null)
            s = "0";
        return new Integer(s).intValue();
    }

    public static String TimeToString(Timestamp ts) {
        // String time = null;
        SimpleDateFormat formatter = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        // 随便怎么转都可以的
        // Date date = formatter.parse(ts);
        String dateString = formatter.format(ts);
        return dateString;
    }

    public static Boolean isNotBlank(String value) {
        Boolean flag = false;
        if (!"null".equalsIgnoreCase(value) && !"".equals(value) && null != value && value.length() > 0) {
            flag = true;
        }
        return flag;
    }

    //把数据库中blob类型转换成String类型
    public static String convertBlobToString(Blob blob) {
        String result = "";
        try {
            ByteArrayInputStream msgContent = (ByteArrayInputStream) blob.getBinaryStream();
            byte[] byte_data = new byte[msgContent.available()];
            msgContent.read(byte_data, 0, byte_data.length);
            result = new String(byte_data);
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return result;
    }

    public static String convertBLOBtoString(Blob BlobContent) {
        byte[] msgContent = null;
        try {
            msgContent = BlobContent.getBytes(1, (int) BlobContent.length());
        } catch (SQLException e1) {
            e1.printStackTrace();
        } // BLOB转换为字节数组
        String newStr = ""; // 返回字符串
        long BlobLength; // BLOB字段长度
        try {
            BlobLength = BlobContent.length(); // 获取BLOB长度
            if (msgContent == null || BlobLength == 0) // 如果为空，返回空值
            {
                return "";
            } else // 处理BLOB为字符串
            {
                newStr = new String(BlobContent.getBytes(1, msgContent.length), "gb2312"); // 简化处理，只取前900字节
                return newStr;
            }
        } catch (Exception e) // oracle异常捕获
        {
            e.printStackTrace();
        }
        return newStr;
    }
    
    public static String dataAccuracyConversion(String value,int bit){
    	String r=value+"";
    	if(StringManagerUtils.isInteger(value+"")){
			r=StringManagerUtils.stringToInteger(value)+"";
		}else{
			BigDecimal bd=new BigDecimal(value);
			r=bd.setScale(bit, RoundingMode.HALF_UP)+"";
		}
    	return r;
    }

    //将字符串转为指定小数点位数的浮点型
    public static float stringToFloat(String value, int bit) {
        StringBuffer buf = new StringBuffer();
        buf.append("0.");
        for (int i = 1; i <= bit; i++) {
            buf.append("0");
        }
        String sbit = buf.toString();
        DecimalFormat sumd = new DecimalFormat(sbit);
        float sum = 0;
        if (StringManagerUtils.isNotNull(value)) {
            sum = Float.parseFloat(value);
        }
        String sumstr = "";
        sumstr = sumd.format(sum);
        sum = Float.parseFloat(sumstr);
        return sum;
    }
    
    public static String doubleToString(double value, int bit) {
        StringBuffer buf = new StringBuffer();
        StringBuffer buf2 = new StringBuffer();
        
        buf.append("0.");
        buf2.append(".");
        for (int i = 1; i <= bit; i++) {
            buf.append("0");
            buf2.append("0");
        }
        String sbit = buf.toString();
        String sbit2 = buf2.toString();
        DecimalFormat sumd = new DecimalFormat(sbit);
        float sum = 0;
        if (StringManagerUtils.isNotNull(value + "")) {
            sum = Float.parseFloat(value + "");
        }
        String sumstr = sumd.format(sum);
        if(sumstr.endsWith(sbit2)){
        	sumstr=sumstr.substring(0, sumstr.indexOf(sbit2));
        }
        return sumstr;
    }

    public static String floatToString(float value, int bit) {
        StringBuffer buf = new StringBuffer();
        StringBuffer buf2 = new StringBuffer();
        
        buf.append("0.");
        buf2.append(".");
        for (int i = 1; i <= bit; i++) {
            buf.append("0");
            buf2.append("0");
        }
        String sbit = buf.toString();
        String sbit2 = buf2.toString();
        DecimalFormat sumd = new DecimalFormat(sbit);
        float sum = 0;
        if (StringManagerUtils.isNotNull(value + "")) {
            sum = Float.parseFloat(value + "");
        }
        String sumstr = sumd.format(sum);
        if(sumstr.endsWith(sbit2)){
        	sumstr=sumstr.substring(0, sumstr.indexOf(sbit2));
        }
        return sumstr;
    }

    public static float stringToFloat(String value) {
        float sum = 0;
        if (StringManagerUtils.isNotNull(value)) {
            try {
                sum = Float.parseFloat(value);
            } catch (Exception e) {
                return 0;
            }
        }
        return sum;
    }

    public static double stringToDouble(String value) {
        double sum = 0;
        if (StringManagerUtils.isNotNull(value)) {
            try {
                sum = Double.parseDouble(value);
            } catch (Exception e) {
                return 0;
            }
        }
        return sum;
    }

    public static boolean stringToBoolean(String value) {
        boolean result = false;
        try {
            if (StringManagerUtils.isNum(value) && StringManagerUtils.stringToInteger(value) > 0) {
                result = true;
            } else {
                result = Boolean.parseBoolean(value);
            }
        } catch (Exception e) {
            return false;
        }
        return result;
    }

    public static int stringToInteger(String value) {
        int sum = 0;
        if (StringManagerUtils.isNotNull(value)) {
            try {
                if (value.contains(".")) {
                    sum = (int) Math.floor(Double.parseDouble(value));
                } else {
                    sum = Integer.parseInt(value);
                }
            } catch (Exception e) {
                return 0;
            }
        }
        return sum;
    }
    
    public static long stringToLong(String value) {
    	long sum = 0;
        if (StringManagerUtils.isNotNull(value)) {
            try {
                if (value.contains(".")) {
                    sum = (long) Math.floor(Double.parseDouble(value));
                } else {
                    sum = Long.parseLong(value);
                }
            } catch (Exception e) {
                return 0;
            }
        }
        return sum;
    }

    //BLOB转字符串	
    public static String BLOBtoString(oracle.sql.BLOB blob) throws SQLException, IOException {
        byte[] bytes;
        BufferedInputStream bis = null;
        bis = new BufferedInputStream(blob.getBinaryStream());
        bytes = new byte[(int) blob.length()];
        int len = bytes.length;
        int offest = 0;
        int read = 0;
        while (offest < len && (read = bis.read(bytes, offest, len - offest)) > 0) {
            offest += read;
        }
        return new String(bytes);

    }
    public static String ClobToString(Clob clob) {
        String reString = "";
        Reader is=null;
        try {
        	is = clob.getCharacterStream(); // 得到流
            BufferedReader br = new BufferedReader(is);
            String s = br.readLine();
            StringBuffer sb = new StringBuffer();
            while (s != null) { // 执行循环将字符串全部取出付值给StringBuffer由StringBuffer转成STRING
                sb.append(s);
                s = br.readLine();
            }
            reString = sb.toString();
        } catch (Exception e) {
            e.printStackTrace();
        } finally{
        	if(is!=null){
        		try {
					is.close();
				} catch (IOException e) {
					e.printStackTrace();
				}
        	}
        }

        return reString;

    }
    //CLOB转字符串
    public static String CLOBtoString(oracle.sql.CLOB clob) throws SQLException, IOException {
    	String result="";
    	if(clob!=null){
    		Reader inStream=null;
    		try {
    			inStream = clob.getCharacterStream();
    			char[] c = new char[(int) clob.length()];
        		inStream.read(c);
        		result = new String(c);  //这里就是最终处理好的Clob字段
    		} catch (Exception e) {
    			e.printStackTrace();
    		}finally{
    			if(inStream!=null){
    				try {
    					inStream.close();
    				} catch (IOException e) {
    					e.printStackTrace();
    				}
    			}
    		}
    	}
    	return result.replaceAll("\r\n", "\n").replaceAll("\n", "");

    }
    
    //CLOB转字符串
    public static String CLOBtoString(Clob clob) throws SQLException, IOException {
    	String result="";
    	if(clob!=null){
    		Reader inStream=null;
    		try {
    			inStream = clob.getCharacterStream();
    			char[] c = new char[(int) clob.length()];
        		inStream.read(c);
        		result = new String(c);  //这里就是最终处理好的Clob字段
    		} catch (Exception e) {
    			e.printStackTrace();
    		}finally{
    			if(inStream!=null){
    				try {
    					inStream.close();
    				} catch (IOException e) {
    					e.printStackTrace();
    				}
    			}
    		}
    	}
    	return result.replaceAll("\r\n", "\n").replaceAll("\n", "");

    }

    //CLOB转字符串
    public static String CLOBObjectToString(Object obj) {
    	String result="";
    	if (obj != null) {
    		if(obj instanceof oracle.sql.CLOB) {
        		try {
					result=CLOBtoString((oracle.sql.CLOB) obj);
				} catch (SQLException | IOException e) {
					e.printStackTrace();
				}
        	}else if(obj instanceof java.sql.Clob){
        		try {
					result=CLOBtoString2((Clob) obj);
				} catch (SQLException | IOException e) {
					e.printStackTrace();
				}
        	}
    	}
    	
    	return result;
    }

    //Clob转字符串
    public static String CLOBtoString2(Clob clob) throws SQLException, IOException {
        if (clob == null) {
            return "";
        }
        
        String  result = clob.getSubString((long)1,(int)clob.length());
        return result;
    }

    /**
     * 判断字符串是否是整数
     */
    public static boolean isInteger(String value) {
    	if(StringManagerUtils.isNotNull(value)){
        	Pattern pattern=Pattern.compile("[+-]?[0-9]+?");
        	Pattern pattern2=Pattern.compile("[+-]?[0-9]+\\.([0-0]+)?");
        	if(pattern.matcher(value).matches() || pattern2.matcher(value).matches()){
        		return true;
        	}else{
        		return false;
        	}
        }else{
        	return false;
        }
    }

    /**
     * 判断字符串是否是浮点数
     */
    public static boolean isDouble(String value) {
        try {
            Double.parseDouble(value);
            if (value.contains("."))
                return true;
            return false;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    

    /**
     * 获取某一天如期
     * days 整数往后推,负数往前移动
     * */
    @SuppressWarnings("static-access")
    public static String getOneDayDateString(int days) {
        Date date = new Date(); //取时间
        Calendar calendar = new GregorianCalendar();
        calendar.setTime(date);
        calendar.add(calendar.DATE, days); //把日期往后增加一天.整数往后推,负数往前移动
        date = calendar.getTime(); //这个时间就是日期往后推一天的结果 
        SimpleDateFormat formatter = new SimpleDateFormat("yyyy-MM-dd");
        String dateString = formatter.format(date);
        return dateString;
    }

    /**
     * 通过URLConnect的方式发送post请求，并返回响应结果
     * 
     * @param url
     *            请求地址
     * @param params
     *            参数列表，例如name=小明&age=8里面的中文要经过Uri.encode编码
     * @param encoding
     *            编码格式
     * @return 服务器响应结果
     */
    public static String sendPostMethod(String url, String param, String encoding, int connectTimeout, int readTimeout) {
        PrintWriter out = null;
        BufferedReader in = null;
        HttpURLConnection conn = null;
        OutputStreamWriter os = null;
        InputStreamReader is = null;
        String result = "";
        if (!StringManagerUtils.isNotNull(encoding)) {
            encoding = "utf-8";
        }
        try {
            URL realUrl = new URL(url);
            // 打开和URL之间的连接
            conn = (HttpURLConnection) realUrl.openConnection();
            // 设置通用的请求属性
            conn.setRequestProperty("accept", "*/*");
            conn.setRequestProperty("connection", "Keep-Alive");
            conn.setRequestProperty("user-agent", "Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1;SV1)");
            //超时设置：未显式指定（<=0）时使用有限默认值，避免远端无响应导致工作线程永久阻塞、停机无法退出
            int effectiveConnectTimeout = connectTimeout > 0 ? connectTimeout : DEFAULT_CONNECT_TIMEOUT_SECONDS;
            int effectiveReadTimeout = readTimeout > 0 ? readTimeout : DEFAULT_READ_TIMEOUT_SECONDS;
            conn.setConnectTimeout(1000 * effectiveConnectTimeout); //连接主机超时设置
            conn.setReadTimeout(1000 * effectiveReadTimeout); //从主机读取数据超时设置

            // 发送POST请求必须设置如下两行
            conn.setDoOutput(true);
            conn.setDoInput(true);
            os = new OutputStreamWriter(conn.getOutputStream(), encoding);
            out = new PrintWriter(os);
            out.print(param);
            out.flush();

            // 定义BufferedReader输入流来读取URL的响应
            if (conn.getResponseCode() == HttpURLConnection.HTTP_OK) {
                is = new InputStreamReader(conn.getInputStream(), encoding); in = new BufferedReader(is);
                String line;
                while ((line = in .readLine()) != null) {
                    result += line;
                }
            } else if (conn.getResponseCode() >= 400) {
                String errorInfo = "";
                is = new InputStreamReader(conn.getErrorStream(), encoding); in = new BufferedReader(is);
                String line;
                while ((line = in .readLine()) != null) {
                    errorInfo += line;
                }
                StringManagerUtils.printLog("错误信息：" + errorInfo,0);
            } else {
                throw new Exception();
            }
        } catch (Exception e) {
            StringManagerUtils.printLog("发送 POST 请求出现异常！" + e,2);
            StringManagerUtils.printLog("url:" + url + ",param:" + param,2);
//            e.printStackTrace();
        } finally {
            try {
                if (os != null) {
                    os.close();
                }
                if (is != null) {
                    is.close();
                }
                if (out != null) {
                    out.close();
                }
                if ( in != null) {
                    in .close();
                }
                if (conn != null) {
                    conn.disconnect();
                }
            } catch (IOException ex) {
                ex.printStackTrace();
            }
        }
        return result;
    }

    public static String sendPostMethod2(String url, String param, String encoding, int connectTimeout, int readTimeout) {
        PrintWriter out = null;
        BufferedReader in = null;
        HttpURLConnection conn = null;
        OutputStreamWriter os = null;
        InputStreamReader is = null;
        String result = "";
        if (!StringManagerUtils.isNotNull(encoding)) {
            encoding = "utf-8";
        }
        try {
            URL realUrl = new URL(url);
            // 打开和URL之间的连接
            conn = (HttpURLConnection) realUrl.openConnection();
            // 设置通用的请求属性
            conn.setRequestProperty("accept", "*/*");
            conn.setRequestProperty("connection", "Keep-Alive");
            conn.setRequestProperty("user-agent", "Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1;SV1)");
            //超时设置：未显式指定（<=0）时使用有限默认值，避免远端无响应导致工作线程永久阻塞、停机无法退出
            int effectiveConnectTimeout = connectTimeout > 0 ? connectTimeout : DEFAULT_CONNECT_TIMEOUT_SECONDS;
            int effectiveReadTimeout = readTimeout > 0 ? readTimeout : DEFAULT_READ_TIMEOUT_SECONDS;
            conn.setConnectTimeout(1000 * effectiveConnectTimeout); //连接主机超时设置
            conn.setReadTimeout(1000 * effectiveReadTimeout); //从主机读取数据超时设置
            os = new OutputStreamWriter(conn.getOutputStream(), encoding);
            out = new PrintWriter(os);
            out.print(param);
            out.flush();

            // 定义BufferedReader输入流来读取URL的响应
            if (conn.getResponseCode() == HttpURLConnection.HTTP_OK) {
                is = new InputStreamReader(conn.getInputStream(), encoding); in = new BufferedReader(is);
                String line;
                while ((line = in .readLine()) != null) {
                    result += line;
                }
                return result;
            } else if (conn.getResponseCode() >= 400) {
                String errorInfo = "";
                is = new InputStreamReader(conn.getInputStream(), encoding); in = new BufferedReader(is);
                String line;
                while ((line = in .readLine()) != null) {
                    errorInfo += line;
                }
                StringManagerUtils.printLog("错误信息：" + errorInfo,0);
            } else {
                throw new Exception();
            }
        } catch (Exception e) {
            StringManagerUtils.printLog("发送 POST 请求出现异常！" + e,2);
            StringManagerUtils.printLog("url:" + url + ",param:" + param,2);
            e.printStackTrace();
        } finally {
            try {
                if (os != null) {
                    os.close();
                }
                if (is != null) {
                    is.close();
                }
                if (out != null) {
                    out.close();
                }
                if ( in != null) {
                    in .close();
                }
                if (conn != null) {
                    conn.disconnect();
                }
            } catch (IOException ex) {
                ex.printStackTrace();
            }
        }
        return "";
    }
    
    public static Boolean checkHttpConnection(String url) {
        HttpURLConnection conn = null;
        Boolean result = false;
        try {
            URL realUrl = new URL(url);
            conn = (HttpURLConnection) realUrl.openConnection();
            conn.setRequestProperty("accept", "*/*");
            conn.setRequestProperty("connection", "Keep-Alive");
            conn.setRequestProperty("user-agent", "Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1;SV1)");

            conn.connect();
            if (conn.getResponseCode() == HttpURLConnection.HTTP_OK) {
                result = true;
            }

        } catch (Exception e) {
            StringManagerUtils.printLog("发送http请求出现异常！" + e,2);
            e.printStackTrace();
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }
        return result;
    }
    
    public static File getFile(String path) {
        File file = null;
        try {
        	file = new File(path);
        } catch (Exception e) {
            e.printStackTrace();
        }
        return file;
    }

    //读文件，返回字符串
    public static String readFile(String path) {
        File file = new File(path);
        BufferedReader reader = null;
        FileReader fr = null;
        String laststr = "";
        try {
            fr = new FileReader(file);
            reader = new BufferedReader(fr);
            String tempString = null;
            int line = 1;
            //一次读入一行，直到读入null为文件结束
            while ((tempString = reader.readLine()) != null) {
                //显示行号
                //StringManagerUtils.printLog("line " + line + ": " + tempString);
                laststr = laststr + tempString;
                line++;
            }
            fr.close();
            reader.close();
        } catch (IOException e) {
            e.printStackTrace();
        } finally {
            if (reader != null) {
                try {
                    reader.close();
                } catch (IOException e1) {}
            }
        }
        return laststr;
    }

    public static String readFile(String path, String encode) {
        String fileContent = "";
        try {
            File f = new File(path);
            if(!f.exists()){
            	if(path.startsWith("/")){
            		path=path.substring(1);
    			}else{
    				path="/"+path;
    			}
            	f = new File(path);
            }
            if (f.isFile() && f.exists()) {
                FileInputStream fs = new FileInputStream(f);
                InputStreamReader read = new InputStreamReader(fs, encode);
                BufferedReader reader = new BufferedReader(read);
                String line;
                while ((line = reader.readLine()) != null) {
                    fileContent += line;
                }
                fs.close();
                read.close();
                reader.close();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return fileContent;
    }

    /*
     * 获取JSONObject中Int变量值
     * 
     * */
    public static int getJSONObjectInt(JSONObject jsonObject, String key) {
        int result = 0;
        try {
            result = jsonObject.getInt(key);
        } catch (Exception e) {
            result = 0;
        }
        return result;
    }

    /*
     * 获取JSONObject中Double变量值
     * 
     * */
    public static double getJSONObjectDouble(JSONObject jsonObject, String key) {
        double result = 0;
        try {
            result = jsonObject.getDouble(key);
        } catch (Exception e) {
            result = 0;
        }
        return result;
    }

    /*
     * 获取JSONObject中String变量值
     * 
     * */
    public static String getJSONObjectString(JSONObject jsonObject, String key) {
        String result = "\"\"";
        try {
            result = jsonObject.getString(key);
        } catch (Exception e) {
            result = "\"\"";
        }
        return result;
    }

    public static String objectToString(Object obj) {

        return obj != null ? obj.toString() : "";
    }

    /** 
     *@Description: 将svg字符串转换为png 
     *@Author: 
     *@param svgCode svg代码 
     *@param pngFilePath  保存的路径 
     *@throws IOException io异常 
     *@throws TranscoderException svg代码异常 
     */
    public static void convertToPng(String svgCode, String pngFilePath) throws IOException, TranscoderException {

        File file = new File(pngFilePath);

        FileOutputStream outputStream = null;
        try {
            file.createNewFile();
            outputStream = new FileOutputStream(file);
            convertToPng(svgCode, outputStream);
        } finally {
            if (outputStream != null) {
                try {
                    outputStream.close();
                } catch (IOException e) {
                    e.printStackTrace();
                }
            }
        }
    }

    /** 
     *@Description: 将svgCode转换成png文件，直接输出到流中 
     *@param svgCode svg代码 
     *@param outputStream 输出流 
     *@throws TranscoderException 异常 
     *@throws IOException io异常 
     */
    public static void convertToPng(String svgCode, OutputStream outputStream) throws TranscoderException, IOException {
        try {
            byte[] bytes = svgCode.getBytes("UTF-8");
            ByteArrayInputStream bi = new ByteArrayInputStream(bytes);
            PNGTranscoder t = new PNGTranscoder();
            TranscoderInput input = new TranscoderInput(bi);
            TranscoderOutput output = new TranscoderOutput(outputStream);
            t.transcode(input, output);
            outputStream.flush();
            bi.close();
        } finally {

            if (outputStream != null) {
                try {
                    outputStream.close();
                } catch (IOException e) {
                    e.printStackTrace();
                }
            }
        }
    }

    /** 
     * 删除单个文件 
     * @param   sPath    被删除文件的文件名 
     * @return 单个文件删除成功返回true，否则返回false 
     */
    public static boolean deleteFile(String sPath) {
        boolean flag = false;
        File file = new File(sPath);
        // 路径为文件且不为空则进行删除  
        if (file.isFile() && file.exists()) {
            file.delete();
            flag = true;
        }
        return flag;
    }

    /** 
     * 删除目录（文件夹）以及目录下的文件 
     * @param   sPath 被删除目录的文件路径 
     * @return  目录删除成功返回true，否则返回false 
     */
    public static boolean deleteDirectory(String sPath) {
        boolean flag = false;
        //如果sPath不以文件分隔符结尾，自动添加文件分隔符  
        if (!sPath.endsWith(File.separator)) {
            sPath = sPath + File.separator;
        }
        File dirFile = new File(sPath);
        //如果dir对应的文件不存在，或者不是一个目录，则退出 
        if (!dirFile.exists() || !dirFile.isDirectory()) {
            return false;
        }
        flag = true;
        //删除文件夹下的所有文件(包括子目录)
        File[] files = dirFile.listFiles();
        for (int i = 0; i < files.length; i++) {
            //删除子文件  
            if (files[i].isFile()) {
                flag = deleteFile(files[i].getAbsolutePath());
                if (!flag) break;
            } //删除子目录  
            else {
                flag = deleteDirectory(files[i].getAbsolutePath());
                if (!flag) break;
            }
        }
        if (!flag) return false;
        //删除当前目录  
        if (dirFile.delete()) {
            return true;
        } else {
            return false;
        }
    }

    /** 
     *  根据路径删除指定的目录或文件，无论存在与否 
     *@param sPath  要删除的目录或文件 
     *@return 删除成功返回 true，否则返回 false。 
     */
    public static boolean deleteFolder(String sPath) {
        boolean flag = false;
        File file = new File(sPath);
        // 判断目录或文件是否存在  
        if (!file.exists()) { // 不存在返回 false  
            return flag;
        } else {
            // 判断是否为文件  
            if (file.isFile()) { // 为文件时调用删除文件方法  
                return deleteFile(sPath);
            } else { // 为目录时调用删除目录方法  
                return deleteDirectory(sPath);
            }
        }
    }
    /**
     * 生成.json格式文件
     */
    public static File createJsonFile(String jsonString, String filePath) {
        // 标记文件生成是否成功
        boolean flag = true;

        // 拼接文件完整路径
        String fullPath = filePath;
        File file = null;
        FileOutputStream fos = null;
        Writer write = null;
        String rawData=jsonString;
        // 生成json格式文件
        try {
            // 保证创建一个新文件
            file = new File(fullPath);
            if (!file.getParentFile().exists()) { // 如果父目录不存在，创建父目录
                file.getParentFile().mkdirs();
            }
            if (file.exists()) { // 如果已存在,删除旧文件
                file.delete();
            }
            file.createNewFile();

            if (jsonString.indexOf("'") != -1) {
                //将单引号转义一下，因为JSON串中的字符串类型可以单引号引起来的  
                jsonString = jsonString.replaceAll("'", "\\'");
            }
            if (jsonString.indexOf("\"") != -1) {
                //将双引号转义一下，因为JSON串中的字符串类型可以单引号引起来的  
                jsonString = jsonString.replaceAll("\"", "\\\"");
            }

            if (jsonString.indexOf("\r\n") != -1) {
                //将回车换行转换一下，因为JSON串中字符串不能出现显式的回车换行  
                jsonString = jsonString.replaceAll("\r\n", "\\u000d\\u000a");
            }
            if (jsonString.indexOf("\n") != -1) {
                //将换行转换一下，因为JSON串中字符串不能出现显式的换行  
                jsonString = jsonString.replaceAll("\n", "\\u000a");
            }

            // 格式化json字符串
            jsonString = toPrettyFormat(jsonString);
            if(!StringManagerUtils.isNotNull(jsonString)){
            	jsonString=rawData;
            }

            // 将格式化后的字符串写入文件
            fos = new FileOutputStream(file);
            write = new OutputStreamWriter(fos, "UTF-8");
            write.write(jsonString);
            write.flush();
        } catch (Exception e) {
            flag = false;
            e.printStackTrace();
        } finally {
            if (fos != null) {
                try {
					fos.close();
				} catch (IOException e) {
					e.printStackTrace();
				}
            }
            if (write != null) {
            	try {
					write.close();
				} catch (IOException e) {
					e.printStackTrace();
				}
            }
        }

        // 返回是否成功的标记
        return file;
    }
    
    public static File createJsonFileWithoutFormat(String jsonString, String filePath) {
        // 标记文件生成是否成功
        boolean flag = true;

        // 拼接文件完整路径
        String fullPath = filePath;
        File file = null;
        FileOutputStream fos = null;
        Writer write = null;
        // 生成json格式文件
        try {
            // 保证创建一个新文件
            file = new File(fullPath);
            if (!file.getParentFile().exists()) { // 如果父目录不存在，创建父目录
                file.getParentFile().mkdirs();
            }
            if (file.exists()) { // 如果已存在,删除旧文件
                file.delete();
            }
            file.createNewFile();

            if (jsonString.indexOf("'") != -1) {
                //将单引号转义一下，因为JSON串中的字符串类型可以单引号引起来的  
                jsonString = jsonString.replaceAll("'", "\\'");
            }
            if (jsonString.indexOf("\"") != -1) {
                //将双引号转义一下，因为JSON串中的字符串类型可以单引号引起来的  
                jsonString = jsonString.replaceAll("\"", "\\\"");
            }

            if (jsonString.indexOf("\r\n") != -1) {
                //将回车换行转换一下，因为JSON串中字符串不能出现显式的回车换行  
                jsonString = jsonString.replaceAll("\r\n", "\\u000d\\u000a");
            }
            if (jsonString.indexOf("\n") != -1) {
                //将换行转换一下，因为JSON串中字符串不能出现显式的换行  
                jsonString = jsonString.replaceAll("\n", "\\u000a");
            }

            // 将格式化后的字符串写入文件
            fos = new FileOutputStream(file);
            write = new OutputStreamWriter(fos, "UTF-8");
            write.write(jsonString);
            write.flush();
        } catch (Exception e) {
            flag = false;
            e.printStackTrace();
        } finally {
            if (fos != null) {
                try {
					fos.close();
				} catch (IOException e) {
					e.printStackTrace();
				}
            }
            if (write != null) {
            	try {
					write.close();
				} catch (IOException e) {
					e.printStackTrace();
				}
            }
        }

        // 返回是否成功的标记
        return file;
    }

    /**
     * 格式化输出JSON字符串
     * @return 格式化后的JSON字符串
     */
    public static String toPrettyFormat(String json) {
    	String result="";
    	if (!StringManagerUtils.isNotNull(json)) {
            return json;
        }
        if (json.indexOf("'") != -1) {
            //将单引号转义一下，因为JSON串中的字符串类型可以单引号引起来的  
            json = json.replaceAll("'", "\\'");
        }
        if (json.indexOf("\"") != -1) {
            //将双引号转义一下，因为JSON串中的字符串类型可以单引号引起来的  
            json = json.replaceAll("\"", "\\\"");
        }

        if (json.indexOf("\r\n") != -1) {
            //将回车换行转换一下，因为JSON串中字符串不能出现显式的回车换行  
            json = json.replaceAll("\r\n", "\\u000d\\u000a");
        }
        if (json.indexOf("\n") != -1) {
            //将换行转换一下，因为JSON串中字符串不能出现显式的换行  
            json = json.replaceAll("\n", "\\u000a");
        }
        
        try{
        	JsonParser jsonParser = new JsonParser();
            Gson gson = new GsonBuilder().setPrettyPrinting().create();
            if(json.startsWith("[")){
            	JsonArray jsonArrey=jsonParser.parse(json).getAsJsonArray();
            	result=gson.toJson(jsonArrey);
            }else if(json.startsWith("{")){
            	JsonObject jsonObject = jsonParser.parse(json).getAsJsonObject();
            	result=gson.toJson(jsonObject);
            }
        } catch (Exception e) {
        	System.out.println(e.toString()+",json:"+json);
            e.printStackTrace();
        }
        
        return result;
    }
    public static String jsonStringFormat(String json) {
        Gson gson = new GsonBuilder().setPrettyPrinting().create();
        JsonParser jp = new JsonParser();
        JsonElement je = jp.parse(json);
        String prettyJsonString = gson.toJson(je);
        return prettyJsonString;
    }


    /** 
     *  按长度截取字符串
     *@param str  源字符串
     *@param length  长度
     *@return 返回字符串list 
     */
    public static List < String > SubStringToList(String str, int length) {
        StringBuffer strbuffer = new StringBuffer(str);
        List < String > strList = new ArrayList < String > ();
        int start = 0;
        int end = start + length;

        while (true) {
            if (start >= strbuffer.length())
                return strList;
            String temp = strbuffer.substring(start, end);
            strList.add(temp);
            start = end;
            end = end + length;
            if (end >= strbuffer.length()) {
                end = strbuffer.length();
            }
        }
    }

    /**
     * 向文件中写入内容
     * @param filepath 文件路径与名称
     * @param newstr  写入的内容
     * @return
     * @throws IOException
     */
    public static boolean writeFileContent(String filepath, String newstr) throws IOException {
        Boolean bool = false;
        String filein = newstr + "\r\n"; //新写入的行，换行
        String temp = "";

        FileInputStream fis = null;
        InputStreamReader isr = null;
        BufferedReader br = null;
        FileOutputStream fos = null;
        PrintWriter pw = null;
        try {
            File file = new File(filepath); //文件路径(包括文件名称)
            //将文件读入输入流
            fis = new FileInputStream(file);
            isr = new InputStreamReader(fis);
            br = new BufferedReader(isr);
            StringBuffer buffer = new StringBuffer();

            //文件原有内容
            for (int i = 0;
                (temp = br.readLine()) != null; i++) {
                buffer.append(temp);
                // 行与行之间的分隔符 相当于"\n"
                buffer = buffer.append(System.getProperty("line.separator"));
            }
            buffer.append(filein);

            fos = new FileOutputStream(file);
            pw = new PrintWriter(fos);
            pw.write(buffer.toString().toCharArray());
            pw.flush();
            bool = true;
        } catch (Exception e) {
            // TODO: handle exception
            e.printStackTrace();
        } finally {
            //不要忘记关闭
            if (pw != null) {
                pw.close();
            }
            if (fos != null) {
                fos.close();
            }
            if (br != null) {
                br.close();
            }
            if (isr != null) {
                isr.close();
            }
            if (fis != null) {
                fis.close();
            }
        }
        return bool;
    }

    // 把json格式的字符串写到文件
    public static boolean writeFile(String filePath, String sets) {
        FileOutputStream fileOutputStream = null;
        OutputStreamWriter writer = null;
        Boolean result = false;
        try {
            fileOutputStream = new FileOutputStream(filePath, false);
            writer = new OutputStreamWriter(fileOutputStream, "UTF-8");
            writer.write(sets);
            result = true;
        } catch (FileNotFoundException e) {
            e.printStackTrace();
            result = false;
        } catch (UnsupportedEncodingException e) {
            e.printStackTrace();
            result = false;
        } catch (IOException e) {
            e.printStackTrace();
            result = false;
        } finally {
            try {
                writer.close();
                fileOutputStream.close();
            } catch (IOException e) {
                e.printStackTrace();
            }
        }

        return result;
    }

    /**
     * 删除文件
     * @param fileName 文件路径及名称
     * @return
     */
    public static boolean delFile(String fileName) {
        Boolean bool = false;
        String filenameTemp = fileName;
        File file = new File(filenameTemp);
        try {
            if (file.exists()) {
                file.delete();
                bool = true;
            }
        } catch (Exception e) {
            // TODO: handle exception
        }
        return bool;
    }

    /**
     * 创建文件
     * @param fileName  文件路径及名称
     * @param filecontent   文件内容
     * @return  是否创建成功，成功则返回true
     */
    public static boolean createFile(String fileName, String filecontent) {
        Boolean bool = false;
        File file = new File(fileName);
        try {
            //如果文件不存在，则创建新的文件
            if (file.exists()) {
                file.delete();
            }
            if (!file.exists()) {
                file.createNewFile();
            }

            StringManagerUtils.writeFileContent(fileName, filecontent);
            bool = true;
        } catch (Exception e) {
            e.printStackTrace();
        }

        return bool;
    }

    //获取json文件路径
    public String getFilePath(String index4Str, String path0) {
        URL url = getClass().getProtectionDomain().getCodeSource().getLocation();
        String path = url.toString();
        int index = path.indexOf(index4Str);
        if (index == -1) {
            index = path.indexOf("WEB-INF");
        }

        if (index == -1) {
            index = path.indexOf("bin");
        }

        path = path.substring(0, index);
        if (path.startsWith("zip")) { // 当class文件在war中时，此时返回zip:D:/...这样的路径
            path = path.substring(4);
        } else if (path.startsWith("file")) { // 当class文件在class文件中时，此时返回file:/D:/...这样的路径
            path = path.substring(5);
        } else if (path.startsWith("jar")) { // 当class文件在jar文件里面时，此时返回jar:file:/D:/...这样的路径
            path = path.substring(9);
        }
        try {
            path = URLDecoder.decode(path, "UTF-8");
        } catch (UnsupportedEncodingException e) {
            e.printStackTrace();
        }
        path = path + path0 + index4Str;
        return path;
    }
    
    public String getFilePath2(String index4Str, String path0) {
        URL url = getClass().getProtectionDomain().getCodeSource().getLocation();
        String path = url.toString();
        int index = path.indexOf(index4Str);
        if (index == -1) {
            index = path.indexOf("WEB-INF");
        }

        if (index == -1) {
            index = path.indexOf("bin");
        }

        path = path.substring(0, index);
        if (path.startsWith("zip")) { // 当class文件在war中时，此时返回zip:D:/...这样的路径
            path = path.substring(4);
        } else if (path.startsWith("file")) { // 当class文件在class文件中时，此时返回file:/D:/...这样的路径
            path = path.substring(5);
        } else if (path.startsWith("jar")) { // 当class文件在jar文件里面时，此时返回jar:file:/D:/...这样的路径
            path = path.substring(9);
        }
        try {
            path = URLDecoder.decode(path, "UTF-8");
        } catch (UnsupportedEncodingException e) {
            e.printStackTrace();
        }
        path = path + path0 + index4Str;
        
        
        String osName = System.getProperty("os.name").toLowerCase();
        
        if(osName.contains("win") && path.startsWith("/")){
        	path = path.substring(1);
        }
        
        return path;
    }
    
    public String getFilePath(String path0) {
        URL url = getClass().getProtectionDomain().getCodeSource().getLocation();
        String path = url.toString();
        int index = path.indexOf("WEB-INF");

        if (index == -1) {
            index = path.indexOf("bin");
        }

        path = path.substring(0, index);
        if (path.startsWith("zip")) { // 当class文件在war中时，此时返回zip:D:/...这样的路径
            path = path.substring(4);
        } else if (path.startsWith("file")) { // 当class文件在class文件中时，此时返回file:/D:/...这样的路径
            path = path.substring(5);
        } else if (path.startsWith("jar")) { // 当class文件在jar文件里面时，此时返回jar:file:/D:/...这样的路径
            path = path.substring(9);
        }
        try {
            path = URLDecoder.decode(path, "UTF-8");
        } catch (UnsupportedEncodingException e) {
            e.printStackTrace();
        }
        path = path + path0 ;
        return path;
    }
    
    public String getFilePath2(String path0) {
        URL url = getClass().getProtectionDomain().getCodeSource().getLocation();
        String path = url.toString();
        int index = path.indexOf("WEB-INF");

        if (index == -1) {
            index = path.indexOf("bin");
        }

        path = path.substring(0, index);
        if (path.startsWith("zip")) { // 当class文件在war中时，此时返回zip:D:/...这样的路径
            path = path.substring(4);
        } else if (path.startsWith("file")) { // 当class文件在class文件中时，此时返回file:/D:/...这样的路径
            path = path.substring(5);
        } else if (path.startsWith("jar")) { // 当class文件在jar文件里面时，此时返回jar:file:/D:/...这样的路径
            path = path.substring(9);
        }
        try {
            path = URLDecoder.decode(path, "UTF-8");
        } catch (UnsupportedEncodingException e) {
            e.printStackTrace();
        }
        path = path + path0 ;
        
        String osName = System.getProperty("os.name").toLowerCase();
        if(osName.contains("win") && path.startsWith("/")){
        	path = path.substring(1);
        }
        return path;
    }


    public static byte[] subBytes(byte[] src, int begin, int count) {
        byte[] bs = new byte[count];
        System.arraycopy(src, begin, bs, 0, count);
        return bs;
    }

    //byte数组转16进制字符串
    public static String bytesToHexString(byte[] src, int rc) {
        StringBuilder stringBuilder = new StringBuilder("");
        if (src == null || src.length <= 0) {
            return null;
        }
        for (int i = 0; i < rc; i++) {
            int v = src[i] & 0xFF;
            String hv = Integer.toHexString(v);
            if (hv.length() < 2) {
                stringBuilder.append(0);
            }
            stringBuilder.append(hv);
            if (i < rc - 1) {
                stringBuilder.append(" ");
            }
        }
        return stringBuilder.toString();
    }

    /**
     * 将16进制字符串转换为byte[]
     * 
     * @param str
     * @return
     */
    public static byte[] hexStringToBytes(String str) {
        if (str == null || str.trim().equals("")) {
            return new byte[0];
        }

        byte[] bytes = new byte[str.length() / 2];
        for (int i = 0; i < str.length() / 2; i++) {
            String subStr = str.substring(i * 2, i * 2 + 2);
            bytes[i] = (byte) Integer.parseInt(subStr, 16);
        }

        return bytes;
    }


    // char转换为byte[2]数组  
    public static byte[] getByteArray(char c) {
        byte[] b = new byte[2];
        b[0] = (byte)((c & 0xff00) >> 8);
        b[1] = (byte)(c & 0x00ff);
        return b;
    }

    // 从byte数组的index处的连续两个字节获得一个char  
    public static char getChar(byte[] arr, int index) {
        return (char)(0xff00 & arr[index] << 8 | (0xff & arr[index + 1]));
    }
    // short转换为byte[2]数组  
    public static byte[] getByteArray(short s) {
        byte[] b = new byte[2];
        b[0] = (byte)((s & 0xff00) >> 8);
        b[1] = (byte)(s & 0x00ff);
        return b;
    }
    // 从byte数组的index处的连续两个字节获得一个short  
    public static short getShort(byte[] arr, int index) {
        return (short)(0xff00 & arr[index] << 8 | (0xff & arr[index + 1]));
    }
    // 从byte数组的index处的连续两个字节获得一个无符号short  
    public static int getUnsignedShort(byte[] arr, int index) {
        return (int)((0xff00 & arr[index] << 8 | (0xff & arr[index + 1])) & 0x0000FFFF);
    }
    public static short getShort(byte data) {
        return (short)(0xff00 & 0x00 << 8 | (0xff & data));
    }
    // int转换为byte[4]数组  
    public static byte[] getByteArray(int i) {
        byte[] b = new byte[4];
        b[0] = (byte)((i & 0xff000000) >> 24);
        b[1] = (byte)((i & 0x00ff0000) >> 16);
        b[2] = (byte)((i & 0x0000ff00) >> 8);
        b[3] = (byte)(i & 0x000000ff);
        return b;
    }
    // 从byte数组的index处的连续4个字节获得一个int  
    public static int getInt(byte[] arr, int index) {
        return (0xff000000 & (arr[index + 0] << 24)) |
            (0x00ff0000 & (arr[index + 1] << 16)) |
            (0x0000ff00 & (arr[index + 2] << 8)) |
            (0x000000ff & arr[index + 3]);
    }
    // float转换为byte[4]数组  
    public static byte[] getByteArray(float f) {
        int intbits = Float.floatToIntBits(f); //将float里面的二进制串解释为int整数  
        return getByteArray(intbits);
    }
    // 从byte数组的index处的连续4个字节获得一个float  
    public static float getFloat(byte[] arr, int index) {
        return Float.intBitsToFloat(getInt(arr, index));
    }
    // 从byte数组的index处的连续4个字节获得一个float 低字节在前 
    public static float getFloatLittle(byte[] arr, int index) {
        byte[] bytes = new byte[4];
        for (int i = 3; i >= 0; i--) {
            bytes[3 - i] = arr[index + i];
        }
        //	    	ByteArrayInputStream bais = new ByteArrayInputStream(bytes);
        //	    	DataInputStream dis=new DataInputStream(bais);
        //	        float flt=dis.readFloat();
        //	        return flt;  
        return Float.intBitsToFloat(getInt(bytes, 0));
    }
    // long转换为byte[8]数组  
    public static byte[] getByteArray(long l) {
        byte b[] = new byte[8];
        b[0] = (byte)(0xff & (l >> 56));
        b[1] = (byte)(0xff & (l >> 48));
        b[2] = (byte)(0xff & (l >> 40));
        b[3] = (byte)(0xff & (l >> 32));
        b[4] = (byte)(0xff & (l >> 24));
        b[5] = (byte)(0xff & (l >> 16));
        b[6] = (byte)(0xff & (l >> 8));
        b[7] = (byte)(0xff & l);
        return b;
    }
    // 从byte数组的index处的连续8个字节获得一个long  
    public static long getLong(byte[] arr, int index) {
        return (0xff00000000000000L & ((long) arr[index + 0] << 56)) |
            (0x00ff000000000000L & ((long) arr[index + 1] << 48)) |
            (0x0000ff0000000000L & ((long) arr[index + 2] << 40)) |
            (0x000000ff00000000L & ((long) arr[index + 3] << 32)) |
            (0x00000000ff000000L & ((long) arr[index + 4] << 24)) |
            (0x0000000000ff0000L & ((long) arr[index + 5] << 16)) |
            (0x000000000000ff00L & ((long) arr[index + 6] << 8)) |
            (0x00000000000000ffL & (long) arr[index + 7]);
    }
    // double转换为byte[8]数组  
    public static byte[] getByteArray(double d) {
        long longbits = Double.doubleToLongBits(d);
        return getByteArray(longbits);
    }
    // 从byte数组的index处的连续8个字节获得一个double  
    public static double getDouble(byte[] arr, int index) {
        return Double.longBitsToDouble(getLong(arr, index));
    }

    // 从byte数组的index处的连续12个字节获得一个时间字符串  
    public static String BCD2TimeString(byte[] arr, int index) {
        String hv = Integer.toHexString(arr[index] & 0xFF);
        return (Integer.toHexString(arr[index] & 0xFF).length() < 2 ? ("0" + Integer.toHexString(arr[index] & 0xFF)) : Integer.toHexString(arr[index] & 0xFF)) +
            (Integer.toHexString(arr[index + 1] & 0xFF).length() < 2 ? ("0" + Integer.toHexString(arr[index + 1] & 0xFF)) : Integer.toHexString(arr[index + 1] & 0xFF)) +
            "-" + (Integer.toHexString(arr[index + 3] & 0xFF).length() < 2 ? ("0" + Integer.toHexString(arr[index + 3] & 0xFF)) : Integer.toHexString(arr[index + 3] & 0xFF)) +
            "-" + (Integer.toHexString(arr[index + 5] & 0xFF).length() < 2 ? ("0" + Integer.toHexString(arr[index + 5] & 0xFF)) : Integer.toHexString(arr[index + 5] & 0xFF)) +
            " " + (Integer.toHexString(arr[index + 7] & 0xFF).length() < 2 ? ("0" + Integer.toHexString(arr[index + 7] & 0xFF)) : Integer.toHexString(arr[index + 7] & 0xFF)) +
            ":" + (Integer.toHexString(arr[index + 9] & 0xFF).length() < 2 ? ("0" + Integer.toHexString(arr[index + 9] & 0xFF)) : Integer.toHexString(arr[index + 9] & 0xFF)) +
            ":" + (Integer.toHexString(arr[index + 11] & 0xFF).length() < 2 ? ("0" + Integer.toHexString(arr[index + 11] & 0xFF)) : Integer.toHexString(arr[index + 11] & 0xFF));
    }

    public static byte[] getCRC16_2(byte[] data) {
        //	        ModBus 通信协议的 CRC ( 冗余循环校验码含2个字节, 即 16 位二进制数。
        //	        CRC 码由发送设备计算, 放置于所发送信息帧的尾部。
        //	                            接收信息设备再重新计算所接收信息 (除 CRC 之外的部分）的 CRC,
        //	                            比较计算得到的 CRC 是否与接收到CRC相符, 如果两者不相符, 则认为数据出错。
        //
        //	        1) 预置 1 个 16 位的寄存器为十六进制FFFF(即全为 1) , 称此寄存器为 CRC寄存器。
        //	        2) 把第一个 8 位二进制数据 (通信信息帧的第一个字节) 与 16 位的 CRC寄存器的低 8 位相异或, 把结果放于 CRC寄存器。
        //	        3) 把 CRC 寄存器的内容右移一位( 朝低位)用 0 填补最高位, 并检查右移后的移出位。
        //	        4) 如果移出位为 0, 重复第 3 步 ( 再次右移一位); 如果移出位为 1, CRC 寄存器与多项式A001 ( 1010 0000 0000 0001) 进行异或。
        //	        5) 重复步骤 3 和步骤 4, 直到右移 8 次,这样整个8位数据全部进行了处理。
        //	        6) 重复步骤 2 到步骤 5, 进行通信信息帧下一个字节的处理。
        //	        7) 将该通信信息帧所有字节按上述步骤计算完成后,得到的16位CRC寄存器的高、低字节进行交换。
        //	        8) 最后得到的 CRC寄存器内容即为 CRC码。

        byte[] crc16_h = {
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x01,
            (byte) 0xC0,
            (byte) 0x80,
            (byte) 0x41,
            (byte) 0x00,
            (byte) 0xC1,
            (byte) 0x81,
            (byte) 0x40
        };

        byte[] crc16_l = {
            (byte) 0x00,
            (byte) 0xC0,
            (byte) 0xC1,
            (byte) 0x01,
            (byte) 0xC3,
            (byte) 0x03,
            (byte) 0x02,
            (byte) 0xC2,
            (byte) 0xC6,
            (byte) 0x06,
            (byte) 0x07,
            (byte) 0xC7,
            (byte) 0x05,
            (byte) 0xC5,
            (byte) 0xC4,
            (byte) 0x04,
            (byte) 0xCC,
            (byte) 0x0C,
            (byte) 0x0D,
            (byte) 0xCD,
            (byte) 0x0F,
            (byte) 0xCF,
            (byte) 0xCE,
            (byte) 0x0E,
            (byte) 0x0A,
            (byte) 0xCA,
            (byte) 0xCB,
            (byte) 0x0B,
            (byte) 0xC9,
            (byte) 0x09,
            (byte) 0x08,
            (byte) 0xC8,
            (byte) 0xD8,
            (byte) 0x18,
            (byte) 0x19,
            (byte) 0xD9,
            (byte) 0x1B,
            (byte) 0xDB,
            (byte) 0xDA,
            (byte) 0x1A,
            (byte) 0x1E,
            (byte) 0xDE,
            (byte) 0xDF,
            (byte) 0x1F,
            (byte) 0xDD,
            (byte) 0x1D,
            (byte) 0x1C,
            (byte) 0xDC,
            (byte) 0x14,
            (byte) 0xD4,
            (byte) 0xD5,
            (byte) 0x15,
            (byte) 0xD7,
            (byte) 0x17,
            (byte) 0x16,
            (byte) 0xD6,
            (byte) 0xD2,
            (byte) 0x12,
            (byte) 0x13,
            (byte) 0xD3,
            (byte) 0x11,
            (byte) 0xD1,
            (byte) 0xD0,
            (byte) 0x10,
            (byte) 0xF0,
            (byte) 0x30,
            (byte) 0x31,
            (byte) 0xF1,
            (byte) 0x33,
            (byte) 0xF3,
            (byte) 0xF2,
            (byte) 0x32,
            (byte) 0x36,
            (byte) 0xF6,
            (byte) 0xF7,
            (byte) 0x37,
            (byte) 0xF5,
            (byte) 0x35,
            (byte) 0x34,
            (byte) 0xF4,
            (byte) 0x3C,
            (byte) 0xFC,
            (byte) 0xFD,
            (byte) 0x3D,
            (byte) 0xFF,
            (byte) 0x3F,
            (byte) 0x3E,
            (byte) 0xFE,
            (byte) 0xFA,
            (byte) 0x3A,
            (byte) 0x3B,
            (byte) 0xFB,
            (byte) 0x39,
            (byte) 0xF9,
            (byte) 0xF8,
            (byte) 0x38,
            (byte) 0x28,
            (byte) 0xE8,
            (byte) 0xE9,
            (byte) 0x29,
            (byte) 0xEB,
            (byte) 0x2B,
            (byte) 0x2A,
            (byte) 0xEA,
            (byte) 0xEE,
            (byte) 0x2E,
            (byte) 0x2F,
            (byte) 0xEF,
            (byte) 0x2D,
            (byte) 0xED,
            (byte) 0xEC,
            (byte) 0x2C,
            (byte) 0xE4,
            (byte) 0x24,
            (byte) 0x25,
            (byte) 0xE5,
            (byte) 0x27,
            (byte) 0xE7,
            (byte) 0xE6,
            (byte) 0x26,
            (byte) 0x22,
            (byte) 0xE2,
            (byte) 0xE3,
            (byte) 0x23,
            (byte) 0xE1,
            (byte) 0x21,
            (byte) 0x20,
            (byte) 0xE0,
            (byte) 0xA0,
            (byte) 0x60,
            (byte) 0x61,
            (byte) 0xA1,
            (byte) 0x63,
            (byte) 0xA3,
            (byte) 0xA2,
            (byte) 0x62,
            (byte) 0x66,
            (byte) 0xA6,
            (byte) 0xA7,
            (byte) 0x67,
            (byte) 0xA5,
            (byte) 0x65,
            (byte) 0x64,
            (byte) 0xA4,
            (byte) 0x6C,
            (byte) 0xAC,
            (byte) 0xAD,
            (byte) 0x6D,
            (byte) 0xAF,
            (byte) 0x6F,
            (byte) 0x6E,
            (byte) 0xAE,
            (byte) 0xAA,
            (byte) 0x6A,
            (byte) 0x6B,
            (byte) 0xAB,
            (byte) 0x69,
            (byte) 0xA9,
            (byte) 0xA8,
            (byte) 0x68,
            (byte) 0x78,
            (byte) 0xB8,
            (byte) 0xB9,
            (byte) 0x79,
            (byte) 0xBB,
            (byte) 0x7B,
            (byte) 0x7A,
            (byte) 0xBA,
            (byte) 0xBE,
            (byte) 0x7E,
            (byte) 0x7F,
            (byte) 0xBF,
            (byte) 0x7D,
            (byte) 0xBD,
            (byte) 0xBC,
            (byte) 0x7C,
            (byte) 0xB4,
            (byte) 0x74,
            (byte) 0x75,
            (byte) 0xB5,
            (byte) 0x77,
            (byte) 0xB7,
            (byte) 0xB6,
            (byte) 0x76,
            (byte) 0x72,
            (byte) 0xB2,
            (byte) 0xB3,
            (byte) 0x73,
            (byte) 0xB1,
            (byte) 0x71,
            (byte) 0x70,
            (byte) 0xB0,
            (byte) 0x50,
            (byte) 0x90,
            (byte) 0x91,
            (byte) 0x51,
            (byte) 0x93,
            (byte) 0x53,
            (byte) 0x52,
            (byte) 0x92,
            (byte) 0x96,
            (byte) 0x56,
            (byte) 0x57,
            (byte) 0x97,
            (byte) 0x55,
            (byte) 0x95,
            (byte) 0x94,
            (byte) 0x54,
            (byte) 0x9C,
            (byte) 0x5C,
            (byte) 0x5D,
            (byte) 0x9D,
            (byte) 0x5F,
            (byte) 0x9F,
            (byte) 0x9E,
            (byte) 0x5E,
            (byte) 0x5A,
            (byte) 0x9A,
            (byte) 0x9B,
            (byte) 0x5B,
            (byte) 0x99,
            (byte) 0x59,
            (byte) 0x58,
            (byte) 0x98,
            (byte) 0x88,
            (byte) 0x48,
            (byte) 0x49,
            (byte) 0x89,
            (byte) 0x4B,
            (byte) 0x8B,
            (byte) 0x8A,
            (byte) 0x4A,
            (byte) 0x4E,
            (byte) 0x8E,
            (byte) 0x8F,
            (byte) 0x4F,
            (byte) 0x8D,
            (byte) 0x4D,
            (byte) 0x4C,
            (byte) 0x8C,
            (byte) 0x44,
            (byte) 0x84,
            (byte) 0x85,
            (byte) 0x45,
            (byte) 0x87,
            (byte) 0x47,
            (byte) 0x46,
            (byte) 0x86,
            (byte) 0x82,
            (byte) 0x42,
            (byte) 0x43,
            (byte) 0x83,
            (byte) 0x41,
            (byte) 0x81,
            (byte) 0x80,
            (byte) 0x40
        };

        int crc = 0x0000ffff;
        int ucCRCHi = 0x00ff;
        int ucCRCLo = 0x00ff;
        int iIndex;
        for (int i = 0; i < data.length; ++i) {
            iIndex = (ucCRCLo ^ data[i]) & 0x00ff;
            ucCRCLo = ucCRCHi ^ crc16_h[iIndex];
            ucCRCHi = crc16_l[iIndex];
        }

        crc = ((ucCRCHi & 0x00ff) << 8) | (ucCRCLo & 0x00ff) & 0xffff;
        //高低位互换，输出符合相关工具对Modbus CRC16的运算
        crc = ((crc & 0xFF00) >> 8) | ((crc & 0x00FF) << 8);


        byte[] CRCByteArr = StringManagerUtils.hexStringToBytes(Integer.toHexString(crc));


        return CRCByteArr;
    }


    public static byte[] getCRC16(byte[] bytes) {
        //CRC寄存器全为1
        int CRC = 0x0000ffff;
        //多项式校验值
        int POLYNOMIAL = 0x0000a001;
        int i, j;
        for (i = 0; i < bytes.length; i++) {
            CRC ^= ((int) bytes[i] & 0x000000ff);
            for (j = 0; j < 8; j++) {
                if ((CRC & 0x00000001) != 0) {
                    CRC >>= 1;
                    CRC ^= POLYNOMIAL;
                } else {
                    CRC >>= 1;
                }
            }
        }
        //结果转换为16进制
        String result = Integer.toHexString(CRC).toUpperCase();
        if (result.length() != 4) {
            StringBuffer sb = new StringBuffer("0000");
            result = sb.replace(4 - result.length(), 4, result).toString();
        }
        //交换高低位
        byte[] CRCByteArr = StringManagerUtils.hexStringToBytes(result.substring(2, 4) + result.substring(0, 2));
        return CRCByteArr;
    }


    public static byte[] linlByteArray(byte[] array1, byte[] array2) {
        if (array1 == null) {
            return array2;
        }

        if (array2 == null) {
            return array1;
        }

        byte[] resultByte = java.util.Arrays.copyOf(array1, array1.length + array2.length);
        for (int i = 0; i < array2.length; i++) {
            resultByte[array1.length + i] = array2[i];
        }
        return resultByte;
    }

    public static String join(Object objarr[], String sign) {
        StringBuffer result = new StringBuffer();
        int length = objarr != null ? objarr.length : 0;
        for (int i = 0; objarr != null && i < length; i++) {
            result.append(objarr[i] + "");
            if (i < length - 1) {
                result.append(sign);
            }
        }
        return result.toString();
    }
    
    public static String join(byte objarr[], String sign) {
        StringBuffer result = new StringBuffer();
        int length = objarr != null ? objarr.length : 0;
        for (int i = 0; objarr != null && i < length; i++) {
            result.append(objarr[i] + "");
            if (i < length - 1) {
                result.append(sign);
            }
        }
        return result.toString();
    }

    public static String join(List < Object > objarr, String sign) {
        StringBuffer result = new StringBuffer();
        int length = objarr != null ? objarr.size() : 0;
        for (int i = 0; objarr != null && i < length; i++) {
            result.append(objarr.get(i) + "");
            if (i < length - 1) {
                result.append(sign);
            }
        }
        return result.toString();
    }

    public static String joinStringArr(String objarr[], String sign) {
        StringBuffer result = new StringBuffer();
        int length = objarr != null ? objarr.length : 0;
        for (int i = 0; objarr != null && i < length; i++) {
            result.append("\"" + objarr[i] + "\"");
            if (i < length - 1) {
                result.append(sign);
            }
        }
        return result.toString();
    }

    public static String joinStringArr(List < String > objarr, String sign) {
        StringBuffer result = new StringBuffer();
        int length = objarr != null ? objarr.size() : 0;
        for (int i = 0; objarr != null && i < length; i++) {
            result.append("\"" + objarr.get(i) + "\"");
            if (i < length - 1) {
                result.append(sign);
            }
        }
        return result.toString();
    }

    public static String joinStringArr2(List < String > objarr, String sign) {
        StringBuffer result = new StringBuffer();
        int length = objarr != null ? objarr.size() : 0;
        for (int i = 0; objarr != null && i < length; i++) {
            result.append("'" + objarr.get(i) + "'");
            if (i < length - 1) {
                result.append(sign);
            }
        }
        return result.toString();
    }
    
    public static String joinStringArr2(String[] objarr, String sign) {
        StringBuffer result = new StringBuffer();
        int length = objarr != null ? objarr.length : 0;
        for (int i = 0; objarr != null && i < length; i++) {
            result.append("'" + objarr[i] + "'");
            if (i < length - 1) {
                result.append(sign);
            }
        }
        return result.toString();
    }

    public static String inChangeToExists(String values, String column) {
        String ids[] = values.split(",");
        String result = "select 1 from (";
        for (int i = 0; i < ids.length; i++) {
            if (i == 0) {
                result += " select " + ids[i] + " a from dual ";
            } else {
                result += "union all select " + ids[i] + " a from dual ";
            }
        }
        result += ") where t." + column + "=a";
        return result;
    }

    public static String getMacAddress() {
        try {
            Enumeration < NetworkInterface > allNetInterfaces = NetworkInterface.getNetworkInterfaces();
            byte[] mac = null;
            while (allNetInterfaces.hasMoreElements()) {
                NetworkInterface netInterface = (NetworkInterface) allNetInterfaces.nextElement();
                if (netInterface.isLoopback() || netInterface.isVirtual() || netInterface.isPointToPoint() || !netInterface.isUp()) {
                    continue;
                } else {
                    mac = netInterface.getHardwareAddress();
                    if (mac != null) {
                        StringBuilder sb = new StringBuilder();
                        for (int i = 0; i < mac.length; i++) {
                            sb.append(String.format("%02X%s", mac[i], (i < mac.length - 1) ? "-" : ""));
                        }
                        if (sb.length() > 0) {
                            return sb.toString();
                        }
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return "";
    }
    //使用 Java 正则表达式,去除两边空格。
    public static String delOutsideSpace(String str) throws Exception {
        if (!isNotNull(str)) {
            return "";
        }
        String regStartSpace = "^[　 ]*";
        String regEndSpace = "[　 ]*$";
        // 连续两个 replaceAll
        // 第一个是去掉前端的空格， 第二个是去掉后端的空格
        String strDelSpace = str.replaceAll(regStartSpace, "").replaceAll(regEndSpace, "");
        return strDelSpace;
    }

    public void arrayCopy(Object src, int srcPos, Object dest, int destPos, int length) {}

    public static String convertStreamToString(InputStream is, String encoding) {
        StringBuilder sb = new StringBuilder();
        try {
            InputStreamReader isr = new InputStreamReader(is, encoding);
            BufferedReader reader = new BufferedReader(isr);
            String line = null;
            while ((line = reader.readLine()) != null) {
                sb.append(line + "\n");
            }
            isr.close();
            reader.close();
        } catch (IOException e) {
            e.printStackTrace();
        } finally {
            try {
                is.close();
            } catch (IOException e) {
                e.printStackTrace();
            }
        }

        return sb.toString();
    }

    public static String getWellRuningRangeJson(String rangeStr) {
        String result = "";
        StringBuffer dynSbf = new StringBuffer();
        if (StringManagerUtils.isNotNull(rangeStr)) {
            dynSbf.append("[");
            String[] wellRunRimeArr = rangeStr.split(";");
            for (int i = 0; i < wellRunRimeArr.length; i++) {
                if ("00:00-24:00".equals(wellRunRimeArr[i]) || "00:00-00:00".equals(wellRunRimeArr[i])) {
                    dynSbf.append("{\"startTime\":\"00:00\",\"endTime\":\"00:00\"}");
                    break;
                } else {
                    String[] tempArr = wellRunRimeArr[i].split("-");
                    dynSbf.append("{\"startTime\":\"" + tempArr[0] + "\",\"endTime\":\"" + tempArr[1] + "\"}");
                }

                if (i < wellRunRimeArr.length - 1) {
                    dynSbf.append(",");
                }
            }
            dynSbf.append("]");
            result = dynSbf.toString();
        } else {
            result = "[{\"startTime\":\"\",\"endTime\":\"\"}]";
        }
        return result;
    }
    
    public static String multiplyDecimal(String a, String b) {
        BigDecimal result = new BigDecimal(a).multiply(new BigDecimal(b));
        return result.stripTrailingZeros().toPlainString();
    }
    
    public static float multiplyDecimal(float a,float b){
    	BigDecimal bd = new BigDecimal(Float.toString(a));
    	float result = bd.multiply(BigDecimal.valueOf(b)).floatValue();
    	return result;
    }
    
    public static String divideDecimal(String a, String b) {
        BigDecimal result = new BigDecimal(a).divide(new BigDecimal(b));
        return result.stripTrailingZeros().toPlainString();
    }
    
    public static float divideDecimal(float a,float b){
    	BigDecimal bd = new BigDecimal(Float.toString(a));
    	float result = bd.divide(BigDecimal.valueOf(b)).floatValue();
    	return result;
    }

    public static String objectToString(Object obj, String dataType) {
        String result = "";
        if ("int".equalsIgnoreCase(dataType) || "uint".equalsIgnoreCase(dataType) || dataType.contains("int")) {
            result = StringManagerUtils.stringToInteger(obj + "") + "";
        } else if ("float32".equalsIgnoreCase(dataType) || "float".equalsIgnoreCase(dataType)) {
            result = StringManagerUtils.stringToFloat(obj + "") + "";
        } else if ("float64".equalsIgnoreCase(dataType)) {
            result = StringManagerUtils.stringToDouble(obj + "") + "";
        } else if ("string".equalsIgnoreCase(dataType)) {
            result = obj + "";
        } else if ("bool".equalsIgnoreCase(dataType) || "boolean".equalsIgnoreCase(dataType)) {
            result = StringManagerUtils.stringToBoolean(obj + "") + "";
        } else if ("asc".equalsIgnoreCase(dataType)) {
            result = obj + "";
        } else if ("bcd".equalsIgnoreCase(dataType)) {
            result = obj + "";
        }
        return result;
    }

    public static String objectToString(Object obj, String dataType, float ratio) {
        String result = "";
        if ("int".equalsIgnoreCase(dataType) || "uint".equalsIgnoreCase(dataType) || dataType.contains("int")) {
            result = StringManagerUtils.stringToInteger(obj + "") + "";
            if (ratio != 0) {
                result = StringManagerUtils.stringToInteger(obj + "") / ratio + "";
            }
        } else if ("float32".equalsIgnoreCase(dataType) || "float".equalsIgnoreCase(dataType)) {
            result = StringManagerUtils.stringToFloat(obj + "") + "";
            if (ratio != 0) {
                result = StringManagerUtils.stringToFloat(obj + "") / ratio + "";
            }
        } else if ("float64".equalsIgnoreCase(dataType)) {
            result = StringManagerUtils.stringToDouble(obj + "") + "";
            if (ratio != 0) {
                result = StringManagerUtils.stringToDouble(obj + "") / ratio + "";
            }
        } else if ("string".equalsIgnoreCase(dataType)) {
            result = obj + "";
        } else if ("bool".equalsIgnoreCase(dataType) || "boolean".equalsIgnoreCase(dataType)) {
            result = StringManagerUtils.stringToBoolean(obj + "") + "";
        } else if ("asc".equalsIgnoreCase(dataType)) {
            result = obj + "";
        } else if ("bcd".equalsIgnoreCase(dataType)) {
            result = obj + "";
        }
        return result;
    }

    public static String objectListToString(List < Object > list, ModbusProtocolConfig.Items item) {
        StringBuffer jsonBuffer = new StringBuffer();
        for (int i = 0; i < list.size(); i++) {
            if (list.get(i) == null && !StringManagerUtils.isNotNull(list.get(i)+"")) {
                jsonBuffer.append(",");
            } else if ("int".equalsIgnoreCase(item.getIFDataType()) || "uint".equalsIgnoreCase(item.getIFDataType()) || item.getIFDataType().contains("int")) {
                String value=list.get(i) + "";
                if(StringManagerUtils.isNum(value)){
                	if(value.toUpperCase().contains("E")){
                    	value=StringManagerUtils.scientificNotationToNormal(value);
                    }else{
                    	value=dataFormat(value,item.getPrec());
                    }
                }
            	jsonBuffer.append(value + ",");
            } else if ("float32".equalsIgnoreCase(item.getIFDataType())) {
            	String value=list.get(i) + "";
            	if(StringManagerUtils.isNum(value)){
            		if(value.toUpperCase().contains("E")){
                    	value=StringManagerUtils.scientificNotationToNormal(value);
                    }else{
                     	value=dataFormat(value,item.getPrec());
                    }
            	}
             	jsonBuffer.append(value + ",");
            } else if ("float64".equalsIgnoreCase(item.getIFDataType())) {
            	 String value=list.get(i) + "";
            	 if(StringManagerUtils.isNum(value)){
            		 if(value.toUpperCase().contains("E")){
                      	value=StringManagerUtils.scientificNotationToNormal(value);
                      }else{
                       	value=dataFormat(value,item.getPrec());
                      }
            	 }
             	 jsonBuffer.append(value + ",");
            } else if ("string".equalsIgnoreCase(item.getIFDataType())) {
                jsonBuffer.append(list.get(i) + ",");
            } else if ("bool".equalsIgnoreCase(item.getIFDataType()) || "boolean".equalsIgnoreCase(item.getIFDataType())) {
                if (list.size() == 1) {
                    jsonBuffer.append(StringManagerUtils.stringToBoolean(list.get(i) + "") + ",");
                } else {
                    jsonBuffer.append((StringManagerUtils.stringToBoolean(list.get(i) + "") ? 1 : 0) + ",");
                }

            } else if ("asc".equalsIgnoreCase(item.getIFDataType())) {
                jsonBuffer.append(list.get(i) + ",");
            } else if ("bcd".equalsIgnoreCase(item.getIFDataType())) {
                jsonBuffer.append(list.get(i) + ",");
            }
        }
        if (jsonBuffer.toString().endsWith(",")) {
            jsonBuffer.deleteCharAt(jsonBuffer.length() - 1);
        }

        return jsonBuffer.toString();
    }

    public static String diagramDataSimplification(String diagramData, int bit) {
        String[] diagramDataArr = diagramData.split(",");
        StringBuffer dataSbf = new StringBuffer();
        for (int i = 0; i < diagramDataArr.length; i++) {
            dataSbf.append(StringManagerUtils.stringToFloat(diagramDataArr[i], bit) + ",");
        }
        if (dataSbf.toString().endsWith(",")) {
            dataSbf.deleteCharAt(dataSbf.length() - 1);
        }
        return dataSbf.toString();
    }

    public static long getTimeDifference(String fromDateStr, String toDateStr, String format) {
        long result = 0;
        try {
            SimpleDateFormat simpleDateFormat = new SimpleDateFormat(format);
            long from = 0;
            if (StringManagerUtils.isNotNull(fromDateStr)) {
                Date fromDate = simpleDateFormat.parse(fromDateStr);
                from = fromDate.getTime();
            }
            Date toDate = simpleDateFormat.parse(toDateStr);
            long to = toDate.getTime();
            result = to - from;
        } catch (ParseException e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
            result = 0;
        }
        return result;
    }
    
    public static boolean isSameDay(String fromDateStr, String toDateStr, String format) {
    	boolean result = false;
    	try {
    		if (!StringManagerUtils.isNotNull(fromDateStr)) {
    			result = true;
    		}else{
    			SimpleDateFormat simpleDateFormat = new SimpleDateFormat(format);
    			Date fromDate = simpleDateFormat.parse(fromDateStr);
                Date toDate = simpleDateFormat.parse(toDateStr);
                result=isSameDay(fromDate,toDate);
    		}
        } catch (ParseException e) {
        	result = false;
        }
    	return result;
    }
    
    public static boolean isSameDay(Date date1, Date date2) {
        Calendar cal1 = Calendar.getInstance();
        cal1.setTime(date1);

        Calendar cal2 = Calendar.getInstance();
        cal2.setTime(date2);

        return cal1.get(Calendar.YEAR) == cal2.get(Calendar.YEAR)
                && cal1.get(Calendar.MONTH) == cal2.get(Calendar.MONTH)
                && cal1.get(Calendar.DAY_OF_MONTH) == cal2.get(Calendar.DAY_OF_MONTH);
    }

    public static long getTimeStamp(String timeStr, String format) {
        long result = 0;
        try {
            SimpleDateFormat simpleDateFormat = new SimpleDateFormat(format);
            if (StringManagerUtils.isNotNull(timeStr)) {
                Date date = simpleDateFormat.parse(timeStr);
                result = date.getTime();
            }
        } catch (ParseException e) {
            // TODO Auto-generated catch block
            e.printStackTrace();
            result = 0;
        }
        return result;
    }

    public static String timeStamp2Date(long seconds, String format) {
        if (format == null || format.isEmpty())
            format = "yyyy-MM-dd HH:mm:ss";
        SimpleDateFormat sdf = new SimpleDateFormat(format);
        return sdf.format(new Date(seconds));
    }

    public static boolean sendEMail(String topic, String content, List < String > receivingAccount) {
        boolean result = false;
        if (receivingAccount == null || receivingAccount.size() == 0) {
            return result;
        }
        String myEMailAccount = Config.getInstance().configFile.getAp().getEmail().getSnedAccount().getAccount();
        String myEMailPassword = Config.getInstance().configFile.getAp().getEmail().getSnedAccount().getPassword(); //YAOLBHNROJWHYCVX  NLEILMQVNBXGRNBT
        String myEMailSMTPHost = Config.getInstance().configFile.getAp().getEmail().getSnedAccount().getSmtpHost();
        String smtpPort = Config.getInstance().configFile.getAp().getEmail().getSnedAccount().getSmtpPort() + "";
        try {
            Properties properties = System.getProperties(); // new Properties();
            //设置邮件服务器
            properties.setProperty("mail.smtp.host", myEMailSMTPHost);
            properties.setProperty("mail.transport.protocol", "smtp");
            properties.setProperty("mail.smtp.auth", "true");

            properties.put("mail.smtp.ssl.enable", "true");
            //SSL加密
            properties.put("mail.smtp.socketFactory.port", smtpPort);
            properties.put("mail.smtp.socketFactory.class", "javax.net.ssl.SSLSocketFactory");
            properties.setProperty("mail.smtp.socketFactory.fallback", "false");
            properties.setProperty("mail.smtp.socketFactory.port", smtpPort);
            //创建session对象
            Session session = Session.getDefaultInstance(properties, new Authenticator() {
                @Override
                protected PasswordAuthentication getPasswordAuthentication() {
                    return new PasswordAuthentication(myEMailAccount, myEMailPassword);
                }
            });

            //开启debug模式
            session.setDebug(false);
            //获取连接对象
            Transport transport = session.getTransport();
            //连接服务器
            transport.connect(myEMailSMTPHost, myEMailAccount, myEMailPassword);
            //创建邮件对象
            MimeMessage mimeMessage = new MimeMessage(session);
            //邮件发送人
            String nick = javax.mail.internet.MimeUtility.encodeText("上海飞舟博源石油装备股份有限公司");
            mimeMessage.setFrom(new InternetAddress(nick + "<" + myEMailAccount + ">"));
            //邮件接收人
            for (int i = 0; i < receivingAccount.size(); i++) {
                if (i == 0) {
                    mimeMessage.setRecipient(MimeMessage.RecipientType.TO, new InternetAddress(receivingAccount.get(i)));
                } else {
                    mimeMessage.addRecipient(MimeMessage.RecipientType.TO, new InternetAddress(receivingAccount.get(i)));
                }
                StringManagerUtils.printLog("发送邮件：" + receivingAccount.get(i) + "," + topic + "," + content,0);
            }
            //邮件标题
            mimeMessage.setSubject(topic);
            //邮件内容
            mimeMessage.setContent(content, "text/html;charset=UTF-8");
            //发件时间
            mimeMessage.setSentDate(new Date());
            //保存设置
            mimeMessage.saveChanges();
            //发送邮件
            transport.sendMessage(mimeMessage, mimeMessage.getAllRecipients());
            //关闭连接
            transport.close();
        } catch (Exception e) {
            result = false;
            for (int i = 0; i < receivingAccount.size(); i++) {
                StringManagerUtils.printLog("发送邮件失败：" + receivingAccount.get(i) + "," + topic + "," + content,2);
            }
            e.printStackTrace();
        }
        return result;
    }

    public static String stringToMD5(String plainText) {
        byte[] secretBytes = null;
        try {
            secretBytes = MessageDigest.getInstance("md5").digest(plainText.getBytes());
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("没有这个md5算法！");
        }
        String md5code = new BigInteger(1, secretBytes).toString(16);
        for (int i = 0; i < 32 - md5code.length(); i++) {
            md5code = "0" + md5code;
        }
        return md5code;
    }

    public static String strGetBytesHex(String s, String charsetName) throws UnsupportedEncodingException {
        StringBuilder rt = new StringBuilder();
        if (null == s) return null;
        byte[] arr;
        if (null != charsetName && charsetName.length() > 0) {
            arr = s.getBytes(charsetName);
        } else {
            arr = s.getBytes();
        }
        if (null == arr) return null;
        for (int i = 0; i < arr.length; ++i) {
            String s2 = Integer.toHexString(arr[i] & 0x0FF).toUpperCase();
            if (s2.length() < 2) s2 = "0" + s2;
            rt.append(s2);
        }
        return rt.toString();
    }

    public static boolean existAcqItem(List < AcqInstanceOwnItem.AcqItem > acqInstanceOwnItemList, String key, boolean caseSensitive) {
        boolean flag = false;
        for (int i = 0; i < acqInstanceOwnItemList.size(); i++) {
            boolean match = false;
            if (caseSensitive) {
                match = key.equals(acqInstanceOwnItemList.get(i).getItemName());
            } else {
                match = key.equalsIgnoreCase(acqInstanceOwnItemList.get(i).getItemName());
            }
            if (match) {
                flag = true;
                break;
            }
        }
        return flag;
    }

    public static boolean existDisplayItem(List < DisplayInstanceOwnItem.DisplayItem > displayItemList, String key, boolean caseSensitive) {
        boolean flag = false;
        for (int i = 0; i < displayItemList.size(); i++) {
            boolean match = false;
            if (caseSensitive) {
                match = key.equals(displayItemList.get(i).getItemName());
            } else {
                match = key.equalsIgnoreCase(displayItemList.get(i).getItemName());
            }
            if (match) {
                flag = true;
                break;
            }
        }
        return flag;
    }
    
    public static boolean existDisplayItem(List < DisplayInstanceOwnItem.DisplayItem > displayItemList, String key, boolean caseSensitive, int type) {
        boolean flag = false;
        for (int i = 0; i < displayItemList.size(); i++) {
            if ((type == 0 && displayItemList.get(i).getType() != 2) || (type == 1 && displayItemList.get(i).getType() == 2)) {
                boolean match = false;
                if (caseSensitive) {
                    match = key.equals(displayItemList.get(i).getItemName());
                } else {
                    match = key.equalsIgnoreCase(displayItemList.get(i).getItemName());
                }
                if (match) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }
    
    public static AcquisitionItemInfo getAcquisitionItem(List<AcquisitionItemInfo> acquisitionItemInfoList,DisplayInstanceOwnItem.DisplayItem displayItem){
    	AcquisitionItemInfo r = null;
    	for (AcquisitionItemInfo acquisitionItemInfo:acquisitionItemInfoList) {
    		boolean match = false;
    		if(displayItem.getType()==0 && displayItem.getBitIndex()>=0){
    			if(acquisitionItemInfo.getColumn().equalsIgnoreCase(displayItem.getItemCode()) && acquisitionItemInfo.getBitIndex().equalsIgnoreCase(displayItem.getBitIndex()+"")){
    				match=true;
    			}
    		}else if(displayItem.getType()==5 && displayItem.getBitIndex()>=0){
    			if(acquisitionItemInfo.getColumn().equalsIgnoreCase(displayItem.getItemCode()) && acquisitionItemInfo.getBitIndex().equalsIgnoreCase(displayItem.getBitIndex()+"")){
    				match=true;
    			}
    		}else{
    			if(acquisitionItemInfo.getColumn().equalsIgnoreCase(displayItem.getItemCode())){
    				match=true;
    			}
    		}
    		
    		if (match) {
                r = acquisitionItemInfo;
                break;
            }
    	}
    	return r;
    }

    public static boolean existDisplayItemCode(List < DisplayInstanceOwnItem.DisplayItem > displayItemList, String key, boolean caseSensitive, int type,int realtimeOrHistory) {
        boolean flag = false;
        for (int i = 0; i < displayItemList.size(); i++) {
            int show=0;
            if(realtimeOrHistory==1){//实时
            	show=displayItemList.get(i).getRealtimeData();
            }if(realtimeOrHistory==2){//历史
            	show=displayItemList.get(i).getHistoryData();
            }
            if(show==1){
            	if ((type == 0 && displayItemList.get(i).getType() != 2) || (type == 1 && displayItemList.get(i).getType() == 2)) {
                    boolean match = false;
                    if (caseSensitive) {
                        match = key.equals(displayItemList.get(i).getItemCode());
                    } else {
                        match = key.equalsIgnoreCase(displayItemList.get(i).getItemCode());
                    }
                    if (match) {
                        flag = true;
                        break;
                    }
                }
            }
        }
        return flag;
    }

    public static boolean stringToArrExistNum(String str, int num) {
        boolean flag = false;
        if (StringManagerUtils.isNotNull(str)) {
            String[] strArr = str.split(",");
            for (String s: strArr) {
                if (StringManagerUtils.stringToInteger(s) == num) {
                    flag = true;
                    break;
                }
            }
        }
        return flag;
    }

    public static String[] stringToStringArray(String src, int length) {
        //检查参数是否合法
        if (null == src || src.equals("")) {
            return null;
        }

        if (length <= 0) {
            return null;
        }
        int n = (src.length() + length - 1) / length; //获取整个字符串可以被切割成字符子串的个数
        String[] split = new String[n];
        for (int i = 0; i < n; i++) {
            if (i < (n - 1)) {
                split[i] = src.substring(i * length, (i + 1) * length);
            } else {
                split[i] = src.substring(i * length);
            }
        }
        return split;
    }


    /**
     * 获取本机IP
     * @return
     */
    public static String getLocalIPAddress() throws IOException {
        InetAddress ia = InetAddress.getLocalHost();
        return ia.getHostAddress();
    }
    
    /**
     * 获取客户端真实IP（兼容内网/外网、直连与同机反向代理）
     * 策略：
     * 1. remoteAddr 非可信代理来源时直接返回，忽略客户端可伪造的代理头；
     * 2. 仅当 remoteAddr 为回环地址、本机网卡地址或配置的可信代理时，
     *    从 X-Forwarded-For 等头中自右向左跳过可信代理，取最左侧第一个合法IP（含内网IP）；
     * 3. 解析失败回退 remoteAddr，并输出调试日志便于现场定位。
     */
    public static final String getIpAddr(final HttpServletRequest request) throws Exception {
        if (request == null) {
            throw new Exception("getIpAddr method HttpServletRequest Object is null");
        }
        String remoteAddr = normalizeIpAddr(request.getRemoteAddr());
        String xff = request.getHeader("x-forwarded-for");
        String realIp = request.getHeader("X-Real-IP");
        String proxy = request.getHeader("Proxy-Client-IP");
        String wlProxy = request.getHeader("WL-Proxy-Client-IP");

        String ipString = remoteAddr;
        if (isTrustedProxy(remoteAddr)) {
            String parsed = extractClientIpFromHeader(xff);
            if (parsed == null) {
                parsed = extractClientIpFromHeader(realIp);
            }
            if (parsed == null) {
                parsed = extractClientIpFromHeader(proxy);
            }
            if (parsed == null) {
                parsed = extractClientIpFromHeader(wlProxy);
            }
            if (parsed != null) {
                ipString = parsed;
            }
        }

        if (IP_DEBUG_LOG) {
            String debugMsg = "【IP解析】remoteAddr=" + remoteAddr + ", X-Forwarded-For=" + xff
                    + ", X-Real-IP=" + realIp + ", Proxy-Client-IP=" + proxy
                    + ", WL-Proxy-Client-IP=" + wlProxy + ", 最终IP=" + ipString;
            log.debug(debugMsg);
            try {
                System.out.println(StringManagerUtils.getCurrentTime("yyyy-MM-dd HH:mm:ss") + ":" + debugMsg);
            } catch (Exception e) {
                System.out.println(debugMsg);
            }
        }
        return ipString;
    }

    /** 保留原实现（仅取 TCP 对端地址），便于对比排查 */
    public static final String getIpAddr2(final HttpServletRequest request) throws Exception {
        if (request == null) {
            throw (new Exception("getIpAddr method HttpServletRequest Object is null"));
        }
        String ipString = request.getRemoteAddr();
        return ipString;
    }

    /** 调试日志开关，默认开启，可通过 -Dap.ipDebugLog=false 关闭 */
    private static final boolean IP_DEBUG_LOG = Boolean.parseBoolean(System.getProperty("ap.ipDebugLog", "true"));

    /** 可通过 -Dap.trustedProxyIps=192.168.1.10,10.0.* 扩展可信代理（默认仅信任回环与本机网卡地址） */
    private static final String TRUSTED_PROXY_IPS = System.getProperty("ap.trustedProxyIps", "");

    private static final Set<String> LOCAL_IP_ADDRESSES = collectLocalIpAddresses();

    private static Set<String> collectLocalIpAddresses() {
        Set<String> ips = new HashSet<String>();
        try {
            Enumeration<NetworkInterface> nis = NetworkInterface.getNetworkInterfaces();
            while (nis != null && nis.hasMoreElements()) {
                Enumeration<InetAddress> addrs = nis.nextElement().getInetAddresses();
                while (addrs != null && addrs.hasMoreElements()) {
                    ips.add(normalizeIpAddr(addrs.nextElement().getHostAddress()));
                }
            }
        } catch (Exception e) {
            // 网卡枚举失败时至少保留回环判断
        }
        return ips;
    }

    /** 规范化回环与 IPv4 映射的 IPv6 地址 */
    private static String normalizeIpAddr(String ip) {
        if (ip == null) {
            return null;
        }
        String val = ip.trim();
        if ("::1".equalsIgnoreCase(val) || "0:0:0:0:0:0:0:1".equals(val)) {
            return "127.0.0.1";
        }
        if (val.toLowerCase().startsWith("::ffff:")) {
            String ipv4 = val.substring(7);
            if (isValidIpv4(ipv4)) {
                return ipv4;
            }
        }
        return val;
    }

    /** 判断是否为可信代理来源 */
    private static boolean isTrustedProxy(String ip) {
        if (ip == null || ip.length() == 0) {
            return false;
        }
        if (ip.startsWith("127.") || "::1".equals(ip) || "0:0:0:0:0:0:0:1".equals(ip)) {
            return true;
        }
        if (LOCAL_IP_ADDRESSES.contains(ip)) {
            return true;
        }
        if (TRUSTED_PROXY_IPS.length() > 0) {
            String[] configured = TRUSTED_PROXY_IPS.split(",");
            for (int i = 0; i < configured.length; i++) {
                String c = normalizeIpAddr(configured[i].trim());
                if (c.equals(ip) || (c.endsWith(".*") && ip.startsWith(c.substring(0, c.length() - 1)))) {
                    return true;
                }
            }
        }
        return false;
    }

    /** 从代理头自右向左跳过可信代理，取最左侧第一个合法客户端IP（含内网IP） */
    private static String extractClientIpFromHeader(String header) {
        if (header == null || header.trim().length() == 0) {
            return null;
        }
        String[] arr = header.split(",");
        for (int i = arr.length - 1; i >= 0; i--) {
            String candidate = normalizeIpAddr(arr[i]);
            if (isValidIp(candidate) && !isTrustedProxy(candidate)) {
                return candidate;
            }
        }
        return null;
    }

    private static boolean isValidIp(String ip) {
        return isValidIpv4(ip) || isValidIpv6(ip);
    }

    private static boolean isValidIpv4(String ip) {
        if (ip == null) {
            return false;
        }
        String[] parts = ip.split("\\.", -1);
        if (parts.length != 4) {
            return false;
        }
        for (int i = 0; i < 4; i++) {
            String p = parts[i];
            if (p.length() == 0 || p.length() > 3) {
                return false;
            }
            for (int j = 0; j < p.length(); j++) {
                if (p.charAt(j) < '0' || p.charAt(j) > '9') {
                    return false;
                }
            }
            if (Integer.parseInt(p) > 255) {
                return false;
            }
        }
        return true;
    }

    private static boolean isValidIpv6(String ip) {
        if (ip == null || ip.indexOf(':') < 0 || ip.length() > 45 || ip.indexOf(' ') >= 0) {
            return false;
        }
        int colonCount = 0;
        for (int i = 0; i < ip.length(); i++) {
            char c = ip.charAt(i);
            if (c == ':') {
                colonCount++;
            } else if (!((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F'))) {
                return false;
            }
        }
        return colonCount >= 2 && colonCount <= 7;
    }

    /** 
     * 获取访问用户的客户端IP（适用于公网与局域网）. 
     */
//    public static final String getIpAddr(final HttpServletRequest request) throws Exception {
//        if (request == null) {
//            throw (new Exception("getIpAddr method HttpServletRequest Object is null"));
//        }
//        String ipString = request.getHeader("x-forwarded-for");
//        if ((!isNotNull(ipString)) || "unknown".equalsIgnoreCase(ipString)) {
//            ipString = request.getHeader("Proxy-Client-IP");
//        }
//        if ((!isNotNull(ipString)) || "unknown".equalsIgnoreCase(ipString)) {
//            ipString = request.getHeader("WL-Proxy-Client-IP");
//        }
//        if ((!isNotNull(ipString)) || "unknown".equalsIgnoreCase(ipString)) {
//            ipString = request.getRemoteAddr();
//        }
//
//        // 多个路由时，取第一个非unknown的ip  
//        final String[] arr = ipString.split(",");
//        for (final String str: arr) {
//            if (!"unknown".equalsIgnoreCase(str)) {
//                ipString = str;
//                break;
//            }
//        }
//
//        return ipString;
//    }

    /**
     * 获取客户端真实IP地址
     * 策略：优先使用 RemoteAddr（直连IP），当 RemoteAddr 为内网IP时，
     * 才从 X-Forwarded-For 等Header中提取公网IP。
     * 保留原始 split 循环逻辑，并增加对内网IP的过滤。
     */
//    public static final String getIpAddr(final HttpServletRequest request) throws Exception {
//        if (request == null) {
//            throw new Exception("getIpAddr method HttpServletRequest Object is null");
//        }
//
//        // ========== 1. 获取所有候选值（用于日志） ==========
//        String xff = request.getHeader("x-forwarded-for");
//        String proxy = request.getHeader("Proxy-Client-IP");
//        String wlProxy = request.getHeader("WL-Proxy-Client-IP");
//        String remoteAddr = request.getRemoteAddr();
//
//        StringManagerUtils.printLog("【IP解析】X-Forwarded-For: " + xff + ", Proxy-Client-IP: " + proxy 
//                + ", WL-Proxy-Client-IP: " + wlProxy + ", RemoteAddr: " + remoteAddr, 0);
//
//        // ========== 2. 优先使用 RemoteAddr ==========
//        String ipString = remoteAddr;
//
//        // 仅当 RemoteAddr 是内网IP时，才从 Header 提取公网IP
//        if (isInternalIp(remoteAddr)) {
//            StringManagerUtils.printLog("【IP解析】RemoteAddr 为内网IP: " + remoteAddr + "，尝试从 Header 提取公网IP", 0);
//
//            // 尝试从 X-Forwarded-For 获取
//            if (isNotNull(xff) && !"unknown".equalsIgnoreCase(xff)) {
//                ipString = xff;
//                StringManagerUtils.printLog("【IP解析】X-Forwarded-For 原始值: " + ipString, 0);
//            }
//
//            // 如果 X-Forwarded-For 无效，尝试 Proxy-Client-IP
//            if (isInternalIp(ipString) || "unknown".equalsIgnoreCase(ipString)) {
//                if (isNotNull(proxy) && !"unknown".equalsIgnoreCase(proxy)) {
//                    ipString = proxy;
//                    StringManagerUtils.printLog("【IP解析】使用 Proxy-Client-IP: " + ipString, 0);
//                }
//            }
//
//            // 如果 Proxy-Client-IP 无效，尝试 WL-Proxy-Client-IP
//            if (isInternalIp(ipString) || "unknown".equalsIgnoreCase(ipString)) {
//                if (isNotNull(wlProxy) && !"unknown".equalsIgnoreCase(wlProxy)) {
//                    ipString = wlProxy;
//                    StringManagerUtils.printLog("【IP解析】使用 WL-Proxy-Client-IP: " + ipString, 0);
//                }
//            }
//
//            // 如果所有 Header 都无效，保留 RemoteAddr
//            if (isInternalIp(ipString) || "unknown".equalsIgnoreCase(ipString)) {
//                ipString = remoteAddr;
//                StringManagerUtils.printLog("【IP解析】所有Header无效，回退到 RemoteAddr: " + ipString, 0);
//            }
//        } else {
//            StringManagerUtils.printLog("【IP解析】RemoteAddr 已是公网IP，直接使用: " + ipString, 0);
//        }
//
//        // ========== 3. ★★★ 最后统一处理：split 循环（放在最后！）★★★ ==========
//        // 无论 ipString 来自 RemoteAddr 还是哪个 Header，都执行分割取第一个有效IP
//        StringManagerUtils.printLog("【IP解析】分割前的 ipString: " + ipString, 0);
//
//        if (isNotNull(ipString)) {
//            final String[] arr = ipString.split(",");
//            StringManagerUtils.printLog("【IP解析】分割后的IP列表: " + java.util.Arrays.toString(arr), 0);
//
//            for (final String str : arr) {
//                String trimmed = str.trim();
//                // 原条件：过滤 "unknown"
//                // 增强：同时过滤内网IP（127.0.0.1 等）
//                if (!"unknown".equalsIgnoreCase(trimmed) && !isInternalIp(trimmed)) {
//                    ipString = trimmed;
//                    StringManagerUtils.printLog("【IP解析】选中有效公网IP: " + ipString, 0);
//                    break;
//                }
//            }
//
//            // ★ 兜底：如果循环后 ipString 仍然是内网IP（比如只有 127.0.0.1），回退到 RemoteAddr
//            if (isInternalIp(ipString)) {
//                StringManagerUtils.printLog("【IP解析】分割后仍为内网IP: " + ipString + "，回退到 RemoteAddr: " + remoteAddr, 0);
//                ipString = remoteAddr;
//            }
//        }
//
//        StringManagerUtils.printLog("【IP解析】最终返回IP: " + ipString, 0);
//        return ipString;
//    }

    /**
     * 判断是否为内网/回环IP（支持 IPv4 和 IPv6）
     */
    private static boolean isInternalIp(String ip) {
        if (ip == null || ip.isEmpty()) {
            return true;
        }
        // IPv4 内网/回环
        if (ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.")) {
            return true;
        }
        if (ip.startsWith("172.16.") || ip.startsWith("172.17.") || ip.startsWith("172.18.") ||
            ip.startsWith("172.19.") || ip.startsWith("172.20.") || ip.startsWith("172.21.") ||
            ip.startsWith("172.22.") || ip.startsWith("172.23.") || ip.startsWith("172.24.") ||
            ip.startsWith("172.25.") || ip.startsWith("172.26.") || ip.startsWith("172.27.") ||
            ip.startsWith("172.28.") || ip.startsWith("172.29.") || ip.startsWith("172.30.") ||
            ip.startsWith("172.31.")) {
            return true;
        }
        // IPv6 回环
        if ("::1".equals(ip) || "0:0:0:0:0:0:0:1".equals(ip)) {
            return true;
        }
        return false;
    }
    
    public static int getHttpPort() {
        try {
            MBeanServer server;
            if (MBeanServerFactory.findMBeanServer(null).size() > 0) {
                server = MBeanServerFactory.findMBeanServer(null).get(0);
            } else {
                log.error("no MBeanServer!");
                return -1;
            }
            Set names = server.queryNames(new ObjectName("Catalina:type=Connector,*"), Query.match(Query.attr("protocol"), Query.value("HTTP/1.1")));
            Iterator iterator = names.iterator();
            if (iterator.hasNext()) {
                ObjectName name = (ObjectName) iterator.next();
                return Integer.parseInt(server.getAttribute(name, "port").toString());
            }
        } catch (Exception e) {
            log.error("getHttpPort", e);
        }
        return -1;
    }

    public String getProjectName() {
        URL url = getClass().getProtectionDomain().getCodeSource().getLocation();
        String path = url.toString();
        String s1 = path.split("webapps")[1].split("WEB-INF")[0].replaceAll("/", "");
        return s1;
    }

    public static String getProjectUrl() {
        StringManagerUtils stringManagerUtils = new StringManagerUtils();
        String networkProtocol = "http";
        String ip = "127.0.0.1";
        int port = StringManagerUtils.getHttpPort();
        String webApp = stringManagerUtils.getProjectName();
        return networkProtocol + "://" + ip + ":" + port + "/" + webApp;
    }
    
    public static String delSpace(String s){
    	return s.replaceAll("\\s*", "").replaceAll("\r\n", "\n").replaceAll("\n", "\r").replaceAll("\r", "").replaceAll("&nbsp;", "").replaceAll("null", "").replaceAll("　", "").replaceAll(" ", "");
    }
    
    public static String removeTrailingSpaces(String str) {
        int i = str.length() - 1;
        while (i >= 0 && Character.isWhitespace(str.charAt(i))) {
            i--;
        }
        return str.substring(0, i + 1);
    }
    
    public static String getRequesrUrl(String ip,int port,String srcUrl){
    	String url="";
    	String networkProtocol = "http";
    	if(srcUrl.startsWith("http")){
    		url=srcUrl;
    	}else{
    		if(srcUrl.startsWith("/")){
    			srcUrl=srcUrl.substring(1);
    		}
    		url=networkProtocol + "://" + ip + ":" + port + "/" + srcUrl;
    	}
    	return url;
    }
    
    public static List<String> getColumnListFromSql(String sql){
    	List<String> colList=new ArrayList<String>();
    	String[] fromArr=sql.split(" from ");
    	if(fromArr.length>1){
    		String slectStr=fromArr[0];
    		if(slectStr.startsWith("select")){
    			slectStr=slectStr.substring(6, slectStr.length()-1);
    		}
    		
    		String[] columnArr=slectStr.split(",");
    		for(int i=0;i<columnArr.length;i++){
    			String col=columnArr[i];
    			if (col.indexOf(" as ") > 0) {
    				col = col.substring(col.indexOf(" as ") + 3).trim();//当该字段中含有 as 时，截取as后的字符串作为字段数据
				} else if (col.indexOf("#") > 0) {
					col = col.substring(col.lastIndexOf("#") + 1);//如果字段中含有“#”截取最后一段作为字段数据
				} else if (col.indexOf(".") > 0) {
					col = col.substring(col.lastIndexOf(".") + 1);//如果字段中含有“.”截取最后一段作为字段数据
				}
    			colList.add("\""+col+"\"");
    		}
    	}
    	return colList;
    }
    
    public static String superscriptToNormal(String str) {
        str = str.replaceAll("⁰", "0");
        str = str.replaceAll("¹", "1");
        str = str.replaceAll("²", "2");
        str = str.replaceAll("³", "3");
        str = str.replaceAll("⁴", "4");
        str = str.replaceAll("⁵", "5");
        str = str.replaceAll("⁶", "6");
        str = str.replaceAll("⁷", "7");
        str = str.replaceAll("⁸", "8");
        str = str.replaceAll("⁹", "9");
        str = str.replaceAll("㎡", "m2");
        return str;
    }
    
    public static String superscript(String str) {
        str = str.replaceAll("0", "⁰");
        str = str.replaceAll("1", "¹");
        str = str.replaceAll("2", "²");
        str = str.replaceAll("3", "³");
        str = str.replaceAll("4", "⁴");
        str = str.replaceAll("5", "⁵");
        str = str.replaceAll("6", "⁶");
        str = str.replaceAll("7", "⁷");
        str = str.replaceAll("8", "⁸");
        str = str.replaceAll("9", "⁹");
        return str;
    }
    
    public static String subscript(String str) {
        str = str.replaceAll("0", "₀");
        str = str.replaceAll("1", "₁");
        str = str.replaceAll("2", "₂");
        str = str.replaceAll("3", "₃");
        str = str.replaceAll("4", "₄");
        str = str.replaceAll("5", "₅");
        str = str.replaceAll("6", "₆");
        str = str.replaceAll("7", "₇");
        str = str.replaceAll("8", "₈");
        str = str.replaceAll("9", "₉");
        return str;
    }
    
    public static CommResponseData.Range getTimeRange(String dateStr,int offsetHour){
    	DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
    	DateFormat format2 = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
    	Date date = StringManagerUtils.stringToDate(dateStr);
    	Date startTime = new Date(date.getTime() + 1000 * 60 * 60 * offsetHour);
    	Date endTime = new Date(startTime.getTime() + 1000 * 60 * 60 * 24);
    	
    	String startTimeStr = format2.format(startTime);
    	String endTimeStr = format2.format(endTime);
    	
    	CommResponseData.Range range = new CommResponseData.Range();
    	range.setStartTime(startTimeStr);
    	range.setEndTime(endTimeStr);
    	return range;
    }
    
    public static boolean timeMatchDate(String timeStr,String dateStr,int offsetHour){
    	boolean result=false;
    	if(isNotNull(timeStr)){
    		try {
    			DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
    	    	DateFormat format2 = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
    	    	
    	    	CommResponseData.Range range= getTimeRange(dateStr,offsetHour);
    			Date currentTime = (Date) format2.parse(timeStr);
    			Date startTime=(Date) format2.parse(range.getStartTime());
    	    	Date endTime=(Date) format2.parse(range.getEndTime());
    	    	
    	    	if(currentTime.getTime()>startTime.getTime() && startTime.getTime()<=endTime.getTime()){
    	    		result=true;
    	    	}
    		} catch (ParseException e) {
    			e.printStackTrace();
    		}
    	}
    	return result;
    }
    
    public static CommResponseData.Range getTimeRange(String dateStr,int offsetDay,int offsetHour){
    	DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
    	DateFormat format2 = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
    	Date date = StringManagerUtils.stringToDate(dateStr);
    	Date startTime = new Date(date.getTime()+(1000 * 60 * 60 * 24 * offsetDay)  + (1000 * 60 * 60 * offsetHour));
    	Date endTime = new Date(date.getTime() + 1000 * 60 * 60 * 24 + (1000 * 60 * 60 * offsetHour));
    	
    	String startTimeStr = format2.format(startTime);
    	String endTimeStr = format2.format(endTime);
    	
    	CommResponseData.Range range = new CommResponseData.Range();
    	range.setStartTime(startTimeStr);
    	range.setEndTime(endTimeStr);
    	return range;
    }
    
    public static boolean timeMatchDate(String timeStr,String dateStr,int offsetDay,int offsetHour){
    	boolean result=false;
    	if(isNotNull(timeStr)){
    		try {
    			DateFormat format = new SimpleDateFormat("yyyy-MM-dd");
    	    	DateFormat format2 = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
    	    	
    	    	CommResponseData.Range range= getTimeRange(dateStr,offsetDay,offsetHour);
    			Date currentTime = (Date) format2.parse(timeStr);
    			Date startTime=(Date) format2.parse(range.getStartTime());
    	    	Date endTime=(Date) format2.parse(range.getEndTime());
    	    	
    	    	if(currentTime.getTime()>startTime.getTime() && startTime.getTime()<=endTime.getTime()){
    	    		result=true;
    	    	}
    		} catch (ParseException e) {
    			e.printStackTrace();
    		}
    	}
    	return result;
    }
    
    
    public static boolean timeMatchDate(String timeStr,String startStr,String endStr,String formatStr){
    	boolean result=false;
		try {
			DateFormat format = new SimpleDateFormat(formatStr);
			if(isNotNull(timeStr)){
				Date currentTime = (Date) format.parse(timeStr);
				Date startTime=(Date) format.parse(startStr);
		    	Date endTime=(Date) format.parse(endStr);
		    	if(currentTime.getTime()>=startTime.getTime() && currentTime.getTime()<=endTime.getTime()){
		    		result=true;
		    	}
			}
		} catch (ParseException e) {
			e.printStackTrace();
		}
    	return result;
    }
    
    /**
     * 获取指定时间对应的毫秒数
     * 
     * @param time
     *            "HH:mm:ss"
     * @return
     */
    public static long getTimeMillis(String time) {
        try {
            DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
            DateFormat dayFormat = new SimpleDateFormat("yyyy-MM-dd");
            Date curDate = dateFormat.parse(dayFormat.format(new Date()) + " " + time);
            return curDate.getTime();
        } catch (ParseException e) {
            e.printStackTrace();
            return 0;
        }
    }
    
    public static List<String> getTimeRangeList(String dateStr,int offsetHour,int interval) {
    	CommResponseData.Range range= getTimeRange(dateStr,offsetHour);
    	List<String> timeList=new ArrayList<>();
    	DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        DateFormat dayFormat = new SimpleDateFormat("yyyy-MM-dd");
    	int index=1;
    	do{
    		try {
				long time=((Date) dateFormat.parse(range.getStartTime())).getTime()+(interval*index*60*60*1000);
				String startTimeStr = dateFormat.format(time);
				timeList.add(startTimeStr);
				index++;
			} catch (ParseException e) {
				e.printStackTrace();
			}
    	}while(interval*index<=24);
    	
    	return timeList;
    }
    
    public static List<String> getTimeRangeList(String dateStr,int offsetHour,int interval,String dayFormatStr) {
    	CommResponseData.Range range= getTimeRange(dateStr,offsetHour);
    	List<String> timeList=new ArrayList<>();
    	DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        DateFormat dayFormat = new SimpleDateFormat(dayFormatStr);
    	int index=1;
    	do{
    		try {
				long time=((Date) dateFormat.parse(range.getStartTime())).getTime()+(interval*index*60*60*1000);
				String startTimeStr = dateFormat.format(time);
				timeList.add(startTimeStr);
				index++;
			} catch (ParseException e) {
				e.printStackTrace();
			}
    	}while(interval*index<=24);
    	
    	return timeList;
    }
    
    public static List<String> getDailyTimeList(String dateStr,int offsetHour,int interval) {
    	CommResponseData.Range range= getTimeRange(dateStr,offsetHour);
    	List<String> timeList=new ArrayList<>();
    	DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        DateFormat timeFormat = new SimpleDateFormat("HH:mm:ss");
    	int index=1;
    	do{
    		try {
				long time=((Date) dateFormat.parse(range.getStartTime())).getTime()+(interval*index*60*60*1000);
				String startTimeStr = timeFormat.format(time);
				timeList.add(startTimeStr);
				index++;
			} catch (ParseException e) {
				e.printStackTrace();
			}
    	}while(interval*index<=24);
    	
    	return timeList;
    }
    
    public static String timeFormatConverter(String timeStr,String fromFormat,String toFormat){
    	String r="";
    	if(StringManagerUtils.isNotNull(timeStr) && StringManagerUtils.isNotNull(fromFormat) && StringManagerUtils.isNotNull(toFormat)){
			try {
				DateFormat fromTimeFormat = new SimpleDateFormat(fromFormat);
	            DateFormat toTimeFormat = new SimpleDateFormat(toFormat);
				long time = ((Date) fromTimeFormat.parse(timeStr)).getTime();
				r = toTimeFormat.format(time);
			} catch (ParseException e) {
				e.printStackTrace();
			}
    	}
    	return r;
    }
    
    public static String getTimeDiff(long startTime,long endTime){
    	long diffTime=endTime-startTime;
    	double durationTime=0;
    	String timeUnit="";
    	if(diffTime<1000){
    		timeUnit="ns";
    		durationTime=(double)(Math.round(diffTime*100)/100.0);
    	}else if(diffTime>=1000 && diffTime<1000*1000){
    		timeUnit="us";
    		durationTime=(double)(Math.round(diffTime*100/1000)/100.0);
    	}else if(diffTime>=1000*1000 && diffTime<1000*1000*1000){
    		timeUnit="ms";
    		durationTime=(double)(Math.round(diffTime*100/(1000*1000))/100.0);
    	}else if(diffTime>=1000*1000*1000){
    		timeUnit="s";
    		durationTime=(double)(Math.round(diffTime*100/(1000*1000*1000))/100.0);
    	}
    	return durationTime+timeUnit;
    }
    
    public static boolean arrStrMatch(String s1,String s2){
    	boolean m=true;
    	if(StringManagerUtils.isNotNull(s1)){
    		String[] arr1=s1.split(",");
    		if(StringManagerUtils.isNotNull(s2)){
    			String[] arr2=s1.split(",");
    			for(int i=0;i<arr2.length;i++){
    				if(!StringManagerUtils.existOrNot(arr1, arr2[i])){
    					m=false;
    					break;
    				}
    			}
    		}else{
    			m=true;
    		}
    	}else {
    		m=false;
    	}
    	return m;
    }
    
    public static int getModuleRightFlagFromMatrix(String matrix,int type){
		int flag=0;
		if(StringManagerUtils.isNotNull(matrix) && matrix.split(",").length==3 && type<3){
			flag=StringManagerUtils.stringToInteger(matrix.split(",")[type]);
		}
		return flag;
	}
    
    public static String byteToHumanStr(long b){
    	String unit="b";
    	String r="";
    	if(b<1024){
    		r=b+unit;
    	}else if(b>=1024 && b<1024*1024){
    		unit="kb";
    		double kb=(double)(b/1024);
    		r=kb+unit;
    	}else if(b>=1024*1024 && b<1024*1024*1024){
    		unit="mb";
    		double mb=(double)(b/(1024*1024));
    		r=mb+unit;
    	}else if(b>=1024*1024*1024 && b<1024*1024*1024*1024){
    		unit="gb";
    		double gb=(double)(b/(1024*1024*1024));
    		r=gb+unit;
    	}
    	
    	return r;
    }
    
    public static String scientificNotationToNormal(String dataStr){
    	double scientificNotation =StringManagerUtils.stringToDouble(dataStr);
        BigDecimal bd = new BigDecimal(scientificNotation);
        String decimalString = bd.toPlainString();
        return decimalString;
    }
    
    public static String dataFormat(String data,int prec){
    	if(data.toUpperCase().contains("E")){
    		data=StringManagerUtils.scientificNotationToNormal(data);
        }
    	String r=data;
    	if(data.contains(".")){
    		r = new BigDecimal(data).stripTrailingZeros().toPlainString();
    	}
    	if(data.contains(".")){
    		String arr[]=data.split("\\.");
    		if(arr.length>1 && arr[1].length()>prec){
    			r=valueStringFormat(StringManagerUtils.stringToFloat(data, prec)+"");
    		}
    	}
    	return r;
    }
    
    public static String valueStringFormat(String value){
    	if(value.contains(".")){
    		while(value.endsWith("0")){
    			value=value.substring(0, value.length()-1);
    		}
    		if(value.endsWith(".")){
    			value=value.substring(0, value.length()-1);
    		}
    	}
    	
    	return value;
    }
    
    public static String capitalizeFirstLetter(String str) {
        if (str == null || str.length() == 0) {
            return str;
        }
        String firstLetter =str.substring(0, 1);
        String r=str;
        if(CharacterUtils.isEnglish(firstLetter) || CharacterUtils.isRussian(firstLetter)){
        	r=str.substring(0, 1).toUpperCase() + str.substring(1);
        }
        return r;
    }
    
    public static String capitalizeFirstLower(String str) {
        if (str == null || str.length() == 0) {
            return str;
        }
        String firstLetter =str.substring(0, 1);
        String r=str;
        if(CharacterUtils.isEnglish(firstLetter) || CharacterUtils.isRussian(firstLetter)){
        	r=str.substring(0, 1).toLowerCase() + str.substring(1);
        }
        return r;
    }
    
    public static String stringFormat(String str) {//首字母大写，后面单词首字母小写，缩写除外
        if (str == null || str.length() == 0) {
            return str;
        }
        
        StringBuffer result = new StringBuffer();
        String[] words = str.split("\\s+");
        for (int i=0;i<words.length;i++) {
            if (!words[i].isEmpty()) {
            	if(isAllUpperCase(words[i])){
            		result.append(words[i]).append(" ");
            	}else{
            		if(i==0){
                		result.append(capitalizeFirstLetter(words[i])).append(" ");
                	}else{
                		result.append(capitalizeFirstLower(words[i])).append(" ");
                	} 
            	}
            }
        }
        return result.toString().trim();
    }
    
    public static String stringFormat2(String str) {//首字母小写，缩写除外
        if (str == null || str.length() == 0) {
            return str;
        }
        
        StringBuffer result = new StringBuffer();
        String[] words = str.split("\\s+");
        for (int i=0;i<words.length;i++) {
            if (!words[i].isEmpty()) {
            	if(isAllUpperCase(words[i])){
            		result.append(words[i]).append(" ");
            	}else{
            		result.append(capitalizeFirstLower(words[i])).append(" ");
            	}
            }
        }
        return result.toString().trim();
    }
    
    public static boolean isUpper(String str){
//    	return Pattern.matches("[A-Z]+", str);
    	return Pattern.matches("[А-ЯA-Z]*", str);
    }
    
    public static boolean isAllUpperCase(String str) {
        for (int i = 0; i < str.length(); i++) {
            char ch = str.charAt(i);
            if (!Character.isUpperCase(ch)) {
                return false;
            }
        }
        return true;
    }
    
    public static int getRandomData(int range){
    	Random random = new Random();
    	int randomInt = random.nextInt(range*2+1) - range;
    	return randomInt;
    }
    
    public static String getJVMMemoryUsage(){
    	MemoryMXBean memoryMXBean = ManagementFactory.getMemoryMXBean();
        MemoryUsage heapMemoryUsage = memoryMXBean.getHeapMemoryUsage();
        MemoryUsage nonHeapMemoryUsage = memoryMXBean.getNonHeapMemoryUsage();
 
        System.out.println("Heap Memory Used: " + (heapMemoryUsage.getUsed() / (1024 * 1024)) + " MB");
        System.out.println("Heap Memory Committed: " + (heapMemoryUsage.getCommitted() / (1024 * 1024)) + " MB");
        System.out.println("Non-Heap Memory Used: " + (nonHeapMemoryUsage.getUsed() / (1024 * 1024)) + " MB");
        System.out.println("Non-Heap Memory Committed: " + (nonHeapMemoryUsage.getCommitted() / (1024 * 1024)) + " MB");
 
        // 获取所有内存池的使用情况
        List<MemoryPoolMXBean> memoryPools = ManagementFactory.getMemoryPoolMXBeans();
        for (MemoryPoolMXBean pool : memoryPools) {
            System.out.println("Pool Name: " + pool.getName());
            MemoryUsage usage = pool.getUsage();
            System.out.println("Used: " + (usage.getUsed() / (1024 * 1024)) + " MB");
            System.out.println("Committed: " + (usage.getCommitted() / (1024 * 1024)) + " MB");
            System.out.println("Max: " + (usage.getMax() / (1024 * 1024)) + " MB");
        }
        
        return null;
    }
    
    /**
     * 将整型数据转换为16位byte数组
     * @param value 整型数据
     * @return 16位byte数组
     */
    public static byte[] intTo16BitArray(int value) {
        byte[] result = new byte[16];
        
        for (int i = 0; i < 16; i++) {
            // 检查第i位是否为1
            if ((value & (1 << i)) != 0) {
                result[15 - i] = 1;  // 高位在前
            } else {
                result[15 - i] = 0;
            }
        }
        return result;
    }
    
    public static byte[] intTo16BitArray(int value,String type) {
        byte[] result = new byte[8];
        byte[] arr = new byte[16];
        for (int i = 0; i < 16; i++) {
            // 检查第i位是否为1
            if ((value & (1 << i)) != 0) {
            	arr[15 - i] = 1;  // 高位在前
            } else {
            	arr[15 - i] = 0;
            }
        }
        for(int i=0;i<8;i++){
        	if("high".equalsIgnoreCase(type)){
        		result[i]=arr[i];
        	}else if("low".equalsIgnoreCase(type)){
        		result[i]=arr[i+8];
        	}
        	
        }
        
        return result;
    }
    
    /**
     * 将16位byte数组转换为整型
     * @param array 16位byte数组
     * @return 整型数值
     */
    public static int bitArrayToInt(byte[] array) {
        if (array.length != 16) {
            throw new IllegalArgumentException("数组长度必须为16");
        }
        
        int result = 0;
        for (int i = 0; i < 16; i++) {
            if (array[i] == 1) {
                result |= (1 << (15 - i));
            }
        }
        
        return result;
    }
    
    /**
     * 设置数组中某一位的值
     * @param array byte数组
     * @param position 位置 (0-15)
     * @param value 要设置的值 (0或1)
     */
    public static void setBit(byte[] array, int position, byte value) {
        if (position < 0 || position >= 16) {
            throw new IllegalArgumentException("位置必须在0-15之间");
        }
        if (value != 0 && value != 1) {
            throw new IllegalArgumentException("值必须为0或1");
        }
        
        array[position] = value;
    }
    
    public static int editIntDataBit(int data,int position, byte value){
    	byte[] bitArr=intTo16BitArray(data);
    	setBit(bitArr,position,value);
    	int r=bitArrayToInt(bitArr);
    	return r;
    }
    
    //数组翻转
    public static void reverseArray(Object[] arr) {
        int left = 0;
        int right = arr.length - 1;
        while (left < right) {
        	Object temp = arr[left];
            arr[left] = arr[right];
            arr[right] = temp;
            left++;
            right--;
        }
    }
    
    /**
     * 将整数转为16位（2字节）byte数组
     */
    public static byte[] intTo16BitBytes(int value) {
        // 16位只需要2个字节，取低16位
        int shortValue = value & 0xFFFF;
        byte[] bytes = new byte[2];
        
        // 大端序（高位在前）
        bytes[0] = (byte) ((shortValue >> 8) & 0xFF); // 高8位
        bytes[1] = (byte) (shortValue & 0xFF);        // 低8位
        
        // 如果希望小端序（低位在前），可以交换顺序
        // bytes[0] = (byte) (shortValue & 0xFF);        // 低8位
        // bytes[1] = (byte) ((shortValue >> 8) & 0xFF); // 高8位
        
        return bytes;
    }
    
    /**
     * 从16位byte数组中提取高8位并转为整数（0-255）
     */
    public static int getHigh8Bits(byte[] bytes) {
        if (bytes.length < 2) {
            throw new IllegalArgumentException("字节数组长度必须至少为2");
        }
        // 高8位：取第一个字节，转换为无符号整数
        return bytes[0] & 0xFF;
    }
    
    /**
     * 从16位byte数组中提取低8位并转为整数（0-255）
     */
    public static int getLow8Bits(byte[] bytes) {
        if (bytes.length < 2) {
            throw new IllegalArgumentException("字节数组长度必须至少为2");
        }
        // 低8位：取第二个字节，转换为无符号整数
        return bytes[1] & 0xFF;
    }
    
    public static int getIntegerHighOrLowByte(int value,String type){
    	int r=0;
    	byte[] arr=intTo16BitBytes(value);
    	
    	if("high".equalsIgnoreCase(type)){
    		r=getHigh8Bits(arr);
    	}else if("low".equalsIgnoreCase(type)){
    		r=getLow8Bits(arr);
    	}
    	return r;
    }
    
    public static List<String> getTimeIntervals(int interval,String formatterStr) {
        List<String> timeList = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(formatterStr);
        
        // 一天的分钟数：24 * 60 = 1440分钟
        // 每5分钟一个点，总共 1440 / 5 = 288个点
        for (int minute = 0; minute < 24 * 60; minute += interval) {
            LocalTime time = LocalTime.of(minute / 60, minute % 60);
            timeList.add(time.format(formatter));
        }
        
        return timeList;
    }
    
    /**
     * 获取两个日期之间的所有日期（包含起始和结束）
     * @param startDateStr 起始日期字符串，格式：yyyy-MM-dd
     * @param endDateStr 结束日期字符串，格式：yyyy-MM-dd
     * @return 连续的日期字符串列表
     */
    public static List<String> getDatesBetween(String startDateStr, String endDateStr) {
        List<String> dateList = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        
        // 解析日期字符串
        LocalDate startDate = LocalDate.parse(startDateStr, formatter);
        LocalDate endDate = LocalDate.parse(endDateStr, formatter);
        
        // 验证日期顺序
        if (!startDate.isAfter(endDate)) {
        	// 循环添加日期
            LocalDate currentDate = startDate;
            while (!currentDate.isAfter(endDate)) {
                dateList.add(currentDate.format(formatter));
                currentDate = currentDate.plusDays(1);
            }
        }
        
        return dateList;
    }
    
    /**
     * 判断时间字符串是否是0点
     * @param timeStr 时间字符串
     * @return true表示是0点
     */
    public static boolean isMidnight(String timeStr) {
        if (timeStr == null || timeStr.trim().isEmpty()) {
            return false;
        }
        
        timeStr = timeStr.trim();
        
        // 特殊处理24:00的情况
        if (timeStr.equals("24:00") || timeStr.equals("24:00:00")) {
            return true;
        }
        
        // 尝试用各个格式解析
        for (DateTimeFormatter formatter : FORMATTERS) {
            try {
                LocalTime time = LocalTime.parse(timeStr, formatter);
                if (time.equals(LocalTime.MIDNIGHT)) {
                    return true;
                }
            } catch (DateTimeParseException ignored) {
                // 继续尝试下一个格式
            }
        }
        
        return false;
    }
    
    /**
     * 中值滤波（代码逻辑：前后两点均值，首尾环形）
     *
     * @param data   曲线数据
     * @param FTimes 滤波次数
     * @return 滤波后的新 List
     */
    public static List < Float > dataMedianFilter(List < Float > data, int FTimes, int scale) {
    	if (data == null || data.isEmpty()) {
            return new ArrayList<>();
        }

        // 复制一份，避免修改传入的 List
        List<Float> result = new ArrayList<>(data);
        int cnt = result.size();

        // 长度不足 4，无需滤波，直接返回
        if (cnt <= 3) {
            return result;
        }

        for (int i = 0; i < FTimes; i++) {
            for (int k = 0; k < cnt; k++) {
                float front;
                float back;

                if (k == 0) {
                    front = result.get(cnt - 1);
                    back = result.get(k + 1);
                } else if (k == cnt - 1) {
                    front = result.get(k - 1);
                    back = result.get(0);
                } else {
                    front = result.get(k - 1);
                    back = result.get(k + 1);
                }

                result.set(k, avg(front, back, scale));
            }
        }

        return result;
    }
    
    /**
     * 求两个数的平均值，并保留 scale 位小数（四舍五入）
     */
    private static float avg(float a, float b, int scale) {
        BigDecimal sum = BigDecimal.valueOf(a).add(BigDecimal.valueOf(b));
        BigDecimal mean = sum.divide(BigDecimal.valueOf(2), scale, RoundingMode.HALF_UP);
        return mean.floatValue();
    }
}