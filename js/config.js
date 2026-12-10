// ------------------------------------------------------------
//  Настройки и константы интерфейса
// ------------------------------------------------------------
(function () {
    'use strict';

    const STORAGE_KEY = 'rz.chess.settings.v1';
    // Версия набора умолчаний: при смене один раз поправляем старые
    // сохранённые настройки (координаты и оценки ходов — выключены).
    const DEFAULTS_REV = 2;

    const DEFAULTS = {
        sound: true,
        uiSound: true,
        coords: false,
        hints: true,
        grades: false,
        anim: true,
        centerBoard: false,
        boardTheme: 'brown',
        pieceSet: 'neo',
        aiRating: 1200,
        defaultsRev: DEFAULTS_REV
    };

    const config = {
        // MQTT остаётся только для Windows-версии. Веб и Android играют
        // через Supabase Realtime (см. RZNet.Realtime в net.js).
        brokerUrl: 'wss://broker.hivemq.com:8884/mqtt',
        topicPrefix: 'chessrz/rz-',
        // Глобальный рейтинг (публичный publishable key, безопасен для браузера)
        supabaseUrl: 'https://dqqlyhgeryaomnzaxeoq.supabase.co',
        supabaseKey: 'sb_publishable_JapXJRVuMLJarw5ziK_ESg_bH58Kzaf',
        timeControls: [3, 5, 10],
        defaultMinutes: 10,
        settings: Object.assign({}, DEFAULTS)
    };

    config.load = function () {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const saved = JSON.parse(raw);
            for (const k of Object.keys(DEFAULTS)) {
                if (typeof saved[k] === typeof DEFAULTS[k]) config.settings[k] = saved[k];
            }
            if (saved.defaultsRev !== DEFAULTS_REV) {
                // Старые сохранения: один раз выключаем координаты и оценки.
                config.settings.coords = false;
                config.settings.grades = false;
                config.settings.defaultsRev = DEFAULTS_REV;
                config.save();
            }
        } catch (e) { /* приватный режим — просто игнорируем */ }
    };

    config.save = function () {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(config.settings));
        } catch (e) { /* игнорируем */ }
    };

    config.reset = function () {
        config.settings = Object.assign({}, DEFAULTS);
        config.save();
    };

    config.path = function (rel) {
        // Относительные пути работают и с file://, и с хостинга
        return 'assets/' + rel;
    };

    window.RZConfig = config;
})();
