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

    const languageSelect = $('language');
    const currencySelect = $('currency');
    const STORAGE_KEY = 'leadPredictor.settings';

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

    function currentDict() {
        return I18N.get(languageSelect.value);
    }

    function formatNumber(value) {
        return value.toLocaleString(currentDict().locale);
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
        LeadChart.render(chart, result.monthly, currentDict());
        saveSettings();
        return result;
    }

    function updateCurrency() {
        const symbol = I18N.symbol(currencySelect.value);
        document.querySelectorAll('.currency-symbol').forEach(function (node) {
            node.textContent = symbol;
        });
        document.querySelectorAll('.input-wrap input').forEach(function (input) {
            input.style.paddingLeft = (17 + symbol.length * 9) + 'px';
        });
    }

    function saveSettings() {
        try {
            const data = { language: languageSelect.value, currency: currencySelect.value };
            Object.keys(inputs).forEach(function (name) { data[name] = inputs[name].value; });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            // Storage can be disabled (private mode) - the calculator still works.
        }
    }

    function loadSettings() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            if (!data) {
                return;
            }
            if (data.language) { languageSelect.value = data.language; }
            if (data.currency) { currencySelect.value = data.currency; }
            Object.keys(inputs).forEach(function (name) {
                if (data[name] !== undefined && data[name] !== '') {
                    inputs[name].value = data[name];
                }
            });
        } catch (e) {
            // Ignore broken saved data.
        }
    }

    Object.keys(inputs).forEach(function (name) {
        inputs[name].addEventListener('input', update);
    });

    languageSelect.addEventListener('change', function () {
        I18N.apply(languageSelect.value);
        update();
    });

    currencySelect.addEventListener('change', function () {
        updateCurrency();
        saveSettings();
    });

    loadSettings();
    I18N.apply(languageSelect.value);
    updateCurrency();
    update();
})();
