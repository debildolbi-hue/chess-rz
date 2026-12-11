// ------------------------------------------------------------
//  Сводка новостей Chess r/z.
//  Данные — в news.json, обновляются вручную.
// ------------------------------------------------------------
(function () {
    'use strict';

    const summary = document.getElementById('newsSummary');
    const line = document.getElementById('newsLine');
    const modal = document.getElementById('newsModal');
    const list = document.getElementById('newsList');
    const updated = document.getElementById('newsUpdated');
    if (!summary || !line || !modal || !list || !updated) return;

    let items = [];
    let updatedAt = '';

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function dateText(iso) {
        if (!iso) return '';
        const d = new Date(iso + 'T00:00:00');
        if (Number.isNaN(d.getTime())) return iso;
        try {
            return d.toLocaleDateString('ru-RU', {
                day: 'numeric', month: 'long', year: 'numeric'
            });
        } catch (e) {
            return iso;
        }
    }

    function open() {
        if (!items.length) return;
        modal.hidden = false;
        requestAnimationFrame(() => modal.classList.add('open'));
    }

    function close() {
        modal.classList.remove('open');
        setTimeout(() => { modal.hidden = true; }, 180);
    }

    function render() {
        if (!items.length) return;
        const ordered = items.slice().sort((a, b) =>
            (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
        line.textContent = ordered.slice(0, 3)
            .map(it => it.short || it.title)
            .filter(Boolean)
            .join(' · ');
        summary.hidden = false;

        list.innerHTML = ordered.map(it => {
            const rawLink = String(it.link || '');
            const link = rawLink && !/^\s*javascript:/i.test(rawLink)
                ? rawLink : '';
            const title = link
                ? `<a class="news-item-title" href="${esc(link)}">${esc(it.title)}</a>`
                : `<span class="news-item-title">${esc(it.title)}</span>`;
            return `<article class="news-item${it.pinned ? ' is-pinned' : ''}">` +
                `<div class="news-item-date">${esc(dateText(it.date))}</div>` +
                `<div class="news-item-body">` +
                (it.pinned ? '<span class="news-pin">Закреплено</span>' : '') +
                `${title}<p>${esc(it.text)}</p></div>` +
                `</article>`;
        }).join('');

        updated.textContent = updatedAt
            ? 'Обновлено: ' + dateText(updatedAt)
            : '';
    }

    async function load() {
        try {
            const res = await fetch('news.json', { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            items = Array.isArray(data.items)
                ? data.items.filter(it => it && it.title)
                : [];
            updatedAt = data.updated || '';
            if (items.length) render();
        } catch (e) {
            // file:// или офлайн — просто не показываем блок.
        }
    }

    summary.addEventListener('click', open);
    summary.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            open();
        }
    });

    document.getElementById('newsClose').addEventListener('click', close);
    modal.addEventListener('click', ev => {
        if (ev.target === modal) close();
    });
    list.addEventListener('click', ev => {
        if (ev.target.closest('a.news-item-title')) setTimeout(close, 0);
    });
    document.addEventListener('keydown', ev => {
        if (ev.key === 'Escape' && !modal.hidden) close();
    });

    load();
})();
