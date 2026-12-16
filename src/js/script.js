'use strict';

/* CP Tracker — main application.
   Tasks live in memory; localStorage is persistence only.
   All actions use event delegation — no inline handlers, no window globals. */

// ── Constants ────────────────────────────────────────────

const STORAGE_KEY = 'cp-tracker-overrides-v1';
const PAGE_SIZE = 50;
const STATUSES = ['pending', 'done'];
const STATUS_COLORS = { done: '#00ff94', pending: '#404040' };
const MONO = "'JetBrains Mono', monospace";

const PLATFORM_CONFIG = {
  leetcode: {
    label: 'LeetCode', icon: 'code-2', color: '#ffa116',
    difficultyOptions: ['Easy', 'Medium', 'Hard'],
  },
  codewars: {
    label: 'Codewars', icon: 'sword', color: '#b1361e',
    difficultyOptions: ['8 kyu', '7 kyu', '6 kyu', '5 kyu', '4 kyu', '3 kyu', '2 kyu', '1 kyu'],
  },
  codeforces: {
    label: 'CodeForces', icon: 'trophy', color: '#3b82f6',
    difficultyOptions: ['800', '900', '1000', '1100', '1200', '1300', '1400', '1500', '1600', '1700', '1800', '1900', '2000', '2100', '2200', '2300+'],
  },
};
const PLATFORMS = Object.keys(PLATFORM_CONFIG);

const PAGE_TITLES = {
  dashboard: '/dashboard', roadmap: '/roadmap', leetcode: '/leetcode', codewars: '/codewars',
  codeforces: '/codeforces', faq: '/faq',
};

// ── State ────────────────────────────────────────────────

let tasks = [];
let overrides = { statuses: {}, deleted: [], added: [], tracked: [], roadmapLevel: 'novice' };
const baseStatus = new Map(); // task id → status from the bundled data
let currentTab = 'dashboard';
let lastFocused = null;
const charts = {};   // canvas id → Chart instance
const filters = {};  // platform → { difficulty, status, sort, search }

const ROADMAP_LEVELS = {
  novice: { label: 'Beginner', difficulties: ['Easy'], taskLimit: 3 },
  beginner: { label: 'Elementary', difficulties: ['Easy', 'Medium'], taskLimit: 3 },
  intermediate: { label: 'Intermediate', difficulties: ['Medium', 'Hard'], taskLimit: 4 },
  advanced: { label: 'Advanced', difficulties: ['Medium', 'Hard'], taskLimit: 6 },
};

const ROADMAP_CELLS = [
  { title: 'Arrays & Strings', tags: ['Array', 'String'], description: 'Build fundamentals in working with sequences and text.' },
  { title: 'Hash Tables', tags: ['Hash Table'], description: 'Practice fast lookups, counting, and grouping.' },
  { title: 'Two Pointers', tags: ['Two Pointers'], description: 'Traverse arrays from both ends and work with ranges.' },
  { title: 'Sliding Window', tags: ['Sliding Window'], description: 'Find useful contiguous subarrays and substrings.' },
  { title: 'Binary Search', tags: ['Binary Search'], description: 'Search sorted data and solve problems by searching the answer.' },
  { title: 'Linked Lists', tags: ['Linked List'], description: 'Work with pointers, node rearrangement, and cycles.' },
  { title: 'Stacks & Queues', tags: ['Stack', 'Queue'], description: 'Explore processing order and monotonic data structures.' },
  { title: 'Recursion & Backtracking', tags: ['Backtracking', 'Recursion'], description: 'Generate possibilities and navigate decision trees.' },
  { title: 'Trees', tags: ['Tree', 'Binary Tree', 'Binary Search Tree'], description: 'Practice traversals, tree properties, and search.' },
  { title: 'Graphs', tags: ['Graph Theory', 'Breadth-First Search', 'Depth-First Search'], description: 'Explore graph traversal, connectivity, and pathfinding.' },
  { title: 'Greedy Algorithms', tags: ['Greedy'], description: 'Make local choices and reason about optimality.' },
  { title: 'Dynamic Programming', tags: ['Dynamic Programming'], description: 'Break problems into subproblems, states, and transitions.' },
];

// ── Small helpers ────────────────────────────────────────

const $ = id => document.getElementById(id);

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escHtml = s => String(s).replace(/[&<>"']/g, c => ESC_MAP[c]);

function isHttpUrl(value) {
  try { const u = new URL(value); return u.protocol === 'http:' || u.protocol === 'https:'; }
  catch { return false; }
}
const safeUrl = url => (isHttpUrl(url) ? url : '#');

const generateId = () =>
  crypto.randomUUID?.() ?? `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

function refreshIcons() { window.lucide?.createIcons(); }

// ── Persistence ──────────────────────────────────────────

function isValidTask(t) {
  return t && typeof t === 'object'
    && typeof t.id === 'string'
    && PLATFORMS.includes(t.platform)
    && typeof t.title === 'string'
    && typeof t.link === 'string';
}

function normalizeTask(t) {
  return {
    ...t,
    difficulty: String(t.difficulty ?? ''),
    tags: Array.isArray(t.tags) ? t.tags.map(String) : [],
    status: STATUSES.includes(t.status) ? t.status : 'pending',
    dateAdded: String(t.dateAdded ?? ''),
  };
}

const DEFAULT_DATA_FILES = [
  './data/leetcode_problems.json',
  './data/codewars_problems.json',
  './data/codeforces_problems.json',
];

async function fetchDefaultTasks() {
  const lists = await Promise.all(DEFAULT_DATA_FILES.map(async file => {
    const response = await fetch(file);
    if (!response.ok) {
      throw new Error(`Failed to load ${file}: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    if (!Array.isArray(data) || !data.every(isValidTask)) {
      throw new Error(`${file} must contain an array of valid tasks.`);
    }
    return data;
  }));
  return lists.flat().map(normalizeTask);
}

/* Only user changes are persisted: status overrides, deleted ids, added tasks.
   The bundled problems never touch localStorage (it would exceed the quota). */
function loadOverrides() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const statuses = parsed.statuses && typeof parsed.statuses === 'object' ? parsed.statuses : {};
        const added = Array.isArray(parsed.added)
          ? parsed.added.filter(isValidTask).map(normalizeTask)
          : [];
        const tracked = new Set(Array.isArray(parsed.tracked)
          ? parsed.tracked.filter(id => typeof id === 'string')
          : []);
        // Tasks marked done (or added) are always tracked, even from older data.
        for (const [id, status] of Object.entries(statuses)) {
          if (status === 'done') tracked.add(id);
        }
        for (const task of added) tracked.add(task.id);
        return {
          statuses,
          deleted: Array.isArray(parsed.deleted) ? parsed.deleted.filter(id => typeof id === 'string') : [],
          added,
          tracked: [...tracked],
          roadmapLevel: Object.hasOwn(ROADMAP_LEVELS, parsed.roadmapLevel) ? parsed.roadmapLevel : 'novice',
        };
      }
    }
  } catch { /* corrupt or unavailable storage — start clean */ }
  return { statuses: {}, deleted: [], added: [], tracked: [], roadmapLevel: 'novice' };
}

function trackTask(id) {
  if (!overrides.tracked.includes(id)) overrides.tracked.push(id);
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides)); }
  catch (e) { console.warn('Storage write failed — changes are session-only.', e); }
}

function persistStatus(id, status) {
  if (status === (baseStatus.get(id) ?? 'pending')) delete overrides.statuses[id];
  else overrides.statuses[id] = status;
}

function applyOverrides(defaultTasks) {
  const deleted = new Set(overrides.deleted);
  const list = [];
  for (const task of [...defaultTasks, ...overrides.added]) {
    if (deleted.has(task.id)) continue;
    const status = overrides.statuses[task.id];
    list.push(STATUSES.includes(status) ? { ...task, status } : task);
  }
  return list;
}

// ── Stats ────────────────────────────────────────────────

/* Progress only counts the user's tracked tasks (added or touched/marked done),
   not the whole bundled problem catalog. */
function getTrackedTasks() {
  const tracked = new Set(overrides.tracked);
  return tasks.filter(t => tracked.has(t.id) || t.status === 'done');
}

function buildStats() {
  const stats = Object.fromEntries(
    PLATFORMS.map(p => [p, { total: 0, done: 0, pending: 0 }])
  );
  for (const t of getTrackedTasks()) {
    const s = stats[t.platform];
    s.total++;
    s[t.status]++; // status is normalized on load
  }
  return stats;
}

const sumStat = (stats, key) => PLATFORMS.reduce((n, p) => n + stats[p][key], 0);

function updateTotalSolved() {
  const el = $('total-solved');
  if (el) el.textContent = tasks.filter(t => t.status === 'done').length;
}

// ── Charts ───────────────────────────────────────────────

function destroyCharts() {
  for (const id of Object.keys(charts)) { charts[id].destroy(); delete charts[id]; }
}

function makeChart(id, config) {
  const canvas = $(id);
  if (canvas && typeof Chart !== 'undefined') charts[id] = new Chart(canvas, config);
}

function initCharts(stats) {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.font.family = MONO;
  Chart.defaults.font.size = 10;
  Chart.defaults.color = '#737373';

  const base = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    responsiveAnimationDuration: 0,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#a3a3a3', boxWidth: 10, boxHeight: 10, padding: 16 } },
      tooltip: {
        backgroundColor: '#111111', borderColor: '#333333', borderWidth: 1,
        titleColor: '#ffffff', bodyColor: '#a3a3a3', cornerRadius: 0, padding: 10,
      },
    },
  };

  makeChart('chart-progress', {
    type: 'doughnut',
    data: {
      labels: ['Completed', 'Not completed'],
      datasets: [{
        data: [sumStat(stats, 'done'), sumStat(stats, 'pending')],
        backgroundColor: [STATUS_COLORS.done, STATUS_COLORS.pending],
        borderColor: '#050505', borderWidth: 2, hoverOffset: 0,
      }],
    },
    options: { ...base, cutout: '70%' },
  });

  makeChart('chart-platform', {
    type: 'bar',
    data: {
      labels: PLATFORMS.map(p => PLATFORM_CONFIG[p].label),
      datasets: [
        { label: 'Completed', key: 'done' },
        { label: 'Not completed', key: 'pending' },
      ].map(d => ({
        label: d.label,
        data: PLATFORMS.map(p => stats[p][d.key]),
        backgroundColor: STATUS_COLORS[d.key],
        maxBarThickness: 28,
      })),
    },
    options: {
      ...base,
      scales: {
        y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#1a1a1a' }, border: { display: false } },
        x: { grid: { display: false }, border: { color: '#333333' } },
      },
    },
  });
}

// ── Dashboard ────────────────────────────────────────────

function renderDashboard() {
  const stats = buildStats();

  const cards = PLATFORMS.map(p => {
    const cfg = PLATFORM_CONFIG[p];
    const s = stats[p];
    const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
    return `
      <div class="bg-surface border border-border p-5" style="border-left:2px solid ${cfg.color}">
        <div class="flex items-center justify-between mb-3">
          <span class="text-[10px] font-mono uppercase tracking-widest text-muted">${cfg.label}</span>
          <i data-lucide="${cfg.icon}" class="w-4 h-4" style="color:${cfg.color}"></i>
        </div>
        <p class="text-3xl font-bold font-mono">${s.done}</p>
        <p class="text-[10px] font-mono uppercase tracking-widest text-muted mt-1 mb-3">solved</p>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%;background:${cfg.color}"></div></div>
      </div>`;
  }).join('');

  const tiles = [
    { label: 'Completed', val: sumStat(stats, 'done'), cls: 'text-accent' },
  ].map(t => `
    <div class="bg-surface border border-border p-5">
      <p class="text-3xl font-bold font-mono ${t.cls}">${t.val}</p>
      <p class="text-[10px] font-mono uppercase tracking-widest text-muted mt-1">${t.label}</p>
    </div>`).join('');

  $('content-area').innerHTML = `
    <div class="space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">${cards}</div>
      <div class="grid grid-cols-1 gap-5">${tiles}</div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="bg-surface border border-border p-5">
          <h3 class="text-[10px] font-mono uppercase tracking-widest text-muted mb-4">Overall progress</h3>
          <div class="chart-container"><canvas id="chart-progress"></canvas></div>
        </div>
        <div class="bg-surface border border-border p-5">
          <h3 class="text-[10px] font-mono uppercase tracking-widest text-muted mb-4">Platform distribution</h3>
          <div class="chart-container"><canvas id="chart-platform"></canvas></div>
        </div>
      </div>
    </div>`;

  refreshIcons();
  initCharts(stats);
}

// ── Roadmap ──────────────────────────────────────────────

function getRoadmapTasks(cell, level, excludedIds) {
  const config = ROADMAP_LEVELS[level];
  const topics = new Set(cell.tags.map(tag => tag.toLowerCase()));
  return tasks
    .filter(task => task.platform === 'leetcode'
      && !excludedIds.has(task.id)
      && config.difficulties.includes(task.difficulty)
      && task.tags.some(tag => topics.has(tag.toLowerCase())))
    .sort((a, b) => {
      const byDifficulty = diffRank(a) - diffRank(b);
      return level === 'advanced' ? -byDifficulty || a.title.localeCompare(b.title)
        : byDifficulty || a.title.localeCompare(b.title);
    })
    .slice(0, config.taskLimit);
}

function renderRoadmap() {
  const level = overrides.roadmapLevel;
  const selectedTaskIds = new Set();
  const cells = ROADMAP_CELLS.map((cell, index) => {
    const recommended = getRoadmapTasks(cell, level, selectedTaskIds);
    recommended.forEach(task => selectedTaskIds.add(task.id));
    const completed = recommended.filter(task => task.status === 'done').length;
    const positionInRoute = index % 4;
    return {
      ...cell,
      index,
      row: Math.floor(index / 2) + 1,
      column: positionInRoute === 0 || positionInRoute === 3 ? 1 : 2,
      recommended,
      completed,
    };
  });
  const totalTasks = cells.reduce((count, cell) => count + cell.recommended.length, 0);
  const completedTasks = cells.reduce((count, cell) => count + cell.completed, 0);
  const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  $('content-area').innerHTML = `
    <div class="space-y-5">
      <section class="bg-surface border border-border p-5 md:p-6">
        <div class="flex flex-wrap gap-5 items-end justify-between">
          <div>
            <p class="text-[10px] font-mono uppercase tracking-widest text-accent mb-2">Learning path</p>
            <h2 class="text-xl font-bold">Algorithm Roadmap</h2>
            <p class="text-sm text-muted mt-2 max-w-2xl">Work through the topics in order and check off problems as you solve them. Recommendations are selected from the LeetCode catalog for your chosen level.</p>
          </div>
          <label class="block">
            <span class="block text-[10px] text-muted font-mono uppercase tracking-widest mb-1.5">Roadmap level</span>
            <select id="roadmap-level" class="${CTL}">
              ${Object.entries(ROADMAP_LEVELS).map(([key, config]) =>
                `<option value="${key}" ${key === level ? 'selected' : ''}>${escHtml(config.label)}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="mt-5">
          <div class="flex justify-between text-[10px] font-mono uppercase tracking-widest text-muted mb-2">
            <span>Overall progress</span>
            <span>${completedTasks} / ${totalTasks} tasks · ${progress}%</span>
          </div>
          <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${progress}%"></div></div>
        </div>
      </section>
      <div class="roadmap-path">
        ${cells.map(cell => `
          <article class="roadmap-cell bg-surface border border-border p-5" style="--roadmap-row:${cell.row};--roadmap-column:${cell.column}">
            <div class="flex items-start gap-4">
              <span class="roadmap-step font-mono text-accent">${String(cell.index + 1).padStart(2, '0')}</span>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="font-semibold">${escHtml(cell.title)}</h3>
                  <span class="text-[10px] font-mono text-muted uppercase">${cell.completed}/${cell.recommended.length} complete</span>
                </div>
                <p class="text-xs text-muted mt-1">${escHtml(cell.description)}</p>
                <div class="progress-bar-track mt-3"><div class="progress-bar-fill" style="width:${cell.recommended.length ? Math.round(cell.completed / cell.recommended.length * 100) : 0}%"></div></div>
                <div class="roadmap-tasks mt-4">
                  ${cell.recommended.length ? cell.recommended.map(task => `
                    <div class="roadmap-task">
                      <label class="roadmap-task-check" title="${task.status === 'done' ? 'Mark as unsolved' : 'Mark as solved'}">
                        <input type="checkbox" data-action="task-status-checkbox" data-id="${escHtml(task.id)}" ${task.status === 'done' ? 'checked' : ''}
                               aria-label="${task.status === 'done' ? 'Solved' : 'Unsolved'}: ${escHtml(task.title)}">
                      </label>
                      <a href="${escHtml(safeUrl(task.link))}" target="_blank" rel="noopener" class="roadmap-task-link">
                        <span>${escHtml(task.title)}</span>
                        <i data-lucide="external-link" class="w-3 h-3 flex-shrink-0"></i>
                      </a>
                      <span class="${getDifficultyClass(task.difficulty, task.platform)} px-2 py-0.5 text-[10px] font-mono">${escHtml(task.difficulty)}</span>
                    </div>`).join('') : `
                    <p class="text-xs font-mono text-muted py-2">No matching problems for this level yet.</p>`}
                </div>
              </div>
            </div>
          </article>`).join('')}
      </div>
    </div>`;
  refreshIcons();
}

// ── Platform views ───────────────────────────────────────

const CTL = 'bg-bg border border-border px-3 py-2 text-xs font-mono uppercase text-white focus:outline-none focus:border-accent cursor-pointer';

const getFilters = p => filters[p] ??= { difficulty: 'all', status: 'all', sort: 'newest', search: '', page: 1 };

const pageCount = total => Math.max(1, Math.ceil(total / PAGE_SIZE));
const pageSlice = (list, page) => list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

function renderPagination(total, page, pages) {
  return `
    <span>Page ${page} / ${pages} · ${total} problem${total !== 1 ? 's' : ''}</span>
    <div class="flex gap-2">
      <button data-action="page-prev" class="${CTL} disabled:opacity-40 disabled:cursor-default" ${page <= 1 ? 'disabled' : ''}>Prev</button>
      <button data-action="page-next" class="${CTL} disabled:opacity-40 disabled:cursor-default" ${page >= pages ? 'disabled' : ''}>Next</button>
    </div>`;
}

function diffRank(t) {
  if (t.platform === 'leetcode') return ['Easy', 'Medium', 'Hard'].indexOf(t.difficulty);
  if (t.platform === 'codewars') return 8 - (parseInt(t.difficulty, 10) || 8); // 8 kyu easiest
  return parseInt(t.difficulty, 10) || 0;                                    // numeric rating
}

function getVisibleTasks(platform) {
  const f = getFilters(platform);
  let list = tasks.filter(t => t.platform === platform);
  if (f.difficulty !== 'all') list = list.filter(t => t.difficulty === f.difficulty);
  if (f.status !== 'all') list = list.filter(t => t.status === f.status);
  if (f.search) {
    const q = f.search.toLowerCase();
    list = list.filter(t =>
      t.title.toLowerCase().includes(q) || t.tags.some(tag => tag.toLowerCase().includes(q)));
  }
  const sorters = {
    newest: (a, b) => b.dateAdded.localeCompare(a.dateAdded),
    title: (a, b) => a.title.localeCompare(b.title),
    difficulty: (a, b) => diffRank(a) - diffRank(b),
  };
  return list.sort(sorters[f.sort] ?? sorters.newest);
}

function renderPlatformTasks(platform) {
  const cfg = PLATFORM_CONFIG[platform];
  const f = getFilters(platform);
  const visible = getVisibleTasks(platform);
  const pages = pageCount(visible.length);
  f.page = Math.min(Math.max(1, f.page), pages);

  $('content-area').innerHTML = `
    <div class="space-y-5">
      <div class="bg-surface border border-border p-5" style="border-left:2px solid ${cfg.color}">
        <div class="flex flex-wrap gap-4 items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-bg border border-border flex items-center justify-center">
              <i data-lucide="${cfg.icon}" class="w-5 h-5" style="color:${cfg.color}"></i>
            </div>
            <div>
              <h3 class="text-base font-semibold">${cfg.label}</h3>
              <p class="text-[10px] font-mono uppercase tracking-widest text-muted" id="task-count">${visible.length} problem${visible.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div class="flex gap-2 flex-wrap">
            <select id="filter-difficulty" class="${CTL}">
              <option value="all">All difficulties</option>
              ${cfg.difficultyOptions.map(d => `<option value="${escHtml(d)}">${escHtml(d)}</option>`).join('')}
            </select>
            <select id="filter-status" class="${CTL}">
              <option value="all">All statuses</option>
              <option value="done">Completed</option>
              <option value="pending">Not completed</option>
            </select>
            <select id="sort-tasks" class="${CTL}">
              <option value="newest">Newest</option>
              <option value="title">Title A–Z</option>
              <option value="difficulty">Difficulty ↑</option>
            </select>
            <input type="text" id="search-tasks" placeholder="Search…" autocomplete="off"
                   class="${CTL} w-40 placeholder:text-muted normal-case">
          </div>
        </div>
      </div>
      <div class="bg-surface border border-border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-bg border-b border-border">
              <tr>
                <th class="px-5 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-muted w-8">#</th>
                <th class="px-5 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-muted">Problem</th>
                <th class="px-5 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-muted">Difficulty</th>
                <th class="px-5 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-muted hidden md:table-cell">Tags</th>
                <th class="px-5 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-muted">Status</th>
                <th class="px-5 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-muted">Actions</th>
              </tr>
            </thead>
            <tbody id="tasks-table-body">${renderTaskRows(pageSlice(visible, f.page), platform, (f.page - 1) * PAGE_SIZE)}</tbody>
          </table>
        </div>
        <div id="tasks-pagination" class="flex flex-wrap gap-3 items-center justify-between px-5 py-3 border-t border-border text-xs font-mono text-muted">
          ${renderPagination(visible.length, f.page, pages)}
        </div>
      </div>
    </div>`;

  // Restore control values from state, then bind.
  $('filter-difficulty').value = f.difficulty;
  $('filter-status').value = f.status;
  $('sort-tasks').value = f.sort;
  $('search-tasks').value = f.search;

  $('filter-difficulty').addEventListener('change', e => { f.difficulty = e.target.value; f.page = 1; applyFilters(platform); });
  $('filter-status').addEventListener('change', e => { f.status = e.target.value; f.page = 1; applyFilters(platform); });
  $('sort-tasks').addEventListener('change', e => { f.sort = e.target.value; f.page = 1; applyFilters(platform); });
  $('search-tasks').addEventListener('input', e => { f.search = e.target.value.trim(); f.page = 1; applyFilters(platform); });

  refreshIcons();
}

function applyFilters(platform) {
  const visible = getVisibleTasks(platform);
  const f = getFilters(platform);
  const pages = pageCount(visible.length);
  f.page = Math.min(Math.max(1, f.page), pages);
  $('tasks-table-body').innerHTML = renderTaskRows(pageSlice(visible, f.page), platform, (f.page - 1) * PAGE_SIZE);
  $('task-count').textContent = `${visible.length} problem${visible.length !== 1 ? 's' : ''}`;
  $('tasks-pagination').innerHTML = renderPagination(visible.length, f.page, pages);
  refreshIcons();
}

function changePage(platform, delta) {
  const f = getFilters(platform);
  const pages = pageCount(getVisibleTasks(platform).length);
  const next = Math.min(pages, Math.max(1, f.page + delta));
  if (next === f.page) return;
  f.page = next;
  applyFilters(platform);
}

function renderTaskRows(list, platform, startIndex = 0) {
  if (list.length === 0) {
    return `<tr><td colspan="6" class="px-6 py-14 text-center">
      <div class="flex flex-col items-center gap-3 text-muted">
        <i data-lucide="inbox" class="w-8 h-8"></i>
        <p class="text-xs font-mono uppercase tracking-widest">No tasks match</p>
      </div></td></tr>`;
  }
  return list.map((task, i) => {
    const diffClass = getDifficultyClass(task.difficulty, platform);
    const statusLabel = task.status === 'done' ? 'Completed' : 'Not completed';
    return `
      <tr class="task-row">
        <td class="px-5 py-3.5 text-muted font-mono text-xs">${startIndex + i + 1}</td>
        <td class="px-5 py-3.5 max-w-xs">
          <a href="${escHtml(safeUrl(task.link))}" target="_blank" rel="noopener"
             class="text-white hover:text-accent inline-flex items-center gap-1.5 font-medium">
            <span class="truncate">${escHtml(task.title)}</span>
            <i data-lucide="external-link" class="w-3 h-3 flex-shrink-0"></i>
          </a>
          <p class="text-[10px] font-mono text-muted mt-0.5">${escHtml(task.dateAdded)}</p>
        </td>
        <td class="px-5 py-3.5">
          <span class="${diffClass} px-2 py-0.5 text-xs font-mono whitespace-nowrap">${escHtml(task.difficulty)}</span>
        </td>
        <td class="px-5 py-3.5 hidden md:table-cell">
          <div class="flex flex-wrap gap-1">${task.tags.map(t => `<span class="tag-pill">${escHtml(t)}</span>`).join('')}</div>
        </td>
        <td class="px-5 py-3.5">
          <label class="task-status task-status-${task.status}">
            <input type="checkbox" data-action="task-status-checkbox"
                   data-id="${escHtml(task.id)}" ${task.status === 'done' ? 'checked' : ''}
                   aria-label="${escHtml(statusLabel)}: ${escHtml(task.title)}">
            <span>${statusLabel}</span>
          </label>
        </td>
        <td class="px-5 py-3.5">
          <div class="flex items-center gap-1">
            <button data-action="delete-task" data-id="${escHtml(task.id)}"
                    class="p-1.5 text-muted hover:text-red-400" title="Delete">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

// ── Badges ───────────────────────────────────────────────

function getDifficultyClass(difficulty, platform) {
  if (platform === 'leetcode') {
    return { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }[difficulty] ?? 'badge-medium';
  }
  return platform === 'codewars' ? 'badge-kyu' : 'badge-rating';
}

// ── CRUD ─────────────────────────────────────────────────

function rerenderCurrentTab() {
  if (currentTab === 'dashboard') renderDashboard();
  else if (currentTab === 'roadmap') renderRoadmap();
  else if (currentTab in PLATFORM_CONFIG) applyFilters(currentTab); // keeps filters + controls
}

function setTaskStatus(id, status) {
  if (!STATUSES.includes(status)) return;
  const task = tasks.find(t => t.id === id);
  if (!task || task.status === status) return;
  task.status = status;
  trackTask(id);
  persistStatus(id, status);
  persist();
  updateTotalSolved();
  rerenderCurrentTab();
}

function burstConfetti(origin) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const rect = origin.getBoundingClientRect();
  const burst = document.createElement('span');
  const colors = ['#00ff94', '#fbbf24', '#60a5fa', '#c084fc', '#f87171'];
  burst.className = 'confetti-burst';
  burst.style.left = `${rect.left + rect.width / 2}px`;
  burst.style.top = `${rect.top + rect.height / 2}px`;

  for (let i = 0; i < 22; i++) {
    const piece = document.createElement('span');
    const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.25;
    const distance = 48 + Math.random() * 48;
    piece.className = `confetti-piece${i % 3 === 0 ? ' confetti-piece-round' : ''}`;
    piece.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
    piece.style.setProperty('--y', `${Math.sin(angle) * distance - 14}px`);
    piece.style.setProperty('--rotation', `${Math.random() * 540 - 270}deg`);
    piece.style.setProperty('--color', colors[i % colors.length]);
    burst.append(piece);
  }

  document.body.append(burst);
  window.setTimeout(() => burst.remove(), 800);
}

function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  const addedIndex = overrides.added.findIndex(t => t.id === id);
  if (addedIndex !== -1) overrides.added.splice(addedIndex, 1);
  else if (!overrides.deleted.includes(id)) overrides.deleted.push(id);
  overrides.tracked = overrides.tracked.filter(tid => tid !== id);
  delete overrides.statuses[id];
  persist();
  updateTotalSolved();
  rerenderCurrentTab();
}

function addTask(data) {
  const task = {
    id: generateId(),
    platform: data.platform,
    title: data.title.trim(),
    link: data.link.trim(),
    difficulty: data.difficulty,
    tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
    status: 'pending',
    dateAdded: new Date().toISOString().slice(0, 10),
  };
  tasks.push(task);
  overrides.added.push(task);
  trackTask(task.id);
  persist();
  updateTotalSolved();
  // Reset filters so the new task is actually visible.
  filters[data.platform] = { difficulty: 'all', status: 'all', sort: 'newest', search: '', page: 1 };
  if (currentTab === data.platform) renderPlatformTasks(data.platform);
  else navigateTo(data.platform);
}

// ── Modal ────────────────────────────────────────────────

function openModal(platform) {
  const cfg = PLATFORM_CONFIG[platform];
  const modal = $('task-modal');
  $('task-platform').value = platform;
  $('modal-heading').textContent = `NEW TASK / ${cfg.label.toUpperCase()}`;
  $('task-form').reset();
  $('task-difficulty').innerHTML = cfg.difficultyOptions
    .map(d => `<option value="${escHtml(d)}">${escHtml(d)}</option>`).join('');
  document.querySelectorAll('.form-error').forEach(el => el.classList.add('hidden'));
  lastFocused = document.activeElement;
  modal.classList.add('modal-visible');
  modal.setAttribute('aria-hidden', 'false');
  $('task-title').focus();
}

function closeModal() {
  const modal = $('task-modal');
  modal.classList.remove('modal-visible');
  modal.setAttribute('aria-hidden', 'true');
  lastFocused?.focus?.();
}

// ── FAQ ──────────────────────────────────────────────────

const FAQS = [
  { q: 'Why these three platforms?',
    a: 'LeetCode is the industry standard for interview prep. Codewars builds language fluency through kata. Codeforces develops speed and algorithmic thinking through rated contests.' },
  { q: "What's the recommended progression?",
    a: 'Start with Easy / 800-rated problems to build fundamentals. Move to Medium / 1200–1500 for interview readiness. Tackle Hard / 1800+ for competitive programming.' },
  { q: 'How often should I practice?',
    a: 'One or two problems daily beats weekend binge sessions. Understand the pattern behind each solution so you can apply it to new problems.' },
  { q: 'Which topics should I prioritize?',
    a: 'Arrays and strings → hash tables → two pointers → sliding window → binary search → trees and graphs → dynamic programming → backtracking.' },
  { q: 'How do I measure real improvement?',
    a: "Track solve time, not just count. Re-solve a problem two weeks later without hints — if you can, it's actually learned. Use the dashboard to spot weak platforms." },
];

const RESOURCES = [
  { icon: 'book-open', label: 'LeetCode Explore Cards', href: 'https://leetcode.com/explore/' },
  { icon: 'book-open', label: 'CP Algorithms Reference', href: 'https://cp-algorithms.com/' },
  { icon: 'video', label: 'NeetCode YouTube Channel', href: 'https://www.youtube.com/c/NeetCode' },
  { icon: 'code', label: 'Codeforces EDU Section', href: 'https://codeforces.com/edu/courses' },
];

function renderFAQ() {
  $('content-area').innerHTML = `
    <div class="max-w-3xl space-y-5">
      <div class="bg-surface border border-border p-6" style="border-left:2px solid #00ff94">
        <h2 class="text-sm font-bold font-mono uppercase tracking-wider mb-2">Problem selection methodology</h2>
        <p class="text-muted leading-relaxed text-sm">
          Problems are curated to cover patterns that recur across interview assessments
          and competitive programming contests at all levels.
        </p>
      </div>
      <div class="bg-surface border border-border">
        ${FAQS.map((faq, i) => `
        <div class="faq-item">
          <button data-action="faq-toggle" class="faq-question w-full flex justify-between items-center px-6 py-4 text-left gap-4"
                  aria-expanded="false" aria-controls="faq-answer-${i}">
            <span class="font-medium text-sm">${escHtml(faq.q)}</span>
            <i data-lucide="chevron-down" class="faq-chevron w-4 h-4 text-muted flex-shrink-0"></i>
          </button>
          <div class="faq-answer px-6" id="faq-answer-${i}" role="region">
            <p class="text-muted text-sm pb-5 leading-relaxed">${escHtml(faq.a)}</p>
          </div>
        </div>`).join('')}
      </div>
      <div class="bg-surface border border-border p-6">
        <h3 class="text-[10px] font-mono uppercase tracking-widest text-muted mb-4">Additional resources</h3>
        <ul class="space-y-3">
          ${RESOURCES.map(r => `
          <li>
            <a href="${escHtml(r.href)}" target="_blank" rel="noopener"
               class="flex items-center gap-3 text-white hover:text-accent text-sm group">
              <i data-lucide="${r.icon}" class="w-4 h-4 text-muted group-hover:text-accent"></i>
              ${escHtml(r.label)}
              <i data-lucide="external-link" class="w-3 h-3 opacity-0 group-hover:opacity-60 ml-auto"></i>
            </a>
          </li>`).join('')}
        </ul>
      </div>
    </div>`;
  refreshIcons();
}

function toggleFaq(btn) {
  const answer = btn.nextElementSibling;
  const open = answer.classList.toggle('open');
  btn.setAttribute('aria-expanded', String(open));
  const chevron = btn.querySelector('.faq-chevron');
  if (chevron) chevron.style.transform = open ? 'rotate(180deg)' : '';
}

// ── Validation ───────────────────────────────────────────

function validateForm() {
  let ok = true;
  document.querySelectorAll('.form-error').forEach(el => el.classList.add('hidden'));
  const showError = input => input.closest('div').querySelector('.form-error')?.classList.remove('hidden');

  const title = $('task-title');
  const link = $('task-link');
  if (!title.value.trim()) { showError(title); ok = false; }
  if (!isHttpUrl(link.value.trim())) { showError(link); ok = false; }
  return ok;
}

// ── Navigation & init ────────────────────────────────────

function navigateTo(tab) {
  currentTab = tab;
  destroyCharts();
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $('page-title').textContent = PAGE_TITLES[tab] ?? tab;

  const isPlatform = tab in PLATFORM_CONFIG;
  const addBtn = $('add-task-btn');
  addBtn.classList.toggle('hidden', !isPlatform);
  addBtn.classList.toggle('flex', isPlatform);
  addBtn.onclick = isPlatform ? () => openModal(tab) : null;

  if (tab === 'dashboard') renderDashboard();
  else if (tab === 'roadmap') renderRoadmap();
  else if (tab === 'faq') renderFAQ();
  else if (isPlatform) renderPlatformTasks(tab);
}

function setCurrentDate() {
  const el = $('current-date');
  if (el) el.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}

async function initApp() {
  const defaultTasks = await fetchDefaultTasks();
  for (const t of defaultTasks) baseStatus.set(t.id, t.status);
  overrides = loadOverrides();
  tasks = applyOverrides(defaultTasks);

  setCurrentDate();
  updateTotalSolved();

  document.querySelectorAll('.nav-btn').forEach(btn =>
    btn.addEventListener('click', () => navigateTo(btn.dataset.tab)));

  // One delegated listener for all rendered actions.
  $('content-area').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'delete-task') deleteTask(btn.dataset.id);
    else if (btn.dataset.action === 'faq-toggle') toggleFaq(btn);
    else if (btn.dataset.action === 'page-prev') changePage(currentTab, -1);
    else if (btn.dataset.action === 'page-next') changePage(currentTab, 1);
  });

  $('content-area').addEventListener('change', e => {
    const levelSelect = e.target.closest('#roadmap-level');
    if (levelSelect) {
      if (!Object.hasOwn(ROADMAP_LEVELS, levelSelect.value)) return;
      overrides.roadmapLevel = levelSelect.value;
      persist();
      renderRoadmap();
      return;
    }
    const checkbox = e.target.closest('[data-action="task-status-checkbox"]');
    if (!checkbox) return;
    const task = tasks.find(item => item.id === checkbox.dataset.id);
    if (checkbox.checked && task?.difficulty === 'Hard' && task.status !== 'done') {
      burstConfetti(checkbox);
    }
    setTaskStatus(checkbox.dataset.id, checkbox.checked ? 'done' : 'pending');
  });

  // Modal wiring.
  const modal = $('task-modal');
  modal.setAttribute('aria-hidden', 'true');
  $('close-modal').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('modal-visible')) closeModal();
  });
  modal.addEventListener('keydown', e => {   // focus trap
    if (e.key !== 'Tab') return;
    const focusables = modal.querySelectorAll('button, input:not([type=hidden]), select');
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  $('task-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm()) return;
    addTask({
      platform: $('task-platform').value,
      title: $('task-title').value,
      link: $('task-link').value,
      difficulty: $('task-difficulty').value,
      tags: $('task-tags').value,
    });
    closeModal();
  });

  // Keep tabs in sync if another tab writes to storage.
  window.addEventListener('storage', e => {
    if (e.key !== STORAGE_KEY) return;
    overrides = loadOverrides();
    tasks = applyOverrides(defaultTasks);
    updateTotalSolved();
    navigateTo(currentTab);
  });

  navigateTo('dashboard');
}

function showStartupError(error) {
  console.error('Failed to initialize the task tracker.', error);
  $('content-area').innerHTML = `
    <p class="text-sm text-red-400">
      Could not load task data. Check that the files in data/ are available and valid.
    </p>`;
}

// Module scripts are deferred, but guard anyway.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => initApp().catch(showStartupError));
} else {
  initApp().catch(showStartupError);
}
