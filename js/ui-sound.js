// ------------------------------------------------------------
//  Звуки интерфейса: тихий тик при наведении и мягкий щелчок.
//  Работают только при включённых «Звуках» и «Звуках интерфейса».
// ------------------------------------------------------------
(function () {
    'use strict';

    const SELECTOR = [
        'button',
        'a[href]',
        '[role="button"]',
        'input[type="checkbox"]',
        'input[type="radio"]',
        'select',
        'label.toggle',
        '.tgl[data-toggle]',
        '.legend-card',
        '.gw-card',
        '.brand',
        '.mobile-brand'
    ].join(',');

    const canHover = !!(window.matchMedia &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches);

    let ctx = null;
    let lastHover = null;
    let lastHoverAt = 0;
    let lastClickAt = 0;

    function enabled() {
        const s = window.RZConfig && RZConfig.settings;
        return !!(s && s.sound && s.uiSound !== false);
    }

    function ensureCtx() {
        if (!enabled()) return null;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
            if (!ctx) ctx = new AC();
            return ctx;
        } catch (e) {
            return null;
        }
    }

    function withCtx(fn) {
        const c = ensureCtx();
        if (!c) return;
        if (c.state === 'running') {
            fn(c);
            return;
        }
        try {
            const p = c.resume();
            if (p && p.then) {
                p.then(function () {
                    if (c.state === 'running') fn(c);
                }).catch(function () { });
            }
        } catch (e) { /* ignore */ }
    }

    function tone(c, freq, duration, gain, type) {
        try {
            const t = c.currentTime;
            const osc = c.createOscillator();
            const g = c.createGain();
            osc.type = type || 'sine';
            osc.frequency.setValueAtTime(freq, t);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(gain, t + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
            osc.connect(g);
            g.connect(c.destination);
            osc.start(t);
            osc.stop(t + duration + 0.02);
        } catch (e) { /* ignore */ }
    }

    function noise(c, duration, gain, freq) {
        try {
            const t = c.currentTime;
            const length = Math.max(1, Math.floor(c.sampleRate * duration));
            const buffer = c.createBuffer(1, length, c.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < length; ++i) data[i] = Math.random() * 2 - 1;
            const src = c.createBufferSource();
            src.buffer = buffer;
            const filter = c.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = freq || 1800;
            filter.Q.value = 1.2;
            const g = c.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
            src.connect(filter);
            filter.connect(g);
            g.connect(c.destination);
            src.start(t);
            src.stop(t + duration + 0.01);
        } catch (e) { /* ignore */ }
    }

    function hoverSound() {
        withCtx(function (c) {
            tone(c, 1900, 0.035, 0.016, 'triangle');
            noise(c, 0.018, 0.006, 2600);
        });
    }

    function clickSound() {
        withCtx(function (c) {
            tone(c, 420, 0.07, 0.035, 'sine');
            tone(c, 210, 0.09, 0.018, 'triangle');
            noise(c, 0.03, 0.011, 900);
        });
    }

    function interactive(target) {
        if (!target || !target.closest) return null;
        const el = target.closest(SELECTOR);
        if (!el) return null;
        if (el.disabled || el.getAttribute('aria-disabled') === 'true') return null;
        return el;
    }

    document.addEventListener('pointerdown', ev => {
        if (ev.button !== 0) return;
        const el = interactive(ev.target);
        if (!el) return;
        const now = performance.now();
        if (now - lastClickAt < 60) return;
        lastClickAt = now;
        clickSound();
    }, { passive: true, capture: true });

    document.addEventListener('pointerover', ev => {
        if (!canHover || ev.pointerType === 'touch') return;
        const el = interactive(ev.target);
        if (!el) {
            lastHover = null;
            return;
        }
        if (el === lastHover) return;
        lastHover = el;
        const now = performance.now();
        if (now - lastHoverAt < 120) return;
        lastHoverAt = now;
        hoverSound();
    }, { passive: true, capture: true });

    document.addEventListener('pointerout', ev => {
        if (!lastHover) return;
        const el = interactive(ev.target);
        if (!el || el !== lastHover) return;
        if (ev.relatedTarget && el.contains(ev.relatedTarget)) return;
        lastHover = null;
    }, { passive: true, capture: true });
})();
