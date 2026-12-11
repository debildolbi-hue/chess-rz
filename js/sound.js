// ------------------------------------------------------------
//  Звуки (WAV/MP3 из набора chess.com)
// ------------------------------------------------------------
(function () {
    'use strict';

    const FILES = {
        'move-self': 'sounds/move-self.wav',
        'move-opponent': 'sounds/move-opponent.wav',
        'capture': 'sounds/capture.wav',
        'castle': 'sounds/castle.wav',
        'promote': 'sounds/promote.wav',
        'check': 'sounds/move-check.wav',
        'end': 'sounds/game-end.wav',
        'win': 'sounds/victory-rz.wav',
        'lose': 'sounds/defeat-rz.wav',
        'draw': 'sounds/game-draw.wav',
        'laser': 'sounds/laser.wav',
        'laugh': 'sounds/evil-laugh.mp3',
        'troll': 'sounds/budgetz.mp3',
        'mine-arm': 'sounds/mine-arm.mp3',
        'mine-boom': 'sounds/mine-boom.mp3',
        'mandom': 'sounds/mandom.mp3',
        'menu': 'sounds/menu.mp3'
    };

    const players = {};
    let enabled = true;
    let unlocked = false;

    function init(isEnabled) {
        enabled = isEnabled !== false;
        for (const name of Object.keys(FILES)) {
            const a = new Audio(window.RZConfig.path(FILES[name]));
            a.preload = 'auto';
            a.volume = (name === 'menu') ? 0.65
                : (name === 'laugh') ? 0.32
                : (name === 'troll') ? 0.35
                : (name === 'mine-arm') ? 0.275
                : (name === 'mine-boom') ? 0.35
                : (name === 'mandom') ? 0.3 : 0.85;
            players[name] = a;
        }
    }

    function setEnabled(on) {
        enabled = !!on;
    }

    // Браузеры разрешают звук только после первого действия пользователя.
    function unlock() {
        if (unlocked) return;
        unlocked = true;
        const a = players['move-self'];
        if (!a) return;
        const prev = a.volume;
        a.volume = 0;
        const p = a.play();
        if (p && p.catch) p.catch(function () { });
        a.pause();
        a.currentTime = 0;
        a.volume = prev;
    }

    function play(name) {
        if (!enabled) return null;
        const src = players[name];
        if (!src) return null;
        try {
            // Клон позволяет накладывать звуки друг на друга
            const node = src.cloneNode(true);
            node.volume = src.volume;
            const p = node.play();
            if (p && p.catch) p.catch(function () { });
            return node;
        } catch (e) { /* звук не критичен */ }
        return null;
    }

    // Играет звук и обрывает его через ms миллисекунд.
    function playFor(name, ms) {
        const node = play(name);
        if (!node) return null;
        setTimeout(function () {
            try {
                node.pause();
                node.currentTime = 0;
            } catch (e) { /* ignore */ }
        }, Math.max(0, ms || 0));
        return node;
    }

    function stop(node) {
        if (!node) return;
        try {
            node.pause();
            node.currentTime = 0;
        } catch (e) { /* ignore */ }
    }

    window.RZSound = { init, setEnabled, play, playFor, stop, unlock };
})();
