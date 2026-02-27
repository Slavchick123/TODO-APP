// адрес API
const API_URL = 'https://jsonplaceholder.typicode.com/todos';

// функция для получения задач с сервера
export async function fetchTodos() {
    // делаем GET запрос
    const response = await fetch(`${API_URL}?_limit=10`);
    // проверяем ответ
    if (!response.ok) {
        throw new Error(`Ошибка загрузки: ${response.status}`);
    }
    // возвращаем данные в json
    return response.json();
}

// функция для создания задачи на сервере
export async function createTodo(todo) {
    // делаем POST запрос
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(todo)
    });
    // проверяем ответ
    if (!response.ok) {
        throw new Error('Не удалось создать задачу');
    }
    return response.json();
}

// функция для обновления задачи на сервере
export async function updateTodo(id, updates) {
    // делаем PATCH запрос
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
    });
    // проверяем ответ
    if (!response.ok) {
        throw new Error('Ошибка при обновлении задачи');
    }
    return response.json();
}

// функция для удаления задачи с сервера
export async function deleteTodo(id) {
    // делаем DELETE запрос
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
    });
    // проверяем ответ
    if (!response.ok) {
        throw new Error('Ошибка при удалении задачи');
    }
    return response.json();
}