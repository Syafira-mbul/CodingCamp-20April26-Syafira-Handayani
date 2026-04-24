// ── Storage helpers ──────────────────────────────────────────────────────────
function loadJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveJSON(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── Greeting ─────────────────────────────────────────────────────────────────
function updateGreeting() {
  const now = new Date();
  const h = now.getHours();
  const greeting =
    h >= 5  && h < 12 ? 'Good morning' :
    h >= 12 && h < 18 ? 'Good afternoon' :
    h >= 18 && h < 22 ? 'Good evening' : 'Good night';

  const hh = String(h).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  document.getElementById('greeting').textContent = greeting;
  document.getElementById('time').textContent = `${hh}:${mm}`;
  document.getElementById('date').textContent = dateStr;
}

updateGreeting();
setInterval(updateGreeting, 60_000);

// ── Focus Timer ───────────────────────────────────────────────────────────────
const TIMER_TOTAL = 25 * 60;
let timerRemaining = TIMER_TOTAL;
let timerInterval = null;

const timerDisplay = document.getElementById('timer-display');
const timerDone    = document.getElementById('timer-done');
const btnStart     = document.getElementById('timer-start');
const btnStop      = document.getElementById('timer-stop');
const btnReset     = document.getElementById('timer-reset');

function renderTimer() {
  const m = String(Math.floor(timerRemaining / 60)).padStart(2, '0');
  const s = String(timerRemaining % 60).padStart(2, '0');
  timerDisplay.textContent = `${m}:${s}`;
}

function timerTick() {
  timerRemaining--;
  renderTimer();
  if (timerRemaining <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerDone.classList.remove('hidden');
    btnStart.disabled = false;
  }
}

btnStart.addEventListener('click', () => {
  if (timerInterval) return;
  timerDone.classList.add('hidden');
  timerInterval = setInterval(timerTick, 1000);
  btnStart.disabled = true;
});

btnStop.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
  btnStart.disabled = false;
});

btnReset.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRemaining = TIMER_TOTAL;
  renderTimer();
  timerDone.classList.add('hidden');
  btnStart.disabled = false;
});

// ── Task Manager ──────────────────────────────────────────────────────────────
let tasks = loadJSON('dashboard_tasks');

const taskForm  = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskError = document.getElementById('task-error');
const taskList  = document.getElementById('task-list');

function saveTasks() { saveJSON('dashboard_tasks', tasks); }

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    const label = document.createElement('span');
    label.className = 'task-label';
    label.textContent = task.text;

    const btnComplete = document.createElement('button');
    btnComplete.className = 'btn-icon';
    btnComplete.title = task.completed ? 'Mark incomplete' : 'Mark complete';
    btnComplete.textContent = task.completed ? '↩' : '✓';
    btnComplete.addEventListener('click', () => toggleTask(task.id));

    const btnEdit = document.createElement('button');
    btnEdit.className = 'btn-icon';
    btnEdit.title = 'Edit';
    btnEdit.textContent = '✎';
    btnEdit.addEventListener('click', () => startEdit(task.id, li, label));

    const btnDel = document.createElement('button');
    btnDel.className = 'btn-icon';
    btnDel.title = 'Delete';
    btnDel.textContent = '✕';
    btnDel.addEventListener('click', () => deleteTask(task.id));

    li.append(btnComplete, label, btnEdit, btnDel);
    taskList.appendChild(li);
  });
}

function startEdit(id, li, label) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const input = document.createElement('input');
  input.className = 'task-edit-input';
  input.value = task.text;

  const btnSave = document.createElement('button');
  btnSave.className = 'btn-icon';
  btnSave.textContent = '✔';
  btnSave.title = 'Save';

  const editError = document.createElement('span');
  editError.style.cssText = 'font-size:0.75rem;color:#f87171;margin-left:4px;';

  const save = () => {
    const val = input.value.trim();
    if (!val) { editError.textContent = 'Cannot be empty.'; return; }
    task.text = val;
    saveTasks();
    renderTasks();
  };

  btnSave.addEventListener('click', save);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') renderTasks(); });

  label.replaceWith(input);
  btnSave.after(editError);
  li.querySelector('.btn-icon[title="Edit"]').replaceWith(btnSave);
  input.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) { task.completed = !task.completed; saveTasks(); renderTasks(); }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const val = taskInput.value.trim();
  if (!val) { taskError.classList.remove('hidden'); return; }
  taskError.classList.add('hidden');
  tasks.push({ id: uid(), text: val, completed: false });
  saveTasks();
  renderTasks();
  taskInput.value = '';
});

renderTasks();

// ── Quick Links ───────────────────────────────────────────────────────────────
let links = loadJSON('dashboard_links');

const linkForm  = document.getElementById('link-form');
const linkLabel = document.getElementById('link-label');
const linkUrl   = document.getElementById('link-url');
const linkError = document.getElementById('link-error');
const linkList  = document.getElementById('link-list');

function saveLinks() { saveJSON('dashboard_links', links); }

function renderLinks() {
  linkList.innerHTML = '';
  links.forEach(link => {
    const chip = document.createElement('div');
    chip.className = 'link-chip';

    const a = document.createElement('a');
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = link.label;

    const btnDel = document.createElement('button');
    btnDel.className = 'btn-del';
    btnDel.title = 'Remove';
    btnDel.textContent = '✕';
    btnDel.addEventListener('click', () => {
      links = links.filter(l => l.id !== link.id);
      saveLinks();
      renderLinks();
    });

    chip.append(a, btnDel);
    linkList.appendChild(chip);
  });
}

linkForm.addEventListener('submit', e => {
  e.preventDefault();
  const label = linkLabel.value.trim();
  const url   = linkUrl.value.trim();

  if (!label || !url) {
    linkError.textContent = 'Both label and URL are required.';
    linkError.classList.remove('hidden');
    return;
  }
  if (!/^https?:\/\//i.test(url)) {
    linkError.textContent = 'URL must start with http:// or https://';
    linkError.classList.remove('hidden');
    return;
  }

  linkError.classList.add('hidden');
  links.push({ id: uid(), label, url });
  saveLinks();
  renderLinks();
  linkLabel.value = '';
  linkUrl.value = '';
});

renderLinks();
