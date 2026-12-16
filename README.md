## Algo Tracker

Dashboard for tracking competitive programming progress across LeetCode, Codewars, and Codeforces.

![Dashboard](docs/image.png)

## Features

- Unified dashboard for multiple platforms
- Per-platform progress (completed / not completed)
- Overall progress donut chart
- Platform distribution bar chart
- Guided algorithm roadmap with curated LeetCode tasks for four difficulty levels
- Roadmap and task completion progress saved in `localStorage`
- Confetti burst when completing a hard task
- Task states: `done` and `pending` (all tasks default to `pending`)
- Default task data is loaded from `data/leetcode_problems.json`, `data/codewars_problems.json`, and `data/codeforces_problems.json`; user changes are saved in `localStorage`
- Dark theme, responsive layout

## Project structure

- `src/js/` — application logic
- `src/css/` — styles
- `data/` — default task data
- `assets/` — icons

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
