/* Accessible Task Manager
   - add/delete/complete tasks
   - persists to localStorage
*/

const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const status = document.getElementById('status');

const STORAGE_KEY = 'tasks_v1';
let tasks = [];
const THEME_KEY = 'theme_v1';
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

function applyTheme(theme){
  try{
    if(theme === 'light'){
      document.documentElement.setAttribute('data-theme','light');
      if(themeToggle){ themeToggle.setAttribute('aria-pressed','true'); }
      if(themeIcon) themeIcon.textContent = '☀️';
    } else {
      document.documentElement.removeAttribute('data-theme');
      if(themeToggle){ themeToggle.setAttribute('aria-pressed','false'); }
      if(themeIcon) themeIcon.textContent = '🌙';
    }
  }catch(e){/* ignore */}
}

function loadTheme(){
  const saved = localStorage.getItem(THEME_KEY);
  if(saved) return saved;
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  return prefersLight ? 'light' : 'dark';
}

if(themeToggle){
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
    announce(`Switched to ${next} theme`);
  });
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function announce(message){
  if(status){ status.textContent = message; }
}

function createTaskObject(text){
  return { id: crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), text: text.trim(), completed: false };
}

function addTask(text){
  if(!text || !text.trim()) return;
  const task = createTaskObject(text);
  tasks.unshift(task);
  save();
  render();
  announce('Task added');
}

function removeTask(id){
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
  announce('Task removed');
}

function toggleTask(id){
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
  save();
  render();
  announce('Task updated');
}

function createTaskElement(task){
  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.id = task.id;

  const left = document.createElement('div');
  left.className = 'task-left';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', task.text + (task.completed ? ', completed' : ''));
  checkbox.addEventListener('change', () => toggleTask(task.id));

  const text = document.createElement('span');
  text.className = 'task-text' + (task.completed ? ' completed' : '');
  text.textContent = task.text;

  left.appendChild(checkbox);
  left.appendChild(text);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const del = document.createElement('button');
  del.className = 'icon-btn delete';
  del.setAttribute('aria-label','Delete task "' + task.text + '"');
  del.innerHTML = '✕';
  del.addEventListener('click', () => {
    removeTask(task.id);
    input.focus();
  });

  actions.appendChild(del);

  li.appendChild(left);
  li.appendChild(actions);

  return li;
}

function render(){
  // clear
  list.innerHTML = '';
  if(tasks.length === 0){
    const empty = document.createElement('li');
    empty.className = 'task-item';
    empty.textContent = 'No tasks yet — add something to get started.';
    list.appendChild(empty);
    return;
  }

  tasks.forEach(task => {
    const el = createTaskElement(task);
    list.appendChild(el);
  });
}

function load(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  }catch(e){
    tasks = [];
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = input.value || '';
  const trimmed = raw.trim();

  if (!trimmed) {
    input.setCustomValidity('Please enter a task');
    input.reportValidity();
    announce('Please enter a task');
    input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
    return;
  }

  input.setCustomValidity('');
  addTask(trimmed);
  form.reset();
  input.focus();
});

// Add task on Enter when input focused (submit already handles it) and allow keyboard controls
input.addEventListener('keydown', (e) => {
  if(e.key === 'Escape'){
    form.reset();
    input.blur();
  }
});

// initialize
load();
render();

// initialize theme after DOM available
try{
  const initial = loadTheme();
  applyTheme(initial);
  // persist initial preference
  localStorage.setItem(THEME_KEY, initial);
}catch(e){/* ignore */}
