// ------------------------------------------------------------
//  SPECIAL GUEST'S — полноэкранное окно выбора гостя.
//  Данные и запуск берёт из window.RZLegendSelect (ui.js).
// ------------------------------------------------------------
(function () {
    'use strict';

    const ABILITY = {
        mellstroy: 'Колесо фортуны меняет партию',
        'levi-mittens': 'Лазер за грубую ошибку',
        jeffrey: 'Забирает пешку каждые 3 хода',
        ringo: 'Mandom дважды отматывает 25 ходов',
        sunflower: 'Солнце и покупка фигур',
        trollface: 'Раз в 7 ходов делает за вас случайный ход',
        'arc-warden': 'Вторая доска и общий счёт',
        techies: 'Три скрытые мины на пустых клетках',
        pucci: 'Поворот доски и ускорение времени'
    };

    let overlay = null;
    let escHandler = null;

    function escHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function list() {
        return window.RZLegendSelect ? window.RZLegendSelect.list() : [];
    }

    function abilityOf(id) {
        return ABILITY[id] || '';
    }

    function introButton(id) {
        return (id === 'ringo' || id === 'trollface' || id === 'arc-warden' || id === 'techies' || id === 'pucci')
            ? '<button class="gw-intro" type="button" data-gw-intro="' +
                escHtml(id) + '">Вступление</button>'
            : '';
    }

    function cardHtml(L) {
        return '<article class="gw-card" data-gw-card="' + escHtml(L.id) +
            '" tabindex="0" role="button">' +
            '<div class="gw-portrait">' +
            (L.avatar ? '<img src="' + escHtml(L.avatar) + '" alt="">' : '') +
            '</div>' +
            '<div class="gw-body">' +
            '<div class="gw-name">' + escHtml(L.name) + '</div>' +
            '<div class="gw-meta">' + escHtml(L.meta) + '</div>' +
            '<div class="gw-ability">' + escHtml(abilityOf(L.id)) + '</div>' +
            '<div class="gw-actions">' +
            '<button class="gw-play" type="button" data-gw-play="' +
            escHtml(L.id) + '">Играть</button>' +
            introButton(L.id) +
            '</div></div></article>';
    }

    function build() {
        const el = document.createElement('div');
        el.className = 'guest-window';
        el.hidden = true;
        el.innerHTML =
            '<div class="gw-head">' +
            '<div><div class="gw-kicker">SPECIAL GUEST\'S</div>' +
            '<h2 class="gw-title">Выберите особого гостя</h2></div>' +
            '<button class="gw-close" type="button" aria-label="Закрыть">×</button>' +
            '</div>' +
            '<div class="gw-grid" id="gwGrid"></div>' +
            '<div class="gw-detail" id="gwDetail" hidden></div>';
        document.body.appendChild(el);
        overlay = el;

        el.querySelector('.gw-close').addEventListener('click', close);
        el.addEventListener('click', ev => {
            if (ev.target === el) close();
        });

        const grid = el.querySelector('#gwGrid');
        grid.addEventListener('click', ev => {
            const play = ev.target.closest('[data-gw-play]');
            if (play) { start(play.dataset.gwPlay); return; }
            const intro = ev.target.closest('[data-gw-intro]');
            if (intro) { playIntro(intro.dataset.gwIntro); return; }
            const card = ev.target.closest('[data-gw-card]');
            if (card) showDetail(card.dataset.gwCard);
        });
        grid.addEventListener('keydown', ev => {
            if (ev.key !== 'Enter' && ev.key !== ' ') return;
            if (ev.target.closest('button')) return;
            const card = ev.target.closest('[data-gw-card]');
            if (!card) return;
            ev.preventDefault();
            showDetail(card.dataset.gwCard);
        });

        const detail = el.querySelector('#gwDetail');
        detail.addEventListener('click', ev => {
            if (ev.target.closest('[data-gw-back]')) { showGrid(); return; }
            const play = ev.target.closest('[data-gw-play]');
            if (play) { start(play.dataset.gwPlay); return; }
            const intro = ev.target.closest('[data-gw-intro]');
            if (intro) playIntro(intro.dataset.gwIntro);
        });

        return el;
    }

    function renderGrid() {
        const grid = overlay.querySelector('#gwGrid');
        grid.innerHTML = list().map(cardHtml).join('');
    }

    function showGrid() {
        overlay.querySelector('#gwDetail').hidden = true;
        overlay.querySelector('#gwGrid').hidden = false;
        overlay.scrollTop = 0;
    }

    function showDetail(id) {
        const L = list().find(item => item.id === id);
        if (!L) return;
        const detail = overlay.querySelector('#gwDetail');
        detail.innerHTML =
            '<button class="gw-back" type="button" data-gw-back>← Назад</button>' +
            '<div class="gw-detail-card">' +
            '<div class="gw-detail-portrait">' +
            (L.avatar ? '<img src="' + escHtml(L.avatar) + '" alt="">' : '') +
            '</div>' +
            '<div class="gw-detail-info">' +
            '<div class="gw-kicker">SPECIAL GUEST\'S</div>' +
            '<h3 class="gw-detail-name">' + escHtml(L.name) + '</h3>' +
            '<div class="gw-detail-meta">' + escHtml(L.meta) + '</div>' +
            '<p class="gw-detail-ability">' + escHtml(abilityOf(L.id)) + '</p>' +
            '<div class="gw-actions">' +
            '<button class="gw-play" type="button" data-gw-play="' +
            escHtml(L.id) + '">Играть</button>' +
            introButton(L.id) +
            '</div></div></div>';
        overlay.querySelector('#gwGrid').hidden = true;
        detail.hidden = false;
        overlay.scrollTop = 0;
    }

    function start(id) {
        close();
        setTimeout(() => {
            if (window.RZLegendSelect) window.RZLegendSelect.start(id);
        }, 220);
    }

    function playIntro(id) {
        if (window.RZLegendSelect && window.RZLegendSelect.intro) {
            window.RZLegendSelect.intro(id);
            return;
        }
        if (window.RZRingoIntro) window.RZRingoIntro.play();
    }

    function open() {
        const el = overlay || build();
        renderGrid();
        showGrid();
        el.hidden = false;
        document.body.classList.add('guest-window-open');
        requestAnimationFrame(() => el.classList.add('open'));
        if (escHandler) document.removeEventListener('keydown', escHandler);
        escHandler = ev => {
            if (ev.key !== 'Escape') return;
            if (document.querySelector('.ringo-intro')) return;
            close();
        };
        document.addEventListener('keydown', escHandler);
    }

    function close() {
        if (!overlay || overlay.hidden) return;
        overlay.classList.remove('open');
        document.body.classList.remove('guest-window-open');
        if (escHandler) {
            document.removeEventListener('keydown', escHandler);
            escHandler = null;
        }
        setTimeout(() => {
            if (overlay) overlay.hidden = true;
        }, 260);
    }

    window.RZGuestWindow = { open, close };
})();
