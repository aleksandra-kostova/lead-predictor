/**
 * Pure calculation helpers for the lead funnel.
 *
 * Formula 01: Customers = Total Revenue / Average Order Value
 * Formula 02: Leads     = Customers * 100 / Lead Response Rate
 * Formula 03: Prospects = Leads * 100 / Prospect Response Rate
 */
const Calculator = (function () {
    'use strict';

    // Avoid floating point noise such as 25.000000000004 being rounded up to 26.
    function ceilSafe(value) {
        return Math.ceil(value - 1e-9);
    }

    function customers(revenue, orderValue) {
        if (!(revenue > 0) || !(orderValue > 0)) {
            return 0;
        }
        return ceilSafe(revenue / orderValue);
    }

    function leads(customerCount, leadRate) {
        if (!(leadRate > 0)) {
            return 0;
        }
        return ceilSafe(customerCount * 100 / leadRate);
    }

    function prospects(leadCount, prospectRate) {
        if (!(prospectRate > 0)) {
            return 0;
        }
        return ceilSafe(leadCount * 100 / prospectRate);
    }

    function percentOf(part, total) {
        return total > 0 ? (part / total) * 100 : 0;
    }

    /**
     * Number of (started) months between two "YYYY-MM-DD" dates.
     * 08 May -> 04 Nov gives 6 months.
     */
    function monthsBetween(start, end) {
        if (!start || !end) {
            return 0;
        }
        const [sy, sm, sd] = start.split('-').map(Number);
        const [ey, em, ed] = end.split('-').map(Number);
        if ([sy, sm, sd, ey, em, ed].some(Number.isNaN)) {
            return 0;
        }

        let months = (ey - sy) * 12 + (em - sm);
        if (ed > sd) {
            months += 1;
        }
        if (months < 0 || (months === 0 && ed < sd)) {
            return 0;
        }
        return Math.max(months, 1);
    }

    /** Cumulative totals that have to be reached by the end of every month. */
    function monthlyBreakdown(totals, months) {
        const rows = [];
        for (let month = 1; month <= months; month++) {
            rows.push({
                month: month,
                prospects: Math.round(totals.prospects * month / months),
                leads: Math.round(totals.leads * month / months),
                customers: Math.round(totals.customers * month / months)
            });
        }
        return rows;
    }

    function calculate(input) {
        const customerCount = customers(input.revenue, input.orderValue);
        const leadCount = leads(customerCount, input.leadRate);
        const prospectCount = prospects(leadCount, input.prospectRate);
        const totals = { prospects: prospectCount, leads: leadCount, customers: customerCount };
        const months = monthsBetween(input.startDate, input.endDate);

        return {
            totals: totals,
            percents: {
                prospects: prospectCount > 0 ? 100 : 0,
                leads: percentOf(leadCount, prospectCount),
                customers: percentOf(customerCount, prospectCount)
            },
            months: months,
            monthly: monthlyBreakdown(totals, months)
        };
    }

    return {
        customers: customers,
        leads: leads,
        prospects: prospects,
        monthsBetween: monthsBetween,
        monthlyBreakdown: monthlyBreakdown,
        calculate: calculate
    };
})();
