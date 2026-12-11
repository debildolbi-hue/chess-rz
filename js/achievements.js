// ------------------------------------------------------------
//  Достижения профиля. Общие для аккаунта и публичной карточки.
// ------------------------------------------------------------
(function () {
    'use strict';

    const LEGEND_IDS = ['mellstroy', 'levi-mittens',
        'jeffrey', 'ringo', 'sunflower', 'trollface', 'arc-warden',
        'techies', 'pucci'];
    const LEGEND_NAMES = {
        mellstroy: 'MELLSTROY',
        'levi-mittens': 'Levi и Mittens',
        jeffrey: 'JEFFREY EPSTEIN',
        ringo: 'Ringo Roadagain',
        sunflower: 'Sunflower',
        trollface: 'Trollface',
        'arc-warden': 'Arc Warden',
        techies: 'Techies',
        pucci: 'Enrico Pucci'
    };
    const LEGEND_IMAGES = {
        mellstroy: 'assets/legends/mellstroy.png',
        'levi-mittens': 'assets/legends/levi-mittens.png',
        jeffrey: 'assets/legends/epstein.png',
        ringo: 'assets/legends/ringo.png',
        sunflower: 'assets/legends/sunflower.png',
        trollface: 'assets/legends/trollface.jpg',
        'arc-warden': 'assets/legends/arc-warden.jpg',
        techies: 'assets/legends/techies.jpg',
        pucci: 'assets/legends/pucci.jpg'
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
            desc: 'AI, особые гости и сеть',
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
            id: 'legend_sunflower', img: LEGEND_IMAGES.sunflower,
            name: LEGEND_NAMES.sunflower,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).sunflower) || 0) >= 1
        },
        {
            id: 'legend_trollface', img: LEGEND_IMAGES.trollface,
            name: LEGEND_NAMES.trollface,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).trollface) || 0) >= 1
        },
        {
            id: 'legend_arc_warden', img: LEGEND_IMAGES['arc-warden'],
            name: LEGEND_NAMES['arc-warden'],
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s)['arc-warden']) || 0) >= 1
        },
        {
            id: 'legend_techies', img: LEGEND_IMAGES.techies,
            name: LEGEND_NAMES.techies,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).techies) || 0) >= 1
        },
        {
            id: 'legend_pucci', img: LEGEND_IMAGES.pucci,
            name: LEGEND_NAMES.pucci,
            desc: 'Победа без подсказок и отмен',
            test: s => (Number(legendWins(s).pucci) || 0) >= 1
        },
        {
            id: 'legend_all', icon: '🏆', name: 'Все особые гости',
            desc: 'Победите всех девятерых без подсказок и отмен',
            test: (s) => {
                const w = legendWins(s);
                return LEGEND_IDS.every(id => (Number(w[id]) || 0) >= 1);
            }
        }
    ];

    const BY_ID = {};
    for (const a of LIST) BY_ID[a.id] = a;

    function grantedOf(stats) {
        const g = stats && stats.grantedAchievements;
        return Array.isArray(g) ? g : [];
    }

    function forStats(stats) {
        stats = stats || {};
        const granted = grantedOf(stats);
        return LIST.map(a => Object.assign({}, a, {
            ok: granted.includes(a.id) || !!a.test(stats)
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
        grantedOf,
        accuracyOf,
        LEGEND_IDS,
        LEGEND_NAMES,
        LEGEND_IMAGES
    };
})();
