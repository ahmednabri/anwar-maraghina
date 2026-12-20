/* reminder-ui.js — واجهة تنبيهات الأوراد المبسّطة بنمط Bottom Sheet هادئ */
(function (global) {
  'use strict';

  const DAY_LABELS = [
    { d: 6, label: 'س', full: 'السبت' },
    { d: 0, label: 'ح', full: 'الأحد' },
    { d: 1, label: 'ن', full: 'الاثنين' },
    { d: 2, label: 'ث', full: 'الثلاثاء' },
    { d: 3, label: 'ر', full: 'الأربعاء' },
    { d: 4, label: 'خ', full: 'الخميس' },
    { d: 5, label: 'ج', full: 'الجمعة' }
  ];

  const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
  const MON_THU = [1, 4];
  const FRI_ONLY = [5];

  let expandedId = null;
  let customOpenIds = {};

  function sameDays(a, b) {
    if (!Array.isArray(a) || a.length !== b.length) return false;
    const sa = a.slice().sort((x, y) => x - y);
    const sb = b.slice().sort((x, y) => x - y);
    return sa.every((v, i) => v === sb[i]);
  }

  function formatTimeAr(hhmm) {
    const parts = String(hhmm || '08:00').split(':');
    let h = parseInt(parts[0], 10);
    const m = parts[1] || '00';
    if (isNaN(h)) return hhmm;
    const period = h >= 12 ? 'م' : 'ص';
    h = h % 12 || 12;
    const ar = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    const toAr = (s) => String(s).replace(/[0-9]/g, (c) => ar[+c]);
    return toAr(h) + ':' + toAr(m) + ' ' + period;
  }

  function formatDaysSummary(days) {
    if (!Array.isArray(days) || days.length === 0 || days.length === 7) return 'يومياً';
    if (sameDays(days, MON_THU)) return 'الاثنين والخميس';
    if (sameDays(days, FRI_ONLY)) return 'الجمعة';
    if (sameDays(days, [1, 5])) return 'الاثنين والجمعة';
    const names = { 0: 'الأحد', 1: 'الاثنين', 2: 'الثلاثاء', 3: 'الأربعاء', 4: 'الخميس', 5: 'الجمعة', 6: 'السبت' };
    return days.slice().sort((a, b) => a - b).map((d) => names[d]).filter(Boolean).join('، ');
  }

  function detectPreset(id, days) {
    if (customOpenIds[id]) return 'custom';
    if (!Array.isArray(days) || days.length === 0 || days.length === 7) return 'daily';
    if (sameDays(days, MON_THU)) return 'mon_thu';
    if (sameDays(days, FRI_ONLY)) return 'fri';
    return 'custom';
  }

  function injectStyles() {
    if (document.getElementById('anwarReminderStyles')) return;
    const style = document.createElement('style');
    style.id = 'anwarReminderStyles';
    style.textContent = `
      .rem-backdrop{
        position:fixed;inset:0;z-index:10050;
        background:rgba(10,8,5,.48);
        backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
        display:flex;align-items:flex-end;justify-content:center;
        direction:rtl;animation:remFade .18s ease;
      }
      @keyframes remFade{from{opacity:0}to{opacity:1}}
      @keyframes remSlide{from{transform:translateY(36px);opacity:.7}to{transform:translateY(0);opacity:1}}
      .rem-sheet{
        width:min(520px,100vw);max-height:86vh;
        display:flex;flex-direction:column;
        background:var(--card-solid,#1c1812);
        color:var(--ink,#f3ebd9);
        border:1px solid var(--divider,rgba(201,162,92,.25));
        border-bottom:none;
        border-radius:26px 26px 0 0;
        box-shadow:0 -12px 42px rgba(0,0,0,.38);
        font-family:'Cairo',system-ui,sans-serif;
        overflow:hidden;
        padding-bottom:env(safe-area-inset-bottom,0px);
        animation:remSlide .24s cubic-bezier(.22,.85,.32,1);
      }
      .rem-handle{
        width:42px;height:4px;border-radius:999px;
        background:rgba(201,162,92,.38);
        margin:10px auto 4px;flex:0 0 auto;
      }
      .rem-head{flex:0 0 auto;
        display:flex;align-items:center;justify-content:space-between;gap:10px;
        padding:10px 18px 12px;
        border-bottom:1px solid var(--divider,rgba(201,162,92,.18));
      }
      .rem-head-text h3{
        margin:0;font-size:17px;font-weight:800;color:var(--gold-bright,#e8c57a);
      }
      .rem-head-text p{
        margin:2px 0 0;font-size:11.5px;color:var(--ink-faint,#b8ab92);
      }
      .rem-close{
        width:34px;height:34px;border-radius:999px;
        border:1px solid var(--divider,rgba(201,162,92,.26));
        background:var(--surface-2,rgba(255,255,255,.06));
        color:var(--ink,#f3ebd9);font-size:18px;line-height:1;
        cursor:pointer;display:flex;align-items:center;justify-content:center;
      }
      .rem-status{flex:0 0 auto;
        margin:10px 16px 4px;padding:10px 12px;border-radius:14px;
        background:rgba(201,162,92,.09);
        border:1px solid rgba(201,162,92,.22);
        display:flex;align-items:center;justify-content:space-between;gap:10px;
        font-size:12px;
      }
      .rem-status.ok{background:rgba(56,142,88,.12);border-color:rgba(76,175,112,.32);}
      .rem-status.warn{background:rgba(217,119,6,.12);border-color:rgba(245,158,11,.35);}
      .rem-perm-btn{
        padding:6px 12px;border-radius:999px;border:none;
        background:var(--gold,#c9a25c);color:#1a140c;
        font:700 11.5px 'Cairo',sans-serif;cursor:pointer;white-space:nowrap;
      }
      .rem-quick{flex:0 0 auto;
        display:flex;gap:8px;padding:8px 16px 4px;flex-wrap:wrap;
      }
      .rem-pill{
        flex:1;min-width:120px;display:flex;align-items:center;justify-content:space-between;gap:8px;
        padding:8px 12px;border-radius:12px;
        background:var(--surface-2,rgba(255,255,255,.04));
        border:1px solid var(--divider,rgba(201,162,92,.18));
        font-size:12.5px;font-weight:600;cursor:pointer;
      }
      .rem-body{flex:1 1 auto;min-height:0;
        overflow-y:auto;-webkit-overflow-scrolling:touch;
        padding:8px 14px 20px;display:flex;flex-direction:column;gap:10px;
      }
      .rem-group-title{flex:0 0 auto;
        font-size:12px;font-weight:700;color:var(--gold-bright,#e8c57a);
        padding:8px 4px 2px;letter-spacing:.2px;
      }
      .rem-card{flex:0 0 auto;min-height:fit-content;
        background:var(--surface-2,rgba(255,255,255,.04));
        border:1px solid var(--divider,rgba(201,162,92,.16));
        border-radius:16px;overflow:hidden;
        transition:border-color .18s ease,background .18s ease;
      }
      .rem-card.is-on{border-color:rgba(201,162,92,.48);background:rgba(201,162,92,.06);}
      .rem-row{
        display:flex;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;
      }
      .rem-info{flex:1;min-width:0;}
      .rem-name{
        font-size:13.5px;font-weight:700;color:var(--ink,#f3ebd9);
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
      }
      .rem-summary{
        font-size:11.5px;color:var(--ink-faint,#b8ab92);margin-top:2px;
      }
      .rem-card.is-on .rem-summary{color:var(--gold-bright,#e8c57a);}
      .rem-switch{
        position:relative;flex:0 0 44px;width:44px;height:26px;
      }
      .rem-switch input{opacity:0;width:0;height:0;position:absolute;}
      .rem-slider{
        position:absolute;inset:0;border-radius:999px;cursor:pointer;
        background:rgba(140,130,115,.32);transition:background .18s ease;
      }
      .rem-slider:before{
        content:'';position:absolute;width:20px;height:20px;border-radius:50%;
        top:3px;right:3px;background:#fff;transition:transform .18s ease;
        box-shadow:0 1px 4px rgba(0,0,0,.3);
      }
      .rem-switch input:checked + .rem-slider{background:var(--gold,#c9a25c);}
      .rem-switch input:checked + .rem-slider:before{transform:translateX(-18px);}
      .rem-editor{
        padding:2px 14px 14px;
        border-top:1px dashed rgba(201,162,92,.2);
        display:flex;flex-direction:column;gap:10px;
      }
      .rem-time-row{
        display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;
        font-size:12.5px;font-weight:600;
      }
      .rem-time-input{
        direction:ltr;padding:6px 12px;border-radius:10px;
        border:1px solid var(--divider,rgba(201,162,92,.35));
        background:var(--card-solid,#15120d);color:var(--gold-bright,#f3d28f);
        font:700 14px 'Cairo',sans-serif;
      }
      .rem-presets{display:flex;flex-wrap:wrap;gap:6px;}
      .rem-preset{
        padding:6px 11px;border-radius:999px;
        border:1px solid var(--divider,rgba(201,162,92,.28));
        background:transparent;color:var(--ink,#f3ebd9);
        font:600 11.5px 'Cairo',sans-serif;cursor:pointer;
      }
      .rem-preset.active{
        background:var(--gold,#c9a25c);color:#1a140c;border-color:var(--gold,#c9a25c);
      }
      .rem-days{display:flex;gap:6px;flex-wrap:wrap;}
      .rem-day{
        width:34px;height:34px;border-radius:999px;
        border:1px solid var(--divider,rgba(201,162,92,.28));
        background:transparent;color:var(--ink,#f3ebd9);
        font:700 12px 'Cairo',sans-serif;cursor:pointer;
      }
      .rem-day.active{background:var(--gold,#c9a25c);color:#1a140c;border-color:var(--gold,#c9a25c);}
      .rem-actions{display:flex;gap:8px;}
      .rem-btn{
        flex:1;padding:8px 12px;border-radius:10px;
        border:1px solid var(--divider,rgba(201,162,92,.32));
        background:rgba(201,162,92,.12);color:var(--gold-bright,#f3d28f);
        font:700 12px 'Cairo',sans-serif;cursor:pointer;
      }
      .rem-btn.secondary{background:transparent;color:var(--ink,#f3ebd9);}
      .rem-toast{
        position:fixed;left:14px;right:14px;bottom:calc(18px + env(safe-area-inset-bottom,0px));
        z-index:10099;max-width:440px;margin:0 auto;
        background:rgba(22,18,12,.96);color:#f5ecd6;
        border:1px solid rgba(201,162,92,.5);border-radius:16px;
        padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;
        box-shadow:0 10px 30px rgba(0,0,0,.4);direction:rtl;
        font-family:'Cairo',system-ui,sans-serif;
      }
      .rem-toast-txt strong{display:block;font-size:13px;color:#f3d28f;}
      .rem-toast-txt span{font-size:11.5px;opacity:.9;}
      .rem-toast-btn{
        padding:7px 14px;border-radius:999px;border:none;
        background:#c9a25c;color:#1a140c;font:700 12px 'Cairo',sans-serif;cursor:pointer;white-space:nowrap;
      }
    `;
    document.head.appendChild(style);
  }

  function closeModal() {
    const el = document.getElementById('anwarReminderModal');
    if (el) el.remove();
  }

  function buildItemCard(it) {
    const isExp = expandedId === it.id;
    const preset = detectPreset(it.id, it.days);
    const summary = formatTimeAr(it.time) + ' · ' + formatDaysSummary(it.days);

    const card = document.createElement('div');
    card.className = 'rem-card' + (it.enabled ? ' is-on' : '');

    const row = document.createElement('div');
    row.className = 'rem-row';
    row.innerHTML =
      '<div class="rem-info">' +
        '<div class="rem-name">' + it.title + '</div>' +
        '<div class="rem-summary">' + summary + '</div>' +
      '</div>' +
      '<label class="rem-switch" title="تفعيل أو إيقاف التنبيه">' +
        '<input type="checkbox" ' + (it.enabled ? 'checked' : '') + ' />' +
        '<span class="rem-slider"></span>' +
      '</label>';

    const swLabel = row.querySelector('.rem-switch');
    const swInput = row.querySelector('input');
    swLabel.addEventListener('click', (e) => e.stopPropagation());
    swInput.addEventListener('change', (e) => {
      const checked = e.target.checked;
      global.AnwarReminders.toggleItem(it.id, checked);
      if (checked) {
        global.AnwarReminders.requestPermission().then(() => renderModal());
      } else {
        renderModal();
      }
    });

    row.addEventListener('click', () => {
      expandedId = isExp ? null : it.id;
      renderModal();
    });

    card.appendChild(row);

    if (isExp) {
      const ed = document.createElement('div');
      ed.className = 'rem-editor';

      const timeRow = document.createElement('div');
      timeRow.className = 'rem-time-row';
      timeRow.innerHTML = '<span>وقت التذكير</span><input class="rem-time-input" type="time" value="' + it.time + '" />';
      timeRow.querySelector('input').addEventListener('change', (e) => {
        if (e.target.value) {
          global.AnwarReminders.updateItem(it.id, { time: e.target.value });
          renderModal();
        }
      });
      ed.appendChild(timeRow);

      const presets = document.createElement('div');
      presets.className = 'rem-presets';
      [
        { key: 'daily', label: 'يومياً', days: ALL_DAYS },
        { key: 'mon_thu', label: 'الاثنين والخميس', days: MON_THU },
        { key: 'fri', label: 'الجمعة', days: FRI_ONLY },
        { key: 'custom', label: 'تخصيص' }
      ].forEach((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rem-preset' + (preset === p.key ? ' active' : '');
        b.textContent = p.label;
        b.addEventListener('click', () => {
          if (p.key === 'custom') {
            customOpenIds[it.id] = true;
            renderModal();
            return;
          }
          customOpenIds[it.id] = false;
          global.AnwarReminders.updateItem(it.id, { days: p.days.slice() });
          renderModal();
        });
        presets.appendChild(b);
      });
      ed.appendChild(presets);

      if (preset === 'custom') {
        const daysWrap = document.createElement('div');
        daysWrap.className = 'rem-days';
        DAY_LABELS.forEach((dl) => {
          const active = it.days.indexOf(dl.d) !== -1;
          const db = document.createElement('button');
          db.type = 'button';
          db.className = 'rem-day' + (active ? ' active' : '');
          db.title = dl.full;
          db.textContent = dl.label;
          db.addEventListener('click', () => {
            const next = it.days.slice();
            const pos = next.indexOf(dl.d);
            if (pos >= 0 && next.length > 1) next.splice(pos, 1);
            else if (pos < 0) next.push(dl.d);
            global.AnwarReminders.updateItem(it.id, { days: next });
            renderModal();
          });
          daysWrap.appendChild(db);
        });
        ed.appendChild(daysWrap);
      }

      const actions = document.createElement('div');
      actions.className = 'rem-actions';
      const testBtn = document.createElement('button');
      testBtn.type = 'button';
      testBtn.className = 'rem-btn';
      testBtn.textContent = 'تجربة التنبيه الآن';
      testBtn.addEventListener('click', () => {
        global.AnwarReminders.testReminder(it.id);
      });
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'rem-btn secondary';
      openBtn.textContent = 'فتح الورد';
      openBtn.addEventListener('click', () => {
        closeModal();
        global.AnwarReminders.openTarget(it.target);
      });
      actions.appendChild(testBtn);
      actions.appendChild(openBtn);
      ed.appendChild(actions);

      card.appendChild(ed);
    }

    return card;
  }

  function renderModal() {
    if (!global.AnwarReminders) return;
    injectStyles();
    const existing = document.getElementById('anwarReminderModal');
    const scrollPos = existing ? (existing.querySelector('.rem-body')?.scrollTop || 0) : 0;
    if (existing) existing.remove();

    const s = global.AnwarReminders.getSettings();
    const isNat = typeof global.AnwarReminders.isNative === 'function' && global.AnwarReminders.isNative();

    const backdrop = document.createElement('div');
    backdrop.id = 'anwarReminderModal';
    backdrop.className = 'rem-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    const sheet = document.createElement('div');
    sheet.className = 'rem-sheet';

    sheet.innerHTML =
      '<div class="rem-handle"></div>' +
      '<div class="rem-head">' +
        '<div class="rem-head-text">' +
          '<h3>تنبيهات الأوراد</h3>' +
          '<p>' + (isNat ? 'تعمل تلقائياً في الخلفية حتى عند إغلاق التطبيق' : 'اضغط على أي ورد لتعديل وقته وأيامه') + '</p>' +
        '</div>' +
        '<button type="button" class="rem-close" aria-label="إغلاق">×</button>' +
      '</div>';

    sheet.querySelector('.rem-close').addEventListener('click', closeModal);

    const statusBar = document.createElement('div');
    statusBar.className = 'rem-status';
    statusBar.innerHTML = '<span>جارٍ التحقق من إذن الإشعارات…</span>';
    sheet.appendChild(statusBar);

    if (typeof global.AnwarReminders.checkPermission === 'function') {
      global.AnwarReminders.checkPermission().then((perm) => {
        if (!statusBar.isConnected) return;
        if (perm === 'granted') {
          statusBar.className = 'rem-status ok';
          statusBar.innerHTML = '<span>الإشعارات مفعّلة وجاهزة للتذكير</span>';
        } else if (perm === 'unsupported') {
          statusBar.className = 'rem-status';
          statusBar.innerHTML = '<span>المتصفح لا يدعم الإشعارات الخارجية — ستظهر داخل التطبيق</span>';
        } else {
          statusBar.className = 'rem-status warn';
          statusBar.innerHTML = '<span>يلزم السماح بالإشعارات لتصلك في وقتها</span><button type="button" class="rem-perm-btn">تفعيل الإشعارات</button>';
          statusBar.querySelector('.rem-perm-btn').addEventListener('click', () => {
            global.AnwarReminders.requestPermission().then(() => renderModal());
          });
        }
      });
    }

    const quick = document.createElement('div');
    quick.className = 'rem-quick';
    [
      { key: 'sound', label: 'صوت التذكير' },
      { key: 'vibrate', label: 'اهتزاز' }
    ].forEach((opt) => {
      const lbl = document.createElement('label');
      lbl.className = 'rem-pill';
      lbl.innerHTML = '<span>' + opt.label + '</span><input type="checkbox" ' + (s[opt.key] ? 'checked' : '') + ' style="accent-color:var(--gold,#c9a25c);" />';
      lbl.querySelector('input').addEventListener('change', (e) => {
        s[opt.key] = e.target.checked;
        global.AnwarReminders.saveSettings(s);
      });
      quick.appendChild(lbl);
    });
    sheet.appendChild(quick);

    const body = document.createElement('div');
    body.className = 'rem-body';

    const groups = [];
    s.items.forEach((it) => {
      let g = groups.find((x) => x.key === it.group);
      if (!g) {
        g = { key: it.group, title: it.groupTitle || it.group, items: [] };
        groups.push(g);
      }
      g.items.push(it);
    });

    groups.forEach((g) => {
      const gt = document.createElement('div');
      gt.className = 'rem-group-title';
      gt.textContent = g.title;
      body.appendChild(gt);
      g.items.forEach((it) => body.appendChild(buildItemCard(it)));
    });

    sheet.appendChild(body);
    backdrop.appendChild(sheet);
    document.body.appendChild(backdrop);

    if (scrollPos > 0) body.scrollTop = scrollPos;
  }

  let toastTimer = null;
  function showReminderToast(item) {
    if (!item) return;
    injectStyles();
    const old = document.getElementById('anwarReminderToast');
    if (old) old.remove();

    const t = document.createElement('div');
    t.id = 'anwarReminderToast';
    t.className = 'rem-toast';
    t.innerHTML =
      '<div class="rem-toast-txt">' +
        '<strong>تذكير: ' + item.title + '</strong>' +
        '<span>' + (item.desc || 'حان وقت قراءة الورد') + '</span>' +
      '</div>' +
      '<button type="button" class="rem-toast-btn">فتح</button>';
    t.querySelector('.rem-toast-btn').addEventListener('click', () => {
      t.remove();
      global.AnwarReminders.openTarget(item.target);
    });
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (t.isConnected) t.remove(); }, 7000);
  }

  global.openReminderSettings = function () {
    renderModal();
  };
  global.showReminderToast = showReminderToast;
})(window);