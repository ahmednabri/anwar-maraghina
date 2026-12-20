/* reminders.bundle.js — منطق وجدولة تنبيهات الأوراد (دعم كامل لإشعارات أندرويد المحلية عبر Capacitor) */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'anwar-reminders-v1';
  const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
  const NATIVE_CHANNEL_ID = 'anwar_awrad_reminders';
  const NATIVE_ID_BASE = 2000;

  const VOICE_EXT = 'mp3';
  const VOICE_SOUND_MAP = {
    asrar_cover: 'rem_asrar',
    asrar_intro: 'rem_asrar',
    asrar_body: 'rem_asrar',
    asrar_adhkar: 'rem_asrar',
    asrar_adhkar_counter: 'rem_asrar',
    sahar: 'rem_sahar',
    asas_fajr: 'rem_asas',
    asas_dhuhr: 'rem_asas',
    asas_asr: 'rem_asas',
    asas_maghrib: 'rem_asas',
    asas_isha: 'rem_asas',
    postasr: 'rem_postasr',
    ratib_am: 'rem_ratib',
    ratib_pm: 'rem_ratib',
    yasin: 'rem_yasin',
    juma: 'rem_juma',
    fath: 'rem_fath',
    fayd: 'rem_fayd',
    nur: 'rem_nur'
  };

  function soundKeyForItem(item) {
    if (!item || !item.id) return '';
    return VOICE_SOUND_MAP[item.id] || '';
  }

  function channelIdForItem(item) {
    if (!settings.sound) return NATIVE_CHANNEL_ID + '_silent';
    const sk = soundKeyForItem(item);
    return sk ? ('anwar_v2_' + sk) : NATIVE_CHANNEL_ID;
  }

  function playVoiceClip(item) {
    if (!settings.sound) return false;
    const sk = soundKeyForItem(item);
    if (!sk) return false;
    try {
      const audio = new global.Audio('audio/' + sk + '.' + VOICE_EXT);
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
      return true;
    } catch (e) {
      return false;
    }
  }


  const DEFAULT_ITEMS = [
    /* ===== باب الأسرار الربانية — مولد النبي ﷺ ===== */
    {
      id: 'asrar_cover',
      group: 'asrar',
      groupTitle: 'بَابُ الْأَسْرَارِ الرَّبَّانِيَّةِ — مَوْلِدُ النَّبِيِّ ﷺ',
      title: 'الأسرار الربانية — مولد النبي ﷺ (الغلاف / البداية)',
      desc: 'تذكير بقراءة المولد النبوي الشريف من بدايته',
      enabled: false,
      time: '20:30',
      days: [1, 4],
      target: { type: 'asrar', doc: 'asrarcover' }
    },
    {
      id: 'asrar_intro',
      group: 'asrar',
      groupTitle: 'بَابُ الْأَسْرَارِ الرَّبَّانِيَّةِ — مَوْلِدُ النَّبِيِّ ﷺ',
      title: '١. المنبهجة والتهليل',
      desc: 'مفتتح المولد الشريف بالمنبهجة والتهليل',
      enabled: false,
      time: '20:00',
      days: [1, 4],
      target: { type: 'asrarintro', doc: 'asrarintro' }
    },
    {
      id: 'asrar_body',
      group: 'asrar',
      groupTitle: 'بَابُ الْأَسْرَارِ الرَّبَّانِيَّةِ — مَوْلِدُ النَّبِيِّ ﷺ',
      title: '٢. متن المولد الشريف',
      desc: 'تذكير بقراءة متن الأسرار الربانية في مولد خير البرية ﷺ',
      enabled: false,
      time: '20:30',
      days: [1, 4],
      target: { type: 'asrarbody', doc: 'asrarbody' }
    },
    {
      id: 'asrar_adhkar',
      group: 'asrar',
      groupTitle: 'بَابُ الْأَسْرَارِ الرَّبَّانِيَّةِ — مَوْلِدُ النَّبِيِّ ﷺ',
      title: '٣. الأذكار الميرغنية بعد المولد',
      desc: 'الأذكار والقصيدة الختامية عقب المولد الشريف',
      enabled: false,
      time: '21:15',
      days: [1, 4],
      target: { type: 'asraradhkar', doc: 'asraradhkar' }
    },
    {
      id: 'asrar_adhkar_counter',
      group: 'asrar',
      groupTitle: 'بَابُ الْأَسْرَارِ الرَّبَّانِيَّةِ — مَوْلِدُ النَّبِيِّ ﷺ',
      title: 'عدّاد أذكار ما بعد المولد',
      desc: 'فتح عدّاد الأذكار الميرغنية عقب المولد مباشرة',
      enabled: false,
      time: '21:20',
      days: [1, 4],
      target: { type: 'doc', doc: 'asraradhkar_counter' }
    },

    /* ===== الأوراد اليومية والكتب ===== */
    {
      id: 'sahar',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'أذكار السحر',
      desc: 'قبل الفجر',
      enabled: false,
      time: '04:00',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'sahar' }
    },
    {
      id: 'asas_fajr',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'الأساس — الفجر',
      desc: 'الأول من الأوقات الخمسة اليومية',
      enabled: false,
      time: '05:30',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'asas' }
    },
    {
      id: 'asas_dhuhr',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'الأساس — الظهر',
      desc: 'الثاني من الأوقات الخمسة اليومية',
      enabled: false,
      time: '12:30',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'asas' }
    },
    {
      id: 'asas_asr',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'الأساس — العصر',
      desc: 'الثالث من الأوقات الخمسة اليومية',
      enabled: false,
      time: '16:00',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'asas' }
    },
    {
      id: 'asas_maghrib',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'الأساس — المغرب',
      desc: 'الرابع من الأوقات الخمسة اليومية',
      enabled: false,
      time: '18:00',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'asas' }
    },
    {
      id: 'asas_isha',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'الأساس — العشاء',
      desc: 'الخامس من الأوقات الخمسة اليومية',
      enabled: false,
      time: '19:30',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'asas' }
    },
    {
      id: 'postasr',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'أذكار ما بعد العصر',
      desc: 'عقب صلاة العصر',
      enabled: false,
      time: '16:30',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'postasr' }
    },
    {
      id: 'ratib_am',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'الراتب — الصباح',
      desc: 'الأنوار المتراكمة والتوسّلان (صباحاً)',
      enabled: false,
      time: '06:15',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'ratib' }
    },
    {
      id: 'ratib_pm',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'الراتب — المساء',
      desc: 'الأنوار المتراكمة والتوسّلان (مساءً)',
      enabled: false,
      time: '19:45',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'ratib' }
    },
    {
      id: 'yasin',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'سورة يس والدعاء',
      desc: 'قراءة سورة يس ودعائها',
      enabled: false,
      time: '06:00',
      days: ALL_DAYS.slice(),
      target: { type: 'doc', doc: 'yasin' }
    },
    {
      id: 'juma',
      group: 'daily',
      groupTitle: 'الأوراد اليومية والأسبوعية',
      title: 'أوراد يوم الجمعة والاثنين',
      desc: 'تذكير أسبوعي مخصّص',
      enabled: false,
      time: '09:00',
      days: [1, 5],
      target: { type: 'doc', doc: 'juma' }
    },
    {
      id: 'fath',
      group: 'books',
      groupTitle: 'الكتب والأبواب الكبرى',
      title: 'فتح الرسول (أبواب الأيام السبعة)',
      desc: 'الباب اليومي من فتح الرسول',
      enabled: false,
      time: '07:00',
      days: ALL_DAYS.slice(),
      target: { type: 'fath', doc: 'fathcover' }
    },
    {
      id: 'fayd',
      group: 'books',
      groupTitle: 'الكتب والأبواب الكبرى',
      title: 'صلاة باب الفيض والمدد',
      desc: 'منازل وأثلاث صلاة باب الفيض',
      enabled: false,
      time: '13:00',
      days: ALL_DAYS.slice(),
      target: { type: 'fayd', doc: 'faydcover' }
    },
    {
      id: 'nur',
      group: 'books',
      groupTitle: 'الكتب والأبواب الكبرى',
      title: 'النور البراق في مدح النبي المصداق',
      desc: 'ديوان المدائح المرتّب على الحروف',
      enabled: false,
      time: '21:00',
      days: [5],
      target: { type: 'nur', doc: 'nurcover' }
    }
  ];

  function cloneDefaults() {
    return DEFAULT_ITEMS.map(function (it) {
      return Object.assign({}, it, {
        days: it.days.slice(),
        target: Object.assign({}, it.target)
      });
    });
  }

  function loadSettings() {
    const base = { sound: true, vibrate: true, items: cloneDefaults() };
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return base;
      if (typeof saved.sound === 'boolean') base.sound = saved.sound;
      if (typeof saved.vibrate === 'boolean') base.vibrate = saved.vibrate;
      if (saved.items && typeof saved.items === 'object') {
        const map = Array.isArray(saved.items)
          ? saved.items.reduce(function (acc, x) { if (x && x.id) acc[x.id] = x; return acc; }, {})
          : saved.items;
        base.items = base.items.map(function (item) {
          const ov = map[item.id];
          if (!ov) return item;
          return Object.assign({}, item, {
            enabled: typeof ov.enabled === 'boolean' ? ov.enabled : item.enabled,
            time: typeof ov.time === 'string' && /^\d{2}:\d{2}$/.test(ov.time) ? ov.time : item.time,
            days: Array.isArray(ov.days) ? ov.days.filter(function (d) { return d >= 0 && d <= 6; }) : item.days,
            lastFired: typeof ov.lastFired === 'string' ? ov.lastFired : ''
          });
        });
      }
    } catch (e) {}
    return base;
  }

  let settings = loadSettings();
  let checkTimer = null;
  let nativeListenerBound = false;
  let syncQueue = Promise.resolve();

  function getLocalNotificationsPlugin() {
    try {
      const cap = global.Capacitor;
      if (!cap || !cap.Plugins || !cap.Plugins.LocalNotifications) return null;
      if (typeof cap.isNativePlatform === 'function' && !cap.isNativePlatform()) return null;
      return cap.Plugins.LocalNotifications;
    } catch (e) {
      return null;
    }
  }

  function isNative() {
    return !!getLocalNotificationsPlugin();
  }

  function normalizePermissionStatus(res) {
    if (!res) return 'denied';
    const v = res.display || res.receive || res;
    if (v === 'granted') return 'granted';
    if (v === 'prompt' || v === 'prompt-with-rationale' || v === 'default') return 'default';
    return 'denied';
  }

  function checkPermission() {
    const ln = getLocalNotificationsPlugin();
    if (ln && typeof ln.checkPermissions === 'function') {
      return ln.checkPermissions().then(normalizePermissionStatus).catch(function () { return 'default'; });
    }
    if (!('Notification' in global)) return Promise.resolve('unsupported');
    return Promise.resolve(global.Notification.permission || 'default');
  }

  function requestPermission() {
    const ln = getLocalNotificationsPlugin();
    if (ln && typeof ln.requestPermissions === 'function') {
      return ln.checkPermissions()
        .then(function (cur) {
          if (normalizePermissionStatus(cur) === 'granted') return 'granted';
          return ln.requestPermissions().then(normalizePermissionStatus);
        })
        .then(function (status) {
          if (status === 'granted') {
            ensureNativeChannel(ln);
            syncNativeNotifications();
          }
          return status;
        })
        .catch(function () { return 'denied'; });
    }
    if (!('Notification' in global)) return Promise.resolve('unsupported');
    if (global.Notification.permission === 'granted') return Promise.resolve('granted');
    try {
      return Promise.resolve(global.Notification.requestPermission());
    } catch (e) {
      return Promise.resolve('denied');
    }
  }

  function ensureNativeChannel(ln) {
    if (!ln || typeof ln.createChannel !== 'function') return Promise.resolve();
    const tasks = [
      ln.createChannel({
        id: NATIVE_CHANNEL_ID,
        name: 'تنبيهات الأوراد (افتراضي)',
        description: 'تذكيرات يومية وأسبوعية لقراءة الأوراد والمولد الشريف',
        importance: 4,
        visibility: 1,
        vibration: true
      }).catch(function () {}),
      ln.createChannel({
        id: NATIVE_CHANNEL_ID + '_silent',
        name: 'تنبيهات الأوراد (بدون صوت)',
        description: 'تذكيرات صامتة للأوراد',
        importance: 3,
        visibility: 1,
        vibration: true
      }).catch(function () {})
    ];
    const seen = {};
    Object.keys(VOICE_SOUND_MAP).forEach(function (k) {
      const sk = VOICE_SOUND_MAP[k];
      if (seen[sk]) return;
      seen[sk] = true;
      tasks.push(
        ln.createChannel({
          id: 'anwar_v2_' + sk,
          name: 'تنبيه صوتي — ' + sk.replace('rem_', ''),
          description: 'تذكير صوتي عربي للورد',
          importance: 4,
          visibility: 1,
          sound: sk + '.' + VOICE_EXT,
          vibration: true
        }).catch(function () {})
      );
    });
    return Promise.all(tasks);
  }

  function bindNativeListener(ln) {
    if (nativeListenerBound || !ln || typeof ln.addListener !== 'function') return;
    nativeListenerBound = true;
    try {
      ln.addListener('localNotificationActionPerformed', function (event) {
        try {
          const extra = event && event.notification && event.notification.extra;
          if (!extra) return;
          const item = extra.id ? getItem(extra.id) : null;
          if (item && item.target) {
            openTarget(item.target);
          } else if (extra.target) {
            openTarget(extra.target);
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  function buildNativeNotifications() {
    const notifications = [];
    settings.items.forEach(function (item, idx) {
      if (!item.enabled) return;
      const parts = String(item.time || '08:00').split(':');
      const hour = parseInt(parts[0], 10);
      const minute = parseInt(parts[1], 10);
      if (isNaN(hour) || isNaN(minute)) return;

      const bodyText = item.desc ? item.title + ' — ' + item.desc : item.title;
      const days = Array.isArray(item.days) && item.days.length ? item.days : ALL_DAYS;
      const isDaily = days.length === 7;

      if (isDaily) {
        notifications.push({
          id: NATIVE_ID_BASE + idx * 10,
          title: 'الأنوار المرغنية — تذكير ورد',
          body: bodyText,
          channelId: channelIdForItem(item),
          sound: (settings.sound && soundKeyForItem(item)) ? (soundKeyForItem(item) + '.' + VOICE_EXT) : undefined,
          allowWhileIdle: true,
          autoCancel: true,
          schedule: {
            on: { hour: hour, minute: minute },
            repeats: true,
            allowWhileIdle: true
          },
          extra: { id: item.id, target: item.target }
        });
      } else {
        days.forEach(function (d) {
          if (d < 0 || d > 6) return;
          // Capacitor: 1 = Sunday ... 7 = Saturday
          notifications.push({
            id: NATIVE_ID_BASE + idx * 10 + d + 1,
            title: 'الأنوار المرغنية — تذكير ورد',
            body: bodyText,
            channelId: channelIdForItem(item),
          sound: (settings.sound && soundKeyForItem(item)) ? (soundKeyForItem(item) + '.' + VOICE_EXT) : undefined,
            allowWhileIdle: true,
            autoCancel: true,
            schedule: {
              on: { weekday: d + 1, hour: hour, minute: minute },
              repeats: true,
              allowWhileIdle: true
            },
            extra: { id: item.id, target: item.target }
          });
        });
      }
    });
    return notifications;
  }

  function syncNativeNotifications() {
    const ln = getLocalNotificationsPlugin();
    if (!ln) return Promise.resolve(false);

    syncQueue = syncQueue.then(function () {
      return ensureNativeChannel(ln)
        .then(function () {
          return typeof ln.getPending === 'function' ? ln.getPending() : { notifications: [] };
        })
        .then(function (pending) {
          const toCancel = (pending && Array.isArray(pending.notifications) ? pending.notifications : [])
            .filter(function (n) { return n && typeof n.id === 'number' && n.id >= NATIVE_ID_BASE && n.id < NATIVE_ID_BASE + 1000; })
            .map(function (n) { return { id: n.id }; });
          if (toCancel.length && typeof ln.cancel === 'function') {
            return ln.cancel({ notifications: toCancel }).catch(function () {});
          }
          return null;
        })
        .then(function () {
          return checkPermission();
        })
        .then(function (perm) {
          if (perm !== 'granted') return false;
          const list = buildNativeNotifications();
          if (!list.length) return true;
          return ln.schedule({ notifications: list }).then(function () { return true; });
        })
        .catch(function () { return false; });
    });

    return syncQueue;
  }

  function syncNativeBridge() {
    try {
      if (global.AnwarBridge && typeof global.AnwarBridge.syncReminders === 'function') {
        const active = settings.items.filter(function (it) { return it.enabled; });
        global.AnwarBridge.syncReminders(JSON.stringify(active));
      }
    } catch (e) {}
    syncNativeNotifications();
  }

  function saveSettings(next) {
    if (next && typeof next === 'object') settings = next;
    try {
      const compact = {
        sound: !!settings.sound,
        vibrate: !!settings.vibrate,
        items: settings.items.reduce(function (acc, it) {
          acc[it.id] = {
            enabled: !!it.enabled,
            time: it.time,
            days: it.days.slice(),
            lastFired: it.lastFired || ''
          };
          return acc;
        }, {})
      };
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      }
    } catch (e) {}
    syncNativeBridge();
    return settings;
  }

  function getItem(id) {
    return settings.items.find(function (it) { return it.id === id; }) || null;
  }

  function updateItem(id, patch) {
    const item = getItem(id);
    if (!item || !patch) return null;
    if (typeof patch.enabled === 'boolean') item.enabled = patch.enabled;
    if (typeof patch.time === 'string' && /^\d{2}:\d{2}$/.test(patch.time)) item.time = patch.time;
    if (Array.isArray(patch.days)) item.days = patch.days.slice().sort(function (a, b) { return a - b; });
    if (typeof patch.lastFired === 'string') item.lastFired = patch.lastFired;
    saveSettings();
    return item;
  }

  function toggleItem(id, enabled) {
    const item = getItem(id);
    if (!item) return null;
    item.enabled = typeof enabled === 'boolean' ? enabled : !item.enabled;
    saveSettings();
    return item;
  }

  function openTarget(target) {
    if (!target) return;
    try {
      if (target.type === 'asrar' && typeof global.openAsrar === 'function') { global.openAsrar(); return; }
      if (target.type === 'asrarintro' && typeof global.openAsrarIntro === 'function') { global.openAsrarIntro(); return; }
      if (target.type === 'asrarbody' && typeof global.openAsrarBody === 'function') { global.openAsrarBody(); return; }
      if (target.type === 'asraradhkar' && typeof global.openAsrarAdhkar === 'function') { global.openAsrarAdhkar(); return; }
      if (target.type === 'fath' && typeof global.openFath === 'function') { global.openFath(); return; }
      if (target.type === 'fayd' && typeof global.openFayd === 'function') { global.openFayd(); return; }
      if (target.type === 'nur' && typeof global.openNur === 'function') { global.openNur(); return; }
      if (target.doc && typeof global.selectDoc === 'function') { global.selectDoc(target.doc); }
    } catch (e) {}
  }

  function playChime() {
    if (!settings.sound) return;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    } catch (e) {}
  }

  function vibrateDevice() {
    if (!settings.vibrate) return;
    try {
      if (global.navigator && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate([120, 80, 120]);
      }
    } catch (e) {}
  }

  function sendSystemNotification(item, isTest) {
    const ln = getLocalNotificationsPlugin();
    if (ln) {
      ensureNativeChannel(ln).then(function () {
        return checkPermission();
      }).then(function (perm) {
        if (perm !== 'granted') return;
        const when = new Date(Date.now() + (isTest ? 1500 : 500));
        return ln.schedule({
          notifications: [{
            id: isTest ? 9991 : 9900 + (Math.floor(Math.random() * 80)),
            title: isTest ? 'الأنوار المرغنية — تجربة التنبيه' : 'الأنوار المرغنية — تذكير ورد',
            body: item.title + (item.desc ? ' — ' + item.desc : ''),
            channelId: channelIdForItem(item),
          sound: (settings.sound && soundKeyForItem(item)) ? (soundKeyForItem(item) + '.' + VOICE_EXT) : undefined,
            schedule: { at: when, allowWhileIdle: true },
            autoCancel: true,
            extra: { id: item.id, target: item.target }
          }]
        });
      }).catch(function () {});
      return;
    }

    try {
      if (!('Notification' in global) || global.Notification.permission !== 'granted') return;
      const n = new global.Notification(isTest ? 'الأنوار المرغنية — تجربة التنبيه' : 'الأنوار المرغنية — تذكير ورد', {
        body: item.title + (item.desc ? ' — ' + item.desc : ''),
        dir: 'rtl',
        lang: 'ar',
        tag: 'anwar-rem-' + (isTest ? 'test' : item.id)
      });
      n.onclick = function () {
        try { global.focus(); } catch (e) {}
        openTarget(item.target);
        n.close();
      };
    } catch (e) {}
  }

  function fireReminder(item, isTest) {
    if (!isNative() || isTest) {
      if (!playVoiceClip(item)) playChime();
    }
    vibrateDevice();
    sendSystemNotification(item, !!isTest);
    if (typeof global.showReminderToast === 'function') {
      global.showReminderToast(item);
    }
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function checkDueReminders() {
    // على أندرويد الأصلي تتولى LocalNotifications الجدولة حتى لو كان التطبيق مغلقاً
    if (isNative()) return;
    const now = new Date();
    const day = now.getDay();
    const hhmm = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    const dateStamp = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()) + ' ' + hhmm;

    let changed = false;
    settings.items.forEach(function (item) {
      if (!item.enabled) return;
      if (item.time !== hhmm) return;
      if (item.days.length && item.days.indexOf(day) === -1) return;
      if (item.lastFired === dateStamp) return;
      item.lastFired = dateStamp;
      changed = true;
      fireReminder(item, false);
    });
    if (changed) saveSettings();
  }

  function init() {
    const ln = getLocalNotificationsPlugin();
    if (ln) {
      bindNativeListener(ln);
      ensureNativeChannel(ln);
      syncNativeNotifications();
    }
    if (checkTimer) clearInterval(checkTimer);
    if (!isNative()) {
      checkDueReminders();
      checkTimer = setInterval(checkDueReminders, 20000);
    }
  }

  global.AnwarReminders = {
    getSettings: function () { return settings; },
    getItems: function () { return settings.items; },
    getItem: getItem,
    saveSettings: saveSettings,
    updateItem: updateItem,
    toggleItem: toggleItem,
    openTarget: openTarget,
    isNative: isNative,
    checkPermission: checkPermission,
    requestPermission: requestPermission,
    syncNative: syncNativeNotifications,
    testReminder: function (id) {
      const item = getItem(id) || settings.items[0];
      if (!item) return;
      requestPermission().then(function () {
        fireReminder(item, true);
      });
    },
    init: init
  };

  if (global.document && global.document.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
