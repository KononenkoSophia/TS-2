import { EventManager } from './event-manager';
import { EventType } from './models';
import type { MeetingEvent, TaskEvent, ReminderEvent } from './models';

/**
 * Ініціалізація тестових даних
 */
export function seedData(manager: EventManager) {
    // 3 Зустрічі
    manager.addEvent<MeetingEvent>({
        type: EventType.MEETING,
        title: 'Щоденний мітинг',
        description: 'Обговорення планів на день з командою',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 24),
        location: 'Zoom',
        participants: ['Олег', 'Марина', 'Ігор']
    });

    manager.addEvent<MeetingEvent>({
        type: EventType.MEETING,
        title: 'Рев\'ю коду',
        description: 'Аналіз нового PR для модуля аутентифікації',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 26),
        location: 'Google Meet',
        participants: ['Марина', 'Андрій']
    });

    manager.addEvent<MeetingEvent>({
        type: EventType.MEETING,
        title: 'Планування спринту',
        description: 'Оцінка задач на наступні 2 тижні',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 48),
        location: 'Офіс, кімната 404',
        participants: ['Вся команда']
    });

    // 3 Завдання
    manager.addEvent<TaskEvent>({
        type: EventType.TASK,
        title: 'Виправити баг з кошиком',
        description: 'Товари не додаються при першому кліку',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 5),
        priority: 'high',
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 8)
    });

    manager.addEvent<TaskEvent>({
        type: EventType.TASK,
        title: 'Написати документацію',
        description: 'Документування API для мобільних розробників',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 12),
        priority: 'medium',
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 72)
    });

    manager.addEvent<TaskEvent>({
        type: EventType.TASK,
        title: 'Оновити бібліотеки',
        description: 'Перехід на нову версію React та Vite',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
        priority: 'low',
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10)
    });

    // 3 Нагадування
    manager.addEvent<ReminderEvent>({
        type: EventType.REMINDER,
        title: 'Забрати посилку',
        description: 'Посилка з Amazon на відділенні Нової пошти',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 2),
        snoozeCount: 0,
        isUrgent: true
    });

    manager.addEvent<ReminderEvent>({
        type: EventType.REMINDER,
        title: 'Записатись до стоматолога',
        description: 'Плановий огляд раз на півроку',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 30),
        snoozeCount: 2,
        isUrgent: false
    });

    manager.addEvent<ReminderEvent>({
        type: EventType.REMINDER,
        title: 'Купити подарунок',
        description: 'День народження у колеги в п\'ятницю',
        timestamp: new Date(Date.now() + 1000 * 60 * 60 * 40),
        snoozeCount: 1,
        isUrgent: false
    });
}
