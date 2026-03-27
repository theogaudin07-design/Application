/**
 * Événements et tâches du calendrier
 * Format: date (YYYY-MM-DD) -> liste d'événements/tâches
 * Événements détaillés : heure, description, liens
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = '@calendar_task_';

export interface CalendarTask {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
  /** Heure de début (0-23), optionnel */
  startHour?: number;
  /** Heure de fin (0-23), optionnel */
  endHour?: number;
  /** Description détaillée */
  description?: string;
  /** Liens (URLs) */
  links?: string[];
  /** Titre court (alias de text pour compat) */
  title?: string;
}

export async function getTasksForDate(dateStr: string): Promise<CalendarTask[]> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + dateStr);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}
  return [];
}

/** Retourne toutes les dates qui ont au moins une tâche */
export async function getAllDatesWithTasks(): Promise<string[]> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    return keys
      .filter((k) => k.startsWith(PREFIX))
      .map((k) => k.replace(PREFIX, ''));
  } catch {
    return [];
  }
}

/** Tâches groupées par date pour une plage donnée */
export async function getTasksForDateRange(
  startStr: string,
  endStr: string
): Promise<Record<string, CalendarTask[]>> {
  const result: Record<string, CalendarTask[]> = {};
  const allDates = await getAllDatesWithTasks();
  const start = new Date(startStr).getTime();
  const end = new Date(endStr + 'T23:59:59').getTime();
  const inRange = allDates.filter((d) => {
    const t = new Date(d).getTime();
    return t >= start && t <= end;
  });
  for (const dateStr of inRange) {
    result[dateStr] = await getTasksForDate(dateStr);
  }
  return result;
}

export async function saveTasksForDate(dateStr: string, tasks: CalendarTask[]): Promise<void> {
  await AsyncStorage.setItem(PREFIX + dateStr, JSON.stringify(tasks));
}

export interface AddEventOptions {
  text: string;
  startHour?: number;
  endHour?: number;
  description?: string;
  links?: string[];
}

export async function addTask(dateStr: string, text: string, options?: Partial<AddEventOptions>): Promise<CalendarTask> {
  const tasks = await getTasksForDate(dateStr);
  const opts = options ?? {};
  const task: CalendarTask = {
    id: Date.now().toString(),
    text: opts.text ?? text,
    done: false,
    createdAt: new Date().toISOString(),
    startHour: opts.startHour ?? new Date().getHours(),
    endHour: opts.endHour,
    description: opts.description,
    links: opts.links?.length ? opts.links : undefined,
    title: opts.text ?? text,
  };
  tasks.push(task);
  await saveTasksForDate(dateStr, tasks);
  return task;
}

export async function toggleTask(dateStr: string, taskId: string): Promise<void> {
  const tasks = await getTasksForDate(dateStr);
  const t = tasks.find((x) => x.id === taskId);
  if (t) {
    t.done = !t.done;
    await saveTasksForDate(dateStr, tasks);
  }
}

export async function removeTask(dateStr: string, taskId: string): Promise<void> {
  const tasks = (await getTasksForDate(dateStr)).filter((x) => x.id !== taskId);
  await saveTasksForDate(dateStr, tasks);
}

export async function updateTask(dateStr: string, taskId: string, updates: Partial<Pick<CalendarTask, 'text' | 'done' | 'startHour' | 'endHour' | 'description' | 'links' | 'title'>>): Promise<void> {
  const tasks = await getTasksForDate(dateStr);
  const t = tasks.find((x) => x.id === taskId);
  if (t) {
    Object.assign(t, updates);
    await saveTasksForDate(dateStr, tasks);
  }
}
