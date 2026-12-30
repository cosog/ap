package com.cosog.utils;

import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

import javax.servlet.http.HttpSession;

import org.springframework.web.multipart.MultipartFile;

import com.cosog.model.User;
import com.cosog.task.MemoryDataManagerTask;
import com.cosog.utils.OEMConfigFile.Oem;
import com.google.gson.Gson;

/**
 * OEM 资源（语言资源 Excel / 静态图标）更新与即时生效工具。
 */
public class OemResourceManager {
    private static final String OEM_SHEET = "oem";
    private static final String COL_KEY = "DB FIELD";
    private static final String COL_VALUE = "TRANSLATION RESULT";
    private static final long MAX_IMAGE_SIZE = 10L * 1024 * 1024;

    private static final Pattern ROW_PATTERN = Pattern.compile("<row\\b[^>]*?(?:/>|>.*?</row>)", Pattern.DOTALL);
    private static final Pattern CELL_PATTERN = Pattern.compile("<c\\b[^>]*?(?:/>|>.*?</c>)", Pattern.DOTALL);
    private static final Pattern SHEET_PATTERN = Pattern.compile("<sheet\\b[^>]*/?>");
    private static final Pattern REL_PATTERN = Pattern.compile("<Relationship\\b[^>]*/?>");
    private static final Pattern SI_PATTERN = Pattern.compile("<si\\b[^>]*>(.*?)</si>", Pattern.DOTALL);
    private static final Pattern T_PATTERN = Pattern.compile("<t\\b[^>]*>(.*?)</t>", Pattern.DOTALL);

    private OemResourceManager() {
    }

    public static String normalizeLanguage(String language) {
        if (language == null || !StringManagerUtils.isNotNull(language)) {
            if (Config.getInstance().configFile != null
                    && Config.getInstance().configFile.getAp() != null
                    && Config.getInstance().configFile.getAp().getOthers() != null) {
                String defaultLang = Config.getInstance().configFile.getAp().getOthers().getLoginLanguage();
                return normalizeLanguage(defaultLang);
            }
            return "zh_CN";
        }
        String lang = language.trim().toLowerCase();
        if ("zh_cn".equals(lang)) return "zh_CN";
        if ("en".equals(lang) || "ru".equals(lang)) return lang;
        if (lang.startsWith("zh")) return "zh_CN";
        return "zh_CN";
    }

    /**
     * 将当前登录语言的 oem sheet 中指定字段的 TRANSLATION RESULT 写回 Excel，并直接更新内存语言资源 map。
     * <p>直接改写 xlsx 压缩包中 oem 工作表的 XML，不再用 POI 重写整本工作簿：
     * 避免 POI 3.16 写回时把各 sheet 的 dimension 末列加 1（XFD 变 XFE 导致 Excel 打开报 XML 错误），
     * 也避免重新解析 12 个 sheet 造成的内存峰值。</p>
     */
    public static synchronized void updateOemTexts(String language, Map<String, String> texts) throws Exception {
        if (texts == null || texts.isEmpty()) return;
        String lang = normalizeLanguage(language);
        StringManagerUtils smu = new StringManagerUtils();
        String path = Config.getInstance().oemConfigFile.getOem().getLanguageResourcePath();
        if (path == null || !StringManagerUtils.isNotNull(path)) {
            throw new Exception("oem.languageResourcePath is not configured");
        }
        Path target = Paths.get(smu.getFilePath2(path + "/locale-" + lang + ".xlsx"));
        if (!Files.exists(target)) {
            throw new Exception("Language resource file not found: " + target);
        }

        Path backupDir = Paths.get(smu.getFilePath2("config/backups/oem"));
        updateOemTextsFile(target, backupDir, texts);

        MemoryDataManagerTask.updateOemLanguageResource(lang, texts);
    }

    /**
     * 仅改写 xlsx 文件本身（便于单元测试）。备份后只替换 oem 工作表条目，其余 zip 条目字节保持不变。
     */
    static void updateOemTextsFile(Path target, Path backupDir, Map<String, String> texts) throws Exception {
        if (backupDir != null) {
            Files.createDirectories(backupDir);
            String backupTs = timestampString() + "-" + System.currentTimeMillis();
            Path backup = backupDir.resolve(target.getFileName().toString().replace(".xlsx", "") + "-" + backupTs + ".xlsx");
            Files.copy(target, backup, StandardCopyOption.REPLACE_EXISTING);
        }

        String sheetEntry = findSheetEntry(target, OEM_SHEET);
        if (sheetEntry == null) {
            throw new Exception("oem sheet not found in " + target);
        }
        List<String> sharedStrings = readSharedStrings(target);
        String sheetXml = readZipEntry(target, sheetEntry);
        if (sheetXml == null) {
            throw new Exception("oem sheet xml not found in " + target);
        }
        String newSheetXml = updateOemSheetXml(sheetXml, sharedStrings, texts, target);

        String ts = timestampString() + "-" + System.nanoTime();
        Path tmp = target.resolveSibling(target.getFileName() + ".tmp-" + ts);
        try {
            rewriteZip(target, tmp, sheetEntry, newSheetXml);
            Files.move(tmp, target, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            try {
                Files.deleteIfExists(tmp);
            } catch (Exception e) { /* ignore */ }
        }
    }

    private static String findSheetEntry(Path zipPath, String sheetName) throws IOException {
        String workbook = readZipEntry(zipPath, "xl/workbook.xml");
        String rels = readZipEntry(zipPath, "xl/_rels/workbook.xml.rels");
        if (workbook == null || rels == null) return null;

        String relId = null;
        Matcher sm = SHEET_PATTERN.matcher(workbook);
        while (sm.find()) {
            String tag = sm.group();
            String name = attr(tag, "name");
            if (name != null && name.equalsIgnoreCase(sheetName)) {
                relId = attr(tag, "r:id");
                break;
            }
        }
        if (relId == null) return null;

        Matcher rm = REL_PATTERN.matcher(rels);
        while (rm.find()) {
            String tag = rm.group();
            if (relId.equals(attr(tag, "Id"))) {
                String target = attr(tag, "Target");
                if (target == null || target.length() == 0) return null;
                if (target.startsWith("/")) {
                    target = target.substring(1);
                } else if (!target.startsWith("xl/")) {
                    target = "xl/" + target;
                }
                return target;
            }
        }
        return null;
    }

    private static String attr(String tag, String name) {
        Matcher m = Pattern.compile("\\b" + Pattern.quote(name) + "\\s*=\\s*\"([^\"]*)\"").matcher(tag);
        return m.find() ? m.group(1) : null;
    }

    private static List<String> readSharedStrings(Path zipPath) throws IOException {
        List<String> list = new ArrayList<String>();
        String xml = readZipEntry(zipPath, "xl/sharedStrings.xml");
        if (xml == null) return list;
        Matcher m = SI_PATTERN.matcher(xml);
        while (m.find()) {
            String body = m.group(1);
            // 去掉日文注音等 rPh 节点，只保留真正文本
            body = body.replaceAll("<rPh\\b.*?</rPh>", "");
            StringBuilder sb = new StringBuilder();
            Matcher tm = T_PATTERN.matcher(body);
            while (tm.find()) {
                sb.append(unescapeXml(tm.group(1)));
            }
            list.add(sb.toString());
        }
        return list;
    }

    private static String readZipEntry(Path zipPath, String entryName) throws IOException {
        try (ZipFile zf = new ZipFile(zipPath.toFile())) {
            ZipEntry entry = zf.getEntry(entryName);
            if (entry == null) return null;
            try (InputStream in = zf.getInputStream(entry)) {
                ByteArrayOutputStream bos = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) {
                    bos.write(buf, 0, n);
                }
                return new String(bos.toByteArray(), StandardCharsets.UTF_8);
            }
        }
    }

    private static String updateOemSheetXml(String sheetXml, List<String> sharedStrings,
                                            Map<String, String> texts, Path target) throws Exception {
        Matcher rowMatcher = ROW_PATTERN.matcher(sheetXml);
        StringBuilder out = new StringBuilder(sheetXml.length() + 512);
        int last = 0;

        String keyCol = null;
        String valCol = null;
        boolean headerParsed = false;
        Map<String, String> remaining = new LinkedHashMap<String, String>(texts);

        while (rowMatcher.find()) {
            String rowXml = rowMatcher.group();
            int rowStart = rowMatcher.start();
            int rowEnd = rowMatcher.end();
            String rowTag = rowXml;
            int tagEnd = rowXml.indexOf('>');
            if (tagEnd > 0) rowTag = rowXml.substring(0, tagEnd + 1);
            if (rowTag.endsWith("/>")) {
                continue; // 空行
            }
            String rowNum = attr(rowTag, "r");
            if (rowNum == null) {
                continue;
            }
            String rowBody = rowXml.substring(tagEnd + 1, rowXml.length() - "</row>".length());
            String rowClose = "</row>";

            Map<String, String> cellTexts = parseRowCells(rowBody, sharedStrings);
            if (!headerParsed) {
                headerParsed = true;
                for (Map.Entry<String, String> e : cellTexts.entrySet()) {
                    String text = e.getValue() == null ? "" : e.getValue().trim();
                    if (COL_KEY.equalsIgnoreCase(text)) keyCol = e.getKey();
                    if (COL_VALUE.equalsIgnoreCase(text)) valCol = e.getKey();
                }
                if (keyCol == null || valCol == null) {
                    throw new Exception("oem sheet columns not found in " + target + ": " + COL_KEY + " / " + COL_VALUE);
                }
                continue;
            }
            String key = cellTexts.get(keyCol);
            if (key == null) continue;
            key = key.trim();
            if (!remaining.containsKey(key)) continue;

            String newValue = texts.get(key) == null ? "" : texts.get(key);
            String cellXml = buildInlineStringCell(valCol + rowNum, rowStyle(rowBody, valCol, rowNum), newValue);
            String newRowBody = replaceCell(rowBody, valCol, rowNum, cellXml);
            String newRowXml = "<row" + rowTag.substring(4).replace("</row>", "") + newRowBody + rowClose;

            out.append(sheetXml, last, rowStart);
            out.append(newRowXml);
            last = rowEnd;
            remaining.remove(key);
        }
        out.append(sheetXml, last, sheetXml.length());

        if (!remaining.isEmpty()) {
            throw new Exception("Some oem fields not found in " + target + ": " + remaining.keySet());
        }
        return out.toString();
    }

    private static Map<String, String> parseRowCells(String rowBody, List<String> sharedStrings) {
        Map<String, String> result = new LinkedHashMap<String, String>();
        Matcher cm = CELL_PATTERN.matcher(rowBody);
        while (cm.find()) {
            String cellXml = cm.group();
            int gt = cellXml.indexOf('>');
            if (gt < 0) continue;
            String tag = cellXml.substring(0, gt + 1);
            String ref = attr(tag, "r");
            if (ref == null) continue;
            String col = columnLetters(ref);
            if (col == null) continue;
            String body = null;
            if (!tag.endsWith("/>")) {
                body = cellXml.substring(gt + 1, cellXml.length() - "</c>".length());
            }
            result.put(col, cellText(tag, body, sharedStrings));
        }
        return result;
    }

    private static String cellText(String tag, String body, List<String> sharedStrings) {
        if (body == null) return "";
        String type = attr(tag, "t");
        if ("s".equals(type)) {
            Matcher vm = Pattern.compile("<v>\\s*(\\d+)\\s*</v>").matcher(body);
            if (vm.find()) {
                try {
                    int idx = Integer.parseInt(vm.group(1));
                    if (idx >= 0 && idx < sharedStrings.size()) {
                        return sharedStrings.get(idx);
                    }
                } catch (Exception e) { /* ignore */ }
            }
            return "";
        }
        if ("inlineStr".equals(type)) {
            StringBuilder sb = new StringBuilder();
            Matcher tm = T_PATTERN.matcher(body);
            while (tm.find()) {
                sb.append(unescapeXml(tm.group(1)));
            }
            return sb.toString();
        }
        Matcher vm = Pattern.compile("<v>(.*?)</v>", Pattern.DOTALL).matcher(body);
        if (vm.find()) {
            return unescapeXml(vm.group(1));
        }
        return "";
    }

    private static String rowStyle(String rowBody, String col, String rowNum) {
        Matcher cm = CELL_PATTERN.matcher(rowBody);
        while (cm.find()) {
            String cellXml = cm.group();
            int gt = cellXml.indexOf('>');
            if (gt < 0) continue;
            String tag = cellXml.substring(0, gt + 1);
            String ref = attr(tag, "r");
            if (ref != null && ref.equalsIgnoreCase(col + rowNum)) {
                return attr(tag, "s");
            }
        }
        return null;
    }

    private static String buildInlineStringCell(String ref, String style, String value) {
        StringBuilder sb = new StringBuilder();
        sb.append("<c r=\"").append(ref).append('"');
        if (style != null && style.length() > 0) {
            sb.append(" s=\"").append(style).append('"');
        }
        sb.append(" t=\"inlineStr\"><is><t xml:space=\"preserve\">");
        sb.append(escapeXmlText(value));
        sb.append("</t></is></c>");
        return sb.toString();
    }

    private static String replaceCell(String rowBody, String col, String rowNum, String newCellXml) {
        Matcher cm = CELL_PATTERN.matcher(rowBody);
        while (cm.find()) {
            String cellXml = cm.group();
            int gt = cellXml.indexOf('>');
            if (gt < 0) continue;
            String tag = cellXml.substring(0, gt + 1);
            String ref = attr(tag, "r");
            if (ref != null && ref.equalsIgnoreCase(col + rowNum)) {
                return rowBody.substring(0, cm.start()) + newCellXml + rowBody.substring(cm.end());
            }
        }
        return rowBody + newCellXml;
    }

    private static String columnLetters(String ref) {
        int i = 0;
        while (i < ref.length() && Character.isLetter(ref.charAt(i))) {
            i++;
        }
        return i == 0 ? null : ref.substring(0, i);
    }

    private static void rewriteZip(Path src, Path dst, String replacedEntry, String newContent) throws IOException {
        byte[] replacement = newContent.getBytes(StandardCharsets.UTF_8);
        try (ZipFile zf = new ZipFile(src.toFile());
             ZipOutputStream zos = new ZipOutputStream(new BufferedOutputStream(Files.newOutputStream(dst)))) {
            java.util.Enumeration<? extends ZipEntry> en = zf.entries();
            byte[] buf = new byte[8192];
            while (en.hasMoreElements()) {
                ZipEntry ze = en.nextElement();
                ZipEntry ne = new ZipEntry(ze.getName());
                if (ze.getTime() != -1) ne.setTime(ze.getTime());
                zos.putNextEntry(ne);
                if (ze.getName().equals(replacedEntry)) {
                    zos.write(replacement);
                } else {
                    try (InputStream in = zf.getInputStream(ze)) {
                        int n;
                        while ((n = in.read(buf)) > 0) {
                            zos.write(buf, 0, n);
                        }
                    }
                }
                zos.closeEntry();
            }
        }
    }

    private static String escapeXmlText(String s) {
        if (s == null) return "";
        s = s.replace("\r\n", "\n").replace('\r', '\n');
        StringBuilder sb = new StringBuilder(s.length() + 16);
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '&': sb.append("&amp;"); break;
                case '<': sb.append("&lt;"); break;
                case '>': sb.append("&gt;"); break;
                case '\n': sb.append("&#10;"); break;
                case '\t': sb.append("&#9;"); break;
                default: sb.append(c);
            }
        }
        return sb.toString();
    }

    private static String unescapeXml(String s) {
        if (s == null || s.indexOf('&') < 0) return s;
        Matcher m = Pattern.compile("&(#x[0-9a-fA-F]+|#\\d+|amp|lt|gt|quot|apos);").matcher(s);
        StringBuffer sb = new StringBuffer();
        while (m.find()) {
            String g = m.group(1);
            String rep;
            if ("amp".equals(g)) rep = "&";
            else if ("lt".equals(g)) rep = "<";
            else if ("gt".equals(g)) rep = ">";
            else if ("quot".equals(g)) rep = "\"";
            else if ("apos".equals(g)) rep = "'";
            else if (g.startsWith("#x") || g.startsWith("#X")) {
                rep = String.valueOf((char) Integer.parseInt(g.substring(2), 16));
            } else {
                rep = String.valueOf((char) Integer.parseInt(g.substring(1)));
            }
            m.appendReplacement(sb, Matcher.quoteReplacement(rep));
        }
        m.appendTail(sb);
        return sb.toString();
    }

    /**
     * 按原路径同名覆盖 favicon / logo / loginBackgroundImage，并刷新静态资源时间戳。
     */
    public static synchronized String uploadOemImage(String type, MultipartFile file) throws Exception {
        if (file == null || file.isEmpty()) {
            throw new Exception("empty file");
        }
        if (file.getSize() > MAX_IMAGE_SIZE) {
            throw new Exception("file too large");
        }
        Oem oem = Config.getInstance().oemConfigFile.getOem();
        String configPath;
        if ("favicon".equals(type)) {
            configPath = oem.getFavicon();
        } else if ("logo".equals(type)) {
            configPath = oem.getLogo();
        } else if ("loginBackgroundImage".equals(type)) {
            configPath = oem.getLoginBackgroundImage();
        } else {
            throw new Exception("unsupported image type: " + type);
        }
        if (configPath == null || !StringManagerUtils.isNotNull(configPath)) {
            throw new Exception("oem image path not configured: " + type);
        }
        int dotIdx = configPath.lastIndexOf('.');
        if (dotIdx < 0) throw new Exception("oem image path has no extension: " + configPath);
        String expectExt = configPath.substring(dotIdx).toLowerCase();
        String originalName = file.getOriginalFilename();
        if (originalName != null) originalName = originalName.replace("\\", "/");
        if (originalName != null && originalName.contains("/")) {
            originalName = originalName.substring(originalName.lastIndexOf('/') + 1);
        }
        if (originalName == null || !originalName.toLowerCase().endsWith(expectExt)) {
            throw new Exception("file extension must be " + expectExt);
        }

        StringManagerUtils smu = new StringManagerUtils();
        Path target = Paths.get(smu.getFilePath2(configPath));
        Path parent = target.getParent();
        if (parent != null) Files.createDirectories(parent);

        String ts = timestampString();
        Path tmp = target.resolveSibling(target.getFileName() + ".tmp-" + ts);
        try (InputStream in = file.getInputStream(); OutputStream out = Files.newOutputStream(tmp)) {
            byte[] buf = new byte[8192];
            int len;
            while ((len = in.read(buf)) > 0) out.write(buf, 0, len);
        }
        Files.move(tmp, target, StandardCopyOption.REPLACE_EXISTING);
        updateStaticResourceTimestamp();
        return Config.getInstance().oemConfigFile.getOem().getStaticResourceTimestamp();
    }

    public static synchronized String updateStaticResourceTimestamp() {
        Oem oem = Config.getInstance().oemConfigFile.getOem();
        String old = oem.getStaticResourceTimestamp();
        String now = timestampString();
        if (now.equals(old)) {
            try {
                Date d = new SimpleDateFormat("yyyyMMddHHmmss").parse(old);
                now = new SimpleDateFormat("yyyyMMddHHmmss").format(new Date(d.getTime() + 1000L));
            } catch (Exception e) {
                now = new SimpleDateFormat("yyyyMMddHHmmss").format(new Date(System.currentTimeMillis() + 1000L));
            }
        }
        oem.setStaticResourceTimestamp(now);
        Config.getInstance().updateConfig();
        Config.getInstance().updateOemConfigFile(Config.getInstance().oemConfigFile);
        return now;
    }

    private static String timestampString() {
        return new SimpleDateFormat("yyyyMMddHHmmss").format(new Date());
    }

    /**
     * 同步刷新当前 session 中的 OEM 配置与语言资源，保证无需重新登录即可生效。
     */
    public static Map<String, Object> refreshSession(HttpSession session) {
        Map<String, Object> result = new HashMap<String, Object>();
        if (session == null) return result;
        User user = (User) session.getAttribute("userLogin");
        String lang = normalizeLanguage(user != null ? user.getLanguageName() : null);
        String languageResourceStr = MemoryDataManagerTask.getLanguageResourceStr(lang);
        String languageResourceFirstLower = MemoryDataManagerTask.getLanguageResourceStr_FirstLetterLowercase(lang);
        String viewProjectName = MemoryDataManagerTask.getLanguageResourceItem(lang, "projectName");
        Oem oem = Config.getInstance().oemConfigFile.getOem();

        Gson gson = new Gson();
        session.setAttribute("configFile", gson.toJson(Config.getInstance().configFile));
        session.setAttribute("oem", gson.toJson(oem));
        session.setAttribute("viewProjectName", viewProjectName);
        session.setAttribute("favicon", oem.getFavicon());
        session.setAttribute("oemStaticResourceTimestamp", oem.getStaticResourceTimestamp());
        session.setAttribute("loginLanguageResource", languageResourceStr);
        if (user != null) {
            user.setLanguageResource(languageResourceStr);
            user.setLanguageResourceFirstLower(languageResourceFirstLower);
            session.setAttribute("userLogin", user);
        }
        result.put("language", lang);
        result.put("languageResource", languageResourceStr);
        result.put("staticResourceTimestamp", oem.getStaticResourceTimestamp());
        return result;
    }
}
