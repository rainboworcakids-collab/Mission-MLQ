/**
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day4_config.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.0.0 · 2026-12-23
 * PREVIOUS VERSION : None · New file
 * CHANGES : แยกข้อความ บทพูดเจด รูปภาพ และ Mission Spec ของ Day 4 ออกจาก Config กลาง
 *           · ไม่เก็บ timing / trial count / ratio / practice / Level runtime values
 *             ซึ่งมาจาก Edge Function gonogo_config
 *           · primary_skill = null ตามคำตัดสิน Owner
 *           · รูปกบระบุ path โดยตรง ไม่มีการอ้างชุดรูปอื่นผ่าน fallback
 * TEST : ยังไม่ทดสอบ Browser/Tablet/Supabase
 */
(function (w) {
  'use strict';

  var common = w.GONOGO_CONFIG_COMMON;
  var runtime = w.GONOGO_RUNTIME;

  if (!common) {
    throw new Error('[Day 4 Config] ไม่พบ GONOGO_CONFIG_COMMON — ตรวจสอบว่า gonogo_engine.js โหลดสำเร็จ');
  }    
  if (!runtime || runtime.day_id !== 'day_04') {
    throw new Error('[Day 4 Config] GONOGO_RUNTIME.day_id ต้องเป็น day_04');
  }
  if (w.DAY_CONFIG) throw new Error('[Day 4 Config] พบ DAY_CONFIG ก่อนโหลด Day 4 Config');


/*
  var spec = Object.freeze({
    day: 4,
    day_id: 'day_04',
    level: 1,
    level_key: 'base_calm',
    level_name: 'Base Calm',
    title: 'ภารกิจช่วยน้องผึ้งหนีกบ',
    primary_skill: null,
    secondary_skills: null,
    task: 'Go/No-Go ร่วมกับช่วงรอก่อนสิ่งเร้าแบบสุ่ม 800–2500 ms · กบจริงให้แตะผึ้ง · กบหินห้ามแตะ',
    totalTrials: 30
  });
*/


  var day = {
    day_id: runtime.day_id,
    theme: 'bee_frog',
    spec: spec,

    title: 'ภารกิจช่วยน้องผึ้งหนีกบ',
    headerTitle: '🐝 ภารกิจช่วยน้องผึ้งหนีกบ',
    subtitle: 'รอกบโผล่ แล้วค่อยตัดสินใจ',

    instructionTitle: '🐝 กติกาง่าย ๆ',
    instructionSub: 'กบจริงโผล่ 🔔 แตะผึ้ง · กบหินโผล่ ห้ามแตะ ❌',
    goLabel: 'กบจริง',
    goDetail: '✅ แตะผึ้ง!',
    goEmoji: '🐸',
    nogoLabel: 'กบหิน',
    nogoDetail: '❌ ห้ามแตะ!',
    nogoEmoji: '🪨',

    statusWatch: '👀 สังเกตกบให้ดี...',
    trialHit: '🐝 ผึ้งม้วนตัวหนีได้แล้ว!',
    trialFalseAlarm: '🙀 โอ๊ะ! กบหิน ผึ้งตกแล้ว',
    trialMiss: '⏰ แตะไม่ทัน! กบจริงหนีไปแล้ว',
    trialCorrectRejection: '👍 เก่งมาก! ไม่แตะตอนเจอกบหิน',

    tapButtonText: '🐝 แตะ!',

    summaryTitle: 'เล่นจบแล้ว!',
    summaryDefaultMessage: 'เก่งมากที่ทำจนจบ! ลองคลิกเค้ก เป็นรางวัลได้นะ',
    summaryPerfect: 'เยี่ยมมาก! ได้คะแนนเต็ม! ลองคลิกเค้ก เป็นรางวัลได้นะ',
    summaryHighScore: 'เก่งมาก! ลองคลิกเค้ก เป็นรางวัลได้นะ',
    summaryMidScore: 'เก่งขึ้นเรื่อย ๆ! ลองคลิกเค้ก เป็นรางวัลได้นะ',
    summaryLowScore: 'ค่อย ๆ ฝึกไปด้วยกันนะ ลองคลิกเค้ก เป็นรางวัลได้นะ',
    summaryZeroScore: 'ไม่เป็นไรนะ ลองใหม่อีกครั้งได้เลย ลองคลิกเค้ก เป็นรางวัลได้นะ',
    statAccuracyLabel: 'ถูกต้อง',
    statGoLabel: 'ช่วยผึ้งได้',
    statNogoLabel: 'ไม่แตะกบหิน',

    reportTitle: 'ภารกิจช่วยน้องผึ้งหนีกบ: ฝึกรอก่อนแตะ',

    jade: {
      intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
      explain: [
        'เกมนี้ชื่อ ภารกิจช่วยน้องผึ้งหนีกบ เป็นเกมฝึกรอก่อนลงมือทำ',
        'รอให้กบโผล่พร้อมเสียง ถ้าเป็นกบจริง ให้แตะที่ผึ้ง ผึ้งจะม้วนตัวหนี',
        'ถ้าเป็นกบหิน ห้ามแตะนะ ถ้าแตะ ผึ้งจะตก'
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
        'assets/snake_frog/go/snake_frog_go_01.png',
        'assets/snake_frog/go/snake_frog_go_02.png',
        'assets/snake_frog/go/snake_frog_go_03.png',
        'assets/snake_frog/go/snake_frog_go_04.png',
        'assets/snake_frog/go/snake_frog_go_05.png'
      ],
      nogo: [
        'assets/snake_frog/nogo/snake_frog_nogo_01.png',
        'assets/snake_frog/nogo/snake_frog_nogo_02.png',
        'assets/snake_frog/nogo/snake_frog_nogo_03.png',
        'assets/snake_frog/nogo/snake_frog_nogo_04.png',
        'assets/snake_frog/nogo/snake_frog_nogo_05.png'
      ]
    },

    instructionAssets: [
      'assets/bee/bee-48x41.png',
      'assets/snake_frog/go/snake_frog_go_01.png',
      'assets/snake_frog/nogo/snake_frog_nogo_01.png',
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
    sequence: Object.freeze(day.jade.sequence.map(function (frame) { return Object.freeze(frame.slice()); }))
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
    throw new Error('[Day 4 Config] ข้อความที่จำเป็นหาย: ' + missingText.join(', '));
  }
  if (!Array.isArray(config.jade.explain) || config.jade.explain.length !== 3 || !config.jade.intro ||
      !Array.isArray(config.jade.frames) || config.jade.frames.length !== 3 ||
      !Array.isArray(config.jade.sequence) || config.jade.sequence.length !== 3) {
    throw new Error('[Day 4 Config] บทพูด/ภาพ/sequence ของเจดไม่ครบ');
  }
  ['go', 'nogo'].forEach(function (kind) {
    if (!Array.isArray(config.assets[kind]) || config.assets[kind].length !== 5) {
      throw new Error('[Day 4 Config] รายการรูป ' + kind + ' ต้องมี 5 รายการ');
    }
  });

  w.DAY_CONFIG = Object.freeze(config);
  w.GONOGO_DAY_SPEC = Object.freeze({ day_04: spec });
  w.getDaySpec = function (dayId) { return dayId === 'day_04' ? spec : null; };
  console.info('[Day 4 Config] พร้อม · day_04 · theme=' + config.theme + ' · primary_skill=null');
})(window);
