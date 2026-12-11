// ------------------------------------------------------------
//  Локальные аккаунты: пароль не хранится, статистика шифруется.
//  PBKDF2-SHA256 -> AES-GCM. Ключ живёт только в памяти вкладки.
// ------------------------------------------------------------
(function () {
    'use strict';

    const STORE = 'rz.accounts.v2';
    const ITERATIONS = 210000;
    const enc = new TextEncoder();
    const dec = new TextDecoder();
    const subtle = (window.crypto && window.crypto.subtle) || null;
    const available = !!subtle && !!window.crypto.getRandomValues;

    let session = null; // { id, name, stats, key }

    function bytesToB64(bytes) {
        let s = '';
        for (let i = 0; i < bytes.length; ++i) s += String.fromCharCode(bytes[i]);
        return btoa(s);
    }

    function b64ToBytes(str) {
        const s = atob(str);
        const out = new Uint8Array(s.length);
        for (let i = 0; i < s.length; ++i) out[i] = s.charCodeAt(i);
        return out;
    }

    function randomBytes(n) {
        const out = new Uint8Array(n);
        crypto.getRandomValues(out);
        return out;
    }

    async function sha256(text) {
        const buf = await subtle.digest('SHA-256', enc.encode(text));
        return new Uint8Array(buf);
    }

    function normalizeName(name) {
        return String(name || '').trim().replace(/\s+/g, ' ');
    }

    async function accountId(name) {
        return bytesToB64(await sha256(normalizeName(name).toLowerCase()));
    }

    function loadStore() {
        try {
            const raw = localStorage.getItem(STORE);
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    function saveStore(store) {
        localStorage.setItem(STORE, JSON.stringify(store));
    }

    const REMEMBERED = 'rz.remembered.account';
    const KEY_DB = 'rz.account-keys';
    const KEY_STORE = 'keys';

    function openKeyDB() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) { reject(new Error('IndexedDB недоступен')); return; }
            const req = indexedDB.open(KEY_DB, 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(KEY_STORE)) {
                    db.createObjectStore(KEY_STORE, { keyPath: 'id' });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error('IndexedDB'));
        });
    }

    async function keyPut(record) {
        const db = await openKeyDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(KEY_STORE, 'readwrite');
            tx.objectStore(KEY_STORE).put(record);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    }

    async function keyGet(id) {
        const db = await openKeyDB();
        const value = await new Promise((resolve, reject) => {
            const tx = db.transaction(KEY_STORE, 'readonly');
            const req = tx.objectStore(KEY_STORE).get(id);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        return value;
    }

    async function keyDelete(id) {
        if (!id) return;
        try {
            const db = await openKeyDB();
            await new Promise((resolve) => {
                const tx = db.transaction(KEY_STORE, 'readwrite');
                tx.objectStore(KEY_STORE).delete(id);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            });
            db.close();
        } catch (e) { /* ignore */ }
    }

    async function rememberKey(id, name, key) {
        const prev = localStorage.getItem(REMEMBERED);
        if (prev && prev !== id) await keyDelete(prev);
        await keyPut({ id, name, key });
        localStorage.setItem(REMEMBERED, id);
    }

    async function clearRemembered() {
        try {
            const id = localStorage.getItem(REMEMBERED);
            if (id) await keyDelete(id);
            localStorage.removeItem(REMEMBERED);
        } catch (e) { /* ignore */ }
    }

    async function restoreSession() {
        let id = '';
        try { id = localStorage.getItem(REMEMBERED) || ''; } catch (e) { return null; }
        if (!id) return null;
        try {
            const rec = await keyGet(id);
            const store = loadStore();
            const record = store[id];
            if (!rec || !rec.key || !record) {
                await clearRemembered();
                return null;
            }
            let stats = await decryptStats(record, rec.key, id);
            if (!stats || typeof stats !== 'object') {
                await clearRemembered();
                return null;
            }
            stats = normalizeStats(stats, rec.name || '');
            session = {
                id,
                name: stats.name || rec.name || '',
                loginName: rec.name || stats.name || '',
                created: record.created || 0,
                stats,
                key: rec.key
            };
            return current();
        } catch (e) {
            await clearRemembered();
            return null;
        }
    }

    async function deriveKey(password, salt, iterations) {
        const base = await subtle.importKey(
            'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
        return subtle.deriveKey(
            { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
            base,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
    }

    async function encryptStats(stats, key, id) {
        const iv = randomBytes(12);
        const plain = enc.encode(JSON.stringify(stats));
        const cipher = new Uint8Array(await subtle.encrypt(
            { name: 'AES-GCM', iv, additionalData: enc.encode(id) },
            key,
            plain
        ));
        return { iv: bytesToB64(iv), data: bytesToB64(cipher) };
    }

    async function decryptStats(record, key, id) {
        const iv = b64ToBytes(record.iv);
        const data = b64ToBytes(record.data);
        const plain = await subtle.decrypt(
            { name: 'AES-GCM', iv, additionalData: enc.encode(id) },
            key,
            data
        );
        return JSON.parse(dec.decode(plain));
    }

    function freshStats(name) {
        return {
            name,
            elo: 1200,
            peakElo: 1200,
            wins: 0,
            losses: 0,
            draws: 0,
            games: 0,
            streak: 0,
            bestStreak: 0,
            accuracySum: 0,
            accuracyN: 0,
            legendWins: {
                mellstroy: 0,
                'levi-mittens': 0,
                jeffrey: 0,
                ringo: 0,
                sunflower: 0,
                trollface: 0,
                'arc-warden': 0,
                techies: 0,
                pucci: 0
            },
            avatar: '',
            bio: '',
            country: '',
            opening: '',
            showBio: true,
            showCountry: true,
            showOpening: true,
            publicProfile: false,
            blunderGame: 0,
            grantedAchievements: [],
            sbSession: null,
            history: []
        };
    }

    function normalizeStats(stats, fallbackName) {
        if (!stats || typeof stats !== 'object') return stats;
        if (!Array.isArray(stats.history)) stats.history = [];
        if (typeof stats.name !== 'string' || !stats.name)
            stats.name = fallbackName || '';
        if (typeof stats.publicProfile !== 'boolean') stats.publicProfile = false;
        if (typeof stats.blunderGame !== 'number' || !isFinite(stats.blunderGame))
            stats.blunderGame = 0;
        if (!Array.isArray(stats.grantedAchievements))
            stats.grantedAchievements = [];
        if (!('sbSession' in stats)) stats.sbSession = null;
        if (typeof stats.bio !== 'string') stats.bio = '';
        if (typeof stats.country !== 'string') stats.country = '';
        if (typeof stats.opening !== 'string') stats.opening = '';
        if (typeof stats.showBio !== 'boolean') stats.showBio = true;
        if (typeof stats.showCountry !== 'boolean') stats.showCountry = true;
        if (typeof stats.showOpening !== 'boolean') stats.showOpening = true;
        if (typeof stats.peakElo !== 'number')
            stats.peakElo = Math.max(1200, Number(stats.elo) || 1200);
        if (typeof stats.streak !== 'number') stats.streak = 0;
        if (typeof stats.bestStreak !== 'number') stats.bestStreak = 0;
        if (!stats.legendWins || typeof stats.legendWins !== 'object')
            stats.legendWins = {};
        for (const id of ['mellstroy', 'levi-mittens',
            'jeffrey', 'ringo', 'sunflower', 'trollface',
            'arc-warden', 'techies', 'pucci']) {
            if (typeof stats.legendWins[id] !== 'number')
                stats.legendWins[id] = 0;
        }
        if (!stats.bestStreak && stats.history.length) {
            let run = 0, best = 0;
            for (let i = stats.history.length - 1; i >= 0; --i) {
                if (stats.history[i].result === 'win') {
                    run++;
                    if (run > best) best = run;
                } else {
                    run = 0;
                }
            }
            stats.bestStreak = best;
        }
        if (!stats.streak && stats.history.length) {
            let run = 0;
            for (const e of stats.history) {
                if (e.result === 'win') run++;
                else break;
            }
            stats.streak = run;
        }
        return stats;
    }

    function validateCredentials(name, password) {
        const n = normalizeName(name);
        if (n.length < 3 || n.length > 24) {
            throw new Error('Имя: от 3 до 24 символов');
        }
        if (!/^[\p{L}\p{N}_-]+$/u.test(n)) {
            throw new Error('В имени можно буквы, цифры, _ и -');
        }
        if (typeof password !== 'string' || password.length < 8) {
            throw new Error('Пароль: минимум 8 символов');
        }
        if (password.length > 128) {
            throw new Error('Слишком длинный пароль');
        }
        return n;
    }

    // Если имя не совпало (похожие буквы, другое написание), но пароль
    // верный — находим сохранённый аккаунт перебором записей.
    async function findRecordByPassword(store, password) {
        const entries = Object.entries(store || {});
        for (const [entryId, entry] of entries) {
            if (!entry || typeof entry !== 'object') continue;
            if (!entry.salt || !entry.iv || !entry.data) continue;
            try {
                const salt = b64ToBytes(entry.salt);
                const iter = Math.min(1000000, Math.max(10000,
                    Number(entry.iter) || ITERATIONS));
                const entryKey = await deriveKey(password, salt, iter);
                const entryStats = await decryptStats(entry, entryKey, entryId);
                if (entryStats && typeof entryStats === 'object') {
                    return {
                        id: entryId,
                        record: entry,
                        key: entryKey,
                        stats: entryStats
                    };
                }
            } catch (e) { /* это не тот аккаунт */ }
        }
        return null;
    }

    async function register(name, password, remember) {
        if (!available) throw new Error('Шифрование недоступно: нужен HTTPS');
        const display = validateCredentials(name, password);
        const id = await accountId(display);
        const store = loadStore();
        if (store[id]) throw new Error('Такое имя уже занято');

        const salt = randomBytes(16);
        const key = await deriveKey(password, salt, ITERATIONS);
        const stats = freshStats(display);
        const box = await encryptStats(stats, key, id);
        const now = Date.now();
        store[id] = {
            v: 1,
            name: display,
            iter: ITERATIONS,
            salt: bytesToB64(salt),
            iv: box.iv,
            data: box.data,
            created: now,
            updated: now
        };
        saveStore(store);
        session = {
            id,
            name: display,
            loginName: display,
            created: now,
            stats,
            key
        };
        if (remember) await rememberKey(id, display, key);
        else await clearRemembered();
        return current();
    }

    async function login(name, password, remember) {
        if (!available) throw new Error('Шифрование недоступно: нужен HTTPS');
        const display = normalizeName(name);
        if (!display) throw new Error('Введите имя');
        if (!password) throw new Error('Введите пароль');
        const id = await accountId(display);
        const store = loadStore();
        let record = store[id];
        const byName = !!record;
        let foundId = id;
        let key;
        let stats;

        if (record) {
            const salt = b64ToBytes(record.salt);
            const iter = Math.min(1000000, Math.max(10000,
                Number(record.iter) || ITERATIONS));
            key = await deriveKey(password, salt, iter);
            try {
                stats = await decryptStats(record, key, id);
            } catch (e) {
                throw new Error('Неверный пароль или данные повреждены');
            }
        } else {
            // Имя могло не совпасть из-за похожих символов или другого
            // написания. Пробуем найти сохранённый аккаунт по паролю.
            const found = await findRecordByPassword(store, password);
            if (!found) {
                throw new Error('Аккаунт не найден в этом браузере. ' +
                    'Проверь адрес сайта и браузер: localhost, github.io ' +
                    'и APK хранят аккаунты отдельно.');
            }
            record = found.record;
            foundId = found.id;
            key = found.key;
            stats = found.stats;
        }
        if (!stats || typeof stats !== 'object') {
            throw new Error('Не удалось прочитать статистику');
        }
        stats = normalizeStats(stats, record.name || display);
        const loginName = record.name ||
            (byName ? display : (stats.name || display));
        session = {
            id: foundId,
            name: stats.name || loginName,
            loginName,
            created: record.created || 0,
            stats,
            key
        };
        if (remember) await rememberKey(foundId, loginName, key);
        else await clearRemembered();
        return current();
    }

    function exportAccount() {
        if (!session) throw new Error('Вход не выполнен');
        const store = loadStore();
        const record = store[session.id];
        if (!record) throw new Error('Аккаунт не найден');
        const payload = { v: 1, id: session.id, record };
        return 'RZACC1:' + bytesToB64(enc.encode(JSON.stringify(payload)));
    }

    async function importAccount(code, password, remember) {
        if (!available) throw new Error('Шифрование недоступно: нужен HTTPS');
        let raw = String(code || '').trim().replace(/\s+/g, '');
        const at = raw.indexOf('RZACC1:');
        if (at > 0) raw = raw.slice(at);
        if (!raw.startsWith('RZACC1:')) {
            throw new Error('Код скопирован не полностью. ' +
                'Нажмите «Скопировать» при экспорте или загрузите файл.');
        }
        let b64 = raw.slice(7).replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        let payload;
        try {
            payload = JSON.parse(dec.decode(b64ToBytes(b64)));
        } catch (e) {
            throw new Error('Код повреждён или обрезан. ' +
                'Скопируйте его целиком через «Скопировать» или файл.');
        }
        const rec = payload && payload.record;
        if (!payload || !rec || !rec.name || !rec.salt || !rec.iv || !rec.data) {
            throw new Error('Код повреждён или обрезан. ' +
                'Скопируйте его целиком через «Скопировать» или файл.');
        }
        if (!password) throw new Error('Введите пароль');
        const id = await accountId(rec.name);
        if (payload.id && payload.id !== id) throw new Error('Код повреждён');
        const salt = b64ToBytes(rec.salt);
        const iter = Math.min(1000000, Math.max(10000,
            Number(rec.iter) || ITERATIONS));
        const key = await deriveKey(password, salt, iter);
        let stats;
        try {
            stats = await decryptStats(rec, key, id);
        } catch (e) {
            throw new Error('Неверный пароль или код повреждён');
        }
        if (!stats || typeof stats !== 'object')
            throw new Error('Не удалось прочитать статистику');
        stats = normalizeStats(stats, rec.name);
        const store = loadStore();
        store[id] = {
            v: 1,
            name: rec.name,
            iter,
            salt: rec.salt,
            iv: rec.iv,
            data: rec.data,
            created: Number(rec.created) || Date.now(),
            updated: Date.now()
        };
        saveStore(store);
        session = {
            id,
            name: stats.name || rec.name,
            loginName: rec.name,
            created: Number(rec.created) || 0,
            stats,
            key
        };
        if (remember) await rememberKey(id, rec.name, key);
        else await clearRemembered();
        return current();
    }

    async function logout() {
        session = null;
        await clearRemembered();
    }

    function stripInternal(stats) {
        const copy = JSON.parse(JSON.stringify(stats));
        delete copy.sbSession;
        return copy;
    }

    function current() {
        if (!session) return null;
        return {
            name: session.name,
            loginName: session.loginName || session.name,
            created: session.created || 0,
            stats: stripInternal(session.stats)
        };
    }

    async function updateProfile(info) {
        if (!session) throw new Error('Вход не выполнен');
        info = info || {};
        const display = normalizeName(info.name || session.name);
        if (display.length < 3 || display.length > 24) {
            throw new Error('Имя: от 3 до 24 символов');
        }
        session.name = display;
        session.stats.name = display;
        session.stats.bio = String(info.bio || '').trim().slice(0, 160);
        session.stats.country = String(info.country || '').trim().slice(0, 40);
        session.stats.opening = String(info.opening || '').trim().slice(0, 40);
        if (typeof info.showBio === 'boolean')
            session.stats.showBio = info.showBio;
        if (typeof info.showCountry === 'boolean')
            session.stats.showCountry = info.showCountry;
        if (typeof info.showOpening === 'boolean')
            session.stats.showOpening = info.showOpening;
        await persistStats();
        return current();
    }

    function getSupabaseSession() {
        if (!session || !session.stats.sbSession) return null;
        return JSON.parse(JSON.stringify(session.stats.sbSession));
    }

    async function persistStats() {
        const box = await encryptStats(session.stats, session.key, session.id);
        const store = loadStore();
        const record = store[session.id];
        if (!record) throw new Error('Аккаунт не найден');
        record.iv = box.iv;
        record.data = box.data;
        record.updated = Date.now();
        saveStore(store);
    }

    async function setSupabaseSession(sb) {
        if (!session) throw new Error('Вход не выполнен');
        session.stats.sbSession = sb || null;
        await persistStats();
        return true;
    }

    async function setPublicProfile(on) {
        if (!session) throw new Error('Вход не выполнен');
        session.stats.publicProfile = !!on;
        await persistStats();
        return current();
    }

    // Максимум «грубых ошибок» за одну партию (для достижения).
    async function recordBlunders(count) {
        if (!session) return { changed: false, best: 0 };
        const n = Math.max(0, Math.min(500, Math.round(Number(count) || 0)));
        const prev = Number(session.stats.blunderGame) || 0;
        if (n <= prev) return { changed: false, best: prev };
        session.stats.blunderGame = n;
        await persistStats();
        return { changed: true, best: n };
    }

    function accuracyOf(stats) {
        if (!stats.accuracyN) return null;
        return Math.round(stats.accuracySum / stats.accuracyN);
    }

    async function recordGame(info) {
        if (!session) return null;
        const stats = session.stats;
        const result = info.result;
        if (result !== 'win' && result !== 'loss' && result !== 'draw') return null;

        const score = result === 'win' ? 1 : result === 'loss' ? 0 : 0.5;
        const opp = Math.max(100, Math.min(3000, Number(info.oppRating) || 1500));
        const before = Math.round(stats.elo);
        const expected = 1 / (1 + Math.pow(10, (opp - before) / 400));
        const k = stats.games < 10 ? 32 : 24;
        const after = Math.max(100, Math.min(3000,
            Math.round(before + k * (score - expected))));

        stats.elo = after;
        stats.games++;
        stats.peakElo = Math.max(Number(stats.peakElo) || 1200, after);
        if (result === 'win') {
            stats.wins++;
            stats.streak = (Number(stats.streak) || 0) + 1;
            if (stats.streak > (Number(stats.bestStreak) || 0))
                stats.bestStreak = stats.streak;
        } else {
            if (result === 'loss') stats.losses++;
            else stats.draws++;
            stats.streak = 0;
        }

        const accRaw = info.accuracy;
        let acc = null;
        if (accRaw != null) {
            const n = Number(accRaw);
            if (Number.isFinite(n) && n >= 0 && n <= 100) acc = n;
        }
        if (acc != null) {
            stats.accuracySum += acc;
            stats.accuracyN++;
        }

        const cleanLegendWin = info.mode === 'legends' &&
            result === 'win' &&
            !info.hintUsed && !info.undoUsed &&
            ['mellstroy', 'levi-mittens', 'jeffrey', 'ringo',
                'sunflower', 'trollface', 'arc-warden', 'techies', 'pucci']
                .includes(info.legend);
        if (cleanLegendWin) {
            const id = info.legend;
            stats.legendWins[id] = (Number(stats.legendWins[id]) || 0) + 1;
        }

        const entry = {
            t: Date.now(),
            result,
            mode: info.mode || '',
            opp,
            opponent: info.opponent || '',
            before,
            after,
            delta: after - before,
            accuracy: acc != null ? Math.round(acc) : null,
            legend: info.legend || '',
            hintUsed: !!info.hintUsed,
            undoUsed: !!info.undoUsed,
            clean: cleanLegendWin || undefined
        };
        stats.history.unshift(entry);
        if (stats.history.length > 40) stats.history.length = 40;

        const box = await encryptStats(stats, session.key, session.id);
        const store = loadStore();
        const record = store[session.id];
        if (!record) throw new Error('Аккаунт не найден');
        record.iv = box.iv;
        record.data = box.data;
        record.updated = Date.now();
        saveStore(store);
        return { entry, stats: stripInternal(stats), accuracy: accuracyOf(stats) };
    }

    async function deleteAccount(password) {
        if (!session) throw new Error('Вход не выполнен');
        if (!password) throw new Error('Введите пароль');
        const id = session.id;
        const store = loadStore();
        const record = store[id];
        if (!record) throw new Error('Аккаунт не найден');
        const salt = b64ToBytes(record.salt);
        const iter = Math.min(1000000, Math.max(10000,
            Number(record.iter) || ITERATIONS));
        const key = await deriveKey(password, salt, iter);
        try {
            await decryptStats(record, key, id);
        } catch (e) {
            throw new Error('Неверный пароль');
        }
        delete store[id];
        saveStore(store);
        await clearRemembered();
        session = null;
        return true;
    }

    function clearLocalAccountData() {
        session = null;
        clearRemembered();
        try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
    }

    const AVATAR_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

    async function setAvatar(dataUrl) {
        if (!session) throw new Error('Вход не выполнен');
        const s = String(dataUrl || '');
        if (s && (!AVATAR_RE.test(s) || s.length > 30000)) {
            throw new Error('Некорректный аватар');
        }
        session.stats.avatar = s;
        await persistStats();
        return current();
    }

    async function grantAllAchievements() {
        if (!session) throw new Error('Вход не выполнен');
        if (!window.RZAchievements)
            throw new Error('Достижения недоступны');
        session.stats.grantedAchievements =
            window.RZAchievements.LIST.map(a => a.id);
        await persistStats();
        return session.stats.grantedAchievements.slice();
    }

    async function clearGrantedAchievements() {
        if (!session) throw new Error('Вход не выполнен');
        session.stats.grantedAchievements = [];
        await persistStats();
        return true;
    }

    window.RZAccount = {
        available,
        register,
        login,
        logout,
        exportAccount,
        importAccount,
        current,
        restoreSession,
        recordGame,
        updateProfile,
        setAvatar,
        getSupabaseSession,
        setSupabaseSession,
        setPublicProfile,
        recordBlunders,
        grantAllAchievements,
        clearGrantedAchievements,
        deleteAccount,
        accuracyOf,
        clearLocalAccountData
    };
})();
