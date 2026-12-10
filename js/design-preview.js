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
                const promo = document.createElement('div');
                promo.className = 'home-promo';
                promo.innerHTML =
                    '<img class="home-promo-img" src="assets/design-v2/ringo.jpg" alt="Ringo Roadagain">' +
                    '<div class="home-promo-shade"></div>' +
                    '<div class="home-promo-copy">' +
                    '<span class="home-promo-kicker">Встречайте нового особого гостя</span>' +
                    '<span class="home-promo-title">Ringo Roadagain</span>' +
                    '</div>';
                home.appendChild(promo);

                promo.tabIndex = 0;
                promo.setAttribute('role', 'button');
                promo.title = 'Смотреть вступление Ringo Roadagain';
                const playIntro = () => {
                    if (window.RZRingoIntro) RZRingoIntro.play();
                };
                promo.addEventListener('click', playIntro);
                promo.addEventListener('keydown', ev => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        playIntro();
                    }
                });
            }

            if (home && !home.querySelector('.home-play-cta')) {
                const play = document.createElement('button');
                play.type = 'button';
                play.className = 'home-play-cta';
                play.innerHTML = 'Играть <svg class="ic"><use href="#i-chev"></use></svg>';
                play.addEventListener('click', openModeMenu);
                home.appendChild(play);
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
