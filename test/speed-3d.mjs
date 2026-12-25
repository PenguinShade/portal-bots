// Times how long Portal Bots 3D takes to work out and draw one picture on this computer's graphics card, with every portal open and in view.
// Run: npm run test:speed      It prints milliseconds for a 4K TV, the most work, and never fails. A 60-a-second screen gives each picture 16.7 ms.
// Add a name from SCREENS for another size, such as: npm run test:speed -- laptop
import fs from 'node:fs';
import { chromium } from 'playwright';

const ROOT = new URL('../', import.meta.url).pathname, TYPES = { js: 'text/javascript', html: 'text/html', json: 'application/json' };
const SCREENS = { tv4k: [1920, 1080, 2], tv: [1920, 1080, 1], laptop: [1512, 982, 2] }, only = process.argv[2] || 'tv4k';
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [name, [width, height, deviceScaleFactor]] of Object.entries(SCREENS).filter(([n]) => n === only)) {
	const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
	await page.route('**/*', r => { const p = new URL(r.request().url()).pathname, f = ROOT + (p.endsWith('/') ? p + 'index.html' : p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'text/plain' }) : r.fulfill({ status: 404 }); });
	await page.goto('http://portal-bots.test/3d/'); await page.waitForFunction(() => window.__game3d && !document.getElementById('loading'));
	const out = await page.evaluate(() => {
		const g = __game3d, gl = document.getElementById('c').getContext('webgl2'), dot = new Uint8Array(4), rows = [];
		window.requestAnimationFrame = () => 0; // only this test draws
		const mid = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], done = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
		for (const m of [0, 1, 2]) for (let i = 0; i < [ROOMS.SOLO, ROOMS.COOP, ROOMS.ARENAS][m].length; i++) {
			g.load(m, i); g.view.scale = 1; g.view.deep = 3; dispatchEvent(new Event('resize'));
			for (let n = 0; n < 60; n++) g.tick(1 / 60);
			for (const p of g.S.players) { // put both portals in front of the robot, close together, then look between them
				const spots = []; for (let a = 0; a < 63; a++) for (const t of [0, .25, -.2]) { p.yaw = a / 10; p.pitch = t; const s = g.S.aim(p); if (g.S.fits(p, p.keys[0], s)) spots.push([p.yaw, t, s.hit.t]); }
				const pair = spots.flatMap(a => spots.map(b => [a, b])).filter(([a, b]) => Math.abs(a[0] - b[0]) > .35 && Math.abs(a[0] - b[0]) < .9).sort((a, b) => a[0][2] + a[1][2] - b[0][2] - b[1][2])[0]; if (!pair) continue;
				pair.forEach(([yaw, pitch], n) => { p.yaw = yaw; p.pitch = pitch; g.S.shoot(p, n); }); p.yaw = (pair[0][0] + pair[1][0]) / 2; p.pitch = 0;
			}
			for (let n = 0; n < 30; n++) g.tick(1 / 60);
			const think = [], ask = [], all = []; let passes = 0, calls = 0;
			for (let n = 0; n < 24; n++) { done(); const a = performance.now(); g.tick(1 / 60); const b = performance.now(); g.view.R.info.reset(); g.view.R.info.autoReset = false; g.draw(1 / 60); const c = performance.now(); done(); const d = performance.now(); think.push(b - a); ask.push(c - b); all.push(d - a); passes = Math.max(passes, g.view.stats.passes); calls = g.view.R.info.render.calls; }
			rows.push({ room: ['1 Player ', '2 Players ', 'Battle '][m] + (i + 1), passes, calls, think: mid(think), ask: mid(ask), all: mid(all), worst: Math.max(...all) });
		}
		const e = gl.getExtension('WEBGL_debug_renderer_info'); return { rows, card: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?' };
	});
	console.log(`\n${name}, ${width * deviceScaleFactor} x ${height * deviceScaleFactor}, ${out.card}`);
	for (const r of out.rows) console.log(`${r.room.padEnd(13)} ${String(r.passes).padStart(3)} views ${String(r.calls).padStart(5)} draw calls   rules ${r.think.toFixed(1)}   asking ${r.ask.toFixed(1)}   whole picture ${r.all.toFixed(1)} ms (worst ${r.worst.toFixed(1)})`);
	await page.close();
}
await browser.close();
