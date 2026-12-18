/**
 * gonogo_day1_play.js — ลานเล่น/ฉากหน้าสรุปของ Day 1 (ภารกิจแมวจับปลา): แมวอารมณ์ตามคะแนน · ป้อนอาหาร (100%) · ลูบแมว · แมวระเบิด · มุกตอนท้าย (เจดละลาย/รถดูดฝุ่น/ตู้เย็น/ตัวหนังสือหล่น)
 *   เป็น "ตัวอย่างเต็ม" ให้ Student ดูและแก้เล่น · เทียบกับ gonogo_day2_play.js ที่เป็นต้นแบบเปล่า
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day1_play.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.1.0 · 2026-12-14   (ก่อนหน้า: 1.0.0 · 2026-12-07)
 * CHANGES : 1.1.0 — แก้บั๊ก "เห็นแต่หัวแมว" หลัง toggle fullscreen บนหน้าสรุป (ต้นเหตุ: inline SVG ไม่ recompute height
 *                     ใน iframe หลัง viewport resized) · แก้ที่ catMoodSvg เพิ่ม aspect-ratio: 300/270 + preserveAspectRatio
 *                     inline ให้ browser ผูก height↔width ชัดเจน · ไม่แตะเกม/ป้อนอาหาร/ลูบแมว/ระเบิด/มุกตอนท้าย
 *           1.0.0 — ฉบับแรก · แยกมาจาก gonogo_day1_runtime.html v2.5.0
 *                   · ย้ายมาแบบไม่เขียนใหม่ (ตรรกะ/ภาพ/เสียง/เวลาเหมือนเดิมทุกบรรทัด)
 *                     (1) CSS: .cat-* .food .pet-* .fx-* .heart-pop .conf (เดิมใน <style id="bigger-text">) และ CSS มุกตอนท้าย .gag-* .gf-* .fw .lw (เดิม <style id="gag-style">) → ใส่ให้เองตอนโหลดไฟล์นี้ (<style id="gonogo-day1-play-style">)
 *                     (2) JS แมว: catMoodSvg · ป้อนอาหาร (feedSound, setupFeeding) · ลูบแมว+ระเบิด (purrStart/Stop, setupPetting)
 *                     (3) JS มุกตอนท้าย: เจดละลาย → รถดูดฝุ่น → ตู้เย็น (runMelt/runReturn) · ตัวหนังสือหล่น + ตัวน้อยมาเก็บ · GUIDE_* (เจดบอกว่าลูบ/ป้อนแมวได้) · ตัวฟังเหตุการณ์ cat-exploded / cat-returned · ตัวสังเกตหน้าจอ summary/game
 *                   · ส่วนที่ปรับ (นอกจากการย้าย): เจดไม่ใช้ตัวแปร jade/M ของ runtime แล้ว → หาเองด้วย ctx.mascot หรือ MascotTalk.get('jade') (ฟังก์ชัน MM) · readSentence/stopReading เรียก M.say/M.stop เหมือนเดิม
 *                   · เพิ่มจุดเกี่ยว 3 ตัวของ window.GonogoPlayground: onSummary (วาดแมว + ตั้งป้อน/ลูบ) · onLeaveSummary (เก็บกวาด) · onMascotClick (แตะเจดหน้าสรุป = พูดประโยคล่าสุดซ้ำ — เดิมคือ replayGuide ของ runtime)
 *                   · ไม่ย้าย (ยังอยู่ใน runtime): catMessage (ข้อความสรุป) · ชื่อตอนจบตามคะแนน (ตั้ง dataset.normal ที่ h2) · แมวข่วนตอนเล่น (Lottie / Clean Cat Controller) · การบันทึกผล
 *
 * ทำงานเมื่อไหร่: หน้าสรุปหลังเล่นจบ (หลังบันทึกผลแล้ว) · ไม่ทำงานระหว่างเล่น → ไม่กระทบจังหวะเกม/เวลาตอบสนอง/คะแนน · โค้ดพังไม่กระทบการบันทึกผล (runPlayground ครอบ try/catch)
 * เด็ก Kids Pass: ไฟล์นี้เป็นโค้ดของแพลตฟอร์ม จึงตั้ง GONOGO_RUNTIME.playground_for_child: true ใน gonogo_day1_runtime.html ให้เด็กเห็นแมวเหมือนเดิม
 *   ⚠ สำเนาที่ Student แก้เอง ให้ตั้งเป็น false (หรือลบคีย์) — แต่ iframe เป็น same-origin การตั้งค่านี้กันได้แค่ความพลาด ไม่ใช่การป้องกันจริง (Handoff §7)
 *
 * ต้องการ: js/gonogo_session.js ≥ 1.1.0 (runPlayground) · js/mascot_talk.js (เจด id 'jade') · element: #screen-summary #screen-game #summary-cat #feed-hint #stat-accuracy #summary-level และ h2 ใน #screen-summary .summary-card
 * ctx จาก runPlayground: accuracy (0–100) · container (#summary-cat) · hint (#feed-hint) · mascot (เจด) · say(text) · sound(kind) · isChild · dayId · theme
 * กติกา: ห้ามแตะตัวจับเวลา/การนับคะแนน · ห้ามใช้ <script src> หรือลิงก์ภายนอก
 */
(function () {
  var $ = function (sel) { return document.querySelector(sel); };

  /* ---------- CSS (ใส่ให้เองครั้งเดียว) ---------- */
  (function injectCss() {
    if (document.getElementById('gonogo-day1-play-style')) return;
    var st = document.createElement('style');
    st.id = 'gonogo-day1-play-style';
    st.textContent = `
      @keyframes catBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
      @keyframes catSob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
      @keyframes confFall { 0% { transform: translateY(-24px); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(46px); opacity: 1; } }
      .cat-bounce { animation: catBounce .8s ease-in-out infinite; }
      .cat-sob { animation: catSob .55s ease-in-out infinite; }
      .conf { animation: confFall 1.7s linear infinite; }
      @keyframes foodFall {
        0%   { transform: translate(0,-40px); opacity: 0; }
        10%  { opacity: 1; }
        85%  { opacity: 1; }
        100% { transform: translate(var(--sway, 8px), 250px); opacity: 0; }
      }
      .food { animation: foodFall 3s linear infinite backwards; transform-box: fill-box; transform-origin: center; cursor: grab; }
      .food.held { animation: none !important; cursor: grabbing; }
      .food.eaten { pointer-events: none; }
      @keyframes catMunch {
        0%   { transform: scale(1,1); }
        20%  { transform: scale(1.07,.93); }
        40%  { transform: scale(.97,1.05); }
        60%  { transform: scale(1.06,.95); }
        80%  { transform: scale(.98,1.03); }
        100% { transform: scale(1,1); }
      }
      .cat-munch { transform-box: fill-box; transform-origin: 50% 100%; animation: catMunch .65s ease-in-out; }
      @keyframes heartUp {
        0%   { transform: translate(0,0) scale(.5); opacity: 0; }
        15%  { opacity: 1; }
        100% { transform: translate(var(--hx,0px),-70px) scale(1.2); opacity: 0; }
      }
      /* ลูบแมว (ทุกคะแนนยกเว้น 0% และ 100%) */
      .pet-cat { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .3s ease; }
      svg.pet-on .pet-cat { transform: rotate(-2deg); }
      @keyframes purrShake {
        0%   { transform: translateX(-.8px) rotate(-1.5deg) scaleY(1); }
        50%  { transform: translateX(.8px) rotate(-1.5deg) scaleY(1.012); }
        100% { transform: translateX(-.8px) rotate(-1.5deg) scaleY(1); }
      }
      svg.pet-t3.purring .pet-cat, svg.pet-t4.purring .pet-cat { animation: purrShake .09s linear infinite; }
      .pet-zone { cursor: pointer; }
      .pet-eyes, .pet-closed, .pet-blush, .pet-tears, .pet-brows { transition: opacity .3s ease, transform .3s ease; }
      .pet-closed { opacity: 0; }
      .pet-blush { opacity: 0; }
      .pet-lid { opacity: 0; transform-box: fill-box; transform-origin: 50% 0; transform: scaleY(0); transition: transform .35s ease, opacity .2s ease; }
      /* ระดับ 1: ร้องไห้อยู่ แต่ใจเย็นลงนิดหน่อย */
      svg.pet-t1.pet-on .pet-tears { opacity: .3; }
      svg.pet-t1.pet-on .pet-brows { transform: translateY(5px); }
      svg.pet-t1.pet-on .cat-sob { animation-duration: 1.5s; }
      /* ระดับ 2: หรี่ตาลงนิดหน่อย */
      svg.pet-t2.pet-on .pet-lid { opacity: 1; transform: scaleY(.45); }
      /* ระดับ 3-4: หลับตาพริ้ม ครางกรืด ๆ */
      svg.pet-t3.pet-on .pet-eyes, svg.pet-t4.pet-on .pet-eyes { opacity: 0; }
      svg.pet-t3.pet-on .pet-closed, svg.pet-t4.pet-on .pet-closed { opacity: 1; }
      svg.pet-t3.pet-on .pet-blush { opacity: .7; }
      /* 🤫 ความลับ: ลูบแมวนานเกิน 1 นาที (เฉพาะคะแนน 51–99%) แมวแกล้งระเบิด! */
      @keyframes bombSwell {
        0%   { transform: scale(1) translate(0,0); }
        10%  { transform: scale(1.03) translate(-2px,1px); }
        20%  { transform: scale(1.06) translate(2px,-1px); }
        30%  { transform: scale(1.09) translate(-3px,1px); }
        40%  { transform: scale(1.12) translate(3px,-2px); }
        50%  { transform: scale(1.16) translate(-3px,2px); }
        60%  { transform: scale(1.2) translate(4px,-2px); }
        70%  { transform: scale(1.24) translate(-4px,2px); }
        80%  { transform: scale(1.28) translate(4px,-3px); }
        90%  { transform: scale(1.32) translate(-5px,3px); }
        100% { transform: scale(1.36) translate(5px,-3px); }
      }
      @keyframes bombRed { 0% { filter: none; } 100% { filter: sepia(1) saturate(6) hue-rotate(-25deg) brightness(1.05); } }
      svg.pet-bomb .pet-cat { animation: bombSwell 1.5s ease-in forwards, bombRed 1.5s ease-in forwards !important; transition: none; transform: none; }
      .fx, .fx * { transform-box: fill-box; transform-origin: center; }
      @keyframes boomFlash { 0% { opacity: .95; } 100% { opacity: 0; } }
      @keyframes boomBall  { 0% { transform: scale(.1); opacity: 1; } 70% { opacity: .95; } 100% { transform: scale(1.8); opacity: 0; } }
      @keyframes boomRing  { 0% { transform: scale(.2); opacity: 1; } 100% { transform: scale(2.8); opacity: 0; } }
      @keyframes debrisFly {
        0%   { transform: translate(0,0) rotate(0deg); opacity: 1; }
        30%  { transform: translate(calc(var(--dx) * .85), calc(var(--dy) * .85 - 12px)) rotate(calc(var(--rot) * .4)); opacity: 1; }
        65%  { transform: translate(calc(var(--dx) * .95 + var(--sway)), calc(var(--dy) + 70px)) rotate(calc(var(--rot) * .75)); opacity: 1; }
        100% { transform: translate(calc(var(--dx) + var(--sway) * .4), calc(var(--dy) + 160px)) rotate(var(--rot)); opacity: 0; }
      }
      @keyframes boomText  { 0% { transform: scale(.2) rotate(-12deg); opacity: 0; } 25% { transform: scale(1.25) rotate(-6deg); opacity: 1; } 75% { transform: scale(1) rotate(-6deg); opacity: 1; } 100% { transform: scale(1.05) rotate(-6deg); opacity: 0; } }
      @keyframes smokeUp   { 0% { transform: translate(0,0) scale(.5); opacity: 0; } 15% { opacity: .75; } 100% { transform: translate(var(--sx),-95px) scale(1.9); opacity: 0; } }
      @keyframes pitIn     { 0% { transform: scale(0); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
      @keyframes eyeBlink  { 0%, 88%, 100% { transform: scaleY(1); } 94% { transform: scaleY(.1); } }
      @keyframes catReturn { 0% { transform: scale(.4); opacity: 0; } 60% { transform: scale(1.08); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
      @keyframes shakeBox {
        0%,100% { transform: translate(0,0) rotate(0); } 10% { transform: translate(-9px,4px) rotate(-1deg); }
        20% { transform: translate(8px,-5px) rotate(1deg); } 30% { transform: translate(-7px,-3px) rotate(-1deg); }
        40% { transform: translate(7px,5px) rotate(1deg); } 55% { transform: translate(-4px,2px); } 70% { transform: translate(3px,-2px); } 85% { transform: translate(-2px,1px); }
      }
      .screen-shake { animation: shakeBox .7s linear; }
      svg.cat-return { animation: catReturn .7s ease-out; }
      .fx-flash { animation: boomFlash .45s ease-out forwards; }
      .fx-ball  { animation: boomBall .9s ease-out forwards; }
      .fx-ring  { animation: boomRing .8s ease-out forwards; }
      .fx-debris{ animation: debrisFly 2.6s cubic-bezier(.25,.6,.45,1) forwards; }
      .fx-text  { animation: boomText 1.5s ease-out forwards; }
      .fx-smoke { animation: smokeUp 2.4s ease-out infinite; opacity: 0; }
      .fx-pit   { animation: pitIn .5s ease-out .2s both; }
      .fx-eyes  { opacity: 0; transition: opacity .6s ease; }
      .fx-eyes.on { opacity: 1; }
      .fx-eyes .blink { animation: eyeBlink 2s ease-in-out infinite; }
      .heart-pop { transform-box: fill-box; transform-origin: center; animation: heartUp 1.1s ease-out forwards; }
    /* ---------- 🎬 มุกตอนท้าย: เจดละลาย → ถูกดูดฝุ่น → แช่ช่องฟรีซ → ออกมาจากตู้เย็น ---------- */
    .gag-el { position: fixed; z-index: 55; pointer-events: none; }
    .gag-puddle { background: radial-gradient(ellipse at 40% 35%, #a8dc88, #5f9f4a 72%); border-radius: 50%; box-shadow: 0 3px 0 rgba(0,0,0,.25); }
    .gag-puddle.grabbable { pointer-events: auto; cursor: grab; touch-action: none; }
    .gag-puddle.grabbable::before { content: ''; position: absolute; inset: -16px; }   /* ขยายพื้นที่จับให้นิ้วเด็กจับง่าย */
    .gag-puddle.held { cursor: grabbing; filter: drop-shadow(0 10px 8px rgba(0,0,0,.35)); }
    /* ---------- 🔤 ตัวหนังสือหล่น + ตัวน้อยมาเก็บ ---------- */
    .fw { position: fixed; left: 0; top: 0; z-index: 53; white-space: nowrap; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; transform-origin: center; }
    .fw::before { content: ''; position: absolute; inset: -8px; }          /* ขยายพื้นที่จับ */
    .fw.held { cursor: grabbing; filter: drop-shadow(0 8px 6px rgba(0,0,0,.4)); }
    .lw { position: fixed; left: 0; top: 0; z-index: 56; width: 46px; height: 46px; pointer-events: none; transform-origin: center; }
    .lw svg { width: 100%; height: 100%; overflow: visible; display: block; }
    .lw.walk svg { animation: lwWalk .28s ease-in-out infinite; }
    .lw.hop svg { animation: lwHop .34s ease-out infinite; }
    @keyframes lwWalk { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
    @keyframes lwHop { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-18px); } }
    .gag-blob { background: radial-gradient(circle at 35% 30%, #b5e39a, #5f9f4a); border-radius: 50%; }
    .gf { perspective: 700px; }
    .gf-body { position: absolute; inset: 0; background: linear-gradient(90deg, #e6f0f6, #cfe0ea); border: 3px solid #9bb4c6; border-radius: 12px; box-shadow: 0 8px 18px rgba(0,0,0,.4); }
    .gf-in { position: absolute; left: 5%; width: 90%; border-radius: 6px; overflow: hidden; }
    .gf-in-top { top: 6%; height: 30%; background: linear-gradient(#1f4b7a, #2f6fa8); }
    .gf-in-bot { top: 40%; height: 56%; background: #fff4cc; }
    .gf-door { position: absolute; left: 5%; width: 90%; background: linear-gradient(90deg, #f7fbfd, #dbe8f0); border: 2px solid #9bb4c6; border-radius: 6px; transform-origin: left center; backface-visibility: visible; }
    .gf-door::after { content: ''; position: absolute; right: 6px; top: 22%; width: 5px; height: 40%; background: #8aa0b2; border-radius: 3px; }
    .gf-door-top { top: 6%; height: 30%; }
    .gf-door-bot { top: 40%; height: 56%; }
    .gf-frozen { position: absolute; left: 50%; bottom: 2%; height: 92%; transform: translateX(-50%); opacity: 0; filter: hue-rotate(150deg) saturate(.7) brightness(1.25); }
    .gf-ice { position: absolute; inset: 0; background: linear-gradient(135deg, rgba(200,235,255,.55), rgba(255,255,255,.25)); opacity: 0; }
    .gf-ice::after { content: '❄️'; position: absolute; right: 4px; top: 0; font-size: 1.1rem; }
`;
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ---------- เจด (มาสคอตของ runtime) · หาแบบ lazy เพราะ MascotTalk.create ทำงานหลังไฟล์นี้โหลด ---------- */
  var M = null, jade = null;
  function MM(ctx) {
    if (ctx && ctx.mascot) { M = ctx.mascot; }
    if (!M) { try { M = (window.MascotTalk && window.MascotTalk.get && window.MascotTalk.get('jade')) || null; } catch (e) { M = null; } }
    jade = M ? M.el : null;
    return M;
  }
  function readSentence(el, text) {
    if (!text) return;
    if (summaryActive()) lastEndLine = text;   // ประโยคล่าสุดบนหน้าสรุป (แตะเจดแล้วพูดซ้ำ)
    var m = MM(); if (m) m.say(text);
  }
  function stopReading() { var m = MM(); if (m) m.stop(); }

  /* ================== 🐱 แมวหน้าสรุปผล + ป้อน + ลูบ + ระเบิด (ย้ายจาก runtime) ================== */
  /* ============================================================
     🐱 รูปแมวหน้าสรุปผล: อารมณ์เปลี่ยนตามคะแนน
     0% ร้องไห้ในมุมห้อง (เห็นแต่หลัง) → 100% ถูกหวยถือปลา
     ============================================================ */
  function catMoodSvg(pct) {
      const O = '#f4a259', OD = '#d9822b', CREAM = '#fde3c4', INK = '#3b2a1a', PINK = '#f5a5b8', TEAR = '#6db3ec';
      const head = '<circle cx="150" cy="108" r="56" fill="' + O + '"/>' +
          '<path d="M150 54 L150 72 M136 57 L139 71 M164 57 L161 71" stroke="' + OD + '" stroke-width="5" stroke-linecap="round" fill="none"/>';
      const muzzle = '<ellipse cx="150" cy="128" rx="26" ry="17" fill="' + CREAM + '"/>' +
          '<path d="M144 119 L156 119 L150 126 Z" fill="' + PINK + '"/>';
      const whiskers = '<path d="M118 128 L88 122 M118 134 L88 138 M182 128 L212 122 M182 134 L212 138" stroke="#8a6a4a" stroke-width="2.5" stroke-linecap="round" fill="none"/>';
      const earsUp = '<polygon points="100,72 108,26 142,58" fill="' + O + '"/><polygon points="200,72 192,26 158,58" fill="' + O + '"/>' +
          '<polygon points="108,62 112,40 130,57" fill="' + PINK + '"/><polygon points="192,62 188,40 170,57" fill="' + PINK + '"/>';
      const earsDroop = '<polygon points="96,84 76,58 132,64" fill="' + O + '"/><polygon points="204,84 224,58 168,64" fill="' + O + '"/>' +
          '<polygon points="100,78 88,64 124,67" fill="' + PINK + '"/><polygon points="200,78 212,64 176,67" fill="' + PINK + '"/>';
      const body = '<ellipse cx="150" cy="200" rx="58" ry="52" fill="' + O + '"/>' +
          '<ellipse cx="150" cy="212" rx="32" ry="34" fill="' + CREAM + '"/>' +
          '<ellipse cx="120" cy="249" rx="20" ry="11" fill="' + O + '"/><ellipse cx="180" cy="249" rx="20" ry="11" fill="' + O + '"/>';
      const tailUp = '<path d="M200 220 C252 214 258 156 236 138" stroke="' + O + '" stroke-width="16" stroke-linecap="round" fill="none"/>';
      const tailDown = '<path d="M200 228 C246 240 252 252 226 254" stroke="' + O + '" stroke-width="16" stroke-linecap="round" fill="none"/>';
      const fish = function(x, y, rot, sc) {
          return '<g transform="translate(' + x + ',' + y + ') rotate(' + rot + ') scale(' + sc + ')">' +
              '<polygon points="-28,0 -52,-15 -52,15" fill="#5a98cc"/>' +
              '<ellipse rx="34" ry="16" fill="#7fb5e6"/>' +
              '<path d="M-4 -13 Q2 0 -4 13" stroke="#cfe6f8" stroke-width="3" fill="none"/>' +
              '<circle cx="18" cy="-3" r="3.6" fill="' + INK + '"/></g>';
      };
      const teardrop = function(x, y) {
          return '<path transform="translate(' + x + ',' + y + ')" d="M0 -8 Q7 2 0 7 Q-7 2 0 -8Z" fill="' + TEAR + '"/>';
      };


      /* ⚙ หมายเหตุ v1.1.0:
   - aspect-ratio inline → ผูก height↔width ให้ browser recompute ทุกครั้งที่ viewport เปลี่ยน (แก้บั๊ก fullscreen)
   - preserveAspectRatio: ระบุชัดเจนแทนพึ่งค่า default
   - width/height/display inline: กัน CSS ภายนอกที่อาจ override ในอนาคต
   - viewBox ยังคง 0 0 300 270 → พิกัด drawing ไม่เปลี่ยน · pointer events ผ่าน getScreenCTM() ยังทำงานเหมือนเดิม */
      const wrap = function(label, bg, inner) {
          return '<svg viewBox="0 0 300 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '"' +
           ' preserveAspectRatio="xMidYMid meet"' +
           ' style="display:block;width:100%;height:auto;aspect-ratio:300/270;">' +
           bg + inner + '</svg>';
      };

      const bgCircle = function(c) { return '<circle cx="150" cy="140" r="132" fill="' + c + '"/>'; };

      /* ---- 0%: ร้องไห้อยู่ในมุมห้อง เห็นแต่ด้านหลัง ---- */
      if (pct <= 0) {
          return wrap('แมวหันหลังร้องไห้อยู่ในมุมห้อง', '',
              '<rect width="300" height="270" fill="#e9edf3"/>' +
              '<polygon points="0,0 150,28 150,205 0,240" fill="#cdd6e2"/>' +
              '<polygon points="150,28 300,0 300,240 150,205" fill="#b7c3d4"/>' +
              '<polygon points="0,240 150,205 300,240 300,270 0,270" fill="#8f9bb0"/>' +
              '<line x1="150" y1="28" x2="150" y2="205" stroke="#9aa8bd" stroke-width="3"/>' +
              '<ellipse cx="150" cy="238" rx="66" ry="9" fill="#8ec5f0" opacity=".85"/>' +
              '<ellipse cx="150" cy="238" rx="40" ry="5" fill="none" stroke="#c6e4fa" stroke-width="2"/>' +
              '<g class="cat-sob">' +
                '<path d="M198 214 C238 222 252 238 224 247" stroke="' + O + '" stroke-width="15" stroke-linecap="round" fill="none"/>' +
                '<ellipse cx="150" cy="190" rx="54" ry="46" fill="' + O + '"/>' +
                '<path d="M122 172 Q150 184 178 172 M126 192 Q150 204 174 192" stroke="' + OD + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
                '<ellipse cx="122" cy="234" rx="17" ry="9" fill="' + O + '"/><ellipse cx="178" cy="234" rx="17" ry="9" fill="' + O + '"/>' +
                '<polygon points="110,104 108,66 142,90" fill="' + O + '"/><polygon points="190,104 192,66 158,90" fill="' + O + '"/>' +
                '<circle cx="150" cy="130" r="42" fill="' + O + '"/>' +
                '<path d="M150 92 L150 108 M137 95 L139 107 M163 95 L161 107" stroke="' + OD + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
                '<circle cx="118" cy="152" r="12" fill="' + O + '" stroke="' + OD + '" stroke-width="3"/>' +
                '<circle cx="182" cy="152" r="12" fill="' + O + '" stroke="' + OD + '" stroke-width="3"/>' +
              '</g>' +
              teardrop(104, 168) + teardrop(196, 170) + teardrop(98, 196) + teardrop(203, 200) +
              '<path d="M104 178 L104 226 M196 180 L196 226" stroke="' + TEAR + '" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round" fill="none"/>' +
              '<text x="12" y="48" font-size="20" fill="#5b6b82" font-family="sans-serif">ฮือ… ฮือ…</text>'
          );
      }

      /* ---- 1-25%: ร้องไห้หนัก ---- */
      if (pct <= 25) {
          return wrap('แมวร้องไห้หนักมาก', bgCircle('#dde7f3'),
              '<ellipse cx="150" cy="258" rx="70" ry="8" fill="#8ec5f0" opacity=".8"/>' +
              '<g class="cat-sob"><g class="pet-cat">' + tailDown + body + earsDroop + head + muzzle + whiskers +
              '<path d="M113 106 Q127 118 141 106 M159 106 Q173 118 187 106" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
              '<path class="pet-brows" d="M110 96 L138 86 M190 96 L162 86" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
              '<ellipse cx="150" cy="144" rx="11" ry="9" fill="#7a2a2a"/>' +
              '<path class="pet-tears" d="M127 112 C122 140 118 160 120 190 M173 112 C178 140 182 160 180 190" stroke="' + TEAR + '" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/>' +
              teardrop(120, 198) + teardrop(180, 198) + '</g></g>'
          );
      }

      /* ---- 26-50%: เศร้า ---- */
      if (pct <= 50) {
          const lid = function(x) {
              return '<g class="pet-lid"><rect x="' + x + '" y="96" width="19" height="19" fill="' + O + '"/>' +
                  '<path d="M' + (x + .5) + ' 115 H' + (x + 18.5) + '" stroke="' + OD + '" stroke-width="2" stroke-linecap="round"/></g>';
          };
          return wrap('แมวเศร้า', bgCircle('#e6eef7'),
              '<g class="pet-cat">' + tailDown + body + earsDroop + head + muzzle + whiskers +
              '<circle cx="127" cy="106" r="7.5" fill="' + INK + '"/><circle cx="173" cy="106" r="7.5" fill="' + INK + '"/>' +
              '<circle cx="129.5" cy="103" r="2.4" fill="#fff"/><circle cx="175.5" cy="103" r="2.4" fill="#fff"/>' +
              lid(117.5) + lid(163.5) +
              '<path d="M112 98 L138 88 M188 98 L162 88" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
              '<path d="M138 146 Q150 133 162 146" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
              teardrop(116, 124) + '</g>'
          );
      }

      /* ---- 51-75%: สบาย ๆ ยิ้มเล็ก ---- */
      if (pct <= 75) {
          return wrap('แมวยิ้มเล็กน้อย', bgCircle('#fdf1d6'),
              '<g class="pet-cat">' + tailUp + body + earsUp + head + muzzle + whiskers +
              '<g class="pet-eyes"><circle cx="127" cy="106" r="7.5" fill="' + INK + '"/><circle cx="173" cy="106" r="7.5" fill="' + INK + '"/>' +
              '<circle cx="129.5" cy="103" r="2.4" fill="#fff"/><circle cx="175.5" cy="103" r="2.4" fill="#fff"/></g>' +
              '<path class="pet-closed" d="M117 106 Q127 115 137 106 M163 106 Q173 115 183 106" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
              '<circle class="pet-blush" cx="108" cy="128" r="9" fill="' + PINK + '"/><circle class="pet-blush" cx="192" cy="128" r="9" fill="' + PINK + '"/>' +
              '<path d="M138 136 Q150 147 162 136" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" fill="none"/></g>'
          );
      }

      /* ---- 76-99%: ดีใจมาก ---- */
      if (pct < 100) {
          return wrap('แมวดีใจมาก', bgCircle('#fff0b8'),
              '<g class="cat-bounce"><g class="pet-cat">' + tailUp + body + earsUp + head + muzzle + whiskers +
              '<path class="pet-eyes" d="M113 108 Q127 91 141 108 M159 108 Q173 91 187 108" stroke="' + INK + '" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
              '<path class="pet-closed" d="M114 106 Q127 119 140 106 M160 106 Q173 119 186 106" stroke="' + INK + '" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
              '<circle cx="108" cy="128" r="9" fill="' + PINK + '" opacity=".7"/><circle cx="192" cy="128" r="9" fill="' + PINK + '" opacity=".7"/>' +
              '<path d="M132 133 Q150 160 168 133 Z" fill="#7a2a2a"/><ellipse cx="150" cy="148" rx="9" ry="5" fill="#ef7f8e"/></g></g>' +
              '<path d="M50 70 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z M246 56 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#ffd23f" stroke="#e0a800" stroke-width="1.5"/>'
          );
      }

      /* ---- 100%: ถูกหวย! ชูปลา เหรียญและกระดาษแต่งร่วง ---- */
      const conf = [[40,40,'#ef476f',0],[78,24,'#06d6a0',.3],[118,12,'#ffd23f',.7],[188,16,'#118ab2',.2],[226,30,'#ef476f',.9],[262,48,'#06d6a0',.5],[20,92,'#ffd23f',1.1],[282,96,'#118ab2',.6]]
          .map(function(c) { return '<rect class="conf" style="animation-delay:' + c[3] + 's" x="' + c[0] + '" y="' + c[1] + '" width="9" height="14" rx="2" fill="' + c[2] + '" transform="rotate(' + (c[0] * 3 % 60) + ' ' + c[0] + ' ' + c[1] + ')"/>'; }).join('');
      /* 🌧️ ฝนของกินแมว: ปลา ปลาแห้ง/ขนม แคทนิป กุ้ง นม น่องไก่ */
      const foodArt = {
          fish: function(a, b) {
              return '<polygon points="-13,0 -25,-8 -25,8" fill="' + b + '" stroke="#3f6f9a" stroke-width="1.2" stroke-linejoin="round"/>' +
                  '<ellipse rx="15" ry="8.5" fill="' + a + '" stroke="#3f6f9a" stroke-width="1.2"/>' +
                  '<path d="M-1 -7 Q3 0 -1 7" stroke="#e6f3fc" stroke-width="2" fill="none"/>' +
                  '<circle cx="9" cy="-2" r="1.9" fill="#3b2a1a"/>';
          },
          biscuit: function() {
              return '<polygon points="-12,0 -22,-8 -22,8" fill="#c98a45" stroke="#8a5a28" stroke-width="1.2" stroke-linejoin="round"/>' +
                  '<ellipse rx="14" ry="8" fill="#e0a560" stroke="#8a5a28" stroke-width="1.2"/>' +
                  '<circle cx="8" cy="-2" r="1.8" fill="#6b4220"/><circle cx="-2" cy="3" r="1.2" fill="#b57a3a"/><circle cx="2" cy="-3" r="1.2" fill="#b57a3a"/>';
          },
          catnip: function() {
              return '<path d="M0 16 L0 -14" stroke="#3f8f4a" stroke-width="2.4" stroke-linecap="round"/>' +
                  '<ellipse cx="-8" cy="-6" rx="9" ry="4.2" transform="rotate(-35 -8 -6)" fill="#6cc070" stroke="#3f8f4a" stroke-width="1"/>' +
                  '<ellipse cx="8" cy="-1" rx="9" ry="4.2" transform="rotate(35 8 -1)" fill="#7ad07e" stroke="#3f8f4a" stroke-width="1"/>' +
                  '<ellipse cx="-8" cy="6" rx="9" ry="4.2" transform="rotate(-35 -8 6)" fill="#6cc070" stroke="#3f8f4a" stroke-width="1"/>' +
                  '<ellipse cx="0" cy="-15" rx="4" ry="7" fill="#8ad98e" stroke="#3f8f4a" stroke-width="1"/>';
          },
          shrimp: function() {
              return '<path d="M-12 -8 C6 -17 18 0 5 12 C-1 17 -10 13 -11 8" stroke="#ff7a5c" stroke-width="9" stroke-linecap="round" fill="none"/>' +
                  '<path d="M-6 -10 L-4 -3 M2 -9 L3 -1 M9 -3 L8 4 M10 5 L6 9" stroke="#ffb199" stroke-width="2" stroke-linecap="round"/>' +
                  '<path d="M-10 8 L-18 4 M-10 8 L-17 13" stroke="#ff7a5c" stroke-width="3.5" stroke-linecap="round"/>' +
                  '<circle cx="-9" cy="-9" r="1.8" fill="#3b2a1a"/>';
          },
          milk: function() {
              return '<rect x="-8" y="-6" width="16" height="20" rx="4" fill="#ffffff" stroke="#8aa4b8" stroke-width="1.4"/>' +
                  '<rect x="-4.5" y="-14" width="9" height="9" rx="1.5" fill="#ffffff" stroke="#8aa4b8" stroke-width="1.4"/>' +
                  '<rect x="-5.5" y="-18" width="11" height="5" rx="2" fill="#f5a5b8" stroke="#c9758c" stroke-width="1"/>' +
                  '<circle cx="0" cy="4" r="3.6" fill="#8ec5f0"/>';
          },
          drumstick: function() {
              return '<rect x="3" y="-3" width="17" height="6" rx="3" fill="#fff4e0" stroke="#b89a70" stroke-width="1.2"/>' +
                  '<circle cx="21" cy="-3.5" r="3" fill="#fff4e0" stroke="#b89a70" stroke-width="1.2"/><circle cx="21" cy="3.5" r="3" fill="#fff4e0" stroke="#b89a70" stroke-width="1.2"/>' +
                  '<ellipse cx="-6" cy="0" rx="13" ry="10" fill="#c97b3c" stroke="#8a4f22" stroke-width="1.4"/>' +
                  '<path d="M-12 -4 Q-6 -8 0 -3" stroke="#e2a066" stroke-width="2" fill="none" stroke-linecap="round"/>';
          }
      };
      /* [x, y, ชนิด, หน่วงเวลา(วิ), ความเร็ว(วิ), หมุน(องศา), แกว่งซ้ายขวา(px), พารามิเตอร์สี] */
      const foodDrops = [
          [26, 26, 'fish', -0.1, 3.2, -25, 10, ['#7fb5e6', '#5a98cc']],
          [64, 18, 'catnip', -1.6, 3.0, 20, -8],
          [100, 24, 'shrimp', -0.8, 3.4, -15, 8],
          [138, 14, 'milk', -2.2, 3.1, 12, -6],
          [176, 24, 'biscuit', -1.2, 2.9, 25, 10],
          [214, 16, 'fish', -2.6, 3.3, 30, -10, ['#f0a8a0', '#d9827a']],
          [252, 26, 'catnip', -0.5, 3.0, -30, 8],
          [44, 70, 'drumstick', -2.0, 3.5, -20, -8],
          [236, 74, 'shrimp', -1.0, 3.2, 20, 10],
          [20, 120, 'milk', -2.8, 3.0, -12, 6]
      ];
      const foodRain = foodDrops.map(function(f) {
          const art = foodArt[f[2]](f[7] && f[7][0], f[7] && f[7][1]);
          return '<g class="food" data-kind="' + f[2] + '" style="animation-delay:' + (f[3] * 2) + 's;animation-duration:' + (f[4] * 2) + 's;--sway:' + f[6] + 'px">' +
              '<g transform="translate(' + f[0] + ',' + f[1] + ') rotate(' + f[5] + ') scale(1.3)">' +
              '<circle r="24" fill="rgba(0,0,0,0)" pointer-events="all"/>' + art + '</g></g>';
      }).join('');
      return wrap('แมวถูกหวย ชูปลาดีใจสุดขีด', bgCircle('#ffe58a'),
          conf +
          '<g class="cat-bounce" id="cat100">' + tailUp +
          body +
          '<path d="M104 172 L70 126" stroke="' + O + '" stroke-width="24" stroke-linecap="round" fill="none"/>' +
          '<path d="M196 172 L230 118" stroke="' + O + '" stroke-width="24" stroke-linecap="round" fill="none"/>' +
          '<circle cx="68" cy="122" r="14" fill="' + O + '"/><circle cx="232" cy="114" r="14" fill="' + O + '"/>' +
          fish(244, 84, -25, 1) +
          earsUp + head + muzzle + whiskers +
          '<path d="M127 90 L131 100 L141 104 L131 108 L127 118 L123 108 L113 104 L123 100 Z" fill="#ffd23f" stroke="#b8860b" stroke-width="2"/>' +
          '<path d="M173 90 L177 100 L187 104 L177 108 L173 118 L169 108 L159 104 L169 100 Z" fill="#ffd23f" stroke="#b8860b" stroke-width="2"/>' +
          '<circle cx="106" cy="130" r="9" fill="' + PINK + '" opacity=".75"/><circle cx="194" cy="130" r="9" fill="' + PINK + '" opacity=".75"/>' +
          '<path d="M128 131 Q150 170 172 131 Z" fill="#7a2a2a"/><ellipse cx="150" cy="152" rx="11" ry="6" fill="#ef7f8e"/></g>' +
          foodRain
      );
  }


  /* ============================================================
     🖐️ ป้อนอาหารแมว (เฉพาะตอนได้ 100%): ลากอาหารไปที่ปากแมว
     ============================================================ */
  const FEED_LABELS = { fish: 'ปลา', biscuit: 'ขนมปลา', catnip: 'แคทนิป', shrimp: 'กุ้ง', milk: 'นม', drumstick: 'น่องไก่' };
  let feedCtx = null;
  function feedSound(kind) {
      try {
          feedCtx = feedCtx || new (window.AudioContext || window.webkitAudioContext)();
          if (feedCtx.state === 'suspended') feedCtx.resume().catch(function() {});
          const t = feedCtx.currentTime;
          if (kind === 'milk') { /* เสียงเลียนม: ติ๋ง ๆ ๆ */
              [0, 0.14, 0.28].forEach(function(d, i) {
                  const o = feedCtx.createOscillator(), g = feedCtx.createGain();
                  o.type = 'sine';
                  o.frequency.setValueAtTime(520 - i * 60, t + d);
                  o.frequency.exponentialRampToValueAtTime(260, t + d + 0.1);
                  g.gain.setValueAtTime(0.0001, t + d);
                  g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.02);
                  g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12);
                  o.connect(g); g.connect(feedCtx.destination);
                  o.start(t + d); o.stop(t + d + 0.14);
              });
          } else { /* เสียงเคี้ยว: กรุบ ๆ ๆ */
              [0, 0.12, 0.25].forEach(function(d) {
                  const n = Math.floor(feedCtx.sampleRate * 0.07);
                  const buf = feedCtx.createBuffer(1, n, feedCtx.sampleRate);
                  const data = buf.getChannelData(0);
                  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
                  const src = feedCtx.createBufferSource(); src.buffer = buf;
                  const f = feedCtx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.9;
                  const g = feedCtx.createGain(); g.gain.value = 0.35;
                  src.connect(f); f.connect(g); g.connect(feedCtx.destination);
                  src.start(t + d);
              });
          }
      } catch (e) {}
  }

  function setupFeeding(svg, hintEl) {
      if (!svg) return;
      const cat = svg.querySelector('#cat100');
      const MOUTH = { x: 150, y: 150 }, RADIUS = 42;
      let eatenCount = 0, munchTimer = null;
      svg.style.touchAction = 'none';

      function toSvg(clientX, clientY) {
          const pt = svg.createSVGPoint();
          pt.x = clientX; pt.y = clientY;
          const m = svg.getScreenCTM();
          return m ? pt.matrixTransform(m.inverse()) : { x: clientX, y: clientY };
      }
      function centerOf(el) {
          const r = el.getBoundingClientRect();
          return toSvg(r.left + r.width / 2, r.top + r.height / 2);
      }
      function munch() {
          if (!cat) return;
          cat.classList.remove('cat-bounce', 'cat-munch');
          void cat.getBoundingClientRect();
          cat.classList.add('cat-munch');
          clearTimeout(munchTimer);
          munchTimer = setTimeout(function() {
              cat.classList.remove('cat-munch');
              cat.classList.add('cat-bounce');
          }, 650);
      }
      function hearts() {
          for (let i = 0; i < 3; i++) {
              const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
              g.setAttribute('transform', 'translate(' + (MOUTH.x - 26 + i * 26 + (Math.random() * 10 - 5)) + ',' + (MOUTH.y - 34) + ')');
              g.innerHTML = '<path class="heart-pop" style="--hx:' + Math.round(Math.random() * 24 - 12) + 'px;animation-delay:' + (i * 0.12) + 's;opacity:0" d="M0 5 C-12 -4 -9 -14 0 -8 C9 -14 12 -4 0 5Z" fill="#ff5d8f" stroke="#d93b6e" stroke-width="1"/>';
              svg.appendChild(g);
              setTimeout(function() { if (g.parentNode) g.parentNode.removeChild(g); }, 1600);
          }
      }
      function respawn(item) {
          item.classList.remove('held', 'eaten');
          item.style.transition = 'none';
          item.style.transform = '';
          item.style.opacity = '';
          item.style.animationDelay = (Math.random() * 1.6).toFixed(2) + 's';
      }

      svg.addEventListener('pointerdown', function(e) {
          const item = e.target.closest ? e.target.closest('.food') : null;
          if (!item || item.classList.contains('eaten')) return;
          e.preventDefault();

          const kind = item.getAttribute('data-kind');
          const c0 = centerOf(item);                 /* ตำแหน่งตอนกำลังตก */
          item.classList.add('held');                /* หยุดการตก */
          item.style.transition = 'none';
          item.style.opacity = '1';
          svg.appendChild(item);                     /* ยกขึ้นมาอยู่บนสุด */
          const c1 = centerOf(item);                 /* ตำแหน่งฐานเมื่อไม่มีแอนิเมชัน */
          const p0 = toSvg(e.clientX, e.clientY);
          const tx0 = c0.x - c1.x, ty0 = c0.y - c1.y;
          let tx = tx0, ty = ty0;
          const apply = function() { item.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(1.2)'; };
          apply();
          try { item.setPointerCapture(e.pointerId); } catch (_) {}

          const onMove = function(ev) {
              const p = toSvg(ev.clientX, ev.clientY);
              tx = tx0 + (p.x - p0.x);
              ty = ty0 + (p.y - p0.y);
              apply();
          };
          const onUp = function() {
              item.removeEventListener('pointermove', onMove);
              item.removeEventListener('pointerup', onUp);
              item.removeEventListener('pointercancel', onUp);
              const cx = c1.x + tx, cy = c1.y + ty;
              const near = Math.hypot(cx - MOUTH.x, cy - MOUTH.y) <= RADIUS;
              if (near) { /* กินอาหาร */
                  item.classList.add('eaten');
                  item.style.transition = 'transform .22s ease-in, opacity .22s';
                  item.style.transform = 'translate(' + (MOUTH.x - c1.x) + 'px,' + (MOUTH.y - c1.y) + 'px) scale(.15)';
                  item.style.opacity = '0';
                  eatenCount++;
                  munch(); hearts(); feedSound(kind);
                  if (hintEl) hintEl.textContent = (kind === 'milk' ? '🥛 แมวดื่มนมแล้ว!' : '😋 แมวกิน' + (FEED_LABELS[kind] || 'อาหาร') + 'แล้ว!') + ' (ป้อนไปแล้ว ' + eatenCount + ' ครั้ง)';
                  setTimeout(function() { respawn(item); }, 800);
              } else { /* ปล่อยไม่ถูกปาก: จางหาย แล้วตกลงมาใหม่ */
                  item.classList.add('eaten');
                  item.style.transition = 'opacity .25s';
                  item.style.opacity = '0';
                  setTimeout(function() { respawn(item); }, 350);
              }
          };
          item.addEventListener('pointermove', onMove);
          item.addEventListener('pointerup', onUp);
          item.addEventListener('pointercancel', onUp);
      });
  }


  /* ============================================================
     🤚 ลูบแมว (ทุกคะแนน ยกเว้น 0% ที่ไม่ตอบสนอง และ 100% ที่ป้อนอาหารแทน)
     - คะแนนสูง: หลับตาพริ้ม + ครางกรืด ๆ ตราบที่ยังลูบอยู่
     - คะแนนต่ำ: แค่หรี่ตา/ใจเย็นลงนิดหน่อย
     ============================================================ */
  let purrNodes = null;
  function purrStart(level) {
      try {
          feedCtx = feedCtx || new (window.AudioContext || window.webkitAudioContext)();
          if (feedCtx.state === 'suspended') feedCtx.resume().catch(function() {});
          if (purrNodes) return;
          const ctx = feedCtx, t = ctx.currentTime;
          const len = ctx.sampleRate * 2;
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const d = buf.getChannelData(0);
          let last = 0;
          for (let i = 0; i < len; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 6; } /* เสียงทุ้มต่ำ */
          const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.8;
          const am = ctx.createGain(); am.gain.value = level;               /* ระดับเสียงหลัก */
          const lfo = ctx.createOscillator(); lfo.frequency.value = 25;      /* ครางประมาณ 25 ครั้ง/วินาที */
          const depth = ctx.createGain(); depth.gain.value = level * 0.9;
          lfo.connect(depth); depth.connect(am.gain);
          const env = ctx.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(1, t + 0.18);
          noise.connect(lp); lp.connect(am); am.connect(env); env.connect(ctx.destination);
          noise.start(t); lfo.start(t);
          purrNodes = { noise: noise, lfo: lfo, env: env };
      } catch (e) { purrNodes = null; }
  }
  function purrStop() {
      if (!purrNodes) return;
      const n = purrNodes; purrNodes = null;
      try {
          const t = feedCtx.currentTime;
          n.env.gain.cancelScheduledValues(t);
          n.env.gain.setValueAtTime(Math.max(n.env.gain.value, 0.0001), t);
          n.env.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
          n.noise.stop(t + 0.3); n.lfo.stop(t + 0.3);
      } catch (e) {}
  }

  function setupPetting(svg, pct, hintEl, opts) {
      if (!svg || pct <= 0 || pct >= 100) return;
      opts = opts || {};
      const LIMIT_MS = opts.limitMs || 60000;    /* ลูบสะสมครบ 1 นาที = ระเบิด */
      const SWELL_MS = opts.swellMs || 1500;     /* แมวพองตัวก่อนระเบิด */
      const PIT_MS = opts.pitMs || 10000;        /* หลุมอยู่ 10 วินาทีแล้วทุกอย่างรีเซ็ต */
      const tier = pct <= 25 ? 1 : pct <= 50 ? 2 : pct <= 75 ? 3 : 4;
      svg.classList.add('pet-t' + tier);
      svg.style.touchAction = 'none';

      const zone = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      zone.setAttribute('class', 'pet-zone');
      zone.setAttribute('x', 85); zone.setAttribute('y', 40);
      zone.setAttribute('width', 130); zone.setAttribute('height', 220);
      zone.setAttribute('fill', 'rgba(0,0,0,0)');
      zone.setAttribute('pointer-events', 'all');
      svg.appendChild(zone);

      const baseText = '🤚 ลองลูบแมวดูสิ! ลากนิ้ว (หรือเมาส์) บนตัวแมว';
      const petText = {
          1: '🥺 แมวหายสะอื้นนิดหน่อย...',
          2: '😌 แมวหรี่ตาลงนิดหน่อย',
          3: '😊 แมวหลับตาพริ้ม... กรืด ๆ',
          4: '😻 แมวหลับตาครางกรืด ๆ อย่างมีความสุข!'
      }[tier];
      if (hintEl) { hintEl.style.display = 'block'; hintEl.textContent = baseText; }

      let petting = false, purring = false, lastPt = null, idleTimer = null, heartTimer = null;
      function toSvg(x, y) {
          const pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
          const m = svg.getScreenCTM();
          return m ? pt.matrixTransform(m.inverse()) : { x: x, y: y };
      }
      function inZone(p) { return p.x >= 85 && p.x <= 215 && p.y >= 40 && p.y <= 260; }
      function heart() {
          const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          g.setAttribute('transform', 'translate(' + (130 + Math.random() * 40) + ',70)');
          g.innerHTML = '<path class="heart-pop" style="--hx:' + Math.round(Math.random() * 30 - 15) + 'px;opacity:0" d="M0 5 C-12 -4 -9 -14 0 -8 C9 -14 12 -4 0 5Z" fill="#ff7aa5" stroke="#d93b6e" stroke-width="1"/>';
          svg.appendChild(g);
          setTimeout(function() { if (g.parentNode) g.parentNode.removeChild(g); }, 1300);
      }
      function stop() {
          petting = false;
          clearInterval(heartTimer); heartTimer = null;
          clearTimeout(idleTimer);
          svg.classList.remove('pet-on', 'purring');
          if (purring) { purring = false; purrStop(); }
          if (hintEl) hintEl.textContent = baseText;
      }
      let exploded = false;   /* ระเบิดแล้ว = ลูบไม่ได้อีก (ตอนนี้เหลือแต่หลุม) */
      function poke() {
          if (exploded) return;
          if (!petting) {
              petting = true;
              svg.classList.add('pet-on');
              if (hintEl) hintEl.textContent = petText;
          }
          if (tier >= 3 && !purring) {
              purring = true;
              svg.classList.add('purring');
              purrStart(tier === 4 ? 0.16 : 0.09);
              heartTimer = setInterval(heart, 900);
              heart();
          }
          clearTimeout(idleTimer);
          idleTimer = setTimeout(stop, 450); /* หยุดลูบเมื่อไหร่ แมวหยุดครางเมื่อนั้น */
      }

      /* ---------- 🤫 ความลับ: ระเบิด ---------- */
      let pettedMs = 0;
      const NS = 'http://www.w3.org/2000/svg';
      const box = svg.parentNode;
      /* แมวที่ได้ 0–50% กำลังเศร้า เลยไม่ระเบิด; 51–99% ระเบิดเพราะกำลังแกล้งเล่นกับเรา */
      const CAN_EXPLODE = pct > 50;
      const tickTimer = !CAN_EXPLODE ? null : setInterval(function() {
          if (!svg.isConnected) { clearInterval(tickTimer); return; }
          if (petting && !exploded) {
              pettedMs += 250;
              if (pettedMs >= LIMIT_MS) explode();
          }
      }, 250);

      function fx(markup) {
          const g = document.createElementNS(NS, 'g');
          g.setAttribute('class', 'fx');
          g.innerHTML = markup;
          svg.appendChild(g);
          return g;
      }
      function fuseSound() {
          try {
              feedCtx = feedCtx || new (window.AudioContext || window.webkitAudioContext)();
              if (feedCtx.state === 'suspended') feedCtx.resume().catch(function() {});
              const t = feedCtx.currentTime, o = feedCtx.createOscillator(), g = feedCtx.createGain();
              o.type = 'sawtooth';
              o.frequency.setValueAtTime(180, t);
              o.frequency.exponentialRampToValueAtTime(1400, t + SWELL_MS / 1000);
              g.gain.setValueAtTime(0.0001, t);
              g.gain.exponentialRampToValueAtTime(0.07, t + 0.2);
              g.gain.setValueAtTime(0.07, t + SWELL_MS / 1000 - 0.05);
              g.gain.exponentialRampToValueAtTime(0.0001, t + SWELL_MS / 1000);
              o.connect(g); g.connect(feedCtx.destination);
              o.start(t); o.stop(t + SWELL_MS / 1000 + 0.05);
          } catch (e) {}
      }
      function boomSound() {
          try {
              feedCtx = feedCtx || new (window.AudioContext || window.webkitAudioContext)();
              const ctx = feedCtx, t = ctx.currentTime;
              const n = Math.floor(ctx.sampleRate * 1.3);
              const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
              for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
              const src = ctx.createBufferSource(); src.buffer = buf;
              const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
              lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(110, t + 1.1);
              const g = ctx.createGain(); g.gain.value = 0.7;
              src.connect(lp); lp.connect(g); g.connect(ctx.destination); src.start(t);
              const o = ctx.createOscillator(), og = ctx.createGain();
              o.type = 'sine';
              o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.7);
              og.gain.setValueAtTime(0.8, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
              o.connect(og); og.connect(ctx.destination); o.start(t); o.stop(t + 0.85);
          } catch (e) {}
      }

      function explode() {
          if (exploded) return;
          exploded = true;
          clearInterval(tickTimer);
          stop();                                   /* หยุดคราง/หยุดลูบ */
          if (zone.parentNode) zone.parentNode.removeChild(zone);
          svg.classList.add('pet-bomb');            /* แมวพองตัว ตัวแดง สั่นระรัว */
          if (hintEl) hintEl.textContent = '😏 แมวตัวสั่น ทำหน้าเจ้าเล่ห์... กำลังจะแกล้งเล่นกับเธอ!?';
          fuseSound();
          setTimeout(boom, SWELL_MS);
      }

      function boom() {
          if (!svg.isConnected) return;
          document.dispatchEvent(new CustomEvent('cat-exploded'));
          const cat = svg.querySelector('.pet-cat');
          if (cat) cat.style.display = 'none';
          svg.classList.remove('pet-bomb');
          boomSound();

          /* แฟลช + ลูกไฟ + คลื่นกระแทก */
          fx('<rect class="fx-flash" x="-10" y="-10" width="320" height="290" fill="#fff"/>');
          fx('<circle class="fx-ball" cx="150" cy="150" r="75" fill="#ff3b1d"/><circle class="fx-ball" style="animation-delay:.05s" cx="150" cy="150" r="58" fill="#ff9d1c"/><circle class="fx-ball" style="animation-delay:.1s" cx="150" cy="150" r="38" fill="#ffe45c"/>');
          fx('<circle class="fx-ring" cx="150" cy="150" r="60" fill="none" stroke="#fff" stroke-width="6"/>');

          /* ขนแมวหลุดกระจาย แล้วค่อย ๆ ร่วงลง (ไม่มีอวัยวะหรือชิ้นส่วนอื่น) */
          const furs = [
              '<path d="M0 0 Q4 -10 10 -3 Q5 -3 0 0Z" fill="#f4a259"/>',
              '<path d="M0 0 Q3 -12 9 -4 Q4 -3 0 0Z" fill="#d9822b"/>',
              '<path d="M0 0 Q6 -9 15 -5" stroke="#f4a259" stroke-width="3" stroke-linecap="round" fill="none"/>',
              '<path d="M0 0 Q5 -10 12 -8 Q16 -6 18 -2" stroke="#d9822b" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
              '<path d="M0 0 Q3 -8 8 -3 Q4 -2 0 0Z" fill="#fde3c4"/>',
              '<path d="M0 0 Q7 -6 13 -1" stroke="#fde3c4" stroke-width="3" stroke-linecap="round" fill="none"/>'
          ];
          let deb = '';
          for (let i = 0; i < 30; i++) {
              const a = (i / 30) * Math.PI * 2 + Math.random() * 0.3, dist = 70 + Math.random() * 90;
              const dx = Math.round(Math.cos(a) * dist), dy = Math.round(Math.sin(a) * dist * 0.75);
              const rot = Math.round((Math.random() * 2 - 1) * 540);
              const sway = Math.round((Math.random() * 2 - 1) * 28);
              deb += '<g transform="translate(' + (144 + Math.random() * 12) + ',' + (140 + Math.random() * 16) + ') scale(' + (0.9 + Math.random() * 0.8).toFixed(2) + ')"><g class="fx-debris" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--rot:' + rot + 'deg;--sway:' + sway + 'px;animation-delay:' + (Math.random() * 0.15).toFixed(2) + 's">' + furs[i % furs.length] + '</g></g>';
          }
          fx(deb);
          fx('<text class="fx-text" x="150" y="150" text-anchor="middle" font-size="64" font-weight="900" font-family="Impact, \'Arial Black\', sans-serif" fill="#ffd23f" stroke="#c4301d" stroke-width="5" paint-order="stroke" stroke-linejoin="round">ตูม!!</text>');

          /* หลุมระเบิด + ควัน */
          const INKC = '#3b2a1a';
          fx('<g class="fx-pit">' +
              '<ellipse cx="150" cy="238" rx="92" ry="24" fill="#a07850"/>' +
              '<ellipse cx="150" cy="240" rx="76" ry="18" fill="#5a3f28"/>' +
              '<ellipse cx="150" cy="243" rx="58" ry="12" fill="#120b06"/>' +
              '<path d="M62 232 L48 224 M70 244 L52 250 M238 232 L252 224 M230 244 L248 250 M150 214 L150 205 M110 218 L102 208 M190 218 L198 208" stroke="#5a3f28" stroke-width="3" stroke-linecap="round"/>' +
              '<ellipse cx="60" cy="256" rx="6" ry="3.5" fill="#7a5a3a"/><ellipse cx="244" cy="258" rx="7" ry="4" fill="#7a5a3a"/><ellipse cx="96" cy="262" rx="4" ry="2.6" fill="#8a6a4a"/><ellipse cx="206" cy="264" rx="5" ry="3" fill="#8a6a4a"/>' +
            '</g>');
          let smoke = '';
          for (let i = 0; i < 6; i++) {
              smoke += '<circle class="fx-smoke" style="--sx:' + Math.round(Math.random() * 40 - 20) + 'px;animation-delay:' + (0.4 + i * 0.4) + 's" cx="' + (118 + i * 13) + '" cy="236" r="' + (9 + (i % 3) * 3) + '" fill="#8d8d95"/>';
          }
          fx(smoke);
          const eyes = fx('<g class="fx-eyes"><g class="blink">' +
              '<ellipse cx="132" cy="241" rx="8" ry="6" fill="#fff"/><circle cx="133" cy="241" r="3.2" fill="' + INKC + '"/>' +
              '<ellipse cx="168" cy="241" rx="8" ry="6" fill="#fff"/><circle cx="167" cy="241" r="3.2" fill="' + INKC + '"/></g></g>');

          /* ภาพสั่น + นับถอยหลัง */
          if (box) { box.classList.add('screen-shake'); setTimeout(function() { box.classList.remove('screen-shake'); }, 750); }
          let left = Math.round(PIT_MS / 1000);
          const setCount = function() { if (hintEl) hintEl.textContent = '🕳️ แมวแกล้งหายตัวเล่น เหลือแต่หลุม... จะกลับมาใน ' + left + ' วินาที'; };
          setCount();
          const cd = setInterval(function() {
              if (!svg.isConnected) { clearInterval(cd); return; }
              left--;
              if (left > 0) setCount();
              if (left === 2) { const ey = eyes.querySelector('.fx-eyes'); if (ey) ey.classList.add('on'); }  /* แอบมองจากในหลุม */
          }, 1000);

          /* ครบเวลา: รีเซ็ตทุกอย่างกลับเป็นปกติ */
          setTimeout(function() {
              clearInterval(cd);
              if (!svg.isConnected || !box) return;
              box.innerHTML = catMoodSvg(pct);
              document.dispatchEvent(new CustomEvent('cat-returned'));
              const fresh = box.querySelector('svg');
              if (fresh) {
                  fresh.classList.add('cat-return');
                  setTimeout(function() { fresh.classList.remove('cat-return'); }, 800);
                  setupPetting(fresh, pct, hintEl, opts);
                  if (hintEl) {
                      const joke = '😹 แมวแกล้งเล่นด้วยน่ะ! ไม่ได้เป็นอะไรหรอก';
                      hintEl.textContent = joke;
                      setTimeout(function() { if (hintEl.textContent === joke) hintEl.textContent = '🤚 ลองลูบแมวดูสิ! ลากนิ้ว (หรือเมาส์) บนตัวแมว'; }, 4000);
                  }
              }
          }, PIT_MS);
      }

      svg.addEventListener('pointerdown', function(e) {
          if (exploded) return;
          const p = toSvg(e.clientX, e.clientY);
          if (!inZone(p)) return;
          e.preventDefault();
          lastPt = p;
          poke();
      });
      svg.addEventListener('pointermove', function(e) {
          if (exploded) return;
          if (e.pointerType !== 'mouse' && e.buttons === 0) return;   /* นิ้ว/ปากกา ต้องแตะค้าง; เมาส์ลูบได้เลย */
          const p = toSvg(e.clientX, e.clientY);
          if (!inZone(p)) { lastPt = null; return; }
          if (lastPt && Math.hypot(p.x - lastPt.x, p.y - lastPt.y) >= 1.5) poke();
          lastPt = p;
      });
      const lift = function(e) { if (e.pointerType !== 'mouse') { lastPt = null; clearTimeout(idleTimer); idleTimer = setTimeout(stop, 120); } };
      svg.addEventListener('pointerup', lift);
      svg.addEventListener('pointercancel', lift);
      svg.addEventListener('pointerleave', function() { lastPt = null; clearTimeout(idleTimer); idleTimer = setTimeout(stop, 120); });
  }

  /* ================== 🎬 มุกตอนท้าย (ย้ายจาก runtime) ================== */
  var gameScreen = document.getElementById('screen-game');
  /* ---------- 🎬 มุกตอนท้าย ---------- */
  var summaryScreen = document.getElementById('screen-summary');
  var gagState = null, gagId = 0, gagBase = null, gagEls = [];
  var GUIDE_PET = 'ตอนนี้เธอลูบแมวได้นะ!';
  var GUIDE_SAD = 'ถ้าเธอลูบแมว แมวก็ไม่สนใจหรอกนะ เพราะมันเศร้ามาก';
  var GUIDE_FEED = 'เก่งมาก! ตอนนี้เธอป้อนอาหารแมวได้นะ ลากอาหารไปที่ปากแมวเลย!';
  var MELT_TEXT = 'อ๊ะ! ฉันกำลังละลาย!';
  var FINE_TEXT = 'ฉันไม่เป็นไรนะ! สบายดี!';
  var guideT = 0;
  var lastEndLine = null;   // ประโยคล่าสุดที่เจดพูดบนหน้าสรุป (แตะเจดแล้วพูดซ้ำ)
  var holding = false;      // เด็กกำลังจับกองน้ำของเจดอยู่หรือเปล่า

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function gagEl(tag, cls, css, html) {
    var e = document.createElement(tag);
    e.className = 'gag-el ' + (cls || '');
    if (css) e.style.cssText = css;
    if (html) e.innerHTML = html;
    document.body.appendChild(e);
    gagEls.push(e);
    return e;
  }
  function anim(el, frames, ms, extra) {
    var o = { duration: ms, fill: 'forwards', easing: 'ease-in-out' };
    for (var k in (extra || {})) o[k] = extra[k];
    return el.animate(frames, o).finished;
  }
  function cleanupGag() {
    gagId++;
    gagEls.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    gagEls = [];
    jade.getAnimations().forEach(function (a) { a.cancel(); });
    jade.style.visibility = '';
    jade.style.transformOrigin = '';
    gagState = null; gagBase = null; holding = false;
  }
  function makeGrabbable(pud) {
    if (!pud) return;
    pud.classList.add('grabbable');
    var off = null;
    pud.addEventListener('pointerdown', function (e) {
      if (!pud.classList.contains('grabbable')) return;
      e.preventDefault();
      try { pud.setPointerCapture(e.pointerId); } catch (_) {}
      var r = pud.getBoundingClientRect();
      off = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height };
      holding = true;
      pud.classList.add('held');
    });
    pud.addEventListener('pointermove', function (e) {
      if (!off || e.pointerId !== off.id) return;
      var x = Math.max(0, Math.min(window.innerWidth - off.w, e.clientX - off.dx));
      var y = Math.max(0, Math.min(window.innerHeight - off.h, e.clientY - off.dy));
      pud.style.left = x + 'px';
      pud.style.top = y + 'px';
    });
    function drop(e) {
      if (!off || (e && e.pointerId !== off.id)) return;
      off = null; holding = false;
      pud.classList.remove('held');
    }
    pud.addEventListener('pointerup', drop);
    pud.addEventListener('pointercancel', drop);
  }
  function summaryActive() { return summaryScreen.classList.contains('active'); }

  /* เจดบอกว่าลูบแมวได้ (เฉพาะตอนที่ลูบได้: 1–99%) */
  function scheduleEndGuide() {
    clearTimeout(guideT);
    lastEndLine = null;
    guideT = setTimeout(function () {
      if (!summaryActive() || gagState) return;
      var pct = parseInt((document.getElementById('stat-accuracy') || {}).textContent, 10);
      if (isNaN(pct)) return;
      stopReading();
      readSentence(null, pct >= 100 ? GUIDE_FEED : pct > 0 ? GUIDE_PET : GUIDE_SAD);   /* ไม่บอกเรื่องระเบิด/ละลาย — เป็นความลับให้เด็ก ๆ ค้นพบเอง */
    }, 1200);
  }

  /* 💥 แมวระเบิด → เจดละลาย */
  async function runMelt() {
    if (gagState || !summaryActive()) return;
    var id = ++gagId;
    gagState = 'melting';
    var r = jade.getBoundingClientRect();
    gagBase = { l: r.left, t: r.top, s: r.width };
    stopReading();
    readSentence(null, MELT_TEXT);
    jade.style.transformOrigin = 'bottom center';
    var b = gagBase, pw = b.s * 0.95, ph = b.s * 0.18;
    var pud = gagEl('div', 'gag-puddle', 'left:' + (b.l + (b.s - pw) / 2) + 'px;top:' + (b.t + b.s - ph - 2) + 'px;width:' + pw + 'px;height:' + ph + 'px;opacity:0;transform:scale(.2)');
    anim(pud, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)' }], 2200, { easing: 'ease-in', delay: 500 });
    await anim(jade, [
      { transform: 'scale(1,1)', opacity: 1 },
      { transform: 'scale(1.08,.8)', opacity: 1, offset: .35 },
      { transform: 'scale(1.5,.14)', opacity: .9 }
    ], 2200, { easing: 'ease-in' });
    if (id !== gagId) return;
    jade.style.visibility = 'hidden';
    jade.getAnimations().forEach(function (a) { a.cancel(); });
    gagState = 'melted';
    makeGrabbable(pud);                 // จับกองน้ำของเจดไปวางที่ไหนก็ได้
  }

  /* 🐱 แมวกลับมา → ดูดฝุ่น → ช่องฟรีซ → ออกจากตู้เย็น → "ฉันไม่เป็นไร" */
  async function runReturn() {
    if (gagState !== 'melted' || !gagBase) return;
    var id = ++gagId, b = gagBase;
    gagState = 'returning';
    var alive = function () { return id === gagId && summaryActive(); };
    var vw = b.s, vh = vw * 0.64, pw = b.s * 0.95, ph = b.s * 0.18;
    var pl = b.l + (b.s - pw) / 2, pt = b.t + b.s - ph - 2, bottom = b.t + b.s;
    var vl = Math.max(4, pl - vw * 0.78), vt = bottom - vh;
    var fw = b.s * 0.8, fh = b.s * 1.55, fl = Math.max(4, vl - fw - 6), ft = bottom - fh;

    var pud = gagEls.filter(function (e) { return e.classList.contains('gag-puddle'); })[0];
    var vac = gagEl('div', '', 'left:' + vl + 'px;top:' + vt + 'px;width:' + vw + 'px;height:' + vh + 'px;transform:translateX(-' + (vl + vw + 20) + 'px)',
      '<svg viewBox="0 0 160 102" width="100%" height="100%"><path d="M34 52 C16 52 14 24 28 14" stroke="#666" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="20" y="6" width="18" height="9" rx="4" fill="#444" transform="rotate(-20 29 10)"/><rect x="34" y="34" width="84" height="46" rx="18" fill="#e45a5a" stroke="#a93030" stroke-width="3"/><rect x="48" y="26" width="46" height="12" rx="6" fill="#c94444"/><circle cx="104" cy="88" r="10" fill="#333"/><circle cx="104" cy="88" r="4" fill="#999"/><circle cx="54" cy="88" r="10" fill="#333"/><circle cx="54" cy="88" r="4" fill="#999"/><path d="M118 60 C142 60 138 88 150 92" stroke="#666" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="142" y="86" width="17" height="12" rx="3" fill="#444"/><circle cx="66" cy="54" r="7" fill="#fff"/><circle cx="68" cy="55" r="3" fill="#222"/><circle cx="88" cy="54" r="7" fill="#fff"/><circle cx="90" cy="55" r="3" fill="#222"/><path d="M70 68 Q78 74 86 68" stroke="#7a1f1f" stroke-width="3" fill="none" stroke-linecap="round"/></svg>');
    /* 1) รถดูดฝุ่นเข้ามา */
    await anim(vac, [{ transform: 'translateX(-' + (vl + vw + 20) + 'px)' }, { transform: 'translateX(0)' }], 900);
    if (!alive()) return;
    /* 1.5) รถดูดฝุ่นมองหากองน้ำ — ถ้าเห็นว่ามีใครจับอยู่ จะกระโดดไล่ตามกองน้ำจนกว่าจะปล่อย */
    await sleep(700);
    var excl = null, hop = null, vx = vl, vy = vt, flipped = false, last = performance.now();
    var vsvg = vac.querySelector('svg');
    var SPEED = 240;                                   // px/วินาที — เด็กวิ่งหนีทัน
    function nozX() { return flipped ? vw * 2 / 160 : vw * 158 / 160; }
    function nozY() { return vh * 92 / 102; }
    for (;;) {
      if (!alive()) return;
      if (holding && pud) {
        if (!excl) {
          excl = gagEl('div', '', 'width:' + vw * 0.4 + 'px;text-align:center;font-size:1.6rem', '❗');
          hop = vac.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-' + vh * 0.4 + 'px)' }, { transform: 'translateY(0)' }], { duration: 380, iterations: Infinity, easing: 'ease-out' });
          last = performance.now();
        }
        await new Promise(function (r) { requestAnimationFrame(r); });
        var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
        var pr0 = pud.getBoundingClientRect(), pcx = pr0.left + pr0.width / 2, pcy = pr0.top + pr0.height / 2;
        flipped = pcx < vx + vw / 2;                   // หันปากท่อไปทางกองน้ำ
        vsvg.style.transform = flipped ? 'scaleX(-1)' : '';
        var tx0 = Math.max(0, Math.min(window.innerWidth - vw, pcx - nozX()));
        var ty0 = Math.max(0, Math.min(window.innerHeight - vh, pcy - nozY()));
        var ddx = tx0 - vx, ddy = ty0 - vy, dist = Math.hypot(ddx, ddy), step = SPEED * dt;
        if (dist <= step) { vx = tx0; vy = ty0; } else { vx += ddx / dist * step; vy += ddy / dist * step; }
        vac.style.left = vx + 'px'; vac.style.top = vy + 'px';
        excl.style.left = (vx + vw * 0.3) + 'px'; excl.style.top = (vy - vh * 0.55) + 'px';
      } else if (excl) {
        if (excl.parentNode) excl.parentNode.removeChild(excl);
        excl = null;
        if (hop) { hop.cancel(); hop = null; }
        await sleep(500);                 // ปล่อยแล้ว รอแป๊บนึงค่อยดูด
      } else break;
    }
    if (pud) pud.classList.remove('grabbable');
    /* 2) ดูดเจด (ที่ละลายเป็นกองน้ำ) เข้าไป */
    if (pud) {
      var nx = vx + nozX(), ny = vy + nozY();
      var pr = pud.getBoundingClientRect();
      var dx = nx - (pr.left + pr.width / 2), dy = ny - (pr.top + pr.height / 2);
      anim(vac, [{ transform: 'translate(0,0)' }, { transform: 'translate(-2px,1px)' }, { transform: 'translate(2px,-1px)' }, { transform: 'translate(-2px,1px)' }, { transform: 'translate(0,0)' }], 1500);
      await anim(pud, [{ transform: 'translate(0,0) scale(1,1)', opacity: 1 }, { transform: 'translate(' + dx * 0.6 + 'px,' + dy * 0.6 + 'px) scale(.6,.5)', opacity: 1, offset: .6 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.05,.05)', opacity: 0 }], 1500, { easing: 'ease-in' });
    }
    if (!alive()) return;
    /* รถดูดฝุ่นขับกลับไปยืนที่เดิม หันหน้าไปทางตู้เย็น */
    if (vx !== vl || vy !== vt || flipped) {
      await anim(vac, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + (vl - vx) + 'px,' + (vt - vy) + 'px)' }], 700);
      vac.style.transform = 'translate(0,0)';   /* ต้องตั้งก่อนยกเลิกแอนิเมชัน ไม่งั้นค่าเริ่มต้น (นอกจอ) จะโผล่กลับมา รถดูดฝุ่นเลยหายไป */
      vac.getAnimations().forEach(function (a) { a.cancel(); });
      vac.style.left = vl + 'px'; vac.style.top = vt + 'px'; vsvg.style.transform = '';
      if (!alive()) return;
    }
    /* 3) ตู้เย็นเลื่อนเข้ามา */
    var fr = gagEl('div', 'gf', 'left:' + fl + 'px;top:' + ft + 'px;width:' + fw + 'px;height:' + fh + 'px;transform:translateX(-' + (fl + fw + 20) + 'px)',
      '<div class="gf-body"></div>' +
      '<div class="gf-in gf-in-top"><img class="gf-frozen" src="../images/RainbowOrcaKids-Team/jade_01-341x341.png" alt=""><div class="gf-ice"></div></div>' +
      '<div class="gf-door gf-door-top"></div>' +
      '<div class="gf-in gf-in-bot"></div>' +
      '<div class="gf-door gf-door-bot"></div>');
    await anim(fr, [{ transform: 'translateX(-' + (fl + fw + 20) + 'px)' }, { transform: 'translateX(0)' }], 900);
    if (!alive()) return;
    var topDoor = fr.querySelector('.gf-door-top'), botDoor = fr.querySelector('.gf-door-bot');
    /* 4) เปิดช่องฟรีซ + รถดูดฝุ่น "พ่น" เจดเข้าไป */
    await anim(topDoor, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-105deg)' }], 500);
    if (!alive()) return;
    var sx = vl + vw * 0.3, sy = vt + vh * 0.3, ex = fl + fw / 2, ey = ft + fh * 0.21;
    var blob = gagEl('div', 'gag-blob', 'left:' + sx + 'px;top:' + sy + 'px;width:' + b.s * 0.2 + 'px;height:' + b.s * 0.2 + 'px');
    await anim(blob, [{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + (ex - sx) / 2 + 'px,' + ((ey - sy) / 2 - 50) + 'px) scale(1.2)', offset: .5 }, { transform: 'translate(' + (ex - sx) + 'px,' + (ey - sy) + 'px) scale(.5)', opacity: 0 }], 700, { easing: 'ease-out' });
    if (!alive()) return;
    var fz = fr.querySelector('.gf-frozen'), ice = fr.querySelector('.gf-ice');
    fz.style.opacity = 1; ice.style.opacity = 1;
    /* 5) รถดูดฝุ่นขับออกไป ปิดช่องฟรีซ ตู้เย็นสั่น (หนาวจัง) */
    anim(vac, [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (window.innerWidth - vl + 20) + 'px)' }], 1000, { easing: 'ease-in' });
    await anim(topDoor, [{ transform: 'rotateY(-105deg)' }, { transform: 'rotateY(0deg)' }], 450);
    if (!alive()) return;
    var brr = gagEl('div', '', 'left:' + (fl + fw / 2 - 80) + 'px;top:' + (ft - 30) + 'px;width:160px;text-align:center;white-space:nowrap;font-size:1.3rem;font-weight:800;color:#8fd3ff;text-shadow:0 1px 3px #000', '🥶 หนาวจัง!');
    await anim(fr, [{ transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(-3px) rotate(-1.5deg)' }, { transform: 'translateX(3px) rotate(1.5deg)' }, { transform: 'translateX(-3px) rotate(-1.5deg)' }, { transform: 'translateX(3px) rotate(1.5deg)' }, { transform: 'translateX(0) rotate(0)' }], 1600, { easing: 'linear' });
    if (!alive()) return;
    if (brr.parentNode) brr.parentNode.removeChild(brr);
    /* 6) เปิดช่องตู้เย็น เจดเดินออกมาเหมือนไม่มีอะไรเกิดขึ้น */
    await anim(botDoor, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-105deg)' }], 600);
    if (!alive()) return;
    var iw = fw * 0.72, il = fl + (fw - iw) / 2, it = ft + fh * 0.96 - iw;
    var ex2 = gagEl('img', '', 'left:' + il + 'px;top:' + it + 'px;width:' + iw + 'px;height:' + iw + 'px;z-index:56;transform-origin:top left', null);
    ex2.src = '../images/RainbowOrcaKids-Team/jade_01-341x341.png';
    ex2.style.filter = 'drop-shadow(0 8px 10px rgba(0,0,0,.45))';
    var k = b.s / iw, tx = b.l - il, ty = b.t - it;
    await anim(ex2, [
      { transform: 'translate(0,0) scale(1)' },
      { transform: 'translate(' + tx * 0.5 + 'px,' + (ty * 0.5 - 18) + 'px) scale(' + (1 + (k - 1) * 0.5) + ')', offset: .5 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')' }
    ], 1000);
    if (!alive()) return;
    /* กลับมาเป็นเจดตัวจริงตรงที่เดิม */
    jade.style.visibility = ''; jade.style.transformOrigin = '';
    if (ex2.parentNode) ex2.parentNode.removeChild(ex2);
    jade.animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 300 });
    readSentence(null, FINE_TEXT);
    await sleep(1800);
    if (!alive()) return;
    await anim(fr, [{ transform: 'translateX(0)' }, { transform: 'translateX(-' + (fl + fw + 20) + 'px)' }], 900, { easing: 'ease-in' });
    gagEls.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    gagEls = []; gagState = null; gagBase = null;
  }

  /* ---------- 🔤 ตัวหนังสือหล่น + ตัวน้อยมาเก็บกลับที่เดิม ---------- */
  var FALL_SEL = ['#screen-summary .summary-card h2', '#summary-message', '#summary-level', '#screen-summary .stat-item .number', '#screen-summary .stat-item .label'];
  var segTh = (window.Intl && Intl.Segmenter) ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
  var fall = null;
  var WS = 46, GRAV = 1500;
  var FLOOR_RAISE = 150;      // ยกพื้นขึ้นจากขอบล่างจอ (px) — คำจะตกลงมาพักสูงกว่าเดิม
  var WORKER_COLORS = ['#ff8a65', '#7e9cff', '#81c784', '#ba68c8', '#4dd0e1', '#f06292'];

  function splitWords(t) {
    return segTh ? Array.from(segTh.segment(t)).map(function (g) { return g.segment; }) : t.split(/(\s+)/);
  }
  function workerSvg(c, kind, uid) {
    var body = c, defs = '', hat = '#ffd23f', hatRim = '#f2b800', spark = '';
    if (kind === 'gold') {
      defs = '<defs><linearGradient id="lwg' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffd23f"/><stop offset="1" stop-color="#d99a00"/></linearGradient></defs>';
      body = 'url(#lwg' + uid + ')'; hat = '#e53935'; hatRim = '#b71c1c';
      spark = '<path d="M40 8 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" fill="#fff8c4"><animate attributeName="opacity" values="1;.1;1" dur=".9s" repeatCount="indefinite"/></path>' +
              '<path d="M5 24 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" fill="#fff8c4"><animate attributeName="opacity" values=".1;1;.1" dur="1.1s" repeatCount="indefinite"/></path>';
    }
    var bodyEl = kind === 'rainbow'
      ? '<circle cx="23" cy="27" r="16" fill="#ff5252" stroke="#00000033" stroke-width="1.5"><animate attributeName="fill" values="#ff5252;#ff9800;#ffeb3b;#4caf50;#29b6f6;#7e57c2;#ec407a;#ff5252" dur="2.4s" repeatCount="indefinite"/></circle>'
      : '<circle cx="23" cy="27" r="16" fill="' + body + '" stroke="#00000033" stroke-width="1.5"/>';
    var rainbowArc = '';
    return '<svg viewBox="0 0 46 46">' + defs + '<ellipse cx="14" cy="43" rx="6" ry="3" fill="#00000055"/><ellipse cx="32" cy="43" rx="6" ry="3" fill="#00000055"/>' +
      rainbowArc + bodyEl + '<ellipse cx="23" cy="31" rx="9" ry="7" fill="#ffffff55"/>' +
      '<circle cx="17" cy="23" r="5" fill="#fff"/><circle cx="29" cy="23" r="5" fill="#fff"/><circle cx="18" cy="24" r="2.4" fill="#222"/><circle cx="30" cy="24" r="2.4" fill="#222"/>' +
      '<path d="M18 32 Q23 37 28 32" stroke="#222" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M8 15 Q23 -4 38 15 Z" fill="' + hat + '" stroke="' + hatRim + '" stroke-width="1.5">' + (kind === 'rainbow' ? '<animate attributeName="fill" values="#29b6f6;#7e57c2;#ec407a;#ff5252;#ff9800;#ffeb3b;#4caf50;#29b6f6" dur="2.4s" repeatCount="indefinite"/>' : '') + '</path><rect x="5" y="14" width="36" height="4" rx="2" fill="' + hatRim + '"/>' + spark + '</svg>';
  }
  var SPECIAL_CHANCE = 0.39;     // โอกาสที่ตัวน้อยจะเป็นตัวพิเศษ (สายรุ้ง หรือ สีทอง — อย่างละครึ่ง)
  function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* 💥 แมวระเบิด → ข้อความหล่นลงมา */
  function startFall() {
    if (fall) cleanupWords();
    if (!summaryActive()) return;
    fall = { recs: [], words: [], workers: [], raf: 0, last: performance.now(), done: false };
    FALL_SEL.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        var orig = el.textContent;
        if (!orig.trim() || el.offsetParent === null) return;
        fall.recs.push({ el: el, orig: orig });
        el.textContent = '';
        splitWords(orig).forEach(function (piece) {
          if (!piece) return;
          if (/^\s+$/.test(piece)) { el.appendChild(document.createTextNode(' ')); return; }
          var sp = document.createElement('span');
          sp.textContent = piece; sp.style.display = 'inline-block';
          el.appendChild(sp);
          fall.words.push({ home: sp, piece: piece });
        });
      });
    });
    fall.words.forEach(function (wd) {
      var r = wd.home.getBoundingClientRect(), cs = getComputedStyle(wd.home);
      var c = document.createElement('div');
      c.className = 'fw'; c.textContent = wd.piece;
      c.style.cssText = 'font-family:' + cs.fontFamily + ';font-size:' + cs.fontSize + ';font-weight:' + cs.fontWeight + ';line-height:' + cs.lineHeight + ';letter-spacing:' + cs.letterSpacing + ';color:' + cs.color + ';text-shadow:' + cs.textShadow + ';width:' + Math.ceil(r.width) + 'px;height:' + Math.ceil(r.height) + 'px';
      document.body.appendChild(c);
      wd.el = c; wd.w = r.width; wd.h = r.height; wd.x = r.left; wd.y = r.top;
      wd.vx = (Math.random() * 2 - 1) * 380; wd.vy = -(80 + Math.random() * 320); wd.rot = 0; wd.vr = (Math.random() * 2 - 1) * 260;
      wd.state = 'falling'; wd.claimedBy = null; wd.hist = [];
      wd.home.style.visibility = 'hidden';
      wd.el.style.transform = 'translate(' + wd.x + 'px,' + wd.y + 'px)';
      bindWordDrag(wd);
    });
    fall.last = performance.now();
    fall.raf = requestAnimationFrame(fallTick);
  }

  function bindWordDrag(wd) {
    var el = wd.el, off = null;
    el.addEventListener('pointerdown', function (e) {
      if (wd.state !== 'falling' && wd.state !== 'rest') return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      off = { id: e.pointerId, dx: e.clientX - wd.x, dy: e.clientY - wd.y };
      wd.state = 'held'; wd.vx = wd.vy = wd.vr = 0; wd.hist = [];
      el.classList.add('held');
    });
    el.addEventListener('pointermove', function (e) {
      if (!off || e.pointerId !== off.id || wd.state !== 'held') return;
      wd.x = clampN(e.clientX - off.dx, 0, window.innerWidth - wd.w);
      wd.y = clampN(e.clientY - off.dy, 0, window.innerHeight - wd.h);
      var t = performance.now();
      wd.hist.push([t, wd.x, wd.y]);
      while (wd.hist.length > 1 && t - wd.hist[0][0] > 90) wd.hist.shift();
      wd.rot = 0;
      el.style.transform = 'translate(' + wd.x + 'px,' + wd.y + 'px)';
    });
    function drop(e) {
      if (!off || (e && e.pointerId !== off.id)) return;
      off = null;
      el.classList.remove('held');
      if (wd.state !== 'held') return;
      var h = wd.hist, vx = 0, vy = 0;
      if (h.length > 1) {
        var a = h[0], b = h[h.length - 1], dt = Math.max(0.016, (b[0] - a[0]) / 1000);
        vx = clampN((b[1] - a[1]) / dt, -1400, 1400); vy = clampN((b[2] - a[2]) / dt, -1400, 1400);
      }
      wd.vx = vx; wd.vy = vy; wd.vr = vx * 0.15; wd.state = 'falling';   // ปล่อยแล้วหล่นต่อ (เหวี่ยงได้)
    }
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  }

  function stepWord(wd, dt) {
    if (wd.state !== 'falling') return;
    var W = window.innerWidth, floor = window.innerHeight - FLOOR_RAISE - wd.h;
    wd.vy += GRAV * dt; wd.x += wd.vx * dt; wd.y += wd.vy * dt; wd.rot += wd.vr * dt;
    if (wd.x < 0) { wd.x = 0; wd.vx = Math.abs(wd.vx) * 0.5; }
    if (wd.x > W - wd.w) { wd.x = W - wd.w; wd.vx = -Math.abs(wd.vx) * 0.5; }
    if (wd.y < 0) { wd.y = 0; wd.vy = Math.abs(wd.vy) * 0.35; wd.vr *= 0.6; }   /* เพดาน: โยนขึ้นไปแล้วชนเพดาน เด้งกลับลงมา */
    if (wd.y >= floor) {
      wd.y = floor;
      if (Math.abs(wd.vy) > 170) { wd.vy = -wd.vy * 0.35; wd.vx *= 0.7; wd.vr *= 0.6; }
      else {
        wd.vy = 0; wd.vx *= Math.max(0, 1 - 6 * dt); wd.vr *= Math.max(0, 1 - 6 * dt);
        if (Math.abs(wd.vx) < 10) { wd.vx = 0; wd.vr = 0; wd.rot = (Math.random() * 2 - 1) * 10; wd.state = 'rest'; }
      }
    }
    wd.el.style.transform = 'translate(' + wd.x + 'px,' + wd.y + 'px) rotate(' + wd.rot + 'deg)';
  }

  /* 🧑‍🔧 แมวกลับมา → ตัวน้อยมาเก็บคำกลับที่เดิม */
  function startWorkers() {
    if (!fall || !fall.words.length || fall.workers.length) return false;
    var W = window.innerWidth, H = window.innerHeight, n = Math.min(5, Math.max(3, Math.ceil(fall.words.length / 4)));
    for (var i = 0; i < n; i++) {
      var left = i % 2 === 0;
      var el = document.createElement('div');
      var kind = Math.random() < SPECIAL_CHANCE ? (Math.random() < 0.5 ? 'rainbow' : 'gold') : 'normal';
      el.className = 'lw'; el.innerHTML = workerSvg(WORKER_COLORS[i % WORKER_COLORS.length], kind, i + '_' + Date.now());
      document.body.appendChild(el);
      var k = { el: el, x: left ? -WS - i * 30 : W + i * 30, y: H - WS - 4, carry: null, claim: null, leaving: false, dir: 1, i: i };
      fall.workers.push(k);
      el.style.transform = 'translate(' + k.x + 'px,' + k.y + 'px)';
    }
    return true;
  }
  function homePoint(wd) {                       // ตำแหน่งที่ตัวน้อยต้องไปยืน (ใต้ที่เดิมของคำ)
    var r = wd.home.getBoundingClientRect();
    return { x: r.left + r.width / 2 - WS / 2, y: r.bottom + 2 };
  }
  function pickWord(k) {
    var best = null, bd = 1e9;
    fall.words.forEach(function (wd) {
      if (wd.state !== 'rest' || wd.claimedBy) return;
      var d = Math.hypot(wd.x + wd.w / 2 - k.x, wd.y + wd.h / 2 - k.y);
      if (d < bd) { bd = d; best = wd; }
    });
    if (best) best.claimedBy = k;
    return best;
  }
  function placeWord(k) {
    var wd = k.carry; k.carry = null; wd.state = 'placing';
    var r = wd.home.getBoundingClientRect();
    wd.el.style.transition = 'transform .18s ease-out';
    wd.el.style.transform = 'translate(' + r.left + 'px,' + r.top + 'px) rotate(0deg)';
    setTimeout(function () {
      if (wd.el.parentNode) wd.el.parentNode.removeChild(wd.el);
      wd.home.style.visibility = ''; wd.state = 'home';
    }, 210);
  }
  function restoreTexts() {
    if (!fall) return;
    fall.recs.forEach(function (rec) { rec.el.textContent = rec.orig; });
  }
  function stepWorkers(dt) {
    var W = window.innerWidth, H = window.innerHeight;
    var held = null;
    fall.words.forEach(function (wd) { if (wd.state === 'held') held = wd; });
    var allHome = fall.words.every(function (wd) { return wd.state === 'home'; });
    if (allHome && !fall.done) {
      fall.done = true;
      restoreTexts();
      setEndingTitle(false);                       // เก็บครบแล้ว กลับเป็นชื่อตอนจบเดิม
      fall.workers.forEach(function (k) { k.leaving = true; k.dir = (k.x + WS / 2 < W / 2) ? -1 : 1; });
    }
    fall.workers.forEach(function (k) {
      var tx = k.x, ty = k.y, speed = 300, mode = 'idle';
      if (k.leaving) {
        k.x += k.dir * 380 * dt;
        k.el.className = 'lw walk';
        k.el.style.transform = 'translate(' + k.x + 'px,' + k.y + 'px) scaleX(' + (k.dir < 0 ? -1 : 1) + ')';
        return;
      }
      if (k.carry) { var hp = homePoint(k.carry); tx = hp.x; ty = hp.y; speed = 290; mode = 'walk'; }
      else if (held) { tx = held.x + held.w / 2 - WS / 2 + (k.i - 2) * 24; ty = held.y + held.h + 2; speed = 250; mode = 'hop'; }
      else {
        if (!k.claim || k.claim.state === 'home' || k.claim.state === 'placing') k.claim = pickWord(k);
        if (k.claim) { tx = k.claim.x + k.claim.w / 2 - WS / 2; ty = k.claim.y + k.claim.h / 2 - WS / 2; mode = 'walk'; }
      }
      tx = clampN(tx, 0, W - WS); ty = clampN(ty, 0, H - WS);
      var dx = tx - k.x, dy = ty - k.y, dist = Math.hypot(dx, dy), step = speed * dt;
      if (mode !== 'idle') {
        if (dist <= step) { k.x = tx; k.y = ty; } else { k.x += dx / dist * step; k.y += dy / dist * step; }
        if (Math.abs(dx) > 2) k.dir = dx < 0 ? -1 : 1;
      }
      if (k.carry && dist < 6) { placeWord(k); mode = 'idle'; }
      else if (!k.carry && !held && k.claim && k.claim.state === 'rest' && Math.hypot(k.claim.x + k.claim.w / 2 - (k.x + WS / 2), k.claim.y + k.claim.h / 2 - (k.y + WS / 2)) < 16) {
        k.carry = k.claim; k.claim.state = 'carried'; k.claim.el.style.pointerEvents = 'none';
      }
      if (k.carry) {                                // คำลอยอยู่บนหัวตัวน้อย
        var c = k.carry;
        c.x = k.x + WS / 2 - c.w / 2; c.y = k.y - c.h - 2; c.rot = 0;
        c.el.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)';
      }
      k.el.className = 'lw ' + (mode === 'idle' ? '' : mode);
      k.el.style.transform = 'translate(' + k.x + 'px,' + k.y + 'px) scaleX(' + (k.dir < 0 ? -1 : 1) + ')';
    });
    if (fall.done && fall.workers.every(function (k) { return k.x < -WS - 10 || k.x > W + 10; })) { cleanupWords(); }
  }
  function fallTick(now) {
    if (!fall) return;
    var dt = Math.min(0.05, (now - fall.last) / 1000); fall.last = now;
    fall.words.forEach(function (wd) { stepWord(wd, dt); });
    if (fall.workers.length) stepWorkers(dt);
    if (fall) fall.raf = requestAnimationFrame(fallTick);
  }
  function cleanupWords() {
    if (!fall) return;
    cancelAnimationFrame(fall.raf);
    fall.words.forEach(function (wd) {
      if (wd.el && wd.el.parentNode) wd.el.parentNode.removeChild(wd.el);
      wd.home.style.visibility = '';
    });
    fall.workers.forEach(function (k) { if (k.el.parentNode) k.el.parentNode.removeChild(k.el); });
    if (!fall.done) restoreTexts();
    fall = null;
  }

  /* 💥 ชื่อตอนจบเปลี่ยนเป็น "ตอนจบตูม!!" ตอนแมวระเบิด แล้วกลับเป็นชื่อเดิมเมื่อแมวกลับมา */
  function setEndingTitle(boom) {
    var h = document.querySelector('#screen-summary .summary-card h2');
    if (!h) return;
    if (boom) h.textContent = 'ตอนจบตูม!!';
    else if (h.dataset.normal) h.textContent = h.dataset.normal;
  }
  document.addEventListener('cat-exploded', function () { MM(); setEndingTitle(true); startFall(); runMelt(); });
  document.addEventListener('cat-returned', function () { MM(); if (!startWorkers()) setEndingTitle(false); runReturn(); });
  new MutationObserver(function () {
    if (summaryActive()) { if (!gagState) scheduleEndGuide(); }
    else { clearTimeout(guideT); if (gagState) cleanupGag(); cleanupWords(); }
  }).observe(summaryScreen, { attributes: true, attributeFilter: ['class'] });
  /* ตอนเริ่มเล่น: ซ่อน/หยุดพูดทำโดย hideOn ของ mascot_talk · ตรงนี้เก็บกวาดมุกตอนท้ายที่ค้างอยู่ */
  if (gameScreen) {
    new MutationObserver(function () {
      if (gameScreen.classList.contains('active')) { if (gagState) cleanupGag(); cleanupWords(); }
    }).observe(gameScreen, { attributes: true, attributeFilter: ['class'] });
  }

  /* ================== จุดเกี่ยวกับ runtime ================== */
  window.GonogoPlayground = {

    /* หน้าสรุปขึ้นแล้ว: วาดแมวตามคะแนน แล้วตั้งป้อนอาหาร (100%) หรือลูบแมว (1–99%) */
    onSummary: function (ctx) {
      MM(ctx);
      var accuracy = ctx.accuracy;
      var box = ctx.container || $('#summary-cat');
      var feedHint = ctx.hint || $('#feed-hint');
      if (!box) return;
      box.innerHTML = catMoodSvg(accuracy);
      if (feedHint) {
        if (accuracy >= 100) {
          feedHint.style.display = 'block';
          feedHint.textContent = '🖐️ ลากอาหารไปป้อนแมวได้เลย!';
          setupFeeding(box.querySelector('svg'), feedHint);
        } else {
          feedHint.style.display = 'none';
          feedHint.textContent = '';
          setupPetting(box.querySelector('svg'), accuracy, feedHint);
        }
      }
    },

    /* ออกจากหน้าสรุป (เล่นใหม่/กลับหน้าแรก): เก็บกวาดมุกที่ค้าง — ตัวสังเกตหน้าจอด้านบนทำเรื่องนี้อยู่แล้ว ตรงนี้กันซ้ำ */
    onLeaveSummary: function () {
      clearTimeout(guideT);
      if (gagState) cleanupGag();
      cleanupWords();
    },

    /* แตะเจดที่หน้าสรุป: พูดประโยคล่าสุดซ้ำ เช่น "ตอนนี้เธอลูบแมวได้นะ!" (หน้าอื่น runtime อธิบายวิธีเล่นซ้ำเอง) */
    onMascotClick: function (ctx) {
      MM(ctx);
      if (!summaryActive()) return;
      if (gagState) return;                      // กำลังเล่นมุกอยู่ ไม่รบกวน
      var pct = parseInt((document.getElementById('stat-accuracy') || {}).textContent, 10);
      var line = lastEndLine || (pct >= 100 ? GUIDE_FEED : pct > 0 ? GUIDE_PET : GUIDE_SAD);
      readSentence(null, line);
    }

  };
})();
