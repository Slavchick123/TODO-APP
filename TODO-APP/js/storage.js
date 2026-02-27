// ключи для хранилища
const STORAGE_KEYS = {
    TASKS: 'todo_app_tasks',
    FILTER: 'todo_app_filter'
};

// загрузить задачи из localStorage
export const loadTasks = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.TASKS);
    return stored ? JSON.parse(stored) : [];
};

// сохранить задачи в localStorage
export const saveTasks = (tasks) => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
};

// загрузить фильтр из sessionStorage
export const loadFilter = () => {
    return sessionStorage.getItem(STORAGE_KEYS.FILTER) || 'all';
};

// сохранить фильтр в sessionStorage
export const saveFilter = (filter) => {
    sessionStorage.setItem(STORAGE_KEYS.FILTER, filter);
};