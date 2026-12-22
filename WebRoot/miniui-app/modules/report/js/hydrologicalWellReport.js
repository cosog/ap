// ================================================================
// 水文井报表 - hydrologicalWellReport.js
// ================================================================

// ---------- 模块权限 ----------
var _hywrModuleRight = { viewFlag: 0, editFlag: 0, controlFlag: 0 };

// ---------- 设备列表上下文 ----------
var _hywrSelectedDeviceId     = 0;
var _hywrCurrentDeviceName    = '';
var _hywrCurrentCalculateType = 0;
var _hywrDeviceTotalCount     = 0;
var _hywrGridLoading          = false;

// ---------- Jspreadsheet 对象（单一变量，切换 tab 时销毁重建） ----------
var hydrologicalWellReportHelper = null;

// ---------- 当前激活的时间维度（1~5） ----------
var _hywrCurrentTimeType = 1;

var isInitializing = true;

// ================================================================
// 页面初始化
// ================================================================
function initHydrologicalWellReportPage() {
    initHywrModuleRight();
    initHywrI18n();
    initHywrDefaultDates();
    initHywrPlaceholderGrids();

    // 加载设备列表
    loadHywrDeviceGrid();
    
    initHywrMessageListener();

    isInitializing = false;
}

function initHywrMessageListener() {
    window.addEventListener('message', function (event) {
        var message = event.data;
        if (!message || !message.action) return;
        switch (message.action) {
            case 'refresh':
            	loadHywrDeviceGrid();
                break;
        }
    });
}

// ================================================================
// 权限
// ================================================================
function initHywrModuleRight() {
    _hywrModuleRight = getRoleModuleRight(
        context + '/roleManagerController/getRoleModuleRight',
        'DailyReport'
    ) || { viewFlag: 0, editFlag: 0, controlFlag: 0 };

    _hywrModuleRight.viewFlag    = parseInt(_hywrModuleRight.viewFlag)    || 0;
    _hywrModuleRight.editFlag    = parseInt(_hywrModuleRight.editFlag)    || 0;
    _hywrModuleRight.controlFlag = parseInt(_hywrModuleRight.controlFlag) || 0;

    updateHywrBtnStatus();
}

function updateHywrBtnStatus() {
    var canEdit = (_hywrModuleRight.editFlag == 1);
    var btnIds = [
        'hywrSaveBtn1', 'hywrSaveBtn2', 'hywrSaveBtn3', 'hywrSaveBtn4', 'hywrSaveBtn5',
        'hywrExportBtn1', 'hywrExportBtn2', 'hywrExportBtn3', 'hywrExportBtn4', 'hywrExportBtn5',
        'hywrBatchExportBtn'
    ];
    for (var i = 0; i < btnIds.length; i++) {
        var btn = mini.get(btnIds[i]);
        if (btn) btn.setEnabled(canEdit);
    }
}

// ================================================================
// 国际化
// ================================================================
function initHywrI18n() {
    var R = _loginUserLanguageResource;

    // ---------- 5 个 Tab 标题 ----------
    setTabTitle('hywrTabs', 0, R.fiveMinutes);
    setTabTitle('hywrTabs', 1, R.oneHour);
    setTabTitle('hywrTabs', 2, R.sixHours);
    setTabTitle('hywrTabs', 3, R.twelveHours);
    setTabTitle('hywrTabs', 4, R.twentyFourHours);

    // ---------- 主工具栏 ----------
    setBtnText('hywrRefreshBtn', R.refresh);
    setBtnText('hywrSearchBtn', R.search);
    setBtnText('hywrBatchExportBtn', R.bulkExportData);
    setHtml('hywrLblDevice', R.deviceName + '：');
    setHtml('hywrLblDate', R.date + '：');
    setHtml('hywrLblTimeTo', R.timeTo + '：');

    // ---------- 设备列表面板标题 ----------
    setPanelTitle('hywrDeviceListPanel', R.deviceList);

    // ---------- 5 个时间维度的面板标题、按钮 ----------
    for (var i = 1; i <= 5; i++) {
        setPanelTitle('hywrDataPanel' + i, R.reportData);
        setPanelTitle('hywrCurvePanel' + i, R.reportCurve);

        setBtnText('hywrExportBtn' + i, R.exportData);
        setBtnText('hywrSaveBtn' + i, R.save);

        if (i === 1 || i === 2) {
            setBtnText('hywrFwdBtn' + i, R.forward);
            setBtnText('hywrBackBtn' + i, R.backward);
        }
    }

    var deviceCombo = mini.get('hywrDeviceCombo');
    if (deviceCombo) deviceCombo.setEmptyText('--' + R.all + '--');

    var grid = mini.get('hywrDeviceGrid');
    if (grid) grid.setEmptyText(R.emptyMsg);
}

// ================================================================
// 默认日期
// ================================================================
function initHywrDefaultDates() {
    var today = new Date();

    var startDp = mini.get('hywrStartDate');
    if (startDp) startDp.setValue('', false);
    var endDp = mini.get('hywrEndDate');
    if (endDp) endDp.setValue(today, false);

    var r1 = mini.get('hywrReportDate1');
    if (r1) r1.setValue('', false);
    var r2 = mini.get('hywrReportDate2');
    if (r2) r2.setValue('', false);

    updateHywrNavBtnStatus(1);
    updateHywrNavBtnStatus(2);
}

// ================================================================
// 占位：设备列表列定义
// ================================================================
function initHywrPlaceholderGrids() {
    var R = _loginUserLanguageResource;

    var grid = mini.get('hywrDeviceGrid');
    if (grid) {
        grid.setColumns([
            { type: 'indexcolumn', width: 50, header: R.idx,
              headerAlign: 'center', align: 'center' },
            { field: 'deviceName', header: R.deviceName,
              headerAlign: 'center', align: 'center', width: '100%' }
        ]);
        grid.setData([]);
    }
}

// ================================================================
// 小工具
// ================================================================
function getLeftOrgId() {
    try {
        if (window.parent && window.parent.mini) {
            var c = window.parent.mini.get('leftOrg_Id');
            if (c) return c.getValue() || '';
        }
    } catch (e) { /* ignore */ }
    return '';
}

function setBtnText(id, text) {
    var btn = mini.get(id);
    if (btn && text != null) btn.setText(text);
}
function setHtml(id, html) {
    var el = document.getElementById(id);
    if (el && html != null) el.innerHTML = html;
}
function setPanelTitle(id, title) {
    var comp = mini.get(id);
    if (comp && comp.setTitle && title != null) comp.setTitle(title);
}
function setTabTitle(tabsId, index, title) {
    var tabs = mini.get(tabsId);
    if (!tabs) return;
    var tab = tabs.getTab(index);
    if (tab && title != null) {
        tabs.updateTab(tab, { title: title });
    }
}

// 根据 timeType 获取当前容器/面板 id
function getHywrDivId(timeType) {
    return 'hywrDataDiv' + timeType;
}
function getHywrCurveDivId(timeType) {
    return 'hywrCurveDiv' + timeType;
}
function getHywrCurvePanelId(timeType) {
    return 'hywrCurvePanel' + timeType;
}
function getHywrDataPanelId(timeType) {
    return 'hywrDataPanel' + timeType;
}
function getHywrTotalCountId(timeType) {
    return 'hywrTotalCount' + timeType;
}
function getHywrReportDateId(timeType) {
    return 'hywrReportDate' + timeType;
}

// ================================================================
// 设备下拉框
// ================================================================
function onHywrDeviceComboBeforeLoad(e) {
    var params = e.params || {};
    var pageIndex = params.pageIndex || 0;
    var pageSize  = params.pageSize
        || (typeof defaultWellComboxSize !== 'undefined' ? defaultWellComboxSize : 50);

    params.start = pageIndex * pageSize;
    params.limit = pageSize;
    params.orgId = getLeftOrgId();

    var combo = mini.get('hywrDeviceCombo');
    params.deviceName = combo ? (combo.getValue() || '') : '';

    e.params = params;
}

function onHywrDeviceComboShowPopup(e) {
    var combo = e.sender;
    var data = combo.getData();
    var hidePopup = false;
    if (!data || data.length <= 1) {
        combo.hidePopup();
        hidePopup = true;
    }
    combo.load(combo.url);
    if (hidePopup) {
        combo.showPopup();
    }
}

function onHywrDeviceComboChange(e) {
    _hywrSelectedDeviceId     = 0;
    _hywrCurrentDeviceName    = '';
    _hywrCurrentCalculateType = 0;

    clearHywrTableAndCurve();
    loadHywrDeviceGrid();
}

// ================================================================
// 设备列表
// ================================================================
function loadHywrDeviceGrid() {
    var grid = mini.get('hywrDeviceGrid');
    if (!grid) return;

    if (!grid.getUrl()) {
        grid.setUrl(context + '/reportDataMamagerController/getHydrologicalWellDeviceList');
    }
    grid.load();
}

function onHywrDeviceGridBeforeLoad(e) {
    var params = e.params || {};
    var pageIndex = params.pageIndex || 0;
    var pageSize  = params.pageSize || 10000;

    params.start = pageIndex * pageSize;
    params.limit = pageSize;

    var combo = mini.get('hywrDeviceCombo');
    params.deviceName = combo ? (combo.getValue() || '') : '';
    params.orgId      = getLeftOrgId();

    e.params = params;
}

function onHywrDeviceGridLoad(e) {
    var grid = e.sender;
    var result = e.result || {};

    if (!grid._columnsCreated) {
        buildHywrDeviceGridColumns(grid);
        grid._columnsCreated = true;
    }

    var data = result.totalRoot || [];
    _hywrDeviceTotalCount = result.totalCount || 0;

    if (data.length > 0) {
        var selected = grid.getSelecteds() || [];
        if (selected.length === 0) {
            var selectRow = 0;
            if (_hywrSelectedDeviceId > 0) {
                for (var i = 0; i < data.length; i++) {
                    if (data[i].id == _hywrSelectedDeviceId) {
                        selectRow = i;
                        break;
                    }
                }
            }
            grid.select(data[selectRow]);
        }
    } else {
        _hywrSelectedDeviceId     = 0;
        _hywrCurrentDeviceName    = '';
        _hywrCurrentCalculateType = 0;
        clearHywrTableAndCurve();
    }
}

function buildHywrDeviceGridColumns(grid) {
    var R = _loginUserLanguageResource;
    var columns = [];
    columns.push({
        type: 'indexcolumn',
        width: 50,
        header: R.idx,
        headerAlign: 'center',
        align: 'center'
    });
    columns.push({
        field: 'deviceName',
        header: R.deviceName,
        headerAlign: 'center',
        align: 'center',
        width: '100%'
    });
    grid.setColumns(columns);
}

function onHywrDeviceGridSelectionChanged(e) {
    if (_hywrGridLoading) return;
    if (isInitializing) return;

    var grid = e.sender;
    var row = grid.getSelected();

    if (!row) {
        _hywrSelectedDeviceId     = 0;
        _hywrCurrentDeviceName    = '';
        _hywrCurrentCalculateType = 0;
        clearHywrTableAndCurve();
        return;
    }

    _hywrSelectedDeviceId     = row.id || 0;
    _hywrCurrentDeviceName    = row.deviceName || '';
    _hywrCurrentCalculateType = row.calculateType || 0;

    CreateHydrologicalWellReportTable();
    CreateHydrologicalWellReportCurve();
}

// ================================================================
// Tab 切换
// ================================================================
function onHywrTabChanged(e) {
    if (isInitializing) return;
    var tab = e && e.tab ? e.tab : null;
    if (!tab) return;

    if (tab.name === 't1')      _hywrCurrentTimeType = 1;
    else if (tab.name === 't2') _hywrCurrentTimeType = 2;
    else if (tab.name === 't3') _hywrCurrentTimeType = 3;
    else if (tab.name === 't4') _hywrCurrentTimeType = 4;
    else if (tab.name === 't5') _hywrCurrentTimeType = 5;

    CreateHydrologicalWellReportTable();
    CreateHydrologicalWellReportCurve();
}

// ================================================================
// 日期事件
// ================================================================
function onHywrRangeDateChanged(e) {
    if (isInitializing) return;

    var r1 = mini.get('hywrReportDate1');
    if (r1) r1.setValue('', false);
    var r2 = mini.get('hywrReportDate2');
    if (r2) r2.setValue('', false);

    CreateHydrologicalWellReportTable();
    CreateHydrologicalWellReportCurve();
}

function onHywrReportDateChanged1(e) {
    updateHywrNavBtnStatus(1);
}
function onHywrReportDateChanged2(e) {
    updateHywrNavBtnStatus(2);
}

function updateHywrNavBtnStatus(timeType) {
    var startDp  = mini.get('hywrStartDate');
    var endDp    = mini.get('hywrEndDate');
    var reportDp = mini.get(getHywrReportDateId(timeType));

    var startStr  = startDp  ? (startDp.getFormValue('yyyy-MM-dd')  || '') : '';
    var endStr    = endDp    ? (endDp.getFormValue('yyyy-MM-dd')    || '') : '';
    var reportStr = reportDp ? (reportDp.getFormValue('yyyy-MM-dd') || '') : '';

    var forwardBtn = mini.get('hywrFwdBtn' + timeType);
    var backBtn    = mini.get('hywrBackBtn' + timeType);

    if (!startStr || !endStr || !reportStr) {
        if (forwardBtn) forwardBtn.setEnabled(false);
        if (backBtn)    backBtn.setEnabled(false);
        return;
    }

    var startTime  = new Date(Date.parse(startStr.replace(/-/g, '/'))).getTime();
    var endTime    = new Date(Date.parse(endStr.replace(/-/g, '/'))).getTime();
    var reportTime = new Date(Date.parse(reportStr.replace(/-/g, '/'))).getTime();

    if (forwardBtn) forwardBtn.setEnabled(reportTime > startTime);
    if (backBtn)    backBtn.setEnabled(reportTime < endTime);
}

function onHywrForward(timeType) {
    shiftHywrReportDate(timeType, -1);
}

function onHywrBack(timeType) {
    shiftHywrReportDate(timeType, 1);
}

function shiftHywrReportDate(timeType, day) {
    var reportDp = mini.get(getHywrReportDateId(timeType));
    if (!reportDp) return;
    var str = reportDp.getFormValue('yyyy-MM-dd');
    if (!str) return;

    var d = new Date(Date.parse(str.replace(/-/g, '/')));
    d.setTime(d.getTime() + day * 24 * 3600 * 1000);

    // 让 setValue 触发 onvaluechanged 更新按钮状态
    reportDp.setValue(d);

    CreateHydrologicalWellReportTable();
    CreateHydrologicalWellReportCurve();
}

// ================================================================
// 日期回填（只当为空时）
// ================================================================
function fillHywrDatesFromResult(result, timeType) {
    if (!result) return;

    var startDp = mini.get('hywrStartDate');
    if (startDp && !startDp.getValue() && result.startDate) {
        startDp.setValue(result.startDate, false);
    }
    var endDp = mini.get('hywrEndDate');
    if (endDp && !endDp.getValue() && result.endDate) {
        endDp.setValue(result.endDate, false);
    }

    if (timeType === 1 || timeType === 2) {
        var reportDp = mini.get(getHywrReportDateId(timeType));
        if (reportDp && !reportDp.getValue() && result.reportDate) {
            reportDp.setValue(result.reportDate, false);
        }
    }

    updateHywrNavBtnStatus(timeType);
}

// ================================================================
// 表格创建（对照 ExtJS CreateHydrologicalWellReportTable）
// ================================================================
function CreateHydrologicalWellReportTable() {
    if (_hywrSelectedDeviceId <= 0) return;

    var timeType = _hywrCurrentTimeType;
    var divId = getHywrDivId(timeType);
    var containerId = 'Hywr' + timeType + 'Container';
    var totalCountId = getHywrTotalCountId(timeType);

    var orgId = getLeftOrgId();
    var startDp = mini.get('hywrStartDate');
    var endDp   = mini.get('hywrEndDate');

    var startDate  = startDp ? (startDp.getFormValue('yyyy-MM-dd') || '') : '';
    var endDate    = endDp   ? (endDp.getFormValue('yyyy-MM-dd')   || '') : '';
    var reportDate = '';

    if (timeType === 1 || timeType === 2) {
        var reportDp = mini.get(getHywrReportDateId(timeType));
        reportDate = reportDp ? (reportDp.getFormValue('yyyy-MM-dd') || '') : '';
    }

    var deviceId   = _hywrSelectedDeviceId;
    var deviceName = _hywrCurrentDeviceName;

    // 先销毁旧的 helper
    if (hydrologicalWellReportHelper != null) {
        if (hydrologicalWellReportHelper != null && typeof hydrologicalWellReportHelper.destroy === 'function') {
            try { hydrologicalWellReportHelper.destroy(); } catch (e) {}
        }
        hydrologicalWellReportHelper = null;
    }

    mini.mask({ el: getHywrDataPanelId(timeType), cls: 'mini-mask-loading',
                html: _loginUserLanguageResource.loadingData });

    $.ajax({
        url: context + '/reportDataMamagerController/getHydrologicalWellReportData',
        type: 'POST',
        data: {
            orgId: orgId,
            deviceId: deviceId,
            deviceName: deviceName,
            startDate: startDate,
            endDate: endDate,
            reportDate: reportDate,
            timeType: timeType
        },
        dataType: 'json',
        success: function (result) {
            mini.unmask(getHywrDataPanelId(timeType));
            fillHywrDatesFromResult(result, timeType);

            // 再次销毁（防止异步期间 tab 被切换）
            if (hydrologicalWellReportHelper != null) {
                if (hydrologicalWellReportHelper != null && typeof hydrologicalWellReportHelper.destroy === 'function') {
                    try { hydrologicalWellReportHelper.destroy(); } catch (e) {}
                }
                hydrologicalWellReportHelper = null;
            }

            if (result.success) {
                var columns = result.columns || [];
                if (columns.length === 0) {
                    columns = ['SaveTime', 'SaveTime', '', '', 'Remark', 'recordId'];
                }
                hydrologicalWellReportHelper = HydrologicalWellReportHelper.createNew(
                    divId, containerId, result.template, result.data, columns
                );
                hydrologicalWellReportHelper.createTable();
            } else {
                document.getElementById(divId).innerHTML = '';
            }

            // 更新总数
            var totalCntEl = document.getElementById(totalCountId);
            if (totalCntEl) {
                var cnt = (result.data && result.data.length) ? result.data.length : 0;
                totalCntEl.textContent = _loginUserLanguageResource.totalCount + ':' + cnt;
            }
        },
        error: function () {
            mini.unmask(getHywrDataPanelId(timeType));
            mini.alert(_loginUserLanguageResource.ajaxError,
                       _loginUserLanguageResource.error);
        }
    });
}

// ================================================================
// 曲线创建（对照 ExtJS CreateHydrologicalWellReportCurve）
// ================================================================
function CreateHydrologicalWellReportCurve() {
    if (_hywrSelectedDeviceId <= 0) return;

    var timeType = _hywrCurrentTimeType;
    var curveDivId = getHywrCurveDivId(timeType);
    var curvePanelId = getHywrCurvePanelId(timeType);

    var orgId = getLeftOrgId();
    var startDp = mini.get('hywrStartDate');
    var endDp   = mini.get('hywrEndDate');

    var startDate  = startDp ? (startDp.getFormValue('yyyy-MM-dd') || '') : '';
    var endDate    = endDp   ? (endDp.getFormValue('yyyy-MM-dd')   || '') : '';
    var reportDate = '';

    if (timeType === 1 || timeType === 2) {
        var reportDp = mini.get(getHywrReportDateId(timeType));
        reportDate = reportDp ? (reportDp.getFormValue('yyyy-MM-dd') || '') : '';
    }

    var deviceId   = _hywrSelectedDeviceId;
    var deviceName = _hywrCurrentDeviceName;

    mini.mask({ el: curvePanelId, cls: 'mini-mask-loading',
                html: _loginUserLanguageResource.loadingData });

    $.ajax({
        url: context + '/reportDataMamagerController/getHydrologicalWellReportCurveData',
        type: 'POST',
        data: {
            orgId: orgId,
            deviceId: deviceId,
            deviceName: deviceName,
            startDate: startDate,
            endDate: endDate,
            reportDate: reportDate,
            timeType: timeType
        },
        dataType: 'json',
        success: function (result) {
            mini.unmask(curvePanelId);
            fillHywrDatesFromResult(result, timeType);

            // 标题：timeType 1、2 用 reportDate，3~5 用 startDate ~ endDate
            var firstLower = (typeof loginUserLanguageResourceFirstLower !== 'undefined'
                             && loginUserLanguageResourceFirstLower.hydrologicalWellReportCurveTitle)
                             ? loginUserLanguageResourceFirstLower.hydrologicalWellReportCurveTitle : '';

            var langPrefix = (loginUserLanguage && loginUserLanguage.toUpperCase() === 'ZH_CN' ? '' : ' ');

            var title = '';
            if (timeType === 1 || timeType === 2) {
                title = (result.deviceName || '') + langPrefix + firstLower
                      + '-' + (result.reportDate || '');
            } else {
                title = (result.deviceName || '') + langPrefix + firstLower
                      + '-' + (result.startDate || '') + '~' + (result.endDate || '');
            }

            // 用 HydrologicalWellReport 配置键
            buildAndRenderHywrCurve(result, curveDivId, title,
                                    '%H:%M', 'HydrologicalWellReport');
        },
        error: function () {
            mini.unmask(curvePanelId);
            mini.alert(_loginUserLanguageResource.ajaxError,
                       _loginUserLanguageResource.error);
        }
    });
}

// ================================================================
// 通用曲线组装 + 渲染
// ================================================================
function buildAndRenderHywrCurve(result, divId, title, timeFormat, graphicSetKey) {
    if (!result || !result.list) return;

    var data           = result.list || [];
    var graphicSet     = result.graphicSet || {};
    var legendName     = result.curveItems || [];
    var curveConf      = result.curveConf || [];
    var curveItemCodes = result.curveItemCodes || [];

    var defaultColors = ['#7cb5ec', '#434348', '#90ed7d', '#f7a35c', '#8085e9',
                         '#f15c80', '#e4d354', '#2b908f', '#f45b5b', '#91e8e1'];

    var tickInterval = Math.floor(data.length / 10) + 1;
    if (tickInterval < 100) tickInterval = 100;

    var color = [], color_l = [], color_r = [], color_all = [];

    for (var i = 0; i < curveConf.length; i++) {
        var singleColor = defaultColors[i % defaultColors.length];
        if (curveConf[i].color) singleColor = '#' + curveConf[i].color;
        color.push(singleColor);
        if (curveConf[i].yAxisOpposite) color_r.push(singleColor);
        else color_l.push(singleColor);
    }

    var series_l = [], series_r = [], yAxis_l = [], yAxis_r = [];

    for (var i = 0; i < legendName.length; i++) {
        var maxValue = null, minValue = null;
        var allPositive = true, allNegative = true;

        var singleSeries = {
            name: legendName[i],
            type: 'spline',
            lineWidth: curveConf[i].lineWidth,
            dashStyle: curveConf[i].dashStyle,
            marker: { enabled: false },
            yAxis: i,
            data: []
        };

        for (var j = 0; j < data.length; j++) {
            var calDate = (data[j].calDate || '').replace(/-/g, '/');
            var rawVal = data[j].data ? data[j].data[i] : null;

            // 空字符串 / 非数字 → null
            var numVal = null;
            if (rawVal !== '' && rawVal !== null && rawVal !== undefined) {
                var parsed = parseFloat(rawVal);
                if (!isNaN(parsed)) numVal = parsed;
            }
            singleSeries.data.push([Date.parse(calDate), numVal]);

            if (numVal !== null) {
                if (numVal < 0) allPositive = false;
                else allNegative = false;
            }
        }

        if (allNegative) maxValue = 0;
        else if (allPositive) minValue = 0;

        var graphicList = graphicSet[graphicSetKey] || null;

        if (graphicList && curveItemCodes[i]) {
            for (var k = 0; k < graphicList.length; k++) {
                var g = graphicList[k];
                if (g.itemCode && g.itemCode.toUpperCase() === curveItemCodes[i].toUpperCase()) {
                    if (g.yAxisMaxValue) maxValue = parseFloat(g.yAxisMaxValue);
                    if (g.yAxisMinValue) minValue = parseFloat(g.yAxisMinValue);
                    break;
                }
            }
        }

        var singleAxis = {
            max: maxValue,
            min: minValue,
            title: { text: legendName[i], style: { color: color[i] } },
            labels: { style: { color: color[i] } },
            opposite: curveConf[i].yAxisOpposite,
            lineWidth: 1,
            tickWidth: 1,
            tickLength: 5
        };

        if (curveConf[i].yAxisOpposite) {
            series_r.push(singleSeries);
            yAxis_r.push(singleAxis);
        } else {
            series_l.push(singleSeries);
            yAxis_l.push(singleAxis);
        }
    }

    var series = [], yAxis = [];
    for (var a = yAxis_l.length - 1; a >= 0; a--) yAxis.push(yAxis_l[a]);
    for (var b = 0; b < yAxis_r.length; b++) yAxis.push(yAxis_r[b]);
    for (var c = 0; c < series_l.length; c++) {
        series_l[c].yAxis = series_l.length - 1 - c;
        series.push(series_l[c]);
    }
    for (var d = 0; d < series_r.length; d++) {
        series_r[d].yAxis = series_l.length + d;
        series.push(series_r[d]);
    }
    for (var e = 0; e < color_l.length; e++) color_all.push(color_l[e]);
    for (var f = 0; f < color_r.length; f++) color_all.push(color_r[f]);

    initHywrCurveChartFn(series, tickInterval, divId, title,
                         '', '', yAxis, color_all, true, timeFormat);
}

function initHywrCurveChartFn(series, tickInterval, divId, title,
                              subtitle, xtitle, yAxis, color, legend, timeFormat) {
    if ($('#' + divId) == undefined || $('#' + divId)[0] == undefined) return;

    new Highcharts.Chart({
        chart: {
            renderTo: divId,
            type: 'spline',
            shadow: false,
            borderWidth: 0,
            zoomType: 'xy',
            zooming: { mouseWheel: { enabled: false } }
        },
        time: { timezoneOffset: new Date().getTimezoneOffset() },
        credits: { enabled: false },
        title: {
            text: title,
            style: { fontSize: (typeof chartTitleFontSize !== 'undefined' ? chartTitleFontSize : 14) }
        },
        subtitle: { text: subtitle },
        colors: color,
        xAxis: {
            type: 'datetime',
            title: { text: xtitle },
            tickPixelInterval: tickInterval,
            labels: {
                formatter: function () {
                    return this.axis.chart.time.dateFormat(timeFormat, this.value);
                },
                autoRotation: true,
                rotation: -45
            }
        },
        yAxis: yAxis,
        tooltip: {
            crosshairs: true,
            shared: true,
            style: { color: '#333333', fontSize: '12px', padding: '8px' },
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
        exporting: {
            enabled: true,
            filename: title,
            fallbackToExportServer: false,
            buttons: {
                contextButton: {
                    menuItems: ['viewFullscreen', 'printChart', 'separator',
                                'downloadPNG', 'downloadJPEG', 'downloadSVG',
                                'separator', 'downloadXLS']
                }
            }
        },
        plotOptions: {
            spline: {
                fillOpacity: 0.3,
                marker: {
                    enabled: true, radius: 3,
                    states: { hover: { enabled: true, radius: 6 } }
                },
                shadow: true
            }
        },
        legend: {
            layout: 'horizontal',
            align: 'center',
            verticalAlign: 'bottom',
            enabled: legend,
            borderWidth: 0,
            itemHiddenStyle: { textDecoration: 'none' }
        },
        series: series
    });
}

// ================================================================
// 清空所有时间维度的表格和曲线
// ================================================================
function clearHywrTableAndCurve() {
    if (hydrologicalWellReportHelper != null) {
        if (hydrologicalWellReportHelper != null && typeof hydrologicalWellReportHelper.destroy === 'function') {
            try { hydrologicalWellReportHelper.destroy(); } catch (e) {}
        }
        hydrologicalWellReportHelper = null;
    }

    for (var i = 1; i <= 5; i++) {
        var dataDiv = document.getElementById(getHywrDivId(i));
        if (dataDiv) dataDiv.innerHTML = '';
        var curveDiv = document.getElementById(getHywrCurveDivId(i));
        if (curveDiv) curveDiv.innerHTML = '';
        var cnt = document.getElementById(getHywrTotalCountId(i));
        if (cnt) cnt.textContent = '';
    }
}

// ================================================================
// 工具条事件
// ================================================================
function onHywrRefresh() {
    var combo = mini.get('hywrDeviceCombo');
    if (combo) combo.setValue('', false);

    mini.get('hywrStartDate').setValue('', false);
    mini.get('hywrEndDate').setValue(new Date(), false);

    var r1 = mini.get('hywrReportDate1');
    if (r1) r1.setValue('', false);
    var r2 = mini.get('hywrReportDate2');
    if (r2) r2.setValue('', false);

    _hywrSelectedDeviceId     = 0;
    _hywrCurrentDeviceName    = '';
    _hywrCurrentCalculateType = 0;

    updateHywrNavBtnStatus(1);
    updateHywrNavBtnStatus(2);
    clearHywrTableAndCurve();
    loadHywrDeviceGrid();
}

function onHywrSearch() {
    var r1 = mini.get('hywrReportDate1');
    if (r1) r1.setValue('', false);
    var r2 = mini.get('hywrReportDate2');
    if (r2) r2.setValue('', false);

    CreateHydrologicalWellReportTable();
    CreateHydrologicalWellReportCurve();
}

// ================================================================
// 导出
// ================================================================
function onHywrExport(timeType) {
    if (_hywrModuleRight.viewFlag != 1) return;
    if (_hywrSelectedDeviceId <= 0) {
        mini.alert(_loginUserLanguageResource.checkOne, _loginUserLanguageResource.tip);
        return;
    }

    var R = _loginUserLanguageResource;
    var timestamp = new Date().getTime();
    var key = 'ExportHydrologicalWellReportData' + timestamp;

    var startDp = mini.get('hywrStartDate');
    var endDp   = mini.get('hywrEndDate');
    var startDate = startDp ? (startDp.getFormValue('yyyy-MM-dd') || '') : '';
    var endDate   = endDp   ? (endDp.getFormValue('yyyy-MM-dd')   || '') : '';

    var reportDate = '';
    if (timeType === 1 || timeType === 2) {
        var reportDp = mini.get(getHywrReportDateId(timeType));
        reportDate = reportDp ? (reportDp.getFormValue('yyyy-MM-dd') || '') : '';
    }

    var url = context + '/reportDataMamagerController/exportHydrologicalWellReportData'
        + '?timeType=' + timeType
        + '&deviceName=' + URLencode(URLencode(_hywrCurrentDeviceName))
        + '&deviceId=' + _hywrSelectedDeviceId
        + '&startDate=' + startDate
        + '&endDate=' + endDate
        + '&reportDate=' + reportDate
        + '&key=' + key;

    exportDataMask(key, getHywrDataPanelId(timeType), R.loadingData);
    document.location.href = url;
}

function onHywrBatchExport() {
    if (_hywrModuleRight.viewFlag != 1) return;

    var R = _loginUserLanguageResource;
    var timestamp = new Date().getTime();
    var key = 'batchExportHydrologicalWellReportData' + timestamp;

    var timeType = _hywrCurrentTimeType;

    var startDp = mini.get('hywrStartDate');
    var endDp   = mini.get('hywrEndDate');
    var startDate = startDp ? (startDp.getFormValue('yyyy-MM-dd') || '') : '';
    var endDate   = endDp   ? (endDp.getFormValue('yyyy-MM-dd')   || '') : '';

    var reportDate = '';
    if (timeType === 1 || timeType === 2) {
        var reportDp = mini.get(getHywrReportDateId(timeType));
        reportDate = reportDp ? (reportDp.getFormValue('yyyy-MM-dd') || '') : '';
    }

    var combo = mini.get('hywrDeviceCombo');
    var deviceName = combo ? (combo.getValue() || '') : '';

    var url = context + '/reportDataMamagerController/batchExportHydrologicalWellReportData'
        + '?timeType=' + timeType
        + '&deviceName=' + URLencode(URLencode(deviceName))
        + '&startDate=' + startDate
        + '&endDate=' + endDate
        + '&reportDate=' + reportDate
        + '&orgId=' + getLeftOrgId()
        + '&key=' + key;

    exportDataMask(key, getHywrDataPanelId(timeType), R.loadingData);
    document.location.href = url;
}

// ================================================================
// 保存
// ================================================================
function onHywrSave(timeType) {
    if (_hywrModuleRight.editFlag != 1) return;
    if (hydrologicalWellReportHelper != null) {
        hydrologicalWellReportHelper.saveData();
    }
}

// ================================================================

// ================================================================
// Jspreadsheet CE v5 报表通用 Helper 工厂
//   - Ext.tip.ToolTip → 原生 td.title
//   - Ext.Ajax/MessageBox → $.ajax + mini.mask/mini.alert(message, title)
//   - 列宽用全局 jspFitColumns(helper, sheet, {noShrink:true,padding:2})，销毁 jspUnbindResize
//   - 不写 tableHeight:'100%'（CE v5 会把 .jss_content 写死 maxHeight，滚动交给外层容器）
//   - 冻结行 MiniUI 公共库无同名函数，内联同实现（CommUtils.js:6042 applyJspFrozenRows）
// ================================================================

// CE v5 无 freezeRows：沿用 CSS sticky 锁定顶部/底部行，样式按容器 id 作用域
function applyJspFrozenRows(instance, divid, topCount, bottomCount) {
    if (!instance || !instance.table || !divid) return;
    var styleId = 'jspFrozenRowsCss_' + divid;
    var st = document.getElementById(styleId);
    var top = parseInt(topCount, 10) || 0;
    var bottom = parseInt(bottomCount, 10) || 0;
    if (top <= 0 && bottom <= 0) {
        if (st && st.parentNode) st.parentNode.removeChild(st);
        return;
    }
    var tbody = instance.table.tBodies[0];
    if (!tbody || !tbody.rows.length) return;
    var rows = tbody.rows;
    var total = rows.length;
    if (!st) {
        st = document.createElement('style');
        st.id = styleId;
        st.type = 'text/css';
        (document.head || document.getElementsByTagName('head')[0]).appendChild(st);
    }
    var scope = '#' + divid + ' .jss_worksheet tbody ';
    var rules = [];
    var i, h, idx;

    var accTop = 0;
    for (i = 0; i < top && i < total; i++) {
        h = rows[i].offsetHeight;
        if (!(h > 0)) h = 23;
        rules.push(scope + 'tr:nth-child(' + (i + 1) + ') td{position:sticky!important;top:' + accTop
            + 'px;z-index:3;background-color:#fff;box-shadow:0 1px 2px rgba(0,0,0,.12);}');
        accTop += h;
    }

    var accBottom = 0;
    for (i = 0; i < bottom && i < total; i++) {
        idx = total - 1 - i;
        if (idx < top) break;
        h = rows[idx].offsetHeight;
        if (!(h > 0)) h = 23;
        rules.push(scope + 'tr:nth-child(' + (idx + 1) + ') td{position:sticky!important;bottom:' + accBottom
            + 'px;z-index:3;background-color:#fff;box-shadow:0 -1px 2px rgba(0,0,0,.12);}');
        accBottom += h;
    }

    var css = rules.join('\n');
    if (st.styleSheet) st.styleSheet.cssText = css;
    else st.textContent = css;
}

function buildReportOutJspreadsheetHelper(helper, eventNamespace, saveConfig) {
    saveConfig = saveConfig || {};
    helper.sheet = null;
    helper._resizeTimer = null;
    helper._loading = false;
    helper._applyingLayout = false;
    helper.data = [];
    helper.sourceData = [];
    helper.columnCount = 0;
    helper.editData = helper.editData || {};
    helper.contentUpdateList = helper.contentUpdateList || [];
    helper.colWidths = [];
    helper.columns = helper.columns || [];
    helper.hiddenColumns = [];

    // 模板声明的隐藏列 + 末尾追加的 recordId 列，统一按 CE v5 的 type:'hidden' 处理
    var tplHidden = (helper.templateData && helper.templateData.hiddenColumns) || [];
    for (var hi = 0; hi < tplHidden.length; hi++) {
        var hx = parseInt(tplHidden[hi], 10);
        if (!isNaN(hx) && hx >= 0 && helper.hiddenColumns.indexOf(hx) < 0) helper.hiddenColumns.push(hx);
    }

    if (loginUserLanguage == 'zh_CN') helper.colWidths = (helper.templateData && helper.templateData.columnWidths_zh_CN) || [];
    else if (loginUserLanguage == 'en') helper.colWidths = (helper.templateData && helper.templateData.columnWidths_en) || [];
    else if (loginUserLanguage == 'ru') helper.colWidths = (helper.templateData && helper.templateData.columnWidths_ru) || [];

    helper.getColumnName = function (colIndex) {
        var name = '';
        var n = colIndex;
        while (n >= 0) {
            name = String.fromCharCode((n % 26) + 65) + name;
            n = Math.floor(n / 26) - 1;
        }
        return name;
    };

    helper.isEditable = function (x, y) {
        x = parseInt(x, 10);
        y = parseInt(y, 10);
        if (helper.maxEditableRow != null && y >= helper.maxEditableRow) return false;
        var ranges = helper.templateData && helper.templateData.editable;
        if (!ranges || !ranges.length) return false;
        for (var i = 0; i < ranges.length; i++) {
            if (y >= ranges[i].startRow && y <= ranges[i].endRow
                    && x >= ranges[i].startColumn && x <= ranges[i].endColumn) {
                return true;
            }
        }
        return false;
    };

    helper.initData = function () {
        helper.data = [];
        helper.sourceData = [];
        var headers = (helper.templateData && helper.templateData.header) || [];
        for (var i = 0; i < headers.length; i++) {
            var titles;
            if (loginUserLanguage == 'zh_CN') titles = headers[i].title_zh_CN;
            else if (loginUserLanguage == 'en') titles = headers[i].title_en;
            else if (loginUserLanguage == 'ru') titles = headers[i].title_ru;
            else titles = headers[i].title_zh_CN;
            titles = (titles || []).slice();
            titles.push('');
            helper.columnCount = titles.length;
            helper.data.push(titles.slice());
            helper.sourceData.push(titles.slice());
        }
        if (helper.hiddenColumns.indexOf(helper.columnCount - 1) < 0) {
            helper.hiddenColumns.push(helper.columnCount - 1);
        }
        var content = helper.contentData || [];
        for (var r = 0; r < content.length; r++) {
            var row = [];
            for (var c = 0; c < content[r].length; c++) row.push(content[r][c]);
            helper.data.push(row);
            helper.sourceData.push(row.slice());
        }
        var stats = helper.statData || [];
        for (var s = 0; s < stats.length; s++) {
            var statRow = [];
            for (var k = 0; k < stats[s].length; k++) statRow.push(stats[s][k]);
            helper.data.push(statRow);
            helper.sourceData.push(statRow.slice());
        }
        for (var y = 0; y < helper.data.length; y++) {
            while (helper.data[y].length < helper.columnCount) {
                helper.data[y].push('');
                helper.sourceData[y].push('');
            }
            if (y < headers.length) continue;
            for (var x = 0; x < helper.columnCount; x++) {
                if (helper.isEditable(x, y)) continue;
                var value = helper.data[y][x];
                if (typeof value === 'string' && value.length > 12) {
                    helper.data[y][x] = value.substring(0, 11) + '...';
                }
            }
        }
    };

    // 表头 tdStyle 与红字可编辑区：必须挂在 columns[x].render 上
    helper.renderCell = function (td, value, x, y) {
        if (!td) return;
        x = parseInt(x, 10);
        y = parseInt(y, 10);
        var headers = (helper.templateData && helper.templateData.header) || [];
        if (y < headers.length) {
            // 表头单元格内容超出列宽时自动换行，行高随内容自适应
            td.style.whiteSpace = 'pre-wrap';
            td.style.wordBreak = 'break-word';
            td.style.lineHeight = '1.3';
            td.style.overflow = 'visible';
            td.style.textOverflow = 'clip';
        } else {
            td.style.whiteSpace = 'nowrap';
            td.style.overflow = 'hidden';
            td.style.textOverflow = 'ellipsis';
        }
        td.style.color = '#000000';
        td.style.backgroundColor = '';
        td.style.fontWeight = '';
        td.style.fontSize = '';
        td.style.height = '';
        td.style.textAlign = 'center';
        var header = headers[y];
        if (header && isNotVal(header.tdStyle)) {
            var st = header.tdStyle;
            if (isNotVal(st.fontWeight))      td.style.fontWeight = st.fontWeight;
            if (isNotVal(st.fontSize))        td.style.fontSize = st.fontSize;
            if (isNotVal(st.height))          td.style.height = st.height;
            if (isNotVal(st.color))           td.style.color = st.color;
            if (isNotVal(st.backgroundColor)) td.style.backgroundColor = st.backgroundColor;
            if (isNotVal(st.textAlign))       td.style.textAlign = st.textAlign;
        } else if (helper.isEditable(x, y)) {
            td.style.color = '#ff0000';
        }
    };

    helper.buildColumns = function () {
        var cols = [];
        var n = Math.max(helper.columnCount, helper.colWidths.length, helper.columns.length);
        var allowed = { text: 1, numeric: 1, checkbox: 1, dropdown: 1, autocomplete: 1 };
        for (var i = 0; i < n; i++) {
            var conf = helper.columns[i] || {};
            var type = (helper.hiddenColumns.indexOf(i) >= 0)
                ? 'hidden' : (allowed[conf.type] ? conf.type : 'text');
            var width = parseInt(helper.colWidths[i], 10) || 100;
            cols.push({
                type: type,
                title: '',
                name: 'c' + i,
                width: width,
                _baseWidth: width,
                align: 'center',
                readOnly: false,
                render: (function () {
                    return function (td, value, x, y) {
                        helper.renderCell(td, value, x, y);
                    };
                })()
            });
        }
        return cols;
    };

    helper.applyRowHeights = function () {
        var heights = helper.templateData && helper.templateData.rowHeights;
        if (!helper.sheet || heights == null) return;
        if (Array.isArray(heights)) {
            for (var i = 0; i < heights.length && i < helper.data.length; i++) {
                var h = parseInt(heights[i], 10);
                if (h > 0) { try { helper.sheet.setHeight(i, h); } catch (e) {} }
            }
        } else {
            var h2 = parseInt(heights, 10);
            if (h2 > 0) {
                for (var r = 0; r < helper.data.length; r++) {
                    try { helper.sheet.setHeight(r, h2); } catch (e2) {}
                }
            }
        }
    };

    helper.applyFrozenRows = function () {
        var tpl = helper.templateData || {};
        applyJspFrozenRows(helper.sheet, helper.divid, tpl.fixedRowsTop, tpl.fixedRowsBottom);
    };

    helper.applyReadOnly = function () {
        if (!helper.sheet) return;
        for (var y = 0; y < helper.data.length; y++) {
            for (var x = 0; x < helper.columnCount; x++) {
                if (helper.hiddenColumns.indexOf(x) >= 0) continue;
                var td = helper.sheet.getCell(x, y);
                if (!td) continue;
                try { helper.sheet.setReadOnly(td, !helper.isEditable(x, y)); } catch (e) {}
            }
        }
    };

    helper.applyLayout = function (element) {
        if (!element) element = document.getElementById(helper.divid);
        if (!element || !helper.sheet) return;
        // 表头文本在数据首几行模板里，CE v5 原生列头头留空隐藏
        try {
            var thead = element.querySelector('.jss_worksheet thead');
            if (thead) thead.style.display = 'none';
        } catch (e) {}
        try {
            if (typeof helper.sheet.hideIndex === 'function') helper.sheet.hideIndex();
        } catch (e2) {}
        var merges = (helper.templateData && helper.templateData.mergeCells) || [];
        helper._applyingLayout = true;
        try {
            for (var i = 0; i < merges.length; i++) {
                var m = merges[i];
                var colspan = parseInt(m.colspan, 10) || 1;
                var rowspan = parseInt(m.rowspan, 10) || 1;
                if (colspan <= 1 && rowspan <= 1) continue;
                try {
                    helper.sheet.setMerge(helper.getColumnName(parseInt(m.col, 10)) + (parseInt(m.row, 10) + 1),
                        colspan, rowspan);
                } catch (e3) {
                    if (typeof console !== 'undefined' && console.warn) console.warn('report merge failed:', m, e3);
                }
            }
        } finally {
            helper._applyingLayout = false;
        }
        helper.applyRowHeights();
        helper.applyFrozenRows();
        helper.applyReadOnly();
        try {
            if (typeof helper.sheet.resetSelection === 'function') helper.sheet.resetSelection();
        } catch (e4) {}
    };

    // ExtJS 用 Ext.tip.ToolTip；MiniUI 统一用原生 td.title（避免额外 tip 生命周期）
    helper.bindEvents = function (element) {
        $(element).off('.' + eventNamespace);
        $(element).on('mouseover.' + eventNamespace, 'td[data-y]', function (e) {
            var x = parseInt($(this).attr('data-x'), 10);
            var y = parseInt($(this).attr('data-y'), 10);
            if (isNaN(x) || isNaN(y) || !helper.sheet) return;
            var headers = (helper.templateData && helper.templateData.header) || [];
            if (y < headers.length || helper.hiddenColumns.indexOf(x) >= 0) return;
            var rawValue = helper.sourceData[y] && helper.sourceData[y][x];
            if (rawValue === null || rawValue === undefined || rawValue === '') return;
            var show = String(rawValue);
            if (show === '\u00A0') return;
            var arr = [];
            for (var i = 0; i < show.length; i += 90) arr.push(show.slice(i, i + 90));
            this.title = arr.join('\n');
        });
    };

    helper.fitColumns = function () {
        if (!helper.sheet || typeof jspFitColumns !== 'function') return;
        // 与 ExtJS fitColumns 一致：只放大不压缩；不够宽保留基准列宽 + 横向滚动条
        jspFitColumns(helper, helper.sheet, { noShrink: true, padding: 2 });
    };

    helper.createTable = function () {
        $('#' + helper.divid).empty();
        var element = document.getElementById(helper.divid);
        if (!element) return;
        var cols = helper.buildColumns();
        helper._loading = true;
        var worksheets;
        try {
            worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableWidth: '100%',
                contextMenu: false,
                onload: function () {
                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets && worksheets.length) {
                        helper.sheet = worksheets[0];
                    }
                    if (!helper.sheet) return;
                    helper.applyLayout(element);
                    helper.bindEvents(element);
                    helper.fitColumns();
                },
                onbeforechange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10);
                    y = parseInt(y, 10);
                    if (helper._applyingLayout || helper._loading) return value;
                    if (!helper.isEditable(x, y)) return instance.getValueFromCoords(x, y);
                    return value;
                },
                onchange: function (instance, cell, x, y, value) {
                    x = parseInt(x, 10);
                    y = parseInt(y, 10);
                    if (helper._applyingLayout || helper._loading || !helper.isEditable(x, y)) return;
                    var oldValue = helper.sourceData[y] && helper.sourceData[y][x];
                    if (oldValue === value) return;
                    if (!helper.sourceData[y]) helper.sourceData[y] = [];
                    helper.sourceData[y][x] = value;
                    var rowdata = instance.getData()[y] || [];
                    var editCellInfo = {
                        editRow: y,
                        editCol: x,
                        column: helper.columns[x],
                        recordId: rowdata[rowdata.length - 1],
                        oldValue: oldValue,
                        newValue: value,
                        header: y < ((helper.templateData && helper.templateData.header) || []).length
                    };
                    var exists = false;
                    for (var i = 0; i < helper.contentUpdateList.length; i++) {
                        if (helper.contentUpdateList[i].editRow === y && helper.contentUpdateList[i].editCol === x) {
                            helper.contentUpdateList[i].newValue = value;
                            exists = true;
                            break;
                        }
                    }
                    if (!exists) helper.contentUpdateList.push(editCellInfo);
                },
                worksheets: [{
                    data: helper.data,
                    columns: cols,
                    minDimensions: [cols.length, Math.max(helper.data.length, 1)],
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
        } finally {
            helper._loading = false;
        }
        helper.sheet = (worksheets && worksheets[0]) ? worksheets[0] : helper.sheet;
    };

    helper.destroy = function () {
        if (helper._resizeTimer) { clearTimeout(helper._resizeTimer); helper._resizeTimer = null; }
        var element = document.getElementById(helper.divid);
        if (element) $(element).off('.' + eventNamespace);
        if (typeof jspUnbindResize === 'function') jspUnbindResize(helper);
        if (helper.sheet) {
            try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
            helper.sheet = null;
        }
    };

    helper.clearContainer = function () {
        helper.editData = {};
        helper.contentUpdateList = [];
    };

    helper.saveData = function () {
        if (!helper.contentUpdateList.length) {
            mini.alert(_loginUserLanguageResource.noDataChange, _loginUserLanguageResource.tip);
            return;
        }
        helper.editData.contentUpdateList = helper.contentUpdateList;
        var params = saveConfig.getParams ? saveConfig.getParams() : {};
        params.data = JSON.stringify(helper.editData);
        var maskEl = saveConfig.maskEl || helper.divid;
        if (typeof maskEl === 'function') maskEl = maskEl();
        if (maskEl) {
            mini.mask({ el: maskEl, cls: 'mini-mask-loading', html: _loginUserLanguageResource.submittingData });
        }
        $.ajax({
            method: 'POST',
            url: context + '/reportDataMamagerController/' + saveConfig.url,
            data: params,
            dataType: 'json',
            success: function (response) {
                if (maskEl) mini.unmask(maskEl);
                if (response && response.success) {
                    mini.alert(_loginUserLanguageResource.savedSuccessfully, _loginUserLanguageResource.tip);
                    helper.clearContainer();
                    if (saveConfig.reload) saveConfig.reload();
                } else {
                    helper.clearContainer();
                    mini.alert('<font color=red>' + _loginUserLanguageResource.saveFailed + '</font>',
                               _loginUserLanguageResource.tip);
                }
            },
            error: function () {
                if (maskEl) mini.unmask(maskEl);
                mini.alert(_loginUserLanguageResource.requestFailed, _loginUserLanguageResource.tip);
            }
        });
    };

    helper.initData();
    return helper;
}

// ================================================================
// 水文井报表（对照 ExtJS HydrologicalWellReportJspreadsheetHelper）
// ================================================================
var HydrologicalWellReportHelper = {
    createNew: function (divId, containerid, templateData, contentData, columns) {
        var helper = {
            divid: divId,
            containerid: containerid,
            templateData: templateData,
            contentData: contentData,
            columns: columns
        };
        return buildReportOutJspreadsheetHelper(helper, 'jspHydrologicalWellReportTip', {
            url: 'saveHydrologicalWellReportData',
            maskEl: function () { return getHywrDataPanelId(_hywrCurrentTimeType); },
            getParams: function () {
                return {
                    deviceId: _hywrSelectedDeviceId,
                    deviceName: _hywrCurrentDeviceName
                };
            },
            reload: function () {
                CreateHydrologicalWellReportTable();
                CreateHydrologicalWellReportCurve();
            }
        });
    }
};
