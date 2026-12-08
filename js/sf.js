// ------------------------------------------------------------
//  Stockfish 19 Lite (single-threaded WASM) — UCI-адаптер.
//  Работает в Web Worker, не блокирует интерфейс.
//  Если Worker/WASM недоступны, вызывающий код откатывается
//  на встроенный движок.
// ------------------------------------------------------------
(function () {
    'use strict';

    const ENGINE_URL = 'assets/stockfish/stockfish-19-lite-single.js';
    const supported = typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined';

    let worker = null;
    let ready = false;
    let readyPromise = null;
    let readyResolve = null;
    let readyReject = null;
    let current = null;      // активный запрос анализа
    let chain = Promise.resolve();
    let spawnTimer = null;

    function reset(err) {
        ready = false;
        readyPromise = null;
        if (spawnTimer) { clearTimeout(spawnTimer); spawnTimer = null; }
        if (worker) {
            try { worker.terminate(); } catch (e) { /* ignore */ }
            worker = null;
        }
        if (readyReject) {
            const rej = readyReject;
            readyResolve = null;
            readyReject = null;
            rej(err || new Error('Stockfish остановлен'));
        }
        if (current) {
            const c = current;
            current = null;
            if (c.timer) clearTimeout(c.timer);
            c.reject(err || new Error('Stockfish остановлен'));
        }
    }

    function onLine(ev) {
        const line = typeof ev.data === 'string' ? ev.data : String(ev.data);
        if (line === 'uciok') {
            worker.postMessage('setoption name Hash value 32');
            worker.postMessage('isready');
            return;
        }
        if (line === 'readyok') {
            ready = true;
            if (spawnTimer) { clearTimeout(spawnTimer); spawnTimer = null; }
            if (readyResolve) {
                const res = readyResolve;
                readyResolve = null;
                readyReject = null;
                res();
            }
            return;
        }
        if (line.indexOf('info ') === 0) {
            if (!current) return;
            const mpv = / multipv (\d+)/.exec(line);
            if (mpv && +mpv[1] !== 1) return;
            const d = / depth (\d+)/.exec(line);
            if (d) current.depth = +d[1];
            const cp = / score cp (-?\d+)/.exec(line);
            if (cp) { current.cp = +cp[1]; current.mate = null; }
            const mate = / score mate (-?\d+)/.exec(line);
            if (mate) { current.mate = +mate[1]; current.cp = null; }
            return;
        }
        if (line.indexOf('bestmove') === 0) {
            if (!current) return;
            const c = current;
            current = null;
            if (c.timer) clearTimeout(c.timer);
            const bm = line.split(/\s+/)[1];
            c.resolve({
                bestmove: bm && bm !== '(none)' ? bm : null,
                cp: c.cp,
                mate: c.mate,
                depth: c.depth
            });
        }
    }

    function spawn() {
        if (!supported) return Promise.reject(new Error('WASM/Worker не поддерживается'));
        if (ready) return Promise.resolve();
        if (readyPromise) return readyPromise;

        readyPromise = new Promise((resolve, reject) => {
            readyResolve = resolve;
            readyReject = reject;
            try {
                worker = new Worker(ENGINE_URL);
            } catch (e) {
                readyPromise = null;
                reject(e);
                return;
            }
            worker.onmessage = onLine;
            worker.onerror = (e) => {
                reset(new Error(e.message || 'Ошибка Stockfish'));
            };
            worker.postMessage('uci');
            spawnTimer = setTimeout(() => {
                spawnTimer = null;
                if (!ready) reset(new Error('Stockfish не загрузился'));
            }, 15000);
        });
        return readyPromise;
    }

    function analyze(fen, opts) {
        opts = opts || {};
        const run = () => spawn().then(() => new Promise((resolve, reject) => {
            const c = {
                resolve, reject,
                cp: null, mate: null, depth: 0,
                timer: null
            };
            current = c;
            c.timer = setTimeout(() => {
                reset(new Error('Stockfish не ответил'));
            }, opts.timeout || 7000);
            worker.postMessage('position fen ' + fen);
            worker.postMessage('go depth ' + (opts.depth || 12));
        }));
        const p = chain.then(run, run);
        chain = p.catch(() => {});
        return p;
    }

    function prewarm() {
        if (!supported) return;
        spawn().catch(() => {});
    }

    window.RZStockfish = {
        supported,
        analyze,
        prewarm,
        get ready() { return ready; }
    };
})();
