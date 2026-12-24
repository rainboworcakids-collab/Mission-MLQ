/**
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day3_config.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.0.0 · 2026-12-23
 * PREVIOUS VERSION : None · New day-specific config
 * CHANGES : แยกข้อความ บทพูดเจด รูปภาพ และ Mission Spec ของ Day 3 ออกจาก Config กลาง
 *           · Day 3 = Slow is Smooth และใช้ Hub key stopsignal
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
    throw new Error('[Day 3 Config] ไม่พบ GONOGO_CONFIG_COMMON — ตรวจสอบว่า gonogo_engine.js โหลดสำเร็จ');
  }
  if (!runtime || runtime.day_id !== 'day_03') {
    throw new Error('[Day 3 Config] GONOGO_RUNTIME.day_id ต้องเป็น day_03');
  }
  if (runtime.theme && runtime.theme !== 'owl_snake') {
    throw new Error('[Day 3 Config] theme ต้องเป็น owl_snake');
  }
  if (w.DAY_CONFIG) {
    throw new Error('[Day 3 Config] พบ DAY_CONFIG ก่อนโหลด Day 3 Config');
  }

/*
  var spec = Object.freeze({
    day: 3,
    day_id: 'day_03',
    level: 1,
    level_key: 'base_calm',
    level_name: 'Base Calm',
    title: 'ภารกิจนกฮูกจับงู',
    primary_skill: 'stopsignal',
    primary_skill_name: 'Slow is Smooth',
    secondary_skills: null,
    task: 'แยกงูจริง (Go) ออกจากงูเชือก (No-Go) โดยชะลอการตอบสนองและรอสัญญาณไฟก่อนแตะ',
    totalTrials: 30
  });
*/


  var day = {
    day_id: runtime.day_id,
    theme: 'owl_snake',
    spec: spec,

    title: 'ภารกิจนกฮูกจับงู',
    headerTitle: '🦉 ภารกิจนกฮูกจับงู',
    subtitle: 'แตะที่ตัวงู! (ฝึกหยุดก่อนรีบกด)',

    instructionTitle: '🐍 กติกาง่าย ๆ',
    instructionSub: 'งูจริงโผล่ 🔔 แตะที่ตัวงู · งูเชือกโผล่ ห้ามแตะ ❌',
    goLabel: 'งูจริง',
    goDetail: '✅ แตะที่ตัวงู!',
    goEmoji: '🐍',
    nogoLabel: 'งูเชือก',
    nogoDetail: '❌ ห้ามแตะ!',
    nogoEmoji: '🪨',

    statusWatch: '👀 สังเกตงูให้ดี...',
    statusGo: '🐍 งูจริง! แตะที่ตัวงูเลย!',
    statusNogo: '🪨 งูเชือก! ห้ามแตะ!',
    trialHit: '🦉 นกฮูกจับงูจริงได้แล้ว!',
    trialFalseAlarm: '🙀 โอ๊ะ! นั่นคืองูเชือก',
    trialMiss: '⏰ หมดเวลา งูจริงหนีไปแล้ว',
    trialCorrectRejection: '👍 เก่งมาก! ไม่แตะงูเชือก',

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
    statGoLabel: 'จับงูจริง',
    statNogoLabel: 'ไม่จับงูเชือก',

    reportTitle: 'ภารกิจนกฮูกจับงู: ฝึกหยุดก่อนรีบกด',

    jade: {
      intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
      explain: [
        'เกมนี้ชื่อ ภารกิจนกฮูกจับงู เป็นเกมฝึกให้เราค่อย ๆ สังเกตและชะลอรอกติกา',
        'เมื่อเห็นงูโผล่ขึ้นมา อย่าเพิ่งกดนะ ให้รอสัญญาณไฟและเสียงกระดิ่งขึ้นก่อน',
        'ถ้าเป็นงูจริง ให้แตะที่ตัวงูเพื่อให้นกฮูกบินมาจับ',
        'แต่ถ้าเป็นงูเชือก ห้ามแตะนะ ให้รอเฉย ๆ'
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
        'assets/owl_snake/go/owl_snake_go_01.png',
        'assets/owl_snake/go/owl_snake_go_02.png',
        'assets/owl_snake/go/owl_snake_go_03.png',
        'assets/owl_snake/go/owl_snake_go_04.png',
        'assets/owl_snake/go/owl_snake_go_05.png'
      ],
      nogo: [
        'assets/owl_snake/nogo/owl_snake_nogo_01.png',
        'assets/owl_snake/nogo/owl_snake_nogo_02.png',
        'assets/owl_snake/nogo/owl_snake_nogo_03.png',
        'assets/owl_snake/nogo/owl_snake_nogo_04.png',
        'assets/owl_snake/nogo/owl_snake_nogo_05.png'
      ]
    },

    instructionAssets: [
      'assets/owl_snake/go/owl_snake_go_01.png',
      'assets/owl_snake/nogo/owl_snake_nogo_01.png',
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
    throw new Error('[Day 3 Config] ข้อความที่จำเป็นหาย: ' + missingText.join(', '));
  }
  if (!Array.isArray(config.jade.explain) || config.jade.explain.length !== 4 ||
      !config.jade.intro || !Array.isArray(config.jade.frames) || config.jade.frames.length !== 3 ||
      !Array.isArray(config.jade.sequence) || config.jade.sequence.length !== 3) {
    throw new Error('[Day 3 Config] บทพูด/ภาพ/sequence ของเจดไม่ครบ');
  }
  ['go', 'nogo'].forEach(function (kind) {
    if (!Array.isArray(config.assets[kind]) || config.assets[kind].length !== 5) {
      throw new Error('[Day 3 Config] รายการรูป ' + kind + ' ต้องมี 5 รายการ');
    }
  });

  w.DAY_CONFIG = Object.freeze(config);
  w.GONOGO_DAY_SPEC = Object.freeze({ day_03: spec });
  w.getDaySpec = function (dayId) { return dayId === 'day_03' ? spec : null; };
  console.info('[Day 3 Config] พร้อม · day_03 · theme=' + config.theme +
    ' · primary_skill=' + spec.primary_skill);
})(window);
