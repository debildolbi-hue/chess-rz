// ------------------------------------------------------------
//  Enrico Pucci — вступление «Made in Heaven».
//  Часы, ускоряющееся время, поворот доски.
// ------------------------------------------------------------
(function () {
    'use strict';

    let active = null;

    function cells() {
        let out = '';
        for (let i = 0; i < 64; ++i) out += '<i></i>';
        return out;
    }

    function build() {
        const el = document.createElement('div');
        el.className = 'pucci-intro';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', 'Вступление Enrico Pucci');
        let nums = '';
        for (let n = 1; n <= 12; ++n) {
            nums += '<span class="pi-num" style="--n:' + n +
                '"><i>' + n + '</i></span>';
        }
        el.innerHTML =
            '<div class="pi-portrait"><img src="assets/legends/pucci.jpg" alt="Enrico Pucci"></div>' +
            '<div class="pi-halo"></div>' +
            '<div class="pi-grain"></div>' +
            '<div class="pi-board">' + cells() +
            '<div class="pi-clockface">' + nums +
            '<div class="pi-hand pi-hour"></div>' +
            '<div class="pi-hand pi-minute"></div>' +
            '<div class="pi-hand pi-second"></div>' +
            '<div class="pi-center"></div>' +
            '</div></div>' +
            '<div class="pi-copy">' +
            '<div class="pi-kicker">Enrico Pucci · особый гость</div>' +
            '<div class="pi-lines">' +
            '<p class="pi-line pi-line-1">Гравитация — это лишь привычка.</p>' +
            '<p class="pi-line pi-line-2">Я поверну доску. Потом ускорю время.</p>' +
            '<p class="pi-line pi-line-3">Ты уже опоздал.</p>' +
            '</div>' +
            '</div>' +
            '<button class="pi-skip" type="button">Пропустить <kbd>Esc</kbd></button>';
        return el;
    }

    function noiseBuffer(ctx, seconds) {
        const buffer = ctx.createBuffer(1,
            Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; ++i) data[i] = Math.random() * 2 - 1;
        return buffer;
    }

    function tick(ctx, dest, t, gain) {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1500, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gain || 0.035, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.05);
    }

    function riser(ctx, dest, t) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 1.1);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1;
        filter.frequency.setValueAtTime(250, t);
        filter.frequency.exponentialRampToValueAtTime(3600, t + 1.0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.09, t + 0.7);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
        src.connect(filter);
        filter.connect(g);
        g.connect(dest);
        src.start(t);
        src.stop(t + 1.1);
    }

    function impact(ctx, dest, t) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(80, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.9);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.32, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 1.05);

        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 0.35);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1000;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.16, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(dest);
        src.start(t);
        src.stop(t + 0.36);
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
        master.gain.linearRampToValueAtTime(0.32, t0 + 0.7);

        const drone = ctx.createGain();
        drone.gain.value = 0.06;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 210;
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

        // ускоряющийся тик
        let t = 0.5;
        let gap = 0.85;
        while (t < 6.9) {
            tick(ctx, master, t0 + t, 0.02 + (t / 7) * 0.025);
            t += gap;
            gap = Math.max(0.12, gap * 0.86);
        }
        riser(ctx, master, t0 + 6.0);
        impact(ctx, master, t0 + 7.0);

        master.gain.setValueAtTime(0.32, t0 + 9.8);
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
        document.body.classList.add('pucci-intro-open');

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

        later(() => overlay.classList.add('pi-impact'), 7000);
        later(() => overlay.classList.remove('pi-impact'), 7900);

        const close = () => {
            if (closed) return;
            closed = true;
            clearTimeout(timer);
            timeouts.forEach(clearTimeout);
            document.removeEventListener('keydown', onKey);
            overlay.classList.add('pi-closing');
            fadeOut(audio);
            setTimeout(() => {
                overlay.remove();
                document.body.classList.remove('pucci-intro-open');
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
            if (ev.target.closest('.pi-skip')) return;
            close();
        });
        overlay.querySelector('.pi-skip').addEventListener('click', ev => {
            ev.stopPropagation();
            close();
        });
        document.addEventListener('keydown', onKey);
        timer = setTimeout(close, 10800);
    }

    window.RZPucciIntro = { play };
})();
