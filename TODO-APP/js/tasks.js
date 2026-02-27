// переменная для хранения задач
let tasks = [];

// инициализация задач
export const initializeTasks = (initialTasks) => {
    tasks = [...initialTasks];
};

// получить все задачи
export const getTasks = () => [...tasks];

// добавить новую задачу
export const addTask = (text, priority = 'medium') => {
    const newTask = {
        id: Date.now().toString(),
        text: text.trim(),
        completed: false,
        priority,
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
};

// обновить приоритет задачи
export const updateTaskPriority = (id, newPriority) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.priority = newPriority;
    }
};

// переключить статус задачи
export const toggleTask = (id) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
    }
};

// удалить задачу
export const deleteTask = (id) => {
    tasks = tasks.filter(t => t.id !== id);
};

// удалить выполненные задачи
export const deleteCompletedTasks = () => {
    tasks = tasks.filter(t => !t.completed);
};

// получить задачи по фильтру
export const getTasksByFilter = (filter) => {
    switch (filter) {
        case 'active':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        case 'all':
        default:
            return tasks;
    }
};