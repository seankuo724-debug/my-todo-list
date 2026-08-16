// ==========================================
// 行動裝置待辦事項 (To-Do List) 應用程式邏輯
// ==========================================

// DOM 元素選取
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const clearTaskBtn = document.getElementById('clearTaskBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const progressCount = document.getElementById('progressCount');
const progressFill = document.getElementById('progressFill');
const currentDateEl = document.getElementById('currentDate');
const toastEl = document.getElementById('toast');

// 統計數量元素
const countAllEl = document.getElementById('countAll');
const countPendingEl = document.getElementById('countPending');
const countCompletedEl = document.getElementById('countCompleted');

// 篩選標籤
const filterTabs = document.querySelectorAll('.tab-btn');

// 清除彈窗元素
const clearModal = document.getElementById('clearModal');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');

// 狀態變數
let tasks = [];
let currentFilter = 'all';

// ==========================================
// 初始化
// ==========================================
function init() {
  // 設定當前日期
  updateCurrentDate();

  // 從 LocalStorage 載入資料
  loadTasksFromStorage();

  // 註冊事件監聽
  setupEventListeners();

  // 初次渲染
  renderTasks();
}

// 顯示當前中文日期
function updateCurrentDate() {
  const now = new Date();
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  currentDateEl.textContent = now.toLocaleDateString('zh-TW', options);
}

// ==========================================
// 本機資料儲存 (LocalStorage)
// ==========================================
function loadTasksFromStorage() {
  try {
    const saved = localStorage.getItem('mobile_todo_tasks');
    if (saved) {
      tasks = JSON.parse(saved);
    } else {
      // 初始預設示範任務（若第一次開啟）
      tasks = [
        { id: generateId(), text: '歡迎使用行動待辦清單！', completed: false, createdAt: Date.now() },
        { id: generateId(), text: '點擊項目可標記完成', completed: true, createdAt: Date.now() }
      ];
      saveTasksToStorage();
    }
  } catch (e) {
    console.error('讀取 localStorage 失敗', e);
    tasks = [];
  }
}

function saveTasksToStorage() {
  try {
    localStorage.setItem('mobile_todo_tasks', JSON.stringify(tasks));
  } catch (e) {
    console.error('儲存至 localStorage 失敗', e);
  }
}

function generateId() {
  return 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
}

// ==========================================
// 任務操作邏輯
// ==========================================

// 新增任務
function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    showToast('請輸入任務內容！');
    taskInput.focus();
    return;
  }

  const newTask = {
    id: generateId(),
    text: text,
    completed: false,
    createdAt: Date.now()
  };

  // 新任務加在最上方
  tasks.unshift(newTask);
  saveTasksToStorage();

  taskInput.value = '';
  taskInput.blur(); // 行動裝置收起鍵盤

  showToast('已成功新增任務 ✨');
  renderTasks();
}

// 切換任務完成狀態
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasksToStorage();
    renderTasks();
  }
}

// 刪除單個任務
function deleteTask(id, event) {
  if (event) event.stopPropagation();

  const itemEl = document.getElementById(`task-item-${id}`);
  if (itemEl) {
    itemEl.classList.add('removing');
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasksToStorage();
      renderTasks();
      showToast('任務已刪除');
    }, 200);
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveTasksToStorage();
    renderTasks();
  }
}

// 清除已完成任務
function clearCompletedTasks() {
  const prevCount = tasks.length;
  tasks = tasks.filter(t => !t.completed);
  const clearedCount = prevCount - tasks.length;

  saveTasksToStorage();
  closeModal();
  renderTasks();

  if (clearedCount > 0) {
    showToast(`已清除 ${clearedCount} 個已完成任務`);
  } else {
    showToast('沒有已完成的任務可清除');
  }
}

// 清除所有任務
function clearAllTasks() {
  if (tasks.length === 0) {
    closeModal();
    showToast('清單原本就是空的');
    return;
  }

  tasks = [];
  saveTasksToStorage();
  closeModal();
  renderTasks();
  showToast('已清空所有任務');
}

// ==========================================
// 畫面渲染與統計
// ==========================================
function renderTasks() {
  // 統計數據
  const totalCount = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount = totalCount - completedCount;

  // 更新計數顯示
  countAllEl.textContent = totalCount;
  countPendingEl.textContent = pendingCount;
  countCompletedEl.textContent = completedCount;

  progressCount.textContent = `${completedCount} / ${totalCount}`;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  progressFill.style.width = `${percentage}%`;

  // 根據篩選條件過濾
  let filteredTasks = tasks;
  if (currentFilter === 'pending') {
    filteredTasks = tasks.filter(t => !t.completed);
  } else if (currentFilter === 'completed') {
    filteredTasks = tasks.filter(t => t.completed);
  }

  // 渲染清單
  taskList.innerHTML = '';

  if (filteredTasks.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');

    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.id = `task-item-${task.id}`;
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      
      li.innerHTML = `
        <div class="task-item-content" onclick="toggleTask('${task.id}')" role="button" tabindex="0">
          <div class="custom-checkbox" aria-label="${task.completed ? '已完成' : '未完成'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <span class="task-text">${escapeHtml(task.text)}</span>
        </div>
        <button class="task-delete-btn" onclick="deleteTask('${task.id}', event)" title="刪除此任務" aria-label="刪除此任務">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;

      taskList.appendChild(li);
    });
  }
}

// XSS 安全防護
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ==========================================
// 彈窗與提示訊息 (Modal & Toast)
// ==========================================
function openModal() {
  if (tasks.length === 0) {
    showToast('目前沒有任務可清除');
    return;
  }
  clearModal.classList.add('open');
  clearModal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  clearModal.classList.remove('open');
  clearModal.setAttribute('aria-hidden', 'true');
}

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2200);
}

// ==========================================
// 事件監聽註冊
// ==========================================
function setupEventListeners() {
  // 新增任務按鈕
  addTaskBtn.addEventListener('click', addTask);

  // 輸入框 Enter 鍵送出
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addTask();
    }
  });

  // 清除任務按鈕（開啟選項彈窗）
  clearTaskBtn.addEventListener('click', openModal);

  // 彈窗按鈕
  clearCompletedBtn.addEventListener('click', clearCompletedTasks);
  clearAllBtn.addEventListener('click', clearAllTasks);
  cancelModalBtn.addEventListener('click', closeModal);

  // 點擊彈窗背景關閉
  clearModal.addEventListener('click', (e) => {
    if (e.target === clearModal) {
      closeModal();
    }
  });

  // 篩選標籤點擊
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.dataset.filter;
      renderTasks();
    });
  });
}

// 啟動 App
document.addEventListener('DOMContentLoaded', init);
