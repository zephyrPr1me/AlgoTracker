/**
 * Competitive Programming Tracker — Main Application
 *
 * Key responsibilities:
 *  • CRUD operations on tasks (localStorage-backed)
 *  • Navigation & tab rendering
 *  • Chart.js visualisations
 *  • Add-task modal with per-platform difficulty dropdowns
 *  • Filter + sort on platform views
 *  • FAQ accordion
 */

'use strict';

// ═══════════════════════════════════════════════════════
// SAMPLE DATA
// ═══════════════════════════════════════════════════════
const DEFAULT_TASKS = [

    // ════════════════════════════════════════════════════
    // LEETCODE  (30 problems)
    // Pattern coverage: Arrays, Hash Tables, Two Pointers,
    // Sliding Window, Binary Search, Linked Lists, Trees,
    // Graphs, Dynamic Programming, Backtracking, Stack/Queue
    // ════════════════════════════════════════════════════

    // ── Arrays & Hash Tables ──
    { id: 'lc-1',  platform: 'leetcode', title: 'Two Sum',                              link: 'https://leetcode.com/problems/two-sum/',                                            difficulty: 'Easy',   tags: ['Array','Hash Table'],                        status: 'done',        dateAdded: '2024-01-10' },
    { id: 'lc-2',  platform: 'leetcode', title: 'Best Time to Buy and Sell Stock',      link: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',                   difficulty: 'Easy',   tags: ['Array','Dynamic Programming'],               status: 'done',        dateAdded: '2024-01-11' },
    { id: 'lc-3',  platform: 'leetcode', title: 'Contains Duplicate',                   link: 'https://leetcode.com/problems/contains-duplicate/',                                 difficulty: 'Easy',   tags: ['Array','Hash Table','Sorting'],               status: 'done',        dateAdded: '2024-01-12' },
    { id: 'lc-4',  platform: 'leetcode', title: 'Product of Array Except Self',         link: 'https://leetcode.com/problems/product-of-array-except-self/',                      difficulty: 'Medium', tags: ['Array','Prefix Sum'],                        status: 'done',        dateAdded: '2024-01-13' },
    { id: 'lc-5',  platform: 'leetcode', title: 'Maximum Subarray',                     link: 'https://leetcode.com/problems/maximum-subarray/',                                   difficulty: 'Medium', tags: ['Array','Dynamic Programming','Divide and Conquer'], status: 'done', dateAdded: '2024-01-14' },
    { id: 'lc-6',  platform: 'leetcode', title: 'Group Anagrams',                       link: 'https://leetcode.com/problems/group-anagrams/',                                     difficulty: 'Medium', tags: ['String','Hash Table','Sorting'],              status: 'done',        dateAdded: '2024-01-15' },
    { id: 'lc-7',  platform: 'leetcode', title: 'Top K Frequent Elements',              link: 'https://leetcode.com/problems/top-k-frequent-elements/',                            difficulty: 'Medium', tags: ['Array','Hash Table','Heap','Bucket Sort'],    status: 'in-progress', dateAdded: '2024-01-16' },

    // ── Two Pointers ──
    { id: 'lc-8',  platform: 'leetcode', title: 'Valid Palindrome',                     link: 'https://leetcode.com/problems/valid-palindrome/',                                   difficulty: 'Easy',   tags: ['String','Two Pointers'],                     status: 'done',        dateAdded: '2024-01-17' },
    { id: 'lc-9',  platform: 'leetcode', title: '3Sum',                                 link: 'https://leetcode.com/problems/3sum/',                                               difficulty: 'Medium', tags: ['Array','Two Pointers','Sorting'],             status: 'in-progress', dateAdded: '2024-01-18' },
    { id: 'lc-10', platform: 'leetcode', title: 'Container With Most Water',            link: 'https://leetcode.com/problems/container-with-most-water/',                         difficulty: 'Medium', tags: ['Array','Two Pointers','Greedy'],              status: 'in-progress', dateAdded: '2024-01-19' },

    // ── Sliding Window ──
    { id: 'lc-11', platform: 'leetcode', title: 'Longest Substring Without Repeating Characters', link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', difficulty: 'Medium', tags: ['String','Sliding Window','Hash Table'],  status: 'done',        dateAdded: '2024-01-20' },
    { id: 'lc-12', platform: 'leetcode', title: 'Minimum Window Substring',             link: 'https://leetcode.com/problems/minimum-window-substring/',                           difficulty: 'Hard',   tags: ['String','Sliding Window','Hash Table'],       status: 'pending',     dateAdded: '2024-01-21' },
    { id: 'lc-13', platform: 'leetcode', title: 'Longest Repeating Character Replacement', link: 'https://leetcode.com/problems/longest-repeating-character-replacement/',        difficulty: 'Medium', tags: ['String','Sliding Window'],                   status: 'pending',     dateAdded: '2024-01-22' },

    // ── Binary Search ──
    { id: 'lc-14', platform: 'leetcode', title: 'Binary Search',                        link: 'https://leetcode.com/problems/binary-search/',                                      difficulty: 'Easy',   tags: ['Array','Binary Search'],                     status: 'done',        dateAdded: '2024-01-23' },
    { id: 'lc-15', platform: 'leetcode', title: 'Find Minimum in Rotated Sorted Array', link: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',              difficulty: 'Medium', tags: ['Array','Binary Search'],                     status: 'done',        dateAdded: '2024-01-24' },
    { id: 'lc-16', platform: 'leetcode', title: 'Search in Rotated Sorted Array',       link: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',                    difficulty: 'Medium', tags: ['Array','Binary Search'],                     status: 'pending',     dateAdded: '2024-01-25' },

    // ── Linked Lists ──
    { id: 'lc-17', platform: 'leetcode', title: 'Reverse Linked List',                  link: 'https://leetcode.com/problems/reverse-linked-list/',                                difficulty: 'Easy',   tags: ['Linked List','Recursion'],                   status: 'done',        dateAdded: '2024-01-26' },
    { id: 'lc-18', platform: 'leetcode', title: 'Merge Two Sorted Lists',               link: 'https://leetcode.com/problems/merge-two-sorted-lists/',                             difficulty: 'Easy',   tags: ['Linked List','Recursion'],                   status: 'done',        dateAdded: '2024-01-27' },
    { id: 'lc-19', platform: 'leetcode', title: 'Reorder List',                         link: 'https://leetcode.com/problems/reorder-list/',                                       difficulty: 'Medium', tags: ['Linked List','Two Pointers','Stack'],         status: 'in-progress', dateAdded: '2024-01-28' },
    { id: 'lc-20', platform: 'leetcode', title: 'Detect Cycle in Linked List',          link: 'https://leetcode.com/problems/linked-list-cycle/',                                  difficulty: 'Easy',   tags: ['Linked List','Hash Table','Two Pointers'],    status: 'done',        dateAdded: '2024-01-29' },

    // ── Trees ──
    { id: 'lc-21', platform: 'leetcode', title: 'Invert Binary Tree',                   link: 'https://leetcode.com/problems/invert-binary-tree/',                                 difficulty: 'Easy',   tags: ['Tree','DFS','BFS'],                          status: 'done',        dateAdded: '2024-02-01' },
    { id: 'lc-22', platform: 'leetcode', title: 'Maximum Depth of Binary Tree',         link: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',                      difficulty: 'Easy',   tags: ['Tree','DFS','BFS','Recursion'],               status: 'done',        dateAdded: '2024-02-02' },
    { id: 'lc-23', platform: 'leetcode', title: 'Lowest Common Ancestor of BST',        link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',    difficulty: 'Medium', tags: ['Tree','DFS','BST'],                          status: 'in-progress', dateAdded: '2024-02-03' },
    { id: 'lc-24', platform: 'leetcode', title: 'Binary Tree Level Order Traversal',    link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',                  difficulty: 'Medium', tags: ['Tree','BFS'],                                status: 'pending',     dateAdded: '2024-02-04' },
    { id: 'lc-25', platform: 'leetcode', title: 'Validate Binary Search Tree',          link: 'https://leetcode.com/problems/validate-binary-search-tree/',                        difficulty: 'Medium', tags: ['Tree','DFS','BST'],                          status: 'pending',     dateAdded: '2024-02-05' },

    // ── Dynamic Programming ──
    { id: 'lc-26', platform: 'leetcode', title: 'Climbing Stairs',                      link: 'https://leetcode.com/problems/climbing-stairs/',                                    difficulty: 'Easy',   tags: ['Dynamic Programming','Math','Memoization'],  status: 'done',        dateAdded: '2024-02-06' },
    { id: 'lc-27', platform: 'leetcode', title: 'Coin Change',                          link: 'https://leetcode.com/problems/coin-change/',                                        difficulty: 'Medium', tags: ['Dynamic Programming','BFS'],                 status: 'in-progress', dateAdded: '2024-02-07' },
    { id: 'lc-28', platform: 'leetcode', title: 'Longest Increasing Subsequence',       link: 'https://leetcode.com/problems/longest-increasing-subsequence/',                     difficulty: 'Medium', tags: ['Dynamic Programming','Binary Search'],        status: 'pending',     dateAdded: '2024-02-08' },

    // ── Graph ──
    { id: 'lc-29', platform: 'leetcode', title: 'Number of Islands',                    link: 'https://leetcode.com/problems/number-of-islands/',                                  difficulty: 'Medium', tags: ['Graph','DFS','BFS','Union Find'],             status: 'in-progress', dateAdded: '2024-02-09' },
    { id: 'lc-30', platform: 'leetcode', title: 'Clone Graph',                          link: 'https://leetcode.com/problems/clone-graph/',                                        difficulty: 'Medium', tags: ['Graph','DFS','BFS','Hash Table'],             status: 'pending',     dateAdded: '2024-02-10' },

    // ════════════════════════════════════════════════════
    // CODEWARS  (20 katas, 8 kyu → 4 kyu)
    // ════════════════════════════════════════════════════

    // ── 8 kyu ──
    { id: 'cw-1',  platform: 'codewars', title: 'Even or Odd',                          link: 'https://www.codewars.com/kata/53da3dbb4a5168369a0000fe',                           difficulty: '8 kyu',  tags: ['Fundamentals','Math'],                       status: 'done',        dateAdded: '2024-01-10' },
    { id: 'cw-2',  platform: 'codewars', title: 'Sum of Positive',                      link: 'https://www.codewars.com/kata/5715eaedb436cf5606000381',                           difficulty: '8 kyu',  tags: ['Fundamentals','Arrays'],                     status: 'done',        dateAdded: '2024-01-11' },
    { id: 'cw-3',  platform: 'codewars', title: 'Counting sheep...',                    link: 'https://www.codewars.com/kata/54edbc7200b811e956000556',                           difficulty: '8 kyu',  tags: ['Fundamentals','Arrays'],                     status: 'done',        dateAdded: '2024-01-12' },
    { id: 'cw-4',  platform: 'codewars', title: 'Reversed Strings',                     link: 'https://www.codewars.com/kata/5168bb5dfe9a00b126000018',                           difficulty: '8 kyu',  tags: ['Fundamentals','Strings'],                    status: 'done',        dateAdded: '2024-01-13' },
    { id: 'cw-5',  platform: 'codewars', title: 'Convert a Number to a String!',        link: 'https://www.codewars.com/kata/5265326f5fda8eb1160004c8',                           difficulty: '8 kyu',  tags: ['Fundamentals','Type Casting'],               status: 'done',        dateAdded: '2024-01-14' },

    // ── 7 kyu ──
    { id: 'cw-6',  platform: 'codewars', title: 'Isograms',                             link: 'https://www.codewars.com/kata/54ba84be607a92aa900000f1',                           difficulty: '7 kyu',  tags: ['Strings','Algorithms'],                      status: 'done',        dateAdded: '2024-01-15' },
    { id: 'cw-7',  platform: 'codewars', title: 'You only need one - Beginner',         link: 'https://www.codewars.com/kata/57cc975ed542d3148f00015b',                           difficulty: '7 kyu',  tags: ['Fundamentals','Arrays'],                     status: 'done',        dateAdded: '2024-01-16' },
    { id: 'cw-8',  platform: 'codewars', title: 'Disemvowel Trolls',                    link: 'https://www.codewars.com/kata/52fba66badcd10859f00097e',                           difficulty: '7 kyu',  tags: ['Strings','Fundamentals'],                    status: 'done',        dateAdded: '2024-01-17' },
    { id: 'cw-9',  platform: 'codewars', title: 'Highest and Lowest',                   link: 'https://www.codewars.com/kata/554b4ac871d6813a03000035',                           difficulty: '7 kyu',  tags: ['Fundamentals','Strings'],                    status: 'in-progress', dateAdded: '2024-01-18' },
    { id: 'cw-10', platform: 'codewars', title: 'Sum of two lowest positive integers',  link: 'https://www.codewars.com/kata/558fc85d8fd1938afb000014',                           difficulty: '7 kyu',  tags: ['Fundamentals','Sorting','Arrays'],            status: 'in-progress', dateAdded: '2024-01-19' },

    // ── 6 kyu ──
    { id: 'cw-11', platform: 'codewars', title: 'Stop gninnipS My sdroW!',              link: 'https://www.codewars.com/kata/5264d2b162488dc400000001',                           difficulty: '6 kyu',  tags: ['Strings','Algorithms'],                      status: 'done',        dateAdded: '2024-01-20' },
    { id: 'cw-12', platform: 'codewars', title: 'Persistent Bugger',                    link: 'https://www.codewars.com/kata/55bf01e5a717a0d57e0000ec',                           difficulty: '6 kyu',  tags: ['Math','Algorithms'],                         status: 'in-progress', dateAdded: '2024-01-21' },
    { id: 'cw-13', platform: 'codewars', title: 'Find the unique number',               link: 'https://www.codewars.com/kata/585d7d5adb20cf33cb000235',                           difficulty: '6 kyu',  tags: ['Arrays','Algorithms'],                       status: 'pending',     dateAdded: '2024-01-22' },
    { id: 'cw-14', platform: 'codewars', title: 'Which are in?',                        link: 'https://www.codewars.com/kata/550554fd08b86f84fe000a58',                           difficulty: '6 kyu',  tags: ['Strings','Arrays','Algorithms'],              status: 'pending',     dateAdded: '2024-01-23' },
    { id: 'cw-15', platform: 'codewars', title: 'Count characters in your string',      link: 'https://www.codewars.com/kata/52efefcbcdf57161d4000091',                           difficulty: '6 kyu',  tags: ['Strings','Algorithms','Hash Tables'],         status: 'pending',     dateAdded: '2024-01-24' },

    // ── 5 kyu ──
    { id: 'cw-16', platform: 'codewars', title: 'Moving Zeros To The End',              link: 'https://www.codewars.com/kata/52597aa56021e91c93000cb0',                           difficulty: '5 kyu',  tags: ['Arrays','Algorithms'],                       status: 'pending',     dateAdded: '2024-01-25' },
    { id: 'cw-17', platform: 'codewars', title: 'Pete, the baker',                      link: 'https://www.codewars.com/kata/525c65e51bf619685c000059',                           difficulty: '5 kyu',  tags: ['Fundamentals','Hash Tables'],                status: 'pending',     dateAdded: '2024-01-26' },

    // ── 4 kyu ──
    { id: 'cw-18', platform: 'codewars', title: 'Highest Scoring Word',                 link: 'https://www.codewars.com/kata/57eb8fcdf670e99d9b000272',                           difficulty: '5 kyu',  tags: ['Strings','Algorithms'],                      status: 'pending',     dateAdded: '2024-01-27' },
    { id: 'cw-19', platform: 'codewars', title: 'Valid Braces',                         link: 'https://www.codewars.com/kata/5277c8a221e209d3f6000b56',                           difficulty: '4 kyu',  tags: ['Strings','Algorithms','Data Structures'],     status: 'pending',     dateAdded: '2024-01-28' },
    { id: 'cw-20', platform: 'codewars', title: 'Sum of Intervals',                     link: 'https://www.codewars.com/kata/52b7ed099cdc285c300001cd',                           difficulty: '4 kyu',  tags: ['Arrays','Algorithms','Intervals'],            status: 'pending',     dateAdded: '2024-01-29' },

    // ════════════════════════════════════════════════════
    // CODEFORCES  (20 problems, 800 → 1500)
    // ════════════════════════════════════════════════════

    // ── 800 ──
    { id: 'cf-1',  platform: 'codeforces', title: 'Way Too Long Words',                 link: 'https://codeforces.com/problemset/problem/71/A',                                    difficulty: '800',    tags: ['implementation','strings'],                  status: 'done',        dateAdded: '2024-01-10' },
    { id: 'cf-2',  platform: 'codeforces', title: 'Theatre Square',                     link: 'https://codeforces.com/problemset/problem/1/A',                                     difficulty: '800',    tags: ['math'],                                      status: 'done',        dateAdded: '2024-01-11' },
    { id: 'cf-3',  platform: 'codeforces', title: 'Team',                               link: 'https://codeforces.com/problemset/problem/231/A',                                   difficulty: '800',    tags: ['implementation','brute force'],               status: 'done',        dateAdded: '2024-01-12' },
    { id: 'cf-4',  platform: 'codeforces', title: 'Next Round',                         link: 'https://codeforces.com/problemset/problem/158/A',                                   difficulty: '800',    tags: ['implementation'],                            status: 'done',        dateAdded: '2024-01-13' },
    { id: 'cf-5',  platform: 'codeforces', title: 'Domino piling',                      link: 'https://codeforces.com/problemset/problem/50/A',                                    difficulty: '800',    tags: ['math','greedy'],                             status: 'done',        dateAdded: '2024-01-14' },

    // ── 900 ──
    { id: 'cf-6',  platform: 'codeforces', title: 'String Task',                        link: 'https://codeforces.com/problemset/problem/118/A',                                   difficulty: '900',    tags: ['implementation','strings'],                  status: 'done',        dateAdded: '2024-01-15' },
    { id: 'cf-7',  platform: 'codeforces', title: 'Lucky Division',                     link: 'https://codeforces.com/problemset/problem/121/A',                                   difficulty: '900',    tags: ['math'],                                      status: 'done',        dateAdded: '2024-01-16' },
    { id: 'cf-8',  platform: 'codeforces', title: 'Stones on the Table',                link: 'https://codeforces.com/problemset/problem/266/A',                                   difficulty: '900',    tags: ['implementation'],                            status: 'in-progress', dateAdded: '2024-01-17' },

    // ── 1000 ──
    { id: 'cf-9',  platform: 'codeforces', title: 'Petya and Strings',                  link: 'https://codeforces.com/problemset/problem/112/A',                                   difficulty: '1000',   tags: ['implementation','strings'],                  status: 'in-progress', dateAdded: '2024-01-18' },
    { id: 'cf-10', platform: 'codeforces', title: 'Beautiful Matrix',                   link: 'https://codeforces.com/problemset/problem/263/A',                                   difficulty: '1000',   tags: ['implementation'],                            status: 'in-progress', dateAdded: '2024-01-19' },
    { id: 'cf-11', platform: 'codeforces', title: 'Spreadsheets',                       link: 'https://codeforces.com/problemset/problem/1/B',                                     difficulty: '1000',   tags: ['implementation','math','strings'],            status: 'pending',     dateAdded: '2024-01-20' },

    // ── 1100 ──
    { id: 'cf-12', platform: 'codeforces', title: 'Helpful Maths',                      link: 'https://codeforces.com/problemset/problem/339/A',                                   difficulty: '1100',   tags: ['greedy','implementation','sorting','strings'],status: 'pending',     dateAdded: '2024-01-21' },
    { id: 'cf-13', platform: 'codeforces', title: 'Queue at the School',                link: 'https://codeforces.com/problemset/problem/266/B',                                   difficulty: '1100',   tags: ['implementation','strings'],                  status: 'pending',     dateAdded: '2024-01-22' },

    // ── 1200 ──
    { id: 'cf-14', platform: 'codeforces', title: 'Anton and Danik',                    link: 'https://codeforces.com/problemset/problem/734/A',                                   difficulty: '1200',   tags: ['implementation'],                            status: 'pending',     dateAdded: '2024-01-23' },
    { id: 'cf-15', platform: 'codeforces', title: 'Bear and Big Brother',               link: 'https://codeforces.com/problemset/problem/791/A',                                   difficulty: '1200',   tags: ['math'],                                      status: 'pending',     dateAdded: '2024-01-24' },

    // ── 1300 ──
    { id: 'cf-16', platform: 'codeforces', title: 'Ilya and Diplomas',                  link: 'https://codeforces.com/problemset/problem/269/B',                                   difficulty: '1300',   tags: ['greedy','math'],                             status: 'pending',     dateAdded: '2024-01-25' },
    { id: 'cf-17', platform: 'codeforces', title: 'Bits',                               link: 'https://codeforces.com/problemset/problem/915/B',                                   difficulty: '1300',   tags: ['greedy','math','bitmasks'],                  status: 'pending',     dateAdded: '2024-01-26' },

    // ── 1400 ──
    { id: 'cf-18', platform: 'codeforces', title: 'Vasya and String',                   link: 'https://codeforces.com/problemset/problem/682/C',                                   difficulty: '1400',   tags: ['binary search','greedy','strings'],           status: 'pending',     dateAdded: '2024-01-27' },
    { id: 'cf-19', platform: 'codeforces', title: 'k-Rounding',                         link: 'https://codeforces.com/problemset/problem/858/A',                                   difficulty: '1400',   tags: ['math','number theory'],                      status: 'pending',     dateAdded: '2024-01-28' },

    // ── 1500 ──
    { id: 'cf-20', platform: 'codeforces', title: 'GCD Table',                          link: 'https://codeforces.com/problemset/problem/582/C',                                   difficulty: '1500',   tags: ['math','number theory','brute force'],         status: 'pending',     dateAdded: '2024-01-29' },
];

// ═══════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════
let currentTab = 'dashboard';

/** Map of Chart.js instances keyed by canvas id — prevents ghost-chart leaks. */
const chartInstances = {};

// ═══════════════════════════════════════════════════════
// LOCAL STORAGE
// ═══════════════════════════════════════════════════════
const STORAGE_KEY = 'cp-tracker-tasks-v3';

function loadTasks() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch {
        console.warn('Failed to parse stored tasks — resetting to defaults.');
    }
    saveTasks(DEFAULT_TASKS);
    return DEFAULT_TASKS;
}

function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
        console.error('LocalStorage write failed:', e);
    }
}

function generateId() {
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ═══════════════════════════════════════════════════════
// STATS HELPER
// ═══════════════════════════════════════════════════════
/**
 * Build per-platform statistics from the task array.
 * Uses string keys that match task.status values ('done', 'in-progress', 'pending').
 */
function buildStats(tasks) {
    const platforms = ['leetcode', 'codewars', 'codeforces'];
    const stats = {};
    platforms.forEach(p => {
        stats[p] = { total: 0, done: 0, 'in-progress': 0, pending: 0 };
    });
    tasks.forEach(task => {
        const p = stats[task.platform];
        if (!p) return;
        p.total++;
        if (task.status in p) p[task.status]++;
    });
    return stats;
}

// ═══════════════════════════════════════════════════════
// CHART UTILITIES
// ═══════════════════════════════════════════════════════
function destroyChart(canvasId) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
        delete chartInstances[canvasId];
    }
}

function createChart(canvasId, config) {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    chartInstances[canvasId] = new Chart(ctx.getContext('2d'), config);
}

// ═══════════════════════════════════════════════════════
// LUCIDE ICONS REFRESH
// ═══════════════════════════════════════════════════════
function refreshIcons() {
    // Small timeout lets the DOM settle after innerHTML writes
    setTimeout(() => lucide.createIcons(), 60);
}

// ═══════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════
function updateNavActiveState(tabName) {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
}

function setPageTitle(tab) {
    const titles = {
        dashboard: 'Dashboard',
        leetcode:  'LeetCode',
        codewars:  'Codewars',
        codeforces: 'CodeForces',
        faq: 'FAQ & Guide',
    };
    document.getElementById('page-title').textContent = titles[tab] ?? tab;
}

// ═══════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════
function renderDashboard() {
    const tasks = loadTasks();
    const stats = buildStats(tasks);
    const totalSolved    = stats.leetcode.done + stats.codewars.done + stats.codeforces.done;
    const totalInProgress= stats.leetcode['in-progress'] + stats.codewars['in-progress'] + stats.codeforces['in-progress'];
    const totalPending   = stats.leetcode.pending + stats.codewars.pending + stats.codeforces.pending;

    const platformCards = [
        { key: 'leetcode',   label: 'LeetCode',   icon: 'code-2',  cls: 'card-gradient-leetcode',   textColor: 'text-leetcode'   },
        { key: 'codewars',   label: 'Codewars',   icon: 'sword',   cls: 'card-gradient-codewars',   textColor: 'text-codewars'   },
        { key: 'codeforces', label: 'CodeForces', icon: 'trophy',  cls: 'card-gradient-codeforces', textColor: 'text-codeforces' },
    ];

    const platformCardHTML = platformCards.map(({ key, label, icon, cls, textColor }) => {
        const s = stats[key];
        const pct = s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;
        return `
        <div class="${cls} rounded-2xl p-5">
            <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-semibold ${textColor}">${label}</span>
                <i data-lucide="${icon}" class="w-5 h-5 ${textColor} opacity-80"></i>
            </div>
            <p class="text-3xl font-bold mb-1">${s.done}<span class="text-base text-gray-500 font-normal"> / ${s.total}</span></p>
            <p class="text-xs text-gray-500 mb-3">problems solved</p>
            <div class="progress-bar-track">
                <div class="progress-bar-fill bg-gradient-to-r ${
                    key === 'leetcode'   ? 'from-amber-500 to-orange-400' :
                    key === 'codewars'   ? 'from-red-700 to-red-500' :
                                          'from-blue-600 to-blue-400'
                }" style="width:${pct}%"></div>
            </div>
            <div class="flex justify-between mt-2 text-xs text-gray-500">
                <span class="text-green-400">${s.done} done</span>
                <span class="text-yellow-400">${s['in-progress']} active</span>
                <span class="text-gray-500">${s.pending} pending</span>
            </div>
        </div>`;
    }).join('');

    document.getElementById('content-area').innerHTML = `
        <div class="space-y-6">
            <!-- Platform cards -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                ${platformCardHTML}
            </div>

            <!-- Summary row -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                ${[
                    { label:'Total Solved',   val: totalSolved,     color:'text-green-400',  icon:'check-circle-2' },
                    { label:'In Progress',    val: totalInProgress, color:'text-yellow-400', icon:'clock'          },
                    { label:'Pending',        val: totalPending,    color:'text-red-400',    icon:'circle-dashed'  },
                    { label:'All Tasks',      val: tasks.length,    color:'text-blue-400',   icon:'list'           },
                ].map(({ label, val, color, icon }) => `
                <div class="bg-dark-800 border border-dark-700 rounded-2xl p-5 flex flex-col items-center gap-2">
                    <i data-lucide="${icon}" class="w-5 h-5 ${color} opacity-80"></i>
                    <p class="text-3xl font-bold stat-num ${color}">${val}</p>
                    <p class="text-xs text-gray-500">${label}</p>
                </div>`).join('')}
            </div>

            <!-- Charts -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div class="bg-dark-800 border border-dark-700 rounded-2xl p-5">
                    <h3 class="text-sm font-semibold text-gray-300 mb-4">Overall Progress</h3>
                    <div class="chart-container"><canvas id="chart-progress"></canvas></div>
                </div>
                <div class="bg-dark-800 border border-dark-700 rounded-2xl p-5">
                    <h3 class="text-sm font-semibold text-gray-300 mb-4">Platform Distribution</h3>
                    <div class="chart-container"><canvas id="chart-platform"></canvas></div>
                </div>
            </div>
        </div>
    `;

    refreshIcons();

    // Charts must wait for canvas elements to be in the DOM
    setTimeout(() => initCharts(stats), 80);
}

function initCharts(stats) {
    const chartDefaults = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { color: '#94a3b8', padding: 16, boxWidth: 12, font: { size: 12 } },
            },
            tooltip: {
                backgroundColor: '#1e293b',
                borderColor: '#334155',
                borderWidth: 1,
                titleColor: '#f1f5f9',
                bodyColor: '#94a3b8',
            },
        },
    };

    // Doughnut — overall progress
    createChart('chart-progress', {
        type: 'doughnut',
        data: {
            labels: ['Done', 'In Progress', 'Pending'],
            datasets: [{
                data: [
                    stats.leetcode.done + stats.codewars.done + stats.codeforces.done,
                    stats.leetcode['in-progress'] + stats.codewars['in-progress'] + stats.codeforces['in-progress'],
                    stats.leetcode.pending + stats.codewars.pending + stats.codeforces.pending,
                ],
                backgroundColor: ['rgba(34,197,94,0.75)', 'rgba(251,191,36,0.75)', 'rgba(239,68,68,0.75)'],
                hoverBackgroundColor: ['rgba(34,197,94,0.95)', 'rgba(251,191,36,0.95)', 'rgba(239,68,68,0.95)'],
                borderColor: '#0f172a',
                borderWidth: 2,
                hoverOffset: 6,
            }],
        },
        options: { ...chartDefaults, cutout: '65%' },
    });

    // Grouped bar — per platform
    createChart('chart-platform', {
        type: 'bar',
        data: {
            labels: ['LeetCode', 'Codewars', 'CodeForces'],
            datasets: [
                { label: 'Done',        data: [stats.leetcode.done, stats.codewars.done, stats.codeforces.done],                                                                               backgroundColor: 'rgba(34,197,94,0.75)',  borderRadius: 6, borderSkipped: false },
                { label: 'In Progress', data: [stats.leetcode['in-progress'], stats.codewars['in-progress'], stats.codeforces['in-progress']],                                                 backgroundColor: 'rgba(251,191,36,0.75)', borderRadius: 6, borderSkipped: false },
                { label: 'Pending',     data: [stats.leetcode.pending, stats.codewars.pending, stats.codeforces.pending],                                                                      backgroundColor: 'rgba(239,68,68,0.60)',  borderRadius: 6, borderSkipped: false },
            ],
        },
        options: {
            ...chartDefaults,
            scales: {
                y: { beginAtZero: true, ticks: { color: '#64748b', stepSize: 1 }, grid: { color: '#1e293b' } },
                x: { ticks: { color: '#64748b' }, grid: { display: false } },
            },
        },
    });
}

// ═══════════════════════════════════════════════════════
// PLATFORM VIEWS
// ═══════════════════════════════════════════════════════
const PLATFORM_CONFIG = {
    leetcode: {
        label: 'LeetCode', icon: 'code-2', textColor: 'text-leetcode',
        gradientCls: 'card-gradient-leetcode',
        difficultyOptions: ['Easy', 'Medium', 'Hard'],
    },
    codewars: {
        label: 'Codewars', icon: 'sword', textColor: 'text-codewars',
        gradientCls: 'card-gradient-codewars',
        difficultyOptions: ['8 kyu','7 kyu','6 kyu','5 kyu','4 kyu','3 kyu','2 kyu','1 kyu'],
    },
    codeforces: {
        label: 'CodeForces', icon: 'trophy', textColor: 'text-codeforces',
        gradientCls: 'card-gradient-codeforces',
        difficultyOptions: ['800','900','1000','1100','1200','1300','1400','1500','1600','1700','1800','1900','2000','2100','2200','2300+'],
    },
};

function renderPlatformTasks(platform) {
    const cfg = PLATFORM_CONFIG[platform];
    const allTasks = loadTasks();
    const platformTasks = allTasks.filter(t => t.platform === platform);

    document.getElementById('content-area').innerHTML = `
        <div class="space-y-5">
            <!-- Header bar -->
            <div class="${cfg.gradientCls} rounded-2xl p-5">
                <div class="flex flex-wrap gap-4 items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-dark-900/50 flex items-center justify-center">
                            <i data-lucide="${cfg.icon}" class="w-5 h-5 ${cfg.textColor}"></i>
                        </div>
                        <div>
                            <h3 class="text-lg font-semibold">${cfg.label}</h3>
                            <p class="text-xs text-gray-400" id="task-count">${platformTasks.length} problems</p>
                        </div>
                    </div>
                    <div class="flex gap-2 flex-wrap">
                        <select id="filter-difficulty"
                                class="bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-sm
                                       focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer">
                            <option value="all">All Difficulties</option>
                            ${cfg.difficultyOptions.map(d => `<option value="${d}">${d}</option>`).join('')}
                        </select>
                        <select id="filter-status"
                                class="bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-sm
                                       focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer">
                            <option value="all">All Statuses</option>
                            <option value="done">Done</option>
                            <option value="in-progress">In Progress</option>
                            <option value="pending">Pending</option>
                        </select>
                        <input type="text" id="search-tasks" placeholder="Search…"
                               class="bg-dark-900 border border-dark-700 rounded-xl px-3 py-2 text-sm
                                      focus:outline-none focus:border-indigo-500 transition-colors w-36"
                               autocomplete="off">
                    </div>
                </div>
            </div>

            <!-- Table -->
            <div class="bg-dark-800 border border-dark-700 rounded-2xl overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-sm">
                        <thead class="bg-dark-900 border-b border-dark-700">
                            <tr>
                                <th class="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-8">#</th>
                                <th class="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Problem</th>
                                <th class="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Difficulty</th>
                                <th class="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Tags</th>
                                <th class="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th class="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="tasks-table-body">
                            ${renderTaskRows(platformTasks, platform)}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    refreshIcons();

    // Filter / search listeners
    const filterDiff   = document.getElementById('filter-difficulty');
    const filterStatus = document.getElementById('filter-status');
    const searchInput  = document.getElementById('search-tasks');

    const applyFilters = () => filterAndRenderTasks(platform);
    filterDiff.addEventListener('change', applyFilters);
    filterStatus.addEventListener('change', applyFilters);
    searchInput.addEventListener('input', applyFilters);
}

function filterAndRenderTasks(platform) {
    const tasks = loadTasks();
    const diffVal   = document.getElementById('filter-difficulty').value;
    const statusVal = document.getElementById('filter-status').value;
    const searchVal = (document.getElementById('search-tasks').value ?? '').trim().toLowerCase();

    let filtered = tasks.filter(t => t.platform === platform);
    if (diffVal   !== 'all') filtered = filtered.filter(t => t.difficulty === diffVal);
    if (statusVal !== 'all') filtered = filtered.filter(t => t.status === statusVal);
    if (searchVal)           filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(searchVal) ||
        t.tags.some(tag => tag.toLowerCase().includes(searchVal))
    );

    document.getElementById('tasks-table-body').innerHTML = renderTaskRows(filtered, platform);
    document.getElementById('task-count').textContent = `${filtered.length} problem${filtered.length !== 1 ? 's' : ''}`;
    refreshIcons();
}

/** Build all <tr> HTML for a task array */
function renderTaskRows(tasks, platform) {
    if (tasks.length === 0) {
        return `
            <tr>
                <td colspan="6" class="px-6 py-14 text-center">
                    <div class="flex flex-col items-center gap-3 text-gray-600">
                        <i data-lucide="inbox" class="w-10 h-10"></i>
                        <p class="text-sm">No tasks found.</p>
                    </div>
                </td>
            </tr>`;
    }

    return tasks.map((task, index) => {
        const diffClass  = getDifficultyClass(task.difficulty, platform);
        const statusInfo = getStatusInfo(task.status);
        const nextStatus = getNextStatus(task.status);

        return `
        <tr class="task-row border-b border-dark-700/60 last:border-0">
            <td class="px-5 py-3.5 text-gray-600 text-xs">${index + 1}</td>
            <td class="px-5 py-3.5 max-w-xs">
                <a href="${escHtml(task.link)}" target="_blank" rel="noopener"
                   class="text-blue-400 hover:text-blue-300 transition-colors inline-flex items-center gap-1.5 font-medium">
                    <span class="truncate">${escHtml(task.title)}</span>
                    <i data-lucide="external-link" class="w-3 h-3 flex-shrink-0"></i>
                </a>
                <p class="text-xs text-gray-600 mt-0.5">${escHtml(task.dateAdded)}</p>
            </td>
            <td class="px-5 py-3.5">
                <span class="${diffClass} px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
                    ${escHtml(task.difficulty)}
                </span>
            </td>
            <td class="px-5 py-3.5 hidden md:table-cell">
                <div class="flex flex-wrap gap-1">
                    ${task.tags.map(tag => `<span class="tag-pill">${escHtml(tag)}</span>`).join('')}
                </div>
            </td>
            <td class="px-5 py-3.5">
                <span class="${statusInfo.cls} px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
                    ${statusInfo.label}
                </span>
            </td>
            <td class="px-5 py-3.5">
                <div class="flex items-center gap-1">
                    <button onclick="updateTaskStatus('${escHtml(task.id)}', '${nextStatus}')"
                            class="p-1.5 rounded-lg hover:bg-indigo-500/20 text-gray-500 hover:text-indigo-400 transition-colors"
                            title="Cycle status → ${nextStatus}">
                        <i data-lucide="refresh-cw" class="w-4 h-4"></i>
                    </button>
                    <button onclick="deleteTask('${escHtml(task.id)}')"
                            class="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                            title="Delete">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join('');
}

// ═══════════════════════════════════════════════════════
// BADGE HELPERS
// ═══════════════════════════════════════════════════════
function getDifficultyClass(difficulty, platform) {
    if (platform === 'leetcode') {
        if (difficulty === 'Easy')   return 'badge-easy';
        if (difficulty === 'Medium') return 'badge-medium';
        if (difficulty === 'Hard')   return 'badge-hard';
    }
    if (platform === 'codewars')   return 'badge-kyu';
    if (platform === 'codeforces') return 'badge-rating';
    return 'badge-medium';
}

function getStatusInfo(status) {
    if (status === 'done')        return { cls: 'badge-done',        label: '✓ Done'       };
    if (status === 'in-progress') return { cls: 'badge-in-progress', label: '⟳ In Progress' };
    return                               { cls: 'badge-pending',     label: '○ Pending'    };
}

function getNextStatus(current) {
    const cycle = ['pending', 'in-progress', 'done'];
    return cycle[(cycle.indexOf(current) + 1) % cycle.length];
}

// ═══════════════════════════════════════════════════════
// TASK CRUD
// ═══════════════════════════════════════════════════════
function updateTaskStatus(taskId, newStatus) {
    const tasks = loadTasks();
    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) return;
    tasks[idx].status = newStatus;
    saveTasks(tasks);
    updateTotalSolved();

    if (currentTab === 'dashboard') {
        renderDashboard();
    } else if (currentTab in PLATFORM_CONFIG) {
        renderPlatformTasks(currentTab);
    }
}

function deleteTask(taskId) {
    if (!confirm('Delete this task?')) return;
    const tasks = loadTasks().filter(t => t.id !== taskId);
    saveTasks(tasks);
    updateTotalSolved();

    if (currentTab === 'dashboard') {
        renderDashboard();
    } else if (currentTab in PLATFORM_CONFIG) {
        renderPlatformTasks(currentTab);
    }
}

function addTask(data) {
    const tasks = loadTasks();
    tasks.push({
        id:         generateId(),
        platform:   data.platform,
        title:      data.title.trim(),
        link:       data.link.trim(),
        difficulty: data.difficulty,
        tags:       data.tags.split(',').map(t => t.trim()).filter(Boolean),
        status:     'pending',
        dateAdded:  new Date().toISOString().slice(0, 10),
    });
    saveTasks(tasks);
    updateTotalSolved();
    renderPlatformTasks(data.platform);
}

// ═══════════════════════════════════════════════════════
// MODAL
// ═══════════════════════════════════════════════════════
function openModal(platform) {
    const cfg    = PLATFORM_CONFIG[platform];
    const modal  = document.getElementById('task-modal');
    const select = document.getElementById('task-difficulty');

    document.getElementById('task-platform').value = platform;
    document.getElementById('modal-heading').textContent = `Add ${cfg.label} Problem`;

    // Populate difficulty dropdown for the platform
    select.innerHTML = cfg.difficultyOptions
        .map(d => `<option value="${d}">${d}</option>`)
        .join('');

    // Clear previous errors and form values
    document.getElementById('task-form').reset();
    // Repopulate select after reset (reset clears it)
    select.innerHTML = cfg.difficultyOptions
        .map(d => `<option value="${d}">${d}</option>`)
        .join('');
    document.querySelectorAll('.form-error').forEach(el => el.classList.add('hidden'));

    modal.style.display = 'flex';
    requestAnimationFrame(() => modal.classList.add('modal-visible'));
}

function closeModal() {
    const modal = document.getElementById('task-modal');
    modal.classList.remove('modal-visible');
    setTimeout(() => { modal.style.display = 'none'; }, 280);
}

// ═══════════════════════════════════════════════════════
// FAQ
// ═══════════════════════════════════════════════════════
function renderFAQ() {
    const faqs = [
        {
            q: 'Why these three platforms?',
            a: '<strong>LeetCode</strong> is the industry standard for interview prep at top-tier companies. <strong>Codewars</strong> builds coding fluency through kata-based challenges. <strong>CodeForces</strong> develops speed and algorithmic thinking through rated contests.',
        },
        {
            q: 'What\'s the recommended progression?',
            a: 'Start with Easy / 800-rated problems to build fundamentals. Move to Medium / 1200–1500 for interview readiness. Tackle Hard / 1800+ to excel in competitive programming and elite interviews.',
        },
        {
            q: 'How often should I practice?',
            a: 'Aim for 1–2 problems daily rather than binge sessions. Consistency beats volume — understand the pattern behind each solution so you can apply it to new problems.',
        },
        {
            q: 'Which topics should I prioritize?',
            a: 'Arrays & Strings → Hash Tables → Two Pointers → Sliding Window → Binary Search → Trees & Graphs → Dynamic Programming → Backtracking. Fully internalize each category before advancing.',
        },
        {
            q: 'How do I measure real improvement?',
            a: 'Track solve time per problem, not just count. Revisit solved problems after two weeks — if you can re-solve from scratch without hints, it\'s truly in memory. Use the dashboard charts to spot weak platforms.',
        },
    ];

    const resources = [
        { icon: 'book-open', label: 'LeetCode Explore Cards',    href: 'https://leetcode.com/explore/'              },
        { icon: 'book-open', label: 'CP Algorithms Reference',   href: 'https://cp-algorithms.com/'                 },
        { icon: 'video',     label: 'NeetCode YouTube Channel',  href: 'https://www.youtube.com/c/NeetCode'         },
        { icon: 'code',      label: 'Codeforces EDU Section',    href: 'https://codeforces.com/edu/courses'         },
    ];

    document.getElementById('content-area').innerHTML = `
        <div class="max-w-3xl space-y-6">
            <div class="bg-gradient-to-r from-blue-600/15 to-purple-600/15 rounded-2xl p-7 border border-indigo-500/20">
                <h2 class="text-xl font-bold mb-2">Problem Selection Methodology</h2>
                <p class="text-gray-400 leading-relaxed text-sm">
                    This tracker helps you systematically prepare for technical interviews and competitive programming.
                    Problems are curated to cover patterns that recur across assessments at all levels.
                </p>
            </div>

            <div class="bg-dark-800 border border-dark-700 rounded-2xl divide-y divide-dark-700 overflow-hidden">
                ${faqs.map((faq, i) => `
                <div class="faq-item">
                    <button class="faq-question w-full flex justify-between items-center px-6 py-4 text-left gap-4"
                            aria-expanded="false" aria-controls="faq-answer-${i}">
                        <span class="font-medium text-sm">${faq.q}</span>
                        <i data-lucide="chevron-down" class="faq-chevron w-4 h-4 text-gray-500 flex-shrink-0"></i>
                    </button>
                    <div class="faq-answer px-6" id="faq-answer-${i}" role="region">
                        <p class="text-gray-400 text-sm pb-5 leading-relaxed">${faq.a}</p>
                    </div>
                </div>`).join('')}
            </div>

            <div class="bg-dark-800 border border-dark-700 rounded-2xl p-6">
                <h3 class="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Additional Resources</h3>
                <ul class="space-y-3">
                    ${resources.map(r => `
                    <li>
                        <a href="${r.href}" target="_blank" rel="noopener"
                           class="flex items-center gap-3 text-blue-400 hover:text-blue-300 transition-colors group text-sm">
                            <i data-lucide="${r.icon}" class="w-4 h-4 opacity-70 group-hover:opacity-100"></i>
                            ${r.label}
                            <i data-lucide="external-link" class="w-3 h-3 opacity-0 group-hover:opacity-60 ml-auto"></i>
                        </a>
                    </li>`).join('')}
                </ul>
            </div>
        </div>
    `;

    refreshIcons();

    setTimeout(() => {
        document.querySelectorAll('.faq-question').forEach(btn => {
            btn.addEventListener('click', () => {
                const answer   = btn.nextElementSibling;
                const chevron  = btn.querySelector('.faq-chevron');
                const isOpen   = answer.classList.contains('open');

                answer.classList.toggle('open', !isOpen);
                btn.setAttribute('aria-expanded', String(!isOpen));
                chevron.style.transform = isOpen ? '' : 'rotate(180deg)';
            });
        });
    }, 80);
}

// ═══════════════════════════════════════════════════════
// SIDEBAR TOTAL SOLVED
// ═══════════════════════════════════════════════════════
function updateTotalSolved() {
    const count = loadTasks().filter(t => t.status === 'done').length;
    const el = document.getElementById('total-solved');
    if (el) el.textContent = count;
}

// ═══════════════════════════════════════════════════════
// SECURITY HELPERS
// ═══════════════════════════════════════════════════════
function escHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ═══════════════════════════════════════════════════════
// FORM VALIDATION
// ═══════════════════════════════════════════════════════
function validateForm() {
    let valid = true;
    const title = document.getElementById('task-title');
    const link  = document.getElementById('task-link');
    const errors = document.querySelectorAll('.form-error');
    errors.forEach(e => e.classList.add('hidden'));

    if (!title.value.trim()) {
        title.nextElementSibling.classList.remove('hidden');
        valid = false;
    }

    try {
        new URL(link.value.trim());
    } catch {
        link.nextElementSibling.classList.remove('hidden');
        valid = false;
    }

    return valid;
}

// ═══════════════════════════════════════════════════════
// CURRENT DATE
// ═══════════════════════════════════════════════════════
function setCurrentDate() {
    const el = document.getElementById('current-date');
    if (!el) return;
    el.textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    });
}

// ═══════════════════════════════════════════════════════
// APP INIT
// ═══════════════════════════════════════════════════════
function navigateTo(tab) {
    currentTab = tab;
    updateNavActiveState(tab);
    setPageTitle(tab);

    const addBtn = document.getElementById('add-task-btn');
    if (tab in PLATFORM_CONFIG) {
        addBtn.classList.remove('hidden');
        addBtn.classList.add('flex');
        addBtn.onclick = () => openModal(tab);
    } else {
        addBtn.classList.add('hidden');
        addBtn.classList.remove('flex');
    }

    if (tab === 'dashboard')       renderDashboard();
    else if (tab === 'faq')        renderFAQ();
    else if (tab in PLATFORM_CONFIG) renderPlatformTasks(tab);
}

function initApp() {
    setCurrentDate();
    updateTotalSolved();

    // Nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => navigateTo(btn.dataset.tab));
    });

    // Modal close
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('task-modal').addEventListener('click', e => {
        if (e.target === document.getElementById('task-modal')) closeModal();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && document.getElementById('task-modal').classList.contains('modal-visible')) {
            closeModal();
        }
    });

    // Form submit
    document.getElementById('task-form').addEventListener('submit', e => {
        e.preventDefault();
        if (!validateForm()) return;

        addTask({
            platform:   document.getElementById('task-platform').value,
            title:      document.getElementById('task-title').value,
            link:       document.getElementById('task-link').value,
            difficulty: document.getElementById('task-difficulty').value,
            tags:       document.getElementById('task-tags').value,
        });
        closeModal();
    });

    // Initial view
    navigateTo('dashboard');
    refreshIcons();
}

// Expose globals needed by inline onclick handlers
window.updateTaskStatus = updateTaskStatus;
window.deleteTask       = deleteTask;

document.addEventListener('DOMContentLoaded', initApp);
