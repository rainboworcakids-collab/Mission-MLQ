/**
 * mascot_talk.js — ตัวละคร (mascot) ที่ขยับเฟรม พูด และลากได้ · ใช้ซ้ำได้ทุกตัว ทุก runtime
 *
 * FILE    : mlq-create/contents/gonogo/js/mascot_talk.js   (ไม่มี gonogo_ นำหน้า เพราะใช้ข้ามเกมได้)
 * VERSION : 1.0.0 · 2026-12-03
 * CHANGES : 1.0.0 — เขียนใหม่จาก gonogo_jade_talk.js ให้ไม่ผูกกับเจด · ไม่ได้ทดสอบกับอุปกรณ์/เสียงภาษาไทยจริง
 *                   · ตัวละครสร้างจากรายการ window.MASCOTS (ไม่ต้องเขียน HTML ตัวละคร/กล่องคำพูด/toast เอง) · มีได้หลายตัวในหน้าเดียว
 *                   · รูปกี่เฟรมก็ได้ (เดิมตายตัว 3 เฟรมด้วย CSS keyframes → เป็นตัวสลับเฟรมด้วย JS) · เปลี่ยนตัวละคร = เปลี่ยน frames
 *                   · animate: talk (ขยับตอนพูด) | auto (ขยับวนเอง) | click (คลิกแล้วขยับ) | off
 *                   · drag: off | free (ลากไปวางที่ไหนก็ได้) | read (ลากไปวางบนประโยคให้อ่าน — พฤติกรรมเดิมของเจด)
 *                   · ข้อความพูดอ่านจาก DAY_CONFIG[id] (เช่น DAY_CONFIG.jade) หรือใส่ใน lines ตรง ๆ · เสียง/สี/ตำแหน่งแยกต่อตัว
 *                   · ไม่มีในไฟล์นี้: มุกตอนท้ายของแมววัน 1 (แมวระเบิด/ตัวหนังสือหล่น) — วัน 1 ยังใช้สคริปต์เจดเดิมในไฟล์ของมัน
 *
 * ============================================================
 * 1) เริ่มใช้งาน (3 ขั้น)
 * ============================================================
 *   (1) ประกาศรายการตัวละครใน runtime  (ก่อนบรรทัดโหลดไฟล์นี้)
 *         <script>
 *         window.MASCOTS = [
 *           { id: 'jade', name: 'เจด',
 *             frames: ['img/jade_01.png', 'img/jade_02.png', 'img/jade_03.png'],   // กี่รูปก็ได้ (ขนาดเท่ากัน)
 *             animate: 'talk', speaks: true, autoIntro: true,
 *             hideOn: ['screen-game'] }
 *         ];
 *         </script>
 *   (2) โหลด gonogo_day_config.js ก่อน (ถ้าใช้ข้อความจาก DAY_CONFIG) แล้วโหลดไฟล์นี้
 *         <script src="js/mascot_talk.js?v=1.0.0"></script>
 *   (3) (ถ้าให้พูด) ใส่ข้อความใน gonogo_day_config.js:
 *         jade: { intro: 'สวัสดีจ้ะ ...', explain: ['ประโยค 1', 'ประโยค 2'] }      ← DAY_CONFIG.jade (ตาม id)
 *
 *   ไม่ต้องมี HTML ของตัวละครในหน้า — ไฟล์นี้สร้างให้เอง (ตัวละคร + กล่องคำพูด + toast + CSS)
 *   ถ้าต้องสร้างทีหลัง/ในโค้ด:  MascotTalk.create({ id: 'x', frames: [...] })
 *
 * ============================================================
 * 2) ตัวเลือกของแต่ละตัวละคร  (ใส่ใน object ใน window.MASCOTS)
 * ============================================================
 *   ตัวตน/รูป
 *     id            (จำเป็น) ชื่อเรียกในโค้ด ไม่ซ้ำกัน · ใช้หา DAY_CONFIG[id] ถ้าไม่ใส่ lines
 *     frames        (จำเป็น) รายการ URL รูป ≥ 1 รูป · ขนาดเท่ากัน · path เทียบกับหน้า runtime
 *     name          ชื่อที่โชว์บนกล่องคำพูด (ว่าง = ไม่โชว์ชื่อ)               เช่น 'เจด'
 *     size          ขนาดตัวละคร (ค่า CSS width)                               default 'clamp(100px, 20vw, 150px)'
 *     fallback      ข้อความ/อีโมจิที่โชว์ถ้ารูปทุกเฟรมโหลดไม่ได้               default ตัวแรกของ name หรือ '🙂'
 *
 *   การขยับเฟรม
 *     animate       'talk'  ขยับเฉพาะตอนกำลังพูด (default)
 *                   'auto'  ขยับวนตลอด (เหมาะกับตัวประกอบฉาก) · หยุดตอนซ่อนตัว
 *                   'click' ขยับเมื่อคลิก/แตะ (ดู clickPlay, loops)
 *                   'off'   ไม่ขยับ (โชว์ idleFrame)
 *     fps           เฟรมต่อวินาที เมื่อไม่ได้ตั้ง sequence                      default 6
 *     sequence      ลำดับเฟรม (เลข 0 = รูปแรกใน frames)
 *                     ไม่ใส่            = 0,1,2,... วนตามลำดับ
 *                     'pingpong'        = 0,1,2,1,0,1,2,...
 *                     [0,1,0,2]         = ตามลำดับที่กำหนด (ปากอ้า-ปิด)
 *                     [[2,80],[1,160]]  = [เลขเฟรม, มิลลิวินาทีที่ค้าง] ผสมกันได้
 *     idleFrame     เฟรมที่โชว์ตอนไม่ขยับ                                     default 0
 *     clickPlay     (animate:'click') 'once' เล่นครบ loops รอบแล้วหยุด | 'toggle' คลิกเริ่ม/หยุดวนเอง   default 'once'
 *     loops         (animate:'click', clickPlay:'once') จำนวนรอบต่อการคลิก      default 1
 *     respectReducedMotion  true = ถ้าผู้ใช้ตั้ง "ลดการเคลื่อนไหว" ในระบบ จะไม่ขยับ   default true
 *
 *   การลาก/คลิก
 *     drag          'off'   ลากไม่ได้ (default)
 *                   'free'  ลากไปวางที่ไหนก็ได้ ทั้งเมาส์และนิ้ว · แตะโดยไม่ลาก = คลิก
 *                   'read'  ลากไปวางบนประโยคเพื่อให้อ่านประโยคนั้น (ต้องตั้ง MascotTalk.settings.units · ดูข้อ 4)
 *     onClick       เมื่อคลิก/แตะ/กด Enter-Space:  'speak' | 'animate' | 'both' | 'none' | function(mascot)
 *                   default: speaks → 'speak' (ถ้า animate:'click' → 'both') · ไม่พูด → 'animate'
 *
 *   การพูด
 *     speaks        true = มีกล่องคำพูด + อ่านออกเสียง (Web Speech)            default true
 *     lines         { intro, explain[], explainGapMs, partGapMs, voice }  ถ้าไม่ใส่ จะอ่านจาก DAY_CONFIG[linesKey || id]
 *     linesKey      ชื่อคีย์ใน DAY_CONFIG ถ้าไม่ตรงกับ id
 *     autoIntro     true = เปิดหน้าแล้วพูด intro แล้วต่อด้วย explain เอง        default false  (เปิดได้ทีละตัวเท่านั้น)
 *                   (ถ้าเบราว์เซอร์ไม่ยอมให้มีเสียงก่อนแตะ จะโชว์ intro + 👆 รอแตะครั้งแรกแล้วพูด)
 *     introDelayMs  หน่วงก่อนพูด intro                                         default 700
 *     voice         { lang:'th-TH', enLang:'en-US', rate:0.9, pitch:1.1, name:'' }
 *                   name = ส่วนของชื่อเสียงที่อยากได้ (ถ้ามีในเครื่อง) · ปรับเสียงต่อตัวละครได้ เช่น ตัวทุ้ม pitch 0.8
 *     perScreen     พฤติกรรมตอนคลิกในแต่ละหน้าจอ (key = id ของ .screen ที่ active)
 *                     { 'screen-summary': { read: '#summary-message' } }   อ่านข้อความในจอ
 *                     { 'screen-summary': { say: 'เก่งมาก!' } }            พูดข้อความนี้
 *                     { 'screen-game': { explain: false } }                ไม่ทำอะไร
 *                   หน้าที่ไม่ได้ระบุ = พูด explain ซ้ำ (ถ้าไม่มี explain = พูด intro)
 *     bubble        false = ไม่โชว์กล่องคำพูด (ยังพูดออกเสียงได้)               default true
 *     theme         สีกล่องคำพูดต่อตัว { bg, border, text, name }  เช่น { bg:'#fdecea', border:'#e57373', name:'#b71c1c' }
 *
 *   ตำแหน่ง/การแสดง
 *     position      'bottom-right' (default) | 'bottom-left' | 'top-right' | 'top-left'
 *                   หรือ { x, y } / { right, bottom } เป็น px หรือ '%' หรือ 'center'  เช่น { x:'10%', y:'55%' }
 *     margin        ระยะห่างจากขอบจอ (px)                                       default 12
 *     zIndex        ลำดับซ้อน                                                  default 50 (กล่องคำพูด 58 · toast 60)
 *     showOn        ['screen-instruction', ...] โชว์เฉพาะตอนหน้าจอที่ active มี id อยู่ในรายการ
 *     hideOn        ['screen-game', ...] ซ่อนตอนหน้าจอเหล่านี้ active (ซ่อน = หยุดพูด/หยุดขยับด้วย)
 *                   (showOn/hideOn ใช้ได้เมื่อหน้ามี .screen · ถ้าไม่มี ตัวละครโชว์ตลอด)
 *     mount         selector ของ element ที่จะวางตัวละคร                         default 'body'
 *     ariaLabel     ข้อความอ่านให้ screen reader                                default ชื่อ + (ถ้าพูด) "— แตะเพื่อฟังอีกครั้ง"
 *     edgeZone / edgeSpeed   (drag:'read') ลากเข้าใกล้ขอบจอ edgeZone px หน้าจะเลื่อนตามด้วยความเร็ว edgeSpeed px/เฟรม   default 70 / 14
 *
 * ============================================================
 * 3) ตัวอย่าง
 * ============================================================
 *   // ตัวละครที่พูดและขยับปากตอนพูด (เหมือนเจดเดิม) — เฟรมสลับไม่เท่ากัน
 *   { id:'jade', name:'เจด', frames:[a,b,c], sequence:[[2,80],[1,160],[0,240]], animate:'talk',
 *     autoIntro:true, hideOn:['screen-game'], perScreen:{ 'screen-summary':{ read:'#summary-message' } } }
 *
 *   // ตัวประกอบฉาก 8 เฟรม ขยับวนเอง ลากไปวางได้ ไม่พูด
 *   { id:'bird', frames:[...8 รูป...], fps:8, animate:'auto', drag:'free', speaks:false,
 *     position:{ x:'12%', y:'30%' }, size:'90px' }
 *
 *   // ตัวละครคลิกแล้วกระโดด 1 รอบ (3 เฟรม) ไม่พูด
 *   { id:'garnet', frames:[...3 รูป...], sequence:[0,1,2,1,0], fps:10, animate:'click', loops:1, speaks:false,
 *     position:'bottom-left' }
 *
 *   // ตัวพูดเสียงทุ้ม กล่องคำพูดสีแดง
 *   { id:'lapis', name:'ลาพิส', frames:[...], voice:{ pitch:0.8, rate:0.85 },
 *     theme:{ bg:'#e8f0ff', border:'#6b8cff', name:'#2b4acb' }, lines:{ intro:'ฉันชื่อลาพิส' } }
 *
 * ============================================================
 * 4) ตั้งค่าทั้งหน้า  (window.MASCOT_SETTINGS หรือ MascotTalk.settings.xxx = ...  ก่อนสร้างตัวละคร)
 * ============================================================
 *   screenSelector  เลือกหน้าจอ        default '.screen'
 *   activeClass     class ของหน้าจอที่ active     default 'active'
 *   units           selector ของข้อความที่ให้ตัวละครอ่านได้เมื่อลากไปวาง (drag:'read') เช่น '.subtitle, #summary-message'
 *                   ว่าง = ไม่มีข้อความให้ลากไปวาง
 *   injectCss       false = ไม่ฉีด CSS ให้ (ต้องเขียน CSS เอง ตาม class ข้อ 6)    default true
 *   MascotTalk.texts.noSpeech / .noThai / .armHint  แก้ข้อความแจ้งเตือน
 *
 * ============================================================
 * 5) คำสั่งในโค้ด  (MascotTalk และ ตัวละครแต่ละตัว)
 * ============================================================
 *   MascotTalk.create(opts) → mascot      MascotTalk.get('jade')      MascotTalk.list()      MascotTalk.stopAll()
 *   mascot.say('ข้อความ')   พูดข้อความนี้ทันที         mascot.explain()  พูด explain ตั้งแต่ต้น
 *   mascot.replay()         ทำเหมือนคลิกหนึ่งครั้ง       mascot.stop()     หยุดพูด
 *   mascot.play(loops?)     เริ่มขยับ (ไม่ใส่ = วนไม่จบ)  mascot.pause()    หยุดขยับ
 *   mascot.show() / hide()  โชว์/ซ่อนเอง                 mascot.moveTo(x, y)  ย้ายไปที่ px
 *   mascot.destroy()        ลบตัวละครออกจากหน้า           mascot.el / mascot.bubbleEl  element จริง
 *
 * ============================================================
 * 6) class ที่ไฟล์นี้ใช้ (ถ้าจะแต่งสไตล์เอง)
 * ============================================================
 *   .mt-mascot (ตัวละคร · [data-drag] [data-id]) · .is-dragging · .is-talking · .mt-frame (+ .on = เฟรมที่โชว์)
 *   .mt-bubble (+ .show .below) · .mt-name · .mt-text · .mt-toast (+ .show) · .mt-s (+ .is-target .is-reading) · body.mt-dragging
 *
 * ============================================================
 * 7) ข้อจำกัดที่ควรรู้
 * ============================================================
 *   - ขยับปากตรงกับเสียงจริง (lip-sync) ทำไม่ได้: Web Speech ไม่บอกว่ากำลังออกเสียงอะไร (ภาษาไทยยิ่งไม่เสถียร)
 *     'talk' จึงขยับตามจังหวะ fps/sequence ตลอดช่วงที่พูด
 *   - เสียงพูดได้ทีละตัว: ตัวใหม่เริ่มพูด จะตัดตัวที่กำลังพูดอยู่
 *   - ทุกเฟรมของตัวละครเดียวกันควรขนาดเท่ากัน (รูปจะถูกย่อให้พอดีกรอบ ไม่ยืด)
 *   - เสียงภาษาไทยขึ้นกับอุปกรณ์ (ไม่มีเสียงไทย → toast เตือน)
 *   - เบราว์เซอร์ส่วนใหญ่ไม่ยอมให้พูดเองก่อนผู้ใช้แตะ → autoIntro จะรอแตะครั้งแรก
 */
(function () {
  'use strict';

  if (window.MascotTalk) { console.warn('[MascotTalk] ถูกโหลดซ้ำ — ข้าม'); return; }

  var VERSION = '1.0.0';
  var synth = window.speechSynthesis;
  var SSU = window.SpeechSynthesisUtterance;

  /* ---------- ค่าตั้งต้น ---------- */
  var settings = {
    screenSelector: '.screen',
    activeClass: 'active',
    units: '',
    injectCss: true
  };
  if (window.MASCOT_SETTINGS) Object.keys(window.MASCOT_SETTINGS).forEach(function (k) { settings[k] = window.MASCOT_SETTINGS[k]; });

  var texts = {
    noSpeech: '⚠️ เบราว์เซอร์นี้ไม่รองรับการอ่านออกเสียง',
    noThai: '⚠️ อุปกรณ์นี้อาจยังไม่มีเสียงภาษาไทย (ติดตั้งได้ในการตั้งค่าเสียงของอุปกรณ์)',
    armHint: '👆'
  };

  var DEFAULTS = {
    name: '', frames: [], size: 'clamp(100px, 20vw, 150px)', fallback: '',
    animate: 'talk', fps: 6, sequence: null, idleFrame: 0, clickPlay: 'once', loops: 1, respectReducedMotion: true,
    drag: 'off', onClick: null,
    speaks: true, lines: null, linesKey: null, autoIntro: false, introDelayMs: 700,
    voice: {}, perScreen: null, bubble: true, theme: {},
    position: 'bottom-right', margin: 12, zIndex: 50, showOn: null, hideOn: null, mount: 'body', ariaLabel: '',
    edgeZone: 70, edgeSpeed: 14
  };
  var VOICE_DEFAULTS = { lang: 'th-TH', enLang: 'en-US', rate: 0.9, pitch: 1.1, name: '' };

  /* ---------- สถานะร่วม (เสียงพูดได้ทีละตัว) ---------- */
  var speech = { token: 0, current: null, warnedNoThai: false };
  var instances = {};
  var order = [];

  /* ---------- CSS ---------- */
  var CSS = [
    'body.mt-dragging { user-select: none; -webkit-user-select: none; cursor: grabbing; }',
    '.mt-s { transition: background .15s ease, box-shadow .15s ease; border-radius: 8px; }',
    '.mt-s.is-target  { background: rgba(250, 204, 21, .30) !important; box-shadow: 0 0 0 3px rgba(250, 204, 21, .9); }',
    '.mt-s.is-reading { background: rgba(56, 189, 248, .28) !important; box-shadow: 0 0 0 3px rgba(56, 189, 248, .9); }',
    '.mt-mascot { position: fixed; left: 0; top: 0; width: var(--mt-size, 120px); height: var(--mt-size, 120px); z-index: var(--mt-z, 50);',
    '  cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; outline: none;',
    '  transition: transform .15s ease, left .45s cubic-bezier(.2,.8,.2,1), top .45s cubic-bezier(.2,.8,.2,1); }',
    '.mt-mascot[data-drag="free"], .mt-mascot[data-drag="read"] { touch-action: none; }',
    '.mt-mascot[data-click="none"] { cursor: default; }',
    '.mt-mascot[data-drag="free"] { cursor: grab; }',
    '.mt-mascot:focus-visible { outline: 3px solid #fde68a; outline-offset: 4px; border-radius: 24px; }',
    '.mt-mascot.is-dragging { cursor: grabbing; transform: scale(1.07); transition: none; }',
    '.mt-frame { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; user-select: none; pointer-events: none;',
    '  opacity: 0; filter: drop-shadow(0 14px 16px rgba(0, 0, 0, .5)); }',
    '.mt-frame.on { opacity: 1; }',
    '.mt-fallback { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: calc(var(--mt-size, 120px) * .6); }',
    '.mt-bubble { position: fixed; left: 0; top: 0; z-index: 58; max-width: min(300px, calc(100vw - 16px)); padding: 10px 14px;',
    '  background: var(--mt-bg, #fffbea); color: var(--mt-text, #3a2f1c); border: 2px solid var(--mt-border, #f6c453); border-radius: 18px;',
    '  box-shadow: 0 8px 20px rgba(0,0,0,.35); font-size: 1.1rem; line-height: 1.5; font-weight: 600; pointer-events: none;',
    '  opacity: 0; transform: scale(.92); transform-origin: var(--tail-x, 50%) 100%; transition: opacity .2s ease, transform .2s ease; }',
    '.mt-bubble.show { opacity: 1; transform: scale(1); }',
    '.mt-bubble::after { content: ""; position: absolute; left: var(--tail-x, 50%); bottom: -9px; margin-left: -8px; width: 14px; height: 14px;',
    '  background: var(--mt-bg, #fffbea); border-right: 2px solid var(--mt-border, #f6c453); border-bottom: 2px solid var(--mt-border, #f6c453); transform: rotate(45deg); }',
    '.mt-bubble.below { transform-origin: var(--tail-x, 50%) 0; }',
    '.mt-bubble.below::after { bottom: auto; top: -9px; border: 0; border-left: 2px solid var(--mt-border, #f6c453); border-top: 2px solid var(--mt-border, #f6c453); }',
    '.mt-bubble .mt-name { display: block; font-size: .8rem; color: var(--mt-name, #b7791f); margin-bottom: 2px; }',
    '.mt-toast { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%) translateY(20px); max-width: min(92vw, 520px); padding: 10px 16px;',
    '  border-radius: 999px; background: rgba(15, 23, 42, .95); border: 1px solid rgba(253, 230, 138, .6); color: #fde68a; font-size: 1.05rem;',
    '  text-align: center; opacity: 0; pointer-events: none; transition: opacity .25s ease, transform .25s ease; z-index: 60; }',
    '.mt-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }'
  ].join('\n');
  var cssInjected = false;
  function injectCss() {
    if (cssInjected || !settings.injectCss) return;
    cssInjected = true;
    var st = document.createElement('style');
    st.id = 'mt-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- ฟังก์ชันช่วย ---------- */
  var toastEl = null, toastTimer = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'mt-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  function activeScreenId() {
    try {
      var a = document.querySelector(settings.screenSelector + '.' + settings.activeClass);
      return a ? (a.id || '') : '';
    } catch (e) { return ''; }
  }

  function pickVoice(lang, nameHint) {
    var voices = (synth && synth.getVoices && synth.getVoices()) || [];
    var norm = lang.toLowerCase().replace('_', '-');
    var exact = voices.filter(function (v) { return (v.lang || '').toLowerCase().replace('_', '-') === norm; });
    var base = norm.split('-')[0];
    var loose = voices.filter(function (v) { return (v.lang || '').toLowerCase().replace('_', '-').split('-')[0] === base; });
    var pool = exact.length ? exact : loose;
    if (nameHint) {
      var h = String(nameHint).toLowerCase();
      var named = pool.filter(function (v) { return (v.name || '').toLowerCase().indexOf(h) >= 0; });
      if (named.length) return named[0];
    }
    return pool.length ? pool[0] : null;
  }

  /* ไม้ยมก ๆ → ให้อ่านซ้ำคำหน้า (เสียงพูดจะไม่อ่านว่า "ไม้ยมก") */
  function expandYamok(t) {
    if (t.indexOf('ๆ') < 0) return t;
    if (window.Intl && Intl.Segmenter) {
      try {
        var segs = Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(t));
        var out = [], last = '';
        segs.forEach(function (g) {
          var w = g.segment;
          if (w.trim() === 'ๆ') { if (last) { out.push(' ' + last + ' '); } }
          else if (w.replace(/ๆ/g, '') !== w) {
            var base = w.replace(/ๆ/g, '');
            out.push(base + ' ' + base + ' '); last = base;
          } else { out.push(w); if (g.isWordLike) last = w; }
        });
        return out.join('').replace(/\s+/g, ' ').trim();
      } catch (e) {}
    }
    return t.replace(/(\S+?)\s*ๆ/g, '$1 $1');
  }

  /* ---------- ข้อความที่ให้ลากไปวางอ่านได้ (drag:'read') ---------- */
  var unitsWatching = false;
  function markUnits() {
    if (!settings.units) return;
    try { document.querySelectorAll(settings.units).forEach(function (el) { el.classList.add('mt-s'); }); } catch (e) {}
  }
  function ensureUnits() {
    if (unitsWatching || !settings.units) return;
    unitsWatching = true;
    markUnits();
    var t = 0;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = 0; markUnits(); }, 120);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  var NUDGES = [0, -10, 10, -20, 20];
  function sentenceAt(x, y) {
    for (var i = 0; i < NUDGES.length; i++) {
      var els = document.elementsFromPoint(x, y + NUDGES[i]);
      for (var j = 0; j < els.length; j++) {
        var s = els[j].closest && els[j].closest('.mt-s');
        if (s) return s;
      }
    }
    return null;
  }

  /* ---------- ตามดูการเปลี่ยนหน้าจอ (.screen.active) ---------- */
  var screenWatchStarted = false;
  function watchScreens() {
    if (screenWatchStarted) return;
    var els = [];
    try { els = document.querySelectorAll(settings.screenSelector); } catch (e) {}
    if (!els.length) return;
    screenWatchStarted = true;
    var mo = new MutationObserver(function () {
      order.forEach(function (id) { instances[id]._syncVisibility(); });
    });
    Array.prototype.forEach.call(els, function (el) { mo.observe(el, { attributes: true, attributeFilter: ['class'] }); });
  }

  function stopSpeech() {
    speech.token++;
    if (synth) synth.cancel();
    if (speech.current) { var c = speech.current; speech.current = null; c._halt(); }
  }

  /* ============================================================
     สร้างตัวละคร
     ============================================================ */
  function create(userOpts) {
    var o = Object.assign({}, DEFAULTS, userOpts || {});
    if (!o.id) throw new Error('[MascotTalk] ต้องมี id');
    if (instances[o.id]) throw new Error('[MascotTalk] id ซ้ำ: ' + o.id);
    if (!Array.isArray(o.frames) || !o.frames.length) throw new Error('[MascotTalk] "' + o.id + '" ต้องมี frames อย่างน้อย 1 รูป');
    if (!document.body) throw new Error('[MascotTalk] เรียกก่อน <body> พร้อม');
    injectCss();
    watchScreens();

    /* ข้อความพูด: lines > DAY_CONFIG[linesKey || id] */
    var cfg = window.DAY_CONFIG || {};
    var lines = o.lines || cfg[o.linesKey || o.id] || {};
    var voice = Object.assign({}, VOICE_DEFAULTS, o.voice || {}, lines.voice || {});
    var INTRO = lines.intro || '';
    var EXPLAIN = Array.isArray(lines.explain) ? lines.explain : [];
    var EXPLAIN_GAP = lines.explainGapMs || 2000, PART_GAP = lines.partGapMs || 500;
    if (o.speaks && !INTRO && !EXPLAIN.length && !o.perScreen) {
      console.warn('[MascotTalk] "' + o.id + '" speaks แต่ไม่พบข้อความ (lines หรือ DAY_CONFIG.' + (o.linesKey || o.id) + ') — ใช้ say() พูดเองได้');
    }

    /* ---------- DOM ---------- */
    var el = document.createElement('div');
    el.className = 'mt-mascot';
    el.id = 'mt-' + o.id;
    el.setAttribute('data-id', o.id);
    el.setAttribute('data-drag', o.drag);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.style.setProperty('--mt-size', o.size);
    el.style.setProperty('--mt-z', String(o.zIndex));
    el.setAttribute('aria-label', o.ariaLabel || ((o.name || o.id) + (o.speaks ? ' — แตะเพื่อฟังอีกครั้ง' : '')));

    var clickMode = o.onClick || (o.speaks ? (o.animate === 'click' ? 'both' : 'speak') : 'animate');
    el.setAttribute('data-click', typeof clickMode === 'function' ? 'fn' : clickMode);

    var imgs = [], broken = {}, fallbackEl = null;
    o.frames.forEach(function (src, i) {
      var im = document.createElement('img');
      im.className = 'mt-frame';
      im.alt = '';
      im.setAttribute('aria-hidden', 'true');
      im.draggable = false;
      im.onerror = function () {
        broken[i] = true; im.style.display = 'none';
        console.warn('[MascotTalk] โหลดรูปไม่ได้ (' + o.id + ' frame ' + i + '): ' + src);
        rebuildSeq();
        if (Object.keys(broken).length >= o.frames.length && !fallbackEl) {
          fallbackEl = document.createElement('span');
          fallbackEl.className = 'mt-fallback';
          fallbackEl.textContent = o.fallback || (o.name ? o.name.charAt(0) : '🙂');
          el.appendChild(fallbackEl);
        }
      };
      im.src = src;
      el.appendChild(im);
      imgs.push(im);
    });

    var bubble = null, bubbleText = null;
    if (o.bubble && o.speaks) {
      bubble = document.createElement('div');
      bubble.className = 'mt-bubble';
      bubble.setAttribute('role', 'status');
      bubble.setAttribute('aria-live', 'polite');
      var t = o.theme || {};
      if (t.bg) bubble.style.setProperty('--mt-bg', t.bg);
      if (t.border) bubble.style.setProperty('--mt-border', t.border);
      if (t.text) bubble.style.setProperty('--mt-text', t.text);
      if (t.name) bubble.style.setProperty('--mt-name', t.name);
      if (o.name) {
        var nm = document.createElement('span');
        nm.className = 'mt-name';
        nm.textContent = o.name;
        bubble.appendChild(nm);
      }
      bubbleText = document.createElement('span');
      bubbleText.className = 'mt-text';
      bubble.appendChild(bubbleText);
    }
    var mount = document.querySelector(o.mount) || document.body;
    mount.appendChild(el);
    if (bubble) document.body.appendChild(bubble);

    /* ---------- การขยับเฟรม ---------- */
    var fullSeq = [], seq = [], si = 0, animTimer = 0, loopsLeft = 0, togglePlaying = false;
    (function buildFull() {
      var n = o.frames.length, step = Math.round(1000 / Math.max(1, o.fps)), s = o.sequence, i;
      if (s === 'pingpong') {
        for (i = 0; i < n; i++) fullSeq.push({ f: i, ms: step });
        for (i = n - 2; i > 0; i--) fullSeq.push({ f: i, ms: step });
      } else if (Array.isArray(s) && s.length) {
        s.forEach(function (e) {
          if (Array.isArray(e)) fullSeq.push({ f: e[0], ms: e[1] || step });
          else fullSeq.push({ f: e, ms: step });
        });
      } else {
        for (i = 0; i < n; i++) fullSeq.push({ f: i, ms: step });
      }
      fullSeq = fullSeq.filter(function (e) { return e.f >= 0 && e.f < n; });
    })();
    function rebuildSeq() { seq = fullSeq.filter(function (e) { return !broken[e.f]; }); }
    rebuildSeq();

    var idle = Math.max(0, Math.min(o.frames.length - 1, o.idleFrame | 0));
    function showFrame(f) { imgs.forEach(function (im, i) { im.classList.toggle('on', i === f); }); }
    showFrame(idle);

    function reduced() {
      return o.respectReducedMotion && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    var hiddenNow = false;
    function tick() {
      if (!seq.length) { stopAnim(); return; }
      var st = seq[si % seq.length];
      showFrame(st.f);
      animTimer = setTimeout(function () {
        si++;
        if (si >= seq.length) {
          si = 0;
          if (loopsLeft !== Infinity) { loopsLeft--; if (loopsLeft <= 0) { stopAnim(); return; } }
        }
        tick();
      }, st.ms);
    }
    function startAnim(loops) {
      if (reduced() || hiddenNow || seq.length < 2) return;
      clearTimeout(animTimer);
      loopsLeft = (loops == null) ? Infinity : loops;
      si = 0;
      tick();
    }
    function stopAnim() {
      clearTimeout(animTimer); animTimer = 0;
      showFrame(idle);
    }
    function animOnClick() {
      if (o.animate !== 'click') return;
      if (o.clickPlay === 'toggle') {
        togglePlaying = !togglePlaying;
        if (togglePlaying) startAnim(Infinity); else stopAnim();
      } else {
        startAnim(Math.max(1, o.loops | 0));
      }
    }

    /* ---------- กล่องคำพูด ---------- */
    var bubbleBelow = null, bubbleHideT = 0, bubbleRaf = 0;
    function layoutBubble() {
      if (!bubble || !bubble.classList.contains('show')) return;
      var r = el.getBoundingClientRect();
      var vw = window.innerWidth;
      var bw = bubble.offsetWidth, bh = bubble.offsetHeight;
      var left = Math.max(8, Math.min(vw - bw - 8, r.left + r.width / 2 - bw / 2));
      var below = bubbleBelow !== null ? bubbleBelow : (r.top < bh + 16);
      bubble.classList.toggle('below', below);
      bubble.style.left = left + 'px';
      bubble.style.top = (below ? r.bottom + 6 : r.top - bh - 6) + 'px';
      bubble.style.setProperty('--tail-x', Math.max(18, Math.min(bw - 18, r.left + r.width / 2 - left)) + 'px');
    }
    function bubbleLoop() {
      layoutBubble();
      bubbleRaf = (bubble && bubble.classList.contains('show')) ? requestAnimationFrame(bubbleLoop) : 0;
    }
    function showBubble(text) {
      if (!bubble) return;
      clearTimeout(bubbleHideT);
      bubbleText.textContent = text;
      bubble.classList.add('show');
      layoutBubble();
      if (!bubbleRaf) bubbleRaf = requestAnimationFrame(bubbleLoop);
    }
    function hideBubble() {
      clearTimeout(bubbleHideT);
      if (bubble) bubble.classList.remove('show');
      bubbleBelow = null;
    }
    function hideBubbleSoon() {
      clearTimeout(bubbleHideT);
      bubbleHideT = setTimeout(hideBubble, 3500);
    }

    /* ---------- อ่านออกเสียง ---------- */
    var currentEl = null, nextFn = null, nextFnGap = 0, introPending = false, introArmed = false;

    function endTalk(keepBubble) {
      if (currentEl) currentEl.classList.remove('is-reading');
      currentEl = null;
      el.classList.remove('is-talking');
      if (o.animate === 'talk') stopAnim();
      if (!keepBubble) hideBubbleSoon();
    }
    /* เรียกจาก stopSpeech() เมื่อมีตัวอื่นเริ่มพูดหรือสั่งหยุด */
    function halt() {
      nextFn = null;
      endTalk(true);
      hideBubble();
    }

    function speak(target, overrideText, isIntro) {
      if (!o.speaks) return;
      if (!synth || !SSU) { toast(texts.noSpeech); return; }
      var text = (overrideText || (target && target.textContent) || '')
        .replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u2705\u274c]/gu, '').replace(/\s+/g, ' ').trim();
      if (!text) return;

      if (!isIntro) { introPending = false; disarmIntro(); }
      stopSpeech();                          // หยุดของเดิม (ทุกตัว) แล้วเริ่มประโยคนี้ใหม่จากต้นประโยคเสมอ
      speech.current = self;
      var mine = speech.token;
      currentEl = target || null;
      if (target) target.classList.add('is-reading');
      el.classList.add('is-talking');
      if (o.animate === 'talk') startAnim(Infinity);
      bubbleBelow = null;
      showBubble(text);

      var lang = /[\u0E00-\u0E7F]/.test(text) ? voice.lang : voice.enLang;
      setTimeout(function () {               // เว้นสั้น ๆ หลัง cancel() ให้เบราว์เซอร์พร้อมก่อน
        if (mine !== speech.token) return;
        var u = new SSU(expandYamok(text));
        u.lang = lang;
        u.rate = voice.rate;
        u.pitch = voice.pitch;
        var v = pickVoice(lang, voice.name);
        if (v) u.voice = v;
        else if (lang === voice.lang && !speech.warnedNoThai) {
          speech.warnedNoThai = true;
          toast(texts.noThai);
        }
        u.onend = function () {
          if (mine !== speech.token) return;
          introPending = false;
          var f = nextFn, gap = nextFnGap;
          nextFn = null;
          endTalk(!!f);
          if (f) setTimeout(function () { if (speech.token === mine && !hiddenNow) f(); }, gap);
        };
        u.onerror = function (ev) {
          if (mine !== speech.token) return;
          if (introPending && ev && ev.error === 'not-allowed') {   // เบราว์เซอร์ยังไม่อนุญาตให้พูดเอง → รอแตะครั้งแรก
            currentEl = null; el.classList.remove('is-talking');
            if (o.animate === 'talk') stopAnim();
            armIntro();
            return;
          }
          endTalk();
        };
        synth.speak(u);
      }, 60);
    }

    function sayParts(parts, i) {
      if (i >= parts.length) return;
      speak(null, parts[i]);
      nextFn = function () { sayParts(parts, i + 1); };
      nextFnGap = PART_GAP;
    }
    function explain() {
      var parts = EXPLAIN.length ? EXPLAIN : (INTRO ? [INTRO] : []);
      if (!parts.length) return;
      stopSpeech();
      introPending = false; disarmIntro();
      sayParts(parts, 0);
    }

    /* ---------- แนะนำตัวอัตโนมัติ ---------- */
    function startIntroFlow() {
      speak(null, INTRO, true);
      nextFn = function () { sayParts(EXPLAIN, 0); }; nextFnGap = EXPLAIN_GAP;
    }
    function onFirstGesture() {
      if (!introPending) return disarmIntro();
      disarmIntro();
      startIntroFlow();                      // ต้องมีการแตะก่อน เบราว์เซอร์จึงอนุญาตให้มีเสียง
    }
    function armIntro() {
      showBubble(INTRO + '  ' + texts.armHint);
      if (introArmed) return;
      introArmed = true;
      document.addEventListener('pointerdown', onFirstGesture, true);
      document.addEventListener('keydown', onFirstGesture, true);
    }
    function disarmIntro() {
      if (!introArmed) return;
      introArmed = false;
      document.removeEventListener('pointerdown', onFirstGesture, true);
      document.removeEventListener('keydown', onFirstGesture, true);
    }

    /* ---------- ตำแหน่ง ---------- */
    var userMoved = false;
    function size() { return el.getBoundingClientRect().width; }
    function clampPos(x, y) {
      var s = size();
      return {
        x: Math.max(0, Math.min(window.innerWidth - s, x)),
        y: Math.max(0, Math.min(window.innerHeight - s, y))
      };
    }
    function placeAt(x, y) {
      var p = clampPos(x, y);
      el.style.left = p.x + 'px';
      el.style.top = p.y + 'px';
    }
    function unit(v, total, s) {
      if (v === 'center') return (total - s) / 2;
      if (typeof v === 'string' && /%$/.test(v)) return total * parseFloat(v) / 100;
      return Number(v) || 0;
    }
    function placeInitial() {
      var s = size(), W = window.innerWidth, H = window.innerHeight, m = o.margin, p = o.position, x, y;
      if (typeof p === 'string') {
        var parts = p.split('-');
        y = parts[0] === 'top' ? m : H - s - m;
        x = parts[1] === 'left' ? m : W - s - m;
      } else {
        p = p || {};
        x = (p.right != null) ? W - s - unit(p.right, W, s) : unit(p.x != null ? p.x : W - s - m, W, s);
        y = (p.bottom != null) ? H - s - unit(p.bottom, H, s) : unit(p.y != null ? p.y : H - s - m, H, s);
      }
      placeAt(x, y);
    }
    placeInitial();
    window.addEventListener('resize', onResize);
    function onResize() {
      if (hiddenNow) return;
      if (userMoved) { var r = el.getBoundingClientRect(); placeAt(r.left, r.top); }
      else placeInitial();
    }

    /* ---------- ซ่อน/แสดงตามหน้าจอ ---------- */
    function syncVisibility() {
      var sid = activeScreenId(), hide = false;
      if (sid) {
        if (o.showOn && o.showOn.indexOf(sid) < 0) hide = true;
        if (o.hideOn && o.hideOn.indexOf(sid) >= 0) hide = true;
      }
      setHidden(hide);
    }
    function setHidden(hide) {
      if (hide === hiddenNow) return;
      hiddenNow = hide;
      el.style.display = hide ? 'none' : '';
      if (hide) {
        if (speech.current === self) stopSpeech();
        introPending = false; disarmIntro();
        clearTimeout(animTimer); animTimer = 0; showFrame(idle);
        hideBubble();
      } else {
        if (userMoved) { var r = el.getBoundingClientRect(); placeAt(r.left, r.top); } else placeInitial();
        if (o.animate === 'auto' || (o.animate === 'click' && o.clickPlay === 'toggle' && togglePlaying)) startAnim(Infinity);
      }
    }

    /* ---------- หลบให้พ้นประโยคที่กำลังอ่าน (drag:'read') ---------- */
    function rectsOf(node) {
      return Array.prototype.map.call(node.getClientRects(), function (r) {
        return { l: r.left - 10, t: r.top - 8, r: r.right + 10, b: r.bottom + 8 };
      });
    }
    function overlapArea(a, b) {
      var w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      var h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      return (w > 0 && h > 0) ? w * h : 0;
    }
    function moveAwayFrom(node) {
      if (!node || drag) return;
      var s = size(), vw = window.innerWidth, vh = window.innerHeight;
      var mine = rectsOf(node);
      if (!mine.length) return;
      var cx = 0, cy = 0;
      mine.forEach(function (r) { cx += (r.l + r.r) / 2; cy += (r.t + r.b) / 2; });
      cx /= mine.length; cy /= mine.length;
      var others = [];
      document.querySelectorAll('.mt-s').forEach(function (n) {
        if (n === node) return;
        rectsOf(n).forEach(function (r) { if (r.b > 0 && r.t < vh) others.push(r); });
      });
      var showing = !!(bubble && bubble.classList.contains('show'));
      var bw = showing ? bubble.offsetWidth : 0, bh = showing ? bubble.offsetHeight : 0;
      function cost(boxes) {
        var cover = 0;
        for (var k = 0; k < boxes.length; k++) {
          for (var i = 0; i < mine.length; i++) if (overlapArea(boxes[k], mine[i]) > 0) return -1;
          for (var j = 0; j < others.length; j++) cover += overlapArea(boxes[k], others[j]);
        }
        return cover;
      }
      var best = null, step = 16;
      for (var y = 0; y <= vh - s; y += step) {
        for (var x = 0; x <= vw - s; x += step) {
          var jb = { l: x, t: y, r: x + s, b: y + s };
          var d = Math.hypot(x + s / 2 - cx, y + s / 2 - cy);
          var opts = showing ? [false, true] : [null];
          for (var q = 0; q < opts.length; q++) {
            var boxes = [jb], below = opts[q];
            if (showing) {
              var bl = Math.max(8, Math.min(vw - bw - 8, x + s / 2 - bw / 2));
              var bt = below ? y + s + 6 : y - bh - 6;
              if (bt < 0 || bt + bh > vh) continue;
              boxes.push({ l: bl, t: bt, r: bl + bw, b: bt + bh });
            }
            var c = cost(boxes);
            if (c < 0) continue;
            var score = d + c * 0.01;
            if (!best || score < best.score) best = { x: x, y: y, score: score, below: below };
          }
        }
      }
      if (best) { bubbleBelow = best.below; placeAt(best.x, best.y); userMoved = true; layoutBubble(); }
    }
    var scrollT = 0;
    function onScroll() {
      if (o.drag !== 'read' || !currentEl || scrollT) return;
      scrollT = setTimeout(function () { scrollT = 0; moveAwayFrom(currentEl); }, 150);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    /* ---------- คลิก ---------- */
    function speakGuide() {
      var sid = activeScreenId(), ps = o.perScreen && sid && o.perScreen[sid];
      if (ps) {
        if (ps.say) { speak(null, ps.say); return; }
        if (ps.read) {
          var n = document.querySelector(ps.read), tx = n && n.textContent;
          if (tx && tx.trim()) speak(null, tx);
          return;
        }
        if (ps.explain === false) return;
      }
      explain();
    }
    function clickAction() {
      if (typeof clickMode === 'function') { try { clickMode(self); } catch (e) { console.error(e); } return; }
      if (clickMode === 'none') return;
      if (clickMode === 'speak' || clickMode === 'both') speakGuide();
      if (clickMode === 'animate' || clickMode === 'both') animOnClick();
    }

    /* ---------- ลาก ---------- */
    var drag = null, targetEl = null, raf = 0;
    function setTarget(n) {
      if (n === targetEl) return;
      if (targetEl) targetEl.classList.remove('is-target');
      targetEl = n;
      if (targetEl) targetEl.classList.add('is-target');
    }
    function updateTarget() { if (drag && o.drag === 'read') setTarget(sentenceAt(drag.x, drag.y)); }
    function edgeScrollLoop() {
      if (!drag) { raf = 0; return; }
      var dy = 0;
      if (drag.y < o.edgeZone) dy = -o.edgeSpeed;
      else if (drag.y > window.innerHeight - o.edgeZone) dy = o.edgeSpeed;
      if (dy) { window.scrollBy(0, dy); updateTarget(); }
      raf = requestAnimationFrame(edgeScrollLoop);
    }
    function dragVisualsOn() {
      el.classList.add('is-dragging');
      document.body.classList.add('mt-dragging');
    }
    function dragVisualsOff() {
      el.classList.remove('is-dragging');
      document.body.classList.remove('mt-dragging');
    }

    if (o.drag === 'off') {
      el.addEventListener('click', clickAction);
    } else {
      if (o.drag === 'read') ensureUnits();
      el.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
        var r = el.getBoundingClientRect();
        drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
        if (o.drag === 'read') {
          stopSpeech();                         // เริ่มลาก = หยุดอ่านของเดิม
          dragVisualsOn();
          if (!raf) raf = requestAnimationFrame(edgeScrollLoop);
          updateTarget();
        }
      });
      el.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        drag.x = e.clientX; drag.y = e.clientY;
        if (!drag.moved && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 6) {
          drag.moved = true;
          if (o.drag === 'free') dragVisualsOn();
        }
        if (drag.moved) {
          userMoved = true;
          placeAt(drag.x - drag.dx, drag.y - drag.dy);
          updateTarget();
        }
      });
      var finish = function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag, up = e.type === 'pointerup';
        var target = (up && d.moved && o.drag === 'read') ? sentenceAt(e.clientX, e.clientY) : null;
        drag = null;
        setTarget(null);
        dragVisualsOff();
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
        if (!up) return;
        if (!d.moved) { clickAction(); return; }          // แตะโดยไม่ลาก = คลิก
        if (target) { speak(target); moveAwayFrom(target); }   // วางบนประโยค → อ่านตั้งแต่ต้น แล้วเดินหลบให้เห็นตัวอักษร
      };
      el.addEventListener('pointerup', finish);
      el.addEventListener('pointercancel', finish);
    }

    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clickAction(); return; }
      if (o.drag === 'off') return;
      var step = e.shiftKey ? 72 : 24, r = el.getBoundingClientRect(), moved = true;
      if (e.key === 'ArrowLeft') placeAt(r.left - step, r.top);
      else if (e.key === 'ArrowRight') placeAt(r.left + step, r.top);
      else if (e.key === 'ArrowUp') placeAt(r.left, r.top - step);
      else if (e.key === 'ArrowDown') placeAt(r.left, r.top + step);
      else moved = false;
      if (moved) { e.preventDefault(); userMoved = true; if (o.drag === 'read') stopSpeech(); }
    });

    /* ---------- ตัวละคร (public) ---------- */
    var self = {
      id: o.id,
      el: el,
      bubbleEl: bubble,
      options: o,
      say: function (text) { speak(null, text); },
      explain: explain,
      replay: clickAction,
      stop: function () { if (speech.current === self) stopSpeech(); else halt(); },
      play: function (loops) { startAnim(loops); },
      pause: stopAnim,
      show: function () { setHidden(false); },
      hide: function () { setHidden(true); },
      moveTo: function (x, y) { userMoved = true; placeAt(x, y); },
      destroy: function () {
        if (speech.current === self) stopSpeech();
        clearTimeout(animTimer); disarmIntro();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('scroll', onScroll);
        if (el.parentNode) el.parentNode.removeChild(el);
        if (bubble && bubble.parentNode) bubble.parentNode.removeChild(bubble);
        delete instances[o.id];
        order.splice(order.indexOf(o.id), 1);
      },
      _halt: halt,
      _syncVisibility: syncVisibility
    };

    instances[o.id] = self;
    order.push(o.id);
    syncVisibility();
    if (!hiddenNow && o.animate === 'auto') startAnim(Infinity);
    if (o.autoIntro && o.speaks && INTRO) {
      setTimeout(function () {
        if (hiddenNow || !instances[o.id]) return;
        introPending = true;
        startIntroFlow();
      }, o.introDelayMs);
    }
    window.addEventListener('beforeunload', function () { if (synth) synth.cancel(); });
    return self;
  }

  /* ---------- API ---------- */
  window.MascotTalk = {
    version: VERSION,
    settings: settings,
    texts: texts,
    create: create,
    get: function (id) { return instances[id] || null; },
    list: function () { return order.map(function (id) { return instances[id]; }); },
    stopAll: stopSpeech
  };

  /* ---------- สร้างจาก window.MASCOTS อัตโนมัติ ---------- */
  function init() {
    var list = window.MASCOTS;
    if (!Array.isArray(list)) return;
    list.forEach(function (m) {
      try { create(m); } catch (err) { console.error('[MascotTalk] สร้างตัวละครไม่ได้:', err.message || err); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
