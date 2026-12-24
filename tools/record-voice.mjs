// Records Miss Take: each line in 3d/lines.js that has no recording yet, or whose words changed since, goes to 3d/voice/<kind>-<number>.mp3.
// The voice is Kokoro (free, Apache-2.0, runs on this computer), with a light robot effect added by ffmpeg. The game itself needs neither.
// Once, in a folder outside this repo:  npm install --ignore-scripts kokoro-js@1.2.1
// Then:  node tools/record-voice.mjs <that folder> [--models <folder of downloaded models>] [--all]      Without --models, the first run downloads the 325 MB voice model.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';

const VOICE = 'af_heart', SPEED = .96, args = process.argv.slice(2), kokoro = args[0] && !args[0].startsWith('--') ? path.resolve(args[0]) : null, models = args.includes('--models') ? path.resolve(args[args.indexOf('--models') + 1]) : null;
if (!kokoro) { console.log('Say which folder kokoro-js is installed in. The top of this file says how.'); process.exit(1); }
const ROOT = new URL('../', import.meta.url).pathname, OUT = ROOT + '3d/voice/', LIST = OUT + 'recorded.json', LINES = createRequire(import.meta.url)('../3d/lines.js');
// Two very short echoes make the voice ring like metal, and a slightly sharp copy a moment later makes it sound like more than one speaker.
export const ROBOT = 'aresample=44100,silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.12,highpass=f=150,asplit=3[a][b][c];[b]aecho=0.9:0.9:7|11:0.5|0.35[b1];[c]asetrate=44718,aresample=44100,atempo=0.9862,adelay=11:all=1[c1];[a][b1][c1]amix=inputs=3:weights=1 0.6 0.5:normalize=0,treble=g=2.5:f=5000,acompressor=threshold=0.12:ratio=3:attack=5:release=80,loudnorm=I=-18:TP=-2,aresample=44100';

fs.mkdirSync(OUT, { recursive: true }); const recorded = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST)) : {};
const lines = Object.entries(LINES).flatMap(([kind, q]) => q.map((text, i) => [`${kind}-${i + 1}`, text])), todo = lines.filter(([id, text]) => args.includes('--all') || recorded[id] !== text || !fs.existsSync(`${OUT}${id}.mp3`));
for (const id of Object.keys(recorded)) if (!lines.some(q => q[0] === id)) { delete recorded[id]; console.log(`${id} is no longer a line: delete 3d/voice/${id}.mp3`); }
if (todo.length) {
	const { env } = await import(pathToFileURL(kokoro + '/node_modules/@huggingface/transformers/dist/transformers.node.mjs')), { KokoroTTS } = await import(pathToFileURL(kokoro + '/node_modules/kokoro-js/dist/kokoro.js'));
	if (models) { env.localModelPath = models; env.allowRemoteModels = false; }
	const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
	for (const [id, text] of todo) { const a = await tts.generate(text, { voice: VOICE, speed: SPEED }); await robot(a, `${OUT}${id}.mp3`); recorded[id] = text; }
}
fs.writeFileSync(LIST, JSON.stringify(Object.fromEntries(lines.filter(q => recorded[q[0]]).map(q => [q[0], recorded[q[0]]])), null, '\t') + '\n');
console.log(`${todo.length} recorded, ${lines.length} lines in all`);

function robot(a, file) {
	return new Promise((yes, no) => {
		const f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(a.sampling_rate), '-ac', '1', '-i', '-', '-filter_complex', ROBOT, '-ac', '1', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '64k', file], { stdio: ['pipe', 'inherit', 'inherit'] });
		f.on('close', c => c ? no(new Error('ffmpeg failed on ' + file)) : yes()); f.stdin.end(Buffer.from(a.audio.buffer, a.audio.byteOffset, a.audio.byteLength));
	});
}
