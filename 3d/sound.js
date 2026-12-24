// Sound for Portal Bots 3D. Everything is made from oscillators and noise, except Miss Take's voice, which is recorded.
(function () {
'use strict';
let ac = null, talk = null; // talk: the line she is saying
/* ---------- the music: quiet lab air ---------- */
// A held chord that slowly turns into the next one, a low hum, a breath of air, and now and then a glassy note or two far-off blips. No beat and no tune, so it stays behind the puzzle.
const music = { on: true, playing: false, out: null, room: null, chord: 0, next: 0, bell: 0, blip: 0 };
const CHORDS = [[45, 57, 59, 64, 67], [41, 55, 57, 64, 69], [48, 55, 59, 64, 66], [40, 55, 59, 62, 69]], HOLD = 15, LOUD = .11, VOICE = .8; // the lowest note first, and seconds to a chord
const hz = m => 440 * Math.pow(2, (m - 69) / 12), some = (a, b) => a + Math.random() * (b - a);
function noise(s) { const buf = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; return buf; }
function musicSetup() {
	music.out = ac.createGain(); music.out.gain.value = 0; music.out.connect(ac.destination);
	const echo = ac.createBuffer(2, ac.sampleRate * 4, ac.sampleRate), wet = ac.createGain(); // a big empty room
	for (let c = 0; c < 2; c++) { const ch = echo.getChannelData(c); let soft = 0; for (let i = 0; i < ch.length; i++) { soft += (Math.random() * 2 - 1 - soft) * .35; ch[i] = soft * Math.pow(1 - i / ch.length, 3.2); } }
	music.room = ac.createConvolver(); music.room.buffer = echo; wet.gain.value = .9; music.room.connect(wet); wet.connect(music.out);
	for (const [f, vol, slow] of [[55, .05, .05], [82.4, .022, .083], [110.3, .012, .031]]) { // the hum of machines behind the wall
		const o = ac.createOscillator(), a = ac.createGain(), l = ac.createOscillator(), d = ac.createGain(); o.frequency.value = f; a.gain.value = vol; l.frequency.value = slow; d.gain.value = vol * .5; l.connect(d); d.connect(a.gain); o.connect(a); a.connect(music.out); o.start(); l.start();
	}
	const air = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); air.buffer = noise(3); air.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .5; a.gain.value = .006; air.connect(f); f.connect(a); a.connect(music.out); air.start();
}
function pad(t, notes) { // fades in for 5 seconds and out for 7, so one chord melts into the next
	const f = ac.createBiquadFilter(), g = ac.createGain(), end = t + HOLD + 7; f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(820, t + 8); f.frequency.linearRampToValueAtTime(380, end);
	g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 5); g.gain.setValueAtTime(1, t + HOLD); g.gain.linearRampToValueAtTime(0, end); f.connect(g); g.connect(music.out); g.connect(music.room);
	notes.forEach((m, i) => { for (const off of [-4, 4]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = i ? 'triangle' : 'sine'; o.frequency.value = hz(m); o.detune.value = off + some(-2, 2); a.gain.value = i ? .013 : .022; o.connect(a); a.connect(f); o.start(t); o.stop(end + .1); } });
}
function glass(t, m, vol) {
	const o = ac.createOscillator(), w = ac.createOscillator(), k = ac.createGain(), a = ac.createGain(), f = hz(m); o.frequency.value = f; w.frequency.value = f * 3.5; k.gain.setValueAtTime(f * .7, t); k.gain.exponentialRampToValueAtTime(1, t + .7); w.connect(k); k.connect(o.frequency);
	a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + .012); a.gain.exponentialRampToValueAtTime(.0002, t + 2.6); o.connect(a); a.connect(music.room); for (const q of [o, w]) { q.start(t); q.stop(t + 2.7); }
}
function musicTick() {
	if (!ac || ac.state !== 'running') return; if (!music.out) musicSetup();
	const now = ac.currentTime, on = music.on && music.playing; music.out.gain.setTargetAtTime(on ? talk ? LOUD * .5 : LOUD : 0, now, on ? .5 : .15);
	if (!on) return;
	if (now + .3 > music.next) { music.next = Math.max(music.next, now + .05); pad(music.next, CHORDS[music.chord % 4]); music.chord++; if (!music.bell) music.bell = now + 6; if (!music.blip) music.blip = now + 18; music.next += HOLD; }
	if (now > music.bell) { const c = CHORDS[(music.chord + 3) % 4], pick = () => c[1 + Math.floor(Math.random() * 4)] + (Math.random() < .5 ? 12 : 24); glass(now + .05, pick(), .022); if (Math.random() < .4) glass(now + some(.35, .7), pick(), .014); music.bell = now + some(4, 10); }
	if (now > music.blip) { const f = Math.random() < .5 ? 88 : 91; glass(now + .05, f, .006); glass(now + .28, f + 5, .006); music.blip = now + some(22, 45); }
}
setInterval(musicTick, 100);
function beep(f0, f1, dur, type, vol, wait) {
	if (!ac || ac.state !== 'running') return;
	const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (wait || 0);
	o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
	a.gain.setValueAtTime(vol || .12, t); a.gain.exponentialRampToValueAtTime(.001, t + dur);
	o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + dur);
}
// The wind you hear when you fall or fly fast.
let wind = null;
function fast(v) {
	if (!ac || ac.state !== 'running') return;
	if (!wind) {
		const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise(2); n.loop = true; f.type = 'bandpass'; f.Q.value = .8; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(ac.destination); n.start(); wind = { f, g };
	}
	const k = Math.max(0, Math.min(1, (v - 9) / 21)); wind.g.gain.setTargetAtTime(k * k * .22, ac.currentTime, .06); wind.f.frequency.setTargetAtTime(300 + k * 900, ac.currentTime, .06);
}
function boom(vol, dur, wait) { // a long rumble that gets lower, with a thump under it
	if (!ac || ac.state !== 'running') return; const t = ac.currentTime + (wait || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
	n.buffer = noise(dur); f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(70, t + dur); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + dur); n.connect(f); f.connect(a); a.connect(ac.destination); n.start(t); beep(120, 28, dur * .7, 'sine', vol * .9, wait);
}
function play(e) {
	const t = e.t;
	if (t === 'shot') e.ok ? beep(e.hi ? 520 : 390, e.hi ? 1040 : 780, .18, 'triangle', .13) : beep(180, 90, .15, 'square', .05);
	if (t === 'pass') { const s = Math.min(30, e.speed || 0); beep(260 + s * 12, 620 + s * 26, .14, 'sine', .12); }
	if (t === 'jump') beep(240, 420, .1, 'sine', .07);
	if (t === 'bump' && e.floor) beep(120, 55, .1, 'sine', Math.min(.2, e.v * .012));
	if (t === 'pad') beep(180, 720, .22, 'triangle', .14);
	if (t === 'press') beep(330, 440, .08, 'square', .06);
	if (t === 'release') beep(330, 240, .08, 'square', .05);
	if (t === 'gate') { beep(200, 420, .22, 'sawtooth', .045); beep(300, 630, .22, 'sawtooth', .03, .06); }
	if (t === 'shut') beep(380, 150, .2, 'sawtooth', .045);
	if (t === 'lit') { beep(660, 660, .12, 'triangle', .09); beep(990, 990, .2, 'triangle', .09, .09); }
	if (t === 'grab') beep(420, 560, .07, 'triangle', .09);
	if (t === 'drop') beep(420, 300, .07, 'triangle', .08);
	if (t === 'throw') beep(300, 620, .12, 'triangle', .1);
	if (t === 'no') beep(200, 170, .07, 'square', .035);
	if (t === 'splash') { beep(520, 90, .3, 'sine', .15); beep(900, 200, .22, 'triangle', .06, .05); }
	if (t === 'zap') { beep(1400, 90, .3, 'sawtooth', .12); beep(700, 60, .35, 'square', .06, .04); }
	if (t === 'paw') beep(95, 55, .09, 'sine', .22 * e.near);
	if (t === 'growl') { beep(110, 70, .45, 'sawtooth', .07); beep(140, 85, .4, 'triangle', .1, .05); }
	if (t === 'caught') { beep(160, 60, .6, 'sawtooth', .13); [392, 330, 262].forEach((f, i) => beep(f, f * .97, .2, 'triangle', .12, .25 + i * .16)); }
	if (t === 'fuse') { boom(.05, .9); [392, 523].forEach((f, i) => beep(f, f, .14, 'square', .06, i * .15)); }
	if (t === 'tick') { const near = e.left <= 10; beep(near ? 980 : 1500, near ? 980 : 1300, near ? .09 : .025, near ? 'square' : 'triangle', near ? .07 : .045); if (e.left <= 5) beep(980, 980, .09, 'square', .07, .5); }
	if (t === 'boom') boom(.32, 2.4); if (t === 'blast') boom(.13, .9); // the loudest sounds in the game, but not by so much that a TV makes people jump
	if (t === 'star') [784, 988, 1319].forEach((f, i) => beep(f, f, .14, 'triangle', .1, i * .07));
	if (t === 'ping') [880, 1175].forEach((f, i) => beep(f, f, .1, 'sine', .1, i * .1));
	if (t === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, f, .28, 'triangle', .13, i * .1));
	if (t === 'move') beep(440, 480, .04, 'triangle', .05);
	if (t === 'pick') beep(523, 784, .12, 'triangle', .1);
}
// Miss Take's recordings. say() gives back how many seconds the line lasts, or 0 when there is no sound: nothing pressed yet, no such file, or it came too late to fit the words on the screen.
const clips = new Map();
function clip(id) { if (!clips.has(id)) clips.set(id, fetch(`voice/${id}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).then(b => b && ac.decodeAudioData(b)).catch(() => null).then(c => { if (!c) clips.delete(id); return c; })); return clips.get(id); }
async function say(id) {
	if (!ac || ac.state !== 'running') return 0; const from = ac.currentTime, me = talk = {}, c = await clip(id); if (talk !== me) return 0; if (!c || ac.currentTime - from > 1.2) { talk = null; return 0; }
	const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = c; g.gain.value = VOICE; n.connect(g); g.connect(ac.destination); n.onended = () => { if (talk === me) talk = null; }; n.start(); Object.assign(me, { n, g }); return c.duration;
}
function hush() { if (talk && talk.n) { talk.g.gain.setTargetAtTime(0, ac.currentTime, .03); talk.n.stop(ac.currentTime + .2); } talk = null; }
window.SND = { music, play, fast, say, hush, get talking() { return !!(talk && talk.n); }, wake() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} } };
})();
