var videoKeyDataJspreadsheetHelper = null;
var videoKeyDataLoading = false;

Ext.define("AP.view.well.VideoKeyInfoWindow", {
    extend: 'Ext.window.Window',
    alias: 'widget.videoKeyInfoWindow',
    layout: 'fit',
    title: loginUserLanguageResource.videoKey,
    border: false,
    hidden: false,
    collapsible: true,
    constrainHeader: true,//True表示为将window header约束在视图中显示， false表示为允许header在视图之外的地方显示（默认为false）
//    constrain: true,
    closable: 'sides',
    closeAction: 'destroy',
    maximizable: true,
    minimizable: true,
    width: 900,
    minWidth: 900,
    height: 600,
    draggable: true, // 是否可拖曳
    modal: true, // 是否为模态窗口
    initComponent: function () {
        var me = this;
        Ext.apply(me, {
        	tbar:[{
                id: 'VideoKeyWindowOrgId_Id',
                xtype: 'textfield',
                value: '0',
                hidden: true
            },{
                id: 'VideoKeySelectRow_Id',
                xtype: 'textfield',
                // 初值为空：未选行时点删除应当提示“请选择一行”，而不是默认删第 0 行
                value: '',
                hidden: true
            },{
                id: 'VideoKeySelectEndRow_Id',
                xtype: 'textfield',
                value: '',
                hidden: true
            },'->', {
    			xtype: 'button',
                text: loginUserLanguageResource.addVideoKey,
                iconCls: 'add',
                handler: function (v, o) {
                	var selectedOrgName="";
                	var selectedOrgId="";
                	var IframeViewStore = Ext.getCmp("IframeView_Id").getStore();
            		var count=IframeViewStore.getCount();
                	var IframeViewSelection = Ext.getCmp("IframeView_Id").getSelectionModel().getSelection();
                	if (IframeViewSelection.length > 0) {
                		selectedOrgName=foreachAndSearchOrgAbsolutePath(IframeViewStore.data.items,IframeViewSelection[0].data.orgId);
                		selectedOrgId=IframeViewSelection[0].data.orgId;
                		
                	} else {
                		if(count>0){
                			selectedOrgName=IframeViewStore.getAt(0).data.text;
                			selectedOrgId=IframeViewStore.getAt(0).data.orgId;
                		}
                	}
                	
                	var window = Ext.create("AP.view.well.VideoKeyAddWindow", {
                        title: loginUserLanguageResource.addVideoKey
                    });
                    window.show();
                    Ext.getCmp("videoKeyWinOrgLabel_Id").setHtml(loginUserLanguageResource.targetOrg+":【<font color=red>"+selectedOrgName+"</font>】,"+loginUserLanguageResourceFirstLower.pleaseConfirm+"<br/>&nbsp;");
                    Ext.getCmp("videoKeyOrg_Id").setValue(selectedOrgId);
                    return false;
    			}
    		}, '-',{
    			xtype: 'button',
    			text: loginUserLanguageResource.deleteVideoKey,
    			iconCls: 'delete',
    			handler: function (v, o) {
    				if (videoKeyDataJspreadsheetHelper == null) {
    					return;
    				}
    				var startRow = Ext.getCmp("VideoKeySelectRow_Id").getValue();
    				var endRow = Ext.getCmp("VideoKeySelectEndRow_Id").getValue();
    				if (startRow === '' || endRow === '' || startRow === null || startRow === undefined
    						|| endRow === null || endRow === undefined) {
    					Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    					return;
    				}
    				startRow = parseInt(startRow, 10);
    				endRow = parseInt(endRow, 10);
    				if (isNaN(startRow) || isNaN(endRow) || startRow < 0 || endRow < 0) {
    					Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
    					return;
    				}
    				
					Ext.Msg.confirm(loginUserLanguageResource.tip, loginUserLanguageResource.confirmDelete, function (btn) {
			            if (btn != "yes") {
			            	return;
			            }
			            // 只提交本次选中的 id，不再往全局 delidslist 里累积，
			            // 否则同一条记录会被反复带上，重复点击删除就是重复提交
			            var delIds = [];
			            for (var i = startRow; i <= endRow; i++) {
			            	var rowdata = videoKeyDataJspreadsheetHelper.getRowData(i) || [];
			            	var id = videoKeyDataJspreadsheetHelper.normalize(rowdata[0]);
			            	if (parseInt(id, 10) > 0 && delIds.indexOf(String(id)) < 0) {
			            		delIds.push(String(id));
			            	}
			            }
			            if (delIds.length == 0) {
			            	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.checkOne);
			            	return;
			            }
			            var saveData = {};
			            saveData.updatelist = [];
			            saveData.insertlist = [];
			            saveData.delidslist = delIds;
			            Ext.Ajax.request({
		                    method: 'POST',
		                    url: context + '/wellInformationManagerController/saveVideoKeyHandsontableData',
		                    success: function (response) {
		                        var rdata = Ext.JSON.decode(response.responseText);
		                        if (rdata.success) {
		                        	Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.deleteSuccessfully);
		                            //保存以后重置全局容器
		                        	videoKeyDataJspreadsheetHelper.clearContainer();
		                            Ext.getCmp("VideoKeySelectRow_Id").setValue('');
		                            Ext.getCmp("VideoKeySelectEndRow_Id").setValue('');
		                            CreateDeviceKeyDataTable();
		                        } else {
		                            Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
		                        }
		                    },
		                    failure: function () {
		                        Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
		                    },
		                    params: {
		                        data: JSON.stringify(saveData),
		                        orgId: Ext.getCmp('leftOrg_Id').getValue()
		                    }
		                });
			        });
    			}
    		},"-", {
                xtype: 'button',
                text: loginUserLanguageResource.save,
                iconCls: 'save',
                handler: function (v, o) {
    				if (videoKeyDataJspreadsheetHelper != null) {
    					videoKeyDataJspreadsheetHelper.saveData();
    				}
                }
            }],
            id:'VideoKeyPanel_Id',
        	html: '<div id="VideoKeyDiv_Id" style="width:100%;height:100%;"></div>',
            listeners: {
                // 表格宽高都是 100%，由容器自适应，不需要像 Handsontable 那样 updateSettings
                resize: function (thisPanel, width, height, oldWidth, oldHeight, eOpts) {
                	if (videoKeyDataJspreadsheetHelper == null) {
                		CreateDeviceKeyDataTable();
                	}
                },
                // 打开窗口时才建表：orgId 由调用方在 create 之后写入，不能用 afterrender
                show: function () {
                	if (videoKeyDataJspreadsheetHelper == null) {
                		CreateDeviceKeyDataTable();
                	}
                },
                beforeclose: function ( panel, eOpts) {
                	if(videoKeyDataJspreadsheetHelper!=null){
                		videoKeyDataJspreadsheetHelper.destroy();
                		videoKeyDataJspreadsheetHelper=null;
                	}
                	// 关窗时请求可能还没回来，不清标志的话再次打开窗口会一直跳过建表
                	videoKeyDataLoading = false;
                },
                minimize: function (win, opts) {
                    win.collapse();
                }
            }
        });
        me.callParent(arguments);
    }
});


function CreateDeviceKeyDataTable(){
	if(Ext.getCmp("VideoKeyPanel_Id")!=undefined){
		Ext.getCmp("VideoKeyPanel_Id").el.mask(loginUserLanguageResource.loadingData).show();
	}
	// 窗口 resize 与 show 会先后触发，这里用标志位挡住重复请求
	if (videoKeyDataLoading) {
		if(Ext.getCmp("VideoKeyPanel_Id")!=undefined){
			Ext.getCmp("VideoKeyPanel_Id").getEl().unmask();
		}
		return;
	}
	if (document.getElementById("VideoKeyDiv_Id") == null) {
		if(Ext.getCmp("VideoKeyPanel_Id")!=undefined){
			Ext.getCmp("VideoKeyPanel_Id").getEl().unmask();
		}
		return;
	}
	videoKeyDataLoading = true;
	var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
	Ext.Ajax.request({
		method:'POST',
		url:context + '/wellInformationManagerController/getVideoKeyData',
		success:function(response) {
			videoKeyDataLoading = false;
			if(Ext.getCmp("VideoKeyPanel_Id")!=undefined){
				Ext.getCmp("VideoKeyPanel_Id").getEl().unmask();
			}
			// 窗口已关闭：此时建表会挂在已销毁的容器上，直接丢弃这次结果
			if (document.getElementById("VideoKeyDiv_Id") == null) {
				return;
			}
			var result =  Ext.JSON.decode(response.responseText);
			if(videoKeyDataJspreadsheetHelper==null){
				videoKeyDataJspreadsheetHelper = VideoKeyDataJspreadsheetHelper.createNew("VideoKeyDiv_Id");
			}
			videoKeyDataJspreadsheetHelper.applyTableInfo(result);
		},
		failure:function(){
			videoKeyDataLoading = false;
			if(Ext.getCmp("VideoKeyPanel_Id")!=undefined){
				Ext.getCmp("VideoKeyPanel_Id").getEl().unmask();
			}
			Ext.MessageBox.alert(loginUserLanguageResource.error,loginUserLanguageResource.ajaxError);
		},
		params: {
			orgId: leftOrg_Id
        }
	});
};

var VideoKeyDataJspreadsheetHelper = {
    createNew: function (divid) {
        var helper = {};
        helper.divid = divid;
        helper.sheet = null;

        helper.colHeaders = [];
        helper.rawColumns = [];      // 后端返回的列字典（dataIndex / flex）
        helper.columnsConfig = [];   // buildColumns 之后交给 jspreadsheet 的列
        helper.colMeta = [];         // 每列 key / type，供取值与样式复用
        helper.fields = [];
        helper.fieldToIndex = {};

        helper.rows = [];
        helper._styleTimer = null;
        helper._saving = false;
        helper._savingAt = 0;
        helper._headerMouseDown = false;

        helper.AllData = {};
        helper.updatelist = [];
        helper.delidslist = [];
        helper.insertlist = [];

        helper.normalize = function (v) {
            if (v === null || v === undefined) return '';
            return v;
        };

        // ---------- 字段索引 / 数据转换 ----------
        helper.rebuildFieldMap = function () {
            helper.fields = [];
            helper.fieldToIndex = {};
            for (var i = 0; i < helper.rawColumns.length; i++) {
                var field = helper.rawColumns[i].dataIndex || '';
                helper.fields.push(field);
                helper.fieldToIndex[String(field).toLowerCase()] = i;
            }
        };

        helper.to2DArray = function (data) {
            var rows = (data || []).map(function (row) {
                if (Array.isArray(row)) return row;
                return helper.fields.map(function (f) {
                    var v = row[f];
                    return (v === null || v === undefined) ? '' : String(v);
                });
            });
            // 无数据时保留一行占位，建表后由 syncEmptyRow 隐藏
            if (rows.length === 0) {
                rows = [helper.fields.map(function () { return ''; })];
            }
            return rows;
        };

        helper.getData = function () {
            if (!helper.sheet) return [];
            return helper.sheet.getData();
        };

        // 行号就是数据行号（行号列由库自己渲染，不占数据索引）。
        // 取 getData() 而不是 options.data：排序/粘贴后两者可能不同步，getData 始终反映当前表格
        helper.getRowData = function (row) {
            if (!helper.sheet) return [];
            var r = parseInt(row, 10);
            if (isNaN(r) || r < 0) return [];
            var data = helper.sheet.getData() || [];
            return data[r] || [];
        };

        // ---------- 建列：appKey / secret 均分剩余宽度，避免长密钥被挤成省略号 ----------
        helper.buildColumns = function (element) {
            var cols = [];
            helper.colMeta = [];
            var totalWidth = 0;
            try { totalWidth = element.clientWidth || 0; } catch (e) { totalWidth = 0; }
            if (!totalWidth || totalWidth < 300) totalWidth = 900;

            var otherCount = 0;
            for (var n = 0; n < helper.fields.length; n++) {
                if (String(helper.fields[n]).toLowerCase() !== 'id') otherCount++;
            }
            var accountWidth = 150;
            var restCount = Math.max(1, otherCount - 1);
            var restWidth = Math.max(180, Math.floor((totalWidth - accountWidth - 2) / restCount));

            for (var i = 0; i < helper.fields.length; i++) {
                var field = helper.fields[i];
                var key = String(field).toLowerCase();
                var c = {
                    title: helper.colHeaders[i] || field,
                    data: field,
                    width: restWidth,
                    type: 'text'
                };
                if (key === 'id') {
                    // id 列只做数据载体，不展示也不允许编辑
                    c.type = 'hidden';
                    c.width = 0;
                    c.readOnly = true;
                } else if (key === 'account') {
                    c.width = accountWidth;
                }
                cols.push(c);
                helper.colMeta.push({ key: key, type: c.type });
            }
            return cols;
        };

        // ---------- 样式：黑字 + 单行省略 ----------
        helper.decorateCell = function (c, r) {
            if (!helper.sheet) return;
            var meta = helper.colMeta[c];
            if (!meta || meta.type === 'hidden') return;
            var el = helper.sheet.getCell(c, r);
            if (!el) return;
            el.style.setProperty('color', '#000000', 'important');
            el.style.whiteSpace = 'nowrap';
            el.style.overflow = 'hidden';
            el.style.textOverflow = 'ellipsis';
        };

        helper.applyStyles = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            helper._styleTimer = setTimeout(function () {
                if (!helper.sheet) return;
                var d = helper.sheet.getData();
                for (var r = 0; r < d.length; r++) {
                    for (var c = 0; c < helper.colMeta.length; c++) {
                        helper.decorateCell(c, r);
                    }
                }
            }, 100);
        };

        // 无数据时隐藏占位行，视觉上就是只留表头
        helper.syncEmptyRow = function (data) {
            if (!helper.sheet) return;
            try {
                helper.sheet.showRow(0);
                if ((data || []).length === 0) helper.sheet.hideRow(0);
            } catch (e) {}
        };

        // ---------- 右键：库内菜单只在有配置时出来，原生菜单由捕获阶段一律拦掉 ----------
        helper.bindNoContextMenu = function (element) {
            if (element._videoKeyNoMenuBound) return;
            element._videoKeyNoMenuBound = true;
            element.addEventListener('contextmenu', function (e) { e.preventDefault(); }, true);
        };

        // 列头点击的识别：库点列头会把整列选中（y 从 0 到末行），
        // 若当成正常选行，删除按钮会把整列数据全删掉。
        // 用 mousedown 的落点是否在 thead 里判断，按下即清空行选择（与原 Handsontable 行为一致），
        // 不等 onselection：即使库对列头不触发选区回调，也不会残留上一次的选中行
        helper.bindHeaderGuard = function (element) {
            if (element._videoKeyHeaderBound) return;
            element._videoKeyHeaderBound = true;
            element.addEventListener('mousedown', function (e) {
                var node = e.target, inThead = false;
                while (node && node !== element) {
                    if (node.tagName && String(node.tagName).toLowerCase() === 'thead') {
                        inThead = true;
                        break;
                    }
                    node = node.parentNode;
                }
                helper._headerMouseDown = inThead;
                if (inThead) {
                    helper.resetSelectionInfo();
                }
            }, true);
            element.addEventListener('mouseup', function () {
                setTimeout(function () { helper._headerMouseDown = false; }, 0);
            }, true);
        };

        // ---------- 联动其它表：原实现调用的三个函数目前工程里没有定义，
        // 直接调用会中断选中行号同步，这里先判存在再调 ----------
        helper.refreshRelatedTables = function (recordId, deviceName) {
            if (typeof CreateAndLoadSRPPumoingModelInfoTable === 'function') {
                CreateAndLoadSRPPumoingModelInfoTable(recordId, deviceName);
            }
            if (typeof CreateAndLoadSRPProductionDataTable === 'function') {
                CreateAndLoadSRPProductionDataTable(recordId, deviceName);
            }
            if (typeof CreateAndLoadSRPVideoInfoTable === 'function') {
                CreateAndLoadSRPVideoInfoTable(recordId, deviceName);
            }
        };

        helper.resetSelectionInfo = function () {
            var startCmp = Ext.getCmp("VideoKeySelectRow_Id");
            var endCmp = Ext.getCmp("VideoKeySelectEndRow_Id");
            if (startCmp) startCmp.setValue('');
            if (endCmp) endCmp.setValue('');
            helper.refreshRelatedTables(0, '');
        };

        // ---------- 选区：onselection(instance, x1, y1, x2, y2, origin) ----------
        helper.handleSelection = function (instance, x1, y1, x2, y2) {
            if (!helper.sheet) return;
            var startCmp = Ext.getCmp("VideoKeySelectRow_Id");
            var endCmp = Ext.getCmp("VideoKeySelectEndRow_Id");
            if (!startCmp || !endCmp) return;

            // 只点了列头：等价原 Handsontable 的“只选中表头”分支，清空行选择
            if (helper._headerMouseDown) {
                helper.resetSelectionInfo();
                return;
            }
            if (y1 === null || y1 === undefined || y2 === null || y2 === undefined
                    || parseInt(y1, 10) < 0 || parseInt(y2, 10) < 0) {
                helper.resetSelectionInfo();
                return;
            }

            var startRow = Math.min(parseInt(y1, 10), parseInt(y2, 10));
            var endRow = Math.max(parseInt(y1, 10), parseInt(y2, 10));

            if (startCmp.getValue() != startRow) {
                var row1 = helper.getRowData(startRow) || [];
                var recordId = 0;
                var deviceName = '';
                if (isNotVal(row1[0])) {
                    recordId = row1[0];
                }
                if (isNotVal(row1[1])) {
                    deviceName = row1[1];
                }
                helper.refreshRelatedTables(recordId, deviceName);
                var globalCmp = Ext.getCmp("selectedDeviceId_global");
                if (globalCmp) globalCmp.setValue(recordId);
            }
            startCmp.setValue(startRow);
            endCmp.setValue(endRow);
        };

        // ---------- 更新数据收集 ----------
        // 后台按整行 update（TBL_VIDEOKEY account/appkey/secret），所以每格改动都要带全行
        helper.collectChange = function (row) {
            if (!helper.sheet) return;
            var rowIdx = parseInt(row, 10);
            if (isNaN(rowIdx) || rowIdx < 0) return;
            var idIdx = helper.fieldToIndex['id'];
            if (idIdx === undefined) return;
            var id = helper.normalize(helper.sheet.getValueFromCoords(idIdx, rowIdx));
            // id<=0 表示库里没有这条记录（新增走“添加视频密钥”窗口），不提交更新
            if (!(parseInt(id, 10) > 0)) return;

            var record = { id: String(id) };
            for (var i = 0; i < helper.fields.length; i++) {
                var key = String(helper.fields[i]);
                if (key.toLowerCase() === 'id') continue;
                record[key] = helper.normalize(helper.sheet.getValueFromCoords(i, rowIdx));
            }
            helper.updateExpressCount(record);
        };

        helper.updateExpressCount = function (data) {
            if (!data || data.id === undefined) return;
            var exists = false;
            for (var i = 0; i < helper.updatelist.length; i++) {
                if (String(helper.updatelist[i].id) === String(data.id)) {
                    helper.updatelist[i] = data;
                    exists = true;
                    break;
                }
            }
            if (!exists) helper.updatelist.push(data);
            helper.AllData.updatelist = helper.updatelist;
        };

        helper.clearContainer = function () {
            helper.AllData = {};
            helper.updatelist = [];
            helper.delidslist = [];
            helper.insertlist = [];
        };

        // ---------- 建表 ----------
        helper.createTable = function (data) {
            $('#' + helper.divid).empty();
            var element = document.getElementById(helper.divid);
            if (!element) return;

            helper.rebuildFieldMap();
            helper.rows = helper.to2DArray(data);
            var columns = helper.buildColumns(element);
            helper.columnsConfig = columns;
            var self = helper;

            var worksheets = jspreadsheet(element, {
                tableOverflow: true,
                tableHeight: '100%',
                tableWidth: '100%',
                // 禁用右键菜单：本版本库只要右键落在表内就会走 open(defaultItems) + preventDefault，
                // 传 false 并不会关掉内置菜单；传函数返回 false 才会在 open 之前退出，
                // 原生菜单再由 bindNoContextMenu 在捕获阶段拦掉
                contextMenu: function () { return false; },
                columnHeaderHeight: [30],
                onload: function () {
                    // onload 可能同步触发，此时 worksheets 还没赋值
                    if (!helper.sheet && typeof worksheets !== 'undefined' && worksheets) {
                        helper.sheet = worksheets[0];
                    }
                    helper.bindHeaderGuard(element);
                    helper.bindNoContextMenu(element);
                    helper.applyStyles();
                },
                onchange: function (instance, cell, x, y, value, oldValue) {
                    if (helper._loading) return;
                    var colIdx = parseInt(x, 10);
                    var rowIdx = parseInt(y, 10);
                    if (isNaN(colIdx) || isNaN(rowIdx)) return;
                    var meta = helper.colMeta[colIdx];
                    if (!meta || meta.key === 'id') return;
                    if (String(helper.normalize(value)) === String(helper.normalize(oldValue))) return;
                    helper.collectChange(rowIdx);
                },
                onselection: function (instance, x1, y1, x2, y2) {
                    self.handleSelection(instance, x1, y1, x2, y2);
                },
                worksheets: [{
                    data: helper.rows,
                    columns: columns,
                    defaultRowHeight: 23,
                    freezeColumns: 0,
                    // 新增走“添加视频密钥”窗口，删除走工具栏按钮，表内不开放插行/删行
                    allowInsertRow: false,
                    allowManualInsertRow: false,
                    allowInsertColumn: false,
                    allowDeleteRow: false,
                    allowDeleteColumn: false,
                    columnSorting: true,
                    columnResize: true,
                    rowResize: true,
                    columnDrag: false,
                    rowDrag: false
                }]
            });
            helper.sheet = worksheets[0];
            helper.applyStyles();
            helper.syncEmptyRow(data);
        };

        helper.loadData = function (data) {
            if (!helper.sheet) {
                helper.createTable(data);
                return;
            }
            helper._loading = true;
            try {
                helper.rows = helper.to2DArray(data);
                helper.sheet.setData(helper.rows);
            } finally {
                helper._loading = false;
            }
            helper.applyStyles();
            helper.syncEmptyRow(data);
        };

        // ---------- 后端结构 ----------
        helper.applyTableInfo = function (result) {
            helper.colHeaders = [];
            helper.rawColumns = [];
            var columns = (result && result.columns) ? result.columns : [];
            for (var i = 0; i < columns.length; i++) {
                helper.colHeaders.push(columns[i].header);
                helper.rawColumns.push({
                    dataIndex: columns[i].dataIndex,
                    flex: columns[i].flex
                });
            }
            var totalRoot = (result && result.totalRoot) ? result.totalRoot : [];
            if (helper.sheet == null) {
                helper.createTable(totalRoot);
            } else {
                helper.loadData(totalRoot);
            }
        };

        helper.destroy = function () {
            if (helper._styleTimer) clearTimeout(helper._styleTimer);
            if (helper.sheet) {
                try { jspreadsheet.destroy(helper.sheet); } catch (e) {}
                helper.sheet = null;
            }
        };

        // ---------- 保存 ----------
        helper.saveData = function () {
            if (!helper.sheet) {
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }
            var now = new Date().getTime();
            // 30 秒兜底，防止请求异常没回调时保存按钮被永久锁死
            if (helper._saving && (now - helper._savingAt) < 30000) return;
            helper._saving = true;
            helper._savingAt = now;

            var updatelist = helper.updatelist.slice();
            var delidslist = helper.delidslist.slice();
            if (updatelist.length == 0 && delidslist.length == 0) {
                helper._saving = false;
                helper._savingAt = 0;
                Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.noDataChange);
                return;
            }

            var leftOrg_Id = Ext.getCmp('leftOrg_Id').getValue();
            var saveData = {};
            saveData.updatelist = updatelist;
            saveData.insertlist = [];
            saveData.delidslist = delidslist;
            Ext.Ajax.request({
                method: 'POST',
                url: context + '/wellInformationManagerController/saveVideoKeyHandsontableData',
                success: function (response) {
                    helper._saving = false;
                    helper._savingAt = 0;
                    var rdata = null;
                    try {
                        rdata = Ext.JSON.decode(response.responseText);
                    } catch (e) {
                        rdata = null;
                    }
                    // 提交完成即失效本次改动，否则再次点保存会把同一批数据重复提交
                    helper.clearContainer();
                    CreateDeviceKeyDataTable();
                    if (!rdata || !rdata.success) {
                        Ext.MessageBox.alert(loginUserLanguageResource.tip, "<font color=red>"+loginUserLanguageResource.saveFailed+"</font>");
                        return;
                    }
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.savedSuccessfully);
                },
                failure: function () {
                    // 失败时保留 updatelist，用户改完再点保存还能提交
                    helper._saving = false;
                    helper._savingAt = 0;
                    Ext.MessageBox.alert(loginUserLanguageResource.tip, loginUserLanguageResource.requestFailed);
                },
                params: {
                    data: JSON.stringify(saveData),
                    orgId: leftOrg_Id
                }
            });
        };

        return helper;
    }
};
