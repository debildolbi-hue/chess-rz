// ------------------------------------------------------------
//  Минимальный MQTT-клиент поверх WebSocket (MQTT 3.1.1, QoS 0)
//  Протокол игры — тот же, что в Windows-версии:
//  RZ1|<сессия>|<тип>|<отправитель>|<данные>
// ------------------------------------------------------------
(function () {
    'use strict';

    const enc = new TextEncoder();
    const dec = new TextDecoder();

    function encodeRemaining(n) {
        const out = [];
        do {
            let b = n & 0x7f;
            n >>= 7;
            if (n) b |= 0x80;
            out.push(b);
        } while (n);
        return out;
    }

    function pushString(arr, str) {
        const bytes = enc.encode(str);
        arr.push((bytes.length >> 8) & 0xff, bytes.length & 0xff);
        for (const b of bytes) arr.push(b);
    }

    function makePacket(header, body) {
        const head = [header, ...encodeRemaining(body.length)];
        return new Uint8Array(head.concat(body));
    }

    class MqttWS {
        constructor(url) {
            this.url = url;
            this.ws = null;
            this.connected = false;
            this.buf = new Uint8Array(0);
            this.onMessage = null;   // (topic, text)
            this.onClose = null;
            this.onState = null;     // (state)
            this.pingTimer = null;
            this._connack = null;
            this._subCb = null;
            this._subTimer = null;
        }

        connect(clientId) {
            return new Promise((resolve, reject) => {
                let settled = false;
                const done = (err) => {
                    if (settled) return;
                    settled = true;
                    if (err) reject(err); else resolve();
                };

                let ws;
                try {
                    // HiveMQ требует подпротокол "mqtt"
                    ws = new WebSocket(this.url, 'mqtt');
                } catch (e) {
                    done(e);
                    return;
                }
                ws.binaryType = 'arraybuffer';
                this.ws = ws;

                ws.onopen = () => {
                    const body = [];
                    pushString(body, 'MQTT');
                    body.push(4, 2, 0, 60);       // 3.1.1, clean, keepalive 60
                    pushString(body, clientId);
                    ws.send(makePacket(0x10, body));
                };

                ws.onmessage = (ev) => {
                    const chunk = new Uint8Array(ev.data);
                    const merged = new Uint8Array(this.buf.length + chunk.length);
                    merged.set(this.buf);
                    merged.set(chunk, this.buf.length);
                    this.buf = merged;
                    this._drain();
                };

                ws.onerror = () => {
                    done(new Error('нет связи с брокером'));
                };

                ws.onclose = (ev) => {
                    const wasConnected = this.connected;
                    this.connected = false;
                    this.lastClose = {
                        code: ev.code, reason: ev.reason, clean: ev.wasClean
                    };
                    this._stopPing();
                    if (!settled) done(new Error('соединение закрыто'));
                    if (this.onClose && wasConnected) this.onClose();
                };

                setTimeout(() => {
                    if (!this.connected) done(new Error('брокер не ответил'));
                }, 20000);

                this._connack = () => {
                    this.connected = true;
                    this._startPing();
                    done(null);
                };
            });
        }

        _drain() {
            while (this.buf.length >= 2) {
                let pos = 1;
                let len = 0, mult = 1, complete = false;
                for (let i = 0; i < 4; ++i) {
                    if (pos >= this.buf.length) return;
                    const b = this.buf[pos++];
                    len += (b & 0x7f) * mult;
                    mult *= 128;
                    if (!(b & 0x80)) { complete = true; break; }
                }
                if (!complete) return;
                const total = pos + len;
                if (this.buf.length < total) return;

                const pkt = this.buf.slice(0, total);
                this.buf = this.buf.slice(total);
                this._handle(pkt);
            }
        }

        _handle(pkt) {
            const type = pkt[0] >> 4;
            let pos = 1;
            let len = 0, mult = 1;
            for (let i = 0; i < 4; ++i) {
                const b = pkt[pos++];
                len += (b & 0x7f) * mult;
                mult *= 128;
                if (!(b & 0x80)) break;
            }

            if (type === 2) {                 // CONNACK
                const code = pkt[pos + 1] || 0;
                if (code === 0) {
                    if (this._connack) this._connack();
                } else if (this.onClose) {
                    this.onClose();
                }
                return;
            }
            if (type === 9) {                 // SUBACK
                if (this._subCb) {
                    const cb = this._subCb;
                    this._subCb = null;
                    if (this._subTimer) clearTimeout(this._subTimer);
                    this._subTimer = null;
                    cb();
                }
                return;
            }
            if (type === 3) {                 // PUBLISH
                if (pos + 2 > pkt.length) return;
                const topicLen = (pkt[pos] << 8) | pkt[pos + 1];
                pos += 2;
                if (pos + topicLen > pkt.length) return;
                const topic = dec.decode(pkt.slice(pos, pos + topicLen));
                pos += topicLen;
                const qos = (pkt[0] >> 1) & 3;
                if (qos > 0) pos += 2;
                const payload = dec.decode(pkt.slice(pos));
                if (this.onMessage) this.onMessage(topic, payload);
                return;
            }
            // SUBACK / PINGRESP / остальное можно игнорировать
        }

        subscribe(topic, cb) {
            if (!this.ws || this.ws.readyState !== 1) return false;
            const body = [0x00, 0x01];        // packet id = 1
            pushString(body, topic);
            body.push(0);                     // QoS 0
            this.ws.send(makePacket(0x82, body));
            if (cb) {
                this._subCb = cb;
                if (this._subTimer) clearTimeout(this._subTimer);
                // Если брокер не прислал SUBACK — не ждём вечно
                this._subTimer = setTimeout(() => {
                    if (this._subCb === cb) {
                        this._subCb = null;
                        this._subTimer = null;
                        cb();
                    }
                }, 1200);
            }
            return true;
        }

        publish(topic, text) {
            if (!this.ws || this.ws.readyState !== 1) return false;
            const body = [];
            pushString(body, topic);
            for (const b of enc.encode(text)) body.push(b);
            this.ws.send(makePacket(0x30, body));
            return true;
        }

        _startPing() {
            this._stopPing();
            this.pingTimer = setInterval(() => {
                if (this.ws && this.ws.readyState === 1)
                    this.ws.send(new Uint8Array([0xc0, 0x00]));
            }, 15000);
        }

        _stopPing() {
            if (this.pingTimer) clearInterval(this.pingTimer);
            this.pingTimer = null;
        }

        close() {
            this._stopPing();
            if (this._subTimer) clearTimeout(this._subTimer);
            this._subTimer = null;
            this._subCb = null;
            if (!this.ws) return;
            try {
                if (this.ws.readyState === 1)
                    this.ws.send(new Uint8Array([0xe0, 0x00]));
                this.ws.close();
            } catch (e) { /* игнорируем */ }
            this.ws = null;
            this.connected = false;
        }
    }

    // --- Supabase Realtime ---------------------------------
    // Публичные broadcast-каналы: комната = тема игры.
    class Realtime {
        constructor(url, key) {
            this.url = url;
            this.key = key;
            this.client = null;
            this.channel = null;
            this.connected = false;
            this.onMessage = null;
            this.onClose = null;
            this.lastClose = null;
            this._subCb = null;
            this._subTimer = null;
            this._closedByUser = false;
        }

        connect() {
            return new Promise((resolve, reject) => {
                if (!this.url || !this.key) {
                    reject(new Error('Supabase не настроен'));
                    return;
                }
                const lib = window.supabase;
                if (!lib || typeof lib.createClient !== 'function') {
                    reject(new Error('Supabase Realtime недоступен'));
                    return;
                }
                try {
                    this.client = lib.createClient(this.url, this.key, {
                        auth: {
                            persistSession: false,
                            autoRefreshToken: false
                        }
                    });
                } catch (e) {
                    reject(e);
                    return;
                }
                resolve();
            });
        }

        subscribe(topic, cb) {
            if (!this.client) return false;
            this._closedByUser = false;
            const channelName = String(topic || 'room')
                .replace(/[^a-zA-Z0-9_-]/g, '-');
            if (this.channel) {
                try { this.client.removeChannel(this.channel); } catch (e) { /* ignore */ }
                this.channel = null;
            }
            const channel = this.client.channel(channelName, {
                config: { broadcast: { self: false } }
            });
            this.channel = channel;

            channel.on('broadcast', { event: 'rz' }, msg => {
                const payload = msg && msg.payload;
                const text = payload && payload.text;
                if (typeof text === 'string' && this.onMessage)
                    this.onMessage(topic, text);
            });

            let settled = false;
            const fail = reason => {
                if (settled) return;
                settled = true;
                this.connected = false;
                this.lastClose = { reason: String(reason || 'Realtime error') };
                if (this._subTimer) {
                    clearTimeout(this._subTimer);
                    this._subTimer = null;
                }
                if (this.onClose && !this._closedByUser) this.onClose();
            };

            if (this._subTimer) clearTimeout(this._subTimer);
            this._subTimer = setTimeout(
                () => fail('Realtime не ответил'), 15000);

            try {
                channel.subscribe(status => {
                    if (status === 'SUBSCRIBED') {
                        if (settled) return;
                        settled = true;
                        this.connected = true;
                        if (this._subTimer) {
                            clearTimeout(this._subTimer);
                            this._subTimer = null;
                        }
                        if (cb) cb();
                    } else if (status === 'CHANNEL_ERROR' ||
                               status === 'TIMED_OUT') {
                        fail(status);
                    } else if (status === 'CLOSED') {
                        if (this.connected && !this._closedByUser) {
                            this.connected = false;
                            this.lastClose = { reason: 'CLOSED' };
                            if (this.onClose) this.onClose();
                        }
                    }
                });
            } catch (e) {
                fail(e.message);
            }
            return true;
        }

        publish(topic, text) {
            if (!this.channel || !this.connected) return false;
            try {
                this.channel.send({
                    type: 'broadcast',
                    event: 'rz',
                    payload: { text: String(text || '') }
                });
                return true;
            } catch (e) {
                return false;
            }
        }

        close() {
            this._closedByUser = true;
            this.connected = false;
            if (this._subTimer) {
                clearTimeout(this._subTimer);
                this._subTimer = null;
            }
            if (this.channel && this.client) {
                try { this.client.removeChannel(this.channel); } catch (e) { /* ignore */ }
            }
            this.channel = null;
            if (this.client) {
                try { this.client.removeAllChannels(); } catch (e) { /* ignore */ }
                try { this.client.realtime.disconnect(); } catch (e) { /* ignore */ }
            }
            this.client = null;
        }
    }

    // --- Протокол игры -------------------------------------
    const proto = {
        encode(session, type, sender, payload) {
            return 'RZ1|' + session + '|' + type + '|' + sender + '|' + (payload || '');
        },
        decode(text) {
            if (typeof text !== 'string' || text.lastIndexOf('RZ1|', 0) !== 0)
                return null;
            const p1 = text.indexOf('|', 4);
            if (p1 < 0) return null;
            const p2 = text.indexOf('|', p1 + 1);
            if (p2 < 0) return null;
            const p3 = text.indexOf('|', p2 + 1);
            if (p3 < 0) return null;
            return {
                session: text.slice(4, p1),
                type: text.slice(p1 + 1, p2),
                sender: text.slice(p2 + 1, p3),
                payload: text.slice(p3 + 1)
            };
        }
    };

    function randomId(len, alphabet) {
        const chars = alphabet || 'abcdefghjkmnpqrstuvwxyz23456789';
        let s = '';
        const rnd = new Uint32Array(len);
        if (window.crypto && window.crypto.getRandomValues)
            window.crypto.getRandomValues(rnd);
        else for (let i = 0; i < len; ++i) rnd[i] = Math.random() * 4294967296;
        for (let i = 0; i < len; ++i) s += chars[rnd[i] % chars.length];
        return s;
    }

    window.RZNet = { MqttWS, Realtime, proto, randomId };
})();
