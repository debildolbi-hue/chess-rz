// ------------------------------------------------------------
//  Достижения профиля. Общие для аккаунта и публичной карточки.
// ------------------------------------------------------------
(function () {
    'use strict';

    const LEGEND_IDS = ['fischer', 'carlsen', 'nakamura', 'romzzzeus',
        'mellstroy', 'levi-mittens', 'jeffrey', 'ringo'];
    const LEGEND_NAMES = {
        fischer: 'Фишер',
        carlsen: 'Карлсен',
        nakamura: 'Накамура',
        romzzzeus: 'romzzzeus',
        mellstroy: 'MELLSTROY',
        'levi-mittens': 'Levi и Mittens',
        jeffrey: 'JEFFREY EPSTEIN',
        ringo: 'Ringo Roadagain'
    };
    const LEGEND_IMAGES = {
        fischer: 'assets/legends/fischer.png',
        carlsen: 'assets/legends/carlsen.png',
        nakamura: 'assets/legends/nakamura.png',
        romzzzeus: 'assets/legends/romzzzeus.png',
        mellstroy: 'assets/legends/mellstroy.png',
        'levi-mittens': 'assets/legends/levi-mittens.png',
        jeffrey: 'assets/legends/epstein.png',
        ringo: 'assets/legends/ringo.png'
    };

    function accuracyOf(stats) {
        if (!stats || !stats.accuracyN) return null;
        return Math.round(stats.accuracySum / stats.accuracyN);
    }

    function legendWins(stats) {
        const w = stats && stats.legendWins;
        return w && typeof w === 'object' ? w : {};
    }

    const LIST = [
        {
            id: 'first', icon: '♟', name: 'Первый ход',
            desc: 'Сыграйте первую партию',
            test: s => (Number(s.games) || 0) >= 1
        },
        {
            id: 'win', icon: '⚔', name: 'Первая победа',
            desc: 'Выиграйте партию',
            test: s => (Number(s.wins) || 0) >= 1
        },
        {
            id: 'wins10', icon: '🏅', name: '10 побед',
            desc: 'Выиграйте 10 партий',
            test: s => (Number(s.wins) || 0) >= 10
        },
        {
            id: 'games50', icon: '📚', name: '50 партий',
            desc: 'Сыграйте 50 партий',
            test: s => (Number(s.games) || 0) >= 50
        },
        {
            id: 'acc90', icon: '🎯', name: 'Снайпер',
            desc: 'Точность 90%+',
            test: (s) => {
                const a = accuracyOf(s);
                return a != null && a >= 90;
            }
        },
        {
            id: 'streak3', icon: '🔥', name: 'На серии',
            desc: '3 победы подряд',
            test: s => (Number(s.bestStreak) || 0) >= 3
        },
        {
            id: 'peak1500', icon: '📈', name: '1500 Elo',
            desc: 'Достигните 1500',
            test: s => (Number(s.peakElo) || Number(s.elo) || 0) >= 1500
        },
        {
            id: 'peak1800', icon: '👑', name: '1800 Elo',
            desc: 'Достигните 1800',
            test: s => (Number(s.peakElo) || Number(s.elo) || 0) >= 1800
        },
        {
            id: 'allmodes', icon: '🌍', name: 'Все режимы',
            desc: 'AI, LEGENDS и сеть',
            test: (s) => {
                const hist = Array.isArray(s.history) ? s.history : [];
                const modes = new Set(hist.map(e => e.mode).filter(Boolean));
                return modes.has('ai') && modes.has('legends') && modes.has('net');
            }
        },
        {
            id: 'blunders10', icon: '🙈', name: 'Гроссмейстер зевков',
            desc: '10 зевков в одной партии',
            test: s => (Number(s.blunderGame) || 0) >= 10
        },
        {
            id: 'legend_fischer', img: LEGEND_IMAGES.fischer,
            name: LEGEND_NAMES.fischer,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).fischer) || 0) >= 1
        },
        {
            id: 'legend_carlsen', img: LEGEND_IMAGES.carlsen,
            name: LEGEND_NAMES.carlsen,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).carlsen) || 0) >= 1
        },
        {
            id: 'legend_nakamura', img: LEGEND_IMAGES.nakamura,
            name: LEGEND_NAMES.nakamura,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).nakamura) || 0) >= 1
        },
        {
            id: 'legend_romzzzeus', img: LEGEND_IMAGES.romzzzeus,
            name: LEGEND_NAMES.romzzzeus,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).romzzzeus) || 0) >= 1
        },
        {
            id: 'legend_mellstroy', img: LEGEND_IMAGES.mellstroy,
            name: LEGEND_NAMES.mellstroy,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).mellstroy) || 0) >= 1
        },
        {
            id: 'legend_levi', img: LEGEND_IMAGES['levi-mittens'],
            name: LEGEND_NAMES['levi-mittens'],
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s)['levi-mittens']) || 0) >= 1
        },
        {
            id: 'legend_jeffrey', img: LEGEND_IMAGES.jeffrey,
            name: LEGEND_NAMES.jeffrey,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).jeffrey) || 0) >= 1
        },
        {
            id: 'legend_ringo', img: LEGEND_IMAGES.ringo,
            name: LEGEND_NAMES.ringo,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).ringo) || 0) >= 1
        },
        {
            id: 'legend_all', icon: '🏆', name: 'Все легенды',
            desc: 'Победите всех восьми без подсказок и отмен',
            test: (s) => {
                const w = legendWins(s);
                return LEGEND_IDS.every(id => (Number(w[id]) || 0) >= 1);
            }
        }
    ];

    const BY_ID = {};
    for (const a of LIST) BY_ID[a.id] = a;

    function forStats(stats) {
        stats = stats || {};
        return LIST.map(a => Object.assign({}, a, {
            ok: !!a.test(stats)
        }));
    }

    function ids(stats) {
        return forStats(stats).filter(a => a.ok).map(a => a.id);
    }

    function byId(id) {
        return BY_ID[id] || null;
    }

    window.RZAchievements = {
        LIST,
        forStats,
        ids,
        byId,
        accuracyOf,
        LEGEND_IDS,
        LEGEND_NAMES,
        LEGEND_IMAGES
    };
})();
