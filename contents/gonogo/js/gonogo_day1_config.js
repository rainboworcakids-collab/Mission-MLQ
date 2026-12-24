/**
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day1_config.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.0.0 · 2026-12-23
 * PREVIOUS VERSION : None · New day-specific config
 * CHANGES : แยกข้อความ บทพูดเจด รูปภาพ และ Mission Spec ของ Day 1 ออกจาก Config กลาง
 *           · Day 1 = Slow is Smooth และใช้ Hub key stopsignal
 *           · เก็บ totalTrials: 30 ไว้ใน spec เพื่ออธิบายภารกิจเท่านั้น
 *           · ไม่เก็บ timing / trial count runtime / ratio / practice / Level runtime values
 *             ซึ่งเป็นค่าที่ Edge Function gonogo_config เป็นเจ้าของ
 *           · ระบุ Go และ No-Go assets แยกกันอย่างชัดเจน ไม่มีการสลับหรือ fallback ข้ามชนิด
 * TEST : ตรวจ strict config load และ schema ด้วย Node.js; ยังไม่ทดสอบ Browser/Android Tablet/Supabase
 */
(function (w) {
  'use strict';

  var common = w.GONOGO_CONFIG_COMMON;
  var runtime = w.GONOGO_RUNTIME;

  if (!common) {
    throw new Error('[Day 1 Config] ไม่พบ GONOGO_CONFIG_COMMON — ตรวจสอบว่า gonogo_engine.js โหลดสำเร็จ');
  }

  if (!runtime || runtime.day_id !== 'day_01') {
    throw new Error('[Day 1 Config] GONOGO_RUNTIME.day_id ต้องเป็น day_01');
  }
  if (runtime.theme && runtime.theme !== 'cat_fish') {
    throw new Error('[Day 1 Config] theme ต้องเป็น cat_fish');
  }
  if (w.DAY_CONFIG) {
    throw new Error('[Day 1 Config] พบ DAY_CONFIG ก่อนโหลด Day 1 Config');
  }

/*
  var spec = Object.freeze({
    day: 1,
    day_id: 'day_01',
    level: 1,
    level_key: 'base_calm',
    level_name: 'Base Calm',
    title: 'ภารกิจแมวจับปลา',
    primary_skill: 'stopsignal',
    primary_skill_name: 'Slow is Smooth',
    secondary_skills: null,
    task: 'แยกปลาสด (Go) ออกจากปลาเน่า (No-Go) โดยชะลอการตอบสนองและหยุดก่อนแตะ',
    totalTrials: 30
  });
*/

  var day = {
    day_id: runtime.day_id,
    theme: 'cat_fish',
    spec: spec,

    title: 'ภารกิจแมวจับปลา',
    headerTitle: '🐱 ภารกิจแมวจับปลา',
    subtitle: 'ฝึกหยุดก่อนรีบกด',

    instructionTitle: '🐟 กติกาง่าย ๆ',
    instructionSub: 'แตะเมื่อเห็นปลาสด ✋ ห้ามแตะเมื่อเห็นปลาเน่า ❌',
    goLabel: 'ปลาสด',
    goDetail: '✅ แตะที่ตัวปลา!',
    goEmoji: '🐟',
    nogoLabel: 'ปลาเน่า',
    nogoDetail: '❌ ห้ามแตะ!',
    nogoEmoji: '☠️',

    statusWatch: '👀 สังเกตปลาให้ดี...',
    statusGo: '🐟 ปลาสด! แตะที่ตัวปลาเลย!',
    statusNogo: '☠️ ปลาเน่า! ห้ามแตะ!',
    trialHit: '🐱 แมวจับปลาสดได้แล้ว!',
    trialFalseAlarm: '🙀 โอ๊ะ! นั่นคือปลาเน่า',
    trialMiss: '⏰ หมดเวลา ปลาสดว่ายหนีไปแล้ว',
    trialCorrectRejection: '👍 เก่งมาก! ไม่แตะปลาเน่า',

    startBreathingText: 'เริ่มหายใจ',
    skipBreathingText: 'ข้าม →',
    startGameText: 'เริ่มเล่น',
    tapButtonText: '🐾 แตะ!',
    exploreText: '🧭 กลับมาสำรวจ',
    viewReportText: '📊 ดูรายงาน',
    breathingText: '🧘 ฝึกหายใจ',
    replayText: '🔄 เล่นอีกครั้ง',

    summaryTitle: '🎉 เล่นจบแล้ว!',
    summaryDefaultMessage: 'เก่งมากที่ทำจนจบ!',
    summaryPerfect: 'เยี่ยมมาก! ได้คะแนนเต็ม!',
    summaryHighScore: 'เก่งมาก!',
    summaryMidScore: 'เก่งขึ้นเรื่อย ๆ!',
    summaryLowScore: 'ค่อย ๆ ฝึกไปด้วยกันนะ',
    summaryZeroScore: 'ไม่เป็นไรนะ ลองใหม่อีกครั้งได้เลย',
    statAccuracyLabel: 'ถูกต้อง',
    statGoLabel: 'จับปลาสด',
    statNogoLabel: 'ไม่แตะปลาเน่า',

    reportTitle: 'ภารกิจแมวจับปลา: ฝึกหยุดก่อนรีบกด',

    jade: {
      intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
      explain: [
        'เกมนี้ชื่อ ภารกิจแมวจับปลา เป็นเกมฝึกให้เราค่อย ๆ สังเกตและรอก่อนลงมือทำ',
        'ถ้าเห็นปลาสด ให้แตะที่ตัวปลาเพื่อให้แมวจับ',
        'แต่ถ้าเห็นปลาเน่า ห้ามแตะนะ ให้รอเฉย ๆ',
        'ดูให้ดีก่อนแตะ แล้วกดปุ่ม เริ่มเล่น ได้เลย สนุกนะ!'
      ],
      frames: [
        'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_01-341x341.png',
        'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_02-341x341.png',
        'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_03-341x341.png'
      ],
      sequence: [[2, 80], [1, 160], [0, 240]]
    },

    assets: {
      go: [
        'assets/cat_fish/go/cat_catch_fish_go_01.png',
        'assets/cat_fish/go/cat_catch_fish_go_02.png',
        'assets/cat_fish/go/cat_catch_fish_go_03.png',
        'assets/cat_fish/go/cat_catch_fish_go_04.png',
        'assets/cat_fish/go/cat_catch_fish_go_05.png'
      ],
      nogo: [
        'assets/cat_fish/nogo/fish_nogo_01.png',
        'assets/cat_fish/nogo/fish_nogo_02.png',
        'assets/cat_fish/nogo/fish_nogo_03.png',
        'assets/cat_fish/nogo/fish_nogo_04.png',
        'assets/cat_fish/nogo/fish_nogo_05.png'
      ]
    },

    instructionAssets: [
      'assets/cat_fish/go/cat_catch_fish_go_01.png',
      'assets/cat_fish/nogo/fish_nogo_01.png',
      'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_01-341x341.png',
      'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_02-341x341.png',
      'https://rainboworcakids-collab.github.io/Mission-MLQ/images/RainbowOrcaKids-Team/jade_03-341x341.png'
    ]
  };

  var config = Object.assign({}, common, day);
  config.spec = spec;
  config.assets = Object.freeze({
    go: Object.freeze(day.assets.go.slice()),
    nogo: Object.freeze(day.assets.nogo.slice())
  });
  config.instructionAssets = Object.freeze(day.instructionAssets.slice());
  config.jade = Object.freeze({
    intro: day.jade.intro,
    explain: Object.freeze(day.jade.explain.slice()),
    frames: Object.freeze(day.jade.frames.slice()),
    sequence: Object.freeze(day.jade.sequence.map(function (frame) {
      return Object.freeze(frame.slice());
    }))
  });

  var requiredText = [
    'headerTitle', 'subtitle', 'instructionTitle', 'instructionSub',
    'goLabel', 'goDetail', 'nogoLabel', 'nogoDetail', 'statusWatch',
    'trialHit', 'trialFalseAlarm', 'trialMiss', 'trialCorrectRejection',
    'startBreathingText', 'skipBreathingText', 'startGameText', 'tapButtonText',
    'exploreText', 'viewReportText', 'breathingText', 'replayText',
    'summaryTitle', 'summaryDefaultMessage', 'summaryPerfect', 'summaryHighScore',
    'summaryMidScore', 'summaryLowScore', 'summaryZeroScore',
    'statAccuracyLabel', 'statGoLabel', 'statNogoLabel',
    'endingBest', 'endingGood', 'endingBad', 'endingWorst',
    'reportTitle', 'reportStrengthFollowed', 'reportStrengthLearning',
    'reportNextStepImpulsive', 'reportNextStepStop', 'reportNextStepDefault'
  ];
  var missingText = requiredText.filter(function (key) {
    return typeof config[key] !== 'string' || !config[key].trim();
  });
  if (missingText.length) {
    throw new Error('[Day 1 Config] ข้อความที่จำเป็นหาย: ' + missingText.join(', '));
  }
  if (!Array.isArray(config.jade.explain) || config.jade.explain.length !== 4 ||
      !config.jade.intro || !Array.isArray(config.jade.frames) || config.jade.frames.length !== 3 ||
      !Array.isArray(config.jade.sequence) || config.jade.sequence.length !== 3) {
    throw new Error('[Day 1 Config] บทพูด/ภาพ/sequence ของเจดไม่ครบ');
  }
  ['go', 'nogo'].forEach(function (kind) {
    if (!Array.isArray(config.assets[kind]) || config.assets[kind].length !== 5) {
      throw new Error('[Day 1 Config] รายการรูป ' + kind + ' ต้องมี 5 รายการ');
    }
  });

  w.DAY_CONFIG = Object.freeze(config);
  w.GONOGO_DAY_SPEC = Object.freeze({ day_01: spec });
  w.getDaySpec = function (dayId) { return dayId === 'day_01' ? spec : null; };
  console.info('[Day 1 Config] พร้อม · day_01 · theme=' + config.theme +
    ' · primary_skill=' + spec.primary_skill);
})(window);