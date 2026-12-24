import { BPM } from './data.js';
import { save } from './save.js';

// Вся музыка и звуки синтезируются на лету, записанных файлов нет.
let ctx, master, musicBus, sfxBus, muffle, noiseBuf;
let origin = performance.now() / 1000; // время нулевой доли
const SPB = 60 / BPM;
let nextStep = 0;
let mood = 'menu';

export const now = () => performance.now() / 1000;
// Расстояние до ближайшей доли в секундах.
export function beatOff() {
	const p = ((now() - origin) / SPB) % 1;
	return Math.min(p, 1 - p) * SPB;
}
export const beatPhase = () => ((now() - origin) / SPB) % 1;

export function unlock() {
	if (!ctx) {
		const AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return;
		ctx = new AC();
		master = ctx.createDynamicsCompressor();
		master.connect(ctx.destination);
		muffle = ctx.createBiquadFilter();
		muffle.type = 'lowpass';
		muffle.frequency.value = 18000;
		muffle.connect(master);
		musicBus = ctx.createGain();
		musicBus.connect(muffle);
		sfxBus = ctx.createGain();
		sfxBus.connect(muffle);
		noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
		const d = noiseBuf.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		applyVolume();
		nextStep = Math.ceil(((now() - origin) / SPB) * 4);
		setInterval(schedule, 40);
	}
	if (ctx.state === 'suspended') ctx.resume();
}
// Игра свёрнута: звук молчит, а такт потом продолжается с нужного места.
export function sleep(on) {
	if (!ctx) return;
	if (on) ctx.suspend();
	else ctx.resume();
}
export function applyVolume() {
	if (!ctx) return;
	musicBus.gain.value = save.music ? 0.42 : 0;
	sfxBus.gain.value = save.sound ? 0.8 : 0;
}
export function setMood(m) {
	mood = m;
}
export function setSilence(on) {
	if (ctx) muffle.frequency.setTargetAtTime(on ? 420 : 18000, ctx.currentTime, 0.12);
}

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function tone(t, m, len, type, vol, bus, { slide = 0, att = 0.006, cut = 0, vib = 0 } = {}) {
	const o = ctx.createOscillator();
	const g = ctx.createGain();
	o.type = type;
	o.frequency.setValueAtTime(hz(m), t);
	if (slide) o.frequency.exponentialRampToValueAtTime(hz(m + slide), t + len);
	if (vib) {
		const l = ctx.createOscillator();
		const lg = ctx.createGain();
		l.frequency.value = 6;
		lg.gain.value = vib;
		l.connect(lg).connect(o.detune);
		l.start(t);
		l.stop(t + len + 0.05);
	}
	g.gain.setValueAtTime(0.0001, t);
	g.gain.linearRampToValueAtTime(vol, t + att);
	g.gain.exponentialRampToValueAtTime(0.0001, t + len);
	let node = o;
	if (cut) {
		const f = ctx.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.value = cut;
		o.connect(f);
		node = f;
	}
	node.connect(g).connect(bus);
	o.start(t);
	o.stop(t + len + 0.05);
}
function hiss(t, len, freq, vol, bus, type = 'bandpass', q = 0.8) {
	const s = ctx.createBufferSource();
	s.buffer = noiseBuf;
	s.loop = true;
	const f = ctx.createBiquadFilter();
	f.type = type;
	f.frequency.value = freq;
	f.Q.value = q;
	const g = ctx.createGain();
	g.gain.setValueAtTime(vol, t);
	g.gain.exponentialRampToValueAtTime(0.0001, t + len);
	s.connect(f).connect(g).connect(bus);
	s.start(t, Math.random() * 0.5);
	s.stop(t + len + 0.02);
}

// Уличный марш в ре дорийском: 8 тактов, гармония и мелодия сочинены для этой игры.
const CHORDS = [[50, 57, 60, 65], [55, 59, 62, 67], [48, 55, 60, 64], [50, 57, 62, 65], [53, 57, 60, 65], [55, 59, 62, 67], [57, 60, 64, 69], [50, 57, 62, 65]];
const TUNE = [
	74, 0, 0, 77, 0, 76, 74, 0, 69, 0, 72, 0, 74, 0, 0, 0,
	71, 0, 0, 74, 0, 76, 79, 0, 76, 0, 74, 0, 71, 0, 0, 0,
	72, 0, 76, 0, 79, 0, 76, 0, 81, 0, 0, 79, 0, 76, 72, 0,
	74, 0, 69, 0, 65, 0, 69, 0, 74, 0, 0, 0, 0, 0, 72, 73,
	77, 0, 0, 81, 0, 79, 77, 0, 76, 0, 77, 0, 72, 0, 0, 0,
	79, 0, 74, 0, 71, 0, 74, 0, 79, 0, 81, 0, 83, 0, 0, 0,
	84, 0, 0, 81, 0, 76, 0, 81, 79, 0, 76, 0, 72, 0, 76, 0,
	74, 0, 0, 0, 81, 0, 77, 0, 74, 0, 0, 0, 0, 0, 0, 0
];

function schedule() {
	const lead = 0.16;
	while (origin + (nextStep * SPB) / 4 < now() + lead) {
		const t = ctx.currentTime + Math.max(0, origin + (nextStep * SPB) / 4 - now());
		if (save.music && !document.hidden) step(nextStep, t);
		nextStep++;
	}
}
function step(i, t) {
	const s = i % 16;
	const bar = Math.floor(i / 16) % 8;
	const c = CHORDS[bar];
	const fight = mood === 'fight';
	if (s % 8 === 0) tone(t, 38, 0.16, 'sine', 0.75, musicBus, { slide: -14 });
	if (s % 8 === 4) hiss(t, 0.13, 1900, fight ? 0.34 : 0.16, musicBus);
	if (s % 4 === 2 || (fight && s % 2 === 1)) hiss(t, 0.04, 8200, s % 4 === 2 ? 0.14 : 0.05, musicBus, 'highpass');
	if (s % 8 === 0) tone(t, c[0] - 12, 0.24, 'triangle', 0.5, musicBus);
	if (s % 8 === 4) tone(t, c[1] - 12, 0.2, 'triangle', 0.4, musicBus);
	if (s % 4 === 2) for (const n of c.slice(1)) tone(t, n, 0.12, 'sawtooth', 0.055, musicBus, { cut: 1900 });
	const m = TUNE[bar * 16 + s];
	const play = fight ? Math.floor(i / 128) % 2 === 0 || bar > 3 : bar % 4 < 2 || bar > 5;
	if (m && play) {
		tone(t, m, 0.24, 'square', fight ? 0.085 : 0.06, musicBus, { cut: 2600, vib: 14, att: 0.012 });
		if (fight) tone(t, m - 12, 0.2, 'sawtooth', 0.05, musicBus, { cut: 1500 });
	}
}

// Удары героев попадают в текущий аккорд.
const chordNote = (k) => CHORDS[Math.floor((now() - origin) / SPB / 4) % 8][k % 4];
export function sfx(name, vol = 1) {
	if (!ctx || !save.sound || vol < 0.03) return;
	const t = ctx.currentTime;
	const b = sfxBus;
	const v = Math.min(1, vol);
	switch (name) {
		case 'wave':
			tone(t, 43, 0.22, 'sine', 0.9 * v, b, { slide: -15 });
			hiss(t, 0.09, 900, 0.4 * v, b);
			break;
		case 'blast':
			tone(t, chordNote(3), 0.26, 'sawtooth', 0.3 * v, b, { cut: 2400, vib: 20, att: 0.015 });
			tone(t, chordNote(3) + 12, 0.2, 'square', 0.08 * v, b, { cut: 3000 });
			break;
		case 'cymbal':
			hiss(t, 0.4, 7600, 0.32 * v, b, 'highpass');
			tone(t, chordNote(2) + 24, 0.3, 'triangle', 0.12 * v, b);
			break;
		case 'stream':
			for (let i = 0; i < 4; i++) tone(t + i * 0.065, chordNote(i) + 12, 0.11, 'sawtooth', 0.16 * v, b, { cut: 2200 });
			break;
		case 'whistle':
			for (let i = 0; i < 3; i++) tone(t + i * 0.085, chordNote(i + 1) + 24, 0.09, 'sine', 0.24 * v, b, { slide: 3 });
			break;
		case 'boomer':
			for (let i = 0; i < 5; i++) hiss(t + i * 0.045, 0.06, 6400 + i * 500, 0.24 * v, b, 'highpass');
			tone(t, 57, 0.1, 'triangle', 0.4 * v, b, { slide: -8 });
			break;
		case 'pluck':
			tone(t, chordNote(0) - 12, 0.5, 'sawtooth', 0.4 * v, b, { cut: 900 });
			tone(t, chordNote(0), 0.22, 'triangle', 0.3 * v, b);
			break;
		case 'spoons':
			for (let i = 0; i < 4; i++) {
				tone(t + i * 0.08, 88 + (i % 2) * 5, 0.05, 'square', 0.16 * v, b, { slide: -12, cut: 3400 });
				hiss(t + i * 0.08, 0.03, 3000, 0.3 * v, b);
			}
			break;
		case 'harp':
			for (let i = 0; i < 4; i++) tone(t + i * 0.035, chordNote(i) + 12, 0.4, 'triangle', 0.24 * v, b);
			break;
		case 'cloud':
			tone(t, chordNote(0) - 12, 0.6, 'sawtooth', 0.2 * v, b, { cut: 700, att: 0.06, vib: 10 });
			tone(t, chordNote(1), 0.5, 'sawtooth', 0.14 * v, b, { cut: 1100, att: 0.06 });
			break;
		case 'keys':
			[0, 2, 4, 5, 7].forEach((k, i) => tone(t + i * 0.09, 74 + k, 0.24, 'triangle', 0.32 * v, b));
			break;
		case 'lob':
			tone(t, 60, 0.13, 'sawtooth', 0.22 * v, b, { slide: 14, cut: 1800 });
			tone(t + 0.13, 72, 0.11, 'sawtooth', 0.2 * v, b, { slide: -16, cut: 1800 });
			break;
		case 'boom':
			tone(t, 40, 0.4, 'sine', v, b, { slide: -20 });
			hiss(t, 0.24, 420, 0.7 * v, b);
			break;
		case 'solo':
			[0, 1, 2, 3].forEach((k) => tone(t + k * 0.05, chordNote(k) + 12, 0.4, 'sawtooth', 0.2 * v, b, { cut: 3200, vib: 24 }));
			hiss(t, 0.5, 5200, 0.25 * v, b, 'highpass');
			break;
		case 'hit':
			hiss(t, 0.05, 2600, 0.4 * v, b);
			break;
		case 'hurt':
			tone(t, 50, 0.12, 'square', 0.18 * v, b, { slide: -8, cut: 1200 });
			break;
		case 'tact':
			tone(t, chordNote(3) + 24, 0.16, 'triangle', 0.3 * v, b);
			break;
		case 'down':
			[7, 4, 0, -5].forEach((k, i) => tone(t + i * 0.07, 62 + k, 0.16, 'square', 0.14 * v, b, { cut: 1700 }));
			break;
		case 'take':
			[0, 4, 7, 12].forEach((k, i) => tone(t + i * 0.05, 74 + k, 0.13, 'triangle', 0.26 * v, b));
			break;
		case 'crack':
			hiss(t, 0.14, 1200, 0.6 * v, b);
			tone(t, 52, 0.08, 'square', 0.18 * v, b, { slide: -10, cut: 1400 });
			break;
		case 'bell':
			for (let i = 0; i < 5; i++) tone(t + i * 0.16, 88, 0.15, 'triangle', 0.32 * v, b);
			break;
		case 'tap':
			tone(t, 76, 0.06, 'triangle', 0.24 * v, b, { slide: 5 });
			break;
		case 'no':
			tone(t, 52, 0.12, 'square', 0.12 * v, b, { slide: -3, cut: 900 });
			break;
		case 'win':
			[62, 65, 69, 74, 77, 81].forEach((m, i) => tone(t + i * 0.09, m, 0.5, 'sawtooth', 0.2, b, { cut: 2800, vib: 16 }));
			break;
		case 'lose':
			[69, 65, 62, 57].forEach((m, i) => tone(t + i * 0.16, m, 0.4, 'sawtooth', 0.16, b, { cut: 1400 }));
			break;
	}
}
