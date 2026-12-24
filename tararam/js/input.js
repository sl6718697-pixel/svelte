// Управление: два пальца на телефоне, WASD и мышь на компьютере.
export function makeInput(el, sticks) {
	const keys = new Set();
	const st = {
		move: { x: 0, y: 0 }, // -1..1
		aim: null, // {x, y, kind} пока палец тянет прицел
		mouse: null, // координаты мыши
		touch: matchMedia('(pointer: coarse)').matches,
		fire: [], // очередь: {kind:'attack'|'solo', dir:{x,y}|null, mouse:bool}
		held: false
	};
	const R = 52;
	const touches = new Map();
	const place = (s, x, y) => {
		s.style.left = x + 'px';
		s.style.top = y + 'px';
	};
	const knob = (s, dx, dy) => (s.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`);
	const home = (s) => {
		s.style.left = s.style.top = '';
		s.classList.remove('on');
		knob(s, 0, 0);
	};
	const down = (e) => {
		if (e.pointerType === 'mouse') {
			const b = e.target.closest?.('.gear-btn,.solo-btn');
			if (b) {
				st.fire.push({ kind: b.classList.contains('gear-btn') ? 'gear' : 'solo', dir: null });
				return;
			}
			st.touch = false;
			st.mouse = { x: e.clientX, y: e.clientY };
			if (e.button === 0) {
				st.held = true;
				st.fire.push({ kind: 'attack', mouse: true });
			}
			if (e.button === 2) st.fire.push({ kind: 'solo', mouse: true });
			return;
		}
		e.preventDefault();
		st.touch = true;
		const role = e.target.closest?.('.gear-btn') ? 'gear' : e.target.closest?.('.solo-btn') ? 'solo' : e.clientX < innerWidth * 0.45 ? 'move' : 'attack';
		for (const t of touches.values()) if (t.role === role) return;
		const s = sticks[role];
		const b = s.getBoundingClientRect();
		let ox = e.clientX;
		let oy = e.clientY;
		if (role === 'solo' || role === 'gear') {
			ox = b.left + b.width / 2;
			oy = b.top + b.height / 2;
		} else place(s, ox, oy);
		s.classList.add('on');
		touches.set(e.pointerId, { role, s, ox, oy, dx: 0, dy: 0, far: false });
		try {
			el.setPointerCapture(e.pointerId);
		} catch {
			/* не страшно */
		}
	};
	const moveTo = (e) => {
		if (e.pointerType === 'mouse') {
			st.mouse = { x: e.clientX, y: e.clientY };
			return;
		}
		const t = touches.get(e.pointerId);
		if (!t) return;
		let dx = (e.clientX - t.ox) / R;
		let dy = (e.clientY - t.oy) / R;
		const l = Math.hypot(dx, dy);
		if (l > 1) {
			dx /= l;
			dy /= l;
		}
		t.dx = dx;
		t.dy = dy;
		if (l > 0.3) t.far = true;
		knob(t.s, dx * R * 0.7, dy * R * 0.7);
		if (t.role === 'move') st.move = l < 0.12 ? { x: 0, y: 0 } : { x: dx, y: dy };
		else st.aim = l > 0.3 ? { x: dx, y: dy, kind: t.role } : null;
	};
	const up = (e) => {
		if (e.pointerType === 'mouse') {
			if (e.button === 0) st.held = false;
			return;
		}
		const t = touches.get(e.pointerId);
		if (!t) return;
		touches.delete(e.pointerId);
		home(t.s);
		if (t.role === 'move') st.move = { x: 0, y: 0 };
		else {
			const l = Math.hypot(t.dx, t.dy);
			// Короткий тап бьёт сам в ближайшего, а возврат пальца в центр отменяет удар.
			if (e.type !== 'pointercancel') {
				if (!t.far) st.fire.push({ kind: t.role, dir: null });
				else if (l > 0.3) st.fire.push({ kind: t.role, dir: { x: t.dx, y: t.dy } });
			}
			st.aim = null;
		}
	};
	const axes = () => {
		if (touches.size) return;
		const k = (...c) => c.some((q) => keys.has(q));
		const x = (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0);
		const y = (k('KeyS', 'ArrowDown') ? 1 : 0) - (k('KeyW', 'ArrowUp') ? 1 : 0);
		const l = Math.hypot(x, y) || 1;
		st.move = { x: x / l, y: y / l };
	};
	const kd = (e) => {
		if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
		if (e.repeat) return;
		keys.add(e.code);
		if (e.code === 'Space' || e.code === 'KeyE') st.fire.push({ kind: 'solo', mouse: !!st.mouse });
		if (e.code === 'KeyQ' || e.code === 'ShiftLeft' || e.code === 'KeyR') st.fire.push({ kind: 'gear', mouse: !!st.mouse });
		if (e.code === 'KeyF') st.fire.push({ kind: 'attack', dir: null });
		axes();
	};
	const ku = (e) => {
		keys.delete(e.code);
		axes();
	};
	const blur = () => {
		keys.clear();
		st.held = false;
		st.move = { x: 0, y: 0 };
	};
	const menu = (e) => e.preventDefault();
	const on = [[el, 'pointerdown', down], [sticks.solo, 'pointerdown', down], [sticks.gear, 'pointerdown', down], [window, 'pointermove', moveTo], [window, 'pointerup', up], [window, 'pointercancel', up], [window, 'keydown', kd], [window, 'keyup', ku], [window, 'blur', blur], [el, 'contextmenu', menu]];
	for (const [t, n, f] of on) t.addEventListener(n, f, { passive: false });
	st.dispose = () => {
		for (const [t, n, f] of on) t.removeEventListener(n, f);
		for (const t of touches.values()) home(t.s);
	};
	return st;
}
