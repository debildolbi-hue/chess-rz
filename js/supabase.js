// ------------------------------------------------------------
//  Supabase: глобальный рейтинг.
//  Публичный publishable key + RLS; запись только в свой профиль.
// ------------------------------------------------------------
(function () {
    'use strict';

    const cfg = window.RZConfig || {};
    const base = String(cfg.supabaseUrl || '').replace(/\/+$/, '');
    const key = String(cfg.supabaseKey || '');
    const enabled = !!(base && key);

    function errText(data, fallback) {
        if (!data) return fallback;
        return data.message || data.msg || data.error_description ||
            data.hint || data.details || fallback;
    }

    async function api(path, opts) {
        opts = opts || {};
        const headers = Object.assign({
            apikey: key,
            'Content-Type': 'application/json'
        }, opts.headers || {});
        const res = await fetch(base + path, {
            method: opts.method || 'GET',
            headers,
            body: opts.body ? JSON.stringify(opts.body) : undefined
        });
        const text = await res.text();
        let data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
        if (!res.ok) {
            const err = new Error(errText(data, 'Ошибка Supabase (' + res.status + ')'));
            err.status = res.status;
            err.data = data;
            throw err;
        }
        return data;
    }

    async function saveAuth(data) {
        if (!data || !data.access_token) {
            throw new Error(errText(data, 'Не удалось войти в Supabase'));
        }
        const session = {
            access_token: data.access_token,
            refresh_token: data.refresh_token || '',
            user_id: (data.user && data.user.id) || data.user_id || '',
            expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000
        };
        if (!session.user_id) throw new Error('Supabase не вернул user id');
        await RZAccount.setSupabaseSession(session);
        return session;
    }

    async function signInAnonymous() {
        const data = await api('/auth/v1/signup', {
            method: 'POST',
            body: { data: {}, gotrue_meta_security: {} }
        });
        return saveAuth(data);
    }

    async function refresh(session) {
        const data = await api('/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            body: { refresh_token: session.refresh_token }
        });
        return saveAuth(data);
    }

    async function ensureSession(force) {
        if (!enabled) throw new Error('Supabase не настроен');
        if (!RZAccount.current()) throw new Error('Сначала войдите в аккаунт');
        let s = RZAccount.getSupabaseSession();
        const now = Date.now();
        if (!force && s && s.access_token && s.expires_at > now + 60000) {
            return s;
        }
        if (s && s.refresh_token && s.expires_at <= now + 60000) {
            try { return await refresh(s); } catch (e) { /* создадим новый */ }
        }
        return signInAnonymous();
    }

    function profilePayload(account, session) {
        const s = account.stats;
        return {
            user_id: session.user_id,
            name: account.name,
            avatar: s.avatar || '',
            bio: s.showBio === false ? '' : String(s.bio || '').slice(0, 160),
            country: s.showCountry === false ? '' : String(s.country || '').slice(0, 40),
            opening: s.showOpening === false ? '' : String(s.opening || '').slice(0, 40),
            elo: Math.round(s.elo || 1200),
            wins: s.wins || 0,
            losses: s.losses || 0,
            draws: s.draws || 0,
            games: s.games || 0,
            achievements: window.RZAchievements
                ? RZAchievements.ids(s) : [],
            visible: true,
            updated_at: new Date().toISOString()
        };
    }

    async function publishProfile() {
        if (!enabled) throw new Error('Supabase не настроен');
        const account = RZAccount.current();
        if (!account) throw new Error('Сначала войдите в аккаунт');
        let session = await ensureSession();
        const attempt = async (sess) => api('/rest/v1/profiles', {
            method: 'POST',
            headers: {
                Authorization: 'Bearer ' + sess.access_token,
                Prefer: 'resolution=merge-duplicates,return=minimal'
            },
            body: profilePayload(account, sess)
        });
        try {
            await attempt(session);
        } catch (e) {
            if (e.status === 401 || e.status === 403) {
                session = await ensureSession(true);
                await attempt(session);
            } else {
                throw e;
            }
        }
        return true;
    }

    async function unpublishProfile() {
        if (!enabled) return true;
        let session = RZAccount.getSupabaseSession();
        if (!session || !session.user_id) return true;
        try {
            await api('/rest/v1/profiles?user_id=eq.' +
                encodeURIComponent(session.user_id), {
                method: 'PATCH',
                headers: { Authorization: 'Bearer ' + session.access_token },
                body: { visible: false, updated_at: new Date().toISOString() }
            });
        } catch (e) {
            if (e.status !== 401) throw e;
            session = await ensureSession(true);
            await api('/rest/v1/profiles?user_id=eq.' +
                encodeURIComponent(session.user_id), {
                method: 'PATCH',
                headers: { Authorization: 'Bearer ' + session.access_token },
                body: { visible: false, updated_at: new Date().toISOString() }
            });
        }
        return true;
    }

    async function fetchLeaderboard() {
        if (!enabled) throw new Error('Supabase не настроен');
        return api('/rest/v1/profiles?select=name,avatar,elo,wins,losses,draws,games,bio,country,opening,achievements,updated_at' +
            '&visible=eq.true&order=elo.desc&limit=100',
            { headers: { apikey: key } });
    }

    async function searchPlayers(q, limit) {
        const term = String(q || '').replace(/[%*]/g, '').trim();
        if (!term) return [];
        const pattern = '*' + term + '*';
        return api('/rest/v1/profiles?select=user_id,name,avatar,elo,wins,losses,draws,games,bio,country,opening,achievements,updated_at' +
            '&visible=eq.true&name=ilike.' + encodeURIComponent(pattern) +
            '&order=elo.desc&limit=' + Math.max(1, Math.min(50, limit || 20)),
            { headers: { apikey: key } });
    }

    async function fetchPlayer(name) {
        const n = String(name || '').trim();
        if (!n) return null;
        const rows = await api('/rest/v1/profiles?select=user_id,name,avatar,elo,wins,losses,draws,games,bio,country,opening,achievements,updated_at' +
            '&visible=eq.true&name=eq.' + encodeURIComponent(n) + '&limit=1',
            { headers: { apikey: key } });
        return rows && rows.length ? rows[0] : null;
    }

    async function friendSession() {
        if (!enabled) throw new Error('Supabase не настроен');
        if (!RZAccount.current()) throw new Error('Сначала войдите в аккаунт');
        return ensureSession(false);
    }

    async function fetchFriends() {
        const session = await friendSession();
        const headers = { Authorization: 'Bearer ' + session.access_token };
        const rows = await api('/rest/v1/friends?select=friend_id,name,created_at' +
            '&user_id=eq.' + encodeURIComponent(session.user_id) +
            '&order=created_at.desc', { headers });
        if (!rows || !rows.length) return [];
        const ids = rows.map(r => r.friend_id).filter(Boolean);
        let profiles = [];
        if (ids.length) {
            try {
                profiles = await api('/rest/v1/profiles?select=user_id,name,avatar,elo,wins,losses,draws,games,country,achievements' +
                    '&user_id=in.(' + ids.map(encodeURIComponent).join(',') + ')',
                    { headers: { apikey: key } });
            } catch (e) { profiles = []; }
        }
        const byId = new Map((profiles || []).map(p => [p.user_id, p]));
        return rows.map(r => {
            const p = byId.get(r.friend_id) || {
                user_id: r.friend_id,
                name: r.name || 'Скрытый игрок',
                avatar: '', elo: 0, wins: 0, losses: 0, draws: 0,
                games: 0, country: '', achievements: []
            };
            return Object.assign({}, p, {
                friend_id: r.friend_id,
                added_at: r.created_at
            });
        });
    }

    async function addFriend(friendId, name) {
        const session = await friendSession();
        if (!friendId || friendId === session.user_id)
            throw new Error('Нельзя добавить себя');
        await api('/rest/v1/friends', {
            method: 'POST',
            headers: {
                Authorization: 'Bearer ' + session.access_token,
                Prefer: 'resolution=ignore-duplicates'
            },
            body: {
                user_id: session.user_id,
                friend_id: friendId,
                name: String(name || '').slice(0, 24)
            }
        });
        return true;
    }

    async function removeFriend(friendId) {
        const session = await friendSession();
        await api('/rest/v1/friends?user_id=eq.' +
            encodeURIComponent(session.user_id) +
            '&friend_id=eq.' + encodeURIComponent(friendId), {
            method: 'DELETE',
            headers: { Authorization: 'Bearer ' + session.access_token }
        });
        return true;
    }

    async function isFriend(friendId) {
        if (!enabled || !friendId || !RZAccount.current()) return false;
        let session = RZAccount.getSupabaseSession();
        if (!session || !session.access_token) return false;
        try {
            const rows = await api('/rest/v1/friends?select=friend_id' +
                '&user_id=eq.' + encodeURIComponent(session.user_id) +
                '&friend_id=eq.' + encodeURIComponent(friendId), {
                headers: { Authorization: 'Bearer ' + session.access_token }
            });
            return !!(rows && rows.length);
        } catch (e) { return false; }
    }

    async function deleteProfile() {
        if (!enabled) return true;
        const session = RZAccount.getSupabaseSession();
        if (!session || !session.access_token) return true;
        const headers = { Authorization: 'Bearer ' + session.access_token };
        const query = '/rest/v1/profiles?user_id=eq.' +
            encodeURIComponent(session.user_id);
        // Сначала убираем личные данные и скрываем строку из рейтинга.
        try {
            await api(query, {
                method: 'PATCH',
                headers,
                body: {
                    visible: false,
                    avatar: '',
                    bio: '',
                    country: '',
                    opening: '',
                    achievements: [],
                    updated_at: new Date().toISOString()
                }
            });
        } catch (e) { /* RLS мог не разрешить — не критично */ }
        // Если политика позволяет, удаляем строку полностью.
        try {
            await api(query, { method: 'DELETE', headers });
        } catch (e) { /* без политики delete остаётся скрытая строка */ }
        return true;
    }

    async function syncIfPublic() {
        if (!enabled) return false;
        const account = RZAccount.current();
        if (!account || !account.stats.publicProfile) return false;
        if (!RZAccount.getSupabaseSession()) return false;
        try {
            await publishProfile();
            return true;
        } catch (e) {
            return false;
        }
    }

    window.RZSupabase = {
        enabled,
        publishProfile,
        unpublishProfile,
        fetchLeaderboard,
        searchPlayers,
        fetchPlayer,
        fetchFriends,
        addFriend,
        removeFriend,
        isFriend,
        deleteProfile,
        syncIfPublic
    };
})();
