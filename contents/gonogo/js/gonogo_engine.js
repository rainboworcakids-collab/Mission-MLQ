/**
 * FILE    : mlq-create/contents/gonogo/js/gonogo_engine.js  
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.5.0 · 2026-12-29 · แบ่ง main เป็น Block + พักระหว่าง Block · จัดลำดับไม่ได้ = error
 * CHANGES : 1.4.4 · 
 *           1.4.3 · bundle GONOGO_CONFIG_COMMON + GONOGO_SD ไว้้ไม่ใช้ goongo_config_common.js
 *           1.4.2 · HOTFIX syntax error — GONOGO_SD: '</span>' (เพิ่ม quote ปิดที่หายไป)
 *                   · แก้ error message ตอน double load: บอก GONOGO_CONFIG_COMMON (ไม่ใช่ config_common.js)
 *                   · cleanup comment ซ้ำ (PacedGoNoGo Engine Core Class 2 ชุด)
 *                   · bump version เพื่อ bust cache (1.4.1 เคย deploy พร้อม syntax error)
 *           1.4.1 · เพิ่ม GONOGO_SD (shared UI helper สำหรับ <span class="sd ...">)
 *                   · ใช้ร่วม Day 1 + Day 2 · ห้ามประกาศ sd ซ้ำใน runtime
 *           1.4.0 · ยุบรวม gonogo_config_common.js เข้ามาไว้ด้านบนสุดเป็นหนึ่งเดียว
 *                   · กำหนดค่าสัญญาร่วมและชื่อทักษะกลางใน window.GONOGO_CONFIG_COMMON
 *                   · โหลดไฟล์นี้ก่อนไฟล์ Config รายวัน (day?_config.js) ได้ทันที
 *
 *  */
(function (w) {
  'use strict';

  /* ============================================================ */
  /* 📦 GONOGO_CONFIG_COMMON — shared constants                   */
  /* ============================================================ */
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
  w.GONOGO_SD = function (cls, text) {
    return '<span class="sd ' + (cls || '') + '">' + text + '</span>';
  };

  /* ============================================================ */
  /* 🎮 PacedGoNoGo Engine Core Class                             */
  /* ============================================================ */
  function now() { return performance.now(); }

  class PacedGoNoGo {
    constructor(config, assets, pace) {
      this.config = config;
      this.pace = pace;
      const pool = PacedGoNoGo.imagePool(config, assets);
      this.trials = PacedGoNoGo.buildTrials(config, pool, pace);
      /* practice: Go ทั้งหมดก่อน แล้วจึง No-Go (ตาม D1) */
      this.practiceTrials = [];
      const p = pace.practice || { go: 0, nogo: 0 };
      for (let i = 0; i < p.go; i++) this.practiceTrials.push(PacedGoNoGo.make(pool, 'go', i));
      for (let i = 0; i < p.nogo; i++) this.practiceTrials.push(PacedGoNoGo.make(pool, 'nogo', i));
      this.list = this.trials;
      this.blockType = 'main';
      this.currentIndex = -1;
      this.isRunning = false;
      this.state = 'idle'; // idle | waiting | reacting | gap | between | done
      this.trialLog = [];
      this.practiceLog = [];
      this._record_ = null;
      this._timer = null;
      this._safety = null;
      this._sessionStart = 0;
      this._stimulusAt = 0;
      this._signalAt = null;
      this.onTrialStart = this.onStimulusShow = this.onSignal = this.onResponse = null;
      this.onTrialEnd = this.onGap = this.onPracticeEnd = this.onComplete = null;
      PacedGoNoGo.preload(pool);
    }

    static shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    static imagePool(config, assets) {
      if (!config || typeof config.theme !== 'string' || !config.theme.trim()) {
        throw new Error('[PacedGoNoGo] config.theme หายหรือไม่ถูกต้อง');
      }
      const set = assets && assets[config.theme];
      if (!set || !Array.isArray(set.go) || !Array.isArray(set.nogo)) {
        throw new Error('[PacedGoNoGo] ไม่พบรายการ assets ของธีม "' + config.theme + '"');
      }
      const go = set.go;
      const nogo = set.nogo;
      const invalidGo = go.some(src => typeof src !== 'string' || !src.trim());
      const invalidNoGo = nogo.some(src => typeof src !== 'string' || !src.trim());
      if (!go.length || !nogo.length || invalidGo || invalidNoGo) {
        throw new Error('[PacedGoNoGo] รายการรูป Go/No-Go ของธีม "' + config.theme + '" ว่างหรือมี path ไม่ถูกต้อง');
      }
      return { go: go.slice(), nogo: nogo.slice() };
    }

    static preload(pool) {
      if (typeof Image === 'undefined') return;
      pool.go.concat(pool.nogo).forEach(function (src) { const im = new Image(); im.src = src; });
    }

    static make(pool, type, i) {
      return { stimulusType: type, type: type, stimulus: pool[type][i % pool[type].length], goRunLength: null };
    }

    static buildTrials(config, pool, pace) {
      /* runtime รุ่นเดิม (Day 2–5) ไม่ส่ง blocks = 1 Block · ลบเมื่อย้ายครบทุกวัน */
      const b = pace && pace.blocks !== undefined ? pace.blocks : 1;
      if (!Number.isInteger(b) || b < 1 || config.goCount % b || config.nogoCount % b) {
        throw new Error('[PacedGoNoGo] pace.blocks ไม่ถูกต้อง หรือแบ่ง Go/No-Go ไม่ลงตัว');
      }
      const per = Object.assign({}, config, {
        goCount: config.goCount / b, nogoCount: config.nogoCount / b,
        totalTrials: (config.goCount + config.nogoCount) / b
      });
      let all = [];
      for (let k = 0; k < b; k++) {
        const list = PacedGoNoGo.buildBlock(per, pool, pace);
        list.forEach(function (t) { t.block_index = k + 1; });
        all = all.concat(list);
      }
      return all;
    }

    static buildBlock(config, pool, pace) {
      const goN = config && config.goCount;
      const nogoN = config && config.nogoCount;
      if (!Number.isInteger(goN) || goN < 1 || !Number.isInteger(nogoN) || nogoN < 1) {
        throw new Error('[PacedGoNoGo] goCount/nogoCount ต้องเป็นจำนวนเต็มบวก');
      }
      if (Number.isInteger(config.totalTrials) && goN + nogoN !== config.totalTrials) {
        throw new Error('[PacedGoNoGo] goCount + nogoCount ไม่ตรง totalTrials');
      }
      if (!pace || !Number.isFinite(pace.stimulusMs) || pace.stimulusMs <= 0 || !Number.isFinite(pace.maxReactionMs) || pace.maxReactionMs <= 0) {
        throw new Error('[PacedGoNoGo] pace.stimulusMs/maxReactionMs ไม่ถูกต้อง');
      }
      const goList = [], nogoList = [];
      for (let i = 0; i < goN; i++) goList.push(PacedGoNoGo.make(pool, 'go', i));
      for (let i = 0; i < nogoN; i++) nogoList.push(PacedGoNoGo.make(pool, 'nogo', i));

      if (pace.goRun && pace.goRun.mode === 'mixed') {
        const all = goList.concat(nogoList);
        for (let k = 0; k < 2000; k++) {
          const a = PacedGoNoGo.shuffle(all);
          let same = 0;
          const ok = a[0].type === 'go' && a.every(function (t, i) {
          same = i && t.type === a[i - 1].type ? same + 1 : 1;
          return same <= pace.goRun.max;
        });
        if (!ok) continue;
        let g = 0;
        a.forEach(function (t) {
          if (t.type === 'go') g++;
          else { t.goRunLength = g; g = 0; }
        });
        return a;
    }
      throw new Error('จัดลำดับแบบ mixed ไม่ได้');
    }

      if (pace.goRun) {
        /* No-Go ทุกตัวมี Go นำหน้า min–max ตัว · Go ท้ายชุดไม่เกิน max */
        const min = pace.goRun.min, max = pace.goRun.max;
        for (let k = 0; k < 2000; k++) {
          const runs = nogoList.map(function () { return min + Math.floor(Math.random() * (max - min + 1)); });
          const tail = goN - runs.reduce(function (a, b) { return a + b; }, 0);
          if (tail < 0 || tail > max) continue;
          const gos = PacedGoNoGo.shuffle(goList), nos = PacedGoNoGo.shuffle(nogoList), out = [];
          runs.forEach(function (n, i) {
            for (let j = 0; j < n; j++) out.push(gos.shift());
            out.push(Object.assign(nos[i], { goRunLength: n }));
          });
          return out.concat(gos);
        }
        throw new Error('จัดลำดับ Go-run ตามจำนวนข้อนี้ไม่ได้');
      }

      /* กติกาเดิม: ข้อแรกเป็น Go · No-Go ไม่ติดกัน · Go ติดกันไม่เกิน 5 */
      const ok = function (a) {
        if (a[0].type !== 'go') return false;
        let run = 0;
        for (let i = 0; i < a.length; i++) {
          if (a[i].type === 'nogo' && i > 0 && a[i - 1].type === 'nogo') return false;
          run = a[i].type === 'go' ? run + 1 : 0;
          if (run > 5) return false;
        }
        return true;
      };
      const list = goList.concat(nogoList);
      let best = PacedGoNoGo.shuffle(list);
      for (let k = 0; k < 5000 && !ok(best); k++) best = PacedGoNoGo.shuffle(list);
      if (!ok(best)) throw new Error('จัดลำดับ Go/No-Go ตามกติกาไม่ได้');
      return best;
    }

    start() {
      this.isRunning = true;
      this.trialLog = [];
      this.practiceLog = [];
      this._sessionStart = now();
      this._begin(this.practiceTrials.length ? 'practice' : 'main');
    }

    startMain() {
      if (!this.isRunning || this.state !== 'between') return;
      this._begin('main');
    }

    _begin(blockType) {
      this.blockType = blockType;
      this.list = blockType === 'practice' ? this.practiceTrials : this.trials;
      this.currentIndex = -1;
      this._resumedAt = null;
      this._next();
    }

    resumeBlock() {
      if (!this.isRunning || this.state !== 'break') return;
      this._resumedAt = this.currentIndex;
      this.currentIndex--;
      this._next();
    }

    stop() {
      this.isRunning = false;
      this.state = 'idle';
      clearTimeout(this._timeoutTimer);
      clearTimeout(this._timer);
      clearTimeout(this._safety);
    }

    _next() {
      if (!this.isRunning) return;
      this.currentIndex++;
      if (this.currentIndex >= this.list.length) {
        if (this.blockType === 'practice') {
          this.state = 'between';
          this._record_ = null;
          if (this.onPracticeEnd) this.onPracticeEnd();
        } else {
          this._finish();
        }
        return;
      }
      const trial = this.list[this.currentIndex];
      const prev = this.list[this.currentIndex - 1];
      if (prev && prev.block_index !== trial.block_index && this._resumedAt !== this.currentIndex) {
        this.state = 'break';
        this._record_ = null;
        this.onBlockBreak(prev.block_index, this.pace.blocks);
        return;
      }
      this.state = 'waiting';
      this._record_ = null;
      this._pendingExtra = 0;
      this._pendingOff = 0;
      this._signalAt = null;
      if (this.onTrialStart) this.onTrialStart(this.currentIndex, this.list.length, trial);
      if (this.onStimulusShow) this.onStimulusShow(trial.type);
      this._stimulusAt = now();
      clearTimeout(this._timer);
      if (this.pace.signalDelayMs != null) {
        this._timer = setTimeout(() => this._signal(), this.pace.signalDelayMs);
      } else {
        this._timeoutTimer = setTimeout(() => this._timeout(), this.pace.stimulusMs);
      }
    }

    _signal() {
      if (!this.isRunning || this.state !== 'waiting') return;
      this._signalAt = now();
      if (this.onSignal) this.onSignal(this.list[this.currentIndex].type);
      this._timeoutTimer = setTimeout(() => this._timeout(), this.pace.stimulusMs);
    }

    /* แตะที่ตัวสิ่งเร้า */
    handleTap() {
      if (!this.isRunning) return;
      if (this.state === 'reacting' || this.state === 'gap') {
        if (this._record_) this._record_.extra_taps++;
        return;
      }
      if (this.state !== 'waiting') return;
      clearTimeout(this._timeoutTimer);
      clearTimeout(this._timer);
      this.state = 'reacting';
      const idx = this.currentIndex;
      const trial = this.list[idx];
      const t = now();
      const signalMode = this.pace.signalDelayMs != null;
      const early = signalMode && this._signalAt === null;
      const origin = signalMode ? this._signalAt : this._stimulusAt;
      const rt = early ? null : Math.round(t - origin);
      const outcome = trial.type === 'go' ? (early ? 'premature' : 'hit') : 'false_alarm';
      this._record(idx, trial, true, rt, outcome, early, t);
      if (this.onResponse && !early) this.onResponse(trial, outcome);
      if (this.onTrialEnd) this.onTrialEnd(outcome, trial, early);
      let done = false;
      const proceed = () => {
        if (done) return;
        done = true;
        clearTimeout(this._safety);
        this._gapThenNext(idx);
      };
      this._safety = setTimeout(proceed, this.pace.maxReactionMs);
      if (!early && this.pace.waitReaction) this.pace.waitReaction(proceed); else proceed();
    }

    /* แตะบนหน้าเล่น แต่ไม่โดนสิ่งเร้า */
    handleOffTarget() {
      if (!this.isRunning) return;
      if (this.state === 'waiting') this._pendingOff++;
      else if ((this.state === 'reacting' || this.state === 'gap') && this._record_) this._record_.off_target_taps++;
    }

    _timeout() {
      if (!this.isRunning || this.state !== 'waiting') return;
      const idx = this.currentIndex;
      const trial = this.list[idx];
      const outcome = trial.type === 'go' ? 'miss' : 'correct_rejection';
      this._record(idx, trial, false, null, outcome, false, null);
      if (this.onTrialEnd) this.onTrialEnd(outcome, trial, false);
      this._gapThenNext(idx);
    }

    _gapThenNext(idx) {
      if (!this.isRunning || idx !== this.currentIndex) return;
      this.state = 'gap';
      if (this.onGap) this.onGap();
      if (!Number.isFinite(this.pace.gapMs) || this.pace.gapMs < 0) {
        throw new Error('[PacedGoNoGo] onGap ต้องกำหนด pace.gapMs เป็นตัวเลขก่อนเริ่มข้อถัดไป');
      }
      clearTimeout(this._timeoutTimer);
      clearTimeout(this._timer);
      /* ข้อที่แตะก่อนสัญญาณ เว้นให้อ่านคำเตือน */
      const extra = (this._record_ && this._record_.before_signal) ? 600 : 0;
      this._timer = setTimeout(() => this._next(), this.pace.gapMs + extra);
    }

    _record(idx, trial, responded, rt, outcome, early, tappedAt) {
      const rel = (v) => v === null ? null : Math.round(v - this._sessionStart);
      const signalMode = this.pace.signalDelayMs != null;
      const correct = (outcome === 'hit' || outcome === 'correct_rejection');
      const rec = {
        trial: idx + 1, trial_index: idx, trial_number: idx + 1,
        block_type: this.blockType,
        block_index: trial.block_index || null,
        stimulus: trial.stimulus,
        stimulus_type: trial.type, stimulusType: trial.type, type: trial.type,
        is_go: trial.type === 'go',
        responded: responded, response: responded, tapped: responded,
        rt: rt, reaction_time: rt, reaction_time_ms: rt, response_time_ms: rt,
        rt_origin: signalMode ? 'signal' : 'stimulus',
        stimulus_onset_ms: rel(this._stimulusAt),
        response_at_ms: rel(tappedAt),
        correct: correct, outcome: outcome,
        extra_taps: this._pendingExtra, off_target_taps: this._pendingOff,
        timestamp: new Date().toISOString()
      };
      if (this.pace.goRun) rec.go_run_length = trial.goRunLength;
      if (signalMode) {
        rec.signal_onset_ms = rel(this._signalAt);
        rec.premature = outcome === 'premature';
        rec.before_signal = early;
      }
      this._record_ = rec;
      (this.blockType === 'practice' ? this.practiceLog : this.trialLog).push(rec);
    }

    /* ตัวเลขเสริมของ main block (บวกเข้า summary เดิม ไม่แก้คีย์เดิม) */
    extraSummary() {
      const log = this.trialLog;
      const hitRt = log.filter(t => t.outcome === 'hit' && t.response_time_ms !== null).map(t => t.response_time_ms);
      const sum = (k) => log.reduce((a, t) => a + (t[k] || 0), 0);
      const out = {
        go_hit_rt_mean_ms: hitRt.length ? Math.round(hitRt.reduce((a, b) => a + b, 0) / hitRt.length) : null,
        go_hit_rt_n: hitRt.length,
        extra_taps: sum('extra_taps'),
        off_target_taps: sum('off_target_taps'),
        practice_trials: this.practiceLog.length
      };
      if (this.pace.goRun) {
        const by = {};
        log.filter(t => t.type === 'nogo').forEach(function (t) {
          const g = by[t.go_run_length] || (by[t.go_run_length] = { n: 0, false_alarms: 0 });
          g.n++;
          if (t.outcome === 'false_alarm') g.false_alarms++;
        });
        out.fa_by_go_run = by;
      }
      if (this.pace.signalDelayMs != null) {
        out.premature = log.filter(t => t.premature).length;
        out.before_signal = log.filter(t => t.before_signal).length;
      }
      return out;
    }

    _finish() {
      this.isRunning = false;
      this.state = 'done';
      const count = (o) => this.trialLog.filter(t => t.outcome === o).length;
      const hits = count('hit');
      const correctRejections = count('correct_rejection');
      const summary = {
        hits: hits,
        misses: count('miss'),
        correct_rejections: correctRejections,
        false_alarms: count('false_alarm'),
        total_trials: this.trials.length,
        overall_accuracy: (hits + correctRejections) / (this.trials.length || 1)
      };
      if (this.onComplete) this.onComplete(summary);
    }
  }

  /* ============================================================ */
  /* 🖱️ PacedGoNoGo.bindInput — ผูก pointer events               */
  /* ============================================================ */
  PacedGoNoGo.bindInput = function (getGame) {
    const stim = document.getElementById('stimulus-container');
    if (stim) {
      stim.style.touchAction = 'none';
      stim.style.webkitTouchCallout = 'none';
    }
    document.getElementById('screen-game').addEventListener('pointerdown', function (e) {
      const game = getGame();
      if (!game || e.button !== 0 || e.target.closest('#btn-start-main, #btn-next-block')) return;
      e.preventDefault();
      if (e.target.closest('#stimulus-container')) game.handleTap();
      else game.handleOffTarget();
    });
  };

  w.PacedGoNoGo = PacedGoNoGo;
})(window);