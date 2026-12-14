## Algo Tracker

Dashboard for tracking competitive programming progress across LeetCode, Codewars, and Codeforces.

![Dashboard](docs/screenshot.png)

## Features

- Unified dashboard for multiple platforms
- Per-platform progress (done / active / pending)
- Overall progress donut chart
- Platform distribution bar chart
- Task states: `done`, `in progress`, `pending` (all tasks default to `pending`)
- Dark theme, responsive layout

## Tech Stack

| Layer     | Tech                          |
|-----------|-------------------------------|
| Frontend  | HTML, CSS, vanilla JavaScript |
| Styling   | Tailwind CSS (CDN)            |
| Charts    | Chart.js                      |
| Icons     | Lucide                        |
| Data      | Platform APIs + localStorage  |

## Getting Started

```bash
git clone https://github.com/zephyrPr1me/AlgoTracker
cd AlgoTracker
npx http-server -p 3000
```
