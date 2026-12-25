// Portal Bots 3D on a phone or tablet: a stick under the left thumb, dragging to look and buttons under the right. game.js reads it like one more controller.
(function () {
'use strict';
const $ = id => document.getElementById(id), box = $('touch'), stick = $('stick'), knob = $('knob');
const R = 52, SLACK = 9, TURN = .0052; // stick size and how far a held button moves before it aims, in page pixels; radians for each pixel dragged
const NOW = { jump: 1, duck: 1 }, now = k => NOW[k] || api.duel && (k === 'one' || k === 'two'); // these work as the finger lands. In a battle the two portal buttons zap, for as long as they are held
const fingers = new Map(); let look = [0, 0], tap = {};
const api = { on: matchMedia('(pointer: coarse)').matches, duel: false, moved: () => {},
	set(on) { if (api.on === on) return; api.on = on; if (!on) api.clear(); api.moved(); },
	clear() { for (const f of fingers.values()) if (f.b) f.b.classList.remove('on'); fingers.clear(); look = [0, 0]; tap = {}; rest(); },
	read() {
		const held = k => api.duel && [...fingers.values()].some(f => f.b && f.b.dataset.k === k);
		const o = { mx: 0, mz: 0, lx: look[0] * TURN, ly: look[1] * TURN * .85, jump: !!tap.jump, one: !!tap.one || held('one'), two: !!tap.two || held('two'), grab: !!tap.grab, toss: !!tap.one || !!tap.two, ping: false, duck: !!tap.duck, low: false };
		for (const f of fingers.values()) if (f.move) { const m = Math.hypot(f.dx, f.dy), k = m < R * .14 ? 0 : Math.min(1, m / (R * .85)); if (k) { o.mx = f.dx / m * k; o.mz = -f.dy / m * k; } }
		look = [0, 0]; tap = {}; return o;
	} };
function rest() { stick.classList.remove('on'); stick.style.left = stick.style.top = ''; knob.style.transform = ''; }
box.addEventListener('pointerdown', e => {
	if (e.pointerType === 'mouse' && e.button) return; e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch (x) {}
	const b = e.target.closest('.tb'), f = { b, x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: 0 };
	if (b) { b.classList.add('on'); if (now(b.dataset.k)) tap[b.dataset.k] = true; }
	else if (e.clientX < innerWidth * .42 && ![...fingers.values()].some(q => q.move)) { f.move = true; f.ox = f.x; f.oy = f.y; stick.classList.add('on'); stick.style.left = f.x + 'px'; stick.style.top = f.y + 'px'; }
	fingers.set(e.pointerId, f);
});
box.addEventListener('pointermove', e => {
	const f = fingers.get(e.pointerId); if (!f) return;
	if (f.move) {
		f.dx = e.clientX - f.ox; f.dy = e.clientY - f.oy; const m = Math.hypot(f.dx, f.dy);
		if (m > R) { const k = 1 - R / m; f.ox += f.dx * k; f.oy += f.dy * k; f.dx -= f.dx * k; f.dy -= f.dy * k; stick.style.left = f.ox + 'px'; stick.style.top = f.oy + 'px'; } // the stick follows a thumb that slides off it
		knob.style.transform = `translate(${f.dx}px, ${f.dy}px)`; return;
	}
	const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
	if (f.b && f.far < SLACK) { f.dx += dx; f.dy += dy; f.far = Math.hypot(f.dx, f.dy); return; } // a plain tap never moves the aim
	look[0] += dx; look[1] += dy;
});
const up = (e, ok) => { const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); if (f.move) rest(); if (f.b) { f.b.classList.remove('on'); if (ok && !now(f.b.dataset.k)) tap[f.b.dataset.k] = true; } }; // portals go off when the finger lifts, so the same finger can aim first
box.addEventListener('pointerup', e => up(e, true)); box.addEventListener('pointercancel', e => up(e, false)); box.addEventListener('lostpointercapture', e => up(e, false));
addEventListener('blur', () => api.clear());
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') api.set(true); }, true);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) api.set(false); }, true);
addEventListener('keydown', () => api.set(false));
for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault()); // no zooming by accident on an iPhone
window.TOUCH = api;
})();
