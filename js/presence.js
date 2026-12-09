// ------------------------------------------------------------
//  Присутствие игроков и вызовы через Supabase Realtime.
//  Публичный канал: только аккаунты с включённым публичным профилем.
// ------------------------------------------------------------
(function () {
    'use strict';

    const cfg = window.RZConfig || {};
    const url = String(cfg.supabaseUrl || '').replace(/\/+$/, '');
    const key = String(cfg.supabaseKey || '');
    const enabled = !!(url && key && window.supabase);

    let client = null;
    let channel = null;
    let peerId = '';
    let profile = null;
    let status = 'idle';
    let tracked = false;
    let lastSignature = '';
    let onSync = null;
    let onInvite = null;
    let onDecline = null;

    function ensureClient() {
        if (!client && enabled) {
            client = window.supabase.createClient(url, key, {
                auth: { persistSession: false, autoRefreshToken: false }
            });
        }
        return client;
    }

    function ensureChannel() {
        if (!enabled) return null;
        if (channel) return channel;
        ensureClient();
        channel = client.channel('chessrz-online', {
            config: {
                presence: { key: peerId },
                broadcast: { self: false }
            }
        });
        channel.on('presence', { event: 'sync' }, () => {
            if (onSync) onSync(list());
        });
        channel.on('broadcast', { event: 'invite' }, msg => {
            const p = msg && msg.payload;
            if (!p || p.target !== peerId) return;
            if (onInvite) onInvite(p);
        });
        channel.on('broadcast', { event: 'decline' }, msg => {
            const p = msg && msg.payload;
            if (!p || p.target !== peerId) return;
            if (onDecline) onDecline(p);
        });
        channel.subscribe(state => {
            if (state === 'SUBSCRIBED') {
                // После переподключения (свёрнутая вкладка, мобильный
                // браузер) нужно заново объявить себя в канале.
                lastSignature = '';
                apply();
                if (onSync) onSync(list());
            } else if (state === 'CHANNEL_ERROR' ||
                state === 'TIMED_OUT' || state === 'CLOSED') {
                tracked = false;
            }
        });
        return channel;
    }

    function meta() {
        if (!profile) return null;
        return {
            name: profile.name,
            avatar: profile.avatar || '',
            elo: profile.elo,
            wins: profile.wins,
            losses: profile.losses,
            draws: profile.draws,
            games: profile.games,
            status,
            peerId
        };
    }

    function apply() {
        if (!enabled) return;
        if (!profile || !profile.publicProfile || !profile.name) {
            untrack();
            lastSignature = '';
            return;
        }
        const ch = ensureChannel();
        if (!ch) return;
        const m = meta();
        const sig = JSON.stringify(m);
        if (sig === lastSignature) return;
        lastSignature = sig;
        try {
            const req = ch.track(m);
            tracked = true;
            if (req && typeof req.then === 'function') {
                req.catch(() => {
                    // Канал ещё не готов — попробуем при следующем sync.
                    tracked = false;
                    lastSignature = '';
                });
            }
        } catch (e) {
            tracked = false;
            lastSignature = '';
        }
    }

    function untrack() {
        if (channel && tracked) {
            try { channel.untrack(); } catch (e) { /* ignore */ }
        }
        tracked = false;
    }

    function list() {
        if (!channel) return [];
        let state = {};
        try { state = channel.presenceState() || {}; } catch (e) { state = {}; }
        const out = [];
        for (const k of Object.keys(state)) {
            for (const m of state[k] || []) {
                if (!m || !m.name || m.peerId === peerId) continue;
                out.push(Object.assign({}, m));
            }
        }
        out.sort((a, b) => (Number(b.elo) || 0) - (Number(a.elo) || 0));
        return out;
    }

    function setProfile(p) {
        profile = p || null;
        apply();
    }

    function setStatus(s) {
        const next = s || 'idle';
        if (status === next) return;
        status = next;
        apply();
    }

    function syncAccount() {
        const cur = window.RZAccount && RZAccount.current();
        if (!cur) {
            setProfile(null);
            return;
        }
        const st = cur.stats;
        setProfile({
            name: cur.name,
            avatar: st.avatar || '',
            elo: Math.round(Number(st.elo) || 1200),
            wins: Number(st.wins) || 0,
            losses: Number(st.losses) || 0,
            draws: Number(st.draws) || 0,
            games: Number(st.games) || 0,
            publicProfile: !!st.publicProfile
        });
    }

    function invite(targetPeerId, room, from) {
        const ch = ensureChannel();
        if (!ch || !targetPeerId || !room) return false;
        try {
            ch.send({
                type: 'broadcast',
                event: 'invite',
                payload: {
                    target: targetPeerId,
                    room,
                    from: from || 'Игрок',
                    fromPeer: peerId
                }
            });
            return true;
        } catch (e) {
            return false;
        }
    }

    function decline(targetPeerId, room) {
        const ch = ensureChannel();
        if (!ch || !targetPeerId) return;
        try {
            ch.send({
                type: 'broadcast',
                event: 'decline',
                payload: {
                    target: targetPeerId,
                    room: room || '',
                    fromPeer: peerId
                }
            });
        } catch (e) { /* ignore */ }
    }

    function self() {
        if (!tracked || !profile) return null;
        return meta();
    }

    function retrack() {
        if (!enabled || !profile) return;
        lastSignature = '';
        apply();
    }

    function init() {
        peerId = 'rzp' + Math.random().toString(16).slice(2, 10);
        if (!enabled) return;
        ensureChannel();
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) retrack();
        });
        window.addEventListener('online', retrack);
        window.addEventListener('focus', retrack);
    }

    window.RZPresence = {
        enabled,
        init,
        syncAccount,
        setStatus,
        list,
        self,
        invite,
        decline,
        get peerId() { return peerId; },
        set onSync(fn) { onSync = fn; },
        set onInvite(fn) { onInvite = fn; },
        set onDecline(fn) { onDecline = fn; }
    };
})();
