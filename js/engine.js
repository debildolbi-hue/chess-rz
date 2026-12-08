// ------------------------------------------------------------
//  Шахматное ядро (порт chess_engine.h на JavaScript)
//  Правила, генерация ходов, оценка, поиск, SAN, оценки ходов.
//  Работает и в браузере (window.RZEngine), и в Node (module.exports).
// ------------------------------------------------------------
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.RZEngine = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // --------------------------------------------------------
    //  Базовые типы
    // --------------------------------------------------------
    const EMPTY = 0, PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4,
          QUEEN = 5, KING = 6;
    const WHITE = 1, BLACK = -1;

    const CASTLE_WK = 1, CASTLE_WQ = 2, CASTLE_BK = 4, CASTLE_BQ = 8;

    const F_CAPTURE = 1, F_EP = 2, F_CASTLE_K = 4, F_CASTLE_Q = 8,
          F_DOUBLE = 16;

    const PIECE_LETTERS = ' PNBRQK';

    // Оценки ходов (порядок важен — совпадает с файлами значков)
    const G_BRILLIANT = 0, G_GREAT = 1, G_BEST = 2, G_EXCELLENT = 3,
          G_GOOD = 4, G_BOOK = 5, G_INACCURACY = 6, G_MISTAKE = 7,
          G_MISS = 8, G_BLUNDER = 9, G_NONE = -1;

    const GRADE_INFO = [
        { id: 'brilliant',  symbol: '!!', name: 'Блестящий ход' },
        { id: 'great',      symbol: '!',  name: 'Отличный ход' },
        { id: 'best',       symbol: '★',  name: 'Лучший ход' },
        { id: 'excellent',  symbol: '✓',  name: 'Превосходно' },
        { id: 'good',       symbol: '✓',  name: 'Хороший ход' },
        { id: 'book',       symbol: '📖', name: 'Дебютный ход' },
        { id: 'inaccuracy', symbol: '?!', name: 'Неточность' },
        { id: 'mistake',    symbol: '?',  name: 'Ошибка' },
        { id: 'miss',       symbol: '×',  name: 'Промах' },
        { id: 'blunder',    symbol: '??', name: 'Грубая ошибка' }
    ];

    const fileOf = sq => sq & 7;
    const rankOf = sq => sq >> 3;
    const sqOf = (f, r) => r * 8 + f;
    const onBoard = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
    const ptype = p => (p < 0 ? -p : p);
    const colorOf = p => (p > 0 ? WHITE : BLACK);

    const squareName = sq => String.fromCharCode(97 + fileOf(sq)) + (rankOf(sq) + 1);
    function parseSquare(s) {
        if (!s || s.length < 2) return -1;
        const f = s.charCodeAt(0) - 97;
        const r = s.charCodeAt(1) - 49;
        if (!onBoard(f, r)) return -1;
        return sqOf(f, r);
    }

    // --------------------------------------------------------
    //  Позиция и FEN
    // --------------------------------------------------------
    function newPosition() {
        return {
            board: new Int8Array(64),
            side: WHITE,
            castle: CASTLE_WK | CASTLE_WQ | CASTLE_BK | CASTLE_BQ,
            ep: -1,
            halfmove: 0,
            fullmove: 1
        };
    }

    function initStart(pos) {
        pos = pos || newPosition();
        pos.board.fill(0);
        const back = [ROOK, KNIGHT, BISHOP, QUEEN, KING, BISHOP, KNIGHT, ROOK];
        for (let f = 0; f < 8; ++f) {
            pos.board[sqOf(f, 0)] = back[f];
            pos.board[sqOf(f, 1)] = PAWN;
            pos.board[sqOf(f, 6)] = -PAWN;
            pos.board[sqOf(f, 7)] = -back[f];
        }
        pos.side = WHITE;
        pos.castle = CASTLE_WK | CASTLE_WQ | CASTLE_BK | CASTLE_BQ;
        pos.ep = -1;
        pos.halfmove = 0;
        pos.fullmove = 1;
        return pos;
    }

    function parseFEN(fen) {
        const pos = newPosition();
        pos.board.fill(0);
        pos.castle = 0;
        const parts = String(fen).trim().split(/\s+/);
        const placement = parts[0] || '';
        const side = parts[1] || 'w';
        const castling = parts[2] || '-';

        let r = 7, f = 0;
        for (const c of placement) {
            if (c === '/') {
                if (f !== 8) return null;
                --r; f = 0;
                if (r < 0) return null;
            } else if (c >= '1' && c <= '8') {
                f += c.charCodeAt(0) - 48;
                if (f > 8) return null;
            } else {
                let t = 0;
                switch (c.toUpperCase()) {
                    case 'P': t = PAWN; break;
                    case 'N': t = KNIGHT; break;
                    case 'B': t = BISHOP; break;
                    case 'R': t = ROOK; break;
                    case 'Q': t = QUEEN; break;
                    case 'K': t = KING; break;
                    default: return null;
                }
                if (f > 7 || r < 0) return null;
                const white = c === c.toUpperCase();
                pos.board[sqOf(f, r)] = white ? t : -t;
                ++f;
            }
        }
        pos.side = (side === 'b' || side === 'B') ? BLACK : WHITE;
        for (const c of castling) {
            if (c === 'K') pos.castle |= CASTLE_WK;
            else if (c === 'Q') pos.castle |= CASTLE_WQ;
            else if (c === 'k') pos.castle |= CASTLE_BK;
            else if (c === 'q') pos.castle |= CASTLE_BQ;
        }
        const ep = parts[3] || '-';
        if (ep.length === 2) {
            const sq = parseSquare(ep);
            if (sq >= 0) pos.ep = sq;
        }
        pos.halfmove = parseInt(parts[4], 10) || 0;
        pos.fullmove = parseInt(parts[5], 10) || 1;
        if (pos.fullmove < 1) pos.fullmove = 1;
        return pos;
    }

    function toFEN(pos) {
        let s = '';
        for (let r = 7; r >= 0; --r) {
            let empty = 0;
            for (let f = 0; f < 8; ++f) {
                const p = pos.board[sqOf(f, r)];
                if (!p) { ++empty; continue; }
                if (empty) { s += empty; empty = 0; }
                const letter = PIECE_LETTERS[ptype(p)];
                s += p > 0 ? letter : letter.toLowerCase();
            }
            if (empty) s += empty;
            if (r) s += '/';
        }
        s += pos.side === WHITE ? ' w ' : ' b ';
        let c = '';
        if (pos.castle & CASTLE_WK) c += 'K';
        if (pos.castle & CASTLE_WQ) c += 'Q';
        if (pos.castle & CASTLE_BK) c += 'k';
        if (pos.castle & CASTLE_BQ) c += 'q';
        s += c || '-';
        s += ' ';
        s += pos.ep >= 0 ? squareName(pos.ep) : '-';
        s += ' ' + pos.halfmove + ' ' + pos.fullmove;
        return s;
    }

    function posKey(pos) {
        let k = '';
        for (let i = 0; i < 64; ++i) k += String.fromCharCode(pos.board[i] + 100);
        k += pos.side === WHITE ? 'w' : 'b';
        k += String.fromCharCode(48 + pos.castle);
        k += String.fromCharCode(pos.ep + 1);
        return k;
    }

    // --------------------------------------------------------
    //  Атаки
    // --------------------------------------------------------
    const KNIGHT_D = [[1, 2], [2, 1], [2, -1], [1, -2],
                      [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
    const DIAG_D = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    const ORTH_D = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    function isAttacked(pos, sq, by) {
        const f = fileOf(sq), r = rankOf(sq);

        // Пешки
        const pr = r - by;
        if (pr >= 0 && pr < 8) {
            if (f > 0 && pos.board[sqOf(f - 1, pr)] === by * PAWN) return true;
            if (f < 7 && pos.board[sqOf(f + 1, pr)] === by * PAWN) return true;
        }
        // Кони
        for (const d of KNIGHT_D) {
            const nf = f + d[0], nr = r + d[1];
            if (onBoard(nf, nr) && pos.board[sqOf(nf, nr)] === by * KNIGHT)
                return true;
        }
        // Король
        for (let df = -1; df <= 1; ++df) {
            for (let dr = -1; dr <= 1; ++dr) {
                if (!df && !dr) continue;
                const nf = f + df, nr = r + dr;
                if (onBoard(nf, nr) && pos.board[sqOf(nf, nr)] === by * KING)
                    return true;
            }
        }
        // Слоны и ферзи
        for (const d of DIAG_D) {
            let nf = f + d[0], nr = r + d[1];
            while (onBoard(nf, nr)) {
                const q = pos.board[sqOf(nf, nr)];
                if (q) {
                    if (q === by * BISHOP || q === by * QUEEN) return true;
                    break;
                }
                nf += d[0]; nr += d[1];
            }
        }
        // Ладьи и ферзи
        for (const d of ORTH_D) {
            let nf = f + d[0], nr = r + d[1];
            while (onBoard(nf, nr)) {
                const q = pos.board[sqOf(nf, nr)];
                if (q) {
                    if (q === by * ROOK || q === by * QUEEN) return true;
                    break;
                }
                nf += d[0]; nr += d[1];
            }
        }
        return false;
    }

    function findKing(pos, color) {
        const want = color * KING;
        for (let sq = 0; sq < 64; ++sq) if (pos.board[sq] === want) return sq;
        return -1;
    }

    function inCheck(pos, color) {
        const k = findKing(pos, color);
        if (k < 0) return true;
        return isAttacked(pos, k, -color);
    }

    // --------------------------------------------------------
    //  Генерация ходов
    // --------------------------------------------------------
    const mv = (from, to, promo, flags) =>
        ({ from, to, promo: promo || 0, flags: flags || 0 });

    function addPawnMoves(out, from, to, promoRank, flags) {
        if (rankOf(to) === promoRank) {
            for (const p of [QUEEN, ROOK, BISHOP, KNIGHT])
                out.push(mv(from, to, p, flags));
        } else {
            out.push(mv(from, to, 0, flags));
        }
    }

    function generatePseudo(pos, out) {
        const us = pos.side;
        for (let sq = 0; sq < 64; ++sq) {
            const pc = pos.board[sq];
            if (!pc) continue;
            if (colorOf(pc) !== us) continue;

            const type = ptype(pc);
            const f = fileOf(sq), r = rankOf(sq);

            if (type === PAWN) {
                const dir = us;
                const startRank = us === WHITE ? 1 : 6;
                const promoRank = us === WHITE ? 7 : 0;

                const one = sq + dir * 8;
                if (one >= 0 && one < 64 && pos.board[one] === 0) {
                    addPawnMoves(out, sq, one, promoRank, 0);
                    const two = sq + dir * 16;
                    if (r === startRank && pos.board[two] === 0)
                        out.push(mv(sq, two, 0, F_DOUBLE));
                }
                for (const df of [-1, 1]) {
                    const nf = f + df, nr = r + dir;
                    if (!onBoard(nf, nr)) continue;
                    const to = sqOf(nf, nr);
                    const t = pos.board[to];
                    if (t && colorOf(t) !== us) {
                        addPawnMoves(out, sq, to, promoRank, F_CAPTURE);
                    } else if (!t && to === pos.ep) {
                        out.push(mv(sq, to, 0, F_CAPTURE | F_EP));
                    }
                }
            } else if (type === KNIGHT) {
                for (const d of KNIGHT_D) {
                    const nf = f + d[0], nr = r + d[1];
                    if (!onBoard(nf, nr)) continue;
                    const to = sqOf(nf, nr);
                    const t = pos.board[to];
                    if (!t) out.push(mv(sq, to, 0, 0));
                    else if (colorOf(t) !== us) out.push(mv(sq, to, 0, F_CAPTURE));
                }
            } else if (type === BISHOP || type === ROOK || type === QUEEN) {
                for (const d of DIAG_D.concat(ORTH_D)) {
                    const diagonal = d[0] !== 0 && d[1] !== 0;
                    if (diagonal && type === ROOK) continue;
                    if (!diagonal && type === BISHOP) continue;
                    let nf = f + d[0], nr = r + d[1];
                    while (onBoard(nf, nr)) {
                        const to = sqOf(nf, nr);
                        const t = pos.board[to];
                        if (!t) {
                            out.push(mv(sq, to, 0, 0));
                        } else {
                            if (colorOf(t) !== us) out.push(mv(sq, to, 0, F_CAPTURE));
                            break;
                        }
                        nf += d[0]; nr += d[1];
                    }
                }
            } else if (type === KING) {
                for (let df = -1; df <= 1; ++df) {
                    for (let dr = -1; dr <= 1; ++dr) {
                        if (!df && !dr) continue;
                        const nf = f + df, nr = r + dr;
                        if (!onBoard(nf, nr)) continue;
                        const to = sqOf(nf, nr);
                        const t = pos.board[to];
                        if (!t) out.push(mv(sq, to, 0, 0));
                        else if (colorOf(t) !== us) out.push(mv(sq, to, 0, F_CAPTURE));
                    }
                }

                if (us === WHITE && sq === 4 && pos.board[4] === KING) {
                    if ((pos.castle & CASTLE_WK) && pos.board[7] === ROOK &&
                        pos.board[5] === 0 && pos.board[6] === 0 &&
                        !isAttacked(pos, 4, BLACK) && !isAttacked(pos, 5, BLACK))
                        out.push(mv(4, 6, 0, F_CASTLE_K));
                    if ((pos.castle & CASTLE_WQ) && pos.board[0] === ROOK &&
                        pos.board[1] === 0 && pos.board[2] === 0 && pos.board[3] === 0 &&
                        !isAttacked(pos, 4, BLACK) && !isAttacked(pos, 3, BLACK) &&
                        !isAttacked(pos, 2, BLACK))
                        out.push(mv(4, 2, 0, F_CASTLE_Q));
                } else if (us === BLACK && sq === 60 && pos.board[60] === -KING) {
                    if ((pos.castle & CASTLE_BK) && pos.board[63] === -ROOK &&
                        pos.board[61] === 0 && pos.board[62] === 0 &&
                        !isAttacked(pos, 60, WHITE) && !isAttacked(pos, 61, WHITE))
                        out.push(mv(60, 62, 0, F_CASTLE_K));
                    if ((pos.castle & CASTLE_BQ) && pos.board[56] === -ROOK &&
                        pos.board[57] === 0 && pos.board[58] === 0 && pos.board[59] === 0 &&
                        !isAttacked(pos, 60, WHITE) && !isAttacked(pos, 59, WHITE) &&
                        !isAttacked(pos, 58, WHITE))
                        out.push(mv(60, 58, 0, F_CASTLE_Q));
                }
            }
        }
    }

    // --------------------------------------------------------
    //  Выполнение / отмена хода
    // --------------------------------------------------------
    function makeMove(pos, m) {
        const pc = pos.board[m.from];
        if (!pc) return null;

        const u = {
            captured: 0,
            castle: pos.castle,
            ep: pos.ep,
            halfmove: pos.halfmove,
            fullmove: pos.fullmove
        };

        const us = colorOf(pc);
        const type = ptype(pc);

        if (m.flags & F_EP) {
            const capSq = m.to - us * 8;
            u.captured = pos.board[capSq];
            pos.board[capSq] = 0;
        } else {
            u.captured = pos.board[m.to];
        }

        pos.board[m.to] = pc;
        pos.board[m.from] = 0;
        if (m.promo) pos.board[m.to] = us * m.promo;

        if (m.flags & F_CASTLE_K) {
            if (us === WHITE) { pos.board[5] = pos.board[7]; pos.board[7] = 0; }
            else              { pos.board[61] = pos.board[63]; pos.board[63] = 0; }
        }
        if (m.flags & F_CASTLE_Q) {
            if (us === WHITE) { pos.board[3] = pos.board[0]; pos.board[0] = 0; }
            else              { pos.board[59] = pos.board[56]; pos.board[56] = 0; }
        }

        // Права на рокировку
        if (type === KING) {
            if (us === WHITE) pos.castle &= ~(CASTLE_WK | CASTLE_WQ);
            else              pos.castle &= ~(CASTLE_BK | CASTLE_BQ);
        }
        if (type === ROOK) {
            if (m.from === 0)       pos.castle &= ~CASTLE_WQ;
            else if (m.from === 7)  pos.castle &= ~CASTLE_WK;
            else if (m.from === 56) pos.castle &= ~CASTLE_BQ;
            else if (m.from === 63) pos.castle &= ~CASTLE_BK;
        }
        if (m.to === 0)       pos.castle &= ~CASTLE_WQ;
        else if (m.to === 7)  pos.castle &= ~CASTLE_WK;
        else if (m.to === 56) pos.castle &= ~CASTLE_BQ;
        else if (m.to === 63) pos.castle &= ~CASTLE_BK;

        pos.ep = (m.flags & F_DOUBLE) ? (m.from + us * 8) : -1;

        if (type === PAWN || (m.flags & F_CAPTURE) || u.captured) pos.halfmove = 0;
        else ++pos.halfmove;
        if (us === BLACK) ++pos.fullmove;

        pos.side = -us;
        return u;
    }

    function undoMove(pos, m, u) {
        const us = -pos.side;

        let pc = pos.board[m.to];
        if (m.promo) pc = us * PAWN;
        pos.board[m.from] = pc;
        pos.board[m.to] = 0;

        if (m.flags & F_EP) {
            pos.board[m.to - us * 8] = u.captured;
        } else {
            pos.board[m.to] = u.captured;
        }

        if (m.flags & F_CASTLE_K) {
            if (us === WHITE) { pos.board[7] = pos.board[5]; pos.board[5] = 0; }
            else              { pos.board[63] = pos.board[61]; pos.board[61] = 0; }
        }
        if (m.flags & F_CASTLE_Q) {
            if (us === WHITE) { pos.board[0] = pos.board[3]; pos.board[3] = 0; }
            else              { pos.board[56] = pos.board[59]; pos.board[59] = 0; }
        }

        pos.castle = u.castle;
        pos.ep = u.ep;
        pos.halfmove = u.halfmove;
        pos.fullmove = u.fullmove;
        pos.side = us;
    }

    function legalMoves(pos) {
        const pseudo = [];
        generatePseudo(pos, pseudo);
        const legal = [];
        const mover = pos.side;
        for (const m of pseudo) {
            const u = makeMove(pos, m);
            if (!inCheck(pos, mover)) legal.push(m);
            undoMove(pos, m, u);
        }
        return legal;
    }

    // --------------------------------------------------------
    //  Партия
    // --------------------------------------------------------
    class Game {
        constructor(fen) {
            this.startPos = fen ? parseFEN(fen) : initStart(newPosition());
            if (!this.startPos) this.startPos = initStart(newPosition());
            this.pos = clonePosition(this.startPos);
            this.moves = [];
            this.undos = [];
            this.keys = [posKey(this.pos)];
            this.captured = [];        // фигуры, взятые белыми/чёрными
        }

        legal() { return legalMoves(this.pos); }

        doMove(m) {
            const mover = this.pos.side;
            const u = makeMove(this.pos, m);
            if (!u) return false;
            if (u.captured) {
                this.captured.push({ by: mover, piece: u.captured });
            }
            this.moves.push(m);
            this.undos.push(u);
            this.keys.push(posKey(this.pos));
            return true;
        }

        undoLast() {
            if (!this.moves.length) return false;
            const m = this.moves.pop();
            const u = this.undos.pop();
            undoMove(this.pos, m, u);
            this.keys.pop();
            if (u.captured && this.captured.length) {
                const last = this.captured[this.captured.length - 1];
                if (last.by === this.pos.side && last.piece === u.captured)
                    this.captured.pop();
            }
            return true;
        }

        repetitionCount() {
            if (!this.keys.length) return 0;
            const last = this.keys[this.keys.length - 1];
            let n = 0;
            for (const k of this.keys) if (k === last) ++n;
            return n;
        }

        clone() {
            const g = Object.create(Game.prototype);
            g.startPos = clonePosition(this.startPos);
            g.pos = clonePosition(this.pos);
            g.moves = this.moves.map(m => ({ ...m }));
            g.undos = this.undos.map(u => ({ ...u }));
            g.keys = this.keys.slice();
            g.captured = this.captured.map(c => ({ ...c }));
            return g;
        }
    }

    function clonePosition(p) {
        return {
            board: Int8Array.from(p.board),
            side: p.side,
            castle: p.castle,
            ep: p.ep,
            halfmove: p.halfmove,
            fullmove: p.fullmove
        };
    }

    function insufficientMaterial(pos) {
        let knightsW = 0, knightsB = 0, bishopsW = 0, bishopsB = 0;
        let bishopColorW = -1, bishopColorB = -1;
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            const t = ptype(p);
            if (t === PAWN || t === ROOK || t === QUEEN) return false;
            const squareColor = (fileOf(sq) + rankOf(sq)) & 1;
            if (t === KNIGHT) {
                if (p > 0) ++knightsW; else ++knightsB;
            } else if (t === BISHOP) {
                if (p > 0) { ++bishopsW; bishopColorW = squareColor; }
                else       { ++bishopsB; bishopColorB = squareColor; }
            }
        }
        const minorW = knightsW + bishopsW;
        const minorB = knightsB + bishopsB;
        if (minorW === 0 && minorB === 0) return true;
        if (minorW === 1 && minorB === 0) return true;
        if (minorB === 1 && minorW === 0) return true;
        if (minorW === 1 && minorB === 1 && bishopsW === 1 && bishopsB === 1 &&
            bishopColorW === bishopColorB) return true;
        return false;
    }

    const Status = {
        ONGOING: 'ongoing',
        CHECKMATE: 'checkmate',
        STALEMATE: 'stalemate',
        DRAW50: 'draw50',
        DRAW_MATERIAL: 'draw-material',
        DRAW_REPETITION: 'draw-repetition'
    };

    function gameStatus(game) {
        const moves = game.legal();
        if (!moves.length)
            return inCheck(game.pos, game.pos.side) ? Status.CHECKMATE
                                                    : Status.STALEMATE;
        if (game.pos.halfmove >= 100) return Status.DRAW50;
        if (insufficientMaterial(game.pos)) return Status.DRAW_MATERIAL;
        if (game.repetitionCount() >= 3) return Status.DRAW_REPETITION;
        return Status.ONGOING;
    }

    // --------------------------------------------------------
    //  Оценка и поиск
    // --------------------------------------------------------
    const VALUE = [0, 100, 320, 330, 500, 900, 20000];
    const INF = 1000000000;
    const MATE = 100000;

    const PAWN_PST = [
          0,  0,  0,  0,  0,  0,  0,  0,
         50, 50, 50, 50, 50, 50, 50, 50,
         10, 10, 20, 30, 30, 20, 10, 10,
          5,  5, 10, 25, 25, 10,  5,  5,
          0,  0,  0, 20, 20,  0,  0,  0,
          5, -5,-10,  0,  0,-10, -5,  5,
          5, 10, 10,-20,-20, 10, 10,  5,
          0,  0,  0,  0,  0,  0,  0,  0
    ];
    const KNIGHT_PST = [
        -50,-40,-30,-30,-30,-30,-40,-50,
        -40,-20,  0,  0,  0,  0,-20,-40,
        -30,  0, 10, 15, 15, 10,  0,-30,
        -30,  5, 15, 20, 20, 15,  5,-30,
        -30,  0, 15, 20, 20, 15,  0,-30,
        -30,  5, 10, 15, 15, 10,  5,-30,
        -40,-20,  0,  5,  5,  0,-20,-40,
        -50,-40,-30,-30,-30,-30,-40,-50
    ];
    const BISHOP_PST = [
        -20,-10,-10,-10,-10,-10,-10,-20,
        -10,  0,  0,  0,  0,  0,  0,-10,
        -10,  0,  5, 10, 10,  5,  0,-10,
        -10,  5,  5, 10, 10,  5,  5,-10,
        -10,  0, 10, 10, 10, 10,  0,-10,
        -10, 10, 10, 10, 10, 10, 10,-10,
        -10,  5,  0,  0,  0,  0,  5,-10,
        -20,-10,-10,-10,-10,-10,-10,-20
    ];
    const ROOK_PST = [
          0,  0,  0,  0,  0,  0,  0,  0,
          5, 10, 10, 10, 10, 10, 10,  5,
         -5,  0,  0,  0,  0,  0,  0, -5,
         -5,  0,  0,  0,  0,  0,  0, -5,
         -5,  0,  0,  0,  0,  0,  0, -5,
         -5,  0,  0,  0,  0,  0,  0, -5,
         -5,  0,  0,  0,  0,  0,  0, -5,
          0,  0,  0,  5,  5,  0,  0,  0
    ];
    const QUEEN_PST = [
        -20,-10,-10, -5, -5,-10,-10,-20,
        -10,  0,  0,  0,  0,  0,  0,-10,
        -10,  0,  5,  5,  5,  5,  0,-10,
         -5,  0,  5,  5,  5,  5,  0, -5,
          0,  0,  5,  5,  5,  5,  0, -5,
        -10,  5,  5,  5,  5,  5,  0,-10,
        -10,  0,  5,  0,  0,  0,  0,-10,
        -20,-10,-10, -5, -5,-10,-10,-20
    ];
    const KING_MG_PST = [
        -30,-40,-40,-50,-50,-40,-40,-30,
        -30,-40,-40,-50,-50,-40,-40,-30,
        -30,-40,-40,-50,-50,-40,-40,-30,
        -30,-40,-40,-50,-50,-40,-40,-30,
        -20,-30,-30,-40,-40,-30,-30,-20,
        -10,-20,-20,-20,-20,-20,-20,-10,
         20, 20,  0,  0,  0,  0, 20, 20,
         20, 30, 10,  0,  0, 10, 30, 20
    ];
    const KING_EG_PST = [
        -50,-40,-30,-20,-20,-30,-40,-50,
        -30,-20,-10,  0,  0,-10,-20,-30,
        -30,-10, 20, 30, 30, 20,-10,-30,
        -30,-10, 30, 40, 40, 30,-10,-30,
        -30,-10, 30, 40, 40, 30,-10,-30,
        -30,-10, 20, 30, 30, 20,-10,-30,
        -30,-30,  0,  0,  0,  0,-30,-30,
        -50,-30,-30,-30,-30,-30,-30,-50
    ];

    function pstValue(type, sq, color, endgame) {
        const idx = color === WHITE
            ? (7 - rankOf(sq)) * 8 + fileOf(sq)
            : rankOf(sq) * 8 + fileOf(sq);
        switch (type) {
            case PAWN:   return PAWN_PST[idx];
            case KNIGHT: return KNIGHT_PST[idx];
            case BISHOP: return BISHOP_PST[idx];
            case ROOK:   return ROOK_PST[idx];
            case QUEEN:  return QUEEN_PST[idx];
            case KING:   return endgame ? KING_EG_PST[idx] : KING_MG_PST[idx];
            default:     return 0;
        }
    }

    function evaluateWhite(pos) {
        let nonPawn = 0, bishopsW = 0, bishopsB = 0;
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            const t = ptype(p);
            if (t !== PAWN && t !== KING) nonPawn += VALUE[t];
            if (t === BISHOP) { if (p > 0) ++bishopsW; else ++bishopsB; }
        }
        const endgame = nonPawn <= 1300;

        let score = 0;
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            const t = ptype(p);
            const c = colorOf(p);
            const v = VALUE[t] + pstValue(t, sq, c, endgame);
            score += c === WHITE ? v : -v;
        }
        if (bishopsW >= 2) score += 30;
        if (bishopsB >= 2) score -= 30;
        return score;
    }

    const evalRelative = pos => (pos.side === WHITE ? 1 : -1) * evaluateWhite(pos);

    function moveScore(pos, m) {
        let s = 0;
        const victim = (m.flags & F_EP) ? -pos.side * PAWN : pos.board[m.to];
        if (victim) s += 10 * VALUE[ptype(victim)] - VALUE[ptype(pos.board[m.from])];
        if (m.promo) s += 900 + VALUE[m.promo];
        if (m.flags & (F_CASTLE_K | F_CASTLE_Q)) s += 40;
        return s;
    }

    function orderMoves(pos, moves) {
        const scored = moves.map(m => [moveScore(pos, m) * 16 + (Math.random() * 16 | 0), m]);
        scored.sort((a, b) => b[0] - a[0]);
        for (let i = 0; i < moves.length; ++i) moves[i] = scored[i][1];
    }

    function quiesce(pos, alpha, beta, qdepth) {
        const checked = inCheck(pos, pos.side);

        if (!checked) {
            const stand = evalRelative(pos);
            if (stand >= beta) return beta;
            if (stand > alpha) alpha = stand;
            if (qdepth <= 0) return alpha;
        } else if (qdepth <= -4) {
            return evalRelative(pos);
        }

        const all = legalMoves(pos);
        if (!all.length) return checked ? -MATE : 0;

        const moves = all.filter(m => checked || (m.flags & F_CAPTURE) || m.promo);
        orderMoves(pos, moves);

        let best = checked ? -INF : alpha;
        for (const m of moves) {
            const u = makeMove(pos, m);
            const score = -quiesce(pos, -beta, -alpha, qdepth - 1);
            undoMove(pos, m, u);
            if (score > best) best = score;
            if (score > alpha) alpha = score;
            if (alpha >= beta) break;
        }
        return best;
    }

    function negamax(pos, depth, alpha, beta, ply) {
        if (depth <= 0) return quiesce(pos, alpha, beta, 4);

        const moves = legalMoves(pos);
        if (!moves.length) return inCheck(pos, pos.side) ? -MATE + ply : 0;
        orderMoves(pos, moves);

        let best = -INF;
        for (const m of moves) {
            const u = makeMove(pos, m);
            const score = -negamax(pos, depth - 1, -beta, -alpha, ply + 1);
            undoMove(pos, m, u);
            if (score > best) best = score;
            if (score > alpha) alpha = score;
            if (alpha >= beta) break;
        }
        return best;
    }

    function findBestMove(pos, depth) {
        const moves = legalMoves(pos);
        if (!moves.length) return null;
        orderMoves(pos, moves);

        let best = moves[0];
        let bestScore = -INF;
        for (const m of moves) {
            const u = makeMove(pos, m);
            const score = -negamax(pos, depth - 1, -INF, -bestScore, 1);
            undoMove(pos, m, u);
            if (score > bestScore) { bestScore = score; best = m; }
        }
        return best;
    }

    function findBestMoveScored(pos, depth) {
        const moves = legalMoves(pos);
        if (!moves.length) return { move: null, score: -MATE };
        orderMoves(pos, moves);

        let best = { move: moves[0], score: -INF };
        for (const m of moves) {
            // Полное окно: оценка нужна точная, иначе delta для значков
            // получается заниженной и зевки выглядят «отличными».
            const u = makeMove(pos, m);
            const score = -negamax(pos, depth - 1, -INF, INF, 1);
            undoMove(pos, m, u);
            if (score > best.score) best = { move: m, score };
        }
        return best;
    }

    // Ход с характером: выбирает случайный из ходов не хуже лучшего на spread.
    // Так легенда играет разнообразнее, но не делает откровенных глупостей.
    // style='trap' чаще выбирает шахи, взятия, превращения и жертвы.
    function chooseMove(pos, depth, spread, style) {
        const moves = legalMoves(pos);
        if (!moves.length) return null;
        orderMoves(pos, moves);

        const scored = [];
        let best = -INF;
        for (const m of moves) {
            // Полное окно: нужны точные оценки, иначе «близкие к лучшему»
            // ходы на самом деле могут быть намного хуже.
            const u = makeMove(pos, m);
            const score = -negamax(pos, depth - 1, -INF, INF, 1);
            undoMove(pos, m, u);
            scored.push({ m, score });
            if (score > best) best = score;
        }
        const margin = Math.max(0, spread || 0);
        const pool = scored.filter(x => x.score >= best - margin);

        if (style === 'trap' && pool.length > 1) {
            const tactical = pool.filter(x => {
                if (x.m.flags & (F_CAPTURE | F_EP)) return true;
                if (x.m.promo) return true;
                if (isSacrifice(pos, x.m)) return true;
                const u = makeMove(pos, x.m);
                const chk = inCheck(pos, pos.side);
                undoMove(pos, x.m, u);
                return chk;
            });
            if (tactical.length) {
                const src = Math.random() < 0.6 ? tactical : pool;
                return src[Math.floor(Math.random() * src.length)].m;
            }
        }

        return pool[Math.floor(Math.random() * pool.length)].m;
    }

    function scoreMoveForSide(pos, m, depth) {
        const u = makeMove(pos, m);
        const score = -negamax(pos, depth - 1, -INF, INF, 1);
        undoMove(pos, m, u);
        return score;
    }

    // --------------------------------------------------------
    //  SAN и оценки ходов
    // --------------------------------------------------------
    function sanOf(pos, m) {
        let suffix = '';
        {
            const u = makeMove(pos, m);
            const chk = inCheck(pos, pos.side);
            const mate = chk && legalMoves(pos).length === 0;
            undoMove(pos, m, u);
            if (mate) suffix = '#';
            else if (chk) suffix = '+';
        }
        if (m.flags & F_CASTLE_K) return 'O-O' + suffix;
        if (m.flags & F_CASTLE_Q) return 'O-O-O' + suffix;

        const t = ptype(pos.board[m.from]);
        const cap = (m.flags & F_CAPTURE) !== 0;
        let s = '';
        if (t === PAWN) {
            if (cap) s += String.fromCharCode(97 + fileOf(m.from)) + 'x';
        } else {
            s += PIECE_LETTERS[t];
            let needFile = false, needRank = false;
            for (const o of legalMoves(pos)) {
                if (o.to !== m.to || o.from === m.from) continue;
                if (ptype(pos.board[o.from]) !== t) continue;
                if (fileOf(o.from) === fileOf(m.from)) needRank = true;
                else needFile = true;
            }
            if (needFile) s += String.fromCharCode(97 + fileOf(m.from));
            if (needRank) s += String.fromCharCode(49 + rankOf(m.from));
            if (cap) s += 'x';
        }
        s += String.fromCharCode(97 + fileOf(m.to)) + (rankOf(m.to) + 1);
        if (m.promo) s += '=' + PIECE_LETTERS[m.promo];
        return s + suffix;
    }

    // Таблица дебютных ходов (ply, from, to)
    const BOOK = [
        [0, 12, 28], [0, 11, 27], [0, 6, 21], [0, 7, 18],
        [1, 52, 36], [1, 51, 35], [1, 52, 44], [1, 51, 43],
        [1, 51, 34], [1, 62, 45], [1, 55, 39], [1, 50, 42],
        [2, 6, 21], [2, 1, 18], [2, 5, 26], [2, 5, 33],
        [2, 11, 19], [2, 10, 19], [2, 9, 18], [2, 1, 16],
        [2, 6, 33],
        [3, 62, 45], [3, 57, 42], [3, 58, 45], [3, 51, 34],
        [3, 51, 35], [3, 55, 39], [3, 48, 33], [3, 59, 42],
        [4, 5, 26], [4, 6, 21], [4, 7, 18], [4, 10, 19],
        [4, 11, 27], [4, 1, 18], [4, 1, 16],
        [5, 52, 36], [5, 51, 35], [5, 62, 45], [5, 57, 42],
        [5, 55, 39], [5, 50, 42],
        [6, 5, 26], [6, 6, 21], [6, 7, 18], [6, 11, 27],
        [6, 10, 19],
        [7, 52, 36], [7, 51, 35], [7, 62, 45], [7, 57, 42]
    ];

    function isBookMove(m, ply) {
        if (ply < 0 || ply > 7) return false;
        for (const b of BOOK)
            if (b[0] === ply && b[1] === m.from && b[2] === m.to) return true;
        return false;
    }

    function isSacrifice(before, m) {
        const t = ptype(before.board[m.from]);
        if (t < PAWN || t > KING) return false;
        let captured = 0;
        if (m.flags & F_EP) captured = VALUE[PAWN];
        else if (before.board[m.to]) captured = VALUE[ptype(before.board[m.to])];
        if (VALUE[t] <= captured + 100) return false;

        const after = clonePosition(before);
        makeMove(after, m);
        for (const o of legalMoves(after)) {
            if (o.to === m.to && (o.flags & F_CAPTURE)) return true;
        }
        return false;
    }

    function classifyGrade(before, m, best, played, isBest, ply) {
        let delta = best - played;
        if (delta < 0) delta = 0;

        if (isBookMove(m, ply)) return { grade: G_BOOK, delta };
        const missedMate = best > MATE - 1000 && played < MATE - 1000;
        const missedWin = best >= 300 && played >= 100;

        if (isBest) {
            const sac = isSacrifice(before, m);
            if (sac) return { grade: best >= 100 ? G_BRILLIANT : G_GREAT, delta };
            return { grade: G_BEST, delta };
        }
        if ((missedMate || missedWin) && played >= -100 && delta >= 120)
            return { grade: G_MISS, delta };
        if (delta <= 15) return { grade: G_EXCELLENT, delta };
        if (delta <= 40) return { grade: G_GOOD, delta };
        if (delta <= 120) return { grade: G_INACCURACY, delta };
        if (delta <= 350) return { grade: G_MISTAKE, delta };
        return { grade: G_BLUNDER, delta };
    }

    function evalPosition(pos, depth) {
        const b = findBestMoveScored(pos, depth);
        return { score: b.score, best: b.move, valid: true };
    }

    function gradeMove(before, m, depth, ply) {
        const be = evalPosition(before, depth);
        const worked = clonePosition(before);
        // negamaxAfter уже возвращает оценку с точки зрения сделавшего ход.
        const played = negamaxAfter(worked, m, depth);
        const isBest = be.best && be.best.from === m.from && be.best.to === m.to &&
                       be.best.promo === m.promo;
        return classifyGrade(before, m, be.score, played, isBest, ply);
    }

    function negamaxAfter(pos, m, depth) {
        const u = makeMove(pos, m);
        const score = -negamax(pos, depth - 1, -INF, INF, 1);
        undoMove(pos, m, u);
        return score;
    }

    const uciOf = m => squareName(m.from) + squareName(m.to) +
        (m.promo ? ' pnbrqk'[m.promo] : '');

    function uciToMove(pos, uci) {
        if (!uci || uci.length < 4) return null;
        const from = parseSquare(uci.substr(0, 2));
        const to = parseSquare(uci.substr(2, 2));
        let promo = 0;
        if (uci.length >= 5) {
            switch (uci[4].toLowerCase()) {
                case 'n': promo = KNIGHT; break;
                case 'b': promo = BISHOP; break;
                case 'r': promo = ROOK; break;
                case 'q': promo = QUEEN; break;
                default: break;
            }
        }
        for (const m of legalMoves(pos))
            if (m.from === from && m.to === to && m.promo === promo) return m;
        return null;
    }

    // --------------------------------------------------------
    //  Perft
    // --------------------------------------------------------
    function perft(pos, depth) {
        if (depth === 0) return 1;
        const moves = legalMoves(pos);
        if (depth === 1) return moves.length;
        let total = 0;
        for (const m of moves) {
            const u = makeMove(pos, m);
            total += perft(pos, depth - 1);
            undoMove(pos, m, u);
        }
        return total;
    }

    function perftDivide(pos, depth) {
        const out = [];
        for (const m of legalMoves(pos)) {
            const u = makeMove(pos, m);
            const n = depth > 1 ? perft(pos, depth - 1) : 1;
            undoMove(pos, m, u);
            out.push({ move: uciOf(m), nodes: n });
        }
        return out;
    }

    return {
        // константы
        EMPTY, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK,
        CASTLE_WK, CASTLE_WQ, CASTLE_BK, CASTLE_BQ,
        F_CAPTURE, F_EP, F_CASTLE_K, F_CASTLE_Q, F_DOUBLE,
        G_BRILLIANT, G_GREAT, G_BEST, G_EXCELLENT, G_GOOD, G_BOOK,
        G_INACCURACY, G_MISTAKE, G_MISS, G_BLUNDER, G_NONE,
        GRADE_INFO, Status, VALUE, MATE, INF,
        // позиция
        newPosition, initStart, parseFEN, toFEN, posKey, clonePosition,
        fileOf, rankOf, sqOf, onBoard, ptype, colorOf, squareName, parseSquare,
        // правила
        isAttacked, findKing, inCheck, generatePseudo, legalMoves,
        makeMove, undoMove, insufficientMaterial, gameStatus,
        // партия
        Game,
        // поиск
        evaluateWhite, evalRelative, findBestMove, findBestMoveScored,
        chooseMove, scoreMoveForSide, evalPosition, gradeMove, classifyGrade,
        isBookMove, isSacrifice,
        // нотация
        sanOf, uciOf, uciToMove,
        // тесты
        perft, perftDivide
    };
});
