// ------------------------------------------------------------
//  Позиция дня — мини-задача «мат в 1».
// ------------------------------------------------------------
(function () {
    'use strict';

    const E = window.RZEngine;
    const params = new URLSearchParams(location.search);
    const fen = params.get('fen') || '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
    const solution = params.get('solution') || 'd1d8';
    const title = params.get('title') || 'Мат в 1';

    const boardEl = document.getElementById('pzBoard');
    const statusEl = document.getElementById('pzStatus');
    const successEl = document.getElementById('pzSuccess');
    const successText = document.getElementById('pzSuccessText');
    document.getElementById('pzTitle').textContent = title;

    let game;
    let selected = -1;
    let legal = [];
    let solved = false;
    let resetTimer = null;

    const cells = [];
    for (let i = 0; i < 64; ++i) {
        const d = document.createElement('div');
        d.className = 'pz-sq ' + ((i + Math.floor(i / 8)) % 2 ? 'light' : 'dark');
        d.dataset.idx = i;
        d.addEventListener('click', () => onClick(i));
        boardEl.appendChild(d);
        cells.push(d);
    }

    const pieceUrl = p => 'assets/pieces/neo/' + (p > 0 ? 'w' : 'b') +
        ' pnbrqk'[Math.abs(p)] + '.png';

    const displayOf = sq => {
        const f = E.fileOf(sq), r = E.rankOf(sq);
        return { col: f, row: 7 - r };
    };

    function reset() {
        clearTimeout(resetTimer);
        resetTimer = null;
        game = new E.Game(fen);
        selected = -1;
        legal = [];
        solved = false;
        successEl.hidden = true;
        statusEl.textContent = 'Ход белых';
        statusEl.className = 'pz-status';
        render();
    }

    function render() {
        for (const c of cells) {
            c.innerHTML = '';
            c.className = 'pz-sq';
            c.dataset.sq = '';
        }
        for (let sq = 0; sq < 64; ++sq) {
            const d = displayOf(sq);
            const cell = cells[d.row * 8 + d.col];
            cell.classList.add(((E.fileOf(sq) + E.rankOf(sq)) & 1)
                ? 'light' : 'dark');
            cell.dataset.sq = sq;
            const p = game.pos.board[sq];
            if (p) {
                const img = document.createElement('img');
                img.className = 'pz-piece';
                img.src = pieceUrl(p);
                img.alt = '';
                img.draggable = false;
                cell.appendChild(img);
            }
            if (sq === selected) cell.classList.add('sel');
            if (legal.some(m => m.from === selected && m.to === sq)) {
                cell.classList.add(game.pos.board[sq] ? 'capture' : 'move');
            }
        }
    }

    function success(moveSan) {
        solved = true;
        selected = -1;
        legal = [];
        render();
        successText.textContent = 'Мат в 1' + (moveSan ? ' · ' + moveSan : '') + '.';
        successEl.hidden = false;
        statusEl.textContent = 'Позиция решена';
        statusEl.className = 'pz-status ok';
    }

    function onClick(idx) {
        if (solved) return;
        const cell = cells[idx];
        const sq = parseInt(cell.dataset.sq, 10);
        if (Number.isNaN(sq)) return;
        if (game.pos.side !== E.WHITE) return;

        if (selected >= 0) {
            const cand = legal.filter(m => m.from === selected && m.to === sq);
            if (cand.length) {
                const m = cand[0];
                const san = E.sanOf(game.pos, m);
                game.doMove(m);
                if (E.gameStatus(game) === E.Status.CHECKMATE) {
                    success(san);
                } else {
                    statusEl.textContent = 'Не мат. Попробуй ещё.';
                    statusEl.className = 'pz-status bad';
                    render();
                    resetTimer = setTimeout(reset, 1100);
                }
                return;
            }
        }
        const p = game.pos.board[sq];
        if (p && E.colorOf(p) === E.WHITE) {
            selected = selected === sq ? -1 : sq;
            legal = E.legalMoves(game.pos);
            render();
        } else {
            selected = -1;
            legal = [];
            render();
        }
    }

    function showSolution() {
        if (solved) return;
        reset();
        const m = E.uciToMove(game.pos, solution);
        if (!m) return;
        const san = E.sanOf(game.pos, m);
        game.doMove(m);
        render();
        success(san);
    }

    document.getElementById('pzHint').addEventListener('click', showSolution);
    document.getElementById('pzReset').addEventListener('click', reset);
    document.getElementById('pzClose').addEventListener('click', () => {
        try { window.parent.postMessage({ type: 'puzzle-close' }, '*'); }
        catch (e) { /* ignore */ }
    });

    reset();
})();
