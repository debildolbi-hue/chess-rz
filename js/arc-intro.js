// ------------------------------------------------------------
//  Arc Warden — вступление «Раздвоение».
//  Две доски, кристалл, синтезированный звук.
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
        el.className = 'arc-intro';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', 'Вступление Arc Warden');
        el.innerHTML =
            '<div class="ai-orb">' +
            '<img src="assets/legends/arc-warden-intro.jpg" alt="Arc Warden"></div>' +
            '<div class="ai-glow"></div>' +
            '<div class="ai-grain"></div>' +
            '<div class="ai-worlds">' +
            '<div class="ai-board ai-board-a">' + cells() + '</div>' +
            '<div class="ai-board ai-board-b">' + cells() + '</div>' +
            '</div>' +
            '<div class="ai-copy">' +
            '<div class="ai-kicker">Arc Warden · особый гость</div>' +
            '<div class="ai-lines">' +
            '<p class="ai-line ai-line-1">Один мир — это слишком мало.</p>' +
            '<p class="ai-line ai-line-2">Я уже играю в двух. Ты — в одной.</p>' +
            '<p class="ai-line ai-line-3">Раздвоение начинается.</p>' +
            '</div>' +
            '</div>' +
            '<button class="ai-skip" type="button">Пропустить <kbd>Esc</kbd></button>';
        return el;
    }

    function noiseBuffer(ctx, seconds) {
        const buffer = ctx.createBuffer(1,
            Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; ++i) data[i] = Math.random() * 2 - 1;
        return buffer;
    }

    function chime(ctx, dest, t, freq, gain) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 1.7);
    }

    function pulse(ctx, dest, t) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(92, t);
        osc.frequency.exponentialRampToValueAtTime(52, t + 0.4);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.52);
    }

    function riser(ctx, dest, t) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 1.1);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1.2;
        filter.frequency.setValueAtTime(260, t);
        filter.frequency.exponentialRampToValueAtTime(3600, t + 1.0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.085, t + 0.75);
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
        osc.frequency.setValueAtTime(68, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.9);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.3, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 1.05);

        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 0.35);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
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
        master.gain.linearRampToValueAtTime(0.3, t0 + 0.8);

        const drone = ctx.createGain();
        drone.gain.value = 0.07;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 230;
        drone.connect(lp);
        lp.connect(master);
        [55, 82.5, 110, 164.8].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            osc.type = i % 2 ? 'triangle' : 'sine';
            osc.frequency.value = freq;
            osc.connect(drone);
            osc.start(t0);
            osc.stop(t0 + 10.9);
        });

        chime(ctx, master, t0 + 0.25, 880, 0.045);
        chime(ctx, master, t0 + 0.7, 1318.5, 0.03);
        [1.0, 2.2, 3.4, 4.6, 5.8].forEach(t => pulse(ctx, master, t0 + t));
        riser(ctx, master, t0 + 6.0);
        impact(ctx, master, t0 + 7.0);

        master.gain.setValueAtTime(0.3, t0 + 9.8);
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
        document.body.classList.add('arc-intro-open');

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

        const close = () => {
            if (closed) return;
            closed = true;
            clearTimeout(timer);
            document.removeEventListener('keydown', onKey);
            overlay.classList.add('ai-closing');
            fadeOut(audio);
            setTimeout(() => {
                overlay.remove();
                document.body.classList.remove('arc-intro-open');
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

        setTimeout(() => overlay.classList.add('ai-impact'), 7000);

        overlay.addEventListener('click', ev => {
            if (ev.target.closest('.ai-skip')) return;
            close();
        });
        overlay.querySelector('.ai-skip').addEventListener('click', ev => {
            ev.stopPropagation();
            close();
        });
        document.addEventListener('keydown', onKey);
        timer = setTimeout(close, 10800);
    }

    window.RZArcIntro = { play };
})();
