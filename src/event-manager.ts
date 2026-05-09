import { EventType } from './models';
import type { 
    AppEvent, 
    EventGroupedMap, 
    CreateEventInput, 
    UpdateEventInput 
} from './models';

/**
 * Generic функція для пошуку елемента за id
 */
export function findById<T extends { id: string }>(items: T[], id: string): T | undefined {
    return items.find(item => item.id === id);
}

/**
 * Класи помилок
 */
export class EventManagerError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'EventManagerError';
    }
}

export class EventNotFoundError extends EventManagerError {
    constructor(id: string) {
        super(`Подію з ID "${id}" не знайдено.`);
    }
}

/**
 * Менеджер подій
 */
export class EventManager {
    private events: AppEvent[] = [];

    /**
     * Додати подію
     */
    addEvent<T extends AppEvent>(input: CreateEventInput<T>): T {
        // Проста валідація
        if (!input.title || input.title.length < 3) {
            throw new EventManagerError('Назва події має бути не менше 3 символів.');
        }

        const newEvent = {
            ...input,
            id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
            createdAt: new Date()
        } as unknown as T;

        this.events.push(newEvent);
        return newEvent;
    }

    /**
     * Видалити подію
     */
    deleteEvent(id: string): void {
        const index = this.events.findIndex(e => e.id === id);
        if (index === -1) {
            throw new EventNotFoundError(id);
        }
        this.events.splice(index, 1);
    }

    /**
     * Оновити подію
     */
    updateEvent<T extends AppEvent>(id: string, updates: UpdateEventInput<T>): T {
        const event = findById(this.events, id);
        if (!event) {
            throw new EventNotFoundError(id);
        }

        // Оновлюємо поля (крім id, createdAt та type, які ми виключили в UpdateEventInput)
        Object.assign(event, updates);
        return event as T;
    }

    /**
     * Отримати всі події
     */
    getAllEvents(): AppEvent[] {
        return [...this.events];
    }

    /**
     * Generic-метод для отримання подій за типом
     */
    getEventsByType<T extends EventType>(type: T): Extract<AppEvent, { type: T }>[] {
        return this.events.filter(e => e.type === type) as Extract<AppEvent, { type: T }>[];
    }

    /**
     * Фільтрація подій за довільною умовою
     */
    filterEvents(predicate: (event: AppEvent) => boolean): AppEvent[] {
        return this.events.filter(predicate);
    }

    /**
     * Отримати події, згруповані за типом (Mapped Type / Record)
     */
    getEventsGroupedByType(): EventGroupedMap {
        const groups: EventGroupedMap = {
            [EventType.MEETING]: [],
            [EventType.TASK]: [],
            [EventType.REMINDER]: []
        };

        this.events.forEach(event => {
            groups[event.type].push(event);
        });

        return groups;
    }

    /**
     * Отримати подію за ID
     */
    getEventById(id: string): AppEvent | undefined {
        return findById(this.events, id);
    }
}
