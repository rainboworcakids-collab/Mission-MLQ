/**
 * gonogo_session.js — บันทึกผลการเล่น (เด็ก Kids Pass → play_results · Parent/Student → user_missions) · ใช้ร่วมทุก runtime day1–day21
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_session.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.3.1 · 2026-12-19   (ก่อนหน้า: 1.3.0)
 * CHANGES : 1.3.1 · ปรับความสูงตามเนื้อหาได้  fit ()
 *           1.3.0 — เพิ่มการรับ ChildSession จาก Parent ผ่าน postMessage สำหรับ Runtime ที่เปิดใน iframe ข้าม Origin · ตรวจ Parent Origin + event.source · เก็บเฉพาะ field ที่อนุญาตใน sessionStorage · เรียกอัปเดตโหมดเด็ก/ชื่อ/สถานะและ flush คิวหลังรับ session · ยังไม่ได้ทดสอบใน Browser/Supabase จริง
 *           1.2.0 — runPlayground: เพิ่ม ctx.mascot (เจดตัวจริง = MascotTalk.get('jade') หรือ null) ให้ไฟล์ playground ใช้ขยับ/พูดเองได้ · ไม่ได้ทดสอบในเบราว์เซอร์
 *                   · ใช้ร่วมกับ hook onMascotClick ของ js/gonogo_day1_play.js v1.0.0 (runtime เรียก runPlayground('onMascotClick') — ตัวรันเดิมรองรับชื่อ hook ใดก็ได้ จึงไม่ต้องแก้ตรรกะ)
 *                   · ความเข้ากัน: เพิ่มอย่างเดียว ไม่ลบ/ไม่เปลี่ยนพฤติกรรมเดิม · gonogo_day1_play.js ทำงานได้กับไฟล์นี้ตั้งแต่ 1.1.0 (ถ้าไม่มี ctx.mascot จะหาเจดเอง) · ส่วนอื่นของไฟล์ไม่แตะ
 *           1.1.0 — เพิ่ม 2 ส่วนท้ายไฟล์ (โค้ดเดิมของ 1.0.0 ไม่แตะ) · ไม่ได้ทดสอบในเบราว์เซอร์/แท็บเล็ตจริง
 *                   (1) ปุ่มเต็มจอ #roc-fs + ปรับความสูง iframe ของ mlq-create/index.php — ย้ายมาจากสคริปต์ id="roc-embed" ที่ซ้ำกันใน gonogo_day1_runtime.html v2.4.0 / gonogo_day2_runtime.html v1.3.0
 *                       (โค้ดเดิมทุกบรรทัด เพิ่มแค่การรอ DOM พร้อมก่อนหาปุ่ม)
 *                   (2) window.runPlayground(name, ctx) — จุดเกี่ยวให้ Student แต่งเติมหน้าสรุป: เรียก window.GonogoPlayground[name](ctx) ใน try/catch (error ไม่กระทบเกม/การบันทึกผล)
 *                       · เด็ก Kids Pass (RocChildPlay.isChild) จะไม่รันโค้ด playground เว้นแต่ GONOGO_RUNTIME.playground_for_child === true (กันโค้ดที่ Student แก้อ่านโทเค็นเด็ก)
 *                       · ctx เติมให้เอง: isChild, dayId, theme, say(ข้อความ) → เจดพูด, sound('go'|'nogo') → เสียงตามธีม · runtime ส่งเพิ่ม: accuracy, summary, container, hint
 *                   · ความเข้ากัน: runtime ที่ลบ roc-embed ออกแล้ว (day1 v2.5.0 / day2 v1.4.0 ขึ้นไป) ต้องใช้ไฟล์นี้ตั้งแต่ v1.1.0 — ถ้าใช้ v1.0.0 ปุ่มเต็มจอ/ปรับความสูง iframe จะหายไป
 *                   · ไม่ลบ/ไม่เปลี่ยนฟังก์ชันเดิม (RocChildPlay, SessionStore) · ข้อมูลที่ส่งเข้า DB เท่าเดิม
 *           1.0.0 — แยกออกจากบล็อก "SessionStore & DNA System" ของ gonogo_day1_runtime.html v2.3.0 / gonogo_day2_runtime.html v1.2.0
 *                   (โค้ดเหมือนกัน 100% ต่างกันแค่ APP_VERSION) · ไม่ได้ทดสอบในเบราว์เซอร์ / กับ Supabase จริง
 *                   · ย้ายมาครบ: RocChildPlay (อ่าน session เด็ก, หา Supabase client, save_child_play_result, คิวผลค้าง roc_pending_play_results,
 *                     touch_child_session, โหมดเด็กซ่อน accuracy/ปุ่มรายงาน, ป้ายเวอร์ชัน+ชื่อเด็ก, #roc-who, #roc-save-note, แผง ?debug=1) และ class SessionStore
 *                   · เปลี่ยนจากเดิม 3 จุด (พฤติกรรม/ข้อมูลที่ส่งเข้า DB เท่าเดิม ไม่เปลี่ยน schema/RPC):
 *                     (1) APP_VERSION อ่านจาก GONOGO_RUNTIME.version แทนการฝังในโค้ด (2) project_id / activity_type อ่านจาก GONOGO_RUNTIME (ไม่มี = 'MLQ-EC-21DAY' / 'gonogo' เหมือนเดิม)
 *                     (3) SHOW_SAVE_NOTE อ่านจาก GONOGO_RUNTIME.show_save_note (ไม่มี = true เหมือนเดิม)
 *                   · ยังไม่แก้ตามแผน play_results ใหม่ (played_at จริง, client_play_id, course_key) — รอ Owner ตอบ Handoff v1.4 §5A
 *
 * วิธีใช้ใน runtime (ต่อจาก js/gonogo_day_config.js และหลัง DOM ของหน้าพร้อม — วางท้าย <body> ที่เดียวกับสคริปต์เดิม)
 *   <script>window.GONOGO_RUNTIME = { day_id: 'day_03', theme: '...', version: '1.0.0' };</script>   // ← ประกาศบนสุดของไฟล์ ก่อนโหลดไฟล์ใด ๆ
 *   <script src="js/gonogo_session.js?v=1.1.0"></script>
 *   ...แล้วเรียก  new SessionStore().save(dayId, payload)  /  .syncToSupabase(dayId, payload)  ตามเดิม
 *   หน้าสรุป (ถ้าต้องการจุดให้ Student แต่งเติม): window.runPlayground('onSummary', { accuracy, summary, container, hint })  และ  'onLeaveSummary' ตอนออกจากหน้าสรุป
 *   (Day 1 ใช้เพิ่ม 'onMascotClick' ตอนแตะเจดที่หน้าสรุป) · ctx เติมให้เอง: isChild, dayId, theme, mascot, say, sound
 *   ตัวเลือกใน GONOGO_RUNTIME: version · project_id · activity_type · show_save_note · playground_for_child
 *
 * element ที่ไฟล์นี้อ่าน/เขียน (ถ้าไม่มีในหน้า = ข้ามเงียบ ๆ): #version-badge · #roc-who · #roc-save-note · #save-status (debug) ·
 *   #stat-accuracy · #btn-view-report · #btn-view-report-summary · #roc-fs (ปุ่มเต็มจอ)
 * ต้องการ: Supabase client จาก getSupabaseClient / supabaseClient / SUPABASE_URL+KEY (ของหน้านี้หรือหน้าแม่ same-origin) · window.checkCurrentSession (เส้นทาง Parent/Student)
 *   · runPlayground ใช้ (ถ้ามี) window.MascotTalk (js/mascot_talk.js) และ window.playReactSound (js/gonogo_assets.js ≥ 1.3.0)
 * global ที่ประกาศ: window.RocChildPlay · class SessionStore (+ window.SessionStore) · window.runPlayground · อ่านจาก window.GonogoPlayground (ไฟล์ของ Student)
 *   เก็บ localStorage: roc_pending_play_results, course_a_sessions
 */
(function () {
  'use strict';

  /* ค่าของแต่ละวัน/แต่ละ runtime ส่งมาที่ window.GONOGO_RUNTIME (ประกาศบนสุดของไฟล์ runtime) — ไม่ฝังในไฟล์นี้
     version         เลขเวอร์ชันของ runtime (ป้ายบนจอ + debug)               default 'dev'
     project_id      บันทึกลง play_results.project_id                         default 'MLQ-EC-21DAY'
     activity_type   บันทึกลง play_results.activity_type                      default 'gonogo'
     show_save_note  false = ไม่แสดงบรรทัด "บันทึกผลรอบนี้แล้ว"               default true */
  var RT = window.GONOGO_RUNTIME || {};
  var PROJECT_ID = RT.project_id || 'MLQ-EC-21DAY';
  var ACTIVITY_TYPE = RT.activity_type || 'gonogo';
  var SS_KEY = 'roc_child_session';
  var Q_KEY  = 'roc_pending_play_results';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  /* [2.1.3] อ่าน session เด็ก: ChildSession.get() (ตัวเอง → หน้าแม่) → sessionStorage (ตัวเอง → หน้าแม่) · ต้องมี token + child_id */
  function pickSession(win) {
    var out = null;
    try {
      if (win.ChildSession && typeof win.ChildSession.get === 'function') {
        var a = win.ChildSession.get();
        if (a && a.token && a.child_id) return a;
      }
    } catch (e) {}
    try {
      out = JSON.parse(win.sessionStorage.getItem(SS_KEY) || 'null');
      if (out && out.token && out.child_id) return out;
    } catch (e2) {}
    return null;
  }
  function getSession() {
    var s = pickSession(window);
    if (s) return s;
    try { if (window.parent && window.parent !== window) return pickSession(window.parent); } catch (e) {}
    return null;
  }
  function isChild() { return !!getSession(); }

  /* [2.1.3] หา Supabase client ให้ได้ตามลำดับ (เหมือน child_mission.html + fallback หน้าแม่) */
  var _client = null;
  function fromWin(win, lib) {
    try {
      if (typeof win.getSupabaseClient === 'function') return win.getSupabaseClient();
      if (win.supabaseClient && typeof win.supabaseClient.rpc === 'function') return win.supabaseClient;
      if (win.SUPABASE_URL && win.SUPABASE_ANON_KEY && lib && lib.createClient) {
        return lib.createClient(win.SUPABASE_URL, win.SUPABASE_ANON_KEY);
      }
    } catch (e) {}
    return null;
  }
  async function client() {
    if (_client) return _client;
    var lib = window.supabase || (window.parent && window.parent !== window && window.parent.supabase) || null;
    var wins = [window];
    try { if (window.parent && window.parent !== window) wins.push(window.parent); } catch (e) {}
    for (var i = 0; i < wins.length; i++) {
      var c = await fromWin(wins[i], lib);
      if (c && typeof c.rpc === 'function') { _client = c; return c; }
    }
    throw new Error('supabase_client_missing');
  }

  function readQ() {
    try { var q = JSON.parse(localStorage.getItem(Q_KEY) || '[]'); return Array.isArray(q) ? q : []; }
    catch (e) { return []; }
  }
  function writeQ(q) {
    try { localStorage.setItem(Q_KEY, JSON.stringify(q.slice(-20))); } catch (e) {}
  }

  /* โหมด debug (Owner เท่านั้น): ใส่ ?debug=1 ที่หน้าเกม (จำไว้ใน sessionStorage) · ปิดด้วย ?debug=0 */
  var DEBUG = false;
  try {
    var dm = /[?&]debug=([01])(?:&|$)/.exec(location.search);
    if (dm) { if (dm[1] === '1') sessionStorage.setItem('roc_debug', '1'); else sessionStorage.removeItem('roc_debug'); }
    DEBUG = sessionStorage.getItem('roc_debug') === '1';
  } catch (e) {}

  function setStatus(msg) {
    var el = document.getElementById('save-status');
    if (!el || !DEBUG) return;
    el.style.display = 'block';
    el.textContent = msg || '';
  }
  function msgOf(err) { return String((err && err.message) || err || ''); }

  /* [2.1.2] แผง debug (เฉพาะ ?debug=1) · เด็กทั่วไปไม่เห็น */
  function dbg(msg) {
    if (!DEBUG) return;
    try {
      var p = document.getElementById('roc-debug');
      if (!p) {
        p = document.createElement('div');
        p.id = 'roc-debug';
        p.style.cssText = 'position:fixed;left:6px;bottom:6px;max-width:92vw;max-height:40vh;overflow:auto;z-index:2147483000;' +
          'background:rgba(0,0,0,.82);color:#9ef59e;font:12px/1.4 monospace;padding:6px 8px;border-radius:8px;white-space:pre-wrap;pointer-events:none';
        (document.body || document.documentElement).appendChild(p);
      }
      p.textContent += new Date().toLocaleTimeString() + ' ' + msg + '\n';
    } catch (e) {}
  }
  function short(v) { v = String(v || ''); return v ? v.slice(0, 8) + '…' : '(ไม่มี)'; }

  function buildArgs(item, token, withAssignment) {
    return {
      p_session_token: token,
      p_assignment_id: (withAssignment && UUID.test(item.assignment_id || '')) ? item.assignment_id : null,
      p_project_id: item.project_id,
      p_mission_id: item.mission_id,
      p_activity_type: item.activity_type,
      p_summary: item.summary || {},
      p_behavior_flags: item.behavior_flags || {},
      p_parent_friendly_summary: item.parent_friendly_summary || {},
      p_duration_seconds: item.duration_seconds
    };
  }

  async function send(item, token) {
    var c = await client();
    var r = await c.rpc('save_child_play_result', buildArgs(item, token, true));
    if (r.error && /not_found/.test(msgOf(r.error))) {
      /* assignment ไม่ตรงกับเด็ก/ไม่ ACTIVE: ผลยังเป็นของเด็กคนนี้ จึงบันทึกโดยไม่ผูก assignment */
      console.warn('[RocChildPlay] assignment not found, saving without assignment_id');
      r = await c.rpc('save_child_play_result', buildArgs(item, token, false));
    }
    if (r.error) {
      var e = new Error(msgOf(r.error));
      e.code = r.error.code;
      throw e;
    }
    return r.data;
  }

  function isPermanent(err) {
    return /invalid_input/.test(msgOf(err)) || (err && (err.code === '22023' || err.code === '23514'));
  }

  async function save(dayId, payload) {
    var s = getSession();
    if (!s) { dbg('save: ไม่พบ roc_child_session ในแท็บนี้ → ไม่บันทึกแบบเด็ก'); return; }
    dbg('save: เริ่มส่งผล day=' + dayId + ' child=' + short(s.child_id) + ' assignment=' + short(s.assignment_id));
    var secs = window.__rocPlayStartedAt ? Math.round((Date.now() - window.__rocPlayStartedAt) / 1000) : null;
    var item = {
      child_id: s.child_id,
      assignment_id: s.assignment_id || null,
      project_id: PROJECT_ID,
      mission_id: dayId,
      activity_type: ACTIVITY_TYPE,
      summary: (payload && payload.summary) || {},
      behavior_flags: (payload && payload.behavior_flags) || {},
      parent_friendly_summary: (payload && payload.parent_friendly_summary) || {},
      duration_seconds: (secs !== null && secs >= 0 && secs <= 7200) ? secs : null
    };
    try {
      var res = await send(item, s.token);
      setStatus('[debug] บันทึกแล้ว id=' + ((res && res.id) || '?'));
      dbg('save: บันทึกสำเร็จ ' + JSON.stringify(res));
      saveNote(true);
    } catch (err) {
      console.error('[RocChildPlay] save failed:', err);
      saveNote(false);
      dbg('save: ล้มเหลว ' + msgOf(err) + (err && err.code ? ' (' + err.code + ')' : ''));
      if (!isPermanent(err)) {
        var q = readQ(); q.push(item); writeQ(q);
      }
      setStatus('[debug] บันทึกไม่สำเร็จ: ' + msgOf(err) + (err && err.code ? ' (' + err.code + ')' : '') + ' · เก็บไว้ในเครื่องแล้ว');
    }
  }

  async function flush() {
    var s = getSession();
    if (!s) return;
    var q = readQ();
    if (!q.length) return;
    var keep = [];
    for (var i = 0; i < q.length; i++) {
      var it = q[i];
      if (it.child_id !== s.child_id) { keep.push(it); continue; }
      try {
        await send(it, s.token);
      } catch (err) {
        console.warn('[RocChildPlay] flush failed:', err);
        if (isPermanent(err)) continue;
        keep.push(it);
        if (/no_session/.test(msgOf(err)) || err.code === '28000') { keep = keep.concat(q.slice(i + 1)); break; }
      }
    }
    writeQ(keep);
  }

  async function touch() {
    var s = getSession();
    if (!s) return;
    try {
      var c = await client();
      var r = await c.rpc('touch_child_session', { p_token: s.token });
      if (r.error) console.warn('[RocChildPlay] touch error:', msgOf(r.error));
      else if (r.data && r.data.ok === false) console.warn('[RocChildPlay] session not active:', r.data.reason);
    } catch (e) { console.warn('[RocChildPlay] touch failed:', msgOf(e)); }
  }

  /* โหมดเด็ก: ไม่แสดงเปอร์เซ็นต์/ปุ่มรายงาน (รายงานเป็นของผู้ปกครองเท่านั้น) · ซ่อนด้วย display ไม่ลบ element เพราะโค้ดเจดอ่านค่า #stat-accuracy */
  function applyChildMode() {
    if (!isChild()) return;
    var acc = document.getElementById('stat-accuracy');
    var item = acc && acc.closest ? acc.closest('.stat-item') : null;
    if (item) item.style.display = 'none';
    ['btn-view-report', 'btn-view-report-summary'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.style.display = 'none';
    });
  }

  /* เลขเวอร์ชันที่แสดง = APP_VERSION ตัวเดียว (ให้ตรงกับ VERSION ใน header) · แสดงชื่อเด็กที่ login ด้วย Kids Pass */
  var APP_VERSION = String(RT.version || 'dev');
  function renderVersionBadge() {
    var el = document.getElementById('version-badge');
    if (!el) return;
    var s = getSession();
    var name = s && s.nickname ? String(s.nickname) : '';
    el.textContent = 'v' + APP_VERSION + (name ? ' - ( ' + name + ' )' : '');
  }

  /* [2.1.3] แสดงชื่อเด็ก + ผลตรวจเชื่อมต่อ + บันทึกผลหลังเล่นจบ */
  var SHOW_SAVE_NOTE = RT.show_save_note !== false;
  function setLine(id, text, cls) {
    var el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    el.className = 'roc-who' + (cls ? ' ' + cls : '');
    el.textContent = text;
  }
  function saveNote(ok) {
    if (!SHOW_SAVE_NOTE) return;
    if (ok) setLine('roc-save-note', '✓ บันทึกผลรอบนี้แล้ว', 'ok');
    else setLine('roc-save-note', '⚠ ยังบันทึกผลรอบนี้ไม่ได้ (เก็บไว้ในเครื่องแล้ว จะลองส่งใหม่)', 'warn');
  }
  async function showWho() {
    var s = getSession();
    if (!s) {
      if (window.parent && window.parent !== window) {
        setLine('roc-who', '⚠ ไม่พบ Child session ของเด็กที่ login · เกมนี้ยังติดต่อฐานข้อมูลไม่ได้', 'warn');
      }
      return;
    }
    var name = s.nickname ? String(s.nickname) : 'เพื่อน';
    setLine('roc-who', '👤 ' + name + ' · กำลังตรวจการเชื่อมต่อ...', '');
    try {
      var c = await client();
      var r = await c.rpc('touch_child_session', { p_token: s.token });
      if (r.error) throw new Error(msgOf(r.error));
      if (r.data && r.data.ok === false) {
        setLine('roc-who', '👤 ' + name + ' · ⚠ session ไม่ active (' + (r.data.reason || '?') + ') ให้เข้าใหม่จากหน้า Kids Pass', 'warn');
        return;
      }
      setLine('roc-who', '👤 ' + name + ' · ✓ เชื่อมต่อแล้ว', 'ok');
    } catch (e) {
      setLine('roc-who', '👤 ' + name + ' · ⚠ ติดต่อฐานข้อมูลไม่ได้ (' + msgOf(e) + ')', 'warn');
    }
  }

  /* ChildSession handoff: Runtime อยู่บน GitHub Pages จึงอ่าน sessionStorage ของ Parent ไม่ได้.
     รับ session เฉพาะจาก Parent origin ที่กำหนด และเฉพาะ window.parent เท่านั้น. */
  var ROC_PARENT_ORIGIN = 'https://www.rainboworcakids.com';
  window.addEventListener('message', function (event) {
    if (event.source !== window.parent) return;
    if (event.origin !== ROC_PARENT_ORIGIN) return;

    var data = event.data || {};
    if (data.type !== 'ROC_CHILD_SESSION_RESPONSE') return;

    var incoming = data.session;
    if (!incoming || !incoming.token || !incoming.child_id) {
      try { sessionStorage.removeItem(SS_KEY); } catch (e) {}
      dbg('handoff: Parent ไม่พบ session เด็กที่ใช้งานได้');
      setLine('roc-who', '⚠ ไม่พบ Child session ของเด็กที่ login · กลับไปเข้าใหม่จากหน้า Kids Pass', 'warn');
      renderVersionBadge();
      return;
    }

    // Allowlist: ไม่เก็บ property อื่นที่ Parent อาจส่งมา.
    var safeSession = {
      token: String(incoming.token),
      child_id: String(incoming.child_id),
      nickname: incoming.nickname ? String(incoming.nickname) : '',
      avatar_url: incoming.avatar_url ? String(incoming.avatar_url) : '',
      started_at: Number(incoming.started_at) || Date.now(),
      last_active_at: Number(incoming.last_active_at) || Date.now(),
      idle_timeout_ms: Number(incoming.idle_timeout_ms) || 3600000
    };
    if (incoming.assignment_id) safeSession.assignment_id = String(incoming.assignment_id);

    try {
      sessionStorage.setItem(SS_KEY, JSON.stringify(safeSession));
    } catch (e) {
      console.error('[RocChildPlay] เก็บ ChildSession จาก Parent ไม่สำเร็จ:', e);
      setLine('roc-who', '⚠ รับ Child session ได้ แต่เก็บ session ในหน้านี้ไม่ได้', 'warn');
      return;
    }

    dbg('handoff: รับ ChildSession จาก Parent แล้ว · child=' + short(safeSession.child_id));
    applyChildMode();
    renderVersionBadge();
    showWho();
    flush();
  });

  function requestParentChildSession() {
    if (window.parent === window) return;
    try {
      window.parent.postMessage({ type: 'ROC_CHILD_SESSION_REQUEST' }, ROC_PARENT_ORIGIN);
      dbg('handoff: ส่งคำขอ ChildSession ไป Parent แล้ว');
    } catch (e) {
      dbg('handoff: ส่งคำขอไม่สำเร็จ · ' + msgOf(e));
    }
  }

  window.RocChildPlay = { version: APP_VERSION, isChild: isChild, save: save, flush: flush, touch: touch };
  window.RocChildPlay.log = dbg;
  applyChildMode();
  renderVersionBadge();
  showWho();
  setTimeout(flush, 1500);
  requestParentChildSession();

  /* [2.1.2] สรุปสถานะตอนโหลดหน้า (เฉพาะ debug) */
  if (DEBUG) {
    setTimeout(async function () {
      var s = getSession();
      dbg('RocChildPlay v' + APP_VERSION + ' · origin=' + location.origin);
      if (!s) {
        dbg('โหมด: ไม่ใช่เด็ก (ไม่มี roc_child_session ในแท็บนี้)');
        dbg('→ ต้องเข้าผ่าน kids_pass.html → child_mission.html ในแท็บเดียวกัน แล้วกดเริ่มเกม · เปิด URL ตรง ๆ จะไม่มี session');
      } else {
        dbg('โหมด: เด็ก · ชื่อ=' + (s.nickname || '(ไม่มี)') + ' · child=' + short(s.child_id) + ' · assignment=' + short(s.assignment_id) + ' · token=' + (s.token ? 'มี' : 'ไม่มี'));
      }
      try {
        var c = await client();
        dbg('Supabase client: พร้อม');
        if (s) {
          var r = await c.rpc('touch_child_session', { p_token: s.token });
          if (r.error) dbg('touch_child_session: error ' + msgOf(r.error));
          else dbg('touch_child_session: ' + JSON.stringify(r.data));
        }
      } catch (e) {
        dbg('Supabase client: ไม่พร้อม · ' + msgOf(e) + ' (ตรวจ ../../config/supabase-config-mlq.js)');
      }
    }, 800);
  }
})();

/* ---------- SessionStore (เก็บในเครื่อง + ส่ง user_missions ของ Parent/Student) ---------- */
class SessionStore {
    constructor() { this.sessions = this._loadAll(); }
    _loadAll() { try { return JSON.parse(localStorage.getItem('course_a_sessions') || '{}'); } catch(e){ return {}; } }
    save(dayId, payload) {
        this.sessions[dayId] = { ...payload, saved_at: new Date().toISOString() };
        localStorage.setItem('course_a_sessions', JSON.stringify(this.sessions));
    }
    /* ผู้ใช้ guest ไม่บันทึกลง DB · เกณฑ์เดาจาก Supabase user (anonymous / metadata) · ถ้า auth_status_manager มีตัวบอก guest ของตัวเอง ให้ประกาศ window.isGuestUser(user) → true/false (ถ้ามีจะใช้ตัวนั้นก่อน) */
    _isGuestUser(user) {
        if (!user) return false;
        try {
            if (typeof window.isGuestUser === 'function') return !!window.isGuestUser(user);
        } catch (e) {}
        const um = user.user_metadata || {}, am = user.app_metadata || {};
        const isTag = function (v) { return String(v || '').toLowerCase() === 'guest'; };
        return user.is_anonymous === true || am.provider === 'anonymous' ||
               um.is_guest === true || am.is_guest === true ||
               isTag(um.role) || isTag(um.user_type) || isTag(um.account_type) || isTag(am.role);
    }
    async syncToSupabase(dayId, payload) {
        /* [2.1.0] เด็กที่เข้าด้วย Kids Pass → RPC save_child_play_result (ไม่เขียนในนาม Parent ที่อาจล็อกอินค้าง) */
        if (window.RocChildPlay && window.RocChildPlay.isChild()) {
            return window.RocChildPlay.save(dayId, payload);
        }
        if (window.RocChildPlay && window.RocChildPlay.log) window.RocChildPlay.log('sync: ไม่ใช่โหมดเด็ก → ใช้เส้นทาง user_missions ของผู้ใช้ที่ล็อกอิน (ถ้าไม่มี user จะไม่บันทึก)');
        try {
            if (typeof window.checkCurrentSession !== 'function') return;
            const session = await window.checkCurrentSession();
            if (!session?.user) return;
            if (this._isGuestUser(session.user)) {
                if (window.RocChildPlay && window.RocChildPlay.log) window.RocChildPlay.log('sync: guest → ไม่บันทึกลง DB (เก็บในเครื่องเท่านั้น)');
                return;
            }
            const supabaseClient = await window.getSupabaseClient();
            if (!supabaseClient) return;
            await supabaseClient.from('user_missions').insert([{
                user_id: session.user.id,
                project_id: (window.GONOGO_RUNTIME || {}).project_id || 'MLQ-EC-21DAY',
                mission_id: dayId,
                status: 'COMPLETED',
                score: Math.round((payload.summary?.overall_accuracy || 0) * 100),
                domain: 'focus',
                parent_notes: { activity_type: (window.GONOGO_RUNTIME || {}).activity_type || 'gonogo', summary: payload.summary, behavior_flags: payload.behavior_flags, parent_friendly_summary: payload.parent_friendly_summary },
                completed_at: new Date().toISOString()
            }]);
        } catch (err) { console.warn('[SessionStore] syncToSupabase failed:', err); }
    }
}
window.SessionStore = SessionStore;

/* ---------- ปุ่มเต็มจอ + ปรับความสูง iframe (ย้ายมาจาก <script id="roc-embed"> ของ runtime · [2.1.3] เดิม) ---------- */
(function () {
  function init() {
    var btn = document.getElementById('roc-fs');
    var de = document.documentElement;
    var req = de.requestFullscreen || de.webkitRequestFullscreen;
    var exit = document.exitFullscreen || document.webkitExitFullscreen;
    function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
    function label() { if (btn) btn.textContent = isFs() ? '✕ ออกจากเต็มจอ' : '⛶ เต็มจอ'; }
  
    var lastReportedHeight = 0;
    var fitScheduled = false;

    function fit() {
        try {
            if (isFs() || window.parent === window) return;

            var body = document.body;

            var h = Math.max(
                de ? de.scrollHeight : 0,
                de ? de.offsetHeight : 0,
                body ? body.scrollHeight : 0,
                body ? body.offsetHeight : 0
            );

            h = Math.ceil(h);

            // ไม่ส่งซ้ำหากความสูงแทบไม่เปลี่ยน
            if (!Number.isFinite(h) ||
                h < 180 ||
                Math.abs(h - lastReportedHeight) < 3) {
                return;
            }

            lastReportedHeight = h;

         window.parent.postMessage({
                type: 'ROC_IFRAME_HEIGHT',
                height: h
            }, 'https://www.rainboworcakids.com');

        } catch (e) {}
    }

    function scheduleFit() {
      if (fitScheduled) return;

        fitScheduled = true;

        var raf = window.requestAnimationFrame ||
            function (cb) { return setTimeout(cb, 16); };

        raf(function () {
            fitScheduled = false;
            fit();
        });
    }

    if (btn) {
      if (!req) { btn.hidden = true; }
      btn.addEventListener('click', function () {
        try { if (isFs()) exit.call(document); else req.call(de); } catch (e) {}
      });
    }

    document.addEventListener('fullscreenchange', function () { label(); fit(); });
    document.addEventListener('webkitfullscreenchange', function () { label(); fit(); });
    
 
    window.addEventListener('load', scheduleFit);
    window.addEventListener('resize', scheduleFit);

    window.addEventListener('orientationchange', function () {
      setTimeout(scheduleFit, 100);
    });

    if (window.ResizeObserver) {
        try {
            var ro = new ResizeObserver(scheduleFit);

            if (document.documentElement) {
                ro.observe(document.documentElement);
            }

            if (document.body) {
                ro.observe(document.body);
            }
        } catch (e) {}
    }

    if (window.MutationObserver && document.documentElement) {
        try {
         var mo = new MutationObserver(scheduleFit);

            mo.observe(document.documentElement, {
                childList: true,
                subtree: true,
                attributes: true,
                characterData: true
            });
        } catch (e) {}
    }

    setTimeout(scheduleFit, 100);
    setTimeout(scheduleFit, 500);
    setTimeout(scheduleFit, 1200);



  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ---------- จุดเกี่ยวให้ Student แต่งเติม (Playground) ----------
   ไฟล์ของ Student ประกาศ  window.GonogoPlayground = { onSummary: function (ctx) {...}, onLeaveSummary: function (ctx) {...} }
   runtime เรียก  window.runPlayground('onSummary', {...})  เฉพาะหน้าสรุป (หลังบันทึกผลแล้ว) · ไม่เรียกระหว่างเล่น จึงไม่กระทบจังหวะเกม */
(function () {
  window.runPlayground = function (name, extra) {
    try {
      var P = window.GonogoPlayground;
      if (!P || typeof P[name] !== 'function') return;
      var rt = window.GONOGO_RUNTIME || {};
      var child = !!(window.RocChildPlay && window.RocChildPlay.isChild());
      if (child && rt.playground_for_child !== true) return;   /* เด็ก Kids Pass ไม่รันโค้ด Student */
      var cfg = window.DAY_CONFIG || rt;
      var ctx = {
        isChild: child,
        dayId: cfg.day_id || rt.day_id || null,
        theme: cfg.theme || rt.theme || null,
        mascot: (function () {
          try { return (window.MascotTalk && window.MascotTalk.get && window.MascotTalk.get('jade')) || null; } catch (e) { return null; }
        })(),
        say: function (text) {
          try { var M = window.MascotTalk && window.MascotTalk.get && window.MascotTalk.get('jade'); if (M && text) M.say(String(text)); } catch (e) {}
        },
        sound: function (kind) { return typeof window.playReactSound === 'function' ? window.playReactSound(cfg.theme || rt.theme, kind) : false; }
      };
      for (var k in (extra || {})) if (Object.prototype.hasOwnProperty.call(extra, k)) ctx[k] = extra[k];
      setTimeout(function () {
        try {
          var r = P[name](ctx);
          if (r && typeof r.catch === 'function') r.catch(function (e) { console.warn('[Playground] ' + name + ' error:', e); });
        } catch (e) { console.warn('[Playground] ' + name + ' error:', e); }
      }, 0);
    } catch (e) { console.warn('[Playground] runner error:', e); }
  };
})();
