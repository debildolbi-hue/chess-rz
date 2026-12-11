// ------------------------------------------------------------
//  Trollface — вступление «Семь ходов».
//  Полноэкранная сцена, счётчик, силуэт, синтезированный звук.
// ------------------------------------------------------------
(function () {
    'use strict';

    let active = null;

    function build() {
        const el = document.createElement('div');
        el.className = 'troll-intro';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-label', 'Вступление Trollface');
        el.innerHTML =
            '<div class="ti-photo">' +
            '<img src="assets/legends/trollface-cut.webp?v=1" alt="Trollface"></div>' +
            '<div class="ti-vignette"></div>' +
            '<div class="ti-grain"></div>' +
            '<div class="ti-dial-wrap">' +
            '<div class="ti-counter-label">ХОДОВ ДО ВМЕШАТЕЛЬСТВА</div>' +
            '<div class="ti-meter">' +
            '<span class="ti-glyph">?</span>' +
            '<div class="ti-bars">' +
            Array.from({ length: 7 }, (_, i) =>
                '<i class="ti-bar" style="--i:' + i + '"></i>').join('') +
            '</div>' +
            '</div>' +
            '<div class="ti-status">ХОД — МОЙ</div>' +
            '</div>' +
            '<div class="ti-copy">' +
            '<div class="ti-kicker">Trollface · особый гость</div>' +
            '<div class="ti-lines">' +
            '<p class="ti-line ti-line-1">Семь ходов. Потом ход — мой.</p>' +
            '<p class="ti-line ti-line-2">Ты не узнаешь, какой именно.</p>' +
            '<p class="ti-line ti-line-3">Проблема?</p>' +
            '</div>' +
            '</div>' +
            '<div class="ti-flash">' +
            '<img src="assets/legends/trollface-flash.jpg" alt=""></div>' +
            '<button class="ti-skip" type="button">Пропустить <kbd>Esc</kbd></button>';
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
        osc.frequency.setValueAtTime(720, t);
        osc.frequency.exponentialRampToValueAtTime(520, t + 0.05);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.045, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 0.08);

        const thump = ctx.createOscillator();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(140, t);
        thump.frequency.exponentialRampToValueAtTime(70, t + 0.09);
        const tg = ctx.createGain();
        tg.gain.setValueAtTime(0.0001, t);
        tg.gain.exponentialRampToValueAtTime(0.06, t + 0.005);
        tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        thump.connect(tg);
        tg.connect(dest);
        thump.start(t);
        thump.stop(t + 0.12);
    }

    function riser(ctx, dest, t) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 1.1);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1.1;
        filter.frequency.setValueAtTime(220, t);
        filter.frequency.exponentialRampToValueAtTime(3200, t + 1.0);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.09, t + 0.7);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        src.start(t);
        src.stop(t + 1.1);
    }

    function impact(ctx, dest, t) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(72, t);
        osc.frequency.exponentialRampToValueAtTime(32, t + 0.85);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.3, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + 1.0);

        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 0.3);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1100;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.16, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(dest);
        src.start(t);
        src.stop(t + 0.31);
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
        drone.gain.value = 0.075;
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

        // 7 тиков счётчика
        [1.2, 1.98, 2.76, 3.54, 4.32, 5.1, 5.88]
            .forEach(t => tick(ctx, master, t0 + t));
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
        document.body.classList.add('troll-intro-open');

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

        const later = (fn, ms) => {
            timeouts.push(setTimeout(fn, ms));
        };

        const num = overlay.querySelector('.ti-glyph');
        const dots = Array.from(overlay.querySelectorAll('.ti-bar'));
        const status = overlay.querySelector('.ti-status');
        const setNum = n => {
            dots.forEach((d, i) => d.classList.toggle('off', i >= n));
            num.classList.remove('pop');
            void num.offsetWidth;
            num.classList.add('pop');
        };

        // Семь точек гаснут одна за другой.
        [1.2, 1.98, 2.76, 3.54, 4.32, 5.1, 5.88].forEach((at, i) => {
            later(() => setNum(6 - i), at * 1000);
        });
        later(() => {
            num.textContent = '!';
            num.classList.remove('pop');
            void num.offsetWidth;
            num.classList.add('pop');
            status.textContent = 'ХОД — МОЙ';
            status.classList.add('show');
        }, 6000);
        later(() => {
            overlay.classList.add('ti-impact');
            status.textContent = 'ПРОБЛЕМА?';
        }, 7000);
        later(() => overlay.classList.remove('ti-impact'), 7650);

        const close = () => {
            if (closed) return;
            closed = true;
            clearTimeout(timer);
            timeouts.forEach(clearTimeout);
            document.removeEventListener('keydown', onKey);
            overlay.classList.add('ti-closing');
            fadeOut(audio);
            setTimeout(() => {
                overlay.remove();
                document.body.classList.remove('troll-intro-open');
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
            if (ev.target.closest('.ti-skip')) return;
            close();
        });
        overlay.querySelector('.ti-skip').addEventListener('click', ev => {
            ev.stopPropagation();
            close();
        });
        document.addEventListener('keydown', onKey);
        timer = setTimeout(close, 10800);
    }

    window.RZTrollIntro = { play };
})();
