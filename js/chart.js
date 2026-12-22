/**
 * Horizontal bar chart (plain SVG, no libraries) that shows the cumulative
 * prospects / leads / customers needed by the end of every campaign month.
 */
const LeadChart = (function () {
    'use strict';

    const NS = 'http://www.w3.org/2000/svg';
    const HEIGHT = 300;
    const MARGIN = { top: 10, right: 8, bottom: 26, left: 34 };

    const DEFAULT_LABELS = {
        months: 'Months',
        month: 'Month',
        people: 'people',
        prospects: 'Prospects',
        leads: 'Leads',
        customers: 'Customers'
    };

    let lastArgs = null;

    function svgEl(name, attrs, parent) {
        const node = document.createElementNS(NS, name);
        Object.keys(attrs || {}).forEach(function (key) {
            node.setAttribute(key, attrs[key]);
        });
        if (parent) {
            parent.appendChild(node);
        }
        return node;
    }

    /** Picks a "nice" tick step (1, 2, 2.5, 5, 10 * 10^n) that gives about 6 ticks. */
    function niceStep(max) {
        const raw = max / 6;
        const power = Math.pow(10, Math.floor(Math.log10(raw)));
        const candidates = [1, 2, 2.5, 5, 10];
        let best = candidates[0];
        candidates.forEach(function (c) {
            if (Math.abs(Math.log(raw / power / c)) < Math.abs(Math.log(raw / power / best))) {
                best = c;
            }
        });
        return Math.max(1, best * power);
    }

    function getTooltip(container) {
        let tip = container.querySelector('.chart-tooltip');
        if (!tip) {
            tip = document.createElement('div');
            tip.className = 'chart-tooltip';
            container.appendChild(tip);
        }
        return tip;
    }

    function showTooltip(container, row, labels, event) {
        const tip = getTooltip(container);
        tip.innerHTML =
            '<div>' + labels.month + ' #' + row.month + '</div>' +
            '<div>' + labels.prospects + ': ' + row.prospects + '</div>' +
            '<div>' + labels.leads + ': ' + row.leads + '</div>' +
            '<div>' + labels.customers + ': ' + row.customers + '</div>';
        tip.classList.add('visible');
        moveTooltip(container, event);
    }

    function moveTooltip(container, event) {
        const tip = getTooltip(container);
        const box = container.getBoundingClientRect();
        let x = event.clientX - box.left + 14;
        let y = event.clientY - box.top - tip.offsetHeight / 2;
        x = Math.min(x, box.width - tip.offsetWidth - 4);
        y = Math.max(0, Math.min(y, box.height - tip.offsetHeight));
        tip.style.left = x + 'px';
        tip.style.top = y + 'px';
    }

    function hideTooltip(container) {
        getTooltip(container).classList.remove('visible');
    }

    function render(container, rows, customLabels) {
        lastArgs = [container, rows, customLabels];
        const labels = Object.assign({}, DEFAULT_LABELS, customLabels || {});

        container.querySelectorAll('svg').forEach(function (old) { old.remove(); });

        const width = Math.max(container.clientWidth, 260);
        const plotW = width - MARGIN.left - MARGIN.right;
        const plotH = HEIGHT - MARGIN.top - MARGIN.bottom;

        const svg = svgEl('svg', {
            class: 'chart-svg',
            width: width,
            height: HEIGHT,
            viewBox: '0 0 ' + width + ' ' + HEIGHT,
            role: 'img'
        });
        container.insertBefore(svg, container.firstChild);

        if (!rows.length) {
            svgEl('text', { x: width / 2, y: HEIGHT / 2, class: 'chart-empty', 'text-anchor': 'middle' }, svg)
                .textContent = '—';
            return;
        }

        const maxValue = Math.max(1, rows[rows.length - 1].prospects);
        const step = niceStep(maxValue);
        const x = function (v) { return MARGIN.left + (v / maxValue) * plotW; };
        const rowH = plotH / rows.length;
        const barH = Math.min(rowH * 0.78, 48);

        // Vertical grid lines and x-axis labels
        const grid = svgEl('g', { class: 'chart-grid' }, svg);
        for (let v = 0; v <= maxValue + 1e-9; v += step) {
            svgEl('line', { x1: x(v), x2: x(v), y1: MARGIN.top, y2: MARGIN.top + plotH }, grid);
            svgEl('text', {
                x: x(v), y: MARGIN.top + plotH + 14, class: 'chart-label', 'text-anchor': 'middle'
            }, svg).textContent = Number(v.toFixed(2)) + ' ' + labels.people;
        }

        // Horizontal grid lines
        for (let i = 0; i <= rows.length; i++) {
            const y = MARGIN.top + i * rowH;
            svgEl('line', { x1: MARGIN.left, x2: MARGIN.left + plotW, y1: y, y2: y }, grid);
        }

        // Y-axis title
        svgEl('text', {
            class: 'chart-label chart-axis-title',
            transform: 'translate(10 ' + (MARGIN.top + plotH / 2) + ') rotate(-90)',
            'text-anchor': 'middle'
        }, svg).textContent = labels.months;

        // Bars
        rows.forEach(function (row, i) {
            const cy = MARGIN.top + i * rowH + rowH / 2;
            const top = cy - barH / 2;
            const group = svgEl('g', { class: 'chart-row' }, svg);

            svgEl('line', { x1: MARGIN.left - 4, x2: MARGIN.left, y1: cy, y2: cy, class: 'chart-tick' }, group);
            svgEl('text', {
                x: MARGIN.left - 7, y: cy + 3, class: 'chart-label', 'text-anchor': 'end'
            }, group).textContent = row.month;

            svgEl('rect', { x: MARGIN.left, y: top, width: x(row.prospects) - MARGIN.left, height: barH, class: 'bar bar-prospects' }, group);
            svgEl('rect', { x: MARGIN.left, y: top, width: x(row.leads) - MARGIN.left, height: barH, class: 'bar bar-leads' }, group);
            svgEl('rect', { x: MARGIN.left, y: top + barH * 0.12, width: x(row.customers) - MARGIN.left, height: barH * 0.76, class: 'bar bar-customers' }, group);

            // Invisible hit area covering the whole row
            const hit = svgEl('rect', {
                x: MARGIN.left, y: MARGIN.top + i * rowH, width: plotW, height: rowH, class: 'chart-hit'
            }, group);
            hit.addEventListener('mouseenter', function (e) { group.classList.add('active'); showTooltip(container, row, labels, e); });
            hit.addEventListener('mousemove', function (e) { moveTooltip(container, e); });
            hit.addEventListener('mouseleave', function () { group.classList.remove('active'); hideTooltip(container); });
        });
    }

    let resizeTimer = null;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            if (lastArgs) {
                render.apply(null, lastArgs);
            }
        }, 120);
    });

    return { render: render };
})();
