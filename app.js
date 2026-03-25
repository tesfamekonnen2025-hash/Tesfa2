// Task Manager - Complete GitHub Compatible System
let currentUser = null;
let tasks = [];
let currentView = 'manager';

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadFromLocalStorage();
    checkAuth();
});

// Authentication
function checkAuth() {
    currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (currentUser) {
        showApp();
    } else {
        showLogin();
    }
}

function showLogin() {
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('app').classList.add('hidden');
}

function showApp() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    document.getElementById('userEmail').textContent = currentUser.email;
    switchView(currentUser.role);
    updateDashboard();
}

// Login form handler
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    // Mock authentication - accept any credentials
    currentUser = {
        email: email,
        role: role,
        id: role === 'manager' ? 0 : 1
    };
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showApp();
});

function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    showLogin();
}

// View switching
function switchView(view) {
    currentView = view;
    document.getElementById('currentView').textContent = view === 'manager' ? 'Manager View' : 'Worker View';
    
    if (view === 'manager') {
        document.getElementById('managerDashboard').classList.remove('hidden');
        document.getElementById('workerDashboard').classList.add('hidden');
    } else {
        document.getElementById('managerDashboard').classList.add('hidden');
        document.getElementById('workerDashboard').classList.remove('hidden');
    }
    
    updateDashboard();
    hideViewMenu();
}

function toggleViewMenu() {
    const menu = document.getElementById('viewMenu');
    menu.classList.toggle('hidden');
}

function hideViewMenu() {
    document.getElementById('viewMenu').classList.add('hidden');
}

// Task Management
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function createTask(taskData) {
    const task = {
        id: generateId(),
        ...taskData,
        status: 'todo',
        createdAt: new Date().toISOString(),
        createdBy: currentUser.id
    };
    
    tasks.push(task);
    saveToLocalStorage();
    updateDashboard();
    return task;
}

function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
        task.updatedAt = new Date().toISOString();
        saveToLocalStorage();
        updateDashboard();
    }
}

function deleteTask(taskId) {
    tasks = tasks.filter(t => t.id !== taskId);
    saveToLocalStorage();
    updateDashboard();
}

// Dashboard Updates
function updateDashboard() {
    updateManagerDashboard();
    updateWorkerDashboard();
}

function updateManagerDashboard() {
    const allTasks = getTasksForManager();
    
    // Update stats
    document.getElementById('totalTasks').textContent = allTasks.length;
    document.getElementById('inProgressTasks').textContent = allTasks.filter(t => t.status === 'in_progress').length;
    document.getElementById('completedTasks').textContent = allTasks.filter(t => t.status === 'done').length;
    document.getElementById('blockedTasks').textContent = allTasks.filter(t => t.status === 'blocked').length;
    
    // Update recent tasks
    const recentTasksList = document.getElementById('recentTasksList');
    const recentTasks = allTasks.slice(0, 5);
    
    if (recentTasks.length === 0) {
        recentTasksList.innerHTML = `
            <div class="p-6 text-center text-gray-500">
                <i class="fas fa-inbox text-4xl mb-4"></i>
                <p>No tasks yet. Create your first task!</p>
            </div>
        `;
    } else {
        recentTasksList.innerHTML = recentTasks.map(task => createTaskCard(task, 'manager')).join('');
    }
}

function updateWorkerDashboard() {
    const workerTasks = getTasksForWorker();
    
    // Update stats
    document.getElementById('workerTotalTasks').textContent = workerTasks.length;
    document.getElementById('workerInProgressTasks').textContent = workerTasks.filter(t => t.status === 'in_progress').length;
    document.getElementById('workerCompletedTasks').textContent = workerTasks.filter(t => t.status === 'done').length;
    document.getElementById('workerBlockedTasks').textContent = workerTasks.filter(t => t.status === 'blocked').length;
    
    // Update tasks list
    const workerTasksList = document.getElementById('workerTasksList');
    
    if (workerTasks.length === 0) {
        workerTasksList.innerHTML = `
            <div class="p-6 text-center text-gray-500">
                <i class="fas fa-clipboard-check text-4xl mb-4"></i>
                <p>No tasks assigned to you yet.</p>
            </div>
        `;
    } else {
        workerTasksList.innerHTML = workerTasks.map(task => createTaskCard(task, 'worker')).join('');
    }
}

function getTasksForManager() {
    return tasks;
}

function getTasksForWorker() {
    return tasks.filter(task => task.assigneeId == currentUser.id);
}

// Task Card HTML
function createTaskCard(task, viewType) {
    const priorityColors = {
        low: 'bg-gray-100 text-gray-800',
        medium: 'bg-yellow-100 text-yellow-800',
        high: 'bg-red-100 text-red-800'
    };
    
    const statusColors = {
        todo: 'bg-gray-100 text-gray-800',
        in_progress: 'bg-blue-100 text-blue-800',
        done: 'bg-green-100 text-green-800',
        blocked: 'bg-red-100 text-red-800'
    };
    
    const statusIcons = {
        todo: 'fa-clock',
        in_progress: 'fa-spinner',
        done: 'fa-check-circle',
        blocked: 'fa-exclamation-triangle'
    };
    
    const assigneeNames = {
        1: 'John Doe',
        2: 'Jane Smith',
        3: 'Mike Johnson'
    };
    
    return `
        <div class="p-6 hover:bg-gray-50 transition-colors">
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <h3 class="text-lg font-medium text-gray-900 mb-2">${task.title}</h3>
                    <p class="text-gray-600 mb-3">${task.description || 'No description'}</p>
                    <div class="flex flex-wrap gap-2 text-sm">
                        <span class="px-2 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority]}">
                            <i class="fas fa-flag mr-1"></i>${task.priority}
                        </span>
                        <span class="px-2 py-1 rounded-full text-xs font-medium ${statusColors[task.status]}">
                            <i class="fas ${statusIcons[task.status]} mr-1"></i>${formatStatus(task.status)}
                        </span>
                        ${task.dueDate ? `
                            <span class="text-gray-500">
                                <i class="fas fa-calendar mr-1"></i>${formatDate(task.dueDate)}
                            </span>
                        ` : ''}
                        ${viewType === 'manager' ? `
                            <span class="text-gray-500">
                                <i class="fas fa-user mr-1"></i>${assigneeNames[task.assigneeId]}
                            </span>
                        ` : ''}
                    </div>
                </div>
                <div class="ml-4 flex flex-col space-y-2">
                    ${viewType === 'worker' && task.status !== 'done' ? `
                        <button onclick="markTaskComplete('${task.id}')" 
                            class="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition-colors">
                            <i class="fas fa-check mr-1"></i>Complete
                        </button>
                    ` : ''}
                    ${viewType === 'manager' ? `
                        <button onclick="deleteTask('${task.id}')" 
                            class="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors">
                            <i class="fas fa-trash mr-1"></i>Delete
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

// Task Actions
function markTaskComplete(taskId) {
    if (confirm('Mark this task as complete?')) {
        updateTaskStatus(taskId, 'done');
        showNotification('Task marked as complete!', 'success');
    }
}

// Create Task Modal
function showCreateTaskForm() {
    document.getElementById('createTaskModal').classList.remove('hidden');
}

function hideCreateTaskForm() {
    document.getElementById('createTaskModal').classList.add('hidden');
    document.getElementById('createTaskForm').reset();
}

document.getElementById('createTaskForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        priority: document.getElementById('taskPriority').value,
        dueDate: document.getElementById('taskDueDate').value,
        assigneeId: parseInt(document.getElementById('taskAssignee').value)
    };
    
    createTask(taskData);
    hideCreateTaskForm();
    showNotification('Task created successfully!', 'success');
});

// All Tasks Modal
function showAllTasks() {
    document.getElementById('allTasksModal').classList.remove('hidden');
    renderAllTasks();
}

function hideAllTasks() {
    document.getElementById('allTasksModal').classList.add('hidden');
}

function renderAllTasks() {
    const allTasksList = document.getElementById('allTasksList');
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        allTasksList.innerHTML = `
            <div class="text-center text-gray-500 py-8">
                <i class="fas fa-search text-4xl mb-4"></i>
                <p>No tasks found matching your filters</p>
            </div>
        `;
    } else {
        allTasksList.innerHTML = `
            <div class="space-y-2">
                ${filteredTasks.map(task => createTaskCard(task, 'manager')).join('')}
            </div>
        `;
    }
}

function filterTasks() {
    renderAllTasks();
}

function getFilteredTasks() {
    const statusFilter = document.getElementById('filterStatus').value;
    const priorityFilter = document.getElementById('filterPriority').value;
    
    return tasks.filter(task => {
        const statusMatch = !statusFilter || task.status === statusFilter;
        const priorityMatch = !priorityFilter || task.priority === priorityFilter;
        return statusMatch && priorityMatch;
    });
}

// Utility Functions
function formatStatus(status) {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function formatDate(dateString) {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showNotification(message, type = 'info') {
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500'
    };
    
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-check-circle mr-2"></i>
            ${message}
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Local Storage
function saveToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadFromLocalStorage() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    } else {
        // Initialize with sample data
        tasks = [
            {
                id: generateId(),
                title: "Design new landing page",
                description: "Create mockups and wireframes for the new product landing page",
                status: "in_progress",
                priority: "high",
                dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
                assigneeId: 1,
                createdAt: new Date().toISOString(),
                createdBy: 0
            },
            {
                id: generateId(),
                title: "Fix authentication bug",
                description: "Users reporting login issues on mobile devices",
                status: "todo",
                priority: "high",
                dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
                assigneeId: 1,
                createdAt: new Date().toISOString(),
                createdBy: 0
            },
            {
                id: generateId(),
                title: "Update documentation",
                description: "Add API endpoints documentation for v2.0",
                status: "done",
                priority: "medium",
                dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
                assigneeId: 2,
                createdAt: new Date().toISOString(),
                createdBy: 0
            }
        ];
        saveToLocalStorage();
    }
}

// Close modals when clicking outside
window.onclick = function(event) {
    const createModal = document.getElementById('createTaskModal');
    const allTasksModal = document.getElementById('allTasksModal');
    const viewMenu = document.getElementById('viewMenu');
    
    if (event.target === createModal) {
        hideCreateTaskForm();
    }
    if (event.target === allTasksModal) {
        hideAllTasks();
    }
    if (!event.target.closest('#viewSwitcher') && !viewMenu.classList.contains('hidden')) {
        hideViewMenu();
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        hideCreateTaskForm();
        hideAllTasks();
        hideViewMenu();
    }
});
