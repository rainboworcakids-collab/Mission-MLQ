/**
 * gonogo_assets.js — ทะเบียนรูป/เสียงของแต่ละธีม (ASSETS) + ตัวช่วยโหลด/ตรวจรูป + ตัวเล่นเสียงปฏิกิริยาตอนแตะ Go/NoGo
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_assets.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.3.0 · 2026-12-07   (ก่อนหน้า: 1.2 ตามที่เขียนในหัวไฟล์เดิม · ข้อความ console เดิมพิมพ์ v1.1 และ runtime เดิมเรียก ?v=1.1)
 * CHANGES : 1.3.0 — เพิ่มเสียงปฏิกิริยาตอนแตะ (สังเคราะห์ด้วย Web Audio ไม่ต้องมีไฟล์เสียง · เสียงตลก) · ไม่ได้ทดสอบในเบราว์เซอร์/ลำโพงจริง
 *                   · ASSETS.<ธีม>.sounds = { go, nogo } · ค่า 'synth:ชื่อ' = เสียงสังเคราะห์ในไฟล์นี้ · ค่าอื่น = path ไฟล์เสียง (mp3/ogg/wav)
 *                   · ธีม snake_frog: go = 'synth:gulp' (บ๊อย~ อึ๊ก! ป๊อก — งูกลืนกบ) · nogo = 'synth:bonk' (ตุ๊บ + หวีดร่วงตลก + ติ๊ง — ชนกบหิน)
 *                   · เพิ่ม window.playReactSound(theme, kind) · window.unlockReactAudio() (ปลดล็อกเสียงอัตโนมัติตอนแตะครั้งแรก) · window.GONOGO_SYNTH_SOUNDS (เพิ่มเสียงใหม่ได้)
 *                   · ตั้งค่าผ่าน GONOGO_RUNTIME: sfx:false = ปิดเสียงเอฟเฟกต์ · sfx_volume: 0–1 (ดีฟอลต์ 0.8)
 *                   · ไม่แตะโค้ดเดิม (ASSETS, getStimulusImages, getRandomStimulusImage, checkImageExists, validateThemeAssets) · แก้ข้อความ console จาก v1.1 เป็น v1.3.0
 *                   · ธีม cat_fish ยังไม่มี sounds (Day 1 ใช้เสียงข่วนของตัวเองใน Clean Cat Controller) · ธีมที่ไม่มี sounds → playReactSound คืน false ไม่มีเสียง ไม่กระทบเกม
 *                   · ความเข้ากัน: เพิ่มอย่างเดียว ไม่ลบ/ไม่เปลี่ยนฟังก์ชันเดิม · runtime เรียกด้วย ?v=1.3.0 (day2 ใช้เสียง · day1 ยังไม่ใช้)
 *                   · ⚠ ฐานของการแก้ = ไฟล์ gonogo_assets.js ที่ Owner อัปโหลดใน session นี้ ไม่ได้เทียบกับฉบับในโปรเจกต์จริง — ตรวจก่อนทับ (AIFCS §3)
 *           1.0–1.2 — HISTORY UNVERIFIED (หัวไฟล์เดิมเขียนแค่ "Version 1.2 — เพิ่ม window.ASSETS และ console.log ชัดเจน")
 */

console.log('[ASSETS] เริ่มโหลด gonogo_assets.js v1.3.0');

const ASSETS = {
    cat_fish: {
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
        ],
        cat_character: 'assets/cat_fish/ui/cat_character.png',
        splash_effect: 'assets/cat_fish/ui/splash_effect.png',
        icon_check: 'assets/cat_fish/ui/icon_check.png',
        icon_cross: 'assets/cat_fish/ui/icon_cross.png',
        info_box: 'assets/cat_fish/ui/info_box.png',
        dock: 'assets/cat_fish/ui/dock.png',
        bg: 'assets/cat_fish/ui/bg.png',
    },
    snake_frog: {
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
        ],
        cat_character: 'assets/cat_fish/ui/cat_character.png',
        splash_effect: 'assets/cat_fish/ui/splash_effect.png',
        icon_check: 'assets/cat_fish/ui/icon_check.png',
        icon_cross: 'assets/cat_fish/ui/icon_cross.png',
        info_box: 'assets/cat_fish/ui/info_box.png',
        dock: 'assets/cat_fish/ui/dock.png',
        bg: 'assets/cat_fish/ui/bg.png',
        /* 🔊 เสียงตอนแตะ (ดู playReactSound ท้ายไฟล์) · 'synth:ชื่อ' = สังเคราะห์ · หรือใส่ path ไฟล์เสียง เช่น 'assets/snake_frog/sound/go.mp3' */
        sounds: { go: 'synth:gulp', nogo: 'synth:bonk' }
    },
   owl_snake: {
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
        ],
        cat_character: 'assets/cat_fish/ui/cat_character.png',
        splash_effect: 'assets/cat_fish/ui/splash_effect.png',
        icon_check: 'assets/cat_fish/ui/icon_check.png',
        icon_cross: 'assets/cat_fish/ui/icon_cross.png',
        info_box: 'assets/cat_fish/ui/info_box.png',
        dock: 'assets/cat_fish/ui/dock.png',
        bg: 'assets/cat_fish/ui/bg.png',
        /* 🔊 เสียงตอนแตะ (ดู playReactSound ท้ายไฟล์) · 'synth:ชื่อ' = สังเคราะห์ · หรือใส่ path ไฟล์เสียง เช่น 'assets/snake_frog/sound/go.mp3' */
        sounds: { go: 'synth:gulp', nogo: 'synth:bonk' }
    }


};

// ✅ ทำให้ ASSETS เข้าถึงได้ผ่าน window
window.ASSETS = ASSETS;

console.log('[ASSETS] โหลด assets เรียบร้อย (window.ASSETS ถูกตั้งค่าแล้ว)');
console.log('[ASSETS] ธีม:', Object.keys(ASSETS).join(', '));

// ===== ฟังก์ชันเดิม (ไม่เปลี่ยนแปลง) =====

function getStimulusImages(theme, type) {
    const themeAssets = ASSETS[theme];
    if (!themeAssets) {
        throw new Error('[ASSETS] ไม่พบธีม: "' + theme + '"');
    }
    const images = themeAssets[type];
    if (!images || images.length === 0) {
        throw new Error('[ASSETS] ไม่พบรูปประเภท "' + type + '" สำหรับธีม "' + theme + '"');
    }
    return images;
}

function getRandomStimulusImage(theme, type) {
    const images = getStimulusImages(theme, type);
    const randomIndex = Math.floor(Math.random() * images.length);
    return images[randomIndex];
}

function checkImageExists(url) {
    return new Promise(function(resolve) {
        var img = new Image();
        img.onload = function() { resolve(true); };
        img.onerror = function() { resolve(false); };
        img.src = url;
    });
}

async function validateThemeAssets(theme) {
    var errors = [];
    var themeAssets = ASSETS[theme];
    if (!themeAssets) {
        errors.push('ไม่พบธีม: "' + theme + '"');
        return { valid: false, errors: errors };
    }
    if (themeAssets.go) {
        for (var i = 0; i < themeAssets.go.length; i++) {
            var url = themeAssets.go[i];
            var exists = await checkImageExists(url);
            if (!exists) errors.push('ไม่พบรูป: ' + url);
        }
    }
    if (themeAssets.nogo) {
        for (var j = 0; j < themeAssets.nogo.length; j++) {
            var url2 = themeAssets.nogo[j];
            var exists2 = await checkImageExists(url2);
            if (!exists2) errors.push('ไม่พบรูป: ' + url2);
        }
    }
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

console.log('[ASSETS] ฟังก์ชันทั้งหมดถูกประกาศแล้ว');

// ===== 🔊 เสียงปฏิกิริยาตอนแตะ Go / NoGo (v1.3.0) =====
(function () {
    var ctx = null;
    var fileCache = {};

    function AC() {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        if (!ctx) { try { ctx = new C(); } catch (e) { return null; } }
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
        return ctx;
    }
    function unlock() { AC(); }
    /* แท็บเล็ต/มือถือต้องมีการแตะก่อนจึงจะมีเสียง → ปลดล็อกตอนแตะครั้งแรกของหน้า */
    ['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) {
        try { document.addEventListener(ev, unlock, { once: true, passive: true }); } catch (e) {}
    });

    /* โทนเสียงเดียว: type, f0 → f1 (Hz), t (เริ่ม), d (ยาว วินาที), g (ดัง), vib {hz, depth} (สั่น) */
    function tone(c, out, o) {
        var osc = c.createOscillator(), g = c.createGain(), t = o.t, d = o.d;
        osc.type = o.type || 'sine';
        osc.frequency.setValueAtTime(o.f0, t);
        if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + d);
        if (o.vib) {
            var lfo = c.createOscillator(), lg = c.createGain();
            lfo.frequency.value = o.vib.hz; lg.gain.value = o.vib.depth;
            lfo.connect(lg); lg.connect(osc.frequency);
            lfo.start(t); lfo.stop(t + d + 0.05);
        }
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(o.g || 0.5, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        osc.connect(g); g.connect(out);
        osc.start(t); osc.stop(t + d + 0.05);
    }
    /* เสียง "แป๊ะ" สั้น ๆ จากสัญญาณรบกวน */
    function click(c, out, t, d, gain) {
        var n = Math.max(1, Math.floor(c.sampleRate * d));
        var buf = c.createBuffer(1, n, c.sampleRate), data = buf.getChannelData(0);
        for (var i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
        var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
        g.gain.setValueAtTime(gain || 0.4, t);
        src.connect(f); f.connect(g); g.connect(out);
        src.start(t);
    }

    /* เสียงสังเคราะห์ (ทุกตัวสั้นกว่า 1 วินาที — ต้องน้อยกว่า PACE.maxReactionMs) · เพิ่มเสียงของตัวเองที่ window.GONOGO_SYNTH_SOUNDS.ชื่อ = function (ctx, out, t0) {...} */
    var SYNTH = {
        /* 🐍 งูกลืนกบ: "บ๊อย~" เสียงสูงขึ้น → "อึ๊ก!" กลืน → "ป๊อก" */
        gulp: function (c, out, t0) {
            tone(c, out, { type: 'sine',     f0: 260,  f1: 780,  t: t0,        d: 0.16, g: 0.5,  vib: { hz: 18, depth: 25 } });
            tone(c, out, { type: 'sine',     f0: 420,  f1: 80,   t: t0 + 0.17, d: 0.15, g: 0.65 });
            tone(c, out, { type: 'triangle', f0: 1000, f1: 1600, t: t0 + 0.36, d: 0.05, g: 0.35 });
        },
        /* 🪨 ชนกบหิน: "ตุ๊บ!" → หวีดร่วงแบบสไลด์วิสเซิลตกตลก ๆ → "ติ๊ง ติ๊ง" ดาวหมุน */
        bonk: function (c, out, t0) {
            tone(c, out, { type: 'sine',     f0: 190,  f1: 50,   t: t0,        d: 0.14, g: 0.8 });
            click(c, out, t0, 0.03, 0.4);
            tone(c, out, { type: 'sine',     f0: 1200, f1: 160,  t: t0 + 0.12, d: 0.5,  g: 0.35, vib: { hz: 9, depth: 40 } });
            tone(c, out, { type: 'triangle', f0: 2400,           t: t0 + 0.66, d: 0.08, g: 0.25 });
            tone(c, out, { type: 'triangle', f0: 3000,           t: t0 + 0.73, d: 0.08, g: 0.22 });
        }
    };
    window.GONOGO_SYNTH_SOUNDS = SYNTH;

    /* เล่นเสียงตามธีมและชนิด: kind = 'go' | 'nogo' · คืน true ถ้าสั่งเล่นแล้ว (ไม่มีเสียง/ปิดเสียง/เล่นไม่ได้ = false ไม่ throw) */
    function playReactSound(theme, kind) {
        try {
            var rt = window.GONOGO_RUNTIME || {};
            if (rt.sfx === false) return false;
            var th = ASSETS[theme];
            var spec = th && th.sounds && th.sounds[kind];
            if (!spec) return false;
            var vol = (typeof rt.sfx_volume === 'number') ? Math.max(0, Math.min(1, rt.sfx_volume)) : 0.8;
            if (/^synth:/.test(spec)) {
                var fn = (window.GONOGO_SYNTH_SOUNDS || SYNTH)[spec.slice(6)];
                if (typeof fn !== 'function') { console.warn('[ASSETS] ไม่พบเสียงสังเคราะห์:', spec); return false; }
                var c = AC();
                if (!c) return false;
                var out = c.createGain();
                out.gain.value = vol * 0.6;
                out.connect(c.destination);
                fn(c, out, c.currentTime + 0.01);
                return true;
            }
            var a = fileCache[spec] || (fileCache[spec] = new Audio(spec));
            a.volume = vol;
            try { a.currentTime = 0; } catch (e) {}
            var p = a.play();
            if (p && p.catch) p.catch(function () {});
            return true;
        } catch (e) {
            console.warn('[ASSETS] playReactSound error:', e);
            return false;
        }
    }
    window.playReactSound = playReactSound;
    window.unlockReactAudio = unlock;
})();
