/**
 * Базова модель події
 */
export interface BaseEvent {
    readonly id: string;
    readonly createdAt: Date;
    title: string;
    description: string;
    timestamp: Date;
}

/**
 * Типи подій для Discriminated Union
 */
export const EventType = {
    MEETING: 'meeting',
    TASK: 'task',
    REMINDER: 'reminder'
} as const;

export type EventType = (typeof EventType)[keyof typeof EventType];

/**
 * Зустріч
 */
export interface MeetingEvent extends BaseEvent {
    readonly type: typeof EventType.MEETING;
    location: string;
    participants: string[];
}

/**
 * Завдання
 */
export interface TaskEvent extends BaseEvent {
    readonly type: typeof EventType.TASK;
    priority: 'low' | 'medium' | 'high';
    deadline: Date;
}

/**
 * Нагадування
 */
export interface ReminderEvent extends BaseEvent {
    readonly type: typeof EventType.REMINDER;
    snoozeCount: number;
    isUrgent: boolean;
}

/**
 * Discriminated Union всіх типів подій
 */
export type AppEvent = MeetingEvent | TaskEvent | ReminderEvent;

/**
 * Type Guards
 */
export function isMeetingEvent(event: AppEvent): event is MeetingEvent {
    return event.type === EventType.MEETING;
}

export function isTaskEvent(event: AppEvent): event is TaskEvent {
    return event.type === EventType.TASK;
}

export function isReminderEvent(event: AppEvent): event is ReminderEvent {
    return event.type === EventType.REMINDER;
}

/**
 * Utility Types для створення та оновлення
 */
export type CreateEventInput<T extends AppEvent> = Omit<T, 'id' | 'createdAt'>;

export type UpdateEventInput<T extends AppEvent> = Partial<Omit<T, 'id' | 'createdAt' | 'type'>>;

/**
 * Mapped Type для словника подій, згрупованих за типом
 */
export type EventGroupedMap = {
    [K in EventType]: AppEvent[];
};

/**
 * Conditional Type прикладу (для демонстрації)
 * Визначає тип додаткових полів залежно від типу події
 */
export type EventExtraFields<T extends EventType> = 
    T extends typeof EventType.MEETING ? Pick<MeetingEvent, 'location' | 'participants'> :
    T extends typeof EventType.TASK ? Pick<TaskEvent, 'priority' | 'deadline'> :
    T extends typeof EventType.REMINDER ? Pick<ReminderEvent, 'snoozeCount' | 'isUrgent'> :
    never;
