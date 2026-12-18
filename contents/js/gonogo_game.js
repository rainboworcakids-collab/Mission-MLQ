/**
 * gonogo_game.js
 * GoNoGo Game Engine
 * รับ config + assets แล้วรันเกม
 */

class GoNoGoGame {
    /**
     * @param {Object} config - จาก gonogo_day_config.js
     * @param {Object} assets - จาก gonogo_assets.js
     */
    constructor(config, assets) {
        this.config = config;
        this.assets = assets;
        
        // State
        this.trials = [];
        this.currentIndex = 0;
        this.trialLog = [];
        this.isRunning = false;
        this.isWaitingForResponse = false;
        this.responseTimeout = null;
        this.trialTimers = [];
        
        // Callbacks
        this.onTrialStart = null;
        this.onTrialEnd = null;
        this.onStimulusShow = null;
        this.onComplete = null;
        this.onError = null;
        
        // DOM refs (จะถูก inject จากภายนอก)
        this.stimulusContainer = null;
        this.tapButton = null;
        this.statusDisplay = null;
    }

    /**
     * เริ่มเกม
     */
    start() {
        if (this.isRunning) {
            console.warn('[GoNoGo] เกมกำลังทำงานอยู่');
            return;
        }
        
        this.trials = this._generateTrials();
        this.currentIndex = 0;
        this.trialLog = [];
        this.isRunning = true;
        
        console.log(`[GoNoGo] เริ่มเกม: ${this.trials.length} trials`);
        this._runTrial(0);
    }

    /**
     * หยุดเกม (ถ้ามีการรันอยู่)
     */
    stop() {
        this.isRunning = false;
        this.isWaitingForResponse = false;
        
        // Clear all timers
        this.trialTimers.forEach(t => clearTimeout(t));
        this.trialTimers = [];
        if (this.responseTimeout) {
            clearTimeout(this.responseTimeout);
            this.responseTimeout = null;
        }
        
        console.log('[GoNoGo] หยุดเกม');
    }

    /**
     * จัดการเมื่อผู้ใช้แตะปุ่ม
     */
    handleTap() {
        if (!this.isRunning || !this.isWaitingForResponse) {
            console.log('[GoNoGo] แตะนอกช่วงเวลา');
            return;
        }
        
        const trial = this.trials[this.currentIndex];
        const responseTime = Date.now() - trial.stimulusStartTime;
        
        // บันทึก response
        const logEntry = {
            trial_index: this.currentIndex,
            stimulus_type: trial.type,
            stimulus_image: trial.stimulus,
            expected_response: trial.type === 'go', // go = true, nogo = false
            actual_response: true,
            response_time_ms: responseTime,
            outcome: trial.type === 'go' ? 'hit' : 'false_alarm'
        };
        
        this.trialLog.push(logEntry);
        
        // หยุดรอ response
        this.isWaitingForResponse = false;
        if (this.responseTimeout) {
            clearTimeout(this.responseTimeout);
            this.responseTimeout = null;
        }
        
        // เรียก callback
        if (this.onTrialEnd) {
            this.onTrialEnd(this.currentIndex, logEntry);
        }
        
        // ไป trial ถัดไป
        this._nextTrial();
    }

    /**
     * สรุปผลลัพธ์
     */
    getSummary() {
        const log = this.trialLog;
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
            avg_reaction_ms: avgRT,
            completed: total === this.trials.length
        };
    }

    /**
     * ดึง trial log ทั้งหมด
     */
    getTrialLog() {
        return this.trialLog;
    }

    // ==============================================================
    // PRIVATE METHODS
    // ==============================================================

    _generateTrials() {
        const { goCount, nogoCount, theme } = this.config;
        const trials = [];
        
        // Go trials
        for (let i = 0; i < goCount; i++) {
            const stimulus = getRandomStimulusImage(theme, 'go');
            trials.push({
                type: 'go',
                stimulus: stimulus,
                expectedResponse: true
            });
        }
        
        // NoGo trials
        for (let i = 0; i < nogoCount; i++) {
            const stimulus = getRandomStimulusImage(theme, 'nogo');
            trials.push({
                type: 'nogo',
                stimulus: stimulus,
                expectedResponse: false
            });
        }
        
        // Shuffle (Fisher-Yates)
        for (let i = trials.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [trials[i], trials[j]] = [trials[j], trials[i]];
        }
        
        return trials;
    }

    _runTrial(index) {
        if (!this.isRunning) return;
        if (index >= this.trials.length) {
            this._finish();
            return;
        }
        
        this.currentIndex = index;
        const trial = this.trials[index];
        const config = this.config;
        
        // เรียก callback
        if (this.onTrialStart) {
            this.onTrialStart(index, this.trials.length);
        }
        
        // ---- 1. FIXATION ----
        this._clearStimulus();
        if (this.statusDisplay) {
            this.statusDisplay.textContent = '👀 เตรียมตัว...';
        }
        
        const fixTimer = setTimeout(() => {
            // ---- 2. SHOW STIMULUS ----
            trial.stimulusStartTime = Date.now();
            this._showStimulus(trial);
            
            if (this.onStimulusShow) {
                this.onStimulusShow(trial.type);
            }
            
            if (this.statusDisplay) {
                this.statusDisplay.textContent = trial.type === 'go' 
                    ? '🐟 ปลาสด! กดเลย!' 
                    : '☠️ ปลาเน่า! ห้ามกด!';
            }
            
            // ---- 3. WAIT FOR RESPONSE ----
            this.isWaitingForResponse = true;
            this._enableTapButton(true);
            
            // ถ้าไม่มี response ภายในเวลา → timeout
            const responseTimer = setTimeout(() => {
                if (!this.isWaitingForResponse) return;
                
                // No response
                this.isWaitingForResponse = false;
                this._enableTapButton(false);
                
                const logEntry = {
                    trial_index: index,
                    stimulus_type: trial.type,
                    stimulus_image: trial.stimulus,
                    expected_response: trial.type === 'go',
                    actual_response: false,
                    response_time_ms: null,
                    outcome: trial.type === 'go' ? 'miss' : 'correct_rejection'
                };
                
                this.trialLog.push(logEntry);
                
                if (this.onTrialEnd) {
                    this.onTrialEnd(index, logEntry);
                }
                
                // ไป trial ถัดไป
                this._nextTrial();
                
            }, config.responseWindow);
            
            this.responseTimeout = responseTimer;
            this.trialTimers.push(responseTimer);
            
        }, config.fixationDuration);
        
        this.trialTimers.push(fixTimer);
    }

    _showStimulus(trial) {
        // ใช้ DOM ที่ inject ไว้
        if (this.stimulusContainer) {
            const img = document.createElement('img');
            img.src = trial.stimulus;
            img.alt = trial.type === 'go' ? 'ปลาสด' : 'ปลาเน่า';
            img.style.maxWidth = '100%';
            img.style.maxHeight = '100%';
            img.style.objectFit = 'contain';
            
            // Error handling
            img.onerror = () => {
                throw new Error(`[GoNoGo] ไม่พบรูป: ${trial.stimulus}`);
            };
            
            this.stimulusContainer.innerHTML = '';
            this.stimulusContainer.appendChild(img);
        }
    }

    _clearStimulus() {
        if (this.stimulusContainer) {
            this.stimulusContainer.innerHTML = '';
            const placeholder = document.createElement('div');
            placeholder.className = 'placeholder-stim';
            placeholder.textContent = '◌';
            placeholder.style.fontSize = '72px';
            placeholder.style.opacity = '0.3';
            this.stimulusContainer.appendChild(placeholder);
        }
    }

    _enableTapButton(enabled) {
        if (this.tapButton) {
            this.tapButton.disabled = !enabled;
        }
    }

    _nextTrial() {
        this._enableTapButton(false);
        this._clearStimulus();
        
        if (this.statusDisplay) {
            this.statusDisplay.textContent = '⏳ เตรียมข้อต่อไป...';
        }
        
        const gapDuration = this._randomGap();
        const gapTimer = setTimeout(() => {
            this._runTrial(this.currentIndex + 1);
        }, gapDuration);
        
        this.trialTimers.push(gapTimer);
    }

    _randomGap() {
        const { gapMin, gapMax } = this.config;
        return gapMin + Math.random() * (gapMax - gapMin);
    }

    _finish() {
        this.isRunning = false;
        this._enableTapButton(false);
        
        if (this.statusDisplay) {
            this.statusDisplay.textContent = '🎉 จบแล้ว!';
        }
        
        const summary = this.getSummary();
        console.log('[GoNoGo] จบเกม', summary);
        
        if (this.onComplete) {
            this.onComplete(summary);
        }
    }

    /**
     * ตั้งค่า DOM references (เรียกจากภายนอก)
     */
    setDomRefs(stimulusContainer, tapButton, statusDisplay) {
        this.stimulusContainer = stimulusContainer;
        this.tapButton = tapButton;
        this.statusDisplay = statusDisplay;
        return this;
    }
}