/**
 * gonogo_day2_play.js — ฉากหน้าสรุป Day 2 (ภารกิจงูกินกบ): งู + กบตัวเล็กกระโดดไปมา
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day2_play.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.2.0 · 2026-12-15   (ก่อนหน้า: 1.1.0)
 * CHANGES : 1.2.0 — แก้ SyntaxError ของ 1.1.0 (ข้อความ '...' ถูกตัดขึ้นบรรทัดใหม่ ทำให้ไฟล์ไม่ทำงานทั้งไฟล์)
 *                   · ฉากสีสันสดใส: ท้องฟ้า หญ้า snake.png และ snake_frog.png (เล็กกว่า) กระโดดไปมา
 *                   · แตะกบ = เสียง · แตะงู = เจดพูด · ยังไม่ได้ทดสอบในเบราว์เซอร์
 *           1.1.0 — เพิ่มคำอธิบายในหัวไฟล์ (ctx.mascot) และชี้ไปที่ gonogo_day1_play.js
 *           1.0.0 — โครงเปล่า + คำอธิบาย
 *
 * ทำงานเฉพาะหน้าสรุป (หลังบันทึกผลแล้ว) ไม่กระทบจังหวะเกมหรือคะแนน
 * ctx: accuracy, summary, container, hint, say(ข้อความ), sound('go'|'nogo')
 */
(function () {
  'use strict';

  var CSS = [
    '.sf-scene{position:relative;width:100%;aspect-ratio:1/1;overflow:hidden;border-radius:24px;',
    'background:linear-gradient(#9BE1FF 0 62%,#7ED957 62% 100%)}',
    '.sf-sun{position:absolute;top:7%;right:8%;width:18%;aspect-ratio:1;border-radius:50%;background:#FFD43B;box-shadow:0 0 0 8px rgba(255,212,59,.35)}',
    '.sf-flower{position:absolute;bottom:6%;width:7%;aspect-ratio:1;border-radius:50%;background:#FF6FA5;box-shadow:inset 0 0 0 5px #fff}',
    '.sf-snake,.sf-frog{position:absolute;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}',
    '.sf-snake{left:2%;bottom:14%;width:58%;transform-origin:50% 100%;animation:sfSway 2.4s ease-in-out infinite}',
    '.sf-frog{left:66%;bottom:14%;width:28%;animation:sfHop 2.6s ease-in-out infinite}',
    '.sf-snake img,.sf-frog img{display:block;width:100%;height:auto}',
    '.sf-snake span,.sf-frog span{display:block;font-size:64px}',
    '@keyframes sfSway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}',
    /* กระโดดไปทางซ้าย พัก แล้วกระโดดกลับ */
    '@keyframes sfHop{0%,10%{left:66%;bottom:14%}25%{left:52%;bottom:48%}40%,60%{left:38%;bottom:14%}75%{left:52%;bottom:48%}90%,100%{left:66%;bottom:14%}}'
  ].join('');

  function addStyle() {
    if (document.getElementById('sf-style')) return;
    var s = document.createElement('style');
    s.id = 'sf-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ปุ่มรูป 1 ตัว · โหลดรูปไม่ได้ = ใช้อีโมจิแทน */
  function actor(cls, src, emoji, label, onTap) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    var img = document.createElement('img');
    img.alt = '';
    img.onerror = function () {
      var t = document.createElement('span');
      t.textContent = emoji;
      b.replaceChild(t, img);
    };
    img.src = src;
    b.appendChild(img);
    b.addEventListener('click', onTap);
    return b;
  }

  window.GonogoPlayground = {
    onSummary: function (ctx) {
      addStyle();
      var scene = document.createElement('div');
      scene.className = 'sf-scene';
      scene.innerHTML = '<i class="sf-sun"></i><i class="sf-flower" style="left:8%"></i>' +
        '<i class="sf-flower" style="left:48%;background:#A66CFF"></i><i class="sf-flower" style="right:7%;background:#FF9F1C"></i>';
      scene.appendChild(actor('sf-snake', 'assets/snake_frog/snake.png', '🐍', 'งู', function () {
        ctx.say('สวัสดีจ้ะ ฟ่อ ๆ');
      }));
      scene.appendChild(actor('sf-frog', 'assets/snake_frog/snake_frog.png', '🐸', 'กบ', function () {
        ctx.sound('go');
      }));
      ctx.container.innerHTML = '';
      ctx.container.appendChild(scene);
      ctx.hint.textContent = '🐸 แตะกบหรืองูดูสิ';
      ctx.hint.style.display = 'block';
    },

    onLeaveSummary: function (ctx) {
      if (ctx.container) ctx.container.innerHTML = '';
    }
  };
})();
