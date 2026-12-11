// ------------------------------------------------------------
//  Techies — вступление «Три мины».
//  Гоблины, минное поле, взрыв и синтезированный звук.
// ------------------------------------------------------------
(function () {
    'use strict';

    let active = null;

    function build() {
        const el = document.createElement('div');
        el.className = 'tech-intro';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', 'Вступление Techies');

        const mines = new Set();
        while (mines.size < 3) mines.add(Math.floor(Math.random() * 64));
        let cells = '';
        for (let i = 0; i < 64; ++i) {
            cells += '<i' + (mines.has(i) ? ' class="mine"' : '') + '></i>';
        }

        el.innerHTML =
            '<div class="tc-image">' +
            '<img src="assets/legends/techies-cut.webp?v=1" alt="Techies"></div>' +
            '<div class="tc-minefield">' + cells + '</div>' +
            '<div class="tc-vignette"></div>' +
            '<div class="tc-grain"></div>' +
            '<div class="tc-boom"></div>' +
            '<div class="tc-copy">' +
            '<div class="tc-kicker">Techies · особые гости</div>' +
            '<div class="tc-lines">' +
            '<p class="tc-line tc-line-1">Три мины. Восемь клеток. Одна ошибка.</p>' +
            '<p class="tc-line tc-line-2">Мы не скажем, где они.</p>' +
            '<p class="tc-line tc-line-3">Бум.</p>' +
            '</div>' +
            '</div>' +
            '<button class="tc-skip" type="button">Пропустить <kbd>Esc</kbd></button>';
        return el;
    }

    function noiseBuffer(ctx, seconds) {
        const buffer = ctx.createBuffer(1,
            Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; ++i) data[i] = Math.random() * 2 - 1;
        return buffer;
    }

    function tick(ctx, dest, t) {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1100, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.04, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.07);
    }

    function hiss(ctx, dest, t) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 6.8);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2400;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.018, t + 1.2);
        g.gain.linearRampToValueAtTime(0.028, t + 5.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 6.8);
        src.connect(hp);
        hp.connect(g);
        g.connect(dest);
        src.start(t);
        src.stop(t + 6.9);
    }

    function boom(ctx, dest, t) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, t);
        osc.frequency.exponentialRampToValueAtTime(28, t + 1.0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.4, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 1.15);

        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 0.8);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1800, t);
        lp.frequency.exponentialRampToValueAtTime(300, t + 0.7);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.24, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(dest);
        src.start(t);
        src.stop(t + 0.82);
    }

    function createAudio() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        const ctx = new AC();
        const master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);

        const t0 = ctx.currentTime + 0.05;
        master.gain.setValueAtTime(0, t0);
        master.gain.linearRampToValueAtTime(0.3, t0 + 0.7);

        const drone = ctx.createGain();
        drone.gain.value = 0.055;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 200;
        drone.connect(lp);
        lp.connect(master);
        [55, 82.5, 110].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            osc.type = i === 0 ? 'sine' : 'triangle';
            osc.frequency.value = freq;
            osc.connect(drone);
            osc.start(t0);
            osc.stop(t0 + 10.9);
        });

        hiss(ctx, master, t0 + 0.2);
        for (let t = 0.6; t < 6.8; t += 0.55) tick(ctx, master, t0 + t);
        boom(ctx, master, t0 + 7.0);

        master.gain.setValueAtTime(0.3, t0 + 9.7);
        master.gain.linearRampToValueAtTime(0.0001, t0 + 10.7);

        return { ctx, master };
    }

    function fadeOut(audio) {
        if (!audio) return;
        try {
            const now = audio.ctx.currentTime;
            audio.master.gain.cancelScheduledValues(now);
            audio.master.gain.setValueAtTime(
                Math.max(0.0001, audio.master.gain.value), now);
            audio.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        } catch (e) { /* ignore */ }
    }

    function play(after) {
        if (active) return;
        const overlay = build();
        document.body.appendChild(overlay);
        document.body.classList.add('tech-intro-open');

        let audio = null;
        try {
            audio = createAudio();
            if (audio && audio.ctx.resume) audio.ctx.resume();
        } catch (e) {
            audio = null;
        }

        const token = {};
        active = token;
        let closed = false;
        let timer = null;
        const timeouts = [];
        const later = (fn, ms) => timeouts.push(setTimeout(fn, ms));

        later(() => overlay.classList.add('tc-impact'), 7000);
        later(() => overlay.classList.remove('tc-impact'), 7900);

        const close = () => {
            if (closed) return;
            closed = true;
            clearTimeout(timer);
            timeouts.forEach(clearTimeout);
            document.removeEventListener('keydown', onKey);
            overlay.classList.add('tc-closing');
            fadeOut(audio);
            setTimeout(() => {
                overlay.remove();
                document.body.classList.remove('tech-intro-open');
                if (active === token) active = null;
                if (audio) {
                    try { audio.ctx.close(); } catch (e) { /* ignore */ }
                }
                if (typeof after === 'function') after();
            }, 320);
        };

        const onKey = ev => {
            if (ev.key === 'Escape') close();
        };

        overlay.addEventListener('click', ev => {
            if (ev.target.closest('.tc-skip')) return;
            close();
        });
        overlay.querySelector('.tc-skip').addEventListener('click', ev => {
            ev.stopPropagation();
            close();
        });
        document.addEventListener('keydown', onKey);
        timer = setTimeout(close, 10800);
    }

    window.RZTechiesIntro = { play };
})();
