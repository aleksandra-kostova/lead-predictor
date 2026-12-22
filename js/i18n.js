/** Translations and currency settings. */
const I18N = (function () {
    'use strict';

    const translations = {
        en: {
            locale: 'en-US',
            flag: 'img/flag-us.svg',
            language: 'Language',
            currency: 'Currency',
            campaignStart: 'Campaign Start',
            campaignEnd: 'Campaign End',
            totalRevenue: 'Total Revenue',
            avgOrderValue: 'Avg. Order Value',
            prospects: 'Prospects',
            leads: 'Leads',
            customers: 'Customers',
            leadRate: 'Lead Response Rate',
            prospectRate: 'Prospect Response Rate',
            months: 'Months',
            month: 'Month',
            people: 'people'
        },
        bg: {
            locale: 'bg-BG',
            flag: 'img/flag-bg.svg',
            language: 'Език',
            currency: 'Валута',
            campaignStart: 'Начало на кампанията',
            campaignEnd: 'Край на кампанията',
            totalRevenue: 'Общ оборот',
            avgOrderValue: 'Средна стойност на поръчка',
            prospects: 'Контакти',
            leads: 'Потенциални клиенти',
            customers: 'Клиенти',
            leadRate: 'Процент на отговорите от потенциални клиенти',
            prospectRate: 'Процент на отговорите от контакти',
            months: 'Месеци',
            month: 'Месец',
            people: 'души'
        }
    };

    const currencies = {
        USD: { symbol: '$', name: { en: 'US Dollar', bg: 'Щатски долар' } },
        EUR: { symbol: '€', name: { en: 'Euro', bg: 'Евро' } },
        GBP: { symbol: '£', name: { en: 'British Pound', bg: 'Британска лира' } },
        BGN: { symbol: 'лв', name: { en: 'Bulgarian Lev', bg: 'Български лев' } }
    };

    function get(lang) {
        return translations[lang] || translations.en;
    }

    /** Translates every element with a data-i18n attribute. */
    function apply(lang) {
        const dict = get(lang);
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-i18n]').forEach(function (node) {
            const key = node.getAttribute('data-i18n');
            if (dict[key]) {
                node.textContent = dict[key];
            }
        });
        document.getElementById('flag').src = dict.flag;

        document.querySelectorAll('#currency option').forEach(function (option) {
            const currency = currencies[option.value];
            if (currency) {
                option.textContent = currency.symbol + ' ' + (currency.name[lang] || currency.name.en);
            }
        });
        return dict;
    }

    function symbol(code) {
        return (currencies[code] || currencies.USD).symbol;
    }

    return { get: get, apply: apply, symbol: symbol };
})();
