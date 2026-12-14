'use strict';

/* CP Tracker — main application.
   Tasks live in memory; localStorage is persistence only.
   All actions use event delegation — no inline handlers, no window globals. */

// ── Constants ────────────────────────────────────────────

const STORAGE_KEY = 'cp-tracker-tasks-v4';
const STATUSES = ['pending', 'in-progress', 'done'];
const STATUS_COLORS = { done: '#00ff94', 'in-progress': '#fbbf24', pending: '#404040' };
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
  dashboard: '/dashboard', leetcode: '/leetcode', codewars: '/codewars',
  codeforces: '/codeforces', faq: '/faq',
};

// ── Sample data (seed only — ratings/links verified) ─────

const DEFAULT_TASKS = [
  // LeetCode — 30 problems
  { id: 'lc-1',  platform: 'leetcode', title: 'Two Sum', link: 'https://leetcode.com/problems/two-sum/', difficulty: 'Easy', tags: ['Array', 'Hash Table'], status: 'pending', dateAdded: '2024-01-10' },
  { id: 'lc-2',  platform: 'leetcode', title: 'Best Time to Buy and Sell Stock', link: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', difficulty: 'Easy', tags: ['Array', 'Dynamic Programming'], status: 'pending', dateAdded: '2024-01-11' },
  { id: 'lc-3',  platform: 'leetcode', title: 'Contains Duplicate', link: 'https://leetcode.com/problems/contains-duplicate/', difficulty: 'Easy', tags: ['Array', 'Hash Table', 'Sorting'], status: 'pending', dateAdded: '2024-01-12' },
  { id: 'lc-4',  platform: 'leetcode', title: 'Product of Array Except Self', link: 'https://leetcode.com/problems/product-of-array-except-self/', difficulty: 'Medium', tags: ['Array', 'Prefix Sum'], status: 'pending', dateAdded: '2024-01-13' },
  { id: 'lc-5',  platform: 'leetcode', title: 'Maximum Subarray', link: 'https://leetcode.com/problems/maximum-subarray/', difficulty: 'Medium', tags: ['Array', 'Dynamic Programming', 'Divide and Conquer'], status: 'pending', dateAdded: '2024-01-14' },
  { id: 'lc-6',  platform: 'leetcode', title: 'Group Anagrams', link: 'https://leetcode.com/problems/group-anagrams/', difficulty: 'Medium', tags: ['String', 'Hash Table', 'Sorting'], status: 'pending', dateAdded: '2024-01-15' },
  { id: 'lc-7',  platform: 'leetcode', title: 'Top K Frequent Elements', link: 'https://leetcode.com/problems/top-k-frequent-elements/', difficulty: 'Medium', tags: ['Array', 'Hash Table', 'Heap', 'Bucket Sort'], status: 'pending', dateAdded: '2024-01-16' },
  { id: 'lc-8',  platform: 'leetcode', title: 'Valid Palindrome', link: 'https://leetcode.com/problems/valid-palindrome/', difficulty: 'Easy', tags: ['String', 'Two Pointers'], status: 'pending', dateAdded: '2024-01-17' },
  { id: 'lc-9',  platform: 'leetcode', title: '3Sum', link: 'https://leetcode.com/problems/3sum/', difficulty: 'Medium', tags: ['Array', 'Two Pointers', 'Sorting'], status: 'pending', dateAdded: '2024-01-18' },
  { id: 'lc-10', platform: 'leetcode', title: 'Container With Most Water', link: 'https://leetcode.com/problems/container-with-most-water/', difficulty: 'Medium', tags: ['Array', 'Two Pointers', 'Greedy'], status: 'pending', dateAdded: '2024-01-19' },
  { id: 'lc-11', platform: 'leetcode', title: 'Longest Substring Without Repeating Characters', link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', difficulty: 'Medium', tags: ['String', 'Sliding Window', 'Hash Table'], status: 'pending', dateAdded: '2024-01-20' },
  { id: 'lc-12', platform: 'leetcode', title: 'Minimum Window Substring', link: 'https://leetcode.com/problems/minimum-window-substring/', difficulty: 'Hard', tags: ['String', 'Sliding Window', 'Hash Table'], status: 'pending', dateAdded: '2024-01-21' },
  { id: 'lc-13', platform: 'leetcode', title: 'Longest Repeating Character Replacement', link: 'https://leetcode.com/problems/longest-repeating-character-replacement/', difficulty: 'Medium', tags: ['String', 'Sliding Window'], status: 'pending', dateAdded: '2024-01-22' },
  { id: 'lc-14', platform: 'leetcode', title: 'Binary Search', link: 'https://leetcode.com/problems/binary-search/', difficulty: 'Easy', tags: ['Array', 'Binary Search'], status: 'pending', dateAdded: '2024-01-23' },
  { id: 'lc-15', platform: 'leetcode', title: 'Find Minimum in Rotated Sorted Array', link: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', difficulty: 'Medium', tags: ['Array', 'Binary Search'], status: 'pending', dateAdded: '2024-01-24' },
  { id: 'lc-16', platform: 'leetcode', title: 'Search in Rotated Sorted Array', link: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', difficulty: 'Medium', tags: ['Array', 'Binary Search'], status: 'pending', dateAdded: '2024-01-25' },
  { id: 'lc-17', platform: 'leetcode', title: 'Reverse Linked List', link: 'https://leetcode.com/problems/reverse-linked-list/', difficulty: 'Easy', tags: ['Linked List', 'Recursion'], status: 'pending', dateAdded: '2024-01-26' },
  { id: 'lc-18', platform: 'leetcode', title: 'Merge Two Sorted Lists', link: 'https://leetcode.com/problems/merge-two-sorted-lists/', difficulty: 'Easy', tags: ['Linked List', 'Recursion'], status: 'pending', dateAdded: '2024-01-27' },
  { id: 'lc-19', platform: 'leetcode', title: 'Reorder List', link: 'https://leetcode.com/problems/reorder-list/', difficulty: 'Medium', tags: ['Linked List', 'Two Pointers', 'Stack'], status: 'pending', dateAdded: '2024-01-28' },
  { id: 'lc-20', platform: 'leetcode', title: 'Linked List Cycle', link: 'https://leetcode.com/problems/linked-list-cycle/', difficulty: 'Easy', tags: ['Linked List', 'Hash Table', 'Two Pointers'], status: 'pending', dateAdded: '2024-01-29' },
  { id: 'lc-21', platform: 'leetcode', title: 'Invert Binary Tree', link: 'https://leetcode.com/problems/invert-binary-tree/', difficulty: 'Easy', tags: ['Tree', 'DFS', 'BFS'], status: 'pending', dateAdded: '2024-02-01' },
  { id: 'lc-22', platform: 'leetcode', title: 'Maximum Depth of Binary Tree', link: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', difficulty: 'Easy', tags: ['Tree', 'DFS', 'BFS', 'Recursion'], status: 'pending', dateAdded: '2024-02-02' },
  { id: 'lc-23', platform: 'leetcode', title: 'Lowest Common Ancestor of BST', link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', difficulty: 'Medium', tags: ['Tree', 'DFS', 'BST'], status: 'pending', dateAdded: '2024-02-03' },
  { id: 'lc-24', platform: 'leetcode', title: 'Binary Tree Level Order Traversal', link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', difficulty: 'Medium', tags: ['Tree', 'BFS'], status: 'pending', dateAdded: '2024-02-04' },
  { id: 'lc-25', platform: 'leetcode', title: 'Validate Binary Search Tree', link: 'https://leetcode.com/problems/validate-binary-search-tree/', difficulty: 'Medium', tags: ['Tree', 'DFS', 'BST'], status: 'pending', dateAdded: '2024-02-05' },
  { id: 'lc-26', platform: 'leetcode', title: 'Climbing Stairs', link: 'https://leetcode.com/problems/climbing-stairs/', difficulty: 'Easy', tags: ['Dynamic Programming', 'Math', 'Memoization'], status: 'pending', dateAdded: '2024-02-06' },
  { id: 'lc-27', platform: 'leetcode', title: 'Coin Change', link: 'https://leetcode.com/problems/coin-change/', difficulty: 'Medium', tags: ['Dynamic Programming', 'BFS'], status: 'pending', dateAdded: '2024-02-07' },
  { id: 'lc-28', platform: 'leetcode', title: 'Longest Increasing Subsequence', link: 'https://leetcode.com/problems/longest-increasing-subsequence/', difficulty: 'Medium', tags: ['Dynamic Programming', 'Binary Search'], status: 'pending', dateAdded: '2024-02-08' },
  { id: 'lc-29', platform: 'leetcode', title: 'Number of Islands', link: 'https://leetcode.com/problems/number-of-islands/', difficulty: 'Medium', tags: ['Graph', 'DFS', 'BFS', 'Union Find'], status: 'pending', dateAdded: '2024-02-09' },
  { id: 'lc-30', platform: 'leetcode', title: 'Clone Graph', link: 'https://leetcode.com/problems/clone-graph/', difficulty: 'Medium', tags: ['Graph', 'DFS', 'BFS', 'Hash Table'], status: 'pending', dateAdded: '2024-02-10' },

  // Codewars — 20 katas (kyu verified)
  { id: 'cw-1',  platform: 'codewars', title: 'Even or Odd', link: 'https://www.codewars.com/kata/53da3dbb4a5168369a0000fe', difficulty: '8 kyu', tags: ['Fundamentals', 'Math'], status: 'pending', dateAdded: '2024-01-10' },
  { id: 'cw-2',  platform: 'codewars', title: 'Sum of Positive', link: 'https://www.codewars.com/kata/5715eaedb436cf5606000381', difficulty: '8 kyu', tags: ['Fundamentals', 'Arrays'], status: 'pending', dateAdded: '2024-01-11' },
  { id: 'cw-3',  platform: 'codewars', title: 'Counting sheep...', link: 'https://www.codewars.com/kata/54edbc7200b811e956000556', difficulty: '8 kyu', tags: ['Fundamentals', 'Arrays'], status: 'pending', dateAdded: '2024-01-12' },
  { id: 'cw-4',  platform: 'codewars', title: 'Reversed Strings', link: 'https://www.codewars.com/kata/5168bb5dfe9a00b126000018', difficulty: '8 kyu', tags: ['Fundamentals', 'Strings'], status: 'pending', dateAdded: '2024-01-13' },
  { id: 'cw-5',  platform: 'codewars', title: 'Convert a Number to a String!', link: 'https://www.codewars.com/kata/5265326f5fda8eb1160004c8', difficulty: '8 kyu', tags: ['Fundamentals', 'Type Casting'], status: 'pending', dateAdded: '2024-01-14' },
  { id: 'cw-6',  platform: 'codewars', title: 'You only need one - Beginner', link: 'https://www.codewars.com/kata/57cc975ed542d3148f00015b', difficulty: '8 kyu', tags: ['Fundamentals', 'Arrays'], status: 'pending', dateAdded: '2024-01-15' },
  { id: 'cw-7',  platform: 'codewars', title: 'Isograms', link: 'https://www.codewars.com/kata/54ba84be607a92aa900000f1', difficulty: '7 kyu', tags: ['Strings', 'Algorithms'], status: 'pending', dateAdded: '2024-01-16' },
  { id: 'cw-8',  platform: 'codewars', title: 'Disemvowel Trolls', link: 'https://www.codewars.com/kata/52fba66badcd10859f00097e', difficulty: '7 kyu', tags: ['Strings', 'Fundamentals'], status: 'pending', dateAdded: '2024-01-17' },
  { id: 'cw-9',  platform: 'codewars', title: 'Highest and Lowest', link: 'https://www.codewars.com/kata/554b4ac871d6813a03000035', difficulty: '7 kyu', tags: ['Fundamentals', 'Strings'], status: 'pending', dateAdded: '2024-01-18' },
  { id: 'cw-10', platform: 'codewars', title: 'Sum of two lowest positive integers', link: 'https://www.codewars.com/kata/558fc85d8fd1938afb000014', difficulty: '7 kyu', tags: ['Fundamentals', 'Sorting', 'Arrays'], status: 'pending', dateAdded: '2024-01-19' },
  { id: 'cw-11', platform: 'codewars', title: 'Stop gninnipS My sdroW!', link: 'https://www.codewars.com/kata/5264d2b162488dc400000001', difficulty: '6 kyu', tags: ['Strings', 'Algorithms'], status: 'pending', dateAdded: '2024-01-20' },
  { id: 'cw-12', platform: 'codewars', title: 'Persistent Bugger', link: 'https://www.codewars.com/kata/55bf01e5a717a0d57e0000ec', difficulty: '6 kyu', tags: ['Math', 'Algorithms'], status: 'pending', dateAdded: '2024-01-21' },
  { id: 'cw-13', platform: 'codewars', title: 'Find the unique number', link: 'https://www.codewars.com/kata/585d7d5adb20cf33cb000235', difficulty: '6 kyu', tags: ['Arrays', 'Algorithms'], status: 'pending', dateAdded: '2024-01-22' },
  { id: 'cw-14', platform: 'codewars', title: 'Which are in?', link: 'https://www.codewars.com/kata/550554fd08b86f84fe000a58', difficulty: '6 kyu', tags: ['Strings', 'Arrays', 'Algorithms'], status: 'pending', dateAdded: '2024-01-23' },
  { id: 'cw-15', platform: 'codewars', title: 'Count characters in your string', link: 'https://www.codewars.com/kata/52efefcbcdf57161d4000091', difficulty: '6 kyu', tags: ['Strings', 'Algorithms', 'Hash Tables'], status: 'pending', dateAdded: '2024-01-24' },
  { id: 'cw-16', platform: 'codewars', title: 'Highest Scoring Word', link: 'https://www.codewars.com/kata/57eb8fcdf670e99d9b000272', difficulty: '6 kyu', tags: ['Strings', 'Algorithms'], status: 'pending', dateAdded: '2024-01-25' },
  { id: 'cw-17', platform: 'codewars', title: 'Valid Braces', link: 'https://www.codewars.com/kata/5277c8a221e209d3f6000b56', difficulty: '6 kyu', tags: ['Strings', 'Algorithms', 'Data Structures'], status: 'pending', dateAdded: '2024-01-26' },
  { id: 'cw-18', platform: 'codewars', title: 'Moving Zeros To The End', link: 'https://www.codewars.com/kata/52597aa56021e91c93000cb0', difficulty: '5 kyu', tags: ['Arrays', 'Algorithms'], status: 'pending', dateAdded: '2024-01-27' },
  { id: 'cw-19', platform: 'codewars', title: 'Pete, the baker', link: 'https://www.codewars.com/kata/525c65e51bf619685c000059', difficulty: '5 kyu', tags: ['Fundamentals', 'Hash Tables'], status: 'pending', dateAdded: '2024-01-28' },
  { id: 'cw-20', platform: 'codewars', title: 'Sum of Intervals', link: 'https://www.codewars.com/kata/52b7ed099cdc285c300001cd', difficulty: '4 kyu', tags: ['Arrays', 'Algorithms', 'Intervals'], status: 'pending', dateAdded: '2024-01-29' },

  // Codeforces — 20 problems, 800 → 1700 (links + ratings verified)
  { id: 'cf-1',  platform: 'codeforces', title: 'Way Too Long Words', link: 'https://codeforces.com/problemset/problem/71/A', difficulty: '800', tags: ['implementation', 'strings'], status: 'pending', dateAdded: '2024-01-10' },
  { id: 'cf-2',  platform: 'codeforces', title: 'Team', link: 'https://codeforces.com/problemset/problem/231/A', difficulty: '800', tags: ['implementation', 'brute force'], status: 'pending', dateAdded: '2024-01-11' },
  { id: 'cf-3',  platform: 'codeforces', title: 'Next Round', link: 'https://codeforces.com/problemset/problem/158/A', difficulty: '800', tags: ['implementation'], status: 'pending', dateAdded: '2024-01-12' },
  { id: 'cf-4',  platform: 'codeforces', title: 'Domino piling', link: 'https://codeforces.com/problemset/problem/50/A', difficulty: '800', tags: ['math', 'greedy'], status: 'pending', dateAdded: '2024-01-13' },
  { id: 'cf-5',  platform: 'codeforces', title: 'Stones on the Table', link: 'https://codeforces.com/problemset/problem/266/A', difficulty: '800', tags: ['implementation'], status: 'pending', dateAdded: '2024-01-14' },
  { id: 'cf-6',  platform: 'codeforces', title: 'Petya and Strings', link: 'https://codeforces.com/problemset/problem/112/A', difficulty: '800', tags: ['implementation', 'strings'], status: 'pending', dateAdded: '2024-01-15' },
  { id: 'cf-7',  platform: 'codeforces', title: 'Beautiful Matrix', link: 'https://codeforces.com/problemset/problem/263/A', difficulty: '800', tags: ['implementation'], status: 'pending', dateAdded: '2024-01-16' },
  { id: 'cf-8',  platform: 'codeforces', title: 'Helpful Maths', link: 'https://codeforces.com/problemset/problem/339/A', difficulty: '800', tags: ['greedy', 'implementation', 'sorting', 'strings'], status: 'pending', dateAdded: '2024-01-17' },
  { id: 'cf-9',  platform: 'codeforces', title: 'Queue at the School', link: 'https://codeforces.com/problemset/problem/266/B', difficulty: '800', tags: ['implementation', 'strings'], status: 'pending', dateAdded: '2024-01-18' },
  { id: 'cf-10', platform: 'codeforces', title: 'Anton and Danik', link: 'https://codeforces.com/problemset/problem/734/A', difficulty: '800', tags: ['implementation'], status: 'pending', dateAdded: '2024-01-19' },
  { id: 'cf-11', platform: 'codeforces', title: 'Bear and Big Brother', link: 'https://codeforces.com/problemset/problem/791/A', difficulty: '800', tags: ['math'], status: 'pending', dateAdded: '2024-01-20' },
  { id: 'cf-12', platform: 'codeforces', title: 'Theatre Square', link: 'https://codeforces.com/problemset/problem/1/A', difficulty: '1000', tags: ['math'], status: 'pending', dateAdded: '2024-01-21' },
  { id: 'cf-13', platform: 'codeforces', title: 'String Task', link: 'https://codeforces.com/problemset/problem/118/A', difficulty: '1000', tags: ['implementation', 'strings'], status: 'pending', dateAdded: '2024-01-22' },
  { id: 'cf-14', platform: 'codeforces', title: 'Lucky Division', link: 'https://codeforces.com/problemset/problem/122/A', difficulty: '1000', tags: ['brute force', 'number theory'], status: 'pending', dateAdded: '2024-01-23' },
  { id: 'cf-15', platform: 'codeforces', title: 'Ilya and Diplomas', link: 'https://codeforces.com/problemset/problem/557/A', difficulty: '1100', tags: ['greedy', 'implementation', 'math'], status: 'pending', dateAdded: '2024-01-24' },
  { id: 'cf-16', platform: 'codeforces', title: 'k-Rounding', link: 'https://codeforces.com/problemset/problem/858/A', difficulty: '1100', tags: ['brute force', 'math', 'number theory'], status: 'pending', dateAdded: '2024-01-25' },
  { id: 'cf-17', platform: 'codeforces', title: 'Vasya and String', link: 'https://codeforces.com/problemset/problem/676/C', difficulty: '1500', tags: ['binary search', 'dp', 'strings', 'two pointers'], status: 'pending', dateAdded: '2024-01-26' },
  { id: 'cf-18', platform: 'codeforces', title: 'Spreadsheets', link: 'https://codeforces.com/problemset/problem/1/B', difficulty: '1600', tags: ['implementation', 'math', 'strings'], status: 'pending', dateAdded: '2024-01-27' },
  { id: 'cf-19', platform: 'codeforces', title: 'Bits', link: 'https://codeforces.com/problemset/problem/484/A', difficulty: '1700', tags: ['bitmasks', 'constructive algorithms'], status: 'pending', dateAdded: '2024-01-28' },
  { id: 'cf-20', platform: 'codeforces', title: 'GCD Table', link: 'https://codeforces.com/problemset/problem/582/A', difficulty: '1700', tags: ['constructive algorithms', 'greedy', 'number theory'], status: 'pending', dateAdded: '2024-01-29' },
];

// ── State ────────────────────────────────────────────────

let tasks = loadTasks();
let currentTab = 'dashboard';
let lastFocused = null;
const charts = {};   // canvas id → Chart instance
const filters = {};  // platform → { difficulty, status, sort, search }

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

function persist(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
  catch (e) { console.warn('Storage write failed — changes are session-only.', e); }
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter(isValidTask).map(normalizeTask);
    }
  } catch { /* corrupt or unavailable storage — reseed */ }
  const seed = structuredClone(DEFAULT_TASKS);
  persist(seed);
  return seed;
}

// ── Stats ────────────────────────────────────────────────

function buildStats() {
  const stats = Object.fromEntries(
    PLATFORMS.map(p => [p, { total: 0, done: 0, 'in-progress': 0, pending: 0 }])
  );
  for (const t of tasks) {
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
    animation: { duration: 200 },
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
      labels: ['Done', 'In progress', 'Pending'],
      datasets: [{
        data: [sumStat(stats, 'done'), sumStat(stats, 'in-progress'), sumStat(stats, 'pending')],
        backgroundColor: [STATUS_COLORS.done, STATUS_COLORS['in-progress'], STATUS_COLORS.pending],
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
        { label: 'Done', key: 'done' },
        { label: 'In progress', key: 'in-progress' },
        { label: 'Pending', key: 'pending' },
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
        <p class="text-3xl font-bold font-mono">${s.done}<span class="text-sm text-muted font-normal"> / ${s.total}</span></p>
        <p class="text-[10px] font-mono uppercase tracking-widest text-muted mt-1 mb-3">solved</p>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%;background:${cfg.color}"></div></div>
        <div class="flex justify-between mt-2 text-[10px] font-mono text-muted">
          <span>${s.done} done</span><span>${s['in-progress']} active</span><span>${s.pending} pending</span>
        </div>
      </div>`;
  }).join('');

  const tiles = [
    { label: 'Solved',  val: sumStat(stats, 'done'),          cls: 'text-accent' },
    { label: 'Active',  val: sumStat(stats, 'in-progress'),   cls: 'text-[#fbbf24]' },
    { label: 'Pending', val: sumStat(stats, 'pending'),       cls: 'text-muted' },
    { label: 'Total',   val: tasks.length,                    cls: 'text-white' },
  ].map(t => `
    <div class="bg-surface border border-border p-5">
      <p class="text-3xl font-bold font-mono ${t.cls}">${t.val}</p>
      <p class="text-[10px] font-mono uppercase tracking-widest text-muted mt-1">${t.label}</p>
    </div>`).join('');

  $('content-area').innerHTML = `
    <div class="space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">${cards}</div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-5">${tiles}</div>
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

// ── Platform views ───────────────────────────────────────

const CTL = 'bg-bg border border-border px-3 py-2 text-xs font-mono uppercase text-white focus:outline-none focus:border-accent cursor-pointer';

const getFilters = p => filters[p] ??= { difficulty: 'all', status: 'all', sort: 'newest', search: '' };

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
  const total = tasks.filter(t => t.platform === platform).length;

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
              <p class="text-[10px] font-mono uppercase tracking-widest text-muted" id="task-count">${total} problems</p>
            </div>
          </div>
          <div class="flex gap-2 flex-wrap">
            <select id="filter-difficulty" class="${CTL}">
              <option value="all">All difficulties</option>
              ${cfg.difficultyOptions.map(d => `<option value="${escHtml(d)}">${escHtml(d)}</option>`).join('')}
            </select>
            <select id="filter-status" class="${CTL}">
              <option value="all">All statuses</option>
              <option value="done">Done</option>
              <option value="in-progress">In progress</option>
              <option value="pending">Pending</option>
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
            <tbody id="tasks-table-body">${renderTaskRows(getVisibleTasks(platform), platform)}</tbody>
          </table>
        </div>
      </div>
    </div>`;

  // Restore control values from state, then bind.
  $('filter-difficulty').value = f.difficulty;
  $('filter-status').value = f.status;
  $('sort-tasks').value = f.sort;
  $('search-tasks').value = f.search;

  $('filter-difficulty').addEventListener('change', e => { f.difficulty = e.target.value; applyFilters(platform); });
  $('filter-status').addEventListener('change', e => { f.status = e.target.value; applyFilters(platform); });
  $('sort-tasks').addEventListener('change', e => { f.sort = e.target.value; applyFilters(platform); });
  $('search-tasks').addEventListener('input', e => { f.search = e.target.value.trim(); applyFilters(platform); });

  refreshIcons();
}

function applyFilters(platform) {
  const visible = getVisibleTasks(platform);
  $('tasks-table-body').innerHTML = renderTaskRows(visible, platform);
  $('task-count').textContent = `${visible.length} problem${visible.length !== 1 ? 's' : ''}`;
  refreshIcons();
}

function renderTaskRows(list, platform) {
  if (list.length === 0) {
    return `<tr><td colspan="6" class="px-6 py-14 text-center">
      <div class="flex flex-col items-center gap-3 text-muted">
        <i data-lucide="inbox" class="w-8 h-8"></i>
        <p class="text-xs font-mono uppercase tracking-widest">No tasks match</p>
      </div></td></tr>`;
  }
  return list.map((task, i) => {
    const diffClass = getDifficultyClass(task.difficulty, platform);
    const statusMeta = { pending: 'Pending', 'in-progress': 'In Progress', done: 'Done' };
    const statusMenu = Object.entries(statusMeta).map(([value, label]) => `
      <button type="button" role="menuitem" data-action="set-status"
              data-id="${escHtml(task.id)}" data-status="${value}"
              class="status-option status-${value}${value === task.status ? ' is-current' : ''}">
        <span class="status-dot"></span>${label}
      </button>`).join('');
    return `
      <tr class="task-row">
        <td class="px-5 py-3.5 text-muted font-mono text-xs">${i + 1}</td>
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
          <div class="status-dropdown">
            <button type="button" data-action="toggle-status-menu"
                    class="status-pill status-${task.status}"
                    aria-haspopup="menu" aria-expanded="false">
              <span class="status-dot"></span>${statusMeta[task.status]}
              <i data-lucide="chevron-down" class="status-chevron"></i>
            </button>
            <div class="status-menu" role="menu">${statusMenu}</div>
          </div>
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
  else if (currentTab in PLATFORM_CONFIG) applyFilters(currentTab); // keeps filters + controls
}

function setTaskStatus(id, status) {
  if (!STATUSES.includes(status)) return;
  const task = tasks.find(t => t.id === id);
  if (!task || task.status === status) return;
  task.status = status;
  persist(tasks);
  updateTotalSolved();
  rerenderCurrentTab();
}

function closeStatusMenus() {
  document.querySelectorAll('.status-dropdown.open').forEach(d => {
    d.classList.remove('open');
    d.querySelector('[data-action="toggle-status-menu"]')?.setAttribute('aria-expanded', 'false');
  });
}

function toggleStatusMenu(btn) {
  const dropdown = btn.closest('.status-dropdown');
  const isOpen = dropdown.classList.contains('open');
  closeStatusMenus();
  if (isOpen) return;
  dropdown.classList.add('open');
  btn.setAttribute('aria-expanded', 'true');

  const menu = dropdown.querySelector('.status-menu');
  const rect = btn.getBoundingClientRect();
  const left = Math.min(rect.left, window.innerWidth - menu.offsetWidth - 8);
  menu.style.top = `${rect.bottom + 4}px`;
  menu.style.left = `${Math.max(8, left)}px`;

  dropdown.querySelector('.status-option')?.focus();
}

function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  persist(tasks);
  updateTotalSolved();
  rerenderCurrentTab();
}

function addTask(data) {
  tasks.push({
    id: generateId(),
    platform: data.platform,
    title: data.title.trim(),
    link: data.link.trim(),
    difficulty: data.difficulty,
    tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
    status: 'pending',
    dateAdded: new Date().toISOString().slice(0, 10),
  });
  persist(tasks);
  updateTotalSolved();
  // Reset filters so the new task is actually visible.
  filters[data.platform] = { difficulty: 'all', status: 'all', sort: 'newest', search: '' };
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
  else if (tab === 'faq') renderFAQ();
  else if (isPlatform) renderPlatformTasks(tab);
}

function setCurrentDate() {
  const el = $('current-date');
  if (el) el.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
}

function initApp() {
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
    else if (btn.dataset.action === 'toggle-status-menu') toggleStatusMenu(btn);
    else if (btn.dataset.action === 'set-status') {
      closeStatusMenus();
      setTaskStatus(btn.dataset.id, btn.dataset.status);
    }
  });

  // Close any open status menu when clicking outside of one.
  document.addEventListener('click', e => {
    if (!e.target.closest('.status-dropdown')) closeStatusMenus();
  });
  window.addEventListener('scroll', closeStatusMenus, true);
  window.addEventListener('resize', closeStatusMenus);

  // Modal wiring.
  const modal = $('task-modal');
  modal.setAttribute('aria-hidden', 'true');
  $('close-modal').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeStatusMenus();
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
    tasks = loadTasks();
    updateTotalSolved();
    navigateTo(currentTab);
  });

  navigateTo('dashboard');
}

// Module scripts are deferred, but guard anyway.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
