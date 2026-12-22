(function () {
    'use strict';

    const $ = (id) => document.getElementById(id);

    const inputs = {
        startDate: $('startDate'),
        endDate: $('endDate'),
        revenue: $('revenue'),
        orderValue: $('orderValue'),
        leadRate: $('leadRate'),
        prospectRate: $('prospectRate')
    };

    const sliderOutputs = {
        leadRate: $('leadRateValue'),
        prospectRate: $('prospectRateValue')
    };

    function readInput() {
        return {
            startDate: inputs.startDate.value,
            endDate: inputs.endDate.value,
            revenue: parseFloat(inputs.revenue.value) || 0,
            orderValue: parseFloat(inputs.orderValue.value) || 0,
            leadRate: parseFloat(inputs.leadRate.value) || 0,
            prospectRate: parseFloat(inputs.prospectRate.value) || 0
        };
    }

    function formatNumber(value) {
        return value.toLocaleString('en-US');
    }

    function formatPercent(value) {
        return parseFloat(value.toFixed(2)) + '%';
    }

    function updateSlider(name) {
        const slider = inputs[name];
        const min = parseFloat(slider.min);
        const max = parseFloat(slider.max);
        const fill = ((slider.value - min) / (max - min)) * 100;
        slider.style.setProperty('--fill', fill + '%');
        sliderOutputs[name].textContent = Number(slider.value).toFixed(2) + '%';
    }

    function updateCard(key, value, percent) {
        $(key + 'Value').textContent = formatNumber(value);
        $(key + 'Percent').textContent = formatPercent(percent);
        $(key + 'Bar').style.width = Math.min(percent, 100) + '%';
    }

    const chart = $('chart');

    function update() {
        updateSlider('leadRate');
        updateSlider('prospectRate');

        const result = Calculator.calculate(readInput());
        ['prospects', 'leads', 'customers'].forEach(function (key) {
            updateCard(key, result.totals[key], result.percents[key]);
        });
        LeadChart.render(chart, result.monthly);
        return result;
    }

    Object.keys(inputs).forEach(function (name) {
        inputs[name].addEventListener('input', update);
    });

    update();
})();
