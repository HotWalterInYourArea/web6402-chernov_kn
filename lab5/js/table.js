'use strict';


class BeaverDataLoader {
    constructor({ url, interval = 5 * 60 * 1000, tbodyId, statusId, timerId, limit = 10 }) {
        this.url       = url;
        this.interval  = interval;
        this.limit     = limit;

        this.tbody     = document.getElementById(tbodyId);
        this.statusEl  = document.getElementById(statusId);
        this.timerEl   = document.getElementById(timerId);

        this.timerId       = null; 
        this.countdownId   = null;   
        this.secondsLeft   = 0;

        this.load = this.load.bind(this);
    }

    setStatus(text, type = 'info') {
        if (!this.statusEl) return;
        this.statusEl.textContent = text;
        this.statusEl.className = 'table-status table-status--' + type;
    }

    render(items) {
        if (!this.tbody) return;
        if (!Array.isArray(items) || items.length === 0) {
            this.tbody.innerHTML = `
                <tr>
                    <td class="table__cell table__cell--center" colspan="3">
                        Нет данных для отображения
                    </td>
                </tr>`;
            return;
        }

        this.tbody.innerHTML = items.slice(0, this.limit).map(item => `
            <tr class="table__row">
                <td class="table__cell table__cell--left">${escapeHtml(item.species)}</td>
                <td class="table__cell table__cell--left">${escapeHtml(item.area)}</td>
                <td class="table__cell table__cell--left">${escapeHtml(item.mass)}</td>
                <td class="table__cell table__cell--left">${escapeHtml(item.body_length)}</td>
            </tr>
        `).join('');
    }

    async load() {
        this.setStatus('Загрузка данных…', 'info');

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);

        try {
            const response = await fetch(this.url, {
                method: 'GET',
                signal: controller.signal,
                headers: { 'Accept': 'application/json' }
            });

            if (!response.ok) {
                throw new Error(`Сервер вернул статус ${response.status}`);
            }

            const data = await response.json();
            this.render(data);
            this.setStatus(
                `Данные успешно загружены в ${new Date().toLocaleTimeString('ru-RU')}`,
                'success'
            );
            this.startCountdown();
        } catch (error) {
            let message;
            if (error.name === 'AbortError') {
                message = 'Превышено время ожидания ответа от сервера (10 сек).';
            } else if (!navigator.onLine) {
                message = 'Нет подключения к интернету.';
            } else {
                message = 'Ошибка загрузки данных: ' + error.message;
            }
            this.setStatus(message, 'error');
            console.error('Ошибка асинхронного запроса:', error);
            this.renderErrorRow(message);
            this.startCountdown();
        } finally {
            clearTimeout(timeout);
        }
    }

    renderErrorRow(message) {
        if (!this.tbody) return;
        this.tbody.innerHTML = `
            <tr>
                <td class="table__cell table__cell--center" colspan="3"
                    style="color: var(--color-danger);">
                    ${escapeHtml(message)}
                </td>
            </tr>`;
    }

    startCountdown() {
        if (this.countdownId) clearInterval(this.countdownId);
        this.secondsLeft = Math.round(this.interval / 1000);

        this.countdownId = setInterval(() => {
            this.secondsLeft -= 1;
            if (this.secondsLeft <= 0) {
                this.secondsLeft = Math.round(this.interval / 1000);
            }
        }, 1000);
    }


    start() {
        this.load();
        if (this.timerId) clearInterval(this.timerId);
        this.timerId = setInterval(this.load, this.interval);
    }
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.getElementById('beaver-table-body');
    if (!tbody) return;

    const loader = new BeaverDataLoader({
        url:      'http://localhost:8000/beavers/table',
        interval: 5 * 1000,
        tbodyId:  'beaver-table-body',
        statusId: 'table-status',
        timerId:  'table-timer',
        limit:    10
    });

    loader.start();

    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => loader.load());
    }
});