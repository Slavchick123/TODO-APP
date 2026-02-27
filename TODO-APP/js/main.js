// импорты
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api.js';
import * as tasksModule from './tasks.js';
import { loadTasks, saveTasks, loadFilter, saveFilter } from './storage.js';

// текущий фильтр
let currentFilter = loadFilter();

// получаем элементы со страницы
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const taskList = document.getElementById('task-list');
const filterContainer = document.getElementById('filter-container');
const fetchTodosBtn = document.getElementById('fetch-todos-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const taskStats = document.getElementById('task-stats');

// загружаем задачи из хранилища
const initialTasks = loadTasks();
tasksModule.initializeTasks(initialTasks);

// начальная отрисовка
saveAndRender();

// функция сохранения и отрисовки
function saveAndRender() {
    const tasks = tasksModule.getTasks();
    saveTasks(tasks);
    renderTasks();
}

// функция отрисовки задач
function renderTasks() {
    // получаем задачи по фильтру
    const filteredTasks = tasksModule.getTasksByFilter(currentFilter);
    
    // очищаем список
    taskList.innerHTML = '';
    
    // цвета для приоритетов
    const priorityColor = {
        low: 'bg-green-500',
        medium: 'bg-yellow-500',
        high: 'bg-red-500'
    };

    // создаем элементы для каждой задачи
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.dataset.id = task.id;
        li.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition';
        
        const colorClass = priorityColor[task.priority] || 'bg-zinc-600';
        
        li.innerHTML = `
            <div class="flex items-center gap-3 flex-1">
                <div class="w-1 h-8 rounded-full ${colorClass}"></div>
                <input type="checkbox" ${task.completed ? 'checked' : ''} class="task-checkbox w-5 h-5">
                <span class="task-text flex-1 ${task.completed ? 'completed-task' : ''}">${task.text}</span>
            </div>
            <button class="delete-btn text-red-500 hover:text-red-700">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;
        
        // двойной клик для изменения приоритета
        li.addEventListener('dblclick', (e) => {
            if (e.target.closest('input[type="checkbox"]') || e.target.closest('.delete-btn')) return;
            startPriorityEdit(task, li, li.querySelector('.task-text'));
        });

        taskList.appendChild(li);
    });

    // обновляем статистику
    const allTasks = tasksModule.getTasks();
    const completedCount = allTasks.filter(t => t.completed).length;
    taskStats.textContent = `${completedCount} / ${allTasks.length} выполнено`;
}

// функция редактирования приоритета
function startPriorityEdit(task, li, taskTextElement) {
    // создаем выпадающий список
    const select = document.createElement('select');
    select.className = 'border rounded px-2 py-1 ml-2 text-sm';
    
    const priorities = ['low', 'medium', 'high'];
    const priorityLabels = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };
    
    // заполняем опции
    priorities.forEach(p => {
        const option = document.createElement('option');
        option.value = p;
        option.textContent = priorityLabels[p];
        if (task.priority === p) {
            option.selected = true;
        }
        select.appendChild(option);
    });
    
    // вставляем select после текста
    taskTextElement.insertAdjacentElement('afterend', select);
    select.focus();

    // функция сохранения приоритета
    const savePriority = () => {
        const newPriority = select.value;
        if (newPriority !== task.priority) {
            tasksModule.updateTaskPriority(task.id, newPriority);
            saveAndRender();
        }
        select.remove();
    };

    // обработчики событий для select
    select.addEventListener('change', savePriority);
    select.addEventListener('blur', savePriority);
    select.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            savePriority();
        }
    });
}

// обработчик изменения чекбокса
taskList.addEventListener('change', async (e) => {
    if (!e.target.matches('input[type="checkbox"]')) return;
    
    const li = e.target.closest('li');
    if (!li) return;
    
    const taskId = li.dataset.id;
    
    // меняем статус задачи
    tasksModule.toggleTask(taskId);
    
    // если задача с сервера, обновляем на сервере
    if (taskId.startsWith('server-')) {
        const realId = parseInt(taskId.replace('server-', ''), 10);
        const task = tasksModule.getTasks().find(t => t.id === taskId);
        if (task) {
            try {
                await updateTodo(realId, { completed: task.completed });
            } catch (error) {
                console.error('Ошибка при обновлении задачи на сервере:', error);
            }
        }
    }
    
    saveAndRender();
});

// обработчик удаления задачи
taskList.addEventListener('click', async (e) => {
    const deleteBtn = e.target.closest('.delete-btn');
    if (!deleteBtn) return;
    
    const li = deleteBtn.closest('li');
    if (!li) return;
    
    const taskId = li.dataset.id;
    
    // удаляем задачу
    tasksModule.deleteTask(taskId);
    
    // если задача с сервера, удаляем на сервере
    if (taskId.startsWith('server-')) {
        const realId = parseInt(taskId.replace('server-', ''), 10);
        try {
            await deleteTodo(realId);
        } catch (error) {
            console.error('Ошибка при удалении задачи на сервере:', error);
        }
    }
    
    saveAndRender();
});

// обработчик добавления задачи
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const text = taskInput.value.trim();
    if (!text) return;
    
    const priority = prioritySelect.value;
    
    // добавляем задачу локально
    tasksModule.addTask(text, priority);
    const newTask = tasksModule.getTasks().find(t => t.text === text && t.priority === priority);
    
    // сохраняем на сервере
    if (newTask) {
        try {
            const serverTask = await createTodo({
                title: newTask.text,
                completed: newTask.completed,
                userId: 1
            });
            newTask.id = `server-${serverTask.id}`;
        } catch (error) {
            console.error('Ошибка при создании задачи на сервере:', error);
        }
    }
    
    // очищаем форму
    taskInput.value = '';
    prioritySelect.value = 'medium';
    
    saveAndRender();
});

// обработчик фильтров
filterContainer.addEventListener('click', (e) => {
    const filterBtn = e.target.closest('[data-filter]');
    if (!filterBtn) return;
    
    const filter = filterBtn.dataset.filter;
    
    currentFilter = filter;
    saveFilter(filter);
    
    // обновляем активную кнопку
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    renderTasks();
});

// обработчик загрузки с сервера
fetchTodosBtn.addEventListener('click', async () => {
    const btn = fetchTodosBtn;
    
    // блокируем кнопку
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Загрузка...';
    
    try {
        // получаем задачи с сервера
        const serverTodos = await fetchTodos();
        
        // текущие задачи для проверки дубликатов
        const currentTasks = tasksModule.getTasks();
        const currentTexts = new Set(currentTasks.map(t => t.text.trim().toLowerCase()));
        
        let addedCount = 0;
        
        // добавляем новые задачи
        serverTodos.forEach(serverTodo => {
            const text = serverTodo.title.trim();
            if (!currentTexts.has(text.toLowerCase())) {
                tasksModule.addTask(text, 'medium');
                const newTask = tasksModule.getTasks().find(t => t.text === text);
                if (newTask) {
                    newTask.completed = serverTodo.completed;
                    newTask.id = `server-${serverTodo.id}`;
                    currentTexts.add(text.toLowerCase());
                    addedCount++;
                }
            }
        });
        
        // показываем результат
        if (addedCount > 0) {
            alert(`Загружено ${addedCount} новых задач!`);
        } else {
            alert('Все задачи уже существуют в списке.');
        }
        
        saveAndRender();
        
    } catch (error) {
        console.error('Ошибка при загрузке с сервера:', error);
        alert('Не удалось загрузить задачи. Попробуйте позже.');
    } finally {
        // разблокируем кнопку
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-download"></i> Загрузить с сервера';
    }
});

// обработчик очистки выполненных
clearCompletedBtn.addEventListener('click', async () => {
    if (!confirm('Вы уверены, что хотите удалить все выполненные задачи?')) return;
    
    const completedTasks = tasksModule.getTasks().filter(t => t.completed);
    
    // удаляем с сервера
    for (const task of completedTasks) {
        if (task.id.startsWith('server-')) {
            const realId = parseInt(task.id.replace('server-', ''), 10);
            try {
                await deleteTodo(realId);
            } catch (error) {
                console.error('Ошибка при удалении задачи с сервера:', error);
            }
        }
    }
    
    // удаляем локально
    tasksModule.deleteCompletedTasks();
    
    saveAndRender();
});