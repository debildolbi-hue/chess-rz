// ------------------------------------------------------------
//  Переключатель предпросмотра дизайна.
//  Работает только при ?design=v2 или ?preview=1.
// ------------------------------------------------------------
(function () {
    'use strict';

    try {
        const params = new URLSearchParams(location.search);
        const on = document.documentElement.classList.contains('design-v2');
        const preview = params.get('preview') === '1';

        let modeMenu = null;
        let modeMenuEsc = null;
        let modeMenuTimer = null;

        function ensureModeMenu() {
            if (modeMenu) return modeMenu;
            const el = document.createElement('div');
            el.className = 'mode-menu';
            el.hidden = true;
            el.innerHTML =
                '<div class="mm-backdrop"></div>' +
                '<aside class="mm-panel" role="dialog" aria-modal="true" ' +
                'aria-label="Выбор режима">' +
                '<div class="mm-head">' +
                '<span class="mm-title">Выберите режим</span>' +
                '<button class="mm-close" type="button" aria-label="Закрыть">×</button>' +
                '</div>' +
                '<div class="mm-view mm-view-main">' +
                '<button class="mm-item" type="button" data-mode="net">' +
                '<span class="mm-ico"><svg class="ic"><use href="#i-link"></use></svg></span>' +
                '<span class="mm-name">Сетевая игра</span>' +
                '<span class="mm-chev">›</span></button>' +
                '<button class="mm-item" type="button" data-mode="legends">' +
                '<span class="mm-ico"><span class="mm-glyph">✦</span></span>' +
                '<span class="mm-name">Особые гости</span>' +
                '<span class="mm-chev">›</span></button>' +
                '<button class="mm-item" type="button" data-mode="ai">' +
                '<span class="mm-ico"><span class="mm-glyph">♞</span></span>' +
                '<span class="mm-name">С компьютером</span>' +
                '<span class="mm-chev">›</span></button>' +
                '</div>' +
                '<div class="mm-view mm-view-net" hidden>' +
                '<button class="mm-back" type="button">← Назад</button>' +
                '<button class="mm-item" type="button" data-mode="net-classic">' +
                '<span class="mm-ico"><svg class="ic"><use href="#i-link"></use></svg></span>' +
                '<span class="mm-name">Обычная сеть</span></button>' +
                '<button class="mm-item" type="button" data-mode="net-abilities">' +
                '<span class="mm-ico mm-ico-abilities"><span class="mm-glyph">✧</span></span>' +
                '<span class="mm-name">Сеть со способностями</span></button>' +
                '</div>' +
                '<img class="mm-cat" src="assets/design-v2/cat.png?v=2" alt="">' +
                '</aside>';
            document.body.appendChild(el);
            modeMenu = el;

            el.querySelector('.mm-backdrop')
                .addEventListener('click', closeModeMenu);
            el.querySelector('.mm-close')
                .addEventListener('click', closeModeMenu);
            el.querySelector('[data-mode="net"]')
                .addEventListener('click', () => {
                    el.querySelector('.mm-view-main').hidden = true;
                    el.querySelector('.mm-view-net').hidden = false;
                });
            el.querySelector('.mm-back')
                .addEventListener('click', () => {
                    el.querySelector('.mm-view-net').hidden = true;
                    el.querySelector('.mm-view-main').hidden = false;
                });

            el.querySelectorAll('.mm-item[data-mode]').forEach(btn => {
                const mode = btn.dataset.mode;
                if (mode === 'net') return;
                btn.addEventListener('click', () => {
                    closeModeMenu();
                    if (mode === 'legends') {
                        setTimeout(() => {
                            if (window.RZGuestWindow) RZGuestWindow.open();
                        }, 220);
                        return;
                    }
                    const selector = mode === 'ai' ? '[data-home="ai"]'
                        : mode === 'net-classic' ? '[data-home="net"]'
                            : '[data-home="net-abilities"]';
                    setTimeout(() => {
                        const target = document.querySelector(selector);
                        if (target) target.click();
                    }, 220);
                });
            });
            return el;
        }

        function openModeMenu() {
            const el = ensureModeMenu();
            clearTimeout(modeMenuTimer);
            el.querySelector('.mm-view-main').hidden = false;
            el.querySelector('.mm-view-net').hidden = true;
            el.hidden = false;
            requestAnimationFrame(() => el.classList.add('open'));
            document.body.classList.add('mode-menu-open');
            if (modeMenuEsc)
                document.removeEventListener('keydown', modeMenuEsc);
            modeMenuEsc = ev => {
                if (ev.key === 'Escape') closeModeMenu();
            };
            document.addEventListener('keydown', modeMenuEsc);
        }

        function closeModeMenu() {
            if (!modeMenu || modeMenu.hidden) return;
            modeMenu.classList.remove('open');
            document.body.classList.remove('mode-menu-open');
            if (modeMenuEsc) {
                document.removeEventListener('keydown', modeMenuEsc);
                modeMenuEsc = null;
            }
            clearTimeout(modeMenuTimer);
            modeMenuTimer = setTimeout(() => {
                if (modeMenu) modeMenu.hidden = true;
            }, 320);
        }

        if (on) {
            const head = document.querySelector('.home-head');
            const news = document.querySelector('#newsSummary');
            if (head && news) head.insertAdjacentElement('afterend', news);

            const home = document.querySelector('.home');
            if (home && !home.querySelector('.home-promo')) {
                const promos = [
                    {
                        img: 'assets/design-v2/ringo.jpg',
                        alt: 'Ringo Roadagain',
                        kicker: 'Встречайте нового особого гостя',
                        title: 'Ringo Roadagain',
                        tip: 'Смотреть вступление Ringo Roadagain',
                        intro: () => window.RZRingoIntro && RZRingoIntro.play()
                    },
                    {
                        img: 'assets/legends/trollface.jpg',
                        alt: 'Trollface',
                        kicker: 'Встречайте нового особого гостя',
                        title: 'Trollface',
                        tip: 'Смотреть вступление Trollface',
                        cls: 'home-promo-img--troll',
                        intro: () => window.RZTrollIntro && RZTrollIntro.play()
                    },
                    {
                        img: 'assets/legends/arc-warden.jpg',
                        alt: 'Arc Warden',
                        kicker: 'Встречайте нового особого гостя',
                        title: 'Arc Warden',
                        tip: 'Смотреть вступление Arc Warden',
                        cls: 'home-promo-img--arc',
                        intro: () => window.RZArcIntro && RZArcIntro.play()
                    },
                    {
                        img: 'assets/legends/techies.jpg',
                        alt: 'Techies',
                        kicker: 'Встречайте нового особого гостя',
                        title: 'Techies',
                        tip: 'Смотреть вступление Techies',
                        cls: 'home-promo-img--techies',
                        intro: () => window.RZTechiesIntro && RZTechiesIntro.play()
                    },
                    {
                        img: 'assets/legends/pucci-card.jpg',
                        alt: 'Enrico Pucci',
                        kicker: 'Встречайте нового особого гостя',
                        title: 'Enrico Pucci',
                        tip: 'Смотреть вступление Enrico Pucci',
                        cls: 'home-promo-img--pucci',
                        intro: () => window.RZPucciIntro && RZPucciIntro.play()
                    }
                ];
                const promo = document.createElement('div');
                promo.className = 'home-promo';
                promo.innerHTML =
                    promos.map((p, i) =>
                        '<img class="home-promo-img' +
                        (i === 0 ? ' is-active' : '') +
                        (p.cls ? ' ' + p.cls : '') +
                        '" src="' + p.img + '" alt="' + p.alt +
                        '" draggable="false">').join('') +
                    '<div class="home-promo-shade"></div>' +
                    '<div class="home-promo-copy">' +
                    '<span class="home-promo-kicker">' + promos[0].kicker + '</span>' +
                    '<span class="home-promo-title">' + promos[0].title + '</span>' +
                    '</div>' +
                    '<button class="home-promo-nav prev" type="button" aria-label="Предыдущий гость">‹</button>' +
                    '<button class="home-promo-nav next" type="button" aria-label="Следующий гость">›</button>' +
                    '<div class="home-promo-dots">' +
                    promos.map((p, i) => '<button class="home-promo-dot' +
                        (i === 0 ? ' is-active' : '') + '" type="button" data-slide="' +
                        i + '" aria-label="Гость ' + (i + 1) + ': ' + p.title + '"></button>').join('') +
                    '</div>';
                home.appendChild(promo);

                promo.tabIndex = 0;
                promo.setAttribute('role', 'button');
                promo.title = promos[0].tip;
                promo.setAttribute('aria-label', promos[0].tip);

                const imgs = [...promo.querySelectorAll('.home-promo-img')];
                const dots = [...promo.querySelectorAll('.home-promo-dot')];
                const kicker = promo.querySelector('.home-promo-kicker');
                const title = promo.querySelector('.home-promo-title');
                let promoIndex = 0;
                let promoSwitching = false;
                let autoTimer = null;
                const reduceMotion = !!(window.matchMedia &&
                    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

                const applyPromo = i => {
                    promoIndex = i;
                    const p = promos[i];
                    imgs.forEach((img, k) =>
                        img.classList.toggle('is-active', k === i));
                    dots.forEach((d, k) =>
                        d.classList.toggle('is-active', k === i));
                    kicker.textContent = p.kicker;
                    title.textContent = p.title;
                    promo.title = p.tip;
                    promo.setAttribute('aria-label', p.tip);
                };

                const switchTo = i => {
                    if (promoSwitching || i === promoIndex) return;
                    promoSwitching = true;
                    promo.classList.add('switching');
                    setTimeout(() => applyPromo(i), 260);
                    setTimeout(() => {
                        promo.classList.remove('switching');
                        promoSwitching = false;
                    }, 840);
                };

                const scheduleAuto = delay => {
                    clearTimeout(autoTimer);
                    autoTimer = null;
                    if (reduceMotion) return;
                    autoTimer = setTimeout(() => {
                        if (!document.body.contains(promo)) return;
                        if (!promoSwitching)
                            switchTo((promoIndex + 1) % promos.length);
                        scheduleAuto(5000);
                    }, delay);
                };

                const manualTo = i => {
                    switchTo((i + promos.length) % promos.length);
                    scheduleAuto(12000);
                };

                const playIntro = () => {
                    const p = promos[promoIndex];
                    if (p && p.intro) p.intro();
                };

                promo.querySelector('.home-promo-nav.prev')
                    .addEventListener('click', ev => {
                        ev.stopPropagation();
                        manualTo(promoIndex - 1);
                    });
                promo.querySelector('.home-promo-nav.next')
                    .addEventListener('click', ev => {
                        ev.stopPropagation();
                        manualTo(promoIndex + 1);
                    });
                dots.forEach(d => d.addEventListener('click', ev => {
                    ev.stopPropagation();
                    manualTo(parseInt(d.dataset.slide, 10) || 0);
                }));

                let swipe = null;
                let suppressClick = false;
                promo.addEventListener('pointerdown', ev => {
                    if (ev.target.closest('button')) return;
                    swipe = {
                        x: ev.clientX, y: ev.clientY,
                        pointerId: ev.pointerId
                    };
                    try { promo.setPointerCapture(ev.pointerId); } catch (e) { }
                });
                promo.addEventListener('pointerup', ev => {
                    if (!swipe) return;
                    const dx = ev.clientX - swipe.x;
                    const dy = ev.clientY - swipe.y;
                    swipe = null;
                    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                        suppressClick = true;
                        setTimeout(() => { suppressClick = false; }, 420);
                        manualTo(promoIndex + (dx < 0 ? 1 : -1));
                    }
                });
                promo.addEventListener('pointercancel', () => { swipe = null; });

                promo.addEventListener('click', ev => {
                    if (ev.target.closest('.home-promo-nav, .home-promo-dot'))
                        return;
                    if (suppressClick) {
                        ev.preventDefault();
                        return;
                    }
                    playIntro();
                });
                promo.addEventListener('keydown', ev => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        playIntro();
                    } else if (ev.key === 'ArrowLeft') {
                        ev.preventDefault();
                        manualTo(promoIndex - 1);
                    } else if (ev.key === 'ArrowRight') {
                        ev.preventDefault();
                        manualTo(promoIndex + 1);
                    }
                });

                scheduleAuto(5000);
            }

            if (home && !home.querySelector('.home-play-cta')) {
                const play = document.createElement('button');
                play.type = 'button';
                play.className = 'home-play-cta';
                play.innerHTML = 'Играть <svg class="ic"><use href="#i-chev"></use></svg>';
                play.addEventListener('click', openModeMenu);
                home.appendChild(play);
            }

            const body = document.querySelector('.home-body');
            if (body && !body.querySelector('.home-puzzle')) {
                const puzzles = [
                    {
                        fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
                        solution: 'd1d8',
                        title: 'Мат в 1'
                    },
                    {
                        fen: '6k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1',
                        solution: 'b1b8',
                        title: 'Мат в 1'
                    },
                    {
                        fen: '7k/6pp/8/8/8/8/5QPP/6K1 w - - 0 1',
                        solution: 'f2f8',
                        title: 'Мат в 1'
                    },
                    {
                        fen: 'k7/8/1K6/8/8/8/8/7R w - - 0 1',
                        solution: 'h1h8',
                        title: 'Мат в 1'
                    },
                    {
                        fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
                        solution: 'a1a8',
                        title: 'Мат в 1'
                    }
                ];
                const start = new Date(new Date().getFullYear(), 0, 0);
                const day = Math.floor((Date.now() - start.getTime()) / 86400000);
                const puzzle = puzzles[((day % puzzles.length) + puzzles.length) %
                    puzzles.length];

                const card = document.createElement('div');
                card.className = 'home-puzzle';
                card.innerHTML =
                    '<div class="hp-head"><span class="hp-kicker">Позиция дня</span>' +
                    '<span class="hp-badge">Мат в 1</span></div>' +
                    '<div class="hp-board" id="hpBoard"></div>' +
                    '<div class="hp-foot"><span class="hp-turn">Ход белых</span>' +
                    '<button class="hp-btn" type="button">Решить →</button></div>';
                body.appendChild(card);

                const E = window.RZEngine;
                const pos = E && E.parseFEN ? E.parseFEN(puzzle.fen) : null;
                const mini = card.querySelector('#hpBoard');
                if (pos && mini) {
                    const pieceUrl = p => 'assets/pieces/neo/' +
                        (p > 0 ? 'w' : 'b') + ' pnbrqk'[Math.abs(p)] + '.png';
                    let html = '';
                    for (let r = 0; r < 8; ++r) {
                        for (let f = 0; f < 8; ++f) {
                            const sq = E.sqOf(f, 7 - r);
                            const p = pos.board[sq];
                            html += '<div class="hp-sq ' +
                                (((f + (7 - r)) & 1) ? 'light' : 'dark') + '">' +
                                (p ? '<img src="' + pieceUrl(p) + '" alt="">' : '') +
                                '</div>';
                        }
                    }
                    mini.innerHTML = html;
                }

                const modal = document.querySelector('#puzzleModal');
                const frame = document.querySelector('#puzzleFrame');
                const closeBtn = document.querySelector('#puzzleClose');
                const backdrop = document.querySelector('#puzzleBackdrop');
                let esc = null;

                const closePuzzle = () => {
                    if (!modal || modal.hidden) return;
                    modal.hidden = true;
                    document.body.classList.remove('puzzle-open');
                    if (esc) {
                        document.removeEventListener('keydown', esc);
                        esc = null;
                    }
                    if (frame) frame.src = 'about:blank';
                };

                const openPuzzle = () => {
                    if (!modal || !frame) return;
                    frame.src = 'puzzle.html?fen=' +
                        encodeURIComponent(puzzle.fen) +
                        '&solution=' + encodeURIComponent(puzzle.solution) +
                        '&title=' + encodeURIComponent(puzzle.title) +
                        '&t=' + Date.now();
                    modal.hidden = false;
                    document.body.classList.add('puzzle-open');
                    if (esc) document.removeEventListener('keydown', esc);
                    esc = ev => { if (ev.key === 'Escape') closePuzzle(); };
                    document.addEventListener('keydown', esc);
                };

                card.querySelector('.hp-btn').addEventListener('click', openPuzzle);
                mini.addEventListener('click', openPuzzle);
                if (closeBtn) closeBtn.addEventListener('click', closePuzzle);
                if (backdrop) backdrop.addEventListener('click', closePuzzle);
                window.addEventListener('message', ev => {
                    if (!frame || ev.source !== frame.contentWindow) return;
                    if (ev.data && ev.data.type === 'puzzle-close') closePuzzle();
                });
            }
        }

        if (!preview) return;

        const style = document.createElement('style');
        style.textContent = [
            '.design-toggle{position:fixed;left:12px;top:50%;right:auto;bottom:auto;',
            'transform:translateY(-50%);z-index:9999;',
            'padding:8px 12px;border-radius:999px;',
            'border:1px solid rgba(214,178,104,.45);',
            'background:rgba(12,14,18,.9);color:#e7c984;',
            'font:600 12px/1 "Segoe UI",system-ui,sans-serif;',
            'letter-spacing:.4px;cursor:pointer;',
            'backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);',
            'box-shadow:0 10px 30px rgba(0,0,0,.4)}',
            '.design-toggle:hover{color:#f3d999;border-color:rgba(214,178,104,.75)}',
            '@media(max-width:560px){.design-toggle{left:auto;right:8px;top:auto;',
            'bottom:70px;transform:none;padding:6px 9px;font-size:10.5px;opacity:.9}}'
        ].join('');
        document.head.appendChild(style);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'design-toggle';
        btn.textContent = on ? '← Старый дизайн' : 'Новый дизайн →';
        btn.title = on
            ? 'Вернуться к текущему дизайну'
            : 'Открыть предпросмотр нового дизайна';

        btn.addEventListener('click', () => {
            try {
                const st = window.RZApp && RZApp.state ? RZApp.state() : null;
                if (st && !st.home &&
                    !confirm('Переключить дизайн? Текущая партия будет прервана.')) {
                    return;
                }
            } catch (e) { /* ignore */ }
            location.href = location.pathname + (on ? '' : '?design=v2');
        });

        document.body.appendChild(btn);
    } catch (e) { /* ignore */ }
})();
