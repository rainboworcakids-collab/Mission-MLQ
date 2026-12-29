/**
 * gonogo_report_mapper.js
 * แปลง trialLog → report payload
 * ใช้ส่งไปยัง parent_report_demo.html
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_report_mapper.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.15.0 · 2026-12-29 · impulsive_taps คิดเป็นสัดส่วน FA/No-Go >= 1/3 (เดิมนับ >= 2)
 * PREVIOUS VERSION : 1.13.0
 * CHANGES : 1.14.0 — รับ config ของวันโดยตรงสำหรับข้อความรายงานและ Mission Spec · validate payload ก่อนคืนค่า
 *                   · ปฏิเสธ trialLog ว่าง และตรวจชนิดตัวเลขของ summary fields
 *                   · completed_session คำนวณจากจำนวน trial จริงเทียบจำนวนที่ runtime ตั้ง
 *                   · ยกเลิกข้อความสำรองและ SKILL_NAME_FALLBACK: config/skill name หาย = error
 *                   · คง scoring=none และไม่สร้างระดับเก่ง/อ่อน
 *                   · ยังไม่ทดสอบ Browser/Tablet/Supabase จริง
 *            1.13.0 — เพิ่มบริบทภารกิจ + ข้อมูลดิบแยกตามทักษะ 5 ด้าน · ทดสอบด้วย Node กับ log จำลองเท่านั้น
 *                   · เพิ่ม payload.session_context: day_id, วันที่, Level, ชื่อ/รูปแบบโจทย์, ทักษะหลัก, secondary_skills, จำนวน trials (ที่บันทึกจริง / ที่ runtime ตั้ง / ที่สเปคกำหนด)
 *                     อ่านจาก window.getDaySpec(day_id) (gonogo_day_config.js ≥ 2.2.0) · ไม่มีสเปค = ค่าเป็น null ไม่เดา · secondary_skills และ trials วัน 8–21 เป็น null ตามสเปค
 *                   · เพิ่ม payload.skill_raw: ตัวนับดิบรายทักษะ (stopsignal, gongonogo, gamified, owltask, cogfun) · scoring = 'none' · ไม่สร้างคะแนนทักษะ ไม่สร้างระดับเก่ง/อ่อน · ไม่ใช้ overall_accuracy แทนทักษะใด
 *                   · gamified (ควบคุมกายภาพ): ตรวจว่า log มีข้อมูลแตะซ้ำ / แตะนอกเป้า / เวลาสัญญาณรอ จริงหรือไม่ · log ของ runtime day 1–3 ยังไม่มี → status = 'insufficient_data' (ไม่มีข้อมูลเพียงพอ)
 *                   · owltask (ตรวจจับรายละเอียด): นับเฉพาะ trial ที่ log ติดธง detail_trial === true · ยังไม่มีธงนี้ใน runtime ใดเลย → 'no_data'
 *                   · ฟิลด์เสริมที่ log รุ่นถัดไปส่งได้ (ไม่บังคับ): extra_taps, off_target_taps, signal_onset_ms, similar_image, detail_trial · ไม่มีฟิลด์ = ถือว่าไม่มีข้อมูล
 *                   · ค่าเริ่มต้น: ข้อมูลใหม่อยู่ใน payload (เก็บในเครื่องผ่าน SessionStore.save) แต่ "ไม่ส่งเข้า summary ที่ไปฐานข้อมูล" เพื่อไม่เปลี่ยนสิ่งที่ส่งเข้า RPC save_child_play_result
 *                     เปิดส่งเข้า summary ได้ด้วย window.GONOGO_RUNTIME.report_extra_in_summary = true (ต้องยืนยันก่อนว่า RPC/ตาราง play_results รับคีย์ใหม่ใน summary ได้)
 *                   · ไม่แก้: calculateSummary, deriveBehaviorFlags, generateParentText, validatePayload (โค้ดเดิมทุกบรรทัด) · ฟิลด์เดิมของ payload ครบ ลำดับเดิม
 *                   · ความเข้ากัน: runtime day 1–3 ทำงานเหมือนเดิมโดยไม่ต้องแก้ · ถ้า gonogo_day_config.js เป็นรุ่นเก่า (ไม่มี getDaySpec) ฟิลด์สเปคเป็น null
 *                   · ถ้าต้องการให้เบราว์เซอร์โหลดรุ่นนี้ ต้องเปลี่ยน ?v=1.12.0 เป็น ?v=1.13.0 ใน runtime (ยังไม่ได้แก้ runtime)
 *            1.12.0 — HISTORY UNVERIFIED (ไฟล์ก่อนหน้าไม่มี header/ประวัติ · เลขนี้อนุมานจาก ?v= ที่ runtime เรียก ไม่ใช่จากประวัติในไฟล์)
 */

/**
 * แปลง trial log เป็น report payload
 * @param {Array} trialLog - array ของ trial records
 * @param {Object} config - DAY_CONFIG
 * @returns {Object} report payload
 */
function mapToReportPayload(trialLog, config, options) {
    if (!Array.isArray(trialLog) || trialLog.length === 0) throw new Error('[ReportMapper] trialLog ต้องเป็น Array ที่มีอย่างน้อย 1 trial');
    if (!config || typeof config !== 'object') throw new Error('[ReportMapper] ไม่พบ config ของวัน');
    if (typeof config.day_id !== 'string' || !config.day_id) throw new Error('[ReportMapper] config.day_id หาย');
    if (typeof config.theme !== 'string' || !config.theme) throw new Error('[ReportMapper] config.theme หาย');

    const strict = !!(options && options.strict === true);
    if (strict && (!config.spec || config.spec.day_id !== config.day_id)) {
        throw new Error('[ReportMapper] Mission Spec ของวันไม่ครบหรือไม่ตรง day_id');
    }
    if (strict && (!Number.isInteger(config.totalTrials) || config.totalTrials < 1)) {
        throw new Error('[ReportMapper] config.totalTrials ต้องเป็นจำนวนเต็มบวก');
    }

    const summary = calculateSummary(trialLog);
    const flags = deriveBehaviorFlags(summary, config.totalTrials);
    const parentFriendly = generateParentText(summary, flags, config, strict);

    // Mission Spec ที่ส่งมากับ config มีลำดับความสำคัญสูงสุด; runtime เก่ายังอ่าน getDaySpec ได้
    const sessionContext = buildSessionContext(trialLog, config);
    const skillRaw = buildSkillRaw(trialLog, sessionContext);

    // [1.13.0] ปิดไว้เป็นค่าเริ่มต้น: ไม่เปลี่ยนสิ่งที่ SessionStore ส่งเข้า DB (ส่งเฉพาะ summary / behavior_flags / parent_friendly_summary)
    const runtimeCfg = (typeof window !== 'undefined' && window.GONOGO_RUNTIME) || {};
    if (runtimeCfg.report_extra_in_summary === true) {
        summary.session_context = sessionContext;
        summary.skill_raw = skillRaw;
    }

    const payload = {
        course_id: 'course_a',
        day_id: config.day_id,
        game_id: `gonogo_${config.theme}`,
        generated_at: new Date().toISOString(),

        summary: summary,
        behavior_flags: flags,
        parent_friendly_summary: parentFriendly,
        session_context: sessionContext,
        skill_raw: skillRaw,
        trial_log: trialLog // ใช้ในกรณี debug หรือ analytics เพิ่มเติม
    };
    validatePayload(payload);
    return payload;
}

/**
 * คำนวณ metrics จาก trial log
 */
function calculateSummary(log) {
    if (!log || log.length === 0) {
        return {
            total_trials: 0,
            go_trials: 0,
            nogo_trials: 0,
            hits: 0,
            misses: 0,
            correct_rejections: 0,
            false_alarms: 0,
            go_accuracy: 0,
            nogo_accuracy: 0,
            overall_accuracy: 0,
            avg_reaction_ms: null
        };
    }

    const total = log.length;
    const goTrials = log.filter(t => t.stimulus_type === 'go');
    const nogoTrials = log.filter(t => t.stimulus_type === 'nogo');

    const hits = goTrials.filter(t => t.outcome === 'hit').length;
    const misses = goTrials.filter(t => t.outcome === 'miss').length;
    const correctRejections = nogoTrials.filter(t => t.outcome === 'correct_rejection').length;
    const falseAlarms = nogoTrials.filter(t => t.outcome === 'false_alarm').length;

    const reactionTimes = log
        .filter(t => t.response_time_ms !== null && t.response_time_ms !== undefined)
        .map(t => t.response_time_ms);

    const avgRT = reactionTimes.length > 0
        ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
        : null;

    return {
        total_trials: total,
        go_trials: goTrials.length,
        nogo_trials: nogoTrials.length,
        hits: hits,
        misses: misses,
        correct_rejections: correctRejections,
        false_alarms: falseAlarms,
        go_accuracy: goTrials.length > 0 ? hits / goTrials.length : 0,
        nogo_accuracy: nogoTrials.length > 0 ? correctRejections / nogoTrials.length : 0,
        overall_accuracy: total > 0 ? (hits + correctRejections) / total : 0,
        avg_reaction_ms: avgRT
    };
}

/**
 * สร้าง behavior flags จาก summary
 */
function deriveBehaviorFlags(summary, expectedTrials) {
    const {
        go_accuracy,
        nogo_accuracy,
        overall_accuracy,
        false_alarms,
        misses
    } = summary;

    // ถ้าไม่มีข้อมูล
    if (summary.total_trials === 0) {
        return {
            followed_rule: false,
            impulsive_taps: false,
            needs_stop_practice: false,
            completed_session: false
        };
    }

    return {
        // ติดตามกติกาได้ไหม (โดยรวม 60% ขึ้นไป)
        followed_rule: overall_accuracy >= 0.60,

        // มีการรีบกดหรือไม่ (แตะ No-Go ตั้งแต่ 1 ใน 3)
        impulsive_taps: summary.nogo_trials > 0 && false_alarms / summary.nogo_trials >= 1 / 3,

        // ต้องฝึกหยุดเพิ่มไหม (nogo accuracy < 50%)
        needs_stop_practice: nogo_accuracy < 0.50,

        // เล่นครบทุก trial ตามจำนวนที่ runtime ตั้งหรือไม่
        completed_session: Number.isInteger(expectedTrials) && expectedTrials > 0 && summary.total_trials === expectedTrials
    };
}

/**
 * สร้างข้อความสำหรับ parent report
 */
function generateParentText(summary, flags, config, strict) {
    const w = _win();
    let cfg = config || w.DAY_CONFIG;
    if (!cfg) throw new Error('[ReportMapper] ไม่พบ config สำหรับข้อความรายงาน');

    const required = [
        'reportStrengthFollowed', 'reportStrengthLearning',
        'reportNextStepImpulsive', 'reportNextStepStop', 'reportNextStepDefault'
    ];
    let missing = required.filter(key => typeof cfg[key] !== 'string' || !cfg[key].trim());
    if (missing.length) {
        if (strict) throw new Error('[ReportMapper] ข้อความรายงานขาด: ' + missing.join(', '));
        const globalCfg = w.DAY_CONFIG;
        if (!globalCfg) throw new Error('[ReportMapper] ไม่พบ DAY_CONFIG สำหรับข้อความรายงาน');
        const stillMissing = missing.filter(key => typeof globalCfg[key] !== 'string' || !globalCfg[key].trim());
        if (stillMissing.length) throw new Error('[ReportMapper] ข้อความรายงานขาด: ' + stillMissing.join(', '));
        cfg = Object.assign({}, globalCfg, cfg);
        missing = required.filter(key => typeof cfg[key] !== 'string' || !cfg[key].trim());
        if (missing.length) throw new Error('[ReportMapper] ข้อความรายงานขาด: ' + missing.join(', '));
    }

    let strength;
    if (flags.followed_rule) strength = cfg.reportStrengthFollowed;
    else strength = cfg.reportStrengthLearning;

    let nextStep;
    if (flags.impulsive_taps) nextStep = cfg.reportNextStepImpulsive;
    else if (flags.needs_stop_practice) nextStep = cfg.reportNextStepStop;
    else nextStep = cfg.reportNextStepDefault;

    return {
        headline: 'วันนี้น้องเริ่มฝึกการหยุดคิดก่อนแตะ',
        strength: strength,
        next_step: nextStep
    };
}

/**
 * ตรวจสอบความสมบูรณ์ของ payload
 * @throws {Error} ถ้า payload ไม่สมบูรณ์
 */
function validatePayload(payload) {
    const required = ['course_id', 'day_id', 'game_id', 'generated_at', 'summary', 'behavior_flags', 'parent_friendly_summary'];
    const missing = required.filter(field => !payload[field]);

    if (missing.length > 0) {
        throw new Error(`[ReportMapper] Payload ขาดข้อมูล: ${missing.join(', ')}`);
    }

    const summaryRequired = ['total_trials', 'hits', 'misses', 'correct_rejections', 'false_alarms'];
    const summaryMissing = summaryRequired.filter(field => payload.summary[field] === undefined);
    if (summaryMissing.length > 0) {
        throw new Error(`[ReportMapper] Summary ขาดข้อมูล: ${summaryMissing.join(', ')}`);
    }
    const summaryInvalid = summaryRequired.filter(field => typeof payload.summary[field] !== 'number' || !Number.isFinite(payload.summary[field]));
    if (summaryInvalid.length > 0) {
        throw new Error(`[ReportMapper] Summary ไม่ใช่ตัวเลขที่ถูกต้อง: ${summaryInvalid.join(', ')}`);
    }

    return true;
}

// =====================================================================
// [1.13.0] บริบทภารกิจ + ข้อมูลดิบรายทักษะ
// หลักการ: เก็บ "ตัวนับดิบ" เท่านั้น · ไม่มีคะแนนทักษะ · ไม่มีระดับเก่ง/อ่อน · ไม่ใช้ overall_accuracy แทนทักษะใด
// ฟิลด์ที่ไม่มีใน log = null + ระบุใน missing (ไม่เดา ไม่เติมค่า 0)
// =====================================================================

const SKILL_ORDER = ['stopsignal', 'gongonogo', 'gamified', 'owltask', 'cogfun'];
const STATUS_TEXT_TH = {
    data_available: 'มีข้อมูล',
    partial: 'มีข้อมูลบางส่วน',
    insufficient_data: 'ไม่มีข้อมูลเพียงพอ',
    no_data: 'ไม่มีข้อมูลในภารกิจนี้'
};

function _win() {
    return (typeof window !== 'undefined') ? window : {};
}

function _numOrNull(v) {
    return (typeof v === 'number' && isFinite(v)) ? v : null;
}

function _stimType(t) {
    return t.stimulus_type || t.stimulusType || t.type || null;
}

function _rt(t) {
    if (t.responded === false) return null;
    const v = _numOrNull(t.response_time_ms);
    if (v !== null) return v;
    const r = _numOrNull(t.rt);
    if (r !== null) return r;
    return _numOrNull(t.reaction_time_ms);
}

// ทุก trial ใน log ต้องมีฟิลด์นี้เป็นตัวเลข จึงถือว่า "มีข้อมูล"
function _everyNumeric(log, field) {
    return log.length > 0 && log.every(t => typeof t[field] === 'number' && isFinite(t[field]));
}

function _sum(log, field) {
    return log.reduce((a, t) => a + t[field], 0);
}

function _tally(entries) {
    const t = {
        trials: entries.length,
        go_trials: 0,
        nogo_trials: 0,
        hits: 0,
        misses: 0,
        correct_rejections: 0,
        false_alarms: 0
    };
    entries.forEach(e => {
        const ty = _stimType(e);
        if (ty === 'go') t.go_trials++;
        else if (ty === 'nogo') t.nogo_trials++;
        if (e.outcome === 'hit') t.hits++;
        else if (e.outcome === 'miss') t.misses++;
        else if (e.outcome === 'correct_rejection') t.correct_rejections++;
        else if (e.outcome === 'false_alarm') t.false_alarms++;
    });
    return t;
}

/**
 * บริบทของรอบนี้: วัน / Level / รูปแบบโจทย์ / จำนวน trials
 * ค่าที่สเปคไม่กำหนดเป็น null (ไม่เดา)
 */
function buildSessionContext(log, config) {
    const cfg = config || {};
    const w = _win();
    const dayId = cfg.day_id || null;

    let spec = cfg.spec || null;
    if (!spec) {
        try {
            if (dayId && typeof w.getDaySpec === 'function') spec = w.getDaySpec(dayId) || null;
        } catch (e) { spec = null; }
    }

    let levelSpec = null;
    try {
        if (spec && w.GONOGO_LEVEL_SPEC) levelSpec = w.GONOGO_LEVEL_SPEC[spec.level] || null;
    } catch (e) { levelSpec = null; }

    const level = spec ? spec.level : _numOrNull(cfg.level);
    const entries = Array.isArray(log) ? log : [];
    const configured = _numOrNull(cfg.totalTrials);
    const specTrials = spec ? _numOrNull(spec.totalTrials) : null;

    const notes = [];
    if (!spec) notes.push('ไม่พบสเปควันนี้ใน gonogo_day_config.js (ต้อง ≥ 2.2.0) → ฟิลด์สเปคเป็น null');
    if (spec && cfg.level != null && spec.level !== cfg.level) {
        notes.push('Level ใน runtime (' + cfg.level + ') ไม่ตรงกับสเปค (' + spec.level + ')');
    }
    if (specTrials !== null && configured !== null && specTrials !== configured) {
        notes.push('จำนวน trials ที่ runtime ตั้ง (' + configured + ') ไม่ตรงกับสเปค (' + specTrials + ')');
    }
    if (configured !== null && configured !== entries.length) {
        notes.push('จำนวน trials ที่บันทึกจริง (' + entries.length + ') ไม่เท่ากับที่ runtime ตั้ง (' + configured + ')');
    }

    return {
        raw_schema_version: '1.0',
        day_id: dayId,
        day: spec ? spec.day : null,
        theme: cfg.theme || null,
        lesson: _numOrNull(cfg.lesson),
        level: level,
        level_source: spec ? 'spec' : (_numOrNull(cfg.level) !== null ? 'runtime_config' : null),
        level_key: spec ? (spec.level_key || (levelSpec ? levelSpec.key : null)) : null,
        level_name: spec ? (spec.level_name || (levelSpec ? levelSpec.name : null)) : null,
        task_title: spec ? spec.title : null,
        task_description: spec ? spec.task : null,
        primary_skill: spec ? spec.primary_skill : null,
        secondary_skills: spec ? (spec.secondary_skills === undefined ? null : spec.secondary_skills) : null,
        trials_logged: entries.length,
        trials_configured: configured,
        trials_spec: specTrials,
        go_trials_configured: _numOrNull(cfg.goCount),
        nogo_trials_configured: _numOrNull(cfg.nogoCount),
        stimulus_ms_configured: _numOrNull(cfg.stimulusMs),
        spec_found: !!spec,
        consistency_notes: notes
    };
}

function _skillName(key) {
    const names = _win().GONOGO_SKILL_NAMES;
    if (!names || typeof names[key] !== 'string' || !names[key].trim()) {
        throw new Error('[ReportMapper] ไม่พบชื่อทักษะที่จำเป็น: ' + key);
    }
    return names[key];
}

function _skillEntry(key, trained, status, data, missing) {
    return {
        key: key,
        name: _skillName(key),
        trained_by_task: trained,       // true/false = ทักษะนี้เป็นเป้าหมายของโจทย์วันนี้ · null = ไม่ทราบสเปควันนี้
        status: status,                 // data_available | partial | insufficient_data | no_data
        status_text_th: STATUS_TEXT_TH[status],
        data: data,                     // ตัวนับดิบเท่านั้น
        missing: missing                // ข้อมูลที่สเปคต้องการแต่ log ยังไม่มี
    };
}

/**
 * ข้อมูลดิบรายทักษะ (ไม่มีคะแนน ไม่มีระดับเก่ง/อ่อน)
 */
function buildSkillRaw(log, context) {
    const entries = Array.isArray(log) ? log : [];
    const primary = context ? context.primary_skill : null;
    const trainedBy = function (key) {
        if (primary === null || primary === undefined) return null;
        return primary === 'all' || primary === key;
    };
    const all = _tally(entries);
    const skills = {};

    // 1. stopsignal — ยับยั้งชั่งใจ: False Alarm ใน No-Go
    const faRts = entries
        .filter(t => _stimType(t) === 'nogo' && t.outcome === 'false_alarm')
        .map(_rt)
        .filter(v => v !== null);
    skills.stopsignal = _skillEntry('stopsignal', trainedBy('stopsignal'),
        all.nogo_trials > 0 ? 'data_available' : 'no_data',
        {
            nogo_trials: all.nogo_trials,
            false_alarms: all.false_alarms,
            correct_rejections: all.correct_rejections,
            false_alarm_response_times_ms: faRts
        },
        []);

    // 2. gongonogo — คัดกรองสายตา: แยก Go/No-Go + ภาพคล้ายกัน
    const similar = entries.filter(t => t.similar_image === true);
    const similarTally = _tally(similar);
    skills.gongonogo = _skillEntry('gongonogo', trainedBy('gongonogo'),
        all.trials === 0 ? 'no_data' : (similar.length > 0 ? 'data_available' : 'partial'),
        {
            go_trials: all.go_trials,
            nogo_trials: all.nogo_trials,
            hits: all.hits,
            misses: all.misses,
            correct_rejections: all.correct_rejections,
            false_alarms: all.false_alarms,
            similar_image_trials: similar.length > 0 ? similarTally : null
        },
        similar.length > 0 ? [] : ['similar_image_trials']);

    // 3. gamified — ควบคุมกายภาพ: การแตะผิด / แตะซ้ำ / จังหวะการตอบสนอง
    const trainedG = trainedBy('gamified');
    const hasRepeat = _everyNumeric(entries, 'extra_taps');
    const hasOffTarget = _everyNumeric(entries, 'off_target_taps');
    const hasSignal = _everyNumeric(entries, 'signal_onset_ms');
    const tapRts = entries.map(_rt).filter(v => v !== null);
    const gMissing = [];
    if (!hasRepeat) gMissing.push('repeated_taps');
    if (!hasOffTarget) gMissing.push('off_target_taps');
    if (trainedG === true && !hasSignal) gMissing.push('wait_signal_timing');
    skills.gamified = _skillEntry('gamified', trainedG,
        entries.length === 0 ? 'no_data' : (gMissing.length === 0 ? 'data_available' : 'insufficient_data'),
        {
            tapped_trials: entries.filter(t => t.responded !== false && t.outcome && (t.outcome === 'hit' || t.outcome === 'false_alarm')).length,
            wrong_taps_on_nogo: all.false_alarms,          // แตะ No-Go (มี) — ใช้ร่วมกับ stopsignal ไม่ใช่การแตะพลาดตำแหน่ง
            repeated_taps: hasRepeat ? _sum(entries, 'extra_taps') : null,
            off_target_taps: hasOffTarget ? _sum(entries, 'off_target_taps') : null,
            response_times_ms: tapRts,                      // เวลาตอบเฉพาะ trial ที่แตะ (มี) · ยังไม่มีเวลาเริ่มสัญญาณรอ
            wait_signal_onset_ms: hasSignal ? entries.map(t => t.signal_onset_ms) : null
        },
        gMissing);

    // 4. owltask — ตรวจจับรายละเอียด: เฉพาะ trial ที่ log ติดธง detail_trial
    const detail = entries.filter(t => t.detail_trial === true);
    skills.owltask = _skillEntry('owltask', trainedBy('owltask'),
        detail.length > 0 ? 'data_available' : 'no_data',
        { detail_trials: detail.length > 0 ? _tally(detail) : null },
        detail.length > 0 ? [] : ['detail_trial_flag']);

    // 5. cogfun — สมาธิจดจ่อ: Missed Go + เทียบครึ่งแรก/ครึ่งหลัง (ตามลำดับ trial)
    const splitAt = Math.floor(entries.length / 2);
    skills.cogfun = _skillEntry('cogfun', trainedBy('cogfun'),
        entries.length >= 2 ? 'data_available' : 'no_data',
        {
            missed_go: all.misses,
            split_at_trial: splitAt,
            first_half: entries.length >= 2 ? _tally(entries.slice(0, splitAt)) : null,
            second_half: entries.length >= 2 ? _tally(entries.slice(splitAt)) : null
        },
        []);

    return {
        scoring: 'none',
        note_th: 'ข้อมูลดิบแยกตามทักษะ ยังไม่มีเกณฑ์คะแนนหรือระดับ · ห้ามใช้ความแม่นยำรวมแทนทักษะใดทักษะหนึ่ง',
        order: SKILL_ORDER,
        skills: skills
    };
}

// ===== EXPORT =====
console.log('[ReportMapper] พร้อมทำงาน v1.15.0');