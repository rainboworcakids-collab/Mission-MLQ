/**
 * gonogo_break.js — ฉากช่วงพักระหว่าง Block (ใช้ร่วมทุกวัน)
 *
 * FILE             : mlq-create/contents/gonogo/js/gonogo_break.js
 * SAVE IN          : mlq-create/contents/gonogo/js/
 * VERSION          : 1.0.0 · 2026-12-29
 * PREVIOUS VERSION : None
 * CHANGES          : 1.0.0 — ฉาก UFO + ข้อความหายใจ + นับเวลาพัก · ปุ่มเล่นต่อเด่นขึ้นเมื่อครบเวลา (กดก่อนได้)
 *
 * ใช้:  GonogoBreak.show(กล่อง, { seconds: 45, button: ปุ่มเล่นต่อ, scene: 'ufo' })  ·  GonogoBreak.hide()
 * เพิ่มฉากใหม่:  GonogoBreak.scenes.ชื่อ = function () { return '<html ของฉาก>'; };
 *
 * ฉาก UFO ดัดแปลงจาก "UFO Flying" (ย่อขนาด ชะลอจังหวะ เปลี่ยนชื่อ class)
 * The MIT License (MIT)
 * Copyright (c) 2026 Dan (https://codepen.io/slowdan01/pen/eYVemVO)
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without limitation
 * the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of
 * the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
 * THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
 * CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
 * DEALINGS IN THE SOFTWARE.
 */
(function (w) {
  'use strict';
  var CSS = [
    '.ggb{position:relative;width:100%;height:100%;overflow:hidden;border-radius:26px;container-type:size;background:linear-gradient(180deg,#020024 0%,#090979 35%,#00d4ff 100%);font-size:16px;line-height:1.2}',
    '.ggb *{box-sizing:border-box}',
    '.ggb-ground{position:absolute;left:0;bottom:0;width:100%;height:16%;background:linear-gradient(#02c8a0,#057864)}',
    '.ggb-trees{position:absolute;left:0;right:0;bottom:9%;display:flex;justify-content:space-between;font-size:11cqw;white-space:nowrap}',
    '.ggb-moon{position:absolute;top:20%;left:8%;font-size:10cqw;opacity:.5}',
    '.ggb-ray{position:absolute;top:36%;left:42%;width:16%;height:50%;border-radius:80% 80% 20px 20px;background:rgba(160,255,255,.45);box-shadow:0 0 20px rgba(102,255,255,.8)}',
    '.ggb-ring{position:absolute;left:39%;width:22%;height:4%;border-radius:50%;background:rgba(255,255,255,.7);box-shadow:0 0 16px #6ff;animation:ggb-ring 4s linear infinite}',
    '.ggb-ring+.ggb-ring{animation-delay:-2s}',
    '.ggb-ufo{position:absolute;left:0;width:100%;top:18%;text-align:center;font-size:22cqw;animation:ggb-bob 4s ease-in-out infinite alternate}',
    '.ggb-cow{position:absolute;left:0;width:100%;bottom:24%;text-align:center;font-size:11cqw;animation:ggb-bob2 4s ease-in-out infinite alternate}',
    '.ggb-top{position:absolute;top:3%;left:0;width:100%;text-align:center;color:#fff;font-weight:700;text-shadow:0 1px 4px #000}',
    '.ggb-time{display:block;font-size:9cqw;color:#FFE066}',
    '.ggb-say{display:block;font-size:max(15px,5cqw)}',
    '#btn-next-block.ggb-wait{opacity:.65}',
    '#btn-next-block.ggb-ready{animation:ggb-ready 1.2s ease-in-out infinite}',
    '@keyframes ggb-bob{from{transform:translateY(0)}to{transform:translateY(-4cqw)}}',
    '@keyframes ggb-bob2{from{transform:translateY(3cqw)}to{transform:translateY(-5cqw)}}',
    '@keyframes ggb-ring{0%{top:84%;opacity:0}50%{opacity:1}100%{top:36%;opacity:0}}',
    '@keyframes ggb-ready{50%{transform:scale(1.04)}}',
    '@media (prefers-reduced-motion:reduce){.ggb *,#btn-next-block.ggb-ready{animation:none!important}}'
  ].join('\n');

  var timer = null, btn = null;

  var scenes = {
    ufo: function () {
      return '<div class="ggb-moon">🌙</div><div class="ggb-ground"></div>' +
        '<div class="ggb-trees"><span>🌲</span><span>🌲</span><span>🌲</span><span>🌲</span><span>🌲</span><span>🌲</span><span>🌲</span></div>' +
        '<div class="ggb-ray"></div><div class="ggb-ring"></div><div class="ggb-ring"></div>' +
        '<div class="ggb-cow">🐮</div><div class="ggb-ufo">🛸</div>';
    }
  };

  function hide() {
    if (timer) { clearInterval(timer); timer = null; }
    if (btn) { btn.classList.remove('ggb-wait', 'ggb-ready'); btn = null; }
    var el = document.querySelector('.ggb');
    if (el) el.remove();
  }

  function show(container, opts) {
    if (!container) return;
    hide();
    var o = opts || {};
    var total = o.seconds > 0 ? o.seconds : 45;
    if (!document.getElementById('ggb-style')) {
      var st = document.createElement('style');
      st.id = 'ggb-style';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var box = document.createElement('div');
    box.className = 'ggb';
    box.innerHTML = (scenes[o.scene] || scenes.ufo)() +
      '<div class="ggb-top"><span class="ggb-time" role="timer"></span><span class="ggb-say"></span></div>';
    container.innerHTML = '';
    container.appendChild(box);
    btn = o.button || null;
    if (btn) btn.classList.add('ggb-wait');

    var start = Date.now();
    var time = box.querySelector('.ggb-time'), say = box.querySelector('.ggb-say');
    function tick() {
      var passed = Math.floor((Date.now() - start) / 1000);
      var left = Math.max(0, total - passed);
      time.textContent = left ? 'พัก ' + left + ' วินาที' : 'พักครบแล้ว';
      say.textContent = left ? (Math.floor(passed / 4) % 2 ? 'หายใจออก…' : 'พักตา หายใจเข้า…') : 'พร้อมแล้วกดเล่นต่อ';
      if (!left) {
        clearInterval(timer); timer = null;
        if (btn) { btn.classList.remove('ggb-wait'); btn.classList.add('ggb-ready'); }
      }
    }
    timer = setInterval(tick, 500);
    tick();
  }

  w.GonogoBreak = { show: show, hide: hide, scenes: scenes };
})(window);
