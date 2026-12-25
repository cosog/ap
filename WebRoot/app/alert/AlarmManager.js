Ext.define('AP.alert.AlarmManager', {
    singleton: true,

    alarms: {},
    ackKeys: {},
    win: null,
    _localAckWarned: false,
    isMuted: true,

    // 类定义期不读取语言资源，改为调用时构建，避免类先于全局变量定义加载时报未定义
    getLevelStyle: function () {
        return {
            100: { text: loginUserLanguageResource.level1, color: '#dc2828' },
            200: { text: loginUserLanguageResource.level2, color: '#f09614' },
            300: { text: loginUserLanguageResource.level3, color: '#fae600' }
        };
    },

    getAlarmKey: function (alarm) {
        var type = parseInt(alarm.alarmType);
        if (!isNaN(type)) {
            if (type == 2 || type == 5) {
                var info = alarm.alarminfo || '';
                return alarm.deviceId + '|' + alarm.column + '|' + info;
            }
        }
        var val = (alarm.value !== undefined && alarm.value !== null) ? alarm.value : '';
        return alarm.deviceId + '|' + alarm.column + '|' + val;
    },

    handle: function (data) {
        if (typeof alarmAlert !== 'undefined' && !alarmAlert) return;
        if (!data || !data.functionCode) return;
        var fc = data.functionCode.toUpperCase();

        if (!AP.alert.AlarmSoundManager._loaded) {
            AP.alert.AlarmSoundManager.loadConfig();
        }

        if (fc === 'DEVICEREALTIMEMONITORINGDATA') {
            var list = this.extract(data);
            for (var i = 0; i < list.length; i++) this.upsert(list[i]);
            this.checkRecover(data);
        } else if (fc === 'DEVICEREALTIMEMONITORINGSTATUSDATA') {
            var commAlarm = {
                deviceId: data.deviceId,
                column: 'commStatusName',
                value: data.commStatusName,
                alarmType: 3
            };
            var key = this.getAlarmKey(commAlarm);

            if (data.commAlarmLevel === undefined) return;
            if (data.commAlarmLevel > 0) {
                this.upsert({
                    key: key,
                    alertId: null,
                    deviceId: data.deviceId,
                    deviceName: data.deviceName,
                    orgId: data.orgId,
                    column: 'commStatusName',
                    columnName: loginUserLanguageResource.commStatus,
                    value: data.commStatusName,
                    alarmLevel: data.commAlarmLevel,
                    acqTime: data.acqTime,
                    alarmType: 3,
                    suppressStatus: data.suppressStatus || 0,
                    suppressEndTime: data.suppressEndTime || '',
                    triggerAlarm: data.triggerAlarm !== false,
                    pendingDelay: data.pendingDelay === true
                });
            } else {
                var toRemoveKeys = [];
                for (var k in this.alarms) {
                    if (this.alarms.hasOwnProperty(k) &&
                        this.alarms[k].deviceId == data.deviceId &&
                        this.alarms[k].column === 'commStatusName') {
                        toRemoveKeys.push(k);
                    }
                }
                for (var j = 0; j < toRemoveKeys.length; j++) {
                    this.recover(toRemoveKeys[j]);
                }
            }
        }
    },

    extract: function (data) {
        var result = [];
        var deviceId = data.deviceId, deviceName = data.deviceName, orgId = data.orgId, acqTime = data.acqTime;
        var map = {};
        var push = function (item) {
            if (!item.column || !item.alarmLevel || item.alarmLevel <= 0) return;

            var key = AP.alert.AlarmManager.getAlarmKey({
                deviceId: deviceId,
                column: item.column,
                value: item.value,
                alarmType: item.alarmType,
                alarminfo: item.alarminfo
            });

            if (map[key]) return;
            map[key] = true;

            result.push({
                key: key,
                alertId: item.alertId || null,
                deviceId: deviceId,
                deviceName: deviceName,
                orgId: orgId,
                column: item.column,
                columnName: item.columnName || item.column,
                value: item.value,
                alarmLevel: item.alarmLevel,
                acqTime: acqTime,
                alarmType: item.alarmType || 0,
                alarminfo: item.alarminfo || '',
                suppressStatus: item.suppressStatus || 0,
                suppressEndTime: item.suppressEndTime || '',
                triggerAlarm: item.triggerAlarm !== false,
                pendingDelay: item.pendingDelay === true
            });
        };

        var all = data.allItemInfo || [];
        for (var i = 0; i < all.length; i++) push(all[i]);

        return result;
    },

    _applySuppressStatus: function (old, alarm) {
        var pushSupp = alarm.suppressStatus || 0;
        var pushEndTime = alarm.suppressEndTime || '';
        
        if (pushSupp === 2) {
            old.suppressStatus = 2;
            old.suppressEndTime = pushEndTime;
            old.suppressReason = alarm.suppressReason || old.suppressReason || '';
            old.suppressUser = alarm.suppressUser || old.suppressUser || '';
            old.suppressIp = alarm.suppressIp || old.suppressIp || '';
            old.suppressTime = alarm.suppressTime || old.suppressTime || '';
            return;
        }

        if (old.suppressStatus === 2) {
            if (old.suppressEndTime) {
                var now = new Date().getTime();
                var localEnd = new Date(old.suppressEndTime.replace(/-/g, '/')).getTime();
                if (now >= localEnd) {
                    old.suppressStatus = 0;
                    old.suppressEndTime = '';
                }
            } else {
                old.suppressStatus = 0;
            }
        } else {
            old.suppressStatus = 0;
        }
    },

    upsert: function (alarm) {
        var old = this.alarms[alarm.key];

        // ★ 最外层优先处理 pendingDelay=true（延时检测中）
        //   1) old 不存在：正常运行首次超限，延时中。不弹窗、不响铃、不显示。
        //   2) old 存在：可能是重启后 loadPendingAlarms 加载的，或从恢复变超限重新进入延时。
        //      保留记录（确实未消警），更新为"持续检测中"，不弹窗不响铃。
        //      与概览表/场景模型"不高亮"保持一致。
        if (alarm.pendingDelay) {
            if (!old) {
                return;
            }
            old.pendingDelay = true;
            old.triggerAlarm = false;
            old.value = alarm.value;
            old.alarminfo = alarm.alarminfo || '';
            old.acqTime = alarm.acqTime;
            old.alarmLevel = alarm.alarmLevel;
            old.alertId = alarm.alertId || old.alertId;
            this._applySuppressStatus(old, alarm);
            this.updateNode(old);
            return;
        }

        // 走到这里 pendingDelay=false（延时结束或本来就未配置延时）
        // 第一个分支：已确认且级别未升级 —— 静默更新（含从 pendingDelay 恢复）
        if (this.ackKeys[alarm.key] && old && alarm.alarmLevel >= old.alarmLevel) {
            old.value = alarm.value;
            old.alarminfo = alarm.alarminfo || '';
            old.acqTime = alarm.acqTime;
            old.alertId = alarm.alertId || old.alertId;
            old.alarmLevel = alarm.alarmLevel;
            old.triggerAlarm = alarm.triggerAlarm;
            old.pendingDelay = false;
            old.ackStatus = 1;
            this._applySuppressStatus(old, alarm);
            this.updateNode(old);
            return;
        }

        var needReack = !!(this.ackKeys[alarm.key] && old && alarm.alarmLevel < old.alarmLevel);
        if (needReack) {
            delete this.ackKeys[alarm.key];
        }

        if (!old) {
            // 新建报警
            alarm.ackStatus = (alarm.ackStatus == 1) ? 1 : 0;
            alarm.suppressStatus = alarm.suppressStatus || 0;
            alarm.suppressEndTime = alarm.suppressEndTime || '';
            alarm.pendingDelay = false;
            if (alarm.ackStatus === 1) this.ackKeys[alarm.key] = true;
            this.alarms[alarm.key] = alarm;
            this.addNode(alarm);

            // 只有 triggerAlarm=true 才弹窗响铃
            if (alarm.triggerAlarm && alarm.suppressStatus != 2 && alarm.suppressStatus != 1) {
                this.ensureWindowExpanded(true);
                if (!this.isMuted) {
                    AP.alert.AlarmSoundManager.play(alarm.alarmLevel);
                }
            }
        } else {
            // 更新已有报警
            var levelUp = alarm.alarmLevel < old.alarmLevel;
            var isAutoRecovered = (old.suppressStatus === 1 && old.ackStatus !== 1);
            if (isAutoRecovered) {
                old.suppressStatus = 0;
                old.suppressEndTime = '';
            }

            var prevTrigger = old.triggerAlarm;

            var pushedAckStatus = (alarm.ackStatus === 1) ? 1 : (alarm.ackStatus === 0 ? 0 : null);
            var wasAckedByAlertId = (old.alertId && !alarm.alertId);
            var ackedByPush = (pushedAckStatus === 1);

            old.value = alarm.value;
            old.alarminfo = alarm.alarminfo || '';
            old.acqTime = alarm.acqTime;
            old.alarmLevel = alarm.alarmLevel;
            old.alertId = alarm.alertId || old.alertId;
            old.triggerAlarm = alarm.triggerAlarm;
            old.pendingDelay = false;

            if (needReack) {
                old.ackStatus = 0;
            } else if ((ackedByPush || wasAckedByAlertId) && old.ackStatus !== 1) {
                old.ackStatus = 1;
                this.ackKeys[alarm.key] = true;
            } else {
                old.ackStatus = this.ackKeys[alarm.key] ? 1 : (old.ackStatus == 1 ? 1 : 0);
            }

            this._applySuppressStatus(old, alarm);
            this.updateNode(old);

            // 触发条件：升级 / 自动消警复活 / 从 false 变为 true（跨重触发点 / 延时刚结束）
            var shouldAlert = (levelUp || isAutoRecovered
                || (prevTrigger === false && alarm.triggerAlarm === true));
            if (shouldAlert && alarm.triggerAlarm && old.suppressStatus != 2 && old.suppressStatus != 1) {
                this.ensureWindowExpanded(true);
                if (!this.isMuted) {
                    AP.alert.AlarmSoundManager.play(alarm.alarmLevel);
                }
            }
        }
    },

    checkRecover: function (data) {
        var deviceId = data.deviceId;
        var toRemoveKeys = [];
        var currentLevelMap = {};
        var all = data.allItemInfo || [];
        for (var i = 0; i < all.length; i++) {
            var item = all[i];
            if (item.column) {
                currentLevelMap[item.column] = item.alarmLevel || 0;
            }
        }
        if (currentLevelMap['commStatusName'] === undefined && data.commAlarmLevel !== undefined) {
            currentLevelMap['commStatusName'] = data.commAlarmLevel;
        }
        if (currentLevelMap['runStatusName'] === undefined && data.runAlarmLevel !== undefined) {
            currentLevelMap['runStatusName'] = data.runAlarmLevel;
        }
        if (currentLevelMap['resultName'] === undefined && data.resultAlarmLevel !== undefined) {
            currentLevelMap['resultName'] = data.resultAlarmLevel;
        }
        
        for (var key in this.alarms) {
            if (!this.alarms.hasOwnProperty(key)) continue;
            var alarm = this.alarms[key];
            if (alarm.deviceId != deviceId) continue;
            var col = alarm.column;
            var level = currentLevelMap[col];
            if (level === 0) {
//                if (alarm.ackStatus !== 1 && alarm.suppressStatus !== 1) {
//                    // ★ 未确认且未标记自动消警，则标记为自动消警
//                    alarm.suppressStatus = 1;
//                    this.updateNode(alarm);
//                } else if (alarm.ackStatus === 1 && alarm.suppressStatus !== 2 && alarm.suppressStatus !== 1) {
//                    // 已确认但未人工消警，正常物理恢复，删除节点
//                    toRemoveKeys.push(key);
//                }
                
                if (alarm.ackStatus !== 1 && alarm.suppressStatus !== 1) {
                    // 未确认时，标记为自动消警，留在待确认列表提示用户
                    alarm.suppressStatus = 1;
                    this.updateNode(alarm);
                } else if (alarm.ackStatus === 1) {
                    // ★ 核心修改：只要已经确认了，不管之前是不是自动消警，直接推入删除队列！
                    toRemoveKeys.push(key);
                }
                
            }
        }
        for (var j = 0; j < toRemoveKeys.length; j++) {
            this.recover(toRemoveKeys[j]);
        }
        // 刷新声音，因为如果有自动消警了，应该停止对应音效
        this._refreshSoundAfterAck();
    },

    recover: function (key) {
        if (!this.alarms[key]) return;
        delete this.alarms[key];
        delete this.ackKeys[key];
        this.removeNode(key);
    },

    ensureWindow: function () {
        if (!this.win) this.win = Ext.create('AP.view.alert.AlarmWindow');
        return this.win;
    },
    ensureWindowExpanded: function (focusPending) {
        var win = this.ensureWindow();
        if (!win.isVisible()) win.show();
        if (win.collapsed) win.expand();
        if (focusPending && win.focusPendingTab) win.focusPendingTab();
        win.startBlink();
    },
    addNode: function (a) { this.ensureWindow().syncAlarmNode(a); },
    updateNode: function (a) { if (this.win) this.win.syncAlarmNode(a); },
    removeNode: function (k) { if (this.win) this.win.removeAlarmNode(k); },

    ack: function (keys, callback) {
        var self = this;
        var validKeys = [];
        Ext.Array.each(keys, function (key) { if (self.alarms[key]) validKeys.push(key); });
        if (validKeys.length === 0) { if (callback) callback(true); return; }

        var withId = [], withoutId = [];
        Ext.Array.each(validKeys, function (key) {
            var a = self.alarms[key];
            if (a.alertId) withId.push({ key: key, alertId: a.alertId });
            else withoutId.push(key);
        });

        var finish = function (ok, okIds) {
            self.unmaskWindow();
            if (ok) {
                Ext.Array.each(withId, function (x) {
                    if (!okIds || okIds[x.alertId]) {
                        self.ackKeys[x.key] = true;
                        if (self.alarms[x.key]) {
                            self.alarms[x.key].ackStatus = 1;
                        }
                    }
                });
                Ext.Array.each(withoutId, function (k) {
                    self.ackKeys[k] = true;
                    if (self.alarms[k]) self.alarms[k].ackStatus = 1;
                });
            }
            if (callback) callback(ok);
        };

        if (withId.length === 0) {
            if (!this._localAckWarned) {
                this._localAckWarned = true;
                Ext.toast({ html: loginUserLanguageResource.localAckOnly, title: loginUserLanguageResource.tip, width: 300, align: 't' });
            }
            finish(true, null);
            return;
        }

        this.maskWindow();
        Ext.Ajax.request({
            url: context + '/alarmQueryController/batchAck',
            method: 'POST',
            jsonData: { alertIds: Ext.Array.pluck(withId, 'alertId') },
            success: function (resp) {
                var r;
                try { r = Ext.JSON.decode(resp.responseText); } catch (e) { r = { success: false }; }
                if (r.success) {
                    var okIds = {};
                    var data = r.data || {};
                    Ext.Array.each(data.successIds || [], function (id) { okIds[id] = true; });
                    Ext.Array.each(data.alreadyAckedIds || [], function (id) { okIds[id] = true; });

                    finish(true, okIds);

                    if (data.failedIds && data.failedIds.length > 0) {
                        Ext.toast({ html: data.failedIds.length + ' '+loginUserLanguageResource.ackFailedCount, title: loginUserLanguageResource.tip, width: 300, align: 't' });
                    }
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, r.message || loginUserLanguageResource.ackFailed);
                    finish(false);
                }
            },
            failure: function () {
                Ext.Msg.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
                finish(false);
            }
        });
    },

    maskWindow: function () {
        if (this.win) {
            var maskMsg = loginUserLanguageResource.acknowledgingAlarm;
            if (typeof loginUserLanguageResource !== 'undefined' && loginUserLanguageResource.loadingData) {
                maskMsg = loginUserLanguageResource.loadingData;
            }
            this.win.getEl().mask(maskMsg);
        }
    },

    unmaskWindow: function () {
        if (this.win && this.win.getEl()) {
            this.win.getEl().unmask();
        }
    },

    onRemoteAck: function (alertIds, ackUser, ackIp, ackTime) {
        if (!alertIds || alertIds.length === 0) return;
        var self = this;
        var ackSet = {};
        Ext.Array.each(alertIds, function (id) { ackSet[id] = true; });

        Ext.Object.each(this.alarms, function (key, alarm) {
            if (alarm.alertId && ackSet[alarm.alertId]) {
                self.ackKeys[key] = true;
                alarm.ackStatus = 1;
                alarm.ackUser = ackUser;
                alarm.ackIp = ackIp;
                alarm.ackTime = ackTime;
                if (self.win) self.win.syncAlarmNode(alarm);
            }
        });

        if (this.win) {
            this.win.updateToolbar();
        }
        this._refreshSoundAfterAck();
    },

    suppressAlarm: function (alertIds, reason, durationHours, callback) {
        var self = this;
        if (!alertIds || alertIds.length === 0) { if (callback) callback(false); return; }
        this.maskWindow();
        Ext.Ajax.request({
            url: context + '/alarmQueryController/suppressAlarm',
            method: 'POST',
            jsonData: { alertIds: alertIds, reason: reason, durationHours: durationHours },
            success: function (resp) {
                self.unmaskWindow();
                var r;
                try { r = Ext.JSON.decode(resp.responseText); } catch (e) { r = { success: false }; }
                if (r.success) {
                    callback(true, r.data || {});
                } else {
                    Ext.Msg.alert(loginUserLanguageResource.tip, r.message || loginUserLanguageResource.suppressFailed);
                    callback(false);
                }
            },
            failure: function () {
                self.unmaskWindow();
                Ext.Msg.alert(loginUserLanguageResource.error, loginUserLanguageResource.ajaxError);
                callback(false);
            }
        });
    },

    onRemoteSuppress: function (alertIds, suppressReason, suppressUser, suppressIp, suppressTime, suppressEndTime) {
        if (!alertIds || alertIds.length === 0) return;
        var self = this;
        var idSet = {};
        Ext.Array.each(alertIds, function (id) { idSet[id] = true; });

        Ext.Object.each(this.alarms, function (key, alarm) {
            if (alarm.alertId && idSet[alarm.alertId]) {
                alarm.suppressStatus = 2;
                alarm.suppressReason = suppressReason || '';
                alarm.suppressUser = suppressUser || '';
                alarm.suppressIp = suppressIp || '';
                alarm.suppressTime = suppressTime || '';
                alarm.suppressEndTime = suppressEndTime || '';
                if (self.win) self.win.syncAlarmNode(alarm);
            }
        });

        if (this.win) this.win.updateToolbar();
        this._refreshSoundAfterAck();
    },

    reset: function () {
        this.alarms = {};
        this.ackKeys = {};
        this._localAckWarned = false;
        if (this.win) {
            try { this.win.stopBlink(); this.win.close(); } catch (e) {}
            this.win = null;
        }
    },

    loadPendingAlarms: function () {
        var self = this;
        if (typeof alarmAlert !== 'undefined' && !alarmAlert) return;
        var orgIdCmp = Ext.getCmp('leftOrg_Id');
        var orgId = orgIdCmp ? orgIdCmp.getValue() : '';
        var deviceType = '';
        try {
            if (typeof getDeviceTypeFromTabId === 'function') {
                deviceType = getDeviceTypeFromTabId("RealTimeMonitoringTabPanel");
            }
        } catch (e) {}

        Ext.Ajax.request({
            url: context + '/alarmQueryController/getPendingAlarms',
            method: 'GET',
            params: { orgId: orgId, deviceType: deviceType, limit: 200 },
            success: function (resp) {
                var r;
                try { r = Ext.JSON.decode(resp.responseText); } catch (e) { return; }
                if (!r || !r.success || !r.data || r.data.length === 0) return;

                var hasNewUnack = false;
                Ext.Array.each(r.data, function (item) {
                    var key = self.getAlarmKey(item);
                    var isSuppressed = (item.suppressStatus == 2 || item.suppressStatus == 1);
                    var isPendingDelay = (item.pendingDelay === true);   // ★ 使用服务端返回

                    if (isSuppressed) {
                        // 消警状态不加入 ackKeys，不触发响铃
                    } else if (isPendingDelay) {
                        // ★ 延时检测中：不触发响铃、不触发闪烁
                        if (item.ackStatus == 1) {
                            self.ackKeys[key] = true;
                        }
                    } else if (item.ackStatus == 1) {
                        self.ackKeys[key] = true;
                    } else {
                        hasNewUnack = true;
                    }

                    self.upsertSilent({
                        key: key, alertId: item.alertId, deviceId: item.deviceId, deviceName: item.deviceName,
                        orgId: item.orgId, column: item.column, columnName: item.columnName,
                        value: item.value, alarmLevel: item.alarmLevel, acqTime: item.acqTime,
                        ackStatus: item.ackStatus, alarmType: item.alarmType, alarminfo: item.alarminfo,
                        suppressStatus: item.suppressStatus || 0, suppressReason: item.suppressReason || '',
                        suppressUser: item.suppressUser || '', suppressIp: item.suppressIp || '',
                        suppressTime: item.suppressTime || '', suppressEndTime: item.suppressEndTime || '',
                        triggerAlarm: item.triggerAlarm !== false,
                        pendingDelay: isPendingDelay
                    });
                });

                if (self.win && self.win.getTotalLeafCount() > 0) {
                    if (hasNewUnack) {
                        self.ensureWindowExpanded(true);
                        var maxLevel = self._getHighestUnackLevel();
                        if (maxLevel && !self.isMuted) AP.alert.AlarmSoundManager.play(maxLevel);
                    } else {
                        var win = self.ensureWindow();
                        if (!win.isVisible()) win.show();
                        if (!win.collapsed) win.collapse();
                        win.updateTitle();
                    }
                }
            }
        });
    },

    upsertSilent: function (alarm) {
        if (!this.alarms[alarm.key]) {
            alarm.ackStatus = (alarm.ackStatus == 1) ? 1 : 0;
            alarm.suppressStatus = (alarm.suppressStatus == 2 || alarm.suppressStatus == 1) ? alarm.suppressStatus : 0;
            alarm.pendingDelay = alarm.pendingDelay === true;        // ★ 新增
            alarm.triggerAlarm = alarm.triggerAlarm !== false;       // ★ 新增
            this.alarms[alarm.key] = alarm;
            this.addNode(alarm);
        } else {
            var old = this.alarms[alarm.key];
            if (alarm.ackStatus == 1) {
                old.ackStatus = 1;
                this.ackKeys[alarm.key] = true;
            }
            this._applySuppressStatus(old, alarm);
            old.value = alarm.value;
            old.acqTime = alarm.acqTime;
            old.alarminfo = alarm.alarminfo || '';
            old.pendingDelay = alarm.pendingDelay === true;          // ★ 新增
            old.triggerAlarm = alarm.triggerAlarm !== false;         // ★ 新增
            if (alarm.alertId) old.alertId = alarm.alertId;
            this.updateNode(old);
        }
    },

    _getHighestUnackLevel: function () {
        var min = null;
        Ext.Object.each(this.alarms, function (k, a) {
            if (a.suppressStatus == 2 || a.suppressStatus == 1) return;
            if (a.ackStatus == 1) return;
            if (a.pendingDelay === true) return;
            if (a.alarmLevel <= 0) return;   
            // 只要是未确认的报警，无论是否在重触发间隔内，都参与最高级别的计算
            if (min === null || a.alarmLevel < min) min = a.alarmLevel;
        });
        return min;
    },

    _refreshSoundAfterAck: function () {
        var self = this;
        var unackKeys = [];
        Ext.Object.each(this.alarms, function (k, a) {
            if (a.suppressStatus == 2 || a.suppressStatus == 1) return; // 已消警，忽略
            if (a.pendingDelay === true) return;   // 延时检测中，不响铃
            if (a.ackStatus == 1) return;          // 已确认，不响铃
            if (a.alarmLevel <= 0) return;         // 无级别，忽略
            
            // 只要未确认且不在延时中，就认为需要响铃。
            // 不管 triggerAlarm 是 true 还是 false（持续中），只要用户没确认，就应该继续响铃。
            unackKeys.push(k);
        });

        if (unackKeys.length === 0) {
            AP.alert.AlarmSoundManager.stop();
            if (this.win) {
                this.win.stopBlink();
                var ackCount = this.win.countLeaf(this.win.storeAcked);
                if (ackCount > 0 && this.win.tabPanel) {
                    this.win.tabPanel.setActiveItem(this.win.treeAcked);
                } else {
                    this.win.collapse();
                }
            }
            return;
        }

        if (this.isMuted) return;

        var targetLevel = null;
        Ext.Array.each(unackKeys, function (k) {
            var lv = self.alarms[k].alarmLevel;
            if (targetLevel === null || lv < targetLevel) targetLevel = lv;
        });

        var playing = AP.alert.AlarmSoundManager.currentLevel;
        if (playing === targetLevel) return;
        AP.alert.AlarmSoundManager.stop();
        AP.alert.AlarmSoundManager.play(targetLevel);
    },

    // 图标 + 文字显示当前静音状态；tooltip 显示点击后将执行的动作
    updateMuteButton: function (win) {
        var w = win || this.win;
        if (!w) return;
        var btn = w.down('#muteBtn');
        if (!btn) return;
        var muted = !!this.isMuted;
        btn.setText(muted
            ? (loginUserLanguageResource.muted || '已静音')
            : (loginUserLanguageResource.unmuted || '已取消静音'));
        btn.setTooltip(muted
            ? (loginUserLanguageResource.unmute || '取消静音')
            : (loginUserLanguageResource.mute || '静音'));
        btn.setIconCls(muted ? 'alarm-icon-muted' : 'alarm-icon-unmuted');
    },

    setMuted: function (muted) {
        this.isMuted = !!muted;
        if (this.isMuted) {
            AP.alert.AlarmSoundManager.stop();
        } else {
            // 在用户点击手势中解锁 AudioContext，避免浏览器自动播放策略拦截
            AP.alert.AlarmSoundManager.unlock();
            this._refreshSoundAfterAck();
        }
        this.updateMuteButton();
    },

    clearAllForPermissionLoss: function () {
        this.alarms = {};
        this.ackKeys = {};
        this._localAckWarned = false;
        if (AP.alert && AP.alert.AlarmSoundManager) {
            AP.alert.AlarmSoundManager.stop();
        }
        if (this.win) {
            try { this.win.stopBlink(); this.win.close(); } catch (e) {}
            this.win = null;
        }
        console.log('Alarm permission lost. All alarm popups and sounds cleared.');
    }
});