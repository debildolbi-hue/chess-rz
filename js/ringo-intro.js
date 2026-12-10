// ------------------------------------------------------------
//  Ringo Roadagain — вступление с часами Mandom.
//  Полноэкранная сцена, синтезированный звук, скип.
// ------------------------------------------------------------
(function () {
    'use strict';

    let active = null;

    function build() {
        const el = document.createElement('div');
        el.className = 'ringo-intro';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', 'Вступление Ringo Roadagain');
        el.innerHTML =
            '<div class="ri-bg"><img src="assets/design-v2/ringo-intro.jpg?v=2" alt="Ringo Roadagain"></div>' +
            '<div class="ri-vignette"></div>' +
            '<div class="ri-grain"></div>' +
            '<div class="ri-clock-wrap">' +
            '<div class="ri-clock-label">MANDOM</div>' +
            '<div class="ri-clock">' +
            '<div class="ri-hand ri-hour"></div>' +
            '<div class="ri-hand ri-minute"></div>' +
            '<div class="ri-hand ri-second"></div>' +
            '<div class="ri-center"></div>' +
            '<div class="ri-ring"></div>' +
            '</div>' +
            '<div class="ri-rewind">REWIND</div>' +
            '</div>' +
            '<div class="ri-copy">' +
            '<div class="ri-kicker">Ringo Roadagain</div>' +
            '<div class="ri-lines">' +
            '<p class="ri-line ri-line-1">Время — единственное, что нельзя вернуть.</p>' +
            '<p class="ri-line ri-line-2">Но я уже это сделал. Mandom отмотал твой ход.</p>' +
            '<p class="ri-line ri-line-3">Дуэль начинается. Не разочаруй меня.</p>' +
            '</div>' +
            '</div>' +
            '<button class="ri-skip" type="button">Пропустить <kbd>Esc</kbd></button>';
        return el;
    }

    function noiseBuffer(ctx, seconds) {
        const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)),
            ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; ++i) data[i] = Math.random() * 2 - 1;
        return buffer;
    }

    function tick(ctx, dest, t) {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1600, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.055, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.06);
    }

    function whoosh(ctx, dest, t) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 1.4);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 0.8;
        filter.frequency.setValueAtTime(180, t);
        filter.frequency.exponentialRampToValueAtTime(2200, t + 1.2);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.11, t + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        src.start(t);
        src.stop(t + 1.4);
    }

    function impact(ctx, dest, t) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(70, t);
        osc.frequency.exponentialRampToValueAtTime(38, t + 0.8);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.26, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.95);

        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 0.25);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.14, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(dest);
        src.start(t);
        src.stop(t + 0.26);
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
        master.gain.linearRampToValueAtTime(0.34, t0 + 0.7);

        const drone = ctx.createGain();
        drone.gain.value = 0.075;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 190;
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

        for (let t = 0.15; t < 10.4; t += 0.5) tick(ctx, master, t0 + t);
        whoosh(ctx, master, t0);
        impact(ctx, master, t0 + 7.15);

        master.gain.setValueAtTime(0.34, t0 + 9.9);
        master.gain.linearRampToValueAtTime(0.0001, t0 + 10.75);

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
        document.body.classList.add('ringo-intro-open');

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
            overlay.classList.add('ri-closing');
            fadeOut(audio);
            setTimeout(() => {
                overlay.remove();
                document.body.classList.remove('ringo-intro-open');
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
            if (ev.target.closest('.ri-skip')) return;
            close();
        });
        overlay.querySelector('.ri-skip').addEventListener('click', ev => {
            ev.stopPropagation();
            close();
        });
        document.addEventListener('keydown', onKey);
        timer = setTimeout(close, 10800);
    }

    window.RZRingoIntro = { play };
})();
