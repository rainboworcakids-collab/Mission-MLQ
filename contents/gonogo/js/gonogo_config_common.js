/**
 * FILE    : mlq-create/contents/gonogo/js/gonogo_config_common.js  (ใช้ ร่วมกับ js/gonogo_engine หากเพิ่มตัวแปรในไฟล์นี้ต้อเพิ่มที่ engine ด้วย)
 * SAVE IN : mlq-create/contents/gonogo/js/
* VERSION : 1.1.0 · 2026-12-24
* PREVIOUS VERSION : 1.0.0 · 2026-12-23
* CHANGES : 1.1.0 — เพิ่ม GONOGO_SD helper (shared UI helper สำหรับ <span class="sd ...">)
*                    ย้าย sd ออกจาก runtime ทุกไฟล์ → centralized ที่ common
*                    ถ้า runtime ไม่เรียก GONOGO_SD → ต้อง throw error (fail-fast)
*           1.0.0 สร้างเฉพาะค่าที่ตั้งใจใช้ร่วมกันจริงระหว่างวัน ได้แก่ ปุ่มร่วม,
*           ชื่อตอนจบ, ข้อความรายงานร่วม และชื่อทักษะสำหรับแสดงผล
*           ไม่มีค่าจังหวะเกม จำนวนข้อ หรือข้อมูลเฉพาะวัน
*/
(function (w) {
  'use strict';

  if (w.GONOGO_CONFIG_COMMON) {
    throw new Error('[GoNoGo Config] gonogo_config_common.js ถูกโหลดซ้ำ');
  }

  var common = {
    startBreathingText: 'เริ่มหายใจ',
    skipBreathingText: 'ข้าม →',
    startGameText: 'เริ่มเล่น',
    exploreText: '🧭 กลับมาสำรวจ',
    viewReportText: '📊 ดูรายงาน',
    breathingText: '🧘 ฝึกหายใจ',
    replayText: '🔄 เล่นอีกครั้ง',

    endingBest: 'ตอนจบที่ดีที่สุด',
    endingGood: 'ตอนจบที่ดี',
    endingBad: 'ตอนจบที่ไม่ดี',
    endingWorst: 'ตอนจบที่แย่ที่สุด',

    reportStrengthFollowed: 'สามารถทำตามกติกาพื้นฐานของเกมได้',
    reportStrengthLearning: 'กำลังเริ่มเรียนรู้กติกาของเกม',
    reportNextStepImpulsive: 'ฝึกเว้นจังหวะก่อนกดในภาพหลอก',
    reportNextStepStop: 'ฝึกหยุดก่อนตอบสนองให้มั่นคงขึ้น',
    reportNextStepDefault: 'ชวนเล่นซ้ำแบบสั้น ๆ เพื่อฝึกการหยุดคิดก่อนกด',

    skillNames: {
      stopsignal: '1. ยับยั้งชั่งใจ',
      gongonogo: '2. คัดกรองสายตา',
      gamified: '3. ควบคุมกายภาพ',
      owltask: '4. ตรวจจับรายละเอียด',
      cogfun: '5. สมาธิจดจ่อ'
    }
  };

  Object.freeze(common.skillNames);
  w.GONOGO_CONFIG_COMMON = Object.freeze(common);
  w.GONOGO_SKILL_NAMES = common.skillNames;
  w.GONOGO_SKILL_KEYS = Object.freeze(Object.keys(common.skillNames));
  w.GONOGO_SD = function (cls, text) { return '<span class="sd ' + (cls || '') + '">' + text +</span>';
};
    

})(window);
