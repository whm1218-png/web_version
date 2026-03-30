const taskInput = document.getElementById('task-input');
const taskCategory = document.getElementById('task-category');
const taskDate = document.getElementById('task-date');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const filterBtns = document.querySelectorAll('.filter-btn');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = '전체';

// 날짜 포맷팅 및 D-Day 계산
function getDday(dateString) {
    if (!dateString) return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(dateString);
    const diffTime = targetDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return { text: 'D-Day', urgent: true };
    if (diffDays < 0) return { text: `D+${Math.abs(diffDays)}`, urgent: true };
    if (diffDays <= 3) return { text: `D-${diffDays}`, urgent: true };
    return { text: `D-${diffDays}`, urgent: false };
}

function renderTasks() {
    taskList.innerHTML = '';
    let completedCount = 0;
    
    const filteredTasks = currentFilter === '전체' 
        ? tasks 
        : tasks.filter(task => task.category === currentFilter);

    filteredTasks.forEach((task) => {
        if (task.completed) completedCount++;

        const li = document.createElement('li');
        if (task.completed) li.classList.add('completed');

        const dDayInfo = getDday(task.date);
        const dDayHTML = dDayInfo ? `<span class="d-day-badge ${dDayInfo.urgent ? 'urgent' : ''}">${dDayInfo.text}</span>` : '';

        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${task.id})">
            <span class="category-tag tag-${task.category}">${task.category}</span>
            <span class="task-text">${task.text}</span>
            ${dDayHTML}
            <button class="delete-btn" onclick="deleteTask(${task.id})">삭제</button>
        `;
        taskList.appendChild(li);
    });

    updateDashboard(completedCount, tasks.length);
}

function updateDashboard(completed, total) {
    document.getElementById('completed-count').innerText = completed;
    document.getElementById('total-count').innerText = total;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    document.getElementById('progress-percent').innerText = percent;
    document.getElementById('progress-bar').style.width = percent + '%';
}

function addTask() {
    const text = taskInput.value.trim();
    if (text === '') return alert('할 일을 입력해주세요!');

    const newTask = {
        id: Date.now(),
        text: text,
        category: taskCategory.value,
        date: taskDate.value, // 마감일 데이터 추가
        completed: false
    };

    tasks.push(newTask);
    saveAndRender();
    taskInput.value = '';
    taskDate.value = '';
}

function toggleComplete(id) {
    tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
    saveAndRender();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}

function saveAndRender() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTasks();
    });
});

renderTasks();  