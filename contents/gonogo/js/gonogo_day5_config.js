/* ============================================================
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day5_config.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.0.0 · 2026-12-25
 * PREVIOUS VERSION : None · New day-specific config
 * CHANGES : 1.0.0 · สร้างจาก gonogo_day2_config.js โดยแยกข้อความ บทพูดเจด
 *                    รูปภาพ และ Mission Spec ของ Day 5 ออกจาก config กลาง
 *                  · Day 5 = ภาพใหม่ กติกาเดิม (Stimulus Generalization)
 *                  · GO = อาหาร 5 ภาพ / NO-GO = วัตถุอันตราย 5 ภาพ
 *                  · ไม่เก็บ timing / จำนวนข้อของ runtime / ratio / goRun / Level
 *                    (Edge Function gonogo_config เป็นเจ้าของ)
 *                  · totalTrials: 30 ใน spec ใช้อธิบายภารกิจเท่านั้น
 * TEST : ยังไม่ทดสอบ Browser/Android Tablet/Supabase
 * ============================================================ */
(function (w) {
  'use strict';

  var common = w.GONOGO_CONFIG_COMMON;
  var runtime = w.GONOGO_RUNTIME;

  if (!common) {
    throw new Error('[Day 5 Config] ไม่พบ GONOGO_CONFIG_COMMON — ตรวจสอบว่า gonogo_engine.js โหลดสำเร็จ');
  }
  if (!runtime || runtime.day_id !== 'day_05') throw new Error('[Day 5 Config] GONOGO_RUNTIME.day_id ต้องเป็น day_05');
  if (runtime.theme !== 'day_05') throw new Error('[Day 5 Config] theme ต้องเป็น day_05');
  if (w.DAY_CONFIG) throw new Error('[Day 5 Config] พบ DAY_CONFIG ก่อนโหลด Day 5 Config');

  var spec = Object.freeze({
    day: 5,
    day_id: 'day_05',
    level: 1,
    level_key: 'base_calm',
    level_name: 'Base Calm',
    title: 'ระวังนะ! ของต้องห้ามชวนเล่น',
    primary_skill: null,
    primary_skill_name: null,
    secondary_skills: null,
    task: 'ใช้กติกาเดิมกับภาพชุดใหม่: แตะอาหาร (Go) และหยุดมือเมื่อเห็นวัตถุอันตราย (No-Go)',
    paradigm: 'Stimulus Generalization · Product Adaptation',
  });

  /* ลำดับภาพในแต่ละโฟลเดอร์: GO = icecream, pizza, fries, popcorn, apple;
     NO-GO = grenade, dynamite, pistol, rifle, knife.
     ชื่อไฟล์ตามลำดับ _01 ถึง _05 เพื่อให้ runtime สุ่มเลือกภาพได้ */
  function list(kind) {
    return Object.freeze([1, 2, 3, 4, 5].map(function (n) {
      return 'assets/day_05/' + kind + '/day_05_' + kind + '_0' + n + '.png';
    }));
  }


  var jadeBase = 'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_0';

  var day = {
    day_id: 'day_05',
    theme: 'day_05',

    spec: spec,

    title: 'ระวังนะ! ของต้องห้ามชวนเล่น',
    headerTitle: '⚠️ ระวังนะ! ของต้องห้ามชวนเล่น',
    subtitle: 'เห็นแล้วอยากกด ก็ไม่ได้แปลว่าต้องกด',

    instructionTitle: '🧭 กติกาง่าย ๆ',
    instructionSub: 'แตะภาพอาหาร (GO) ✋ หยุดมือเมื่อเห็นวัตถุอันตราย (NO-GO)',

    goLabel: 'อาหาร · GO',
    goDetail: '✅ แตะภาพอาหารได้!',
    goEmoji: '🍕',

    nogoLabel: 'วัตถุอันตราย · NO-GO',
    nogoDetail: '❌ ห้ามแตะ! หยุดมือไว้',
    nogoEmoji: '⚠️',

    statusWatch: '👀 สังเกตภาพให้ดี...',
    statusGo: '🍿 GO! แตะภาพอาหารได้เลย!',
    statusNogo: '✋ NO-GO! หยุดมือ ไม่แตะ!',

    trialHit: '🎉 เยี่ยม! แตะ GO ได้ถูกต้อง',
    trialFalseAlarm: '💥 โอ๊ะ! เผลอแตะ NO-GO แล้ว',
    trialMiss: '⏰ หมดเวลา ยังไม่ได้แตะ GO',
    trialCorrectRejection: '👍 เก่งมาก! หยุดมือได้ ไม่แตะ NO-GO',

    tapButtonText: 'แตะ GO',

    summaryTitle: 'ภารกิจจบแล้ว!',
    summaryDefaultMessage: 'เก่งมากที่ฝึกจนจบ! การหยุดมือได้ก็เป็นความสำเร็จ',
    summaryPerfect: 'ยอดเยี่ยม! ทำตามกติกาได้ครบถ้วน',
    summaryHighScore: 'เก่งมาก! ค่อย ๆ ใช้กติกากับภาพใหม่ได้ดี',
    summaryMidScore: 'กำลังเรียนรู้ภาพชุดใหม่ ฝึกต่อได้ทีละนิด',
    summaryLowScore: 'ไม่เป็นไรนะ เราค่อย ๆ ฝึกแยกภาพและหยุดมือไปด้วยกัน',
    summaryZeroScore: 'ไม่เป็นไรนะ ลองทบทวนกติกาแล้วฝึกใหม่ได้',

    statAccuracyLabel: 'ตอบสนองถูกต้อง',
    statGoLabel: 'แตะอาหาร (GO)',
    statNogoLabel: 'ไม่แตะวัตถุอันตราย (NO-GO)',
    reportTitle: 'Day 5 · ระวังนะ! ของต้องห้ามชวนเล่น',

    safetyNotice: 'แตะเฉพาะภาพบนหน้าจอเท่านั้น หากพบวัตถุที่สงสัยว่าเป็นอาวุธหรือวัตถุระเบิดจริง ห้ามเข้าใกล้ ห้ามแตะ ห้ามหยิบหรือเคลื่อนย้าย ให้ออกห่างและรีบบอกผู้ใหญ่หรือเจ้าหน้าที่',

    assets: Object.freeze({
      go: list('go'),
      nogo: list('nogo')
    }),

    reactAssets: Object.freeze({
      go: 'assets/day_05/go/day_05_go_react.png',
      nogo: 'assets/day_05/nogo/day_05_nogo_react.png'
    }),

    jade: Object.freeze({
      intro: 'สวัสดีจ้ะ! วันนี้เราจะฝึกใช้กติกาเดิมกับภาพชุดใหม่กันนะ',

      explain: Object.freeze([
        'วันนี้มีภาพอาหารที่แตะได้ และภาพวัตถุอันตรายที่ห้ามแตะ',
        'ถ้าเห็นไอศกรีม พิซซ่า เฟรนช์ฟรายส์ ป๊อปคอร์น หรือโดนัท ให้แตะภาพนั้นได้เลย',
        'ถ้าเห็นภาพวัตถุอันตราย ให้หยุดมือและไม่แตะ แม้ภาพจะดูน่าสนใจหรืออยากเห็นเอฟเฟกต์ก็ตาม',
        'จำไว้นะ ในเกมแตะเฉพาะภาพอาหารเท่านั้น ถ้าพบวัตถุอันตรายจริง อย่าเข้าใกล้หรือแตะต้อง ให้ออกห่างแล้วบอกผู้ใหญ่จ้ะ'
      ]),

      frames: Object.freeze([1, 2, 3].map(function (n) {
        return jadeBase + n + '-341x341.png';
      })),

      sequence: Object.freeze([[2, 80], [1, 160], [0, 240]].map(function (f) {
        return Object.freeze(f);
      }))
    })
  };

  var config = Object.freeze(Object.assign({}, common, day));

  var missing = [
    'startGameText',
    'exploreText',
    'viewReportText',
    'breathingText',
    'replayText',
    'endingBest',
    'endingGood',
    'endingBad',
    'endingWorst',
    'reportStrengthFollowed',
    'reportStrengthLearning',
    'reportNextStepImpulsive',
    'reportNextStepStop',
    'reportNextStepDefault'
  ].filter(function (k) {
    return typeof config[k] !== 'string' || !config[k].trim();
  });

  if (missing.length) {
    throw new Error('[Day 5 Config] ข้อความที่จำเป็นหาย: ' + missing.join(', '));
  }

  w.DAY_CONFIG = config;
  w.GONOGO_DAY_SPEC = Object.freeze({ day_05: spec });
  w.getDaySpec = function (dayId) {
    return dayId === 'day_05' ? spec : null;
  };
})(window);