const STORAGE_KEY = 'todo-app-data';

const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const remainingText = document.getElementById('remainingText');
const dateText = document.getElementById('dateText');
const countAll = document.getElementById('countAll');
const countActive = document.getElementById('countActive');
const countCompleted = document.getElementById('countCompleted');

let todos = loadTodos();
let currentFilter = 'all';

function loadTodos() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        return [];
    }
}

function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function addTodo() {
    const text = todoInput.value.trim();
    if (!text) {
        todoInput.focus();
        return;
    }
    todos.unshift({
        id: generateId(),
        text,
        completed: false,
        createdAt: Date.now(),
    });
    todoInput.value = '';
    saveTodos();
    render();
}

function toggleTodo(id) {
    const todo = todos.find((t) => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        render();
    }
}

function deleteTodo(id) {
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    render();
}

function clearCompleted() {
    const hasCompleted = todos.some((t) => t.completed);
    if (!hasCompleted) return;
    todos = todos.filter((t) => !t.completed);
    saveTodos();
    render();
}

function getFilteredTodos() {
    if (currentFilter === 'active') {
        return todos.filter((t) => !t.completed);
    }
    if (currentFilter === 'completed') {
        return todos.filter((t) => t.completed);
    }
    return todos;
}

function render() {
    const filtered = getFilteredTodos();
    todoList.innerHTML = '';

    filtered.forEach((todo) => {
        const li = document.createElement('li');
        li.className = 'todo-item' + (todo.completed ? ' completed' : '');
        li.dataset.id = todo.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => toggleTodo(todo.id));

        const span = document.createElement('span');
        span.className = 'todo-text';
        span.textContent = todo.text;
        span.addEventListener('click', () => toggleTodo(todo.id));

        const delBtn = document.createElement('button');
        delBtn.className = 'delete-btn';
        delBtn.innerHTML = '&times;';
        delBtn.title = '删除';
        delBtn.addEventListener('click', () => deleteTodo(todo.id));

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(delBtn);
        todoList.appendChild(li);
    });

    const total = todos.length;
    const activeCount = todos.filter((t) => !t.completed).length;
    const completedCount = total - activeCount;

    countAll.textContent = total;
    countActive.textContent = activeCount;
    countCompleted.textContent = completedCount;
    remainingText.textContent = `剩余 ${activeCount} 项`;

    if (filtered.length === 0) {
        emptyState.classList.add('show');
        if (total > 0) {
            const msg = currentFilter === 'active' ? '没有未完成的任务！' : '没有已完成的任务';
            emptyState.querySelector('p').textContent = msg;
        } else {
            emptyState.querySelector('p').textContent = '暂无任务，添加一个吧！';
        }
    } else {
        emptyState.classList.remove('show');
    }
}

function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    render();
}

function updateDate() {
    const now = new Date();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]}`;
    dateText.textContent = dateStr;
}

addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

clearCompletedBtn.addEventListener('click', clearCompleted);

updateDate();
render();
