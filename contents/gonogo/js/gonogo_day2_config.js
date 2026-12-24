/**
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day2_config.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.0.0 · 2026-12-23
 * PREVIOUS VERSION : None · New day-specific config
 * CHANGES : 1.0.0 · แยกข้อความ บทพูดเจด รูปภาพ และ Mission Spec ของ Day 2 ออกจาก gonogo_day_config.js v2.4.0
 *           · Day 2 = Pattern Interrupt · Hub key cogfun (อ้าง Execution Plan 0A และตาราง 9.1 B-01)
 *           · ไม่เก็บ timing / จำนวนข้อของ runtime / ratio / goRun / Level (Edge Function gonogo_config เป็นเจ้าของ)
 *           · totalTrials: 30 ใน spec ใช้อธิบายภารกิจเท่านั้น
 * TEST : จำลองใน Node เท่านั้น ยังไม่ทดสอบ Browser/Android Tablet/Supabase
 */
(function (w) {
  'use strict';

  var common = w.GONOGO_CONFIG_COMMON;
  var runtime = w.GONOGO_RUNTIME;

  if (!common) {
    throw new Error('[Day 2 Config] ไม่พบ GONOGO_CONFIG_COMMON — ตรวจสอบว่า gonogo_engine.js โหลดสำเร็จ');
  }
  if (!runtime || runtime.day_id !== 'day_02') throw new Error('[Day 2 Config] GONOGO_RUNTIME.day_id ต้องเป็น day_02');
  if (runtime.theme !== 'snake_frog') throw new Error('[Day 2 Config] theme ต้องเป็น snake_frog');
  if (w.DAY_CONFIG) throw new Error('[Day 2 Config] พบ DAY_CONFIG ก่อนโหลด Day 2 Config');

/*
  var spec = Object.freeze({
    day: 2,
    day_id: 'day_02',
    level: 1,
    level_key: 'base_calm',
    level_name: 'Base Calm',
    title: 'ภารกิจงูกินกบ',
    primary_skill: 'cogfun',
    primary_skill_name: 'Pattern Interrupt',
    secondary_skills: null,
    task: 'แตะกบจริง (Go) ต่อเนื่อง แล้วหยุดเมื่อกบหิน (No-Go) แทรกเข้ามา',
    totalTrials: 30
  });
*/

  function list(kind) {
    return Object.freeze([1, 2, 3, 4, 5].map(function (n) {
      return 'assets/snake_frog/' + kind + '/snake_frog_' + kind + '_0' + n + '.png';
    }));
  }
  var jadeBase = 'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_0';

  var day = {
    day_id: 'day_02',
    theme: 'snake_frog',
    spec: spec,

    title: 'ภารกิจงูกินกบ',
    headerTitle: '🐍 ภารกิจงูกินกบ',
    subtitle: 'แตะที่ตัวกบ! (ฝึกหยุดก่อนรีบกด)',
    instructionTitle: '🐸 กติกาง่าย ๆ',
    instructionSub: 'แตะที่ตัวกบจริง ✋ ห้ามแตะเมื่อเจอตัวกบหิน ❌',
    goLabel: 'กบจริง',
    goDetail: '✅ แตะที่ตัวกบ!',
    goEmoji: '🐸',
    nogoLabel: 'กบหิน',
    nogoDetail: '❌ ห้ามแตะ!',
    nogoEmoji: '☠️',

    statusWatch: '👀 สังเกตกบให้ดี...',
    statusGo: '🐸 กบจริง! แตะที่ตัวกบเลย!',
    statusNogo: '☠️ กบหิน! ห้ามแตะ!',
    trialHit: '🐍 งูกินกบจริงได้แล้ว!',
    trialFalseAlarm: '🙀 โอ๊ะ! นั่นคือกบหิน',
    trialMiss: '⏰ หมดเวลา กบจริงหนีไปแล้ว',
    trialCorrectRejection: '👍 เก่งมาก! ไม่แตะกบหิน',

    tapButtonText: '🐍 แตะ!',
    summaryTitle: 'เล่นจบแล้ว!',
    summaryDefaultMessage: 'เก่งมากที่ทำจนจบ!',
    summaryPerfect: 'เยี่ยมมาก! ได้คะแนนเต็ม!',
    summaryHighScore: 'เก่งมาก!',
    summaryMidScore: 'เก่งขึ้นเรื่อย ๆ!',
    summaryLowScore: 'ค่อย ๆ ฝึกไปด้วยกันนะ',
    summaryZeroScore: 'ไม่เป็นไรนะ ลองใหม่อีกครั้งได้เลย',
    statAccuracyLabel: 'ถูกต้อง',
    statGoLabel: 'จับกบจริง',
    statNogoLabel: 'ไม่จับกบหิน',
    reportTitle: 'ภารกิจงูกินกบ: ฝึกหยุดก่อนรีบกด',

    assets: Object.freeze({ go: list('go'), nogo: list('nogo') }),
    reactAssets: Object.freeze({
      go: 'assets/snake_frog/go/snake_frog_go.png',
      nogo: 'assets/snake_frog/nogo/snake_frog_nogo.png'
    }),
    jade: Object.freeze({
      intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
      explain: Object.freeze([
        'เกมนี้ชื่อ ภารกิจงูกินกบ เป็นเกมฝึกสมองให้ใจเย็น รู้จักรอก่อนลงมือทำ',
        'ในเกม จะมีกบโผล่ขึ้นมาทีละตัว ถ้าเป็นกบจริง ให้แตะที่ตัวกบเพื่อให้งูจับกบกิน',
        'แต่ถ้าเป็นกบหิน ห้ามแตะนะ ให้รอเฉย ๆ',
        'ดูให้ดีก่อนแตะ แล้วกดปุ่ม เริ่มเล่น ได้เลย สนุกนะ!'
      ]),
      frames: Object.freeze([1, 2, 3].map(function (n) { return jadeBase + n + '-341x341.png'; })),
      sequence: Object.freeze([[2, 80], [1, 160], [0, 240]].map(function (f) { return Object.freeze(f); }))
    })
  };

  var config = Object.freeze(Object.assign({}, common, day));
  var missing = ['startGameText', 'exploreText', 'viewReportText', 'breathingText', 'replayText',
    'endingBest', 'endingGood', 'endingBad', 'endingWorst', 'reportStrengthFollowed',
    'reportStrengthLearning', 'reportNextStepImpulsive', 'reportNextStepStop', 'reportNextStepDefault']
    .filter(function (k) { return typeof config[k] !== 'string' || !config[k].trim(); });
  if (missing.length) throw new Error('[Day 2 Config] ข้อความที่จำเป็นหาย: ' + missing.join(', '));

  w.DAY_CONFIG = config;
  w.GONOGO_DAY_SPEC = Object.freeze({ day_02: spec });
  w.getDaySpec = function (dayId) { return dayId === 'day_02' ? spec : null; };
})(window);
