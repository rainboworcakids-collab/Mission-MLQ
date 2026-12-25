/**
 * FILE    : cine-player.js
 * PURPOSE : ควบคุมการเล่นไฟล์แอนิเมชัน Cine1 - Cine5 โดยรองรับทั้งโหมดเล่นอัตโนมัติ (Autoplay) และแบบแมนนวล (Manual)
 * VERSION : 1.1 · 2026-12-09
 */

(function() {
  'use strict';

  var currentCineIndex = 0;
  var cineTimer = null;
  var iframe = null;
  var nextButton = null;
  var prevButton = null;
  var indicatorContainer = null;
  var autoplayStatusText = null;
  var isAutoplayEnabled = true; // ค่าเริ่มต้น

  // ฟังก์ชันเริ่มต้นระบบ
  window.initCinePlayer = function(containerId, config, options) {
    var container = document.getElementById(containerId);
    if (!container || !config || config.length === 0) {
      container.innerHTML = '<div style="color: #fff; padding: 20px;">🎬 ไม่พบไฟล์แอนิเมชันที่จะแสดงผล</div>';
      return;
    }

    // อ่านค่าตัวเลือก (Options)
    options = options || {};
    // ถ้าไม่ได้ระบุ ให้เปิดใช้งาน autoplay เป็นค่าเริ่มต้น (true)
    isAutoplayEnabled = (options.autoplay !== undefined) ? options.autoplay : true; 

    // สร้างโครงสร้าง HTML สำหรับการเล่นแอนิเมชันและตัวควบคุมภายใน Container
    container.innerHTML = `
      <div style="position: relative; width: 100%; height: 100%; display: flex; flex-direction: column;">
        <!-- พื้นที่แสดงแอนิเมชันผ่าน iframe -->
        <iframe id="cine-iframe" src="" style="width: 100%; height: 100%; border: none; background: #000; overflow: hidden;" scrolling="no" allow="autoplay"></iframe>
        
        <!-- ตัวแสดงสถานะ Autoplay ด้านบนมุมขวา -->
        <div id="autoplay-status" style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.6); color: #fff; font-size: 11px; padding: 4px 10px; border-radius: 12px; pointer-events: none; z-index: 10; font-family: sans-serif;">
          ${isAutoplayEnabled ? '⚡ เล่นอัตโนมัติ: เปิด' : '🛑 เล่นอัตโนมัติ: ปิด'}
        </div>

        <!-- แถบควบคุมด้านล่าง (Control Bar) -->
        <div id="cine-controls" style="position: absolute; bottom: 10px; left: 10px; right: 10px; display: flex; align-items: center; justify-content: space-between; background: rgba(0,0,0,0.6); padding: 8px 15px; border-radius: 30px; z-index: 10;">
          <button id="cine-prev" style="background: none; border: none; color: #fff; cursor: pointer; font-size: 14px; display: flex; align-items: center; gap: 4px; font-family: inherit;">
            ◀ ย้อนกลับ
          </button>
          
          <!-- จุดระบุหน้า (Indicators) -->
          <div id="cine-indicators" style="display: flex; gap: 8px;"></div>
          
          <button id="cine-next" style="background: none; border: none; color: #fff; cursor: pointer; font-size: 14px; display: flex; align-items: center; gap: 4px; font-family: inherit;">
            ถัดไป ▶
          </button>
        </div>
      </div>
    `;

    iframe = document.getElementById('cine-iframe');
    prevButton = document.getElementById('cine-prev');
    nextButton = document.getElementById('cine-next');
    indicatorContainer = document.getElementById('cine-indicators');
    autoplayStatusText = document.getElementById('autoplay-status');

    // สร้างจุดระบุหน้าตามจำนวน Cine
    config.forEach(function(_, index) {
      var dot = document.createElement('div');
      dot.className = 'cine-dot';
      dot.style.width = '10px';
      dot.style.height = '10px';
      dot.style.borderRadius = '50%';
      dot.style.background = '#888';
      dot.style.transition = 'background 0.3s';
      dot.style.cursor = 'pointer';
      dot.addEventListener('click', function() {
        playCine(index, config);
      });
      indicatorContainer.appendChild(dot);
    });

    // ลงทะเบียนการคลิกปุ่มซ้าย-ขวา
    prevButton.addEventListener('click', function() {
      if (currentCineIndex > 0) {
        playCine(currentCineIndex - 1, config);
      }
    });

    nextButton.addEventListener('click', function() {
      if (currentCineIndex < config.length - 1) {
        playCine(currentCineIndex + 1, config);
      } else {
        // หากเล่นถึง Cine สุดท้าย
        if (typeof window.onAllCinesFinished === 'function') {
          window.onAllCinesFinished();
        }
      }
    });

    // เล่น Cine แรกทันที
    playCine(0, config);
  };

  // ฟังก์ชันโหลดและเล่น Cine ที่กำหนด
  function playCine(index, config) {
    if (index < 0 || index >= config.length) return;
    
    // เคลียร์ไทม์เมอร์เก่าออกก่อนเสมอ
    if (cineTimer) {
      clearTimeout(cineTimer);
    }

    currentCineIndex = index;
    var currentCine = config[index];

    // เปลี่ยน src ของ iframe ไปยังไฟล์ Cine ถัดไป
    iframe.src = currentCine.url;

    // อัปเดตปุ่มควบคุม ย้อนกลับ / ถัดไป
    prevButton.style.opacity = (currentCineIndex === 0) ? '0.3' : '1';
    prevButton.style.pointerEvents = (currentCineIndex === 0) ? 'none' : 'auto';
    
    if (currentCineIndex === config.length - 1) {
      nextButton.innerHTML = 'เริ่มบทเรียน 🐱';
    } else {
      nextButton.innerHTML = 'ถัดไป ▶';
    }

    // อัปเดตความสว่างของจุดระบุหน้า (Indicators)
    var dots = indicatorContainer.getElementsByClassName('cine-dot');
    for (var i = 0; i < dots.length; i++) {
      dots[i].style.background = (i === currentCineIndex) ? '#FF9C82' : '#888';
    }

    // หากเปิดใช้งาน Autoplay จะตั้งเวลาเลื่อนหน้าถัดไปโดยอัตโนมัติ
    if (isAutoplayEnabled && currentCine.duration && currentCine.duration > 0) {
      cineTimer = setTimeout(function() {
        nextButton.click();
      }, currentCine.duration * 1000);
    }
  }

})();
