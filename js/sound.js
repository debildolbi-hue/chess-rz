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
        'win': 'sounds/lichess-victory.mp3',
        'lose': 'sounds/lichess-defeat.mp3',
        'draw': 'sounds/game-draw.wav',
        'laser': 'sounds/laser.wav',
        'laugh': 'sounds/evil-laugh.mp3',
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
                : (name === 'laugh') ? 0.32 : 0.85;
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
        if (!enabled) return;
        const src = players[name];
        if (!src) return;
        try {
            // Клон позволяет накладывать звуки друг на друга
            const node = src.cloneNode(true);
            node.volume = src.volume;
            const p = node.play();
            if (p && p.catch) p.catch(function () { });
        } catch (e) { /* звук не критичен */ }
    }

    window.RZSound = { init, setEnabled, play, unlock };
})();
