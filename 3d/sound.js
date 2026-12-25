// Sound for Portal Bots 3D, except the music, which is in music.js. Everything is made from oscillators and noise, but for Tess's voice, which is recorded.
(function () {
'use strict';
let ac = null, talk = null; // talk: the line she is saying
const VOICE = .8;
function noise(s) { const buf = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; return buf; }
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
function suck(f0, f1, dur, vol) { // air rushing into a hose: the hiss climbs as it goes in
	if (!ac || ac.state !== 'running') return; const t = ac.currentTime, n = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
	n.buffer = noise(dur); f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(vol, t + dur * .7); a.gain.exponentialRampToValueAtTime(.001, t + dur); n.connect(f); f.connect(a); a.connect(ac.destination); n.start(t);
}
function boing(wait, vol) { // a spring let go: the note wobbles, and the wobble slows down
	if (!ac || ac.state !== 'running') return; const t = ac.currentTime + wait, o = ac.createOscillator(), w = ac.createOscillator(), k = ac.createGain(), a = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(330, t + .6); w.frequency.setValueAtTime(26, t); w.frequency.exponentialRampToValueAtTime(9, t + .6);
	k.gain.setValueAtTime(130, t); k.gain.exponentialRampToValueAtTime(6, t + .6); w.connect(k); k.connect(o.frequency); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + .65); o.connect(a); a.connect(ac.destination); for (const q of [o, w]) { q.start(t); q.stop(t + .7); }
}
function play(e) {
	const t = e.t;
	if (t === 'open' && e.zap) { const hi = '1b'.includes(e.k.slice(-1)); beep(hi ? 520 : 390, hi ? 1040 : 780, .18, 'triangle', .1); }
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
	if (t === 'pew') beep(e.i ? 1250 : 1500, e.i ? 330 : 420, .12, 'square', .045); if (t === 'ricochet') { beep(1900, 2700, .09, 'triangle', .09); beep(2500, 3300, .12, 'sine', .04, .04); } if (t === 'hop') beep(480, 1300, .13, 'sine', .08); if (t === 'fizz') beep(320, 120, .06, 'square', .02); if (t === 'ting') { beep(2300, 2200, .16, 'triangle', .08); beep(3100, 3000, .1, 'sine', .04); } if (t === 'clash') { beep(1300, 180, .22, 'sawtooth', .08); beep(2400, 1200, .12, 'triangle', .07); }
	if (t === 'count') beep(440, 440, .16, 'square', .06); if (t === 'go') { beep(880, 880, .4, 'square', .06); beep(1320, 1320, .4, 'triangle', .06); } if (t === 'point') [523, 784].forEach((f, i) => beep(f, f, .14, 'triangle', .1, .35 + i * .1));
	if (t === 'splash') { beep(520, 90, .3, 'sine', .15); beep(900, 200, .22, 'triangle', .06, .05); }
	if (t === 'zap') { // a bang, then gears tinkling on the floor and one spring that won't stop
		boom(.17, .8); beep(1400, 90, .22, 'sawtooth', .08); for (let i = 0; i < 13; i++) { const f = 900 + Math.random() * 2600; beep(f, f * .985, .05 + Math.random() * .16, 'triangle', .07 * (1 - i / 20), .32 + i * .1 + Math.random() * .09); } boing(.5, .1); boing(1.15, .05);
	}
	if (t === 'tock') { beep(1250, 1100, .03, 'square', .05); if (e.left <= 2) beep(1250, 1100, .03, 'square', .05, .5); if (!e.left) beep(520, 260, .16, 'triangle', .1); }
	if (t === 'ride') for (let i = 0; i < 5; i++) beep(300 + i * 90 + Math.random() * 60, 620 + i * 110, .07, 'sine', .06, i * .05); if (t === 'plop') { beep(700, 180, .12, 'sine', .11); beep(420, 900, .06, 'sine', .06, .08); }
	if (t === 'moon') [392, 523, 659, 880].forEach((f, i) => beep(f, f * 1.01, .5, 'sine', .07, i * .09)); if (t === 'earth') [659, 440, 294].forEach((f, i) => beep(f, f * .9, .16, 'triangle', .08, i * .07));
	if (t === 'squeak') { beep(2100, 2900, .05, 'sine', .035); beep(2500, 1900, .06, 'sine', .035, .07); }
	if (t === 'spot') { beep(520, 1040, .1, 'square', .06); beep(1040, 1560, .16, 'square', .05, .1); } if (t === 'stare') beep(2400, 200, .22, 'sawtooth', .1); if (t === 'dazzle') { beep(900, 300, .3, 'triangle', .09); beep(1200, 500, .3, 'sine', .06, .05); }
	if (t === 'bonk') { beep(210, 130, .18, 'triangle', .2); beep(840, 560, .5, 'sine', .08, .05); beep(620, 90, .5, 'sawtooth', .05, .2); }
	if (t === 'whole') { for (let i = 0; i < 6; i++) beep(240 + i * 70, 200 + i * 70, .035, 'square', .05, i * .055); beep(880, 880, .22, 'triangle', .1, .36); }
	if (t === 'roll') { beep(118, 104, .2, 'sawtooth', .035 * e.near); beep(236, 200, .16, 'triangle', .07 * e.near); }
	if (t === 'rev') { suck(300, 1500, .8, .12); beep(60, 210, .8, 'sawtooth', .06); beep(880, 880, .08, 'square', .04, .75); }
	if (t === 'sweep') { suck(500, 3200, .32, .2); beep(300, 1300, .24, 'sine', .1, .05); beep(180, 90, .1, 'triangle', .16, .3); }
	if (t === 'caught') { suck(400, 2600, .55, .24); beep(90, 260, .5, 'sawtooth', .08); beep(170, 60, .16, 'triangle', .24, .5); [392, 330, 262].forEach((f, i) => beep(f, f * .97, .2, 'triangle', .12, .6 + i * .16)); }
	if (t === 'fuse') { boom(.05, .9); [392, 523].forEach((f, i) => beep(f, f, .14, 'square', .06, i * .15)); }
	if (t === 'tick') { const near = e.left <= 10; beep(near ? 980 : 1500, near ? 980 : 1300, near ? .09 : .025, near ? 'square' : 'triangle', near ? .07 : .045); if (e.left <= 5) beep(980, 980, .09, 'square', .07, .5); }
	if (t === 'boom') boom(.32, 2.4); if (t === 'blast') boom(.13, .9); // the loudest sounds in the game, but not by so much that a TV makes people jump
	if (t === 'confetti') { for (const [f, at] of [[330, 0], [440, .02]]) beep(f, f * 1.03, .5, 'sawtooth', .05, at + .05); beep(1800, 500, .12, 'square', .05); } // a party horn
	if (t === 'popcorn') for (let i = 0; i < 26; i++) beep(700 + Math.random() * 500, 240, .035, 'square', .06, .05 + i * .05 + Math.random() * .04);
	if (t === 'bubbles') for (let i = 0; i < 16; i++) beep(320 + Math.random() * 300, 800 + Math.random() * 500, .07, 'sine', .07, .05 + i * .08 + Math.random() * .05);
	if (t === 'ducks') for (let i = 0; i < 9; i++) { const at = .1 + i * .14 + Math.random() * .06, f = 620 + Math.random() * 260; beep(f, f * 1.5, .06, 'sawtooth', .05, at); beep(f * 1.5, f * .8, .1, 'sawtooth', .045, at + .06); }
	if (t === 'firework') { beep(150, 50, .35, 'triangle', .16); for (let i = 0; i < 7; i++) beep(1800 + Math.random() * 1800, 900, .03, 'square', .025, .12 + i * .05 + Math.random() * .04); }
	if (t === 'star') [784, 988, 1319].forEach((f, i) => beep(f, f, .14, 'triangle', .1, i * .07));
	if (t === 'ping') [880, 1175].forEach((f, i) => beep(f, f, .1, 'sine', .1, i * .1));
	if (t === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, f, .28, 'triangle', .13, i * .1));
	if (t === 'move') beep(440, 480, .04, 'triangle', .05);
	if (t === 'pick') beep(523, 784, .12, 'triangle', .1);
}
// Tess's recordings. say() gives back how many seconds the line lasts, or 0 when there is no sound: nothing pressed yet, no such file, or it came too late to fit the words on the screen.
const clips = new Map();
function clip(id) { if (!clips.has(id)) clips.set(id, fetch(`voice/${id}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).then(b => b && ac.decodeAudioData(b)).catch(() => null).then(c => { if (!c) clips.delete(id); return c; })); return clips.get(id); }
async function say(id) {
	if (!ac || ac.state !== 'running') return 0; const from = ac.currentTime, me = talk = {}, c = await clip(id); if (talk !== me) return 0; if (!c || ac.currentTime - from > 1.2) { talk = null; return 0; }
	const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = c; g.gain.value = VOICE; n.connect(g); g.connect(ac.destination); n.onended = () => { if (talk === me) talk = null; }; n.start(); Object.assign(me, { n, g }); return c.duration;
}
function hush() { if (talk && talk.n) { talk.g.gain.setTargetAtTime(0, ac.currentTime, .03); talk.n.stop(ac.currentTime + .2); } talk = null; }
window.SND = { music: null, play, fast, say, hush, get ac() { return ac; }, get speaking() { return !!talk; }, get talking() { return !!(talk && talk.n); }, wake() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} } };
})();
