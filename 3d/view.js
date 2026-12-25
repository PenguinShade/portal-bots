// Draws Portal Bots 3D. It only reads the game state from sim.js and never changes it.
// Portals are real windows: for each one the room is drawn again from the other side, through a stencil the shape of the portal.
(function () {
'use strict';
const T = THREE, { AIR, WHITE, DARK, GLASS, WATER, LAMP, MIRROR, HOLE, PW, PH, v: V } = PB;
const COL = { b: '#2f8cff', r: '#ff4d4d', b1: '#1c5fd6', b2: '#74c0fc', r1: '#c92a2a', r2: '#ff8787' };
const CH = { green: '#40c057', purple: '#9775fa', orange: '#ff922b', moon: '#fcc419' }; for (const k of Object.keys(CH)) CH[k + '2'] = CH[k]; // green2 is a second green: a gate can need both green buttons
const SKIN = [['#ffd43b', '#e8a700'], ['#74c0fc', '#1c7ed6'], ['#ffa8a8', '#e03131']];
const EXIT = ['#51cf66', '#4dabf7', '#ff6b6b'];

window.View = function (canvas) {
	const R = new T.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
	R.autoClear = false; R.sortObjects = true;
	const NEVER = new T.Plane(new T.Vector3(0, 1, 0), 1e6), clip = new T.Plane(); R.clippingPlanes = [NEVER];
	const mats = []; // every material drawn in the room follows the stencil level being drawn
	const M = m => { m.stencilWrite = true; m.stencilFunc = T.EqualStencilFunc; m.stencilRef = 0; m.stencilZPass = T.KeepStencilOp; m.userData.side = m.side; mats.push(m); return m; };
	const basic = o => M(new T.MeshBasicMaterial(o)), toon = o => M(new T.MeshLambertMaterial(o));

	/* ---------- painted textures ---------- */
	function paint(w, h, f, wrap) {
		const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
		const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
	}
	const tileTex = paint(128, 128, (g, s) => {
		g.fillStyle = '#e6d9b8'; g.fillRect(0, 0, s, s); g.fillStyle = '#fff8e6'; g.beginPath(); g.roundRect(3, 3, s - 6, s - 6, 9); g.fill();
		g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(9, s - 12); g.lineTo(9, 9); g.lineTo(s - 12, 9); g.stroke();
		g.strokeStyle = '#efe2c2'; g.beginPath(); g.moveTo(s - 8, 14); g.lineTo(s - 8, s - 8); g.lineTo(14, s - 8); g.stroke();
	});
	const slateTex = paint(128, 128, (g, s) => {
		g.fillStyle = '#434d69'; g.fillRect(0, 0, s, s); g.fillStyle = '#5c6887'; g.fillRect(2, 2, s - 4, s - 4);
		g.fillStyle = '#65718f'; g.fillRect(2, 2, s - 4, 3); g.fillRect(2, 2, 3, s - 4);
		for (const x of [20, s - 20]) for (const y of [20, s - 20]) { g.fillStyle = '#4a5571'; g.beginPath(); g.arc(x + 1, y + 2, 7, 0, 7); g.fill(); g.fillStyle = '#727f9f'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
	});
	const holeTex = paint(128, 128, (g, s) => { g.drawImage(slateTex.image, 0, 0); g.fillStyle = '#8d97ad'; g.beginPath(); g.arc(64, 76, 41, Math.PI, 0); g.lineTo(105, s); g.lineTo(23, s); g.fill(); g.fillStyle = '#12151f'; g.beginPath(); g.arc(64, 78, 33, Math.PI, 0); g.lineTo(97, s); g.lineTo(31, s); g.fill(); });
	const laneTex = paint(64, 64, (g, s) => { g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(8, 40); g.lineTo(32, 16); g.lineTo(56, 40); g.lineTo(56, 52); g.lineTo(32, 28); g.lineTo(8, 52); g.fill(); g.fillRect(0, 0, 3, s); g.fillRect(s - 3, 0, 3, s); }, true);
	const skyTex = paint(128, 128, (g, s) => { g.fillStyle = '#86bfe4'; g.fillRect(0, 0, s, s); g.fillStyle = '#93c9ea'; g.fillRect(1.5, 1.5, s - 3, s - 3); g.fillStyle = '#9dd0ef'; g.beginPath(); g.roundRect(10, 10, s - 20, s - 20, 14); g.fill(); });
	const lampTex = paint(64, 64, (g, s) => { g.fillStyle = '#93c9ea'; g.fillRect(0, 0, s, s); g.fillStyle = '#fffbe8'; g.beginPath(); g.roundRect(7, 7, s - 14, s - 14, 12); g.fill(); });
	const silverTex = paint(128, 128, (g, s) => { const q = g.createLinearGradient(0, 0, s, s); for (const [a, c] of [[0, '#b9cbe0'], [.3, '#eef5ff'], [.45, '#c3d4e8'], [.6, '#f7fbff'], [1, '#aebfd6']]) q.addColorStop(a, c); g.fillStyle = q; g.fillRect(0, 0, s, s); });
	const gleamTex = paint(256, 256, (g, s) => { g.clearRect(0, 0, s, s); g.fillStyle = 'rgba(205,228,255,.10)'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(255,255,255,.30)'; for (const [x, w] of [[.30, 26], [.44, 9]]) { g.lineWidth = w; g.beginPath(); g.moveTo(s * x - 40, s * .52 + 40); g.lineTo(s * x + 60, s * .52 - 60); g.stroke(); } });
	const glassTex = paint(128, 128, (g, s) => { g.clearRect(0, 0, s, s); g.fillStyle = 'rgba(150,215,255,.13)'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 3; g.strokeRect(1, 1, s - 2, s - 2); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 7; g.beginPath(); g.moveTo(26, 96); g.lineTo(96, 26); g.stroke(); });
	const barTex = paint(16, 64, (g, w, h) => { g.fillStyle = 'rgba(255,255,255,.38)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h * .55); }, true);
	const boxTex = paint(128, 128, (g, s) => {
		g.fillStyle = '#2f9e44'; g.fillRect(0, 0, s, s); g.fillStyle = '#69db7c'; g.beginPath(); g.roundRect(9, 9, s - 18, s - 18, 16); g.fill();
		g.fillStyle = '#1b4d28'; for (const x of [46, 82]) { g.beginPath(); g.arc(x, 54, 7, 0, 7); g.fill(); } g.strokeStyle = '#1b4d28'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(64, 66, 19, .3, Math.PI - .3); g.stroke();
	});
	const blobTex = paint(64, 64, (g, s) => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(10,14,30,.6)'); q.addColorStop(.5, 'rgba(10,14,30,.38)'); q.addColorStop(1, 'rgba(10,14,30,0)'); g.fillStyle = q; g.fillRect(0, 0, s, s); });

	const clockTex = paint(512, 64, () => {}); let clockSays = ''; // the time on the bomb, four times round
	function clock(text, on) {
		if (clockSays === text + on) return; clockSays = text + on; const c = clockTex.image, g = c.getContext('2d'); g.fillStyle = '#1a0d0d'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = on ? '#ff5a4d' : '#a8752f'; g.font = '800 42px ui-monospace, Menlo, Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
		for (let i = 0; i < 4; i++) g.fillText(text, 64 + i * 128, 35, 120); clockTex.needsUpdate = true;
	}
	const minutes = s => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;

	/* ---------- shared shapes ---------- */
	const rounded = (w, h, d, r) => { const s = new T.Shape(), x = w / 2 - r * .35, y = h / 2 - r * .35, q = r; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); const b = r * .35, g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 7 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
	const starShape = (r, depth) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * .47 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: r * .1, bevelThickness: r * .1, bevelSegments: 2 }); g.translate(0, 0, -depth / 2); return g; };
	const SHADES = 8, laneMat = (map, a) => M(new T.ShaderMaterial({ clipping: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: !!map, polygonOffsetFactor: -1, polygonOffsetUnits: -1, uniforms: { map: { value: map }, col: { value: new T.Color('#9775fa') }, eye: { value: new T.Vector3() }, tile: { value: new Float32Array(3) }, shade: { value: new Float32Array(SHADES * 4) }, n: { value: 0 } }, // a watcher's light, which stops at boxes and robots
		vertexShader: clipV + 'varying vec3 w; varying vec2 u; void main(){ u = uv; w = (modelMatrix * vec4(position, 1.)).xyz; vec4 mvPosition = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}',
		fragmentShader: clipF + `uniform sampler2D map; uniform vec3 col, eye, tile; uniform vec4 shade[${SHADES}]; uniform int n; varying vec3 w; varying vec2 u; void main(){
			#include <clipping_planes_fragment>
			vec2 d = w.xz - eye.xz; d += vec2(lessThan(abs(d), vec2(1e-4))) * 1e-4;
			for (int i = 0; i < ${SHADES}; i++) { if (i >= n) break; vec2 p = (shade[i].xy - eye.xz) / d, q = (shade[i].zw - eye.xz) / d, lo = min(p, q), hi = max(p, q); float a = max(lo.x, lo.y), b = min(hi.x, hi.y); if (a < b && b > 0. && a < 1.) discard; }
			gl_FragColor = vec4(col, ${map ? 'texture2D(map, vec2(u.x * tile.x, u.y * tile.y + tile.z)).a' : a.toFixed(2)});
			#include <colorspace_fragment>
		}` }));
	const cyl = new T.CylinderGeometry(1, 1, 1, 20), ball = new T.SphereGeometry(1, 18, 12), cube = new T.BoxGeometry(1, 1, 1), plane = new T.PlaneGeometry(1, 1), beamGeo = new T.CylinderGeometry(1, 1, 1, 10, 1, true); beamGeo.rotateX(Math.PI / 2); beamGeo.translate(0, 0, .5);
	const bodyGeo = rounded(.64, .78, .52, .22), starGeo = starShape(.26, .07), bigStar = starShape(.34, .1), smile = new T.TorusGeometry(.1, .018, 6, 14, Math.PI - .6); smile.rotateZ(Math.PI + .3);
	const mesh = (g, m, x, y, z, sx, sy, sz) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); if (sx != null) q.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); return q; };
	const flat = c => toon({ color: c }), glow = c => basic({ color: c });
	let tints = {}; const tint1 = (k, f) => tints[k] = tints[k] || f(); // the shop's things share one material for each colour in a room, however often they are tried on
	const mDark = flat('#39415a'), mGrey = flat('#8d97ad'), mWhite = flat('#ffffff'), mBlack = flat('#20242f'), mAnt = glow('#ff922b');

	/* ---------- portals ---------- */
	const clipV = '#include <clipping_planes_pars_vertex>\n', clipF = '#include <clipping_planes_pars_fragment>\n';
	const portalMat = (c, fill) => M(new T.ShaderMaterial({ clipping: true, transparent: true, depthWrite: false, uniforms: { col: { value: new T.Color(c) }, time: { value: 0 }, fill: { value: fill } },
		vertexShader: clipV + 'varying vec2 q; void main(){ q = position.xy * vec2(1.6, 2.5); vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}',
		fragmentShader: clipF + `uniform vec3 col; uniform float time, fill; varying vec2 q;
			void main(){
				#include <clipping_planes_fragment>
				float a = atan(q.y, q.x), d = (length(q / vec2(.56, .96)) - 1.) * .56;
				float wob = .012 * sin(a * 5. + time * 3.) + .008 * sin(a * 9. - time * 4.);
				float ring = smoothstep(.085 + wob, .045, abs(d - .045)), halo = exp(-max(d, 0.) * 11.) * step(0., d) * .55;
				float inside = smoothstep(.02, -.02, d), swirl = .5 + .5 * sin(a * 3. + length(q) * 9. - time * 2.5);
				vec3 c = mix(col, vec3(1.), ring * smoothstep(.04, .0, abs(d - .02)) * .7);
				float al = max(max(ring, halo), inside * fill);
				if (inside * fill > ring) c = mix(col * .35, col * .9, swirl * .6 + .2);
				gl_FragColor = vec4(c, al);
				#include <colorspace_fragment>
			}` }));
	const oval = new T.CircleGeometry(1, 40); oval.scale(.56, .96, 1);
	const markIn = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, depthWrite: false, depthTest: false }); markIn.stencilWrite = true; markIn.stencilFunc = T.EqualStencilFunc; markIn.stencilZPass = T.IncrementStencilOp;
	const markOut = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, depthWrite: false, depthTest: false }); markOut.stencilWrite = true; markOut.stencilFunc = T.EqualStencilFunc; markOut.stencilZPass = T.DecrementStencilOp; 
	const markZ = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, depthWrite: true, depthFunc: T.AlwaysDepth }); markZ.stencilWrite = true; markZ.stencilFunc = T.EqualStencilFunc;
	const wipeMat = new T.ShaderMaterial({ colorWrite: false, depthWrite: true, depthFunc: T.AlwaysDepth, vertexShader: 'void main(){ gl_Position = vec4(position.xy * 2., 1., 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }' }); wipeMat.stencilWrite = true; wipeMat.stencilFunc = T.EqualStencilFunc;
	const markScene = new T.Scene(), markMesh = new T.Mesh(oval, markIn), wipeScene = new T.Scene(), wipe = new T.Mesh(plane, wipeMat);
	markMesh.frustumCulled = wipe.frustumCulled = false; markMesh.matrixAutoUpdate = false; markScene.add(markMesh); wipeScene.add(wipe); markScene.matrixWorldAutoUpdate = false;
	const doors = {};
	for (const k in COL) {
		const g = new T.Group(), ring = new T.Mesh(plane.clone().scale(1, 1, 1), portalMat(COL[k], 0)); ring.scale.set(1.6, 2.5, 1); ring.material.uniforms.fill.value = 0;
		ring.renderOrder = 5; g.add(ring); g.visible = false; doors[k] = { g, ring, shape: oval, hw: PW, hh: PH };
	}

	let looking = []; // the room's mirrors, drawn like portals that look back into the same room

	/* ---------- the room ---------- */
	const DIP = .22; // how far the water stands below the top of its cell
	const water = M(new T.ShaderMaterial({ clipping: true, uniforms: { time: { value: 0 } },
		vertexShader: clipV + 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; vec4 mvPosition = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}',
		fragmentShader: clipF + `uniform float time; varying vec3 w;
			void main(){
				#include <clipping_planes_fragment>
				vec2 p = w.xz; float t = time * .8;
				float a = sin(p.x * 2.1 + t + sin(p.y * 1.7 - t)) + sin(p.y * 2.6 - t * 1.3 + sin(p.x * 1.3 + t * .7));
				float line = smoothstep(.16, .04, abs(a)), deep = .5 + .25 * a;
				vec3 c = mix(vec3(.03, .22, .62), vec3(.10, .43, .88), deep * .8); c = mix(c, vec3(.62, .88, 1.), line * .55);
				gl_FragColor = vec4(c, 1.);
				#include <colorspace_fragment>
			}` }));
	const waterSide = M(new T.ShaderMaterial({ clipping: true, transparent: true, uniforms: { time: water.uniforms.time }, // the water under the surface, where a glass or open side shows it. uv.y is how deep
		vertexShader: clipV + 'varying vec3 w; varying float deep; void main(){ deep = uv.y; w = (modelMatrix * vec4(position, 1.)).xyz; vec4 mvPosition = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}',
		fragmentShader: clipF + `uniform float time; varying vec3 w; varying float deep;
			void main(){
				#include <clipping_planes_fragment>
				float x = w.x + w.z, t = time * .8, ray = sin(x * 2.3 + deep * 1.6 + t * .6 + sin(x * .9 - t * .5)) * .5 + .5;
				vec3 c = mix(vec3(.10, .43, .88), vec3(.03, .20, .58), smoothstep(0., .85, deep)); c += vec3(.10, .20, .22) * ray * ray * exp(-deep * 2.2); c = mix(c, vec3(.62, .88, 1.), smoothstep(.05, .015, deep) * .8);
				gl_FragColor = vec4(c, .82);
				#include <colorspace_fragment>
			}` }));
	const mTile = basic({ map: tileTex, vertexColors: true }), mSlate = basic({ map: slateTex, vertexColors: true }), mSky = basic({ map: skyTex, vertexColors: true }), mLamp = basic({ map: lampTex }), mHole = basic({ map: holeTex, vertexColors: true });
	const mSilver = basic({ map: silverTex }), mGleam = basic({ map: gleamTex, transparent: true, depthWrite: false }), mFrame = basic({ color: '#e9f1fb' });
	const mGlass = basic({ map: glassTex, transparent: true, depthWrite: false });
	const mBlob = basic({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
	const mBox = toon({ map: boxTex }), mClock = basic({ map: clockTex });
	const band = new T.CylinderGeometry(1, 1, 1, 48, 1, true), shell = new T.SphereGeometry(1, 40, 28);
	const fire = (kind, blend) => M(new T.ShaderMaterial(Object.assign({ clipping: true, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, kind: { value: kind } },
		vertexShader: clipV + `uniform float t, kind; varying vec3 o; varying float lump; float n3(vec3 p){ return sin(p.x * 3.1 + sin(p.y * 2.3 + t * 2.)) * sin(p.y * 3.7 - t * 1.4 + sin(p.z * 2.9)) * sin(p.z * 3.3 + t + sin(p.x * 2.1)); }
			void main(){ o = position; lump = n3(position * 1.7) + .5 * n3(position * 4.1 + 3.); vec3 q = position * (1. + (kind < .5 ? .13 : .02) * lump); vec4 mvPosition = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}`,
		fragmentShader: clipF + `uniform float t, kind; varying vec3 o; varying float lump;
			void main(){
				#include <clipping_planes_fragment>
				float f = .5 + .5 * lump + .28 * sin(o.x * 17. + t * 5. + 4. * lump) * sin(o.y * 15. - t * 6.) * sin(o.z * 16. + t * 4.), hot = clamp(1.35 - t * .85 + f * .5, 0., 1.6);
				vec3 c = mix(vec3(.13, .07, .06), vec3(.85, .16, .03), smoothstep(.1, .6, hot)); c = mix(c, vec3(1., .55, .08), smoothstep(.5, .95, hot)); c = mix(c, vec3(1., .95, .7), smoothstep(.9, 1.4, hot));
				float a = kind < .5 ? .94 * (1. - smoothstep(1.7, 2.4, t)) : .75 * (1. - smoothstep(.1, .75, t));
				gl_FragColor = vec4(kind < .5 ? c : vec3(1., .93, .8), a);
				#include <colorspace_fragment>
			}` }, blend ? { blending: T.AdditiveBlending } : {})));
	const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
	const sideOf = n => n[0] ? [[0, 0, -n[0]], [0, 1, 0]] : n[1] ? [[1, 0, 0], [0, 0, -n[1]]] : [[n[2], 0, 0], [0, 1, 0]]; // right and up, seen from in front

	function bake(S) { // soft light: how much of each ceiling lamp and of the open room every corner can see
		const { W, H, D, grid } = S, solid = (x, y, z) => { if (x < 0 || y < 0 || z < 0 || x >= W || y >= H || z >= D) return true; const t = grid[x + W * (y + H * z)]; return t === WHITE || t === DARK || t === LAMP || t === MIRROR || t === HOLE; };
		function far(ox, oy, oz, dx, dy, dz, max) {
			let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz), t = 0; const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ax = Math.abs(1 / dx), ay = Math.abs(1 / dy), az = Math.abs(1 / dz);
			let mx = (dx > 0 ? x + 1 - ox : ox - x) * ax, my = (dy > 0 ? y + 1 - oy : oy - y) * ay, mz = (dz > 0 ? z + 1 - oz : oz - z) * az;
			for (let i = 0; i < 90; i++) { if (mx < my && mx < mz) { t = mx; mx += ax; x += sx; } else if (my < mz) { t = my; my += ay; y += sy; } else { t = mz; mz += az; z += sz; } if (t >= max) return max; if (solid(x, y, z)) return t; }
			return max;
		}
		const lamps = []; for (let i = 0; i < grid.length; i++) if (grid[i] === LAMP) { const x = i % W, y = Math.floor(i / W) % H, z = Math.floor(i / W / H); if (!solid(x, y - 1, z)) lamps.push([x + .5, y - .02, z + .5]); }
		const rays = []; for (let i = 0; i < 26; i++) { const u = (i + .5) / 26, r = Math.sqrt(u), a = i * 2.39996; rays.push([r * Math.cos(a) + .001, r * Math.sin(a) + .002, Math.sqrt(1 - u) + .01]); }
		const memo = new Map();
		const at = (p, n, inner) => { // inner: a point just inside the face, so rays never start on an edge
			const key = p.map(v => Math.round(v * 4)).join() + n.join() + inner.map(v => Math.round(v * 8)).join(), old = memo.get(key); if (old) return old;
			const [r, u] = sideOf(n), o = [0, 1, 2].map(i => p[i] + (inner[i] - p[i]) * .06 + n[i] * .015); let open = 0, lit = 0;
			for (const q of rays) { const d = [0, 1, 2].map(i => r[i] * q[0] + u[i] * q[1] + n[i] * q[2] + 1e-6), f = far(o[0], o[1], o[2], d[0], d[1], d[2], 6); open += 1 - Math.exp(-f * .55); }
			for (const l of lamps) { const d = V.sub(l, o), s = V.len(d), c = V.dot(d, n) / s; if (c <= .01) continue; const e = d.map(v => v / s + 1e-7); if (far(o[0], o[1], o[2], e[0], e[1], e[2], s - .1) < s - .15) continue; lit += c * (.35 + .65 * Math.abs(e[1])) / (5 + s * s * .3); }
			const res = [open / rays.length, lit]; memo.set(key, res); return res;
		};
		return at;
	}
	function faces(S, want, see) { const out = []; for (let x = 0; x < S.W; x++) for (let y = 0; y < S.H; y++) for (let z = 0; z < S.D; z++) if (want(S.cell(x, y, z))) for (const n of DIRS) { const ax = x + n[0], ay = y + n[1], az = z + n[2]; if (ax < 0 || ay < 0 || az < 0 || ax >= S.W || ay >= S.H || az >= S.D) continue; if (see(S.cell(ax, ay, az))) out.push([x, y, z, n]); } return out; }
	function geo(pos, uv, col) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (col) g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeBoundingSphere(); return g; }
	function blocks(list, light, N) {
		const pos = [], uv = [], raw = [];
		for (const [x, y, z, n] of list) {
			const c = [x + .5 + n[0] * .5, y + .5 + n[1] * .5, z + .5 + n[2] * .5], [r, u] = sideOf(n), P = (a, b) => [0, 1, 2].map(i => c[i] + r[i] * (a - .5) + u[i] * (b - .5));
			for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
				const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a / N, b / N]), L = light ? q.map(([a, b]) => light(P(a, b), n, c)) : null;
				const flip = L && L[0][0] + L[2][0] + L[0][1] * 4 + L[2][1] * 4 < L[1][0] + L[3][0] + L[1][1] * 4 + L[3][1] * 4;
				for (const k of flip ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3]) { pos.push(...P(...q[k])); uv.push(...q[k]); if (L) raw.push(L[k][0], L[k][1]); }
			}
		}
		return { pos, uv, raw };
	}

	let scene, S = null, items = {}, first = [];
	const sun = new T.HemisphereLight('#ffffff', '#a9b0d0', 2.9), key = new T.DirectionalLight('#fff3d6', 1.5); key.position.set(.4, 1, .55);

	const THIGH = .27, SHIN = .29, footGeo = rounded(.22, .17, .34, .08);
	function robot(skin, keys) {
		const g = new T.Group(), body = new T.Group(), main = flat(skin[0]), trim = flat(skin[1]);
		body.add(mesh(bodyGeo, main, 0, .2, 0)); const mast = new T.Group(); mast.position.y = .56; mast.add(mesh(cyl, mGrey, 0, .1, 0, .018, .2, .018), mesh(ball, mAnt, 0, .22, 0, .06)); body.add(mast);
		const face = new T.Group(), pupils = new T.Group();
		for (const s of [-1, 1]) { face.add(mesh(ball, mWhite, s * .14, .32, -.23, .125, .125, .06)); pupils.add(mesh(ball, mBlack, s * .14, .32, -.28, .055, .055, .025)); body.add(mesh(ball, trim, s * .37, .1, 0, .085, .13, .1)); }
		const mouth = mesh(smile, mBlack, 0, .15, -.262); face.add(mouth, pupils); body.add(face);
		const gun = new T.Group(); gun.add(mesh(cyl, mDark, 0, 0, -.08, .07, .3, .07)); gun.children[0].rotation.x = Math.PI / 2; const tip = glow(COL[keys[0]]); const t = mesh(cyl, tip, 0, 0, -.24, .075, .04, .075); t.rotation.x = Math.PI / 2; gun.add(t); gun.position.set(.42, .08, -.16); body.add(gun); const arms = body.children.filter(q => q.material === trim);
		const legs = [-1, 1].map(s => { const q = { s, foot: mesh(footGeo, trim), knee: mesh(ball, trim, 0, 0, 0, .085), thigh: mesh(cyl, mDark), shin: mesh(cyl, mDark) }; g.add(q.foot, q.knee, q.thigh, q.shin); return q; });
		g.add(body); return { g, body, face, pupils, legs, tip, gun, arms, mast, low: 0, clock: Math.random() * 9, gear: [] };
	}
	function dress(q, o) { // o: the ids of what this robot wears, by slot
		for (const g of q.gear) g.parent.remove(g); q.gear = []; q.mast.visible = !o.hat;
		for (const slot of ['hat', 'face', 'back']) if (o[slot]) { const g = make[o[slot]](), on = new T.Group(); on.add(g); on.userData = { slot, move: g.userData.move }; if (slot === 'hat') on.position.y = .575; (slot === 'face' ? q.face : q.body).add(on); q.gear.push(on); }
	}
	const wornBy = p => api.outfit ? api.outfit(p.who == null ? 0 : p.who + 1) : {};
	function outfit(q, p, o) { // puts it on, and makes the copies that show it halfway through a portal and flying to pieces
		if (q.twin) scene.remove(q.twin); if (q.loose) for (const l of q.loose) scene.remove(l.g); dress(q, o); q.twin = twin(q.g); scene.add(q.twin); q.boom = o.boom;
		q.twinFace = q.twin.children[q.g.children.indexOf(q.body)].children[q.body.children.indexOf(q.face)]; q.loose = loose(p.who == null ? SKIN[0] : SKIN[p.who + 1], o);
	}
	const UP = new T.Vector3(0, 1, 0), bone = (m, a, b, r) => { const d = V.sub(b, a), l = V.len(d); m.position.set(...V.add(a, V.mul(d, .5))); m.quaternion.setFromUnitVectors(UP, v3.set(...V.mul(d, 1 / l))); m.scale.set(r, l, r); };
	function pose(q, p, dt) { // the legs bend at the knee: the feet stay on the floor while the hips come down between them
		q.low += ((p.low ? 1 : 0) - q.low) * Math.min(1, dt * 11); const k = q.low, w = p.walk * 2.6, air = !p.ground, go = air ? 0 : Math.min(1, Math.hypot(p.v[0], p.v[2]) / 3), to = (a, b) => a + (b - a) * k;
		q.g.position.set(p.p[0], p.p[1] - p.h[1] + PB.BODY[1], p.p[2]); q.g.quaternion.setFromAxisAngle(UP, p.yaw);
		const drop = to(0, .475) - go * Math.abs(Math.sin(w)) * to(.05, .02), back = to(0, .07);
		q.body.position.set(0, -drop, back); q.body.rotation.x = V.clamp(p.pitch * .25, -.3, .3) * (1 - k * .5) - go * .06 - k * .16; q.body.rotation.z = Math.sin(w) * .05 * go; q.mast.rotation.x = k * 1.25;
		for (const l of q.legs) {
			const a = w + (l.s > 0 ? Math.PI : 0), x = l.s * to(.16, .27), z = to(-.02, .03) - Math.cos(a) * to(.22, .13) * go + (air ? .06 : 0), y = -.715 + Math.max(0, Math.sin(a)) * to(.15, .07) * go;
			l.foot.position.set(x, y, z - .04); l.foot.rotation.set(air ? -.45 : 0, -l.s * to(.05, .55), 0);
			const hip = [l.s * to(.16, .23), -.13 - drop, back - k * .1], ankle = [x, y + .07, z], line = V.sub(ankle, hip), d = V.clamp(V.len(line), .06, THIGH + SHIN - .002), dir = V.norm(line), at = V.clamp((THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d), -THIGH, THIGH);
			const want = [l.s * to(.12, .95), to(0, .45), to(-1, -.95)], out = V.norm(V.sub(want, V.mul(dir, V.dot(want, dir)))), knee = V.add(V.add(hip, V.mul(dir, at)), V.mul(out, Math.sqrt(Math.max(0, THIGH * THIGH - at * at))));
			l.knee.position.set(...knee); bone(l.thigh, hip, knee, .062); bone(l.shin, knee, ankle, .052);
		}
		q.pupils.position.y = V.clamp(p.pitch, -1, 1) * .045; q.tip.color.set(COL[p.last || p.keys[0]]); q.gun.rotation.x = p.pitch * .8 + k * .16; q.gun.position.y = .08 + k * .13; for (const m of q.arms) m.position.y = .1 + k * .13;
		q.clock += dt; for (const g of q.gear) { if (g.userData.slot === 'hat') g.scale.y = 1 - k * .62; if (g.userData.move) { const o = g.userData.o = g.userData.o || {}; Object.assign(o, { t: q.clock, p, low: k, dt }); g.userData.move(o); } } // a hat gets squashed under a low roof
	}
	const gearShape = n => { const s = new T.Shape(), at = (a, r, i) => s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = Math.PI / n; at(a, .8, i); at(a + w * .85, .8, 1); at(a + w * 1.05, 1.08, 1); at(a + w * 1.8, 1.08, 1); } const g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -.15); return g; };
	const gears = [gearShape(8), gearShape(11)], nutGeo = new T.CylinderGeometry(1, 1, .7, 6), coil = (() => { // a wire wound round and round
		const pos = [], at = (i, k) => { const a = i / 60 * Math.PI * 9, b = k / 5 * Math.PI * 2, r = .085 + Math.cos(b) * .017; return [Math.cos(a) * r, (i / 60 - .5) * .34 + Math.sin(b) * .017, Math.sin(a) * r]; };
		for (let i = 0; i < 60; i++) for (let k = 0; k < 5; k++) for (const [x, y] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) pos.push(...at(i + x, k + y)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
	})();
	function loose(skin, o = {}) { // everything that flies out of a robot that is shot: [the thing, its size, how well it bounces]. o.boom swaps the gears and springs for something from the star shop
		const main = flat(skin[0]), trim = flat(skin[1]), gold = flat('#ffc53d'), steel = flat('#c3cbdb'), copper = flat('#e07b39'), out = [], add = (g, r, b) => { g.visible = false; scene.add(g); out.push({ g, r, b, p: [0, 0, 0], v: [0, 0, 0], q: [0, 0, 0, 1], w: [0, 1, 0], s: 0, t: 99 }); };
		const head = new T.Group(); head.add(mesh(bodyGeo, main), mesh(ball, mBlack, 0, -.06, -.26, .06, .08, .03)); for (const s of [-1, 1]) head.add(mesh(ball, mWhite, s * .15, .12, -.23, .15, .15, .07), mesh(ball, mBlack, s * .15 + .05, .12 + s * .06, -.29, .045, .045, .02)); add(head, .3, .45); // still surprised
		const mast = new T.Group(); mast.add(mesh(cyl, mGrey, 0, 0, 0, .018, .22, .018), mesh(ball, mAnt, 0, .13, 0, .06)); add(mast, .07, .6); const gun = new T.Group(); gun.add(mesh(cyl, mDark, 0, 0, 0, .07, .3, .07), mesh(cyl, glow('#ffffff'), 0, .16, 0, .05, .03, .05)); add(gun, .08, .4);
		if (o.hat) add(make[o.hat](), .15, .45); const some = (n, f, r, b, more) => { for (let i = 0; i < n; i++) { const g = new T.Group(); g.add(f(i)); add(g, r, b); Object.assign(out[out.length - 1], more && more(i)); } };
		if (o.boom === 'confetti') some(8, i => mesh(coil, tint1('s' + i % 4, () => flat(PARTY[i % 4])), 0, 0, 0, .8), .08, .5, () => ({ fall: 5, drag: 1.2 })); if (o.boom === 'popcorn') some(46, () => make.kernel(), .06, .45, i => ({ late: i * .028, up: 1.5 }));
		if (o.boom === 'bubbles') some(34, i => make.bubble(.07 + i % 5 * .03, 0, 0, 0), .1, .8, i => ({ fall: -1.6, drag: 1.5, life: 2 + i % 7 * .45, late: i * .02 })); if (o.boom === 'ducks') some(16, i => { const d = make.duck(); d.scale.setScalar(.55 + i % 3 * .12); d.position.y = -.1; return d; }, .13, .78, i => ({ late: i * .03 }));
		if (o.boom && o.boom !== 'fireworks') return out;
		for (let i = 0; i < 2; i++) { add(mesh(ball, trim, 0, 0, 0, .085, .13, .1), .09, .6); add(mesh(footGeo, trim), .09, .35); for (const l of [.27, .29]) add(mesh(cyl, mDark, 0, 0, 0, .055, l, .055), .06, .4); add(mesh(ball, trim, 0, 0, 0, .085), .085, .75); }
		for (const [k, r, m] of [[1, .24, gold], [0, .18, steel], [0, .15, copper], [1, .16, steel], [0, .11, gold], [0, .1, copper], [1, .13, gold]]) { const g = new T.Group(), hub = mesh(cyl, mBlack, 0, 0, 0, r * .32, r * .34, r * .32); hub.rotation.x = Math.PI / 2; g.add(mesh(gears[k], m, 0, 0, 0, r), hub); add(g, r * .5, .5); }
		for (const m of [steel, gold, steel]) add(mesh(coil, m), .1, .86); for (let i = 0; i < 6; i++) add(mesh(nutGeo, i % 2 ? steel : gold, 0, 0, 0, .05), .04, .6); const cell = new T.Group(); cell.add(mesh(cyl, flat('#51cf66'), 0, 0, 0, .07, .2, .07), mesh(cyl, steel, 0, .11, 0, .03, .03, .03)); add(cell, .07, .4); return out;
	}
	function fling(parts, e) { for (const o of parts) { const a = Math.random() * 6.3, s = 1.2 + Math.random() * 3.6; o.p = V.add(e.p, [Math.cos(a) * .2, Math.random() * .9 - .35, Math.sin(a) * .2]); o.v = V.add([Math.cos(a) * s, 3.2 + Math.random() * 4.2, Math.sin(a) * s], V.mul(e.d, 1.8)); o.q = V.qaxis(0, 1, 0, e.yaw); o.w = V.norm([Math.random() - .5, Math.random() - .5, Math.random() - .5]); o.s = 4 + Math.random() * 16; o.t = -(o.late || 0); if (o.up) o.v[1] += o.up; } }
	function tumble(o, dt) { // it falls, bounces off floors and walls, and after a while it is gone
		const life = o.life || 7; o.t += dt; o.g.visible = o.t > 0 && o.t < life; if (!o.g.visible) return; const wet = S.cell(...o.p.map(Math.floor)) === WATER; o.v[1] -= (o.fall != null ? o.fall : wet ? 2 : 15) * dt; if (o.drag) o.v = V.mul(o.v, Math.exp(-dt * o.drag)); if (wet) o.v = V.mul(o.v, Math.exp(-dt * 3));
		for (let i = 0; i < 3; i++) { const q = o.p.slice(), d = o.v[i] * dt; q[i] += d + Math.sign(d) * o.r; if (!S.hard(S.cell(...q.map(Math.floor)))) { o.p[i] += d; continue; } if (i === 1 && d < 0) { o.v[0] *= .78; o.v[2] *= .78; o.s *= .72; } o.v[i] = Math.abs(o.v[i]) < .7 ? 0 : -o.v[i] * o.b; }
		o.q = V.qmul(V.qaxis(...o.w, o.s * dt), o.q); o.g.position.set(...o.p); o.g.quaternion.set(...o.q); const k = Math.min(1, (life - o.t) * 3); if (o.g.isMesh) { o.size = o.size || o.g.scale.clone(); o.g.scale.copy(o.size).multiplyScalar(k); } else o.g.scale.setScalar(k);
	}
	function sweeperModel() { // Tess's cleaning robot: a round body, a clear dust tank that keeps the colour of the last portal it swept up, two brushes and one eye
		const g = new T.Group(), body = new T.Group(), head = new T.Group(), shell = flat('#f1f3f5'), dark = flat('#343a40'), trim = flat('#f76707'), bristle = flat('#ffd43b'), eye = basic({ color: '#ff3b30' }), lamp = basic({ color: '#51cf66' }), dust = basic({ color: '#868e96', transparent: true, opacity: .8 });
		body.add(mesh(cyl, dark, 0, -.27, 0, .27, .06, .27), mesh(cyl, shell, 0, -.15, 0, .31, .18, .31), mesh(cyl, trim, 0, -.17, 0, .322, .05, .322), mesh(cyl, shell, 0, -.05, .02, .25, .05, .25), mesh(ball, dust, 0, 0, .1, .17, .15, .15), mesh(cyl, dark, 0, .02, .1, .175, .025, .155), mesh(ball, lamp, 0, .15, .1, .028), head);
		const roller = mesh(cyl, trim, 0, -.3, -.13, .045, .36, .045); roller.rotation.z = Math.PI / 2; body.add(roller); for (const s of [-1, 1]) { const w = mesh(cyl, dark, s * .27, -.24, .08, .1, .07, .1); w.rotation.z = Math.PI / 2; body.add(w); }
		const brushes = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * .2, -.29, -.24); b.add(mesh(cyl, trim, 0, .02, 0, .045, .05, .045)); for (let i = 0; i < 5; i++) { const q = new T.Group(); q.rotation.y = i * Math.PI * .4; q.add(mesh(cube, bristle, 0, 0, .09, .022, .022, .13)); b.add(q); } body.add(b); return b; });
		head.position.set(0, -.02, -.13); const eyes = new T.Group(); eyes.position.set(0, .15, -.03); head.add(mesh(cyl, dark, 0, .03, 0, .035, .14, .035), mesh(ball, shell, 0, .16, 0, .15, .14, .13), eyes); eyes.add(mesh(ball, mBlack, 0, 0, -.06, .11, .1, .06), mesh(ball, eye, 0, 0, -.1, .062, .062, .035), mesh(ball, mWhite, .022, .024, -.13, .014)); // the head turns on its own, so a Sweeper that tips up still looks at you
		const brow = mesh(cube, trim, 0, .24, -.09, .25, .035, .1); brow.rotation.x = .35; head.add(brow); g.add(body); return { g, body, head, eyes, brow, brushes, roller, lamp, dust, eye };
	}
	function poseSweeper(b, time) {
		const q = items.sweeper; q.g.visible = !!b; if (!b) return; const asleep = b.wake > 0, spin = S.caught ? time * 22 : b.walk * 16;
		q.g.position.set(...b.p); q.g.quaternion.setFromAxisAngle(UP, b.yaw); q.body.rotation.x = b.climb * 1.45; q.body.rotation.z = asleep ? 0 : Math.sin(b.walk * 9) * .03; q.head.rotation.x = S.caught ? -b.climb * 1.45 : asleep ? -.45 : 0; q.head.rotation.y = asleep || S.caught ? 0 : Math.sin(time * 1.9) * .3;
		q.body.position.set(0, asleep ? 0 : Math.sin(time * 40) * .004, -b.climb * .16); q.eyes.scale.y = asleep ? .16 : 1; q.brow.visible = !asleep; q.lamp.color.set(asleep ? Math.sin(time * 7) > 0 ? '#51cf66' : '#2b5a35' : '#ff922b'); q.brushes.forEach((o, i) => { o.rotation.y = i ? -spin : spin; }); q.roller.rotation.x = spin;
	}
	const crescent = (() => { const s = new T.Shape(); for (let i = 0; i <= 24; i++) { const a = -2.2 + i / 24 * 4.4; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * -1, Math.sin(a)); } for (let i = 24; i >= 0; i--) { const a = -1.55 + i / 24 * 3.1; s.lineTo(Math.cos(a) * -.72 + .5, Math.sin(a) * .84); } const g = new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }); return g; })();
	function mouseModel() { // a tin mouse with a key in its back that turns while it runs
		const g = new T.Group(), tin = flat('#adb5bd'), dark = flat('#6c757d'), pink = flat('#ffa8c5'), body = new T.Group(); body.add(mesh(ball, tin, 0, 0, .03, .19, .17, .25), mesh(ball, tin, 0, -.02, -.17, .11, .1, .11), mesh(ball, pink, 0, -.02, -.28, .03, .03, .03));
		for (const s of [-1, 1]) body.add(mesh(ball, tin, s * .12, .15, -.08, .085, .085, .03), mesh(ball, pink, s * .12, .15, -.1, .055, .055, .02), mesh(ball, mBlack, s * .06, .04, -.25, .022, .026, .02), mesh(cyl, dark, s * .15, -.15, .12, .07, .05, .07), mesh(cyl, dark, s * .13, -.15, -.12, .06, .05, .06)); for (const w of body.children.slice(-2).concat(body.children.slice(-7, -5))) w.rotation.z = Math.PI / 2;
		const tail = mesh(cyl, pink, 0, .02, .36, .014, .22, .014); tail.rotation.x = 1.2; const key = new T.Group(); key.add(mesh(cyl, flat('#ffc53d'), 0, .08, 0, .02, .16, .02), mesh(ball, flat('#ffc53d'), -.06, .19, 0, .065, .05, .02), mesh(ball, flat('#ffc53d'), .06, .19, 0, .065, .05, .02)); key.position.set(0, .14, .08); body.add(tail, key); g.add(body); return { g, key, body };
	}
	function watcherModel() { // one big eye on a purple stand
		const g = new T.Group(), body = new T.Group(), m = flat('#7950f2'), eye = basic({ color: '#e5dbff' }), pupil = flat('#20242f'), lamp = basic({ color: '#b197fc' }); body.add(mesh(cyl, flat('#4a3a8c'), 0, .08, 0, .36, .16, .36), mesh(bodyGeo, m, 0, .68, 0, 1.05, 1.3, 1.1), mesh(ball, mWhite, 0, 1, -.27, .25, .25, .13), mesh(ball, lamp, 0, 1, -.36, .15, .15, .07), mesh(ball, pupil, 0, 1, -.41, .075, .075, .04));
		const lid = mesh(ball, m, 0, 1.02, -.27, .27, .27, .17), cross = new T.Group(); cross.add(...[.8, -.8].map(a => { const q = mesh(cube, pupil, 0, 0, 0, .07, .4, .05); q.rotation.z = a; return q; })); cross.position.set(0, 1, -.44); lid.visible = cross.visible = false; body.add(lid, cross, mesh(cyl, mGrey, 0, 1.28, 0, .02, .2, .02), mesh(ball, lamp, 0, 1.4, 0, .07)); g.add(body);
		const lm = laneMat(laneTex), air = laneMat(null, .1), lane = new T.Group(), floor = mesh(plane, lm), box = mesh(cube, air); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; box.renderOrder = 4; lane.add(floor, box); return { g, body, lamp, lid, cross, pupil, lane, floor, box, lm, air, eye };
	}
	function bombModel() { // a black ball with the time round its middle and a burning fuse
		const g = new T.Group(), iron = flat('#2b303c'), rim = flat('#e03131'); g.add(mesh(ball, iron, 0, 0, 0, .4), mesh(band, mClock, 0, 0, 0, .415, .2, .415)); g.children[1].rotation.y = -Math.PI / 4; // a whole time faces whoever carries it, and what they carry turns with them in quarters
		for (const s of [-1, 1]) g.add(mesh(cyl, rim, 0, s * .115, 0, .412, .03, .412)); const cap = new T.Group(); cap.add(mesh(cyl, mGrey, 0, .4, 0, .11, .1, .11), mesh(cyl, flat('#c9a36a'), .03, .5, 0, .022, .16, .022)); cap.children[1].rotation.z = -.35; cap.rotation.z = -.25; g.add(cap);
		const spark = mesh(ball, glow('#ffe066'), .06, .58, 0, .06); cap.add(spark); return { g, spark };
	}
	const FIRE = .95; // how fast the fireball swells
	const reaches = d => -Math.log(1 - Math.min(.95, Math.max(0, d - .4) / Math.hypot(S.W, S.H, S.D))) / FIRE; // when it gets to something this far away
	function sparks(p) { if (Math.random() < .5) burst(p, 1, ['#ffe066', '#ffffff', '#ff922b'], 1.6, 1.4, .35, .3); }
	const twin = q => { const c = q.clone(); c.matrixAutoUpdate = false; c.visible = false; return c; };

	function wires(S) { // a dashed line along the floors and walls from each button and target to the gates it works
		const out = []; for (const { s, path } of PB.wires(S)) { if (!path) continue;
			const pos = [], uv = [], w = .07, rib = (a, b, n) => { const s = V.mul(V.norm(V.cross(V.sub(b, a), n)), w), q = [V.sub(a, s), V.add(a, s), V.add(b, s), V.sub(b, s)].map(p => V.add(p, V.mul(n, .012))); for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); uv.push(0, 0); } };
			for (let i = 0; i + 1 < path.length; i++) {
				const a = path[i], b = path[i + 1], ca = V.add(V.add(a.c, [.5, .5, .5]), V.mul(a.n, .5)), cb = V.add(V.add(b.c, [.5, .5, .5]), V.mul(b.n, .5)), m = V.add(ca, V.mul(b.t, .5));
				const dash = (p, q, n) => { for (const [u0, u1] of [[.08, .42], [.58, .92]]) rib(V.add(p, V.mul(V.sub(q, p), u0)), V.add(p, V.mul(V.sub(q, p), u1)), n); };
				if (i || !s.light) dash(ca, m, a.n); dash(m, cb, b.n);
			}
			if (!pos.length) continue;
			const mat = basic({ color: '#7d88a3', side: T.DoubleSide }), me = new T.Mesh(geo(pos, uv), mat); out.push({ me, mat, ch: s.ch });
		}
		return out;
	}

	function markGeo(m) { // a dashed outline the size of a portal, with a small bull's-eye when it faces a target
		const pos = [], uv = [], r = V.cross([0, 1, 0], m.n), at = (a, k, w, h) => V.add(V.add(V.add(m.c, V.mul(r, Math.cos(a) * w * k)), [0, Math.sin(a) * h * k, 0]), V.mul(m.n, .008));
		const arc = (a0, a1, k0, k1, w, h) => { const q = [at(a0, k0, w, h), at(a0, k1, w, h), at(a1, k1, w, h), at(a1, k0, w, h)]; for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); uv.push(0, 0); } };
		for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) { const a = (i + j * .2) / 14 * Math.PI * 2; arc(a, a + .2 / 14 * Math.PI * 2, .84, 1, .6, 1); }
		if (m.kind === 'target') for (let i = 0; i < 24; i++) { const a = i / 12 * Math.PI, b = (i + 1) / 12 * Math.PI; arc(a, b, .72, 1, .24, .24); arc(a, b, 0, .36, .24, .24); }
		return geo(pos, uv);
	}

	const temp = []; // materials made for one room, let go with it
	function build(sim) {
		if (scene) scene.traverse(o => { if (o.isMesh && o.userData.own) o.geometry.dispose(); });
		while (temp.length) { const m = temp.pop(); m.dispose(); mats.splice(mats.indexOf(m), 1); }
		const mark = mats.length; tints = {}; soon.length = 0; S = sim; scene = new T.Scene(); scene.matrixWorldAutoUpdate = false; scene.add(sun, key, key.target); first = [];
		const see = t => t === AIR || t === GLASS || t === WATER, light = bake(S), own = m => { m.userData.own = true; scene.add(m); return m; };
		const edge = f => f[0] === 0 || f[2] === 0 || f[0] === S.W - 1 || f[2] === S.D - 1 || f[1] === S.H - 1, holes = faces(S, q => q === HOLE, see), dark = [...faces(S, q => q === DARK, see), ...holes.filter(f => f[3][1])]; // the outer walls and ceiling are painted like the sky in the 2D game
		const parts = [[faces(S, q => q === WHITE, see), mTile], [dark.filter(f => !edge(f)), mSlate], [dark.filter(edge), mSky], [holes.filter(f => !f[3][1]), mHole]].map(([f, m]) => [blocks(f, light, 2), m]);
		const all = []; for (const [p] of parts) for (let i = 1; i < p.raw.length; i += 2) all.push(p.raw[i]); all.sort((a, b) => a - b);
		const top = all[Math.floor(all.length * .93)] || 1;
		for (const [p, m] of parts) { const col = []; for (let i = 0; i < p.raw.length; i += 2) { const a = Math.pow(p.raw[i], 1.25), l = Math.min(1.25, p.raw[i + 1] / top); col.push(a * .56 + l * .56, a * .58 + l * .52, a * .66 + l * .43); } if (p.pos.length) own(new T.Mesh(geo(p.pos, p.uv, col), m)); }
		const lm = blocks(faces(S, q => q === LAMP, see), null, 1); if (lm.pos.length) own(new T.Mesh(geo(lm.pos, lm.uv), mLamp));
		const gl = blocks(faces(S, q => q === GLASS, t => t === AIR || t === WATER), null, 1); if (gl.pos.length) { const q = own(new T.Mesh(geo(gl.pos, gl.uv), mGlass)); q.renderOrder = 3; }
		const wt = blocks(faces(S, q => q === WATER, t => t === AIR).filter(f => f[3][1] === 1), null, 1); if (wt.pos.length) { const q = own(new T.Mesh(geo(wt.pos, wt.uv), water)); q.position.y = -DIP; }
		const wet = faces(S, q => q === WATER, t => t === AIR || t === GLASS).filter(f => f[3][1] < 1), ws = blocks(wet, null, 1);
		wet.forEach(([x, y, z], f) => { let top = y + 1 - DIP; while (S.cell(x, Math.ceil(top), z) === WATER) top++; for (let i = f * 6; i < f * 6 + 6; i++) ws.uv[i * 2 + 1] = top - (ws.pos[i * 3 + 1] = Math.min(ws.pos[i * 3 + 1], top)); }); // no higher than the surface, and each corner knows how far under it is
		if (ws.pos.length) own(new T.Mesh(geo(ws.pos, ws.uv), waterSide)).renderOrder = 2;
		for (const q of S.panes) { const c = V.mul(V.add(q.a, q.b), .5), d = V.sub(q.b, q.a), g = mesh(cube, mGlass, ...c, ...d); g.renderOrder = 3; scene.add(g, mesh(cube, mFrame, c[0], q.b[1] - .025, c[2], d[0] + (q.n[0] ? .04 : 0), .05, d[2] + (q.n[2] ? .04 : 0))); } // the thin glass that holds water in, with a rim along the top
		const sv = blocks(faces(S, q => q === MIRROR, see), null, 1); if (sv.pos.length) own(new T.Mesh(geo(sv.pos, sv.uv), mSilver)); // shows only where a mirror is too deep inside other pictures to reflect
		looking = S.mirrors.map(P => {
			const g = new T.Group(), basis = new T.Matrix4().makeBasis(new T.Vector3(...P.r), new T.Vector3(...P.up), new T.Vector3(...P.n)), gleam = mesh(plane, mGleam, 0, 0, .004, 2 * P.hw, 2 * P.hh, 1); gleam.renderOrder = 3; g.add(gleam);
			for (const s of [-1, 1]) g.add(mesh(cube, mFrame, s * P.hw, 0, .01, .13, 2 * P.hh + .13, .06), mesh(cube, mFrame, 0, s * P.hh, .01, 2 * P.hw + .13, .13, .06));
			g.quaternion.setFromRotationMatrix(basis); g.position.set(...V.add(P.c, V.mul(P.n, .01))); scene.add(g);
			const at = new T.Matrix4().compose(new T.Vector3(...V.add(P.c, V.mul(P.n, .008))), g.quaternion, new T.Vector3(2 * P.hw, 2 * P.hh, 1)), [x, y, z] = P.n, d = 2 * V.dot(P.c, P.n);
			const flip = new T.Matrix4().set(1 - 2 * x * x, -2 * x * y, -2 * x * z, d * x, -2 * x * y, 1 - 2 * y * y, -2 * y * z, d * y, -2 * x * z, -2 * y * z, 1 - 2 * z * z, d * z, 0, 0, 0, 1);
			return { P, at, flip, shape: plane, hw: P.hw, hh: P.hh, linked: true, mirror: true };
		});
		items = { bots: [], boxes: [], gates: [], buttons: [], pads: [], exits: [], stars: [], targets: [], wires: wires(S), beams: [], blobs: [], pings: [], tracers: [], marks: [], watchers: [], fans: [], tubes: [], foam: null, zaps: [], shields: [] };
		for (const m of S.R.marks) items.marks.push({ m, q: own(new T.Mesh(markGeo(m), basic({ color: '#e8590c', side: T.DoubleSide }))) });
		for (const w of items.wires) own(w.me);
		for (const p of S.players) { const q = robot(p.who == null ? SKIN[0] : SKIN[p.who + 1], p.keys); scene.add(q.g); outfit(q, p, wornBy(p)); q.grow = 1; items.bots.push(q); }
		items.sweeper = sweeperModel(); items.sweeper.g.visible = false; scene.add(items.sweeper.g);
		if (S.bomb) { items.fire = mesh(shell, fire(0)); items.shock = mesh(shell, fire(1, true)); for (const q of [items.shock, items.fire]) { q.visible = false; q.renderOrder = 7; scene.add(q); } items.puffs = Array.from({ length: 6 }, () => { const q = mesh(shell, fire(0)); q.visible = false; q.renderOrder = 7; scene.add(q); return { q, at: 0 }; }); }
		for (const b of S.boxes) { if (b.mouse) { const { g, key, body } = mouseModel(), t = twin(g); scene.add(g, t); items.boxes.push({ g, twin: t, key, body }); continue; } if (b.bomb) { const { g, spark } = bombModel(), t = twin(g); scene.add(g, t); items.boxes.push({ g, twin: t, spark }); continue; } const g = mesh(rounded(.8, .8, .8, .1), mBox); g.geometry.userData = {}; const uv = g.geometry.attributes.uv, ps = g.geometry.attributes.position, nn = g.geometry.attributes.normal; for (let i = 0; i < uv.count; i++) { const n = [nn.getX(i), nn.getY(i), nn.getZ(i)].map(Math.abs), x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i); const [a, c] = n[1] > n[0] && n[1] > n[2] ? [x, z] : n[0] > n[2] ? [z, y] : [x, y]; uv.setXY(i, a / .8 + .5, c / .8 + .5); } g.userData.own = true; const t = twin(g); scene.add(g, t); items.boxes.push({ g, twin: t }); }
		for (const g of S.gates) {
			const size = V.sub(g.b, g.a), long = g.axis === 1 ? 0 : 1, m = basic({ map: barTex.clone(), color: CH[g.ch[0]], transparent: true }); m.map.repeat.set(1, size[long] * 2.5); m.map.needsUpdate = true; if (g.axis === 1) m.map.rotation = Math.PI / 2;
			const q = mesh(cube, m); q.renderOrder = 2; scene.add(q); items.gates.push({ q, size, long });
		}
		for (const b of S.buttons) { const m = toon({ color: CH[b.ch] }), g = new T.Group(); g.add(mesh(cyl, mGrey, 0, .025, 0, .68, .05, .68)); const top = mesh(cyl, m, 0, .11, 0, .54, .14, .54); g.add(top); g.position.set(...b.p); scene.add(g); const q = { top, m }; items.buttons.push(q);
			if (b.ch === 'moon') { const c = mesh(crescent, mWhite, .04, .185, 0, .3, .3, .1); c.rotation.x = -Math.PI / 2; g.add(c); q.sign = c; }
			if (b.clock) { q.hand = new T.Group(); if (!q.sign) q.hand.add(mesh(cyl, mWhite, 0, 0, 0, .4, .03, .4)); q.hand.add(mesh(cube, mBlack, 0, .02, -.15, .06, .03, .3)); q.hand.position.y = .2; g.add(q.hand); q.dots = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, d = mesh(ball, q.glow = q.glow || basic({ color: CH[b.ch] }), Math.sin(a) * .8, .05, -Math.cos(a) * .8, .07); g.add(d); return d; }); } // twelve lights round it go out one by one
		}
		for (const w of S.watchers) { const q = watcherModel(); q.g.position.set(...w.p); q.g.quaternion.setFromAxisAngle(UP, Math.atan2(-w.d[0], -w.d[2])); scene.add(q.g, q.lane); q.lane.quaternion.copy(q.g.quaternion); items.watchers.push(q); }
		for (const e of S.R.vents) { const g = new T.Group(), fan = new T.Group(); g.add(mesh(cyl, mDark, 0, .05, 0, .5, .1, .5), mesh(cyl, flat('#22b8cf'), 0, .08, 0, .46, .1, .46), mesh(cyl, mDark, 0, .1, 0, .38, .08, .38)); for (let i = 0; i < 4; i++) { const f = mesh(cube, mGrey, 0, .15, 0, .7, .02, .12); f.rotation.y = i * Math.PI / 4; fan.add(f); } g.add(fan); g.quaternion.setFromUnitVectors(UP, v3.set(...e.dir)); g.position.set(...V.add(V.add(e.cell, [.5, .5, .5]), V.mul(e.dir, .5))); scene.add(g); items.fans.push(fan); }
		if (S.R.vents.length) { const tube = basic({ color: '#66d9e8', transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide }), skin = basic({ color: '#d5f8ff', transparent: true, opacity: .55, depthWrite: false }); for (let i = 0; i < 10; i++) { const q = new T.Mesh(beamGeo, tube); q.renderOrder = 4; q.visible = false; scene.add(q); items.tubes.push(q); } items.foam = new T.InstancedMesh(ball, skin, 240); items.foam.frustumCulled = false; items.foam.renderOrder = 4; items.foam.count = 0; scene.add(items.foam); }
		for (const q of S.R.pads) { const g = new T.Group(), m = flat('#f06595'); g.add(mesh(cyl, mDark, 0, .02, 0, .85, .04, .85)); const top = new T.Group(); top.add(mesh(cyl, m, 0, .1, 0, .72, .1, .72), mesh(cyl, flat('#ffdeeb'), 0, .155, 0, .42, .02, .42)); g.add(top); g.position.set(...q.p); scene.add(g); items.pads.push({ top }); }
		for (const e of S.R.exits) {
			const c = EXIT[e.who == null ? 0 : e.who + 1], g = new T.Group(); g.add(mesh(cyl, flat(c), 0, .03, 0, .8, .06, .8), mesh(cyl, mWhite, 0, .035, 0, .62, .07, .62));
			const m = M(new T.ShaderMaterial({ clipping: true, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { col: { value: new T.Color(c) }, time: { value: 0 }, on: { value: 0 } }, vertexShader: clipV + 'varying float h; varying vec3 o; void main(){ o = position; h = position.y + .5; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}', fragmentShader: clipF + 'uniform vec3 col; uniform float time, on; varying float h; varying vec3 o; void main(){\n#include <clipping_planes_fragment>\nfloat r = .75 + .25 * sin(h * 18. - time * 4.); gl_FragColor = vec4(mix(col, vec3(1.), .25), (1. - h) * (1. - h) * r * (.42 + on * .2));\n#include <colorspace_fragment>\n}' }));
			const col = mesh(new T.CylinderGeometry(1, 1, 1, 28, 1, true), m, 0, 1.25, 0, .74, 2.4, .74); col.geometry.userData = {}; col.userData.own = true; col.renderOrder = 4; const st = mesh(bigStar, glow(c), 0, 2.2, 0); g.add(col, st); g.position.set(...e.p); scene.add(g); items.exits.push({ g, m, st, who: e.who });
		}
		for (const s of S.stars) { const g = mesh(starGeo, toon({ color: '#ffd43b', emissive: '#8a6200' }), ...s.p); scene.add(g); items.stars.push(g); }
		const stand = (q, c, n) => { q.position.set(...c); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...n)); };
		for (const e of S.R.emitters) { const g = new T.Group(); g.add(mesh(cyl, mDark, 0, .08, 0, .36, .16, .36), mesh(cyl, flat('#ffa94d'), 0, .17, 0, .25, .08, .25), mesh(cyl, glow('#ffffff'), 0, .2, 0, .12, .06, .12)); stand(g, V.add(V.add(e.cell, [.5, .5, .5]), V.mul(e.dir, .5)), e.dir); scene.add(g); }
		for (const r of S.receivers) { const g = new T.Group(), m = basic({ color: '#2b3040' }), rim = basic({ color: CH[r.ch] }); g.add(mesh(cyl, mDark, 0, .04, 0, .5, .08, .5), mesh(cyl, rim, 0, .07, 0, .42, .08, .42), mesh(cyl, m, 0, .09, 0, .3, .08, .3)); stand(g, r.c, r.n); scene.add(g); items.targets.push({ m, rim, ch: r.ch }); }
		const core = basic({ color: '#fff3d0' }), halo = basic({ color: '#ff9a2e', transparent: true, opacity: .32, depthWrite: false, blending: T.AdditiveBlending });
		for (let i = 0; i < 16; i++) { const g = new T.Group(); const a = new T.Mesh(beamGeo, core), b = new T.Mesh(beamGeo, halo); a.scale.set(.035, .035, 1); b.scale.set(.11, .11, 1); b.renderOrder = 4; g.add(a, b); g.visible = false; scene.add(g); items.beams.push(g); }
		for (let i = 0; i < S.players.length + S.boxes.length + 1; i++) { const q = mesh(plane, mBlob); q.rotation.x = -Math.PI / 2; q.renderOrder = 1; scene.add(q); items.blobs.push(q); }
		for (let i = 0; i < 2; i++) { const m = basic({ color: S.players[i] && S.players[i].who != null ? SKIN[i + 1][0] : '#ffd43b', transparent: true, opacity: .9, depthTest: false }), g = new T.Group(); g.add(mesh(new T.TorusGeometry(.35, .045, 8, 28), m), mesh(ball, m, 0, 0, 0, .09)); g.children[0].userData.own = true; g.visible = false; g.renderOrder = 9; scene.add(g); items.pings.push(g); }
		if (S.duel) { // zaps: a white spark in a colored glow with a tail, and the bubble round a robot that has just come back
			const tailGeo = new T.CylinderGeometry(0, 1, 1, 12, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5), white = basic({ color: '#fff', transparent: true, depthWrite: false });
			for (let i = 0; i < 16; i++) { const g = new T.Group(), glow = basic({ color: '#fff', transparent: true, opacity: .6, depthWrite: false }), tails = [mesh(tailGeo, glow), mesh(tailGeo, white)], halo = mesh(ball, glow, 0, 0, 0, .2), core = mesh(ball, white, 0, 0, 0, .12); core.renderOrder = tails[1].renderOrder = 1; g.add(halo, core, ...tails); g.visible = false; g.renderOrder = 6; scene.add(g); items.zaps.push({ g, glow, tails, halo }); }
			for (const p of S.players) { const m = basic({ color: SKIN[p.who + 1][0], transparent: true, opacity: .3, depthWrite: false }), g = mesh(ball, m, 0, 0, 0, .95, 1.15, .95); g.visible = false; g.renderOrder = 5; scene.add(g); items.shields.push({ g, m }); }
		}
		for (let i = 0; i < 24; i++) { const m = basic({ color: '#fff', transparent: true, depthWrite: false }), q = new T.Mesh(beamGeo, m); q.visible = false; q.renderOrder = 6; scene.add(q); items.tracers.push({ q, m, t: 0 }); }
		for (const k in doors) scene.add(doors[k].g);
		scene.add(bits); live.length = 0;
		temp.push(...mats.slice(mark)); warm(cams[0]);
	}
	function warm(c) { // draw everything once into a dot, so the first beam or portal of a room doesn't make the game stutter
		const hidden = []; scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } }); bits.count = 1; bits.setMatrixAt(0, m4.makeScale(0, 0, 0));
		c.fov = 90; c.aspect = 1; c.updateProjectionMatrix(); setCam(c, m4.makeTranslation(S.W / 2, S.H / 2, S.D + Math.max(S.W, S.H))); scene.updateMatrixWorld(true);
		R.setScissorTest(true); R.setViewport(0, 0, 1, 1); R.setScissor(0, 0, 1, 1); R.clippingPlanes = [NEVER]; R.render(scene, c); R.setScissorTest(false);
		for (const o of hidden) o.visible = false; bits.count = 0;
	}

	/* ---------- confetti, sparks and splashes ---------- */
	const NB = 420, bits = new T.InstancedMesh(new T.BoxGeometry(.09, .09, .02), basic({ color: '#fff' }), NB), live = []; bits.frustumCulled = false; bits.setColorAt(0, new T.Color('#fff'));
	const soon = []; // what a longer explosion does a moment later: { at: seconds from now, f }
	function burst(p, n, cols, speed, up, size, life, g) { for (let i = 0; i < n && live.length < NB; i++) { const a = Math.random() * 6.3, b = Math.random() * 2 - 1, s = speed * (.4 + Math.random() * .8), c = Math.sqrt(1 - b * b); live.push({ p: p.slice(), v: [Math.cos(a) * c * s, b * s + (up || 0) * (.5 + Math.random()), Math.sin(a) * c * s], c: cols[i % cols.length], r: Math.random() * 6, w: Math.random() * 14 - 7, t: 0, life: (life || .8) * (.6 + Math.random() * .7), size: size || 1, g }); } }
	const PARTY = ['#ffd43b', '#ff6b6b', '#4dabf7', '#51cf66', '#f783ac', '#b197fc'];
	function fx(e) {
		if (e.t === 'shot') {
			let from = e.from; for (const to of e.path) { const q = items.tracers.sort((a, b) => a.t - b.t)[0]; q.t = 1; q.m.color.set(COL[e.k]); q.q.position.set(...from); q.q.lookAt(...to); q.len = V.len(V.sub(to, from)); if (from !== e.from) burst(from, 7, ['#ffffff', COL[e.k]], 2, 0, .7, .35); from = to; }
			if (!e.ok) burst(from, 9, ['#aab3c5', '#6a7594'], 2.4, 1, .8, .45);
		}
		if (e.t === 'zap') { burst(e.p, 40, ['#ffe066', '#ffffff', '#ff922b', '#ff6b6b'], 6, 2, 1.2, .5); const q = items.bots[e.i]; fling(q.loose, e); if (q.boom && q.boom !== 'fireworks') SND.play({ t: q.boom }); if (q.boom === 'confetti') for (const at of [.02, .3, .6]) soon.push({ at, f: () => burst(V.add(e.p, [0, .4 + at, 0]), 110, PARTY, 4.5, 5, 1.6, 2.4, 3) }); if (q.boom === 'fireworks') for (let i = 0; i < 6; i++) { const a = i * 2.4, up = Math.min(3.4, S.cast(e.p, [0, 1, 0], 5, S.hard).t - .6), at = V.add(e.p, [Math.cos(a) * .9, up * (.6 + i % 3 * .2), Math.sin(a) * .9]), c = PARTY[i]; soon.push({ at: .05 + i * .3, f: () => { for (let k = 0; k < 8; k++) burst(V.add(e.p, V.mul(V.sub(at, e.p), k / 8)), 1, ['#fff3bf'], .3, 0, .6, .35, 0); } }, { at: .22 + i * .3, f: () => { burst(at, 60, [c, c, '#ffffff'], 5.5, .6, 1.1, 1.3, 1.6); SND.play({ t: 'firework' }); } }); } }
		if (e.t === 'stare') { const q = items.tracers.sort((a, b) => a.t - b.t)[0]; q.t = 1.6; q.m.color.set('#ff4d4d'); q.q.position.set(...e.from); q.q.lookAt(...e.to); q.len = V.len(V.sub(e.to, e.from)); }
		if (e.t === 'ricochet') burst(e.p, 12, ['#ffffff', SKIN[e.i + 1][0]], 3, .4, .7, .3); if (e.t === 'hop') burst(e.p, 12, [SKIN[e.i + 1][0], '#ffffff'], 2.4, .3, .8, .4); if (e.t === 'fizz') burst(e.p, 8, [SKIN[e.i + 1][0], '#ffffff', '#aab3c5'], 2.2, .8, .6, .35); if (e.t === 'ting') burst(e.p, 16, ['#ffffff', '#ffe066'], 3.4, .8, .7, .35); if (e.t === 'clash') burst(e.p, 40, [SKIN[1][0], SKIN[2][0], '#ffffff', '#ffe066'], 5, .6, 1.1, .6);
		if (e.t === 'bonk') burst(e.p, 34, ['#ffe066', '#b197fc', '#ffffff'], 3.4, 2.5, 1.2, .9); if (e.t === 'dazzle') burst(e.p, 18, ['#ffe066', '#ffffff'], 2.4, .5, .9, .5); if (e.t === 'plop') burst(e.p, 14, ['#d5f8ff', '#66d9e8'], 2, .5, .9, .5); if (e.t === 'moon') for (let i = 0; i < 40; i++) burst([Math.random() * S.W, 1 + Math.random() * (S.H - 2), Math.random() * S.D], 1, ['#fff3bf', '#ffffff'], .6, .4, .7, 1.4);
		if (e.t === 'whole') { burst(V.add(e.p, [0, .8, 0]), 26, ['#ffe066', '#ffffff', '#74c0fc'], 2.6, 1.5, .9, .6); items.bots[e.i].grow = .05; }
		if (e.t === 'open') burst(V.add(e.p, V.mul(e.n, .1)), 26, [COL[e.k], '#ffffff'], 3.4, 0, .9, .5);
		if (e.t === 'pass') { burst(e.p, 12, [COL[e.b]], 2.6, 0, .8, .5); }
		if (e.t === 'sweep') { items.sweeper.dust.color.set(COL[e.k]); burst(e.p, 34, [COL[e.k], '#ced4da', COL[e.k], '#ffffff'], 3, .6, 1.1, .8); }
		if (e.t === 'splash') burst(e.p, 40, ['#4dabf7', '#a5d8ff', '#e7f5ff'], 3.2, 5, 1.2, .9);
		if (e.t === 'star') burst(e.p, 24, ['#ffd43b', '#fff3bf'], 3, 1.5, 1, .7);
		if (e.t === 'pad') burst(e.p, 14, ['#f06595', '#ffdeeb'], 3, 3, 1, .5);
		if (e.t === 'lit') burst(e.p, 20, ['#ffe066', '#ffa94d'], 2.5, 0, 1, .6);
		if (e.t === 'back') burst(e.p, 16, ['#69db7c', '#d3f9d8'], 2, 1, 1, .6);
		if (e.t === 'fuse') burst(e.p, 40, ['#ffe066', '#ffffff', '#ff922b'], 3.5, 3, .9, .7);
		if (e.t === 'boom') { live.length = 0; burst(e.p, 190, ['#fff3bf', '#ffd43b', '#ff922b', '#e8590c', '#495057'], 17, 7, 3.6, 1.8); burst(e.p, 120, ['#e6d9b8', '#5c6887', '#434d69', '#86bfe4'], 13, 10, 5, 2.4); }
		if (e.t === 'blast') { const f = items.puffs.sort((a, b) => a.at - b.at)[0]; f.at = S.blown; f.q.position.set(...e.p); f.q.rotation.set(e.p[0], e.p[2], 0); }
		if (e.t === 'blast') burst(e.p, 60, ['#ffd43b', '#ff922b', '#e8590c', '#5c6887', '#e6d9b8'], 9, 4, 3.6, 1.3);
		if (e.t === 'win') for (const p of S.players) if (e.i == null || e.i === p.i) burst(V.add(p.p, [0, 1, 0]), 110, PARTY, 5, 5, 1.7, 2.2);
	}

	function foam(time) { // the bubbles, each at its own place in the stream
		let n = 0; items.tubes.forEach((q, i) => { const s = S.streams[i]; q.visible = !!s; if (!s) return; q.position.set(...s.a); q.lookAt(...s.b); const w = .86 + .03 * Math.sin(time * 5 + i); q.scale.set(w, w, s.l); });
		let along = 0; for (const s of S.streams) { const r = V.norm(V.cross(s.d, Math.abs(s.d[1]) > .7 ? [1, 0, 0] : [0, 1, 0])), u = V.cross(s.d, r), many = Math.min(60, Math.ceil(s.l * 5)); for (let i = 0; i < many && n < 240; i++) { const h = (i * .618034 + along) % 1, k = (i / many + time * PB.FLOAT / s.l * (.8 + h * .4)) % 1, a = h * 40 + time * (.6 + h), w = .2 + .6 * ((i * .7548) % 1), z = .035 + .06 * ((i * .5698) % 1), p = V.add(V.add(s.a, V.mul(s.d, k * s.l)), V.add(V.mul(r, Math.cos(a) * w), V.mul(u, Math.sin(a) * w))); m4.compose(FLAT.x.set(...p), q4.identity(), FLAT.y.setScalar(z * Math.min(1, k * 12, (1 - k) * 12))); items.foam.setMatrixAt(n++, m4); } along += .31; }
		items.foam.count = n; items.foam.instanceMatrix.needsUpdate = true;
	}

	/* ---------- each frame ---------- */
	const m4 = new T.Matrix4(), q4 = new T.Quaternion(), v3 = new T.Vector3(), one = new T.Vector3(1, 1, 1), tint = new T.Color();
	const throughMatrix = (A, B, out) => { const q = S.turn(A, B), off = V.sub(B.c, V.qrot(q, A.c)); return out.compose(v3.set(...off), q4.set(...q), one); };
	const FLAT = { x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3() };
	function sync(dt, time) {
		water.uniforms.time.value = time; for (const q of soon.splice(0)) { q.at -= dt; if (q.at > 0) soon.push(q); else q.f(); }
		for (const k in doors) {
			const d = doors[k], P = S.portals[k]; d.g.visible = !!P; if (!P) { d.P = null; continue; }
			const s = Math.min(1, P.age * 7), pop = P.age < .35 ? 1 + .12 * Math.sin(P.age * 9) : 1; d.P = P; d.s = s;
			m4.makeBasis(FLAT.x.set(...P.r), FLAT.y.set(...P.up), FLAT.z.set(...P.n)); d.g.quaternion.setFromRotationMatrix(m4); d.g.position.set(...V.add(P.c, V.mul(P.n, .01))); d.g.scale.setScalar(Math.max(.01, s * pop));
			d.ring.material.uniforms.time.value = time; d.linked = !!S.linked(k);
		}
		S.players.forEach((p, i) => { const q = items.bots[i]; pose(q, p, dt); q.g.visible = !p.out; q.grow = Math.min(1, q.grow + dt * 4); q.g.scale.setScalar(q.grow < 1 ? q.grow * (1.7 - .7 * q.grow) : 1); for (const o of q.loose) if (o.t < 7.1) tumble(o, dt); }); poseSweeper(S.sweeper, time);
		S.boxes.forEach((b, i) => { const q = items.boxes[i]; q.g.visible = b.pop <= 0; q.g.position.set(...b.p); q.g.quaternion.setFromAxisAngle(v3.set(0, 1, 0), b.yaw); if (b.mouse) { q.key.rotation.y = b.held ? 0 : time * 7; q.body.position.y = b.ground ? Math.abs(Math.sin(b.walk * 14)) * .025 : 0; } });
		if (S.bomb) {
			const B = S.bomb, q = items.boxes[S.boxes.indexOf(B.box)], hurry = B.on && B.left < 10; clock(minutes(B.left), B.on); q.spark.visible = B.on; q.spark.scale.setScalar(.05 + .03 * Math.abs(Math.sin(time * 31))); const s = B.on && !S.winT ? 1 + (hurry ? .07 : .025) * Math.max(0, Math.sin(time * (hurry ? 12.6 : 6.3))) : 1; q.g.scale.setScalar(s);
			if (B.on && !S.winT && !S.blown) sparks(V.add(B.box.p, V.qrot(V.qaxis(0, 1, 0, B.box.yaw), [.2, .56, 0])));
			const t = S.blown, size = Math.hypot(S.W, S.H, S.D); for (const { q, at } of items.puffs) { const a = at ? t - at : 0; q.visible = a > 0 && a < 1.3; q.scale.setScalar(.2 + 2.6 * (1 - Math.exp(-a * 5))); q.material.uniforms.t.value = a * 1.9; }
			for (const [m, k, r] of [[items.fire, FIRE, 1], [items.shock, 5, 1.3]]) { m.visible = t > 0; if (!t) continue; m.position.set(...B.box.p); m.scale.setScalar(.4 + size * r * (1 - Math.exp(-t * k))); m.material.uniforms.t.value = m === items.fire ? .5 + t * 1.5 : t; }
		}
		S.gates.forEach((g, i) => { const { q, size, long } = items.gates[i], left = Math.max(.001, 1 - g.open), s = size.slice(), c = V.mul(V.add(g.a, g.b), .5); s[long] *= left; c[long] = g.a[long] + s[long] / 2; if (g.axis === 1) c[1] -= .01; q.visible = g.open < .99; q.position.set(...c); q.scale.set(...s); });
		S.buttons.forEach((b, i) => { const q = items.buttons[i]; q.top.position.y += ((b.down ? .055 : .11) - q.top.position.y) * Math.min(1, dt * 20); q.m.emissive.set(b.down ? CH[b.ch] : '#000'); q.m.emissiveIntensity = .5; });
		S.buttons.forEach((b, i) => { const q = items.buttons[i], k = b.down ? 1 : b.left / (b.clock || 1); if (!q.hand) return; q.hand.position.y = q.top.position.y + .085; q.hand.rotation.y = k * Math.PI * 2; q.dots.forEach((d, n) => { const on = n < Math.ceil(k * 12); d.scale.setScalar(on ? b.left < 1.5 && !b.down && time * 5 % 1 < .5 ? .1 : .08 : .035); }); });
		S.buttons.forEach((b, i) => { const q = items.buttons[i]; if (q.sign) q.sign.position.y = q.top.position.y + .075; });
		items.fans.forEach(f => { f.rotation.y = time * 9; }); if (items.foam) foam(time);
		S.watchers.forEach((w, i) => { const q = items.watchers[i], c = w.out ? '#5c6887' : w.blind ? '#ffe066' : w.who ? '#ff4d4d' : '#b197fc', tip = Math.min(1, w.out * 3); q.lamp.color.set(c); q.lid.visible = w.blind && !w.out; q.cross.visible = w.out > 0; q.body.rotation.x = w.out ? -1.5 * tip * tip : w.blind ? .12 * Math.sin(time * 13) : 0; q.body.position.y = w.out ? .3 * tip : 0; const off = w.out > 0 || w.blind; q.lane.visible = !off; if (off) return;
			const l = S.cast(w.eye, w.d, 60, S.opaque).t - .3, mid = V.add(w.p, V.mul(w.d, l / 2 + .3)); q.lane.position.set(...mid); q.floor.scale.set(PB.LANE * 2, l, 1); q.floor.position.y = .025; q.box.scale.set(PB.LANE * 2 - .03, 2, l); q.box.position.y = 1; const hot = w.who ? '#ff4d4d' : '#9775fa', dark = S.shades(w).slice(0, SHADES); for (const m of [q.lm, q.air]) { const z = m.uniforms; z.col.value.set(hot); z.eye.value.set(...w.eye); z.tile.value.set([2, l / 1.5, -time * (w.who ? 3 : .8) % 1]); z.n.value = dark.length; dark.forEach((o, k) => z.shade.value.set([o.a[0], o.a[2], o.b[0], o.b[2]], k * 4)); } });
		if (S.on.moon && Math.random() < dt * 40 && live.length < 200) { const p = [Math.random() * S.W, 1 + Math.random() * (S.H - 2), Math.random() * S.D]; if (S.cell(...p.map(Math.floor)) === AIR) live.push({ p, v: [Math.random() * .3 - .15, .3, Math.random() * .3 - .15], c: Math.random() < .5 ? '#fff3bf' : '#ffffff', r: 0, w: 1, t: 0, life: 2.4, size: .55, g: -.05 }); }
		S.R.pads.forEach((p, i) => { const t = p.t || 0; items.pads[i].top.position.y = Math.sin(t * 12) * t * .12; });
		items.exits.forEach((e, i) => { const x = S.R.exits[i], on = S.players.some(p => p.done && (e.who == null || p.who === e.who || p.who == null)); e.m.uniforms.time.value = time; e.m.uniforms.on.value += ((on ? 1.6 : 0) - e.m.uniforms.on.value) * Math.min(1, dt * 8); e.st.rotation.y = time * (on ? 5 : 1.4); e.st.position.y = 2.2 + Math.sin(time * 2 + x.p[0]) * .07; });
		items.stars.forEach((s, i) => { s.visible = !S.stars[i].got; s.rotation.y = time * 2 + i; s.position.y = S.stars[i].p[1] + Math.sin(time * 2.4 + i) * .08; });
		items.wires.forEach(w => w.mat.color.set(S.on[w.ch] ? CH[w.ch] : '#7d88a3'));
		for (const { m, q } of items.marks) q.visible = !Object.values(S.portals).some(P => P && V.dot(P.n, m.n) > .5 && V.len(V.sub(P.c, m.c)) < .7);
		items.targets.forEach((r, i) => { const l = S.receivers[i].lit; r.m.color.set(l ? '#fff3bf' : '#2b3040'); r.rim.color.set(l ? '#ffe066' : CH[r.ch]); });
		items.beams.forEach((g, i) => { const b = S.beams[i]; g.visible = !!b; if (!b) return; g.position.set(...b.a); g.lookAt(...b.b); g.scale.z = Math.max(.01, V.len(V.sub(b.b, b.a))); });
		items.blobs[items.blobs.length - 1].visible = false;
		[...S.players, ...S.boxes, ...S.sweeper && S.sweeper.climb < .5 && S.sweeper.swim < .5 ? [S.sweeper] : []].forEach((b, i) => { const q = items.blobs[i], h = S.cast(b.p, [0, -1, 0], 12, t => S.hard(t) || t === WATER), y = h.p[1], d = b.p[1] - b.h[1] - y; let over = false; for (const k in S.portals) { const P = S.portals[k]; if (P && S.linked(k) && P.n[1] > .5 && Math.abs(P.c[1] - y) < .1 && Math.abs(V.dot(V.sub(b.p, P.c), P.r)) < 1 && Math.abs(V.dot(V.sub(b.p, P.c), P.up)) < 1.4) over = true; } q.visible = (b.pop || b.out || 0) <= 0 && h.hit && d > -.1 && !over; const s = (b.player || b === S.sweeper ? 1.15 : 1.35) * Math.max(.3, 1 - d * .09); q.scale.set(s, s, 1); q.position.set(b.p[0], y + .012 + i * .001, b.p[2]); });
		items.zaps.forEach(({ g, glow, tails, halo }, i) => { const b = S.balls[i]; g.visible = !!b; if (!b) return; const k = b.turns ? 0 : Math.exp(-b.age * 9); g.position.set(...V.add(b.p, V.mul(b.off, k))); glow.color.set(SKIN[b.i + 1][1]); const to = V.add(g.position.toArray(), V.mul(b.d, -1)); tails.forEach((q, n) => { q.lookAt(...to); q.scale.set(n ? .08 : .17, n ? .08 : .17, Math.max(.01, Math.min(n ? 1.1 : 1.8, b.run))); }); halo.scale.setScalar(.19 + .035 * Math.sin(time * 40 + i)); });
		items.shields.forEach(({ g, m }, i) => { const p = S.players[i]; g.visible = p.safe > 0 && !p.out; g.position.set(...p.p); m.opacity = p.safe < .5 ? .14 + .14 * Math.sin(time * 40) : .28; });
		items.pings.forEach((g, i) => { const p = S.pings.find(q => q.i === i); g.visible = !!p; if (p) { g.position.set(...p.p); g.userData.size = 1 + .25 * Math.sin(time * 9); } });
		for (const q of items.tracers) { q.t = Math.max(0, q.t - dt * 6); q.q.visible = q.t > 0; q.m.opacity = q.t; q.q.scale.set(.03 * q.t + .005, .03 * q.t + .005, q.len || 1); }
		for (let i = live.length - 1; i >= 0; i--) { const b = live[i]; b.t += dt; if (b.t > b.life) { live.splice(i, 1); continue; } b.v[1] -= (b.g == null ? 9 : b.g) * dt; for (let k = 0; k < 3; k++) { b.v[k] *= Math.exp(-dt * 1.2); b.p[k] += b.v[k] * dt; } b.r += b.w * dt; }
		bits.count = live.length; live.forEach((b, i) => { q4.setFromAxisAngle(v3.set(.6, .5, .62).normalize(), b.r); const s = b.size * Math.min(1, (b.life - b.t) * 4); m4.compose(FLAT.x.set(...b.p), q4, FLAT.y.set(s, s, s)); bits.setMatrixAt(i, m4); bits.setColorAt(i, tint.set(b.c)); }); bits.instanceMatrix.needsUpdate = true; if (bits.instanceColor) bits.instanceColor.needsUpdate = true;
		scene.updateMatrixWorld(true);
		// Halfway through a portal, a body shows on both sides: a twin stands at the other end.
		const pairs = [...S.players.map((p, i) => [p, items.bots[i]]), ...S.boxes.map((b, i) => [b, items.boxes[i]])];
		for (const [b, q] of pairs) {
			q.twin.visible = false; q.side = null; const main = q.g;
			for (const k in S.portals) { const A = S.portals[k], B = S.linked(k); if (!A || !B || (b.pop || b.out || 0) > 0) continue; const d = V.sub(b.p, A.c), e = Math.abs(V.dot(b.h, A.n)) + .2; if (Math.abs(V.dot(d, A.n)) > e || Math.abs(V.dot(d, A.r)) > PW + .1 || Math.abs(V.dot(d, A.up)) > PH + .1) continue; q.twin.copy(main, false); q.twin.matrixAutoUpdate = false; if (b.player) q.twin.children.forEach((c, i) => copyPose(main.children[i], c)); q.twin.visible = true; q.side = k; q.twin.matrix.copy(throughMatrix(A, B, m4)).multiply(main.matrixWorld); q.twin.updateMatrixWorld(true); break; }
		}
	}
	function copyPose(a, b) { b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); a.children.forEach((c, i) => copyPose(c, b.children[i])); }

	const cams = Array.from({ length: 8 }, () => { const c = new T.PerspectiveCamera(70, 1, .01, 120); c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; return c; });
	const setCam = (c, m) => { c.matrixWorld.copy(m); c.matrixWorldInverse.copy(m).invert(); };
	const corner = new T.Vector4(), vp = new T.Matrix4(), stats = { passes: 0 };
	function bounds({ P, hw, hh }, cam) { // the part of the screen a portal covers, or null when none
		vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); let x0 = 9, y0 = 9, x1 = -9, y1 = -9, behind = 0;
		for (let i = 0; i < 4; i++) { const c = V.add(V.add(P.c, V.mul(P.r, (i & 1 ? hw : -hw))), V.mul(P.up, (i & 2 ? hh : -hh))); corner.set(c[0], c[1], c[2], 1).applyMatrix4(vp); if (corner.w < .02) { behind++; continue; } const x = corner.x / corner.w, y = corner.y / corner.w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
		if (behind === 4) return null; if (behind) return [-1, -1, 1, 1]; return [x0, y0, x1, y1];
	}
	const meet = (a, b) => { const r = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]; return r[2] - r[0] > .002 && r[3] - r[1] > .002 ? r : null; };
	const me = new T.Vector3();
	function pass(level, area, exit, who, max, back) { // back: seen in a mirror, so left and right are swapped
		const cam = cams[level], list = []; me.setFromMatrixPosition(cam.matrixWorld); const eye = [me.x, me.y, me.z]; stats.passes++;
		const plane = exit ? new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(...exit.n), new T.Vector3(...V.add(exit.c, V.mul(exit.n, .012)))) : NEVER;
		for (const d of [...Object.values(doors), ...looking]) {
			if (!d.P || !d.linked || d.P === exit) continue; const side = V.dot(V.sub(eye, d.P.c), d.P.n); if (side <= 0) continue;
			if (exit && V.dot(V.sub(d.P.c, exit.c), exit.n) < (d.mirror ? -.5 - d.hw - d.hh : -.5)) continue;
			const b = bounds(d, cam), r = b && meet(b, area); if (r) list.push({ d, r, dist: V.len(V.sub(d.P.c, eye)) });
		}
		list.sort((a, b) => b.dist - a.dist);
		const deep = level < max;
		if (deep) for (const { d, r } of list) {
			const B = d.mirror ? d.P : S.linked(d.P.k), at = d.mirror ? d.at : d.g.matrixWorld; markMesh.geometry = d.shape; markMesh.matrixWorld.copy(at); R.clippingPlanes = [NEVER];
			markIn.stencilRef = level; markMesh.material = markIn; R.render(markScene, cam);
			wipeMat.stencilRef = level + 1; R.render(wipeScene, cam);
			const next = cams[level + 1]; next.projectionMatrix.copy(cam.projectionMatrix); next.projectionMatrixInverse.copy(cam.projectionMatrixInverse); next.fov = cam.fov;
			setCam(next, (d.mirror ? d.flip.clone() : throughMatrix(d.P, B, new T.Matrix4())).multiply(cam.matrixWorld)); pass(level + 1, r, B, who, max, d.mirror ? !back : back);
			markOut.stencilRef = level + 1; markMesh.material = markOut; markMesh.geometry = d.shape; markMesh.matrixWorld.copy(at); R.clippingPlanes = [NEVER]; R.render(markScene, cam);
		}
		if (deep) for (const { d } of list) { markZ.stencilRef = level; markMesh.material = markZ; markMesh.geometry = d.shape; markMesh.matrixWorld.copy(d.mirror ? d.at : d.g.matrixWorld); R.clippingPlanes = [NEVER]; R.render(markScene, cam); }
		for (const m of mats) { m.stencilRef = level; m.side = back && m.userData.side === T.FrontSide ? T.BackSide : m.userData.side; }
		for (const k in doors) doors[k].ring.material.uniforms.fill.value = !doors[k].linked || !deep || doors[k].s < .99 && false ? 1 : 0;
		const mine = who == null ? null : items.bots[who], seen = mine && [mine.g.visible, mine.twin.visible]; if (mine) { const inside = e => e && V.len(V.sub(eye, e)) < .12; mine.g.visible = !inside(mine.eyes[0]); mine.twin.visible = seen[1] && !inside(mine.eyes[1]); } // never draw the copy of yourself that you are looking out of, always draw the others
		items.shields.forEach(({ g }, i) => { g.visible = i !== who && S.players[i].safe > 0 && !S.players[i].out; }); // you look out of your own bubble
		for (const g of items.pings) if (g.visible) { const s = Math.max(1, V.len(V.sub(eye, g.position.toArray())) * .07) * (g.userData.size || 1); g.lookAt(...eye); g.scale.setScalar(s); g.updateMatrixWorld(true); }
		for (const q of items.bots) for (const [g, f] of [[q.g, q.face], [q.twin, q.twinFace]]) if (g.visible) f.visible = v3.copy(me.setFromMatrixPosition(cam.matrixWorld)).applyMatrix4(m4.copy(g.matrixWorld).invert()).z < 0; // a face never shows through the back of a head that a portal cuts open
		R.clippingPlanes = [plane]; R.render(scene, cam);
		if (mine) { mine.g.visible = true; mine.twin.visible = seen[1]; }
	}

	/* ---------- your own launcher, in the corner of your view ---------- */
	const handScene = new T.Scene(), handCam = new T.PerspectiveCamera(55, 1, .01, 10), hands = [];
	handScene.add(new T.HemisphereLight('#ffffff', '#8b93b8', 2.4)); { const l = new T.DirectionalLight('#fff3d6', 1.6); l.position.set(-.4, 1, .6); handScene.add(l); }
	const round = new T.CylinderGeometry(1, 1, 1, 40), plain = o => new T.MeshLambertMaterial(o);
	for (let i = 0; i < 3; i++) {
		const g = new T.Group(), skin = SKIN[i], tube = mesh(round, plain({ color: '#5d6985' }), 0, 0, -.12, .036, .3, .036), rim = new T.MeshBasicMaterial({ color: '#fff' }), ring = mesh(new T.TorusGeometry(.038, .011, 10, 36), rim, 0, 0, -.27), core = mesh(round, rim, 0, 0, -.262, .02, .03, .02); tube.rotation.x = core.rotation.x = Math.PI / 2;
		const arm = mesh(round, plain({ color: skin[0] }), 0, 0, .29, .05, .56, .05), cuff = mesh(round, plain({ color: skin[1] }), 0, 0, .01, .056, .05, .056); cuff.rotation.x = arm.rotation.x = Math.PI / 2; const lamps = [-1, 1].map(s => { const m = new T.MeshBasicMaterial({ color: '#fff' }); g.add(mesh(ball, m, s * .02, .036, -.07, .011)); return m; });
		g.add(tube, ring, core, arm, cuff); g.visible = false; g.scale.setScalar(.72); handScene.add(g); hands.push({ g, rim, lamps });
	}
	function hand(p, aspect) {
		const h = hands[p.who == null ? 0 : p.who + 1], b = p.walk * 2.6, sp = p.ground ? Math.min(1, Math.hypot(p.v[0], p.v[2]) / PB.RUN) : 0; for (const q of hands) q.g.visible = q === h;
		p.lower = (p.lower || 0) + ((p.hold ? 1 : 0) - (p.lower || 0)) * .2; h.g.position.set(.2 * Math.min(1.5, Math.max(.8, aspect)) + Math.sin(b / 2) * .006 * sp, -.2 + Math.abs(Math.cos(b / 2)) * .007 * sp - p.lower * .4 + V.clamp(-p.v[1] * .002, -.02, .03), -.62 + p.flash * .07); h.g.rotation.set(.1 + p.flash * .2, .2, 0);
		h.rim.color.set(COL[p.last || p.keys[0]]); h.lamps[0].color.set(COL[p.keys[0]]); h.lamps[1].color.set(COL[p.keys[1]]);
		handCam.aspect = aspect; handCam.updateProjectionMatrix(); R.clippingPlanes = []; R.clearDepth(); R.render(handScene, handCam);
	}

	/* ---------- one picture ---------- */
	const make = GEAR.makers({ T, mesh, cyl, ball, cube, starGeo, rounded, coil, flat: (c, both) => tint1(c + !!both, () => toon({ color: c, side: both ? T.DoubleSide : T.FrontSide })), glow: c => tint1('g' + c, () => glow(c)), clear: (c, a) => tint1('c' + c + a, () => basic({ color: c, transparent: true, opacity: a, depthWrite: false })) });
	const iconCam = new T.PerspectiveCamera(30, 1, .1, 10), iconScene = new T.Scene(), iconBox = (cube.computeBoundingBox(), cube.boundingBox.clone()); iconScene.add(new T.HemisphereLight('#ffffff', '#8b93b8', 2.6)); { const l = new T.DirectionalLight('#fff3d6', 1.8); l.position.set(-.6, 1, -1); iconScene.add(l); }
	const api = { stats, R, build, reaches, fx, sync, COL, SKIN, burst, scale: 1, deep: 3, outfit: null, // outfit: what each robot wears, asked when a room is built
		wear(i, o) { outfit(items.bots[i], S.players[i], o); scene.updateMatrixWorld(true); },
		icon(id, px, back) { // a picture of one thing from the shop, drawn in a corner of the canvas and copied before the page shows it
			const g = make[id](), at = new T.Vector3(), r = R.getPixelRatio(), out = document.createElement('canvas'), turned = new T.Group(); if (g.userData.move) g.userData.move({ t: 0, dt: 0, low: 0, p: { walk: 0, v: [0, 0, 0], ground: true, yaw: 0 } }); turned.add(g); turned.rotation.set(.16, GEAR.slot(id) === 'back' ? Math.PI - .5 : GEAR.slot(id) === 'boom' ? 0 : .42, 0); iconScene.add(turned); iconScene.updateMatrixWorld(true);
			iconBox.setFromObject(turned).getCenter(at); const size = iconBox.getSize(v3), far = Math.max(size.x, size.y, size.z * .7) * .54 / Math.tan(Math.PI / 12); iconCam.position.set(at.x, at.y, at.z - far); iconCam.lookAt(at); iconCam.updateMatrixWorld(true); for (const m of mats) m.stencilRef = 0;
			R.clippingPlanes = [NEVER]; R.setScissorTest(true); R.setViewport(0, 0, px / r, px / r); R.setScissor(0, 0, px / r, px / r); R.setClearColor(back); R.clear(true, true, true); R.render(iconScene, iconCam); R.setScissorTest(false); iconScene.remove(turned);
			out.width = out.height = px; out.getContext('2d').drawImage(canvas, 0, canvas.height - px, px, px, 0, 0, px, px); return out.toDataURL();
		},
		size(w, h, dpr) { R.setPixelRatio(dpr); R.setSize(w, h, false); },
		// views: [{ x, y, w, h, fov, who, pos, quat }] in page pixels from the top left
		draw(views, H) {
			stats.passes = 0; R.setScissorTest(false); R.setClearColor('#10141f'); R.clear(true, true, true); R.setScissorTest(true);
			for (const v of views) {
				R.setViewport(v.x, H - v.y - v.h, v.w, v.h); R.setScissor(v.x, H - v.y - v.h, v.w, v.h);
				const c = cams[0]; c.fov = v.fov; c.aspect = v.w / v.h; c.updateProjectionMatrix(); m4.compose(v3.set(v.pos[0] + 1.3e-4, v.pos[1] + 1.7e-4, v.pos[2] + 1.1e-4), q4.set(...v.quat), one); setCam(c, m4); // a hair off the grid: a corner at exactly zero depth can drop a whole triangle
				if (v.who != null) { // where this camera sits in the robot, and in its twin at the other end of a portal
					const q = items.bots[v.who], via = S.eyeState(S.players[v.who]).via, e = via ? S.through(S.linked(via), S.portals[via], v.pos) : v.pos;
					q.eyes = [e, q.side ? S.through(S.portals[q.side], S.linked(q.side), e) : null];
				}
				R.clear(false, true, true); pass(0, [-1, -1, 1, 1], null, v.who, v.deep != null ? v.deep : api.deep); if (v.who != null) hand(S.players[v.who], v.w / v.h);
			}
			R.setScissorTest(false);
		} };
	return api;
};
})();
