/**
 * Competitive Programming Tracker - Main Application Logic
 * 
 * This module handles:
 * - Task data management (CRUD operations)
 * - LocalStorage persistence
 * - UI rendering for different platforms
 * - Chart.js visualization
 * - Filtering and sorting functionality
 */

// ============================================
// TASK DATA - Sample tasks for each platform
// ============================================
// IMPORTANT: Add your remaining 100+ tasks here following the same structure
const tasksData = [
    // LeetCode Tasks (5 sample tasks)
    {
        id: 'lc-1',
        platform: 'leetcode',
        title: 'Two Sum',
        link: 'https://leetcode.com/problems/two-sum/',
        difficulty: 'Easy',
        tags: ['Array', 'Hash Table'],
        status: 'done',
        dateAdded: '2024-01-15'
    },
    {
        id: 'lc-2',
        platform: 'leetcode',
        title: 'Add Two Numbers',
        link: 'https://leetcode.com/problems/add-two-numbers/',
        difficulty: 'Medium',
        tags: ['Linked List', 'Math', 'Recursion'],
        status: 'done',
        dateAdded: '2024-01-16'
    },
    {
        id: 'lc-3',
        platform: 'leetcode',
        title: 'Longest Substring Without Repeating Characters',
        link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
        difficulty: 'Medium',
        tags: ['String', 'Sliding Window', 'Hash Table'],
        status: 'in-progress',
        dateAdded: '2024-01-17'
    },
    {
        id: 'lc-4',
        platform: 'leetcode',
        title: 'Median of Two Sorted Arrays',
        link: 'https://leetcode.com/problems/median-of-two-sorted-arrays/',
        difficulty: 'Hard',
        tags: ['Array', 'Binary Search', 'Divide and Conquer'],
        status: 'pending',
        dateAdded: '2024-01-18'
    },
    {
        id: 'lc-5',
        platform: 'leetcode',
        title: 'Longest Palindromic Substring',
        link: 'https://leetcode.com/problems/longest-palindromic-substring/',
        difficulty: 'Medium',
        tags: ['String', 'Dynamic Programming'],
        status: 'pending',
        dateAdded: '2024-01-19'
    },
    
    // Codewars Tasks (5 sample tasks)
    {
        id: 'cw-1',
        platform: 'codewars',
        title: 'Sum of Positive',
        link: 'https://www.codewars.com/kata/sum-of-positive',
        difficulty: '8 kyu',
        tags: ['Fundamentals', 'Arrays'],
        status: 'done',
        dateAdded: '2024-01-15'
    },
    {
        id: 'cw-2',
        platform: 'codewars',
        title: 'Counting sheep...',
        link: 'https://www.codewars.com/kata/counting-sheep-dot-dot-dot',
        difficulty: '7 kyu',
        tags: ['Fundamentals', 'Arrays'],
        status: 'done',
        dateAdded: '2024-01-16'
    },
    {
        id: 'cw-3',
        platform: 'codewars',
        title: 'You only need one - Beginner',
        link: 'https://www.codewars.com/kata/you-only-need-one-beginner',
        difficulty: '8 kyu',
        tags: ['Fundamentals', 'Arrays'],
        status: 'in-progress',
        dateAdded: '2024-01-17'
    },
    {
        id: 'cw-4',
        platform: 'codewars',
        title: 'Isograms',
        link: 'https://www.codewars.com/kata/isograms',
        difficulty: '6 kyu',
        tags: ['Strings', 'Algorithms'],
        status: 'pending',
        dateAdded: '2024-01-18'
    },
    {
        id: 'cw-5',
        platform: 'codewars',
        title: 'Stop gninnipS My sdroW!',
        link: 'https://www.codewars.com/kata/stop-gninnips-my-sdrow',
        difficulty: '6 kyu',
        tags: ['Strings', 'Algorithms'],
        status: 'pending',
        dateAdded: '2024-01-19'
    },
    
    // CodeForces Tasks (5 sample tasks)
    {
        id: 'cf-1',
        platform: 'codeforces',
        title: 'Way Too Long Words',
        link: 'https://codeforces.com/problemset/problem/71/A',
        difficulty: '800',
        tags: ['implementation', 'strings'],
        status: 'done',
        dateAdded: '2024-01-15'
    },
    {
        id: 'cf-2',
        platform: 'codeforces',
        title: 'String Task',
        link: 'https://codeforces.com/problemset/problem/118/A',
        difficulty: '900',
        tags: ['implementation', 'strings'],
        status: 'done',
        dateAdded: '2024-01-16'
    },
    {
        id: 'cf-3',
        platform: 'codeforces',
        title: 'Petya and Strings',
        link: 'https://codeforces.com/problemset/problem/112/A',
        difficulty: '800',
        tags: ['implementation', 'strings'],
        status: 'in-progress',
        dateAdded: '2024-01-17'
    },
    {
        id: 'cf-4',
        platform: 'codeforces',
        title: 'Team',
        link: 'https://codeforces.com/problemset/problem/231/A',
        difficulty: '800',
        tags: ['implementation', 'brute force'],
        status: 'pending',
        dateAdded: '2024-01-18'
    },
    {
        id: 'cf-5',
        platform: 'codeforces',
        title: 'Next Round',
        link: 'https://codeforces.com/problemset/problem/158/A',
        difficulty: '800',
        tags: ['implementation'],
        status: 'pending',
        dateAdded: '2024-01-19'
    }
];

// ============================================
// STATE MANAGEMENT
// ============================================
let currentTab = 'dashboard';
let chartInstance = null;

// ============================================
// LOCAL STORAGE UTILITIES
// ============================================

/**
 * Load tasks from localStorage or use default sample data
 * @returns {Array} Array of task objects
 */
function loadTasks() {
    const stored = localStorage.getItem('cp-tracker-tasks');
    if (stored) {
        return JSON.parse(stored);
    }
    // Initialize with sample data if no stored data exists
    saveTasks(tasksData);
    return tasksData;
}

/**
 * Save tasks to localStorage
 * @param {Array} tasks - Array of task objects to save
 */
function saveTasks(tasks) {
    localStorage.setItem('cp-tracker-tasks', JSON.stringify(tasks));
}

/**
 * Generate unique ID for new tasks
 * @returns {string} Unique identifier
 */
function generateId() {
    return 'task-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// ============================================
// UI RENDERING FUNCTIONS
// ============================================

/**
 * Update the active state of navigation buttons
 * @param {string} tabName - Name of the active tab
 */
function updateNavActiveState(tabName) {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
}

/**
 * Render Dashboard view with statistics and charts
 */
function renderDashboard() {
    const tasks = loadTasks();
    const contentArea = document.getElementById('content-area');
    
    // Calculate statistics
    const stats = {
        leetcode: { total: 0, done: 0, inProgress: 0, pending: 0 },
        codewars: { total: 0, done: 0, inProgress: 0, pending: 0 },
        codeforces: { total: 0, done: 0, inProgress: 0, pending: 0 }
    };
    
    tasks.forEach(task => {
        if (stats[task.platform]) {
            stats[task.platform].total++;
            stats[task.platform][task.status]++;
        }
    });
    
    const totalSolved = stats.leetcode.done + stats.codewars.done + stats.codeforces.done;
    const totalPending = stats.leetcode.pending + stats.codewars.pending + stats.codeforces.pending;
    const totalInProgress = stats.leetcode.inProgress + stats.codewars.inProgress + stats.codeforces.inProgress;
    
    contentArea.innerHTML = `
        <div class="space-y-6">
            <!-- Stats Cards -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="card-gradient-leetcode rounded-2xl p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-leetcode">LeetCode</h3>
                        <i data-lucide="code" class="w-6 h-6 text-leetcode"></i>
                    </div>
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-gray-400">Total</span>
                            <span class="font-bold">${stats.leetcode.total}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-green-400">Done</span>
                            <span class="font-bold">${stats.leetcode.done}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-yellow-400">In Progress</span>
                            <span class="font-bold">${stats.leetcode.inProgress}</span>
                        </div>
                    </div>
                </div>
                
                <div class="card-gradient-codewars rounded-2xl p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-codewars">Codewars</h3>
                        <i data-lucide="award" class="w-6 h-6 text-codewars"></i>
                    </div>
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-gray-400">Total</span>
                            <span class="font-bold">${stats.codewars.total}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-green-400">Done</span>
                            <span class="font-bold">${stats.codewars.done}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-yellow-400">In Progress</span>
                            <span class="font-bold">${stats.codewars.inProgress}</span>
                        </div>
                    </div>
                </div>
                
                <div class="card-gradient-codeforces rounded-2xl p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-codeforces">CodeForces</h3>
                        <i data-lucide="trophy" class="w-6 h-6 text-codeforces"></i>
                    </div>
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-gray-400">Total</span>
                            <span class="font-bold">${stats.codeforces.total}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-green-400">Done</span>
                            <span class="font-bold">${stats.codeforces.done}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-yellow-400">In Progress</span>
                            <span class="font-bold">${stats.codeforces.inProgress}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Charts Section -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-dark-800 rounded-2xl p-6 border border-dark-700">
                    <h3 class="text-lg font-semibold mb-4">Overall Progress</h3>
                    <div class="chart-container">
                        <canvas id="progress-chart"></canvas>
                    </div>
                </div>
                
                <div class="bg-dark-800 rounded-2xl p-6 border border-dark-700">
                    <h3 class="text-lg font-semibold mb-4">Platform Distribution</h3>
                    <div class="chart-container">
                        <canvas id="platform-chart"></canvas>
                    </div>
                </div>
            </div>
            
            <!-- Recent Activity -->
            <div class="bg-dark-800 rounded-2xl p-6 border border-dark-700">
                <h3 class="text-lg font-semibold mb-4">Quick Overview</h3>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="text-center p-4 bg-dark-900 rounded-xl">
                        <p class="text-3xl font-bold text-green-400">${totalSolved}</p>
                        <p class="text-gray-400 text-sm mt-1">Total Solved</p>
                    </div>
                    <div class="text-center p-4 bg-dark-900 rounded-xl">
                        <p class="text-3xl font-bold text-yellow-400">${totalInProgress}</p>
                        <p class="text-gray-400 text-sm mt-1">In Progress</p>
                    </div>
                    <div class="text-center p-4 bg-dark-900 rounded-xl">
                        <p class="text-3xl font-bold text-red-400">${totalPending}</p>
                        <p class="text-gray-400 text-sm mt-1">Pending</p>
                    </div>
                    <div class="text-center p-4 bg-dark-900 rounded-xl">
                        <p class="text-3xl font-bold text-blue-400">${tasks.length}</p>
                        <p class="text-gray-400 text-sm mt-1">Total Tasks</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Initialize charts after DOM is updated
    setTimeout(() => {
        initCharts(stats);
    }, 100);
}

/**
 * Initialize Chart.js charts for dashboard
 * @param {Object} stats - Statistics object with platform data
 */
function initCharts(stats) {
    // Destroy existing chart instance if it exists
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    // Progress Chart (Pie)
    const progressCtx = document.getElementById('progress-chart').getContext('2d');
    chartInstance = new Chart(progressCtx, {
        type: 'doughnut',
        data: {
            labels: ['Done', 'In Progress', 'Pending'],
            datasets: [{
                data: [
                    stats.leetcode.done + stats.codewars.done + stats.codeforces.done,
                    stats.leetcode.inProgress + stats.codewars.inProgress + stats.codeforces.inProgress,
                    stats.leetcode.pending + stats.codewars.pending + stats.codeforces.pending
                ],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(251, 191, 36, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: '#1e293b',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        padding: 20
                    }
                }
            }
        }
    });
    
    // Platform Distribution Chart (Bar)
    const platformCtx = document.getElementById('platform-chart').getContext('2d');
    new Chart(platformCtx, {
        type: 'bar',
        data: {
            labels: ['LeetCode', 'Codewars', 'CodeForces'],
            datasets: [
                {
                    label: 'Done',
                    data: [stats.leetcode.done, stats.codewars.done, stats.codeforces.done],
                    backgroundColor: 'rgba(34, 197, 94, 0.8)',
                    borderRadius: 8
                },
                {
                    label: 'In Progress',
                    data: [stats.leetcode.inProgress, stats.codewars.inProgress, stats.codeforces.inProgress],
                    backgroundColor: 'rgba(251, 191, 36, 0.8)',
                    borderRadius: 8
                },
                {
                    label: 'Pending',
                    data: [stats.leetcode.pending, stats.codewars.pending, stats.codeforces.pending],
                    backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#94a3b8' },
                    grid: { color: '#334155' }
                },
                x: {
                    ticks: { color: '#94a3b8' },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        padding: 20
                    }
                }
            }
        }
    });
}

/**
 * Render task list for a specific platform
 * @param {string} platform - Platform name (leetcode, codewars, codeforces)
 */
function renderPlatformTasks(platform) {
    const tasks = loadTasks();
    const platformTasks = tasks.filter(task => task.platform === platform);
    const contentArea = document.getElementById('content-area');
    
    // Platform-specific configuration
    const config = {
        leetcode: {
            title: 'LeetCode Problems',
            icon: 'code',
            color: 'leetcode',
            gradient: 'card-gradient-leetcode'
        },
        codewars: {
            title: 'Codewars Katas',
            icon: 'award',
            color: 'codewars',
            gradient: 'card-gradient-codewars'
        },
        codeforces: {
            title: 'CodeForces Problems',
            icon: 'trophy',
            color: 'codeforces',
            gradient: 'card-gradient-codeforces'
        }
    };
    
    const platConfig = config[platform];
    
    contentArea.innerHTML = `
        <div class="space-y-6">
            <!-- Filter Controls -->
            <div class="${platConfig.gradient} rounded-2xl p-6">
                <div class="flex flex-wrap gap-4 items-center justify-between">
                    <div class="flex items-center gap-4">
                        <i data-lucide="${platConfig.icon}" class="w-8 h-8 text-${platConfig.color}"></i>
                        <div>
                            <h3 class="text-xl font-semibold">${platConfig.title}</h3>
                            <p class="text-gray-400 text-sm">${platformTasks.length} tasks total</p>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <select id="filter-difficulty" class="bg-dark-900 border border-dark-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500">
                            <option value="all">All Difficulties</option>
                            ${getDifficultyOptions(platform)}
                        </select>
                        <select id="filter-status" class="bg-dark-900 border border-dark-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500">
                            <option value="all">All Statuses</option>
                            <option value="done">Done</option>
                            <option value="in-progress">In Progress</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <!-- Tasks Table -->
            <div class="bg-dark-800 rounded-2xl border border-dark-700 overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-dark-900">
                            <tr>
                                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Task</th>
                                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Difficulty/Rating</th>
                                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Tags</th>
                                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Status</th>
                                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Actions</th>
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
    
    // Attach event listeners for filters
    document.getElementById('filter-difficulty').addEventListener('change', () => {
        filterAndRenderTasks(platform);
    });
    
    document.getElementById('filter-status').addEventListener('change', () => {
        filterAndRenderTasks(platform);
    });
}

/**
 * Get difficulty filter options based on platform
 * @param {string} platform - Platform name
 * @returns {string} HTML options string
 */
function getDifficultyOptions(platform) {
    if (platform === 'leetcode') {
        return `
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
        `;
    } else if (platform === 'codewars') {
        return `
            <option value="8 kyu">8 kyu</option>
            <option value="7 kyu">7 kyu</option>
            <option value="6 kyu">6 kyu</option>
            <option value="5 kyu">5 kyu</option>
            <option value="4 kyu">4 kyu</option>
            <option value="3 kyu">3 kyu</option>
            <option value="2 kyu">2 kyu</option>
            <option value="1 kyu">1 kyu</option>
        `;
    } else if (platform === 'codeforces') {
        return `
            <option value="800">800</option>
            <option value="900">900</option>
            <option value="1000">1000</option>
            <option value="1100">1100</option>
            <option value="1200">1200</option>
            <option value="1300">1300</option>
            <option value="1400">1400</option>
            <option value="1500">1500</option>
            <option value="1600">1600</option>
            <option value="1700">1700</option>
            <option value="1800">1800</option>
            <option value="1900">1900</option>
            <option value="2000+">2000+</option>
        `;
    }
    return '';
}

/**
 * Render table rows for tasks
 * @param {Array} tasks - Array of task objects
 * @param {string} platform - Platform name
 * @returns {string} HTML string for table rows
 */
function renderTaskRows(tasks, platform) {
    if (tasks.length === 0) {
        return `
            <tr>
                <td colspan="5" class="px-6 py-12 text-center text-gray-400">
                    <i data-lucide="inbox" class="w-12 h-12 mx-auto mb-4 opacity-50"></i>
                    <p>No tasks found. Add your first task!</p>
                </td>
            </tr>
        `;
    }
    
    return tasks.map(task => {
        const difficultyClass = getDifficultyClass(task.difficulty, platform);
        const statusBadge = getStatusBadge(task.status);
        
        return `
            <tr class="task-row border-b border-dark-700">
                <td class="px-6 py-4">
                    <a href="${task.link}" target="_blank" class="text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2">
                        ${task.title}
                        <i data-lucide="external-link" class="w-3 h-3"></i>
                    </a>
                </td>
                <td class="px-6 py-4">
                    <span class="${difficultyClass} px-3 py-1 rounded-full text-xs font-medium">
                        ${task.difficulty}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex flex-wrap gap-1">
                        ${task.tags.map(tag => `<span class="tag-pill">${tag}</span>`).join('')}
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="${statusBadge.class} px-3 py-1 rounded-full text-xs font-medium">
                        ${statusBadge.text}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center gap-2">
                        <button onclick="updateTaskStatus('${task.id}', '${getNextStatus(task.status)}')" 
                                class="p-2 hover:bg-dark-700 rounded-lg transition-colors" title="Change Status">
                            <i data-lucide="refresh-cw" class="w-4 h-4"></i>
                        </button>
                        <button onclick="deleteTask('${task.id}')" 
                                class="p-2 hover:bg-red-900/50 rounded-lg transition-colors text-red-400" title="Delete">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Get CSS class for difficulty badge based on difficulty and platform
 * @param {string} difficulty - Difficulty level
 * @param {string} platform - Platform name
 * @returns {string} CSS class name
 */
function getDifficultyClass(difficulty, platform) {
    if (platform === 'leetcode') {
        if (difficulty === 'Easy') return 'badge-easy';
        if (difficulty === 'Medium') return 'badge-medium';
        if (difficulty === 'Hard') return 'badge-hard';
    } else if (platform === 'codewars') {
        return 'badge-kyu';
    } else if (platform === 'codeforces') {
        return 'badge-rating';
    }
    return 'badge-medium';
}

/**
 * Get status badge HTML
 * @param {string} status - Task status
 * @returns {Object} Object with class and text properties
 */
function getStatusBadge(status) {
    if (status === 'done') {
        return { class: 'badge-done', text: 'Done' };
    } else if (status === 'in-progress') {
        return { class: 'badge-in-progress', text: 'In Progress' };
    }
    return { class: 'bg-gray-700 text-gray-300', text: 'Pending' };
}

/**
 * Get next status in cycle
 * @param {string} currentStatus - Current status
 * @returns {string} Next status
 */
function getNextStatus(currentStatus) {
    const cycle = ['pending', 'in-progress', 'done'];
    const currentIndex = cycle.indexOf(currentStatus);
    return cycle[(currentIndex + 1) % cycle.length];
}

/**
 * Filter and re-render tasks based on selected filters
 * @param {string} platform - Platform name
 */
function filterAndRenderTasks(platform) {
    const tasks = loadTasks();
    const difficultyFilter = document.getElementById('filter-difficulty').value;
    const statusFilter = document.getElementById('filter-status').value;
    
    let filteredTasks = tasks.filter(task => task.platform === platform);
    
    if (difficultyFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.difficulty === difficultyFilter);
    }
    
    if (statusFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.status === statusFilter);
    }
    
    const tbody = document.getElementById('tasks-table-body');
    tbody.innerHTML = renderTaskRows(filteredTasks, platform);
}

/**
 * Render FAQ section
 */
function renderFAQ() {
    const contentArea = document.getElementById('content-area');
    
    contentArea.innerHTML = `
        <div class="max-w-4xl mx-auto space-y-6">
            <div class="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl p-8 border border-blue-500/20">
                <h2 class="text-2xl font-bold mb-4">Problem Selection Methodology</h2>
                <p class="text-gray-300 leading-relaxed">
                    This tracker is designed to help you systematically prepare for technical interviews and competitive programming contests. 
                    The problems are carefully selected to cover essential patterns and algorithms that frequently appear in assessments.
                </p>
            </div>
            
            <div class="bg-dark-800 rounded-2xl border border-dark-700 overflow-hidden">
                <div class="faq-item">
                    <div class="faq-question px-6 py-4 flex justify-between items-center">
                        <h3 class="font-semibold">Why these specific platforms?</h3>
                        <i data-lucide="chevron-down" class="w-5 h-5"></i>
                    </div>
                    <div class="faq-answer px-6 pb-4">
                        <p class="text-gray-400">
                            <strong>LeetCode</strong> is the industry standard for interview preparation, used by FAANG companies.<br>
                            <strong>Codewars</strong> helps build coding fluency through kata-based learning.<br>
                            <strong>CodeForces</strong> provides competitive programming challenges that improve problem-solving speed and algorithmic thinking.
                        </p>
                    </div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question px-6 py-4 flex justify-between items-center">
                        <h3 class="font-semibold">What's the recommended progression?</h3>
                        <i data-lucide="chevron-down" class="w-5 h-5"></i>
                    </div>
                    <div class="faq-answer px-6 pb-4">
                        <p class="text-gray-400">
                            Start with Easy/800-rated problems to build fundamentals. Progress to Medium/1200-1500 for interview readiness. 
                            Tackle Hard/1800+ problems to excel in competitive programming and top-tier interviews.
                        </p>
                    </div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question px-6 py-4 flex justify-between items-center">
                        <h3 class="font-semibold">How often should I practice?</h3>
                        <i data-lucide="chevron-down" class="w-5 h-5"></i>
                    </div>
                    <div class="faq-answer px-6 pb-4">
                        <p class="text-gray-400">
                            Consistency is key. Aim for 1-2 problems daily rather than binge-solving. Quality over quantity - 
                            understand the patterns and can explain your solutions clearly.
                        </p>
                    </div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question px-6 py-4 flex justify-between items-center">
                        <h3 class="font-semibold">What topics should I prioritize?</h3>
                        <i data-lucide="chevron-down" class="w-5 h-5"></i>
                    </div>
                    <div class="faq-answer px-6 pb-4">
                        <p class="text-gray-400">
                            Focus on: Arrays & Strings → Hash Tables → Two Pointers → Sliding Window → Binary Search → 
                            Trees & Graphs → Dynamic Programming → Backtracking. Master each before moving to the next.
                        </p>
                    </div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question px-6 py-4 flex justify-between items-center">
                        <h3 class="font-semibold">How do I track my improvement?</h3>
                        <i data-lucide="chevron-down" class="w-5 h-5"></i>
                    </div>
                    <div class="faq-answer px-6 pb-4">
                        <p class="text-gray-400">
                            Use the Dashboard to monitor your progress. Track not just quantity, but also time-to-solution 
                            and comfort level with different patterns. Review solved problems periodically to reinforce learning.
                        </p>
                    </div>
                </div>
            </div>
            
            <div class="bg-dark-800 rounded-2xl p-6 border border-dark-700">
                <h3 class="text-xl font-semibold mb-4">Additional Resources</h3>
                <ul class="space-y-3">
                    <li class="flex items-center gap-3">
                        <i data-lucide="book-open" class="w-5 h-5 text-blue-400"></i>
                        <a href="https://leetcode.com/explore/" target="_blank" class="text-blue-400 hover:text-blue-300">LeetCode Explore Cards</a>
                    </li>
                    <li class="flex items-center gap-3">
                        <i data-lucide="book-open" class="w-5 h-5 text-blue-400"></i>
                        <a href="https://github.com/doocs/reader/blob/main/en/README.md" target="_blank" class="text-blue-400 hover:text-blue-300">Algorithm Templates</a>
                    </li>
                    <li class="flex items-center gap-3">
                        <i data-lucide="video" class="w-5 h-5 text-blue-400"></i>
                        <a href="https://www.youtube.com/c/NeetCode" target="_blank" class="text-blue-400 hover:text-blue-300">NeetCode YouTube Channel</a>
                    </li>
                </ul>
            </div>
        </div>
    `;
    
    // Attach FAQ accordion functionality
    setTimeout(() => {
        document.querySelectorAll('.faq-question').forEach(question => {
            question.addEventListener('click', () => {
                const answer = question.nextElementSibling;
                const icon = question.querySelector('i');
                
                answer.classList.toggle('active');
                icon.style.transform = answer.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0deg)';
            });
        });
    }, 100);
}

// ============================================
// TASK MANAGEMENT FUNCTIONS
// ============================================

/**
 * Update task status
 * @param {string} taskId - Task ID
 * @param {string} newStatus - New status value
 */
function updateTaskStatus(taskId, newStatus) {
    const tasks = loadTasks();
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].status = newStatus;
        saveTasks(tasks);
        
        // Re-render current view
        if (currentTab === 'dashboard') {
            renderDashboard();
        } else {
            renderPlatformTasks(currentTab);
        }
        
        updateTotalSolved();
    }
}

/**
 * Delete a task
 * @param {string} taskId - Task ID to delete
 */
function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    const tasks = loadTasks();
    const filteredTasks = tasks.filter(t => t.id !== taskId);
    saveTasks(filteredTasks);
    
    // Re-render current view
    if (currentTab === 'dashboard') {
        renderDashboard();
    } else {
        renderPlatformTasks(currentTab);
    }
    
    updateTotalSolved();
}

/**
 * Add a new task
 * @param {Object} taskData - Task data object
 */
function addTask(taskData) {
    const tasks = loadTasks();
    const newTask = {
        id: generateId(),
        platform: taskData.platform,
        title: taskData.title,
        link: taskData.link,
        difficulty: taskData.difficulty,
        tags: taskData.tags.split(',').map(t => t.trim()).filter(t => t),
        status: 'pending',
        dateAdded: new Date().toISOString().split('T')[0]
    };
    
    tasks.push(newTask);
    saveTasks(tasks);
    
    // Re-render current view
    renderPlatformTasks(taskData.platform);
    updateTotalSolved();
}

// ============================================
// MODAL HANDLING
// ============================================

/**
 * Open the add task modal
 * @param {string} platform - Platform for the new task
 */
function openModal(platform) {
    const modal = document.getElementById('task-modal');
    document.getElementById('task-platform').value = platform;
    modal.classList.add('active');
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
}

/**
 * Close the add task modal
 */
function closeModal() {
    const modal = document.getElementById('task-modal');
    modal.classList.remove('active');
    setTimeout(() => {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }, 300);
    
    // Clear form
    document.getElementById('task-form').reset();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Update total solved count in sidebar
 */
function updateTotalSolved() {
    const tasks = loadTasks();
    const solved = tasks.filter(t => t.status === 'done').length;
    document.getElementById('total-solved').textContent = solved;
}

/**
 * Set current date in header
 */
function setCurrentDate() {
    const dateElement = document.getElementById('current-date');
    const now = new Date();
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    dateElement.textContent = now.toLocaleDateString('en-US', options);
}

// ============================================
// EVENT LISTENERS & INITIALIZATION
// ============================================

/**
 * Initialize the application
 */
function initApp() {
    // Set current date
    setCurrentDate();
    
    // Update total solved
    updateTotalSolved();
    
    // Navigation handlers
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentTab = btn.dataset.tab;
            updateNavActiveState(currentTab);
            
            // Update page title
            const titles = {
                dashboard: 'Dashboard',
                leetcode: 'LeetCode',
                codewars: 'Codewars',
                codeforces: 'CodeForces',
                faq: 'FAQ & Methodology'
            };
            document.getElementById('page-title').textContent = titles[currentTab];
            
            // Show/hide add button
            const addBtn = document.getElementById('add-task-btn');
            if (['leetcode', 'codewars', 'codeforces'].includes(currentTab)) {
                addBtn.classList.remove('hidden');
                addBtn.onclick = () => openModal(currentTab);
            } else {
                addBtn.classList.add('hidden');
            }
            
            // Render appropriate content
            if (currentTab === 'dashboard') {
                renderDashboard();
            } else if (currentTab === 'faq') {
                renderFAQ();
            } else {
                renderPlatformTasks(currentTab);
            }
        });
    });
    
    // Modal handlers
    document.getElementById('close-modal').addEventListener('click', closeModal);
    
    document.getElementById('task-modal').addEventListener('click', (e) => {
        if (e.target.id === 'task-modal') {
            closeModal();
        }
    });
    
    // Form submission handler
    document.getElementById('task-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const taskData = {
            platform: document.getElementById('task-platform').value,
            title: document.getElementById('task-title').value,
            link: document.getElementById('task-link').value,
            difficulty: document.getElementById('task-difficulty').value,
            tags: document.getElementById('task-tags').value
        };
        
        addTask(taskData);
        closeModal();
    });
    
    // Initial render
    renderDashboard();
}

// Make functions globally available for inline event handlers
window.updateTaskStatus = updateTaskStatus;
window.deleteTask = deleteTask;

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

// Re-initialize Lucide icons after dynamic content loads
const originalRenderDashboard = renderDashboard;
const originalRenderPlatformTasks = renderPlatformTasks;
const originalRenderFAQ = renderFAQ;

renderDashboard = function() {
    originalRenderDashboard();
    setTimeout(() => lucide.createIcons(), 100);
};

renderPlatformTasks = function(platform) {
    originalRenderPlatformTasks(platform);
    setTimeout(() => lucide.createIcons(), 100);
};

renderFAQ = function() {
    originalRenderFAQ();
    setTimeout(() => lucide.createIcons(), 100);
};
