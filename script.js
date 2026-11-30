'use strict';

const STORAGE_KEY = 'student_task_manager_tasks';

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const formError = document.getElementById('form-error');
const emptyState = document.getElementById('empty-state');
const totalCountEl = document.getElementById('total-count');
const completedCountEl = document.getElementById('completed-count');
const pendingCountEl = document.getElementById('pending-count');

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return [];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or privacy-mode errors so UI continues working.
  }
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  totalCountEl.textContent = String(total);
  completedCountEl.textContent = String(completed);
  pendingCountEl.textContent = String(pending);

  emptyState.classList.toggle('hidden', total > 0);
}

function createTaskElement(task) {
  const listItem = document.createElement('li');
  listItem.className = task.completed ? 'task-item completed' : 'task-item';

  const label = document.createElement('label');
  label.className = 'task-label';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = Boolean(task.completed);
  checkbox.setAttribute('aria-label', `Mark "${task.text}" as completed`);
  checkbox.addEventListener('change', () => {
    toggleTask(task.id);
  });

  const span = document.createElement('span');
  span.className = 'task-text';
  span.textContent = task.text;

  label.appendChild(checkbox);
  label.appendChild(span);

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'btn-delete';
  deleteButton.textContent = 'Delete';
  deleteButton.setAttribute('aria-label', `Delete "${task.text}"`);
  deleteButton.addEventListener('click', () => {
    deleteTask(task.id);
  });

  listItem.appendChild(label);
  listItem.appendChild(deleteButton);

  return listItem;
}

function renderTasks() {
  taskList.replaceChildren();
  for (const task of tasks) {
    taskList.appendChild(createTaskElement(task));
  }
  updateStats();
}

function addTask(rawText) {
  const text = rawText.trim();
  if (!text) {
    formError.textContent = 'Please enter a valid task description.';
    return;
  }

  formError.textContent = '';
  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    completed: false
  };
  tasks.push(newTask);
  saveTasks();
  renderTasks();
}

function toggleTask(taskId) {
  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask(taskInput.value);
  taskInput.value = '';
  taskInput.focus();
});

renderTasks();
