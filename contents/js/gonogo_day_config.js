
/**
 * gonogo_day_config.js
 * FILE    : mlq-create/contents/gonogo/js/gonogo_day_config.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 2.4.0 · 2026-12-17   (ก่อนหน้า: 2.3.0)
 * CHANGES : 2.4.0 — เพิ่ม DAYS.day_04 สำหรับภารกิจช่วยน้องผึ้งหนีกบ ให้ config กลางมีข้อความ/บทพูดเจดตรงกับ Runtime 1.5.2
 *                   · เพิ่มคำชวนคลิกเค้กในข้อความสรุปทุกผลลัพธ์ เพื่อให้แสดงบนหน้าจบเกมและเจดอ่านได้เมื่อแตะเจด
 *                   · ไม่แก้ Runtime, Playground, Game, Report Mapper หรือ DAY_SPEC · ยังไม่ได้ทดสอบในเบราว์เซอร์
 *            2.3.0 — day_03: ข้อความกติกา (instructionSub, subtitle, jade.explain) เพิ่มการรอสัญญาณ ตาม D3 · วันอื่นและ DAY_SPEC ไม่เปลี่ยน
 *            2.2.0 — เพิ่มตารางสเปคหลักสูตร 21 วันแหล่งเดียว: LEVEL_SPEC (3 ระดับ) + DAY_SPEC (วัน 1–21: ชื่อภารกิจ, ระดับ, ทักษะหลัก, รูปแบบโจทย์) · ไม่ได้ทดสอบในเบราว์เซอร์
 *                   · ที่มาของค่า: gonogo_สเปค.md (ข้อ 1 ระดับ/เวลา/อัตราส่วน · ข้อ 3 ตารางรายวัน) · ทักษะหลักใช้คีย์เดียวกับรายงาน: stopsignal | gongonogo | gamified | owltask | cogfun | 'all' (= ทั้ง 5 ทักษะ)
 *                   · ค่าที่สเปคยังไม่กำหนด ตั้งเป็น null ไม่เดา: ทักษะรอง (secondary), จำนวน trials วัน 8–21, อัตราส่วน Level 3, เวลาแสดงภาพ Level 3 (สเปคให้ช่วง 700–800 ms → เก็บใน stimulusMsRange) · รอ "21-Day Mission Specification v1.0" จาก Owner
 *                   · totalTrials = 30 เฉพาะวัน 1–7 (ค่าที่ runtime day 1–3 ใช้อยู่จริง) · วัน 4–7 ยังไม่มี runtime
 *                   · เปิดให้อ่านผ่าน window.GONOGO_LEVEL_SPEC / window.GONOGO_DAY_SPEC / window.getDaySpec(dayId) และ DAY_CONFIG.spec (= DAY_SPEC ของวันที่ runtime ประกาศ)
 *                   · ความเข้ากัน: เพิ่มอย่างเดียว ไม่ลบ/ไม่เปลี่ยนค่าเดิม (COMMON, day_01–day_03, DAY_CONFIG คีย์เดิม) · runtime ที่มีอยู่ทำงานเหมือนเดิม เพราะยังไม่อ่านค่าใหม่ (จะให้ runtime อ่านใน session ถัดไป)
 *                   · ข้อสังเกตที่ยังไม่แก้ในไฟล์นี้: day_03 ใช้คำ "งูเชือก" ใน config แต่ runtime day 3 (alt/ข้อความสำรอง/คอมเมนต์) ใช้ "งูหิน" — รอ Owner เลือกคำเดียว
 *            2.1.0 — เพิ่ม day_03 ภารกิจนกฮูกจับงู (theme owl_snake · คัดลอกโครงจาก day_02) · ไอคอน 🦉 (นกฮูก) / 🐍 (งู) / 🪨 (งูเชือก) · day_01/day_02 ไม่เปลี่ยน · ไม่ได้ทดสอบในเบราว์เซอร์
 *            2.0.1 — day_01.jade.explain ใส่ข้อความเจดของวัน 1 แล้ว (คัดจาก gonogo_day1_runtime.html)
 *            2.0.0 — ใช้ร่วมกันทุก runtime (day_01, day_02, ...) · ไม่ได้ทดสอบกับ Supabase / gonogo_game.js / gonogo_report_mapper.js จริง
 *                   · แยกค่าเป็นรายวันใน DAYS · runtime บอกวันของตัวเองด้วย window.GONOGO_RUNTIME = { day_id, theme }
 *                     (ประกาศใน <script> ก่อนบรรทัดที่โหลดไฟล์นี้) · ไม่ประกาศ = day_01 → runtime วัน 1 เดิมยังใช้ได้โดยไม่ต้องแก้
 *                   · DAY_CONFIG (window.DAY_CONFIG) = ค่าร่วม COMMON + ค่าของวันนั้น + { day_id, theme }  (คีย์แบนเหมือนเดิม)
 *                   · เพิ่ม DAY_CONFIG.jade = { intro, explain[] } ให้ gonogo_jade_talk.js อ่าน (ข้อความพูดของเจดแยกตามวัน)
 *                   · day_02: ข้อความทั้งหมดเป็นธีมงูกินกบ (เดิมไฟล์นี้เป็นข้อความแมวจับปลา ซึ่ง runtime วัน 2 ไม่ได้ใช้)
 *                   · คีย์ใหม่ (ใช้ใน day_02): headerTitle, goDetail, nogoDetail, exploreText, breathingText, status*, trial*, stat*Label,
 *                     summaryPerfect/Zero, ending* · runtime ใช้ data-cfg + ฟังก์ชัน T(key, ข้อความเดิม) → คีย์ที่ไม่มี = ใช้ข้อความใน HTML เดิม
 *                   · day_01 คงค่าเดิมทุกตัว ไม่เพิ่มคีย์ใหม่
 *
 * วิธีเพิ่มวันใหม่: เพิ่ม 1 บล็อกใน DAYS (คัดลอก day_02 แล้วแก้ข้อความ) แล้วตั้ง day_id/theme ที่ต้นไฟล์ runtime ของวันนั้น
 * theme ต้องเป็นชื่อชุดรูปที่มีใน gonogo_assets.js (ASSETS.<theme>)
 */

(function () {
    'use strict';

    // ===== ค่าร่วมทุกวัน =====
    var COMMON = {
        // ===== TRIAL COUNTS =====
        goCount: 8,
        nogoCount: 4,
        // totalTrials คำนวณอัตโนมัติ

        // ===== TIMING (milliseconds) =====
        fixationDuration: 500,
        stimulusDuration: 1500,
        gapMin: 500,
        gapMax: 800,
        responseWindow: 1500, // ต้องกดภายใน stimulusDuration

        // ===== BREATHING =====
        breathingRounds: 3,
        breathingPhrases: [
            'สูดหายใจเข้าช้า ๆ ...',
            'กลั้นหายใจนิดนึง ...',
            'เป่าลมหายใจออกยาว ๆ ...'
        ]
    };

    // ===== สเปคหลักสูตร 21 วัน (v2.2.0) · ที่มา: gonogo_สเปค.md · null = สเปคยังไม่กำหนด ห้ามเดา =====

    // ทักษะ 5 ด้าน (คีย์เดียวกับรายงาน) + 'all' = ทั้ง 5 ทักษะ
    var SKILL_KEYS = ['stopsignal', 'gongonogo', 'gamified', 'owltask', 'cogfun'];
    var SKILL_NAMES = {
        stopsignal: '1. ยับยั้งชั่งใจ',
        gongonogo:  '2. คัดกรองสายตา',
        gamified:   '3. ควบคุมกายภาพ',
        owltask:    '4. ตรวจจับรายละเอียด',
        cogfun:     '5. สมาธิจดจ่อ'
    };

    var LEVEL_SPEC = {
        1: { id: 1, key: 'base_calm',      name: 'Base Calm',      nameTh: 'ฐานนิ่ง',         days: [1, 7],
             goal: 'สร้างฐานการหยุดและจดจ่อ',
             format: 'สิ่งเร้าชัดเจน เวลามาก',
             stimulusMs: 1500, stimulusMsRange: [1500, 1500], goRatio: 80, nogoRatio: 20 },
        2: { id: 2, key: 'focus_shift',    name: 'Focus Shift',    nameTh: 'ปรับโฟกัส',       days: [8, 14],
             goal: 'เพิ่มการคัดกรองและตรวจรายละเอียด',
             format: 'สิ่งเร้าคล้ายกัน มีตัวหลอก (No-Go พบน้อยและคาดเดายาก)',
             stimulusMs: 1000, stimulusMsRange: [1000, 1000], goRatio: 90, nogoRatio: 10 },
        3: { id: 3, key: 'master_control', name: 'Master Control', nameTh: 'ควบคุมขั้นเยี่ยม', days: [15, 21],
             goal: 'หยุดความเคยชินและเปลี่ยนกฎ',
             format: 'สลับรูปแบบและกฎที่คาดเดาไม่ได้ พร้อมเสียง DNA',
             stimulusMs: null, stimulusMsRange: [700, 800], goRatio: null, nogoRatio: null }   // สเปคให้ช่วง 700–800 ms และไม่ระบุอัตราส่วน
    };

    function daySpec(day, level, title, primary, task) {
        return {
            day: day,
            day_id: 'day_' + (day < 10 ? '0' + day : day),
            level: level,
            title: title,
            primary_skill: primary,          // คีย์ใน SKILL_KEYS หรือ 'all'
            secondary_skills: null,          // สเปคยังไม่กำหนดทักษะรอง
            task: task,
            totalTrials: day <= 7 ? 30 : null   // 30 = ค่าที่ runtime day 1–3 ใช้อยู่จริง · วัน 8–21 สเปคยังไม่กำหนด
        };
    }

    var DAY_SPEC = {
        // Level 1 · Base Calm
        day_01: daySpec(1,  1, 'เรียนรู้ Go/No-Go',       'gongonogo', 'ภาพ Go ชัดเจนให้แตะ ภาพ No-Go ให้หยุด'),
        day_02: daySpec(2,  1, 'รู้จักหยุดมือ',            'stopsignal','กบจริงกับกบหิน แตะได้เฉพาะกบจริง'),
        day_03: daySpec(3,  1, 'ชะลอการตอบสนอง',          'gamified',  'ใช้จังหวะเสียงหรือสัญญาณให้รอก่อนแตะ'),
        day_04: daySpec(4,  1, 'มองทีละช่องทาง',          'cogfun',    'แสดงภาพโดยไม่ใส่สิ่งรบกวนหรือเสียงที่แข่งขันกัน'),
        day_05: daySpec(5,  1, 'สังเกตก่อนแตะ',           'owltask',   'ภาพสองชนิดคล้ายกัน แต่มีจุดแตกต่างที่เห็นได้ชัด'),
        day_06: daySpec(6,  1, 'หยุดแม้กำลังเล่นเพลิน',   'stopsignal','เล่น Go ต่อเนื่องแล้วแทรก No-Go'),
        day_07: daySpec(7,  1, 'รวมทักษะสัปดาห์แรก',      'all',       'ผสมโจทย์เดิมในลำดับใหม่โดยไม่เพิ่มความยากมาก'),
        // Level 2 · Focus Shift
        day_08: daySpec(8,  2, 'แยกสีใกล้เคียง',          'gongonogo', 'นกฮูกเหลืองกับน้ำตาลที่มีเฉดใกล้กัน'),
        day_09: daySpec(9,  2, 'ตรวจจับจุดเล็ก ๆ',        'owltask',   'นกฮูกต่างกันที่จุดบนปีก'),
        day_10: daySpec(10, 2, 'ตัดสิ่งรบกวน',            'cogfun',    'มีภาพอื่นประกอบ แต่ตอบสนองเฉพาะภาพเป้าหมาย'),
        day_11: daySpec(11, 2, 'ฟังและมอง',               'gongonogo', 'ใช้เสียงเป็นข้อมูลประกอบการตัดสินใจ'),
        day_12: daySpec(12, 2, 'ควบคุมจังหวะ',            'gamified',  'เปลี่ยนจังหวะการปรากฏของสิ่งเร้า ต้องไม่รีบแตะ'),
        day_13: daySpec(13, 2, 'ตัวหลอกที่คาดไม่ถึง',     'stopsignal','Go หลายครั้ง แล้วแทรก No-Go'),
        day_14: daySpec(14, 2, 'นักสืบรวมทักษะ',          'all',       'รวมสี รูปร่าง จุด และสิ่งรบกวนในภารกิจเดียว'),
        // Level 3 · Master Control
        day_15: daySpec(15, 3, 'ทำลายความเคยชิน',         'stopsignal','Go ต่อเนื่องหลายครั้ง แล้วแทรก No-Go'),
        day_16: daySpec(16, 3, 'เปลี่ยนกฎ',               'gongonogo', 'รอบแรกแตะสีเหลือง รอบต่อไปแตะสีน้ำตาล'),
        day_17: daySpec(17, 3, 'สลับจังหวะ',              'gamified',  'ภาพปรากฏเร็วและช้าแบบไม่เป็นจังหวะเดิม'),
        day_18: daySpec(18, 3, 'เปลี่ยนรายละเอียด',       'owltask',   'สิ่งที่เคยเป็น Go เปลี่ยนรายละเอียดเล็กน้อยจนกลายเป็น No-Go'),
        day_19: daySpec(19, 3, 'รวมสิ่งรบกวน',            'cogfun',    'มีภาพ เสียง และจังหวะที่แตกต่างกัน แต่ต้องเลือกเฉพาะเป้าหมาย'),
        day_20: daySpec(20, 3, 'ภารกิจหลายกฎ',            'all',       'สลับกฎระหว่างเล่น ต้องจำกฎปัจจุบันและหยุดใช้กฎเก่า'),
        day_21: daySpec(21, 3, 'Final Challenge',          'all',       'ผสมโจทย์ทั้ง 3 Levels ในลำดับที่ไม่คาดเดา')
    };

    // ===== ค่ารายวัน =====
    var DAYS = {

        // ---------------------------------------------------------
        // day_01 · ภารกิจแมวจับปลา  (ค่าเดิมจาก gonogo_day_config.js v1.12.0)
        // ---------------------------------------------------------
        day_01: {
            theme: 'cat_fish',

            // ===== TEXTS =====
            title: 'ภารกิจแมวจับปลา',
            subtitle: 'ฝึกหยุดก่อนรีบกด',

            instructionTitle: '🐟 กติกาง่าย ๆ',
            instructionSub: 'แตะเมื่อเห็นปลาสด ✋ ห้ามแตะเมื่อเห็นปลาเน่า ❌',
            goLabel: 'ปลาสด',
            goEmoji: '🐟',
            nogoLabel: 'ปลาเน่า',
            nogoEmoji: '☠️',

            // ===== BUTTON TEXTS =====
            startBreathingText: 'เริ่มหายใจ',
            skipBreathingText: 'ข้าม →',
            startGameText: 'เริ่มเล่น',
            tapButtonText: '🐾 แตะ!',
            viewReportText: '📊 ดูรายงาน',
            replayText: '🔄 เล่นอีกครั้ง',

            // ===== SUMMARY TEXTS =====
            summaryTitle: '🎉 เล่นจบแล้ว!',
            summaryDefaultMessage: 'เก่งมากที่ทำจนจบ!',
            summaryHighScore: '🌟🌟 เยี่ยมมาก! ทำได้ดีมาก!',
            summaryMidScore: '👍 ดีมาก! ฝึกอีกนิดจะเก่งขึ้น!',
            summaryLowScore: '💪 เก่งที่พยายาม! ลองใหม่อีกรอบ!',

            // ===== PARENT REPORT TEXTS =====
            reportTitle: 'ภารกิจแมวจับปลา: ฝึกหยุดก่อนรีบกด',
            reportStrengthFollowed: 'สามารถทำตามกติกาพื้นฐานของเกมได้',
            reportStrengthLearning: 'กำลังเริ่มเรียนรู้กติกาของเกม',
            reportNextStepImpulsive: 'ฝึกเว้นจังหวะก่อนกดในภาพหลอก',
            reportNextStepStop: 'ฝึกหยุดก่อนตอบสนองให้มั่นคงขึ้น',
            reportNextStepDefault: 'ชวนเล่นซ้ำแบบสั้น ๆ เพื่อฝึกการหยุดคิดก่อนกด',

            // ===== JADE (gonogo_jade_talk.js) =====
            jade: {
                intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
                explain: [
                    'เกมนี้ชื่อ ภารกิจแมวจับปลา เป็นเกมฝึกสมองให้ใจเย็น รู้จักรอก่อนลงมือทำ',
                    'ในเกม จะมีปลาโผล่ขึ้นมาทีละตัว ถ้าเป็นปลาสด ให้แตะที่ตัวปลาเพื่อให้แมวจับ',
                    'แต่ถ้าเป็นปลาเน่า ห้ามแตะนะ ให้รอเฉย ๆ',
                    'ดูให้ดีก่อนแตะ แล้วกดปุ่ม เริ่มเล่น ได้เลย สนุกนะ!'
                ]
            }
        },

        // ---------------------------------------------------------
        // day_02 · ภารกิจงูกินกบ
        // ---------------------------------------------------------
        day_02: {
            theme: 'snake_frog',

            // ===== TEXTS =====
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

            // ===== ข้อความระหว่างเล่น =====
            statusWatch: '👀 สังเกตกบให้ดี...',
            statusGo: '🐸 กบจริง! แตะที่ตัวกบเลย!',
            statusNogo: '☠️ กบหิน! ห้ามแตะ!',
            trialHit: '🐍 งูกินกบจริงได้แล้ว!',
            trialFalseAlarm: '🙀 โอ๊ะ! นั่นคือกบหิน',
            trialMiss: '⏰ หมดเวลา กบจริงหนีไปแล้ว',
            trialCorrectRejection: '👍 เก่งมาก! ไม่แตะกบหิน',

            // ===== BUTTON TEXTS =====
            startBreathingText: 'เริ่มหายใจ',
            skipBreathingText: 'ข้าม →',
            startGameText: 'เริ่มเล่น',
            tapButtonText: '🐍 แตะ!',
            exploreText: '🧭 กลับมาสำรวจ',
            viewReportText: '📊 ดูรายงาน',
            breathingText: '🧘 ฝึกหายใจ',
            replayText: '🔄 เล่นอีกครั้ง',

            // ===== SUMMARY TEXTS =====
            summaryTitle: 'เล่นจบแล้ว!',
            summaryDefaultMessage: 'เก่งมากที่ทำจนจบ!',
            summaryPerfect: 'เยี่ยมมาก! ได้คะแนนเต็ม!',   // 100%
            summaryHighScore: 'เก่งมาก!',                    // 76–99%
            summaryMidScore: 'เก่งขึ้นเรื่อย ๆ!',            // 51–75%
            summaryLowScore: 'ค่อย ๆ ฝึกไปด้วยกันนะ',        // 1–50%
            summaryZeroScore: 'ไม่เป็นไรนะ ลองใหม่อีกครั้งได้เลย',  // 0%
            statAccuracyLabel: 'ถูกต้อง',
            statGoLabel: 'จับกบจริง',
            statNogoLabel: 'ไม่จับกบหิน',
            // ชื่อตอนจบตามคะแนน: 100 = ดีที่สุด · 51–99 = ดี · 1–50 = ไม่ดี · 0 = แย่ที่สุด
            endingBest: 'ตอนจบที่ดีที่สุด',
            endingGood: 'ตอนจบที่ดี',
            endingBad: 'ตอนจบที่ไม่ดี',
            endingWorst: 'ตอนจบที่แย่ที่สุด',

            // ===== PARENT REPORT TEXTS =====
            reportTitle: 'ภารกิจงูกินกบ: ฝึกหยุดก่อนรีบกด',
            reportStrengthFollowed: 'สามารถทำตามกติกาพื้นฐานของเกมได้',
            reportStrengthLearning: 'กำลังเริ่มเรียนรู้กติกาของเกม',
            reportNextStepImpulsive: 'ฝึกเว้นจังหวะก่อนกดในภาพหลอก',
            reportNextStepStop: 'ฝึกหยุดก่อนตอบสนองให้มั่นคงขึ้น',
            reportNextStepDefault: 'ชวนเล่นซ้ำแบบสั้น ๆ เพื่อฝึกการหยุดคิดก่อนกด',

            // ===== JADE (gonogo_jade_talk.js) =====
            jade: {
                intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
                explain: [
                    'เกมนี้ชื่อ ภารกิจงูกินกบ เป็นเกมฝึกสมองให้ใจเย็น รู้จักรอก่อนลงมือทำ',
                    'ในเกม จะมีกบโผล่ขึ้นมาทีละตัว ถ้าเป็นกบจริง ให้แตะที่ตัวกบเพื่อให้งูจับกบกิน',
                    'แต่ถ้าเป็นกบหิน ห้ามแตะนะ ให้รอเฉย ๆ',
                    'ดูให้ดีก่อนแตะ แล้วกดปุ่ม เริ่มเล่น ได้เลย สนุกนะ!'
                ]
            }
        },

        // ---------------------------------------------------------
        // day_03 · ภารกิจนกฮูกจับงู  (theme: owl_snake)
        // ---------------------------------------------------------
        day_03: {
            theme: 'owl_snake',

            // ===== TEXTS =====
            title: 'ภารกิจนกฮูกจับงู',
            headerTitle: '🦉 ภารกิจนกฮูกจับงู',
            subtitle: 'รอสัญญาณ แล้วแตะงูจริง',

            instructionTitle: '🦉 กติกาง่าย ๆ',
            instructionSub: 'งูจริง: รอสัญญาณ 🔔 แล้วแตะ ✋ · งูเชือก: ห้ามแตะ ❌',
            goLabel: 'งูจริง',
            goDetail: '✅ แตะที่ตัวงู!',
            goEmoji: '🐍',
            nogoLabel: 'งูเชือก',
            nogoDetail: '❌ ห้ามแตะ!',
            nogoEmoji: '🪨',

            // ===== ข้อความระหว่างเล่น =====
            statusWatch: '👀 สังเกตงูให้ดี...',
            statusGo: '🐍 งูจริง! แตะที่ตัวงูเลย!',
            statusNogo: '🪨 งูเชือก! ห้ามแตะ!',
            trialHit: '🦉 นกฮูกจับงูจริงได้แล้ว!',
            trialFalseAlarm: '🙀 โอ๊ะ! นั่นคืองูเชือก',
            trialMiss: '⏰ หมดเวลา งูจริงเลื้อยหนีไปแล้ว',
            trialCorrectRejection: '👍 เก่งมาก! ไม่แตะงูเชือก',

            // ===== BUTTON TEXTS =====
            startBreathingText: 'เริ่มหายใจ',
            skipBreathingText: 'ข้าม →',
            startGameText: 'เริ่มเล่น',
            tapButtonText: '🦉 แตะ!',
            exploreText: '🧭 กลับมาสำรวจ',
            viewReportText: '📊 ดูรายงาน',
            breathingText: '🧘 ฝึกหายใจ',
            replayText: '🔄 เล่นอีกครั้ง',

            // ===== SUMMARY TEXTS =====
            summaryTitle: 'เล่นจบแล้ว!',
            summaryDefaultMessage: 'เก่งมากที่ทำจนจบ!',
            summaryPerfect: 'เยี่ยมมาก! ได้คะแนนเต็ม!',   // 100%
            summaryHighScore: 'เก่งมาก!',                    // 76–99%
            summaryMidScore: 'เก่งขึ้นเรื่อย ๆ!',            // 51–75%
            summaryLowScore: 'ค่อย ๆ ฝึกไปด้วยกันนะ',        // 1–50%
            summaryZeroScore: 'ไม่เป็นไรนะ ลองใหม่อีกครั้งได้เลย',  // 0%
            statAccuracyLabel: 'ถูกต้อง',
            statGoLabel: 'จับงูจริง',
            statNogoLabel: 'ไม่จับงูเชือก',
            // ชื่อตอนจบตามคะแนน: 100 = ดีที่สุด · 51–99 = ดี · 1–50 = ไม่ดี · 0 = แย่ที่สุด
            endingBest: 'ตอนจบที่ดีที่สุด',
            endingGood: 'ตอนจบที่ดี',
            endingBad: 'ตอนจบที่ไม่ดี',
            endingWorst: 'ตอนจบที่แย่ที่สุด',

            // ===== PARENT REPORT TEXTS =====
            reportTitle: 'ภารกิจนกฮูกจับงู: ฝึกหยุดก่อนรีบกด',
            reportStrengthFollowed: 'สามารถทำตามกติกาพื้นฐานของเกมได้',
            reportStrengthLearning: 'กำลังเริ่มเรียนรู้กติกาของเกม',
            reportNextStepImpulsive: 'ฝึกเว้นจังหวะก่อนกดในภาพหลอก',
            reportNextStepStop: 'ฝึกหยุดก่อนตอบสนองให้มั่นคงขึ้น',
            reportNextStepDefault: 'ชวนเล่นซ้ำแบบสั้น ๆ เพื่อฝึกการหยุดคิดก่อนกด',

            // ===== JADE (gonogo_jade_talk.js) =====
            jade: {
                intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
                explain: [
                    'เกมนี้ชื่อ ภารกิจนกฮูกจับงู เป็นเกมฝึกสมองให้ใจเย็น รู้จักรอก่อนลงมือทำ',
                    'ในเกม จะมีงูเลื้อยมาทีละตัว ถ้าเป็นงูจริง ให้รอจนมีเสียงกริ๊งและวงสีเหลือง แล้วค่อยแตะเพื่อให้นกฮูกจับงู',
                    'แต่ถ้าเป็นงูเชือก ถึงจะมีสัญญาณก็ห้ามแตะนะ ก่อนเล่นจริงเราจะซ้อมกันก่อน',
                    'ดูให้ดีก่อนแตะ แล้วกดปุ่ม เริ่มเล่น ได้เลย สนุกนะ!'
                ]
            }
        },

        // ---------------------------------------------------------
        // day_04 · ภารกิจช่วยน้องผึ้งหนีกบ (theme: bee_frog)
        // ---------------------------------------------------------
        day_04: {
            theme: 'bee_frog',

            // ===== TEXTS =====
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

            // ===== ข้อความระหว่างเล่น =====
            statusWatch: '👀 สังเกตกบให้ดี...',
            trialHit: '🐝 ผึ้งม้วนตัวหนีได้แล้ว!',
            trialFalseAlarm: '🙀 โอ๊ะ! กบหิน ผึ้งตกแล้ว',
            trialMiss: '⏰ แตะไม่ทัน! กบจริงหนีไปแล้ว',
            trialCorrectRejection: '👍 เก่งมาก! ไม่แตะตอนเจอกบหิน',

            // ===== BUTTON TEXTS =====
            startBreathingText: 'เริ่มหายใจ',
            skipBreathingText: 'ข้าม →',
            startGameText: 'เริ่มเล่น',
            tapButtonText: '🐝 แตะ!',
            exploreText: '🧭 กลับมาสำรวจ',
            viewReportText: '📊 ดูรายงาน',
            breathingText: '🧘 ฝึกหายใจ',
            replayText: '🔄 เล่นอีกครั้ง',

            // ===== SUMMARY TEXTS =====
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
            endingBest: 'ตอนจบที่ดีที่สุด',
            endingGood: 'ตอนจบที่ดี',
            endingBad: 'ตอนจบที่ไม่ดี',
            endingWorst: 'ตอนจบที่แย่ที่สุด',

            // ===== PARENT REPORT TEXTS =====
            reportTitle: 'ภารกิจช่วยน้องผึ้งหนีกบ: ฝึกรอก่อนแตะ',
            reportStrengthFollowed: 'สามารถทำตามกติกาพื้นฐานของเกมได้',
            reportStrengthLearning: 'กำลังเริ่มเรียนรู้กติกาของเกม',
            reportNextStepImpulsive: 'ฝึกเว้นจังหวะก่อนกดในภาพหลอก',
            reportNextStepStop: 'ฝึกหยุดก่อนตอบสนองให้มั่นคงขึ้น',
            reportNextStepDefault: 'ชวนเล่นซ้ำแบบสั้น ๆ เพื่อฝึกการหยุดคิดก่อนกด',

            // ===== JADE (mascot_talk.js) =====
            jade: {
                intro: 'สวัสดีจ้ะ! ฉันชื่อเจด วันนี้ฉันจะมาบอกวิธีเล่นเกมให้ฟังนะ',
                explain: [
                    'เกมนี้ชื่อ ภารกิจช่วยน้องผึ้งหนีกบ เป็นเกมฝึกรอก่อนลงมือทำ',
                    'รอให้กบโผล่พร้อมเสียง ถ้าเป็นกบจริง ให้แตะที่ผึ้ง ผึ้งจะม้วนตัวหนี',
                    'ถ้าเป็นกบหิน ห้ามแตะนะ ถ้าแตะ ผึ้งจะตก'
                ]
            }
        }

    };

    // ===== เลือกวันตามที่ runtime ประกาศไว้ =====
    var rt = window.GONOGO_RUNTIME || {};
    var dayId = rt.day_id || 'day_01';
    if (!DAYS[dayId]) {
        console.error('[DAY_CONFIG] ไม่พบ day_id "' + dayId + '" ใน DAYS (มี: ' + Object.keys(DAYS).join(', ') + ') → ใช้ day_01');
        dayId = 'day_01';
    }

    var cfg = Object.assign({}, COMMON, DAYS[dayId], { day_id: dayId });
    if (rt.theme) cfg.theme = rt.theme;       // runtime กำหนดชุดรูปเองได้ (ต้องมีใน gonogo_assets.js)

    // สเปคหลักสูตรของวันนี้ (v2.2.0) · อ่านอย่างเดียว · runtime เดิมยังไม่ใช้
    cfg.spec = DAY_SPEC[dayId] || null;
    cfg.level_spec = cfg.spec ? LEVEL_SPEC[cfg.spec.level] : null;

    window.GONOGO_DAYS = DAYS;
    window.GONOGO_SKILL_KEYS = SKILL_KEYS;
    window.GONOGO_SKILL_NAMES = SKILL_NAMES;
    window.GONOGO_LEVEL_SPEC = LEVEL_SPEC;
    window.GONOGO_DAY_SPEC = DAY_SPEC;
    window.getDaySpec = function (id) { return DAY_SPEC[id] || null; };
    window.DAY_CONFIG = cfg;
    console.log('[DAY_CONFIG] day_id=' + cfg.day_id + ' · theme=' + cfg.theme + (cfg.spec ? ' · level=' + cfg.spec.level + ' · skill=' + cfg.spec.primary_skill : ''));
})();
