import './style.css';
import { EventManager } from './event-manager';
import { seedData } from './data';
import { 
    EventType, 
    isMeetingEvent, 
    isTaskEvent, 
    isReminderEvent 
} from './models';
import type { AppEvent, MeetingEvent, TaskEvent, ReminderEvent } from './models';

// Ініціалізація менеджера
const manager = new EventManager();
seedData(manager);

// Стан фільтра
let currentFilter: EventType | 'all' = 'all';

// DOM Елементи
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div class="header-actions">
    <h1>Advanced Event Manager</h1>
    <button id="btn-create-event" class="btn-create">Створити подію</button>
  </div>
  
  <!-- Modal -->
  <div id="event-modal" class="modal-overlay" style="display: none;">
    <div class="modal-content">
      <h3 id="modal-title">Створити подію</h3>
      <form id="add-form">
        <div class="form-group">
            <label>Тип події</label>
            <select id="event-type">
                <option value="meeting">Зустріч</option>
                <option value="task">Завдання</option>
                <option value="reminder">Нагадування</option>
            </select>
        </div>
        <div class="form-group">
            <label>Назва</label>
            <input type="text" id="event-title" required />
        </div>
        <div class="form-group">
            <label>Опис</label>
            <textarea id="event-desc" required rows="3"></textarea>
        </div>
        
        <!-- Специфічні поля -->
        <div id="meeting-fields" class="type-fields">
            <div class="form-group">
                <label>Локація</label>
                <input type="text" id="event-location" />
            </div>
            <div class="form-group">
                <label>Учасники (через кому)</label>
                <input type="text" id="event-participants" />
            </div>
        </div>
        <div id="task-fields" class="type-fields" style="display: none;">
            <div class="form-group">
                <label>Пріоритет</label>
                <select id="event-priority">
                    <option value="low">Низький</option>
                    <option value="medium">Середній</option>
                    <option value="high">Критичний</option>
                </select>
            </div>
        </div>
        <div id="reminder-fields" class="type-fields" style="display: none;">
            <div class="form-group checkbox-group">
                <label><input type="checkbox" id="event-urgent" /> Терміново</label>
            </div>
        </div>

        <div class="modal-actions">
            <button type="button" id="btn-cancel-modal" class="btn-cancel">Скасувати</button>
            <button type="submit" class="btn-save">Зберегти</button>
        </div>
      </form>
    </div>
  </div>
  
  <div class="filters">
    <button id="filter-all" class="active">Усі</button>
    <button id="filter-meeting">Зустрічі</button>
    <button id="filter-task">Завдання</button>
    <button id="filter-reminder">Нагадування</button>
  </div>

  <div id="event-list" class="event-list"></div>
  
  <div id="notification" class="notification"></div>
`;

const eventListContainer = document.querySelector<HTMLDivElement>('#event-list')!;
const notification = document.querySelector<HTMLDivElement>('#notification')!;

/**
 * Рендеринг списку подій
 */
function renderEvents() {
    let events: AppEvent[];
    
    if (currentFilter === 'all') {
        events = manager.getAllEvents();
    } else {
        // Використання generic-методу для отримання подій за типом
        events = manager.getEventsByType(currentFilter);
    }

    eventListContainer.innerHTML = '';

    if (events.length === 0) {
        eventListContainer.innerHTML = '<p style="color: #666; grid-column: 1/-1;">Подій не знайдено.</p>';
        return;
    }

    events.forEach(event => {
        const card = document.createElement('div');
        card.className = `event-card ${event.type}`;
        
        let detailsHtml = `
            <span>🕒 ${event.timestamp.toLocaleString()}</span>
        `;

        // Використання Type Guards для специфічних полів
        if (isMeetingEvent(event)) {
            detailsHtml += `
                <span>📍 <strong>Локація:</strong> ${event.location}</span>
                <span>👥 <strong>Учасники:</strong> ${event.participants.join(', ')}</span>
            `;
        } else if (isTaskEvent(event)) {
            const priorityColors = { low: '#888', medium: '#3b82f6', high: '#ef4444' };
            detailsHtml += `
                <span>⚡ <strong>Пріоритет:</strong> <span style="color: ${priorityColors[event.priority]}">${event.priority}</span></span>
                <span>📅 <strong>Дедлайн:</strong> ${event.deadline.toLocaleString()}</span>
            `;
        } else if (isReminderEvent(event)) {
            detailsHtml += `
                <span>🔔 <strong>Відкладено:</strong> ${event.snoozeCount} разів</span>
                ${event.isUrgent ? '<span style="color: #ef4444; font-weight: bold;">⚠️ ТЕРМІНОВО</span>' : ''}
            `;
        }

        card.innerHTML = `
            <div class="event-type-badge">${event.type}</div>
            <h3 class="event-title">${event.title}</h3>
            <p class="event-desc">${event.description}</p>
            <div class="event-details">
                ${detailsHtml}
            </div>
            <div class="event-actions">
                <button class="btn-update" data-id="${event.id}">Редагувати</button>
                <button class="btn-delete" data-id="${event.id}">Видалити</button>
            </div>
        `;

        eventListContainer.appendChild(card);
    });

    // Навішуємо обробники на кнопки
    setupCardListeners();
}

/**
 * Обробники кнопок карток
 */
function setupCardListeners() {
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = (e.target as HTMLButtonElement).dataset.id!;
            try {
                manager.deleteEvent(id);
                showNotification('Подію видалено', 'success');
                renderEvents();
            } catch (error) {
                if (error instanceof Error) showNotification(error.message, 'error');
            }
        });
    });

    document.querySelectorAll('.btn-update').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = (e.target as HTMLButtonElement).dataset.id!;
            openEditModal(id);
        });
    });
}

/**
 * Повідомлення
 */
function showNotification(message: string, type: 'success' | 'error') {
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

/**
 * Фільтрація
 */
function setupFilters() {
    const filterBtns = {
        'all': document.querySelector('#filter-all')!,
        [EventType.MEETING]: document.querySelector('#filter-meeting')!,
        [EventType.TASK]: document.querySelector('#filter-task')!,
        [EventType.REMINDER]: document.querySelector('#filter-reminder')!
    };

    Object.entries(filterBtns).forEach(([key, btn]) => {
        btn.addEventListener('click', () => {
            currentFilter = key as EventType | 'all';
            
            // Оновлення активного класу
            Object.values(filterBtns).forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            renderEvents();
        });
    });
}

// Початковий запуск
setupFilters();
setupAddForm();
renderEvents();

let editingEventId: string | null = null;

function setupAddForm() {
    const modal = document.getElementById('event-modal')!;
    const btnCreate = document.getElementById('btn-create-event')!;
    const btnCancel = document.getElementById('btn-cancel-modal')!;
    const modalTitle = document.getElementById('modal-title')!;
    const typeSelect = document.getElementById('event-type') as HTMLSelectElement;
    
    const meetingFields = document.getElementById('meeting-fields')!;
    const taskFields = document.getElementById('task-fields')!;
    const reminderFields = document.getElementById('reminder-fields')!;
    
    function toggleFields() {
        meetingFields.style.display = 'none';
        taskFields.style.display = 'none';
        reminderFields.style.display = 'none';
        
        if (typeSelect.value === 'meeting') meetingFields.style.display = 'flex';
        else if (typeSelect.value === 'task') taskFields.style.display = 'flex';
        else if (typeSelect.value === 'reminder') reminderFields.style.display = 'flex';
    }

    typeSelect.addEventListener('change', toggleFields);

    btnCreate.addEventListener('click', () => {
        editingEventId = null;
        modalTitle.textContent = 'Створити подію';
        typeSelect.disabled = false;
        (document.getElementById('add-form') as HTMLFormElement).reset();
        typeSelect.value = 'meeting';
        toggleFields();
        modal.style.display = 'flex';
    });

    btnCancel.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    const form = document.getElementById('add-form') as HTMLFormElement;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const type = typeSelect.value as EventType;
        const title = (document.getElementById('event-title') as HTMLInputElement).value;
        const description = (document.getElementById('event-desc') as HTMLInputElement).value;
        
        try {
            if (editingEventId) {
                // Оновлення
                if (type === 'meeting') {
                    manager.updateEvent<MeetingEvent>(editingEventId, {
                        title, description,
                        location: (document.getElementById('event-location') as HTMLInputElement).value || 'Не вказано',
                        participants: (document.getElementById('event-participants') as HTMLInputElement).value.split(',').map(s => s.trim()).filter(Boolean)
                    });
                } else if (type === 'task') {
                    manager.updateEvent<TaskEvent>(editingEventId, {
                        title, description,
                        priority: (document.getElementById('event-priority') as HTMLSelectElement).value as 'low'|'medium'|'high'
                    });
                } else if (type === 'reminder') {
                    manager.updateEvent<ReminderEvent>(editingEventId, {
                        title, description,
                        isUrgent: (document.getElementById('event-urgent') as HTMLInputElement).checked
                    });
                }
                showNotification('Подію оновлено!', 'success');
            } else {
                // Створення
                const timestamp = new Date(Date.now() + 86400000); // Tomorrow
                if (type === 'meeting') {
                    manager.addEvent<MeetingEvent>({
                        type: EventType.MEETING,
                        title, description, timestamp,
                        location: (document.getElementById('event-location') as HTMLInputElement).value || 'Не вказано',
                        participants: (document.getElementById('event-participants') as HTMLInputElement).value.split(',').map(s => s.trim()).filter(Boolean)
                    });
                } else if (type === 'task') {
                    manager.addEvent<TaskEvent>({
                        type: EventType.TASK,
                        title, description, timestamp,
                        priority: (document.getElementById('event-priority') as HTMLSelectElement).value as 'low'|'medium'|'high',
                        deadline: new Date(Date.now() + 86400000 * 2)
                    });
                } else if (type === 'reminder') {
                    manager.addEvent<ReminderEvent>({
                        type: EventType.REMINDER,
                        title, description, timestamp,
                        snoozeCount: 0,
                        isUrgent: (document.getElementById('event-urgent') as HTMLInputElement).checked
                    });
                }
                showNotification('Подію успішно додано!', 'success');
            }
            
            modal.style.display = 'none';
            renderEvents();
        } catch (error) {
            if (error instanceof Error) showNotification(error.message, 'error');
        }
    });
}

function openEditModal(id: string) {
    const event = manager.getEventById(id);
    if (!event) return;
    
    editingEventId = id;
    const modal = document.getElementById('event-modal')!;
    const modalTitle = document.getElementById('modal-title')!;
    const typeSelect = document.getElementById('event-type') as HTMLSelectElement;
    
    modalTitle.textContent = 'Редагувати подію';
    typeSelect.value = event.type;
    typeSelect.disabled = true; // Забороняємо змінювати тип
    
    // Викликаємо change event для показу потрібних полів
    typeSelect.dispatchEvent(new Event('change'));
    
    (document.getElementById('event-title') as HTMLInputElement).value = event.title;
    (document.getElementById('event-desc') as HTMLTextAreaElement).value = event.description;
    
    if (isMeetingEvent(event)) {
        (document.getElementById('event-location') as HTMLInputElement).value = event.location;
        (document.getElementById('event-participants') as HTMLInputElement).value = event.participants.join(', ');
    } else if (isTaskEvent(event)) {
        (document.getElementById('event-priority') as HTMLSelectElement).value = event.priority;
    } else if (isReminderEvent(event)) {
        (document.getElementById('event-urgent') as HTMLInputElement).checked = event.isUrgent;
    }
    
    modal.style.display = 'flex';
}

// Демонстрація Advanced-можливостей у консолі
console.log('--- ADVANCED TS DEMO ---');
console.log('Згруповані події (Mapped Type):', manager.getEventsGroupedByType());
const task = manager.getEventsByType(EventType.TASK)[0];
if (task) {
    console.log('Перевірка Readonly ID (спробуйте змінити в коді):', task.id);
    // task.id = 'new-id'; // Error: Cannot assign to 'id' because it is a read-only property.
}
