/**
 * gonogo_ui.js — หน้าตา Day 1–3: จัดจอ · เจดแจ้งตอนซ้อม · ปุ่มไอคอนเต็มจอ/เพลง
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_ui.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.2.2 · 2026-12-19   (ก่อนหน้า: 1.2.1)
 * CHANGES : 1.2.2 — เพิ่ม log ใน debug (?debug=1) ตอนส่งความสูง เพื่อตรวจว่า gonogo_ui.js ใหม่ถูกโหลดและส่งข้อความจริง · ไม่เปลี่ยนพฤติกรรมอื่น
 *           1.2.1 — เปลี่ยนจาก ROC_IFRAME_FIT (ให้แม่ยืด iframe เต็มจอ → เหลือพื้นที่ว่างใต้เกม) เป็นส่ง ROC_IFRAME_HEIGHT = ความสูง .app จริง (index.php รองรับอยู่แล้ว ไม่ต้องแก้ฝั่งแม่)
 *                   · ไม่เลื่อนหน้าแม่ ไม่แตะแถบเมนู · ส่งใหม่เมื่อ .app เปลี่ยนขนาด (เปลี่ยนหน้าจอ/เข้า-ออกเต็มจอ) · ยังไม่ได้ทดสอบบน GitHub Pages/แท็บเล็ตจริง
 *                   · ข้อควรรู้: รูป/กรอบบางส่วนใช้หน่วย vh (ขึ้นกับความสูง iframe) จึงอาจปรับขนาดเล็กน้อยหลังส่งความสูงครั้งแรก
 *           1.2.0 — แก้ความสูง iframe ไม่พอดีจอหลังย้าย Runtime ไป GitHub Pages (คนละโดเมนกับ index.php) · ยังไม่ได้ทดสอบบน GitHub Pages / แท็บเล็ตจริง
 *                   · สาเหตุ: 1.1.5 เรียก window.parent.scrollTo / window.parent.document ซึ่ง cross-origin ไม่อนุญาต → throw ก่อนถึง postMessage
 *                     และข้อความ {type:'resize'} ที่ onFs ส่งอยู่ index.php ไม่ได้ฟัง (ฟังเฉพาะ ROC_IFRAME_HEIGHT / ROC_CHILD_SESSION_REQUEST)
 *                   · ใหม่: ส่ง {type:'ROC_IFRAME_FIT'} ไปหน้าแม่ (targetOrigin = https://www.rainboworcakids.com) ตอนโหลด และหลังเข้า/ออกเต็มจอ
 *                     หน้าแม่ (index.php) ต้องมีตัวรับ ROC_IFRAME_FIT แล้วตั้ง iframe.style.height = window.innerHeight + 'px' และ scrollTo(0,0)
 *                   · เอา window.parent.document / iframes[i].style.height / window.parent.scrollTo ออกทั้งหมด · เลิกส่ง {type:'resize'}
 *                   · ส่วนอื่น (CSS, เจดแจ้ง, เพลง DNA, ตัววินิจฉัย ?debug=1) ไม่เปลี่ยน
 *                   · ⚠ ต้องแก้ index.php ให้รับ ROC_IFRAME_FIT พร้อมกัน ไม่งั้นไม่มีผล · ต้องขึ้น ?v= ของ gonogo_ui.js ใน runtime ทุกวัน
 *           1.1.5 — เพิ่มระบบยืดความสูง iframe ให้เท่ากับหน้าจอและเลื่อนสกรอลล์หน้าแม่ขึ้นบนสุด (Parent Scroll & Height Hook)
 *                   · โดยสั่งให้ window.parent เลื่อนสกรอลล์กลับมาที่ 0 ทันทีที่เริ่มโหลดหน้าเกม
 *                   · และปรับเปลี่ยนความสูงของ iframe ที่ครอบหน้าจอรันไทม์ให้สูงเท่ากับหน้าต่างหลักหน้าแม่ (parent.innerHeight)
 *           1.1.4 — เพิ่มตัววินิจฉัยอย่างเดียว (ไม่แก้พฤติกรรม/CSS/เลย์เอาต์): เมื่อเปิด ?debug=1 จะ log ขนาดตอนเข้า/ออกเต็มจอ ที่ 0/200/700/1500 ms ลงแผง debug ของ gonogo_session.js
 *                   · ค่าที่ log: innerW/H · ความสูง iframe (style/จริง) · scrollY · scrollHeight · top/สูง ของ .app / .app-header / .summary-card · overflow+flex-shrink ของการ์ด · หน้าจอที่ active
 *                   · เพื่อหาต้นเหตุอาการ "เห็นแต่หัวแมว" หลังออกเต็มจอที่หน้าสรุป · ยังไม่ได้ทดสอบบนแท็บเล็ต · ไม่เปิด debug = ไม่ทำงานเลย
 *           1.1.3 — ปลดล็อกปัญหาหน้าจอหดตัวหลังออกจากเต็มจอ (Scroll & Height Collapse Fix)
 *                   · โดยเพิ่มการล้างค่า scrollTop บน document.body และ document.documentElement เสมอเพื่อแก้ปัญหาระบบเด้งหน้าจอค้างคา
 *                   · ทริกเกอร์ฟังก์ชันส่งข้อมูลปรับขนาด iframe ซ้ำ 4 จังหวะ (50ms, 150ms, 350ms, 650ms) เพื่อความมั่นใจในทุกบราวเซอร์บนแท็บเล็ต
 *                   · บังคับใช้ overflow-y: auto !important บน html, body เพื่อเพิ่มสิทธิ์ในการสกรอลล์กลับเมื่อปิดโหมดเต็มจอ
 *           1.1.2 — แก้ไขระบบการกลับจากเต็มจอ (Fullscreen Exit Resize Hook)
 *                   · โดยเพิ่มการส่ง postMessage และทริกเกอร์ resize อีเวนต์ซ้ำ 2 จังหวะ (150ms และ 450ms) เมื่อออกจากเต็มจอ
 *                   · เพื่อบังคับให้ iframe และ container ของหน้าแม่ปรับตัวเลขความสูง document.body.scrollHeight ป้องกันขนาดเสียเห็นแต่หัวแมว
 *                   · ไม่กระทบต่อเลย์เอาต์การแสดงผลระหว่างรันเกมปกติ
 *           1.1.1 — ปรับแต่งหน้าจอคะแนนให้จัดกึ่งกลางและมีสีสันสวยงามแยกตามประเด็นของปลา
 *                   · จำกัดสเกลและสัดส่วนของรูปแมวหน้าสรุปป้องกันบิดเบี้ยวเสียหายเมื่อเปิดปิดเต็มจอ
 *                   · ปรับสัดส่วนและขนาดตัวอักษรของคำอธิบาย .stat-sub ให้คงที่ 0.68rem ป้องกันล้น
 *           1.1.0 — เจดแจ้งก่อนซ้อมและก่อนเล่นจริง · ปุ่มเต็มจอเป็นไอคอน · เต็มจอจัดกลางและขยายรูป
 *                   · กำหนดขนาดรูปชัดเจน (แก้อาการรูปหายหลังออกจากเต็มจอ · ยังไม่ได้ทำซ้ำอาการ)
 *                   · เพลง DNA เปิดเป็นค่าเริ่มต้น มีปุ่มไอคอนหยุด/เล่น · ยังไม่ได้ทดสอบในเบราว์เซอร์
 *           1.0.0 — ซ่อนปุ่มสำรวจ/ฝึกหายใจ · ลดช่องว่าง · สีสดใส · เต็มจอตอนกดเริ่ม
 *
 * วิธีใช้: <script src="js/gonogo_ui.js?v=1.2.1"></script> ก่อน </body> บรรทัดสุดท้าย
 */
(function () {
  'use strict';
  var PRACTICE_DAYS = ['day_01', 'day_03'];   /* วันที่มีรอบซ้อม */
  var day = (window.GONOGO_RUNTIME || {}).day_id;
  var bg = { day_01: '#CDEEFF', day_02: '#D9F5C9', day_03: '#E6DCFF' }[day] || '#CDEEFF';
  var JADE = '../../images/RainbowOrcaKids-Team/jade_01-341x341.png';
  var $ = function (s) { return document.querySelector(s); };
  var root = document.documentElement;

  /* ---------- [1.2.1] รายงานความสูงเนื้อหาให้หน้าแม่ปรับ iframe ให้พอดี (ไม่เหลือพื้นที่ว่าง) ----------
     Runtime อยู่บน GitHub Pages ส่วนหน้าแม่ (index.php) อยู่ rainboworcakids.com → คนละ origin
     ห้ามแตะ window.parent.document / scrollTo / style ของ iframe จากที่นี่ · ไม่สั่งเลื่อนหน้าแม่ · ไม่ยุ่งกับแถบเมนูของแม่
     ส่ง {type:'ROC_IFRAME_HEIGHT', height} ซึ่ง index.php รองรับอยู่แล้ว (รับ 180–6000 แล้วบวก 10px) */
  var ROC_PARENT_ORIGIN = 'https://www.rainboworcakids.com';
  var lastSent = 0, sendTimer = null;
  function contentHeight() {
    var app = document.querySelector('.app');
    if (!app) return 0;
    var r = app.getBoundingClientRect();
    return Math.ceil(r.height);   /* วัดจาก .app ไม่ใช่ scrollHeight ของ html (ซึ่งไม่ต่ำกว่าความสูง iframe เดิม จึงไม่ลดลง) */
  }
  function reportHeight(force) {
    try {
      if (!window.parent || window.parent === window) return;
      var h = contentHeight();
      if (!h || (!force && Math.abs(h - lastSent) < 3)) return;
      lastSent = h;
      try {
        if (sessionStorage.getItem('roc_debug') === '1' && window.RocChildPlay && window.RocChildPlay.log)
          window.RocChildPlay.log('[ui 1.2.2] ส่งความสูง ' + h + ' → ' + ROC_PARENT_ORIGIN + ' (innerH=' + innerHeight + ')');
      } catch (e) {}
      window.parent.postMessage({ type: 'ROC_IFRAME_HEIGHT', height: h }, ROC_PARENT_ORIGIN);
    } catch (e) {
      console.warn('[gonogo_ui] reportHeight failed:', e);
    }
  }
  function askParentFit() {   /* ชื่อเดิมคงไว้ให้โค้ดอื่นเรียก */
    clearTimeout(sendTimer);
    sendTimer = setTimeout(function () { reportHeight(true); }, 30);
  }
  window.addEventListener('load', askParentFit);
  if (window.ResizeObserver) {
    var roWait = setInterval(function () {
      var app = document.querySelector('.app');
      if (!app) return;
      clearInterval(roWait);
      new ResizeObserver(function () {
        clearTimeout(sendTimer);
        sendTimer = setTimeout(function () { reportHeight(false); }, 60);
      }).observe(app);
      askParentFit();
    }, 100);
  }

  function icon(path) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#23395B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>') + '")';
  }
  var IC_FULL = icon('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
  var IC_EXIT = icon('M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5');

  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Mali:wght@500;700&display=swap';
  document.head.appendChild(font);

  var style = document.createElement('style');
  style.id = 'gonogo-ui';
  style.textContent = [
   /* ซ่อนปุ่มไว้ก่อน: ลบบรรทัดนี้เมื่อต้องการนำกลับ */
    '#btn-explore,#btn-explore-summary,#btn-breathing-instruction,#btn-breathing-summary{display:none!important}',

    'html,body{height:auto!important;min-height:100%!important;margin:0!important;padding:0!important;background:' + bg + '!important;color:#23395B!important;font-family:Mali,sans-serif!important;overflow-y:auto!important}',

    'body{display:block!important}',
    'html:fullscreen{background:' + bg + ';overflow-y:auto}',

    'body .app{box-sizing:border-box;display:flex!important;flex-direction:column!important;min-height: 540px!important;height:auto!important;width:100%;max-width:640px!important;margin:0 auto!important;padding:6px 10px 12px!important;background:none!important;border:0!important;box-shadow:none!important}',

    'body .screen{min-height:0%!important;height:auto!important;width:100%;margin:0!important;padding:0!important;background:none!important}',

    'body .screen:not(.active){display:none!important}',
    'body .screen.active{display:flex!important;flex-direction:column!important;justify-content:flex-start!important}',

    'body .btn-group{margin:10px 0 0!important;padding:0!important;gap:8px!important}',


    /* เต็มจอ: เนื้อหาอยู่กลางจอ */
    'html.gg-fs body .app{min-height:100vh!important;min-height:100dvh!important;max-width:760px!important}',
    'html.gg-fs body .screen.active{flex:1 0 auto!important;justify-content:center!important}',

    'body .app-header{margin:0!important;padding:4px 52px!important;min-height:44px;background:none!important;border:0!important;text-align:center}',
    'body .app-header h1{font-size:1.15rem!important;margin:0!important;color:#23395B!important;background:none!important;-webkit-text-fill-color:currentColor}',
    'body .app-header .subtitle,body .dna-combined-status,body .dna-toggle,body .version-badge{display:none!important}',
    'body .roc-who{margin:0!important;font-size:.7rem!important}',

    'body #screen-instruction>p:nth-of-type(n){color:#23395B!important;font-size:1.1rem!important;margin:4px 0!important;text-align:center}',
    'body .instruction-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px!important;width:100%;margin:6px 0!important}',
    'body .instruction-item{background:#fff!important;border:4px solid #1F8A45!important;border-radius:22px!important;padding:8px!important;margin:0!important;text-align:center}',
    'body .instruction-item.nogo{border-color:#D93A2B!important}',
    'body .instruction-item .emoji-big{display:block!important;width:100%}',
    'body .instruction-item .emoji-big img{display:block;width:100%!important;height:clamp(110px,24vh,240px)!important;max-width:none!important;max-height:none!important;object-fit:contain}',
    'html.gg-fs body .instruction-item .emoji-big img{height:clamp(140px,36vh,340px)!important}',
    'body .instruction-item .label,body .instruction-item .detail{color:#23395B!important;font-size:1.1rem!important}',

    'body .btn-primary{width:100%;min-height:56px;font-family:inherit!important;font-size:1.5rem!important;background:#FFC93C!important;color:#23395B!important;border:0!important;border-radius:999px!important;box-shadow:0 5px 0 #D99A00!important}',
    'body .btn-secondary{font-family:inherit!important;background:#fff!important;color:#23395B!important;border:2px solid #23395B!important;border-radius:999px!important}',

    'body #screen-game .game-area{display:flex!important;flex-direction:column!important;align-items:center!important;min-height:0!important;width:100%;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;text-align:center}',
    'body .trial-counter,body #game-status{color:#23395B!important}',
    'body #stimulus-container{box-sizing:border-box;display:flex!important;align-items:center;justify-content:center;width:clamp(220px,min(86vw,56vh),480px)!important;height:clamp(220px,min(86vw,56vh),480px)!important;max-width:100%!important;max-height:none!important;margin:8px auto!important;background-color:#fff!important;border:5px solid #FFC93C!important;border-radius:32px!important}',
    'body #stimulus-container img{width:92%!important;height:92%!important;max-width:none!important;max-height:none!important;object-fit:contain}',

    'body .summary-card{background:#fff!important;border:4px solid #FFC93C!important;border-radius:24px!important;margin:4px 0 0!important;padding:12px!important;text-align:center!important}',
    'body .summary-card h2,body .summary-card .message,body .level-done,body .feed-hint{color:#23395B!important;background:none!important;-webkit-text-fill-color:currentColor;text-align:center!important}',
    'body .summary-cat{width:min(60vw,240px)!important;height:min(60vw,240px)!important;margin:0 auto 8px!important;display:flex!important;align-items:center!important;justify-content:center!important}',
    'body .summary-cat svg{width:100%!important;height:100%!important;object-fit:contain!important}',
    'body .summary-stats{display:flex!important;gap:8px!important;justify-content:center!important;width:100%!important;margin:12px 0 0!important;align-items:stretch!important}',
    'body .stat-item{flex:1 1 0px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;padding:10px 4px!important;text-align:center!important;border-radius:16px!important;transition:transform 0.2s!important}',
    'body .summary-stats .stat-item:nth-child(1){border:3px solid #FFC93C!important;background:#FFFDF5!important}',
    'body .summary-stats .stat-item:nth-child(1) .number{color:#FF9F1C!important;font-weight:bold!important;font-size:1.8rem!important}',
    'body .summary-stats .stat-item:nth-child(1) .label{color:#8F5C00!important;font-weight:bold!important;font-size:0.82rem!important;margin-top:2px!important}',
    'body .summary-stats .stat-item:nth-child(2){border:3px solid #1F8A45!important;background:#F6FFF9!important}',
    'body .summary-stats .stat-item:nth-child(2) .number{color:#1F8A45!important;font-weight:bold!important;font-size:1.8rem!important}',
    'body .summary-stats .stat-item:nth-child(2) .label{color:#13542B!important;font-weight:bold!important;font-size:0.82rem!important;margin-top:2px!important}',
    'body .summary-stats .stat-item:nth-child(3){border:3px solid #D93A2B!important;background:#FFF6F5!important}',
    'body .summary-stats .stat-item:nth-child(3) .number{color:#D93A2B!important;font-weight:bold!important;font-size:1.8rem!important}',
    'body .summary-stats .stat-item:nth-child(3) .label{color:#8A1F15!important;font-weight:bold!important;font-size:0.82rem!important;margin-top:2px!important}',
    'body .stat-item .stat-sub{font-size:0.68rem!important;color:inherit!important;margin-top:4px!important;opacity:0.9!important;white-space:nowrap!important;letter-spacing:-0.2px!important;overflow:hidden!important;text-overflow:ellipsis!important;width:100%!important;text-align:center!important}',

    /* ปุ่มไอคอนมุมจอ */
    'body #roc-fs,body #gg-music{position:fixed;top:6px;z-index:10000;width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:50%;background-color:#fff;box-shadow:0 2px 6px rgba(35,57,91,.25);cursor:pointer}',
    'body #roc-fs{right:6px;font-size:0!important;background-image:' + IC_FULL + ';background-repeat:no-repeat;background-position:center;background-size:24px}',
    'html.gg-fs body #roc-fs{background-image:' + IC_EXIT + '}',
    'body #roc-fs[hidden]{display:none}',
    'body #gg-music{left:6px;font-size:22px}',

    /* เจดแจ้งข่าว */
    '#gg-say{position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;background:rgba(35,57,91,.55)}',
    '#gg-say img{width:min(46vw,200px);height:auto}',
    '#gg-say p{margin:0;max-width:420px;background:#fff;color:#23395B;border-radius:24px;padding:16px 20px;font-size:1.35rem;text-align:center}',
    '#gg-say button{max-width:320px}'
  ].join('\n');

  document.head.appendChild(style);

  /* ---------- เต็มจอ ---------- */
  function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function goFs() {
    var req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!req || isFs()) return;
    try { var p = req.call(root); if (p && p.catch) p.catch(function (e) { console.warn('[gonogo_ui]', e); }); }
    catch (e) { console.warn('[gonogo_ui]', e); }
  }
  function onFs() {
    root.classList.toggle('gg-fs', isFs());
    var b = $('#roc-fs');
    if (b) b.setAttribute('aria-label', isFs() ? 'ออกจากเต็มจอ' : 'เต็มจอ');

    // ล้างค่า Scroll Position บนทุกเลเยอร์ของหน้าตัวเอง ป้องกันบราวเซอร์เลื่อนหน้าจอค้างคากลางทางตอนย่อจอ (Scroll Restoration)
    window.scrollTo(0, 0);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;

    var resetScrollAndResize = function () {
      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
      window.dispatchEvent(new Event('resize'));
      askParentFit();   /* [1.2.0] ให้แม่ตั้งความสูง iframe ใหม่ (แทน postMessage {type:'resize'} เดิมที่แม่ไม่ได้ฟัง) */
    };

    // ยิงซ้ำหลายจังหวะ ครอบคลุมแอนิเมชันตอนย่อขนาดบราวเซอร์ของแท็บเล็ตและอุปกรณ์ทุกชนิด
    setTimeout(resetScrollAndResize, 50);
    setTimeout(resetScrollAndResize, 150);
    setTimeout(resetScrollAndResize, 350);
    setTimeout(resetScrollAndResize, 650);
  }
  /* ---------- [1.1.4] ตัววินิจฉัย: ทำงานเฉพาะ ?debug=1 (sessionStorage roc_debug) · อ่านค่าอย่างเดียว ไม่แก้อะไร ---------- */
  function diag(tag) {
    try {
      if (sessionStorage.getItem('roc_debug') !== '1') return;
      var log = (window.RocChildPlay && window.RocChildPlay.log) || function () {};
      var f = null; try { f = window.frameElement; } catch (e) {}
      var r = function (el) { if (!el) return 'null'; var b = el.getBoundingClientRect(); return Math.round(b.top) + '/' + Math.round(b.height); };
      var card = $('#screen-summary .summary-card');
      var cs = card ? getComputedStyle(card) : null;
      var act = document.querySelector('.screen.active');

      log('[fs ' + tag + '] inner=' + innerWidth + 'x' + innerHeight +
        ' iframe(style/rect)=' + (f ? (f.style.height + '/' + Math.round(f.getBoundingClientRect().height)) : 'none') +
        ' scrollY=' + Math.round(window.scrollY) + ' scrollH=' + root.scrollHeight +
        ' | top/h app=' + r($('.app')) + ' hdr=' + r($('.app-header')) + ' card=' + r(card) +
        ' | card ovf=' + (cs ? cs.overflow + ' shrink=' + cs.flexShrink + ' h=' + cs.height : '-') +
        ' | active=' + (act ? act.id : '-'));


    } catch (e) {}
  }
  document.addEventListener('fullscreenchange', function () {
    var st = isFs() ? 'IN' : 'OUT';
    [0, 200, 700, 1500].forEach(function (ms) { setTimeout(function () { diag(st + '+' + ms); }, ms); });
  });
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);

  /* ---------- เจดแจ้ง ---------- */
  function say(text, buttonText, next) {
    var old = $('#gg-say'); if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'gg-say';
    box.setAttribute('role', 'dialog');
    box.innerHTML = '<img alt="เจด" src="' + JADE + '"><p></p><button type="button" class="btn-primary"></button>';
    box.querySelector('p').textContent = text;
    var btn = box.querySelector('button');
    btn.textContent = buttonText;
    btn.addEventListener('click', function () {
      try { window.speechSynthesis.cancel(); } catch (e) {}
      box.remove();
      next();
    });
    document.body.appendChild(box);
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'th-TH';
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  var start = $('#btn-start-game');
  var ready = false;
  if (start) {
    /* ดักก่อนตัวเริ่มเกมของ runtime */
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('#btn-start-game')) return;
      goFs();
      if (PRACTICE_DAYS.indexOf(day) === -1 || ready) { ready = false; return; }
      e.stopPropagation();
      e.preventDefault();
      say('มาซ้อมกันก่อนนะ! รอบนี้ยังไม่นับคะแนน', 'มาซ้อมกัน', function () { ready = true; start.click(); });
    }, true);
  }

  var main = $('#btn-start-main');
  if (main) {
    var shown = false;
    new MutationObserver(function () {
      var visible = main.style.display !== 'none';
      if (visible && !shown) say('ซ้อมเสร็จแล้ว เก่งมาก! ต่อไปจะเริ่มเกมจริงแล้วนะ', 'เริ่มเกมจริง', function () { main.click(); });
      shown = visible;
    }).observe(main, { attributes: true, attributeFilter: ['style'] });
  }

  /* ---------- เพลง DNA: เปิดเป็นค่าเริ่มต้น + ปุ่มหยุด/เล่น ---------- */
  var box = $('#enableDna');
  if (box) {
    box.checked = true;
    var hasDna = typeof dnaReady !== 'undefined' && dnaReady;
    var music = document.createElement('button');
    music.id = 'gg-music';
    music.type = 'button';
    var paint = function () {
      var on = hasDna && box.checked;
      music.textContent = on ? '🔊' : '🔇';
      music.setAttribute('aria-label', !hasDna ? 'ยังไม่มีเพลง DNA' : on ? 'หยุดเพลง' : 'เล่นเพลง');
    };
    music.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!hasDna) return;
      box.checked = !box.checked;
      if (box.checked) startDNA(); else forceStopAllMusic();
      paint();
    });
    document.body.appendChild(music);
    paint();
  }
})();
