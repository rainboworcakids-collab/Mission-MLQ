/**
 * gonogo_ui.js — หน้าตา-จัดจอ · เจดแจ้งตอนซ้อม · ปุ่มไอคอนเพลง/เต็มจอ
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_ui.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.6.0 · 2026-12-29 · รอบซ้อมอ่านจาก Edge (GONOGO_LEVEL.practice)
 * CHANGES : 1.5.0 — ยุบรวมโครงสร้าง gonogo_dna.js เข้ากับ gonogo_ui.js อย่างถาวร
 *                   · ควบแน่นการสร้างปุ่มเพลง #gg-music และตัวควบคุมเล่น/หยุดเพลง DNA ไว้ในไฟล์เดียว
 *                   · ขจัดปัญหาปุ่มเปิดเพลงซ้ำซ้อนและสัญญาณเสียงตีกัน 100%
 */
(function (w) {
  'use strict';

  // ────────────────────────────────────────────────────────
  // 🎵 DNA MUSIC CONTROLLER INTEGRATION (จาก gonogo_dna.js)
  // ────────────────────────────────────────────────────────
  function loadDNAFromMLQMusic() {
    if (w.currentSongDNA && w.currentSongDNA.defaultDNA?.sequence?.length > 0) return w.currentSongDNA;
    try {
      const def = localStorage.getItem('psychomatrixMusicDefault');
      if (def) {
        const p = JSON.parse(def);
        if (p?.sequence?.length > 0) return { defaultDNA: p, customDNA: { sequence: [], tempo: 90, instruments: [] } };
      }
    } catch (e) {}
    return null;
  }

  w.audioController = w.AudioController;
  w.dnaPlaying = false;
  w.currentDNA = loadDNAFromMLQMusic();
  w.dnaReady = (w.currentDNA !== null);

  w.updateDNAStatus = function (msg, type) {
    type = type || 'inactive';
    const dnaStatusText = document.getElementById('dnaStatusText');
    if (dnaStatusText) { dnaStatusText.textContent = msg; dnaStatusText.className = 'status-text ' + type; }
  };

  if (w.dnaReady) w.updateDNAStatus('พร้อมใช้งาน', 'ready');
  else w.updateDNAStatus('❌ ไม่พบ DNA Music', 'error');

  w.forceStopAllMusic = function () {
    if (w.audioController?.isPlaying) { w.audioController.stop(); w.audioController.isPlaying = false; }
    if (w.Tone) { w.Tone.Transport.cancel(0); w.Tone.Transport.stop(); }
    w.dnaPlaying = false;
    w.updateDNAStatus(w.dnaReady ? 'หยุด' : '❌ ไม่พบ DNA Music', w.dnaReady ? 'inactive' : 'error');
  };

  w.startDNA = async function () {
    const box = document.getElementById('enableDna');
    if (!box || !box.checked || !w.dnaReady || !w.currentDNA) return;
    if (!w.audioController) w.audioController = w.AudioController;
    if (!w.audioController) return;
    try {
      if (w.Tone.context.state !== 'running') await w.Tone.start();
      if (w.audioController.isPlaying) w.audioController.stop();
      w.audioController.handleCombinedDNA(w.currentDNA.defaultDNA, w.currentDNA.customDNA);
      await new Promise(r => setTimeout(r, 100));
      w.audioController.play();
      w.dnaPlaying = true;
      w.updateDNAStatus('🎵 กำลังเล่น', 'active');
    } catch (e) { w.dnaPlaying = false; }
  };

  // ────────────────────────────────────────────────────────
  // 💻 UI, FULLSCREEN, AND MASCOT JADE LOGIC (จาก gonogo_ui.js)
  // ────────────────────────────────────────────────────────
  var PRACTICE_DAYS = ['day_01', 'day_03'];   /* เฉพาะ runtime รุ่นเดิม · ลบเมื่อย้ายครบทุกวัน */
  var day = (w.GONOGO_RUNTIME || {}).day_id;
  var bg = { day_01: '#CDEEFF', day_02: '#D9F5C9', day_03: '#E6DCFF' }[day] || '#CDEEFF';
  var JADE = 'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_01-341x341.png';
  var $ = function (s) { return document.querySelector(s); };
  var root = document.documentElement;

  /* ปรับความสูง iframe ข้ามโดเมน */
  function askParentFit() {
    try {
      if (w.parent && w.parent !== w) {
        w.parent.postMessage({ type: 'ROC_IFRAME_FIT' }, '*');
        w.parent.postMessage({ type: 'scroll_to_zero' }, '*');
      }
    } catch (e) {
      console.warn('[gonogo_ui] askParentFit failed:', e);
    }
  }
  askParentFit();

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
    '#btn-explore,#btn-explore-summary,#btn-breathing-instruction,#btn-breathing-summary{display:none!important}',
    'html,body{height:auto!important;min-height:100%!important;margin:0!important;padding:0!important;background:' + bg + '!important;color:#23395B!important;font-family:Mali,sans-serif!important;overflow-y:auto!important}',
    'body{display:block!important}',
    'html:fullscreen{background:' + bg + ';overflow-y:auto}',
    'body .app{box-sizing:border-box;display:flex!important;flex-direction:column!important;min-height: 540px!important;height:auto!important;width:100%;max-width:640px!important;margin:0 auto!important;padding:6px 10px 12px!important;background:none!important;border:0!important;box-shadow:none!important}',
    'body .screen{min-height:0%!important;height:auto!important;width:100%;margin:0!important;padding:0!important;background:none!important}',
    'body .screen:not(.active){display:none!important}',
    'body .screen.active{display:flex!important;flex-direction:column!important;justify-content:flex-start!important}',
    'body .btn-group{margin:10px 0 0!important;padding:0!important;gap:8px!important}',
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
    'body #roc-fs,body #gg-music{position:fixed;top:6px;z-index:10000;width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:50%;background-color:#fff;box-shadow:0 2px 6px rgba(35,57,91,.25);cursor:pointer}',
    'body #roc-fs{right:6px;font-size:0!important;background-image:' + IC_FULL + ';background-repeat:no-repeat;background-position:center;background-size:24px}',
    'html.gg-fs body #roc-fs{background-image:' + IC_EXIT + '}',
    'body #roc-fs[hidden]{display:none}',
    'body #gg-music{left:6px;font-size:22px}',
    '#gg-say{position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;background:rgba(35,57,91,.55)}',
    '#gg-say img{width:min(46vw,200px);height:auto}',
    '#gg-say p{margin:0;max-width:420px;background:#fff;color:#23395B;border-radius:24px;padding:16px 20px;font-size:1.35rem;text-align:center}',
    '#gg-say button{max-width:320px}'
  ].join('\n');
  document.head.appendChild(style);

  /* Fullscreen handlers */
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
    w.scrollTo(0, 0);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    var resetScrollAndResize = function () {
      w.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
      w.dispatchEvent(new Event('resize'));
      askParentFit();
    };
    setTimeout(resetScrollAndResize, 50);
    setTimeout(resetScrollAndResize, 150);
    setTimeout(resetScrollAndResize, 350);
    setTimeout(resetScrollAndResize, 650);
  }
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);

  /* Mascot Speech box */
  w.say = function (text, buttonText, next) {
    var old = $('#gg-say'); if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'gg-say';
    box.setAttribute('role', 'dialog');
    box.innerHTML = '<img alt="เจด" src="' + JADE + '"><p></p><button type="button" class="btn-primary"></button>';
    box.querySelector('p').textContent = text;
    var btn = box.querySelector('button');
    btn.textContent = buttonText;
    btn.addEventListener('click', function () {
      try { w.speechSynthesis.cancel(); } catch (e) {}
      box.remove();
      next();
    });
    document.body.appendChild(box);
    try {
      w.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'th-TH';
      w.speechSynthesis.speak(u);
    } catch (e) {}
  };

  var start = $('#btn-start-game');
  var ready = false;
  if (start) {
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('#btn-start-game')) return;
      goFs();
      if (!(w.GONOGO_LEVEL ? w.GONOGO_LEVEL.practice : PRACTICE_DAYS.indexOf(day) !== -1) || ready) { ready = false; return; }
      e.stopPropagation();
      e.preventDefault();
      w.say('มาซ้อมกันก่อนนะ! รอบนี้ยังไม่นับคะแนน', 'มาซ้อมกัน', function () { ready = true; start.click(); });
    }, true);
  }

  var main = $('#btn-start-main');
  if (main) {
    var shown = false;
    new MutationObserver(function () {
      var visible = main.style.display !== 'none';
      if (visible && !shown) w.say('ซ้อมเสร็จแล้ว เก่งมาก! ต่อไปจะเริ่มเกมจริงแล้วนะ', 'เริ่มเกมจริง', function () { main.click(); });
      shown = visible;
    }).observe(main, { attributes: true, attributeFilter: ['style'] });
  }

  /* 🔊 Integrated Single gg-music Button creation (No duplication) */
  (function () {
    var box = document.getElementById('enableDna');
    if (!box || document.getElementById('gg-music')) return;
    var btn = document.createElement('button');
    btn.id = 'gg-music';
    btn.type = 'button';
    function paint() {
      var on = w.dnaReady && box.checked;
      btn.textContent = on ? '🔊' : '🔇';
      btn.setAttribute('aria-label', !w.dnaReady ? 'ยังไม่มีเพลง DNA' : on ? 'หยุดเพลง' : 'เล่นเพลง');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!w.dnaReady) return;
      box.checked = !box.checked;
      if (box.checked) w.startDNA(); else w.forceStopAllMusic();
      paint();
    });
    box.addEventListener('change', paint);
    document.body.appendChild(btn);
    paint();
    w.addEventListener('load', paint);
  })();

})(window);
