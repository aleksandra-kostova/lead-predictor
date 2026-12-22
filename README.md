# LeadPredictor

A small lead-funnel calculator. Enter a revenue goal, an average order value and the
expected response rates, and LeadPredictor shows how many **customers**, **leads** and
**prospects** a campaign needs, plus a month-by-month breakdown.

SoftUni exam project — built with plain HTML, CSS and JavaScript (no frameworks).

## Formulas

1. **Customers** = Total Revenue / Average Order Value
2. **Leads** = Customers × 100 / Lead Response Rate
3. **Prospects** = Leads × 100 / Prospect Response Rate

## Features

- Total revenue, average order value and campaign dates as inputs
- Lead and prospect response rate sliders
- Result cards for prospects, leads and customers
- Month-by-month bar chart with a tooltip
- English / Bulgarian interface and currency switch (settings are saved in the browser)

## Project structure

```
index.html        markup
css/style.css     styles
js/calculator.js  funnel formulas
js/chart.js       SVG bar chart
js/i18n.js        translations and currencies
js/app.js         wires the inputs to the results
netlify.toml      Netlify settings
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

## Deployment

The site is deployed on Netlify straight from the `main` branch (no build command,
publish directory `.`).

Live demo: _add the Netlify link here_
