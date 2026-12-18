/**
 * gonogo_dna.js — เพลง DNA ประกอบการฝึก (ตัวควบคุมเล่น/หยุด + ป้ายสถานะ) · ใช้ร่วมทุก runtime day1–day21
 *
 * FILE    : mlq-create/contents/gonogo/js/gonogo_dna.js
 * SAVE IN : mlq-create/contents/gonogo/js/
 * VERSION : 1.1.0 · 2026-12-14   (ก่อนหน้า: 1.0.0)
 * CHANGES : 1.1.0 — เพิ่มปุ่มไอคอนเปิด/ปิดเพลง DNA #gg-music (มุมซ้ายบน) แทน gonogo_ui.js ที่เอาออกแล้ว · ไม่ได้ทดสอบกับเสียงจริง/แท็บเล็ต
 *                   · กดแล้วสลับช่อง #enableDna + เรียก startDNA() / forceStopAllMusic() เหมือนที่ gonogo_ui.js เคยทำ · ไอคอน 🔊 = เล่น/เปิด · 🔇 = ปิดหรือไม่พบ DNA
 *                   · ไม่บังคับเปิดเพลงเป็นค่าเริ่มต้น: ใช้ค่าที่ runtime ตั้งให้ช่อง #enableDna (Day 1 ตั้ง LEVEL.dnaMusic=false) · ไอคอนวาดซ้ำหลังหน้าโหลดเสร็จเพื่อให้ตรงค่าที่ runtime ตั้ง
 *                   · โค้ดเดิมของ 1.0.0 ไม่เปลี่ยน · ตำแหน่ง/สีของปุ่มอยู่ใน css/gonogo.css >= 2.1.0 (ถ้าไม่มี CSS นี้ปุ่มจะไม่ลอยมุมจอ)
 *           1.0.0 · 2026-12-03 — แยกออกจากบล็อก "SessionStore & DNA System" ของ gonogo_day1_runtime.html v2.3.0 / gonogo_day2_runtime.html v1.2.0 · โค้ดเดิมทุกบรรทัด ไม่เปลี่ยนพฤติกรรม
 *                   · ไม่ได้ทดสอบในเบราว์เซอร์ / กับเสียงจริง
 *                   · ตั้งใจคงชื่อตัวแปร/ฟังก์ชันเป็น global แบบเดิม (let audioController, dnaPlaying, currentDNA, dnaReady · function startDNA, forceStopAllMusic,
 *                     updateDNAStatus, loadDNAFromMLQMusic) เพราะโค้ดเกมใน runtime อ่านชื่อเหล่านี้ตรง ๆ — ถ้าจะเปลี่ยนเป็น window.GonogoDNA.* ต้องแก้ runtime ทุกไฟล์พร้อมกัน
 *
 * วิธีใช้: วาง <script src="js/gonogo_dna.js?v=1.0.0"></script> ท้าย <body> "หลัง" DOM ของหน้า (ต้องมี #enableDna และ #dnaStatusText) และหลังไฟล์ music-audio.js / nature-sounds.js
 * ต้องการ: window.AudioController (music-audio.js) · Tone.js · localStorage['psychomatrixMusicDefault'] หรือ window.currentSongDNA (จาก mlq-music)
 * ถ้าไม่พบ DNA: ป้ายแสดง "❌ ไม่พบ DNA Music" และ startDNA() ไม่ทำอะไร
 */
function loadDNAFromMLQMusic() {
    if (window.currentSongDNA && window.currentSongDNA.defaultDNA?.sequence?.length > 0) return window.currentSongDNA;
    try {
        const def = localStorage.getItem('psychomatrixMusicDefault');
        if (def) { const p = JSON.parse(def); if (p?.sequence?.length > 0) return { defaultDNA: p, customDNA: { sequence: [], tempo: 90, instruments: [] } }; }
    } catch(e){}
    return null;
}

let audioController = window.AudioController;
let dnaPlaying = false;
let currentDNA = loadDNAFromMLQMusic();
let dnaReady = (currentDNA !== null);
const dnaStatusText = document.getElementById('dnaStatusText');

function updateDNAStatus(msg, type = 'inactive') {
    if (dnaStatusText) { dnaStatusText.textContent = msg; dnaStatusText.className = 'status-text ' + type; }
}

if (dnaReady) updateDNAStatus('พร้อมใช้งาน', 'ready');
else updateDNAStatus('❌ ไม่พบ DNA Music', 'error');

function forceStopAllMusic() {
    if (audioController?.isPlaying) { audioController.stop(); audioController.isPlaying = false; }
    if (window.Tone) { Tone.Transport.cancel(0); Tone.Transport.stop(); }
    dnaPlaying = false;
    updateDNAStatus(dnaReady ? 'หยุด' : '❌ ไม่พบ DNA Music', dnaReady ? 'inactive' : 'error');
}

async function startDNA() {
    if (!document.getElementById('enableDna').checked || !dnaReady || !currentDNA) return;
    if (!audioController) audioController = window.AudioController;
    if (!audioController) return;
    try {
        if (Tone.context.state !== 'running') await Tone.start();
        if (audioController.isPlaying) audioController.stop();
        audioController.handleCombinedDNA(currentDNA.defaultDNA, currentDNA.customDNA);
        await new Promise(r => setTimeout(r, 100));
        audioController.play();
        dnaPlaying = true;
        updateDNAStatus('🎵 กำลังเล่น', 'active');
    } catch(e) { dnaPlaying = false; }
}

/* ---------- [1.1.0] ปุ่มไอคอนเปิด/ปิดเพลง DNA (#gg-music) ---------- */
(function () {
    var box = document.getElementById('enableDna');
    if (!box || document.getElementById('gg-music')) return;
    var btn = document.createElement('button');
    btn.id = 'gg-music';
    btn.type = 'button';
    function paint() {
        var on = dnaReady && box.checked;
        btn.textContent = on ? '🔊' : '🔇';
        btn.setAttribute('aria-label', !dnaReady ? 'ยังไม่มีเพลง DNA' : on ? 'หยุดเพลง' : 'เล่นเพลง');
    }
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!dnaReady) return;
        box.checked = !box.checked;
        if (box.checked) startDNA(); else forceStopAllMusic();
        paint();
    });
    box.addEventListener('change', paint);
    document.body.appendChild(btn);
    paint();
    window.addEventListener('load', paint);   /* runtime ตั้งค่า #enableDna หลังไฟล์นี้โหลด */
})();
