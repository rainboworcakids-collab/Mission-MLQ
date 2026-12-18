/**
 * gonogo_day4_play.js — ลานเล่น/ฉากหน้าสรุปของ Day 4 (มินิเกมเค้กวันเกิด 3D)
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day4_play.js
 * VERSION : 2.0.0 · 2026-12-17  (เขียนใหม่ทั้งไฟล์ ตามแพตเทิร์น gonogo_day2_play.js)
 * CHANGES : 2.0.0 — ผสานเกมเค้กวันเกิด 3D จาก only-css-birthday-cake.html เข้ามาครบ
 *                    · CSS/HTML ทั้งหมดทำ scoping ด้วย .cake-wrapper ไม่กระทบ layout หลัก
 *                    · 400 trigger cells + กฎ CSS ถูกสร้างแบบไดนามิก (ประหยัดขนาดไฟล์)
 *                    · ปุ่ม "🎂 Again!" รีเซ็ตเค้กผ่าน JS (ไม่ต้องรีโหลดหน้า)
 *                    · เสียง "ป๊อป-มั้ม" ตอนตัดเค้กแต่ละชิ้น
 *                    · ใช้ ctx.hint / ctx.container ตามแพตเทิร์น day2
 *
 * ทำงานเฉพาะหน้าสรุป (หลังบันทึกผลแล้ว) ไม่กระทบจังหวะเกมหรือคะแนน
 * ctx: accuracy, summary, container, hint, say(ข้อความ), sound('go'|'nogo'), mascot
 */
(function () {
  'use strict';

  var STYLE_ID = 'gonogo-day4-play-style';
  var FONT_ID  = 'gonogo-day4-font';

  /* =====================================================================
   *  CSS — สร้างเป็น string แล้วประกอบด้วย .cake-wrapper scoping
   * ===================================================================== */
  function buildCss() {
    var css = [];

    /* --- Wrapper + reset ภายในขอบเขต --- */
    css.push(
      '.cake-wrapper{position:relative;width:100%;max-width:480px;aspect-ratio:1/1;' +
      'margin:0 auto;overflow:hidden;border-radius:24px;' +
      'background:linear-gradient(180deg,#FFD9A0 0%,#FFC5D9 100%);' +
      'display:flex;justify-content:center;align-items:center;' +
      'perspective:800px;font-family:"Fascinate Inline",cursive;}'
    );
    css.push('.cake-wrapper *{transform-style:preserve-3d;box-sizing:border-box;}');
    css.push('.cake-wrapper div{transform-style:preserve-3d;}');

    /* --- Label (click target ครอบเค้ก) + checkbox --- */
    css.push(
      '.cake-wrapper .label{position:absolute;top:50%;left:50%;' +
      'transform:translate(-50%,-50%);width:300px;height:300px;' +
      'z-index:2;cursor:pointer;}'
    );
    css.push('.cake-wrapper .label:nth-of-type(1){display:block;}');
    css.push('.cake-wrapper .label:not(:first-of-type){display:none;}');
    css.push('.cake-wrapper .button{display:none;}');

    /* --- 12 ชิ้นเค้ก: checked → ซ่อน label, โชว์ label ถัดไป, บินชิ้นนี้ออก --- */
    for (var i = 0; i < 12; i++) {
      css.push(
        '.cake-wrapper #piece' + i + ':checked ~ .label[for=piece' + i + ']{display:none;}'
      );
      if (i < 11) {
        css.push(
          '.cake-wrapper #piece' + i + ':checked ~ .label[for=piece' + (i + 1) + ']{display:block;}'
        );
      }
      css.push(
        '.cake-wrapper #piece' + i + ':checked ~ .container ' +
        '.onepiece:nth-of-type(' + (i + 1) + ') .cake{' +
        'transform:translateX(-150px) translateZ(200px) rotateY(-40deg) scale3d(0,0,0);}'
      );
    }

    /* --- สถานะจบ (ตัดครบ 12 ชิ้น) → โชว์ปุ่ม reload, ซ่อน click --- */
    css.push('.cake-wrapper #piece11:checked ~ .reload{transform:translate(-50%,-50%);}');
    css.push('.cake-wrapper #piece11:checked ~ .click{transform:translate(-50%,100vh);}');

    /* --- Click / Reload texts --- */
    css.push(
      '.cake-wrapper .click{position:absolute;bottom:10px;left:50%;z-index:3;' +
      'font-size:1.8rem;color:#fff;text-align:center;pointer-events:none;' +
      'text-shadow:0 2px 6px rgba(0,0,0,.3);' +
      'transform:translateX(-50%);transition:1000ms;}'
    );
    css.push(
      '.cake-wrapper .reload{position:absolute;top:50%;left:50%;z-index:3;' +
      'font-size:2rem;color:#fff;text-align:center;cursor:pointer;' +
      'text-shadow:0 2px 6px rgba(0,0,0,.3);' +
      'transform:translate(-50%,-100vh);transition:1000ms;}'
    );

    /* --- Container + monitor --- */
    css.push(
      '.cake-wrapper .container{position:absolute;inset:0;display:grid;' +
      'grid-template-rows:repeat(20,1fr);grid-template-columns:repeat(20,1fr);}'
    );
    css.push(
      '.cake-wrapper .monitor{position:absolute;top:0;left:0;width:100%;height:100%;' +
      'pointer-events:none;}'
    );

    /* --- 400 trigger rules (hover → หมุนมุมกล้อง 3D) --- */
    for (var n = 1; n <= 400; n++) {
      var rx = 95 - Math.floor((n - 1) / 20);        // 95 → 0 deg
      var rz = 270 - ((n - 1) % 20) * 10;            // 270,260,...,80
      css.push(
        '.cake-wrapper .trigger:nth-child(' + n + '):hover ~ .monitor .camera.-z{' +
        'transform:rotateZ(' + rz + 'deg);}'
      );
      css.push(
        '.cake-wrapper .trigger:nth-child(' + n + '):hover ~ .monitor .camera.-x{' +
        'transform:rotateX(' + rx + 'deg);}'
      );
    }

    /* --- Camera rig --- */
    css.push('.cake-wrapper .camera{position:absolute;width:100%;height:100%;transition:500ms;}');
    css.push('.cake-wrapper .camera.-x{transform:rotateX(45deg);}');
    css.push('.cake-wrapper .camera.-z{transform:rotateZ(180deg);}');

    /* --- Whole cake + pieces --- */
    // ① ใส่ตัวแปร scale ที่ root ของ wrapper  ลดขนาดแสดงเค้ก
    css.push('.cake-wrapper{--cake-scale:0.45;}');

    // ② เติม scale(var(--cake-scale)) ต่อท้าย transform
    css.push(
      '.cake-wrapper .wholecake{position:absolute;top:50%;left:50%;' +
      'width:300px;height:300px;' +
      'transform:translate(-50%,-50%) scale(var(--cake-scale));}'
    );

    css.push(
      '.cake-wrapper .onepiece{position:absolute;top:calc(50% - 37.5px);' +
      'width:150px;height:80.6451612903px;transform-origin:100% 50%;}'
    );
    for (var p = 0; p < 12; p++) {
      css.push(
        '.cake-wrapper .onepiece:nth-of-type(' + (p + 1) + '){' +
        'transform:rotateZ(' + ((p + 1) * 30) + 'deg);}'
      );
    }

    /* --- Cake slice (wall ต่าง ๆ) --- */
    css.push('.cake-wrapper .cake{position:absolute;width:100%;height:100%;transition:1000ms ease-in;}');
    css.push(
      '.cake-wrapper .cake::before{content:"🍓";position:absolute;top:50%;' +
      'font-size:2.5rem;letter-spacing:5px;white-space:nowrap;' +
      'transform:translate3d(0,-50%,110px) rotateZ(90deg) rotateY(130deg) rotateX(90deg);' +
      'backface-visibility:visible;}'
    );
    css.push('.cake-wrapper .wall{position:absolute;}');
    css.push(
      '.cake-wrapper .wall.-top{width:100%;height:100%;background:snow;' +
      'clip-path:polygon(0 0,0 100%,100% 50%);transform:translateZ(100px);}'
    );
    css.push(
      '.cake-wrapper .wall.-bottom{width:100%;height:100%;background:khaki;' +
      'clip-path:polygon(0 0,0 100%,100% 50%);transform:rotateX(180deg);}'
    );
    css.push(
      '.cake-wrapper .wall.-back{width:100px;height:100%;background:lavenderblush;' +
      'transform-origin:0 50%;transform:rotateY(-90deg);}'
    );
    css.push(
      '.cake-wrapper .wall.-left{width:100%;height:100px;' +
      'background:linear-gradient(0deg,khaki 0,khaki 33%,snow 33.1%,snow 66%,khaki 66.1%,khaki 100%);' +
      'transform-origin:0 0;transform:skewY(15deg) rotateX(90deg);}'
    );
    css.push(
      '.cake-wrapper .wall.-left::before{content:"🍓🍓🍓🍓";position:absolute;top:50%;' +
      'width:100%;font-size:1.5rem;text-align:center;letter-spacing:5px;' +
      'white-space:nowrap;transform:translateY(-50%);}'
    );
    css.push(
      '.cake-wrapper .wall.-right{bottom:0;width:100%;height:100px;' +
      'background:linear-gradient(0deg,khaki 0,khaki 33%,snow 33.1%,snow 66%,khaki 66.1%,khaki 100%);' +
      'transform-origin:0 100%;transform:skewY(-15deg) rotateX(-90deg);}'
    );
    css.push(
      '.cake-wrapper .wall.-right::before{content:"🍓🍓🍓🍓";position:absolute;top:50%;' +
      'width:100%;font-size:1.5rem;text-align:center;letter-spacing:5px;' +
      'white-space:nowrap;transform:translateY(-50%);}'
    );

    return css.join('\n');
  }

  /* =====================================================================
   *  Inject CSS + Google Font (ครั้งเดียว)
   * ===================================================================== */
  function addStyle() {
    if (!document.getElementById(FONT_ID)) {
      var link = document.createElement('link');
      link.id = FONT_ID;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css?family=Fascinate+Inline&display=swap';
      (document.head || document.documentElement).appendChild(link);
    }
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = buildCss();
    (document.head || document.documentElement).appendChild(s);
  }

  /* =====================================================================
   *  HTML ของเค้ก (12 checkboxes + 12 labels + click/reload + container)
   * ===================================================================== */
  function buildCakeHtml() {
    var h = [];
    var i, n;

    /* checkboxes + labels (labels ต้องอยู่ติดกันเป็น sibling กับ inputs) */
    for (i = 0; i < 12; i++) {
      h.push('<input class="button" type="checkbox" id="piece' + i + '">');
      h.push('<label class="label" for="piece' + i + '"></label>');
    }

    h.push('<div class="click">Click!</div>');
    h.push('<div class="reload">🎂 Again!</div>');

    /* container = 400 trigger cells + 1 monitor */
    h.push('<div class="container">');
    for (n = 0; n < 400; n++) h.push('<div class="trigger"></div>');

    h.push('<div class="monitor">');
    h.push('<div class="camera -x">');
    h.push('<div class="camera -z">');
    h.push('<div class="wholecake">');

    /* 12 ชิ้นเค้ก */
    for (i = 0; i < 12; i++) {
      h.push('<div class="onepiece">');
      h.push('<div class="cake">');
      h.push('<div class="wall -top"></div>');
      h.push('<div class="wall -bottom"></div>');
      h.push('<div class="wall -back"></div>');
      h.push('<div class="wall -left"></div>');
      h.push('<div class="wall -right"></div>');
      h.push('</div></div>');
    }

    h.push('</div>');   /* wholecake */
    h.push('</div>');   /* camera -z */
    h.push('</div>');   /* camera -x */
    h.push('</div>');   /* monitor   */
    h.push('</div>');   /* container */

    return h.join('');
  }

  /* =====================================================================
   *  Audio — เสียง "ป๊อป-มั้ม" ตอนตัดเค้ก
   * ===================================================================== */
  var audioCtx = null;
  function playSliceSound() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      var t = audioCtx.currentTime;
      [0, 0.08, 0.16].forEach(function (delay) {
        var osc  = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800 + Math.random() * 200, t + delay);
        osc.frequency.exponentialRampToValueAtTime(150, t + delay + 0.06);
        gain.gain.setValueAtTime(0.15, t + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.06);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t + delay); osc.stop(t + delay + 0.08);
      });
    } catch (e) { /* เงียบไว้ */ }
  }

  /* =====================================================================
   *  Mascot helper (jade)
   * ===================================================================== */
  var M = null;
  function MM(ctx) {
    if (ctx && ctx.mascot) M = ctx.mascot;
    if (!M) {
      try {
        M = (window.MascotTalk && window.MascotTalk.get && window.MascotTalk.get('jade')) || null;
      } catch (e) { M = null; }
    }
    return M;
  }

  /* =====================================================================
   *  Public API — GonogoPlayground
   * ===================================================================== */
  window.GonogoPlayground = {

    onSummary: function (ctx) {
      MM(ctx);
      addStyle();

      var box      = ctx.container || document.querySelector('#summary-cat');
      var feedHint = ctx.hint      || document.querySelector('#feed-hint');
      if (!box) return;

      /* สร้าง wrapper แล้วใส่ HTML เข้าไป */
      var wrapper = document.createElement('div');
      wrapper.className = 'cake-wrapper';
      wrapper.innerHTML = buildCakeHtml();

      box.innerHTML = '';
      box.appendChild(wrapper);

      /* ปุ่ม "🎂 Again!" → รีเซ็ตเค้ก (uncheck ทั้ง 12 ตัว) */
      var reloadBtn = wrapper.querySelector('.reload');
      if (reloadBtn) {
        reloadBtn.addEventListener('click', function () {
          wrapper.querySelectorAll('.button').forEach(function (cb) { cb.checked = false; });
          playSliceSound();
        });
      }

      /* เสียงเมื่อตัดเค้กแต่ละชิ้น */
      wrapper.querySelectorAll('.button').forEach(function (cb) {
        cb.addEventListener('change', function () {
          if (this.checked) playSliceSound();
        });
      });

      /* Hint */
      if (feedHint) {
        feedHint.style.display = 'block';
        feedHint.textContent = '🎂 ฉลองให้น้องผึ้งกันเถอะ! คลิกตัดเค้กทีละชิ้น';
      }
    },

    onLeaveSummary: function (ctx) {
      if (ctx && ctx.container) ctx.container.innerHTML = '';
    },

    onMascotClick: function (ctx) {
      MM(ctx);
      if (M && typeof M.say === 'function') {
        M.say('สุขสันต์วันเกิดน้องผึ้งจ้า! คลิกทานเค้ก 3D สุดสวยทีละชิ้นได้เลยนะ!');
      }
    }
  };
})();