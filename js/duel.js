// ------------------------------------------------------------
//  Arc Warden — вторая доска.
//  Отдельная партия: свои часы, ИИ и результат.
// ------------------------------------------------------------
(function () {
    'use strict';

    const E = window.RZEngine;
    const params = new URLSearchParams(location.search);
    const fen = params.get('fen') || '';
    const human = params.get('human') === 'b' ? E.BLACK : E.WHITE;
    const myStart = Math.max(1000, parseInt(params.get('myms'), 10) || 300000);
    const oppStart = Math.max(1000, parseInt(params.get('oppms'), 10) || 300000);
    const oppName = String(params.get('opp') || 'Соперник').slice(0, 24);

    const boardEl = document.getElementById('dBoard');
    const myClockEl = document.getElementById('dMyClock');
    const oppClockEl = document.getElementById('dOppClock');
    const statusEl = document.getElementById('dStatus');
    const overEl = document.getElementById('dOver');
    const overTitle = document.getElementById('dOverTitle');
    const overText = document.getElementById('dOverText');

    document.querySelector('.duel-name').textContent = oppName;

    let game;
    try {
        game = new E.Game(fen || undefined);
    } catch (e) {
        game = new E.Game();
    }

    let myMs = myStart;
    let oppMs = oppStart;
    let selected = -1;
    let legal = [];
    let lastMove = null;
    let over = false;
    let posted = false;
    let aiTimer = null;

    const cells = [];
    for (let i = 0; i < 64; ++i) {
        const d = document.createElement('div');
        d.className = 'd-sq ' + ((i + Math.floor(i / 8)) % 2 ? 'light' : 'dark');
        d.dataset.idx = i;
        d.addEventListener('click', () => onCell(i));
        boardEl.appendChild(d);
        cells.push(d);
    }

    const flipped = human === E.BLACK;

    function displayOf(sq) {
        const f = E.fileOf(sq), r = E.rankOf(sq);
        return flipped ? { col: 7 - f, row: r } : { col: f, row: 7 - r };
    }

    function pieceUrl(p) {
        return 'assets/pieces/neo/' + (p > 0 ? 'w' : 'b') +
            ' pnbrqk'[Math.abs(p)] + '.png';
    }

    function render() {
        cells.forEach(c => {
            c.innerHTML = '';
            c.className = 'd-sq ' +
                (parseInt(c.dataset.idx, 10) % 16 < 8 ? 'light' : 'dark');
        });
        // Правильная раскраска клеток по координатам
        for (let sq = 0; sq < 64; ++sq) {
            const d = displayOf(sq);
            const idx = d.row * 8 + d.col;
            const cell = cells[idx];
            cell.className = 'd-sq ' +
                (((E.fileOf(sq) + E.rankOf(sq)) & 1) ? 'light' : 'dark');
            cell.dataset.sq = sq;
            const p = game.pos.board[sq];
            if (p) {
                const img = document.createElement('img');
                img.className = 'd-piece';
                img.src = pieceUrl(p);
                img.alt = '';
                img.draggable = false;
                cell.appendChild(img);
            }
            if (sq === selected) cell.classList.add('sel');
            if (legal.some(m => m.from === selected && m.to === sq)) {
                const cap = game.pos.board[sq];
                cell.classList.add(cap ? 'capture' : 'move');
            }
        }
        updateStatus();
    }

    function updateStatus() {
        const st = E.gameStatus(game);
        if (st !== E.Status.ONGOING) return;
        let text = game.pos.side === human ? 'Ваш ход' : 'Ход соперника';
        if (E.inCheck(game.pos, game.pos.side)) text += ' · шах!';
        statusEl.textContent = text;
        statusEl.classList.toggle('turn', game.pos.side === human);
    }

    function fmt(ms) {
        ms = Math.max(0, ms);
        const total = Math.ceil(ms / 1000);
        const m = Math.floor(total / 60);
        const s = total % 60;
        return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function updateClocks() {
        myClockEl.textContent = fmt(myMs);
        oppClockEl.textContent = fmt(oppMs);
        myClockEl.classList.toggle('low', myMs < 30000);
        oppClockEl.classList.toggle('low', oppMs < 30000);
    }

    let lastTick = performance.now();
    setInterval(() => {
        const now = performance.now();
        const dt = now - lastTick;
        lastTick = now;
        if (over) return;
        if (game.pos.side === human) {
            myMs -= dt;
            if (myMs <= 0) { myMs = 0; finish(-1, 'Время вышло'); }
        } else {
            oppMs -= dt;
            if (oppMs <= 0) { oppMs = 0; finish(1, 'У соперника кончилось время'); }
        }
        updateClocks();
    }, 150);

    function applyMove(m) {
        if (over) return;
        game.doMove(m);
        lastMove = m;
        selected = -1;
        legal = [];
        render();
        checkEnd();
        if (!over) {
            if (game.pos.side !== human) scheduleAI();
        }
    }

    function checkEnd() {
        if (over) return;
        const st = E.gameStatus(game);
        if (st === E.Status.ONGOING) return;
        if (st === E.Status.CHECKMATE) {
            const winner = -game.pos.side;
            finish(winner === human ? 1 : -1,
                winner === human ? 'Мат. Вторая доска за вами.' : 'Мат. Вторая доска проиграна.');
            return;
        }
        let text = 'Ничья';
        if (st === E.Status.STALEMATE) text = 'Пат — ничья';
        else if (st === E.Status.DRAW50) text = 'Ничья: правило 50 ходов';
        else if (st === E.Status.DRAW_MATERIAL) text = 'Ничья: недостаточно материала';
        else if (st === E.Status.DRAW_REPETITION) text = 'Ничья: повторение позиции';
        finish(0, text);
    }

    function finish(result, reason) {
        if (over) return;
        over = true;
        clearTimeout(aiTimer);
        if (selected >= 0) selected = -1;
        legal = [];
        render();
        overEl.hidden = false;
        overTitle.className = 'duel-over-title ' +
            (result > 0 ? 'win' : result < 0 ? 'lose' : 'draw');
        overTitle.textContent = result > 0 ? 'Вы победили' :
            result < 0 ? 'Вы проиграли' : 'Ничья';
        overText.textContent = reason || '';
        if (!posted) {
            posted = true;
            try {
                window.parent.postMessage({ type: 'duel-result', result: result, reason: reason || '' }, '*');
            } catch (e) { /* ignore */ }
        }
    }

    function onCell(idx) {
        if (over) return;
        const sq = parseInt(cells[idx].dataset.sq, 10);
        if (Number.isNaN(sq)) return;
        if (game.pos.side !== human) return;
        if (selected >= 0) {
            const cand = legal.filter(m => m.from === selected && m.to === sq);
            if (cand.length) {
                const m = cand.find(x => x.promo === E.QUEEN) || cand[0];
                applyMove(m);
                return;
            }
        }
        const p = game.pos.board[sq];
        if (p && E.colorOf(p) === human) {
            selected = selected === sq ? -1 : sq;
            legal = E.legalMoves(game.pos);
            render();
        } else {
            selected = -1;
            legal = [];
            render();
        }
    }

    function scheduleAI() {
        if (over) return;
        clearTimeout(aiTimer);
        aiTimer = setTimeout(() => {
            if (over || game.pos.side === human) return;
            let m = null;
            try {
                m = E.chooseMove(game.pos, 2, 190);
            } catch (e) {
                const ms = E.legalMoves(game.pos);
                m = ms.length ? ms[Math.floor(Math.random() * ms.length)] : null;
            }
            if (m) applyMove(m);
            else checkEnd();
        }, 520);
    }

    document.getElementById('dResign').addEventListener('click', () => {
        if (!over) finish(-1, 'Вы сдались на второй доске');
    });

    render();
    updateClocks();
    if (game.pos.side !== human) scheduleAI();
    else if (E.inCheck(game.pos, game.pos.side)) updateStatus();
})();
