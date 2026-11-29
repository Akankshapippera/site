# TrueSource: Research Portfolio Website

Master's Research Project, Scenario 5 (Marketing Attribution, "Spend and Pray"), Information Systems, Saint Louis University.
Team: Akanksha Pippera, Thanmayi Varma, Navya Sri Vadlakonda, Lahari Punjala. Instructor: Dr. Tatiana Cardona.

A static, GitHub Pages-ready website with all 19 required sections, an interactive analytics dashboard, an interactive architecture diagram, a before/after simulation view, the embedded working prototype, and a Presentation Mode.

**All data in this site is synthetic. The application is a prototype, not a production system.**

## Publish on GitHub Pages

1. Create a repository (for example `truesource-portfolio`) and upload **everything in this folder** so that `index.html` is at the root of the repository. Keep the `.nojekyll` file.
2. Open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
3. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

No build step, no backend and no paid hosting are needed. Open `index.html` through any static server to test locally (for example `python3 -m http.server`), because the embedded prototype and the data file load by relative path.

## File layout (everything is at the root, no subfolders)

```
index.html                 the portfolio website (19 sections + Presentation Mode)
site.css                   website theme (light)
site-core.js               data access and the five KPI formulas
site-content.js            rules, variables, RACI, KPI cards, references, navigation
site-dashboard.js          interactive dashboard (filters, 8 charts, 2 tables)
site-compare.js            Before vs After
site-arch.js               interactive architecture + data-flow diagrams
site-present.js            Presentation Mode (no timer)
site-main.js               loader, hero, particles, GSAP/ScrollTrigger, navigation
site-data.js               Dataset 1 (2025) and Dataset 2 (2026), synthetic
lib-*.js                   GSAP, ScrollTrigger, ScrollTo, Lucide, Chart.js (no CDN)
app.html + app-*.js/css/jpg    the working prototype app (opened by the site)
dashboard.html + dashboard*.js/css + dash-chart.js    the team dashboard
ea.jpg, erd.jpg, tag.jpg, adv.jpg, raci.png, dashboard-preview.jpg    images
*.pdf, *.xlsx              reports and datasets workbook
```

## The data

`site-data.js` holds two synthetic datasets of 2,500 orders each: Dataset 1 (2025, original) and Dataset 2 (2026, simulated after TrueSource). Each order row has: date (month-day), channel, discount %, gross revenue, net revenue, cost of goods, marketing cost, profit, repeat flag, device, region, session seconds. The full 22-variable datasets, rules and live KPI formulas are in `TrueSource_Dataset2_Simulation.xlsx`.

Every KPI on the site is calculated in the browser from these rows with the same formulas as the report:

| KPI | Formula |
|---|---|
| 1 Unattributed revenue rate | Net revenue of Unattributed orders / all net revenue |
| 2 Channel profit efficiency | Sum of profit / number of orders |
| 3 Marketing return on spend | Sum of profit / sum of marketing cost (paid social, influencer, farmers market) |
| 4 Discount give-away rate | (Gross - net revenue) / gross revenue |
| 5 Repeat customer rate | Repeat orders / all orders |

## Presentation Mode

Click **Presentation Mode** in the header. Six slides: Problem Overview, Dataset and Rules, Dashboard Insights, Proposed Solution, Original vs Improved Data, Conclusion. Keys: left/right arrows or Page Up/Down to move, Home/End, 1 to 6 to jump, Esc to exit. There is no timer.

## Maintenance

- Change wording in `index.html` (sections) or `js/content.js` (rules, RACI, references).
- Replace the datasets by regenerating `site-data.js` with the same row layout (see the header comment in that file).
- To update the prototype, replace the `app.html` and `app-*` files with the new app build.
- Libraries are included as `lib-*.js`, so the site works offline and does not depend on a CDN.

## Honest limits (also stated on the site)

The datasets are synthetic and Dataset 2 is a single simulated run. The 44% checkout response rate is the optimistic end of the research range. Ad budgets are assumed fixed, so part of the KPI 3 gain is better attribution, not new profit. KPI 4 and 5 are controls. The charter target of 10% or lower for KPI 1 is not fully met (11.4%).

## Live links

- Prototype app (includes the Before vs After dashboard and a guided tutorial): https://akankshapippera.github.io/truesource-app/
- Standalone Before vs After dashboard: https://akankshapippera.github.io/truesource-dashboard/

The site's buttons open these live links. The copy of the app inside this folder (`app.html`) is only used for the embedded preview in section 14.
