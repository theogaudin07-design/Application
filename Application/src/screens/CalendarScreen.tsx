/**
 * Calendrier - Vue Jour / Semaine / Mois / Année
 * Événements et tâches visibles directement dans chaque vue
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { getStudyDates } from '../services/creatureStats';
import {
  loadCalendarMethod,
  saveCalendarMethod,
  type CalendarMethodConfig,
  type SRSMethodType,
} from '../services/calendarStorage';
import {
  getTasksForDate,
  addTask,
  toggleTask,
  updateTask,
  getAllDatesWithTasks,
  getTasksForDateRange,
  type CalendarTask,
} from '../services/calendarTasksStorage';
import { typography } from '../theme/typography';

const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

type ViewMode = 'day' | 'week' | 'month' | 'year';

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getWeekDates(centerDate: Date): Date[] {
  const date = new Date(centerDate);
  const day = date.getDay();
  const start = new Date(date);
  start.setDate(date.getDate() - day);
  const result: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    result.push(d);
  }
  return result;
}

export function CalendarScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const [method, setMethod] = useState<CalendarMethodConfig | null>(null);
  const [studyDates, setStudyDates] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [focusDate, setFocusDate] = useState(new Date());
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(toDateStr(new Date()));
  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [tasksByDate, setTasksByDate] = useState<Record<string, CalendarTask[]>>({});
  const [datesWithTasks, setDatesWithTasks] = useState<Set<string>>(new Set());
  const [newTaskText, setNewTaskText] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarTask | null>(null);
  const [eventForm, setEventForm] = useState({ title: '', startHour: 9, endHour: 10, description: '', links: '' });

  const todayStr = toDateStr(new Date());

  const load = useCallback(async () => {
    const [m, dates] = await Promise.all([loadCalendarMethod(), getStudyDates()]);
    setMethod(m);
    setStudyDates(new Set(dates));
  }, []);

  const loadTasks = useCallback(async (dateStr: string) => {
    const t = await getTasksForDate(dateStr);
    setTasks(t);
  }, []);

  const loadDatesWithTasks = useCallback(async () => {
    const dates = await getAllDatesWithTasks();
    setDatesWithTasks(new Set(dates));
  }, []);

  const loadTasksForRange = useCallback(async (startStr: string, endStr: string) => {
    const byDate = await getTasksForDateRange(startStr, endStr);
    setTasksByDate(byDate);
  }, []);

  useEffect(() => {
    if (selectedDate) loadTasks(selectedDate);
    else setTasks([]);
  }, [selectedDate, loadTasks]);

  useEffect(() => {
    load();
    loadDatesWithTasks();
  }, [load, loadDatesWithTasks]);

  useEffect(() => {
    if (viewMode === 'week') {
      const week = getWeekDates(focusDate);
      loadTasksForRange(toDateStr(week[0]), toDateStr(week[6]));
    } else if (viewMode === 'month') {
      const y = focusDate.getFullYear();
      const m = focusDate.getMonth();
      const start = `${y}-${String(m + 1).padStart(2, '0')}-01`;
      const end = toDateStr(new Date(y, m + 1, 0));
      loadTasksForRange(start, end);
    } else if (viewMode === 'year') {
      loadDatesWithTasks();
    }
  }, [viewMode, focusDate, loadTasksForRange, loadDatesWithTasks]);

  const handleSaveMethod = async (config: CalendarMethodConfig) => {
    await saveCalendarMethod(config);
    setMethod(config);
    setShowMethodModal(false);
  };

  const handleDayPress = (dateStr: string) => {
    setSelectedDate(dateStr);
    setFocusDate(new Date(dateStr + 'T12:00:00'));
  };

  const handleAddTask = async () => {
    if (!selectedDate || !newTaskText.trim()) return;
    await addTask(selectedDate, newTaskText.trim());
    setNewTaskText('');
    setShowAddTask(false);
    await loadTasks(selectedDate);
    await loadDatesWithTasks();
    if (viewMode === 'week') {
      const week = getWeekDates(focusDate);
      await loadTasksForRange(toDateStr(week[0]), toDateStr(week[6]));
    } else if (viewMode === 'month') {
      const y = focusDate.getFullYear();
      const m = focusDate.getMonth();
      await loadTasksForRange(`${y}-${String(m + 1).padStart(2, '0')}-01`, toDateStr(new Date(y, m + 1, 0)));
    }
  };

  const openEventModal = (task?: CalendarTask) => {
    if (task) {
      setEditingEvent(task);
      setEventForm({
        title: task.text,
        startHour: task.startHour ?? new Date(task.createdAt).getHours(),
        endHour: task.endHour ?? (task.startHour ?? 12) + 1,
        description: task.description ?? '',
        links: task.links?.join('\n') ?? '',
      });
    } else {
      setEditingEvent(null);
      setEventForm({ title: '', startHour: 9, endHour: 10, description: '', links: '' });
    }
    setShowEventModal(true);
  };

  const handleSaveEvent = async () => {
    if (!selectedDate || !eventForm.title.trim()) return;
    if (editingEvent) {
      const links = eventForm.links.trim().split(/\s+/).filter(Boolean);
      await updateTask(selectedDate, editingEvent.id, {
        text: eventForm.title.trim(),
        title: eventForm.title.trim(),
        startHour: eventForm.startHour,
        endHour: eventForm.endHour,
        description: eventForm.description.trim() || undefined,
        links: links.length ? links : undefined,
      });
    } else {
      const links = eventForm.links.trim().split(/\s+/).filter(Boolean);
      await addTask(selectedDate, eventForm.title.trim(), {
        text: eventForm.title.trim(),
        startHour: eventForm.startHour,
        endHour: eventForm.endHour,
        description: eventForm.description.trim() || undefined,
        links: links.length ? links : undefined,
      });
    }
    setShowEventModal(false);
    await loadTasks(selectedDate!);
    if (viewMode === 'week') {
      const week = getWeekDates(focusDate);
      await loadTasksForRange(toDateStr(week[0]), toDateStr(week[6]));
    } else if (viewMode === 'month') {
      const y = focusDate.getFullYear();
      const m = focusDate.getMonth();
      await loadTasksForRange(`${y}-${String(m + 1).padStart(2, '0')}-01`, toDateStr(new Date(y, m + 1, 0)));
    }
  };

  const handleToggleTask = async (taskId: string) => {
    if (!selectedDate) return;
    await toggleTask(selectedDate, taskId);
    loadTasks(selectedDate);
  };

  const navPrev = () => {
    const d = new Date(focusDate);
    if (viewMode === 'day') d.setDate(d.getDate() - 1);
    else if (viewMode === 'week') d.setDate(d.getDate() - 7);
    else if (viewMode === 'month') d.setMonth(d.getMonth() - 1);
    else d.setFullYear(d.getFullYear() - 1);
    setFocusDate(d);
    if (viewMode === 'day') setSelectedDate(toDateStr(d));
  };

  const navNext = () => {
    const d = new Date(focusDate);
    if (viewMode === 'day') d.setDate(d.getDate() + 1);
    else if (viewMode === 'week') d.setDate(d.getDate() + 7);
    else if (viewMode === 'month') d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
    setFocusDate(d);
    if (viewMode === 'day') setSelectedDate(toDateStr(d));
  };

  const getNavTitle = () => {
    if (viewMode === 'day') return new Date(focusDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (viewMode === 'week') {
      const week = getWeekDates(focusDate);
      return `${week[0].getDate()}-${week[6].getDate()} ${MONTHS[week[0].getMonth()]} ${week[0].getFullYear()}`;
    }
    if (viewMode === 'month') return `${MONTHS[focusDate.getMonth()]} ${focusDate.getFullYear()}`;
    return `${focusDate.getFullYear()}`;
  };

  if (!method) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
        <Text style={[styles.loading, { color: theme.colors.textSecondary }]}>Chargement…</Text>
      </SafeAreaView>
    );
  }

  const methodLabel = method.type === 'sm2' ? 'SM-2' : method.type === 'method_j' ? 'Méthode J' : 'Personnalisé';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
      <Text style={[styles.title, { color: theme.colors.text }]}>📅 Calendrier</Text>

      <View style={[styles.viewModeRow, { backgroundColor: theme.colors.surfaceMuted }]}>
        {(['day', 'week', 'month', 'year'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.viewModeBtn, viewMode === m && { backgroundColor: theme.colors.primary }]}
            onPress={() => {
              setViewMode(m);
              if (m === 'day') setSelectedDate(toDateStr(focusDate));
            }}
          >
            <Text style={[styles.viewModeText, { color: viewMode === m ? theme.colors.buttonText : theme.colors.text }]}>
              {m === 'day' ? 'Jour' : m === 'week' ? 'Semaine' : m === 'month' ? 'Mois' : 'Année'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.navRow, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity onPress={navPrev} style={styles.navBtn}>
          <Text style={[styles.navBtnText, { color: theme.colors.primary }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: theme.colors.text }]} numberOfLines={1}>
          {getNavTitle()}
        </Text>
        <TouchableOpacity onPress={navNext} style={styles.navBtn}>
          <Text style={[styles.navBtnText, { color: theme.colors.primary }]}>→</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={[styles.syncBanner, { backgroundColor: theme.colors.surfaceMuted, borderColor: theme.colors.border }]}
        onPress={() => openEventModal()}
      >
        <Text style={[styles.syncBannerText, { color: theme.colors.textSecondary }]}>
          📅 Sync Apple/Android/Google bientôt dispo (Expo Calendar/API) • touche ici pour créer un événement
        </Text>
      </TouchableOpacity>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {viewMode === 'day' && (
          <DayView
            date={focusDate}
            tasks={tasks}
            selectedDate={selectedDate}
            showAddTask={showAddTask}
            newTaskText={newTaskText}
            onSetNewTaskText={setNewTaskText}
            onSetShowAddTask={setShowAddTask}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onSelectDate={handleDayPress}
            onOpenEventModal={() => openEventModal()}
            onEditEvent={openEventModal}
            theme={theme}
            styles={styles}
          />
        )}

        {viewMode === 'week' && (
          <WeekView
            focusDate={focusDate}
            tasksByDate={tasksByDate}
            selectedDate={selectedDate}
            showAddTask={showAddTask}
            newTaskText={newTaskText}
            onSetNewTaskText={setNewTaskText}
            onSetShowAddTask={setShowAddTask}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onSelectDate={handleDayPress}
            onOpenEventModal={() => openEventModal()}
            onEditEvent={openEventModal}
            theme={theme}
            styles={styles}
          />
        )}

        {viewMode === 'month' && (
          <MonthView
            focusDate={focusDate}
            tasksByDate={tasksByDate}
            studyDates={studyDates}
            selectedDate={selectedDate}
            showAddTask={showAddTask}
            newTaskText={newTaskText}
            onSetNewTaskText={setNewTaskText}
            onSetShowAddTask={setShowAddTask}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onSelectDate={handleDayPress}
            onOpenEventModal={() => openEventModal()}
            onEditEvent={openEventModal}
            theme={theme}
            styles={styles}
          />
        )}

        {viewMode === 'year' && (
          <YearView
            year={focusDate.getFullYear()}
            datesWithTasks={datesWithTasks}
            onSelectMonth={(m) => {
              setFocusDate(new Date(focusDate.getFullYear(), m, 1));
              setViewMode('month');
            }}
            theme={theme}
            styles={styles}
          />
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.methodChip, { backgroundColor: theme.colors.surface }]}
        onPress={() => setShowMethodModal(true)}
      >
        <Text style={[styles.methodChipText, { color: theme.colors.primary }]}>{methodLabel}</Text>
      </TouchableOpacity>

      <MethodModal
        visible={showMethodModal}
        current={method}
        onClose={() => setShowMethodModal(false)}
        onSave={handleSaveMethod}
        theme={theme}
      />

      <EventModal
        visible={showEventModal}
        eventForm={eventForm}
        setEventForm={setEventForm}
        onSave={handleSaveEvent}
        onClose={() => { setShowEventModal(false); setEditingEvent(null); }}
        selectedDate={selectedDate}
        theme={theme}
      />
    </SafeAreaView>
  );
}

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6);

function getTaskHour(task: CalendarTask): number {
  if (task.startHour != null && task.startHour >= 0 && task.startHour <= 23) return task.startHour;
  try {
    return new Date(task.createdAt).getHours();
  } catch {
    return 12;
  }
}

function getTaskHourRange(task: CalendarTask): string {
  const start = getTaskHour(task);
  const end = task.endHour != null ? task.endHour : Math.min(23, start + 1);
  return `${start}h-${end}h`;
}

function DayView({
  date,
  tasks,
  selectedDate,
  showAddTask,
  newTaskText,
  onSetNewTaskText,
  onSetShowAddTask,
  onAddTask,
  onToggleTask,
  onSelectDate,
  onOpenEventModal,
  onEditEvent,
  theme,
  styles,
}: {
  date: Date;
  tasks: CalendarTask[];
  selectedDate: string | null;
  showAddTask: boolean;
  newTaskText: string;
  onSetNewTaskText: (s: string) => void;
  onSetShowAddTask: (b: boolean) => void;
  onAddTask: () => void;
  onToggleTask: (id: string) => void;
  onSelectDate: (d: string) => void;
  onOpenEventModal: () => void;
  onEditEvent: (task: CalendarTask) => void;
  theme: ReturnType<typeof useTheme>['theme'];
  styles: ReturnType<typeof createStyles>;
}) {
  const tasksByHour: Record<number, CalendarTask[]> = {};
  HOURS.forEach((h) => { tasksByHour[h] = []; });
  tasks.forEach((t) => {
    const h = getTaskHour(t);
    const slot = HOURS.includes(h) ? h : 12;
    tasksByHour[slot].push(t);
  });

  return (
    <View style={[styles.agendaCard, { backgroundColor: theme.colors.surface }]}>
      <Text style={[styles.agendaDate, { color: theme.colors.text }]}>
        {date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
      </Text>
      <View style={styles.timeGrid}>
        {HOURS.map((h) => (
          <View key={h} style={[styles.timeRow, { borderBottomColor: theme.colors.border }]}>
            <Text style={[styles.timeLabel, { color: theme.colors.textSecondary }]}>{h}h</Text>
            <View style={styles.timeContent}>
              {tasksByHour[h].map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.taskChip, { backgroundColor: theme.colors.primary + '20' }]}
                  onPress={() => onToggleTask(t.id)}
                  onLongPress={() => onEditEvent(t)}
                >
                  <View style={styles.taskChipBody}>
                    <Text style={[styles.taskChipTitle, { color: theme.colors.text }, t.done && styles.taskDone]} numberOfLines={1}>
                      {t.text}
                    </Text>
                    <Text style={[styles.taskChipMeta, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                      {getTaskHourRange(t)}{t.links?.length ? ` • ${t.links.length} lien(s)` : ''}
                    </Text>
                    {!!t.description && (
                      <Text style={[styles.taskChipDesc, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                        {t.description}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.taskCheck, { color: theme.colors.primary }]}>{t.done ? '✓' : '○'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </View>
      {showAddTask ? (
        <View style={styles.addTaskRow}>
          <TextInput
            style={[styles.taskInput, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}
            placeholder="Nouvelle tâche..."
            placeholderTextColor={theme.colors.textMuted}
            value={newTaskText}
            onChangeText={onSetNewTaskText}
            autoFocus
            onSubmitEditing={onAddTask}
            returnKeyType="done"
          />
          <TouchableOpacity style={[styles.addTaskBtn, { backgroundColor: theme.colors.primary }]} onPress={onAddTask} disabled={!newTaskText.trim()}>
            <Text style={[styles.addTaskBtnText, { color: theme.colors.buttonText }]}>✓</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.cancelAddBtn, { borderColor: theme.colors.border }]} onPress={() => { onSetShowAddTask(false); onSetNewTaskText(''); }}>
            <Text style={[styles.cancelAddText, { color: theme.colors.textSecondary }]}>Annuler</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.addButtonsRow}>
          <TouchableOpacity style={[styles.plusBtn, { borderColor: theme.colors.primary + '60' }]} onPress={() => onSetShowAddTask(true)}>
            <Text style={[styles.plusBtnText, { color: theme.colors.primary }]}>+ Tâche rapide</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.plusBtn, styles.plusBtnEvent, { borderColor: theme.colors.secondary + '80', backgroundColor: theme.colors.secondary + '15' }]} onPress={onOpenEventModal}>
            <Text style={[styles.plusBtnText, { color: theme.colors.secondary }]}>+ Événement détaillé</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function WeekView({
  focusDate,
  tasksByDate,
  selectedDate,
  showAddTask,
  newTaskText,
  onSetNewTaskText,
  onSetShowAddTask,
  onAddTask,
  onToggleTask,
  onSelectDate,
  onOpenEventModal,
  onEditEvent,
  theme,
  styles,
}: {
  focusDate: Date;
  tasksByDate: Record<string, CalendarTask[]>;
  selectedDate: string | null;
  showAddTask: boolean;
  newTaskText: string;
  onSetNewTaskText: (s: string) => void;
  onSetShowAddTask: (b: boolean) => void;
  onAddTask: () => void;
  onToggleTask: (id: string) => void;
  onSelectDate: (d: string) => void;
  onOpenEventModal: () => void;
  onEditEvent: (task: CalendarTask) => void;
  theme: ReturnType<typeof useTheme>['theme'];
  styles: ReturnType<typeof createStyles>;
}) {
  const weekDays = getWeekDates(focusDate);
  const { width } = Dimensions.get('window');
  const cellWidth = Math.max(36, (width - 56) / 7);

  return (
    <View style={styles.weekContainer}>
      <View style={styles.weekTimeGrid}>
        <View style={[styles.weekTimeHeader, { borderBottomColor: theme.colors.border }]}>
          <View style={[styles.weekTimeCorner, { width: 40 }]} />
          {weekDays.map((d) => {
            const ds = toDateStr(d);
            const isSelected = selectedDate === ds;
            return (
              <TouchableOpacity
                key={ds}
                style={[
                  styles.weekTimeDayHeader,
                  { width: cellWidth - 2, backgroundColor: isSelected ? theme.colors.primary + '25' : theme.colors.surface },
                ]}
                onPress={() => onSelectDate(ds)}
              >
                <Text style={[styles.weekDayName, { color: theme.colors.textSecondary }]}>{DAYS[d.getDay()].slice(0, 2)}</Text>
                <Text style={[styles.weekDayNum, { color: theme.colors.text }]}>{d.getDate()}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {HOURS.map((h) => (
          <View key={h} style={[styles.weekTimeRow, { borderBottomColor: theme.colors.border }]}>
            <Text style={[styles.weekTimeLabel, { color: theme.colors.textSecondary }]}>{h}h</Text>
            {weekDays.map((d) => {
              const ds = toDateStr(d);
              const dayTasks = (tasksByDate[ds] ?? []).filter((t) => getTaskHour(t) === h);
              return (
                <TouchableOpacity
                  key={ds}
                  style={[styles.weekTimeCell, { width: cellWidth - 2 }]}
                  onPress={() => onSelectDate(ds)}
                >
                  {dayTasks.map((t) => (
                    <TouchableOpacity
                      key={t.id}
                      style={[styles.weekTaskDot, { backgroundColor: t.done ? theme.colors.textMuted : theme.colors.primary }]}
                      onPress={() => onToggleTask(t.id)}
                    />
                  ))}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
      {selectedDate && (
        <View style={[styles.weekTasksCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.weekTasksTitle, { color: theme.colors.text }]}>
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })}
          </Text>
          {(tasksByDate[selectedDate] ?? []).map((t) => (
            <TouchableOpacity key={t.id} style={[styles.taskRow, { borderBottomColor: theme.colors.border }]} onPress={() => onToggleTask(t.id)}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.taskText, { color: theme.colors.text }, t.done && styles.taskDone]}>{t.text}</Text>
                <Text style={[styles.taskSubText, { color: theme.colors.textSecondary }]}>
                  {getTaskHourRange(t)}{t.links?.length ? ` • ${t.links.length} lien(s)` : ''}
                </Text>
                {!!t.description && (
                  <Text style={[styles.taskSubText, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                    {t.description}
                  </Text>
                )}
              </View>
              <Text style={[styles.taskCheck, { color: theme.colors.primary }]}>{t.done ? '✓' : '○'}</Text>
            </TouchableOpacity>
          ))}
          {showAddTask ? (
            <View style={styles.addTaskRow}>
              <TextInput
                style={[styles.taskInput, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}
                placeholder="Nouvelle tâche..."
                placeholderTextColor={theme.colors.textMuted}
                value={newTaskText}
                onChangeText={onSetNewTaskText}
                autoFocus
                onSubmitEditing={onAddTask}
                returnKeyType="done"
              />
              <TouchableOpacity style={[styles.addTaskBtn, { backgroundColor: theme.colors.primary }]} onPress={onAddTask} disabled={!newTaskText.trim()}>
                <Text style={[styles.addTaskBtnText, { color: theme.colors.buttonText }]}>✓</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelAddBtn, { borderColor: theme.colors.border }]} onPress={() => { onSetShowAddTask(false); onSetNewTaskText(''); }}>
                <Text style={[styles.cancelAddText, { color: theme.colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.addButtonsRow}>
              <TouchableOpacity style={[styles.plusBtn, { borderColor: theme.colors.primary + '60' }]} onPress={() => onSetShowAddTask(true)}>
                <Text style={[styles.plusBtnText, { color: theme.colors.primary }]}>+ Tâche</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.plusBtn, styles.plusBtnEvent, { borderColor: theme.colors.secondary + '80', backgroundColor: theme.colors.secondary + '15' }]} onPress={onOpenEventModal}>
                <Text style={[styles.plusBtnText, { color: theme.colors.secondary }]}>+ Événement</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function EventModal({
  visible,
  eventForm,
  setEventForm,
  onSave,
  onClose,
  selectedDate,
  theme,
}: {
  visible: boolean;
  eventForm: { title: string; startHour: number; endHour: number; description: string; links: string };
  setEventForm: (f: typeof eventForm) => void;
  onSave: () => void;
  onClose: () => void;
  selectedDate: string | null;
  theme: ReturnType<typeof useTheme>['theme'];
}) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const s = eventModalStyles;
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={[s.eventModalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <View style={[s.eventModalContent, { backgroundColor: theme.colors.surface }]}>
          <View style={[s.eventModalHeader, { borderBottomColor: theme.colors.border }]}>
            <Text style={[s.eventModalTitle, { color: theme.colors.text }]}>Événement</Text>
            <TouchableOpacity onPress={onClose}><Text style={{ fontSize: 22, color: theme.colors.textSecondary }}>✕</Text></TouchableOpacity>
          </View>
          <ScrollView style={s.eventModalScroll} keyboardShouldPersistTaps="handled">
            <Text style={[s.eventModalLabel, { color: theme.colors.textSecondary }]}>Titre</Text>
            <TextInput
              style={[s.eventModalInput, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Ex: Révision bio"
              placeholderTextColor={theme.colors.textMuted}
              value={eventForm.title}
              onChangeText={(v) => setEventForm({ ...eventForm, title: v })}
            />
            <Text style={[s.eventModalLabel, { color: theme.colors.textSecondary }]}>Heure de début</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.hourPicker}>
              {hours.map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[s.hourChip, eventForm.startHour === h && { backgroundColor: theme.colors.primary }]}
                  onPress={() => setEventForm({ ...eventForm, startHour: h })}
                >
                  <Text style={[s.hourChipText, { color: eventForm.startHour === h ? '#fff' : theme.colors.text }]}>{h}h</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={[s.eventModalLabel, { color: theme.colors.textSecondary }]}>Heure de fin</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.hourPicker}>
              {hours.map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[s.hourChip, eventForm.endHour === h && { backgroundColor: theme.colors.primary }]}
                  onPress={() => setEventForm({ ...eventForm, endHour: h })}
                >
                  <Text style={[s.hourChipText, { color: eventForm.endHour === h ? '#fff' : theme.colors.text }]}>{h}h</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={[s.eventModalLabel, { color: theme.colors.textSecondary }]}>Description</Text>
            <TextInput
              style={[s.eventModalInput, s.eventModalTextArea, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Notes, détails..."
              placeholderTextColor={theme.colors.textMuted}
              value={eventForm.description}
              onChangeText={(v) => setEventForm({ ...eventForm, description: v })}
              multiline
              numberOfLines={3}
            />
            <Text style={[s.eventModalLabel, { color: theme.colors.textSecondary }]}>Liens (un par ligne)</Text>
            <TextInput
              style={[s.eventModalInput, s.eventModalTextArea, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="https://..."
              placeholderTextColor={theme.colors.textMuted}
              value={eventForm.links}
              onChangeText={(v) => setEventForm({ ...eventForm, links: v })}
              multiline
            />
            <TouchableOpacity style={[s.syncHint, { backgroundColor: theme.colors.surfaceMuted }]}>
              <Text style={[s.syncHintText, { color: theme.colors.textSecondary }]}>📅 Sync Apple/Google : bientôt disponible</Text>
            </TouchableOpacity>
            <View style={s.eventModalButtons}>
              <TouchableOpacity onPress={onClose}><Text style={{ color: theme.colors.textSecondary }}>Annuler</Text></TouchableOpacity>
              <TouchableOpacity style={[s.eventModalSave, { backgroundColor: theme.colors.primary }]} onPress={onSave} disabled={!eventForm.title.trim()}>
                <Text style={[s.eventModalSaveText, { color: theme.colors.buttonText }]}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const eventModalStyles = StyleSheet.create({
  eventModalOverlay: { flex: 1, justifyContent: 'flex-end' },
  eventModalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  eventModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  eventModalTitle: { fontSize: 18, fontFamily: typography.fontFamily.bold },
  eventModalScroll: { padding: 20 },
  eventModalLabel: { fontSize: 13, marginBottom: 8, fontFamily: typography.fontFamily.semiBold },
  eventModalInput: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 16 },
  eventModalTextArea: { minHeight: 80 },
  hourPicker: { marginBottom: 16 },
  hourChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, marginRight: 8, backgroundColor: '#f0f0f0' },
  hourChipText: { fontSize: 14, fontFamily: typography.fontFamily.semiBold },
  syncHint: { padding: 14, borderRadius: 12, marginBottom: 20 },
  syncHintText: { fontSize: 13 },
  eventModalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
  eventModalSave: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  eventModalSaveText: { fontSize: 16, fontFamily: typography.fontFamily.semiBold },
});

function MonthView({
  focusDate,
  tasksByDate,
  studyDates,
  selectedDate,
  showAddTask,
  newTaskText,
  onSetNewTaskText,
  onSetShowAddTask,
  onAddTask,
  onToggleTask,
  onSelectDate,
  onOpenEventModal,
  onEditEvent,
  theme,
  styles,
}: {
  focusDate: Date;
  tasksByDate: Record<string, CalendarTask[]>;
  studyDates: Set<string>;
  selectedDate: string | null;
  showAddTask: boolean;
  newTaskText: string;
  onSetNewTaskText: (s: string) => void;
  onSetShowAddTask: (b: boolean) => void;
  onAddTask: () => void;
  onToggleTask: (id: string) => void;
  onSelectDate: (d: string) => void;
  onOpenEventModal: () => void;
  onEditEvent: (task: CalendarTask) => void;
  theme: ReturnType<typeof useTheme>['theme'];
  styles: ReturnType<typeof createStyles>;
}) {
  const year = focusDate.getFullYear();
  const month = focusDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const todayStr = toDateStr(new Date());

  return (
    <View style={styles.monthContainer}>
      <View style={styles.weekdayRow}>
        {DAYS.map((d) => (
          <Text key={d} style={[styles.weekday, { color: theme.colors.textSecondary }]}>{d.slice(0, 2)}</Text>
        ))}
      </View>
      <View style={styles.calendarGrid}>
        {days.map((d, i) => {
          if (d === null) return <View key={`e-${i}`} style={styles.dayCell} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const studied = studyDates.has(dateStr);
          const hasTasks = (tasksByDate[dateStr] ?? []).length > 0;
          const isToday = dateStr === todayStr;
          const isSelected = selectedDate === dateStr;
          return (
            <TouchableOpacity
              key={dateStr}
              style={[
                styles.dayCell,
                studied && { backgroundColor: theme.colors.primary + '30' },
                isToday && { borderWidth: 2, borderColor: theme.colors.primary },
                isSelected && { backgroundColor: theme.colors.primary + '20' },
              ]}
              onPress={() => onSelectDate(dateStr)}
            >
              <Text style={[styles.dayNum, { color: theme.colors.text }, studied && { color: theme.colors.primary, fontWeight: '700' }]}>{d}</Text>
              <View style={styles.dayDots}>
                {studied && <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} />}
                {hasTasks && (tasksByDate[dateStr] ?? []).slice(0, 3).map((t) => (
                  <View key={t.id} style={[styles.dot, { backgroundColor: theme.colors.secondary }]} />
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.colors.primary + '30' }]} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Révisé</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.colors.secondary }]} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>Tâches</Text>
        </View>
      </View>

      {selectedDate && (
        <View style={[styles.agendaCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.agendaDate, { color: theme.colors.text }]}>
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
          {(tasksByDate[selectedDate] ?? []).map((t) => (
            <TouchableOpacity key={t.id} style={[styles.taskRow, { borderBottomColor: theme.colors.border }]} onPress={() => onToggleTask(t.id)} onLongPress={() => onEditEvent(t)}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.taskText, { color: theme.colors.text }, t.done && styles.taskDone]}>{t.text}</Text>
                <Text style={[styles.taskSubText, { color: theme.colors.textSecondary }]}>
                  {getTaskHourRange(t)}{t.links?.length ? ` • ${t.links.length} lien(s)` : ''}
                </Text>
                {!!t.description && (
                  <Text style={[styles.taskSubText, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                    {t.description}
                  </Text>
                )}
              </View>
              <Text style={[styles.taskCheck, { color: theme.colors.primary }]}>{t.done ? '✓' : '○'}</Text>
            </TouchableOpacity>
          ))}
          {showAddTask ? (
            <View style={styles.addTaskRow}>
              <TextInput
                style={[styles.taskInput, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}
                placeholder="Nouvelle tâche..."
                placeholderTextColor={theme.colors.textMuted}
                value={newTaskText}
                onChangeText={onSetNewTaskText}
                autoFocus
                onSubmitEditing={onAddTask}
                returnKeyType="done"
              />
              <TouchableOpacity style={[styles.addTaskBtn, { backgroundColor: theme.colors.primary }]} onPress={onAddTask} disabled={!newTaskText.trim()}>
                <Text style={[styles.addTaskBtnText, { color: theme.colors.buttonText }]}>✓</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelAddBtn, { borderColor: theme.colors.border }]} onPress={() => { onSetShowAddTask(false); onSetNewTaskText(''); }}>
                <Text style={[styles.cancelAddText, { color: theme.colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.addButtonsRow}>
              <TouchableOpacity style={[styles.plusBtn, { borderColor: theme.colors.primary + '60' }]} onPress={() => onSetShowAddTask(true)}>
                <Text style={[styles.plusBtnText, { color: theme.colors.primary }]}>+ Tâche</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.plusBtn, styles.plusBtnEvent, { borderColor: theme.colors.secondary + '80', backgroundColor: theme.colors.secondary + '15' }]} onPress={onOpenEventModal}>
                <Text style={[styles.plusBtnText, { color: theme.colors.secondary }]}>+ Événement</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function YearView({
  year,
  datesWithTasks,
  onSelectMonth,
  theme,
  styles,
}: {
  year: number;
  datesWithTasks: Set<string>;
  onSelectMonth: (month: number) => void;
  theme: ReturnType<typeof useTheme>['theme'];
  styles: ReturnType<typeof createStyles>;
}) {
  const { width } = Dimensions.get('window');
  const cellSize = (width - 48) / 4;

  return (
    <View style={styles.yearContainer}>
      <Text style={[styles.yearTitle, { color: theme.colors.text }]}>{year}</Text>
      <View style={styles.yearGrid}>
        {MONTHS.map((name, i) => {
          const hasTasks = [...datesWithTasks].some((d) => d.startsWith(`${year}-${String(i + 1).padStart(2, '0')}`));
          return (
            <TouchableOpacity
              key={i}
              style={[styles.yearMonthCell, { width: cellSize - 8, height: cellSize - 8, backgroundColor: theme.colors.surface }]}
              onPress={() => onSelectMonth(i)}
            >
              <Text style={[styles.yearMonthText, { color: theme.colors.text }]}>{name}</Text>
              {hasTasks && <View style={[styles.yearDot, { backgroundColor: theme.colors.primary }]} />}
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={[styles.yearHint, { color: theme.colors.textSecondary }]}>Appuie sur un mois pour voir le détail</Text>
    </View>
  );
}

interface MethodModalProps {
  visible: boolean;
  current: CalendarMethodConfig;
  onClose: () => void;
  onSave: (config: CalendarMethodConfig) => void;
  theme: ReturnType<typeof useTheme>['theme'];
}

function MethodModal({ visible, current, onClose, onSave, theme }: MethodModalProps) {
  const [type, setType] = useState<SRSMethodType>(current.type);
  const [customInput, setCustomInput] = useState((current.customIntervals ?? [1, 2, 7, 30]).join(', '));
  const styles = createStyles(theme);

  const handleSave = () => {
    if (type === 'custom') {
      const intervals = customInput.split(/[,;\s]+/).map((s) => parseInt(s.trim(), 10)).filter((n) => !isNaN(n) && n > 0);
      if (intervals.length > 0) onSave({ type: 'custom', customIntervals: intervals });
    } else if (type === 'method_j') { onSave({ type: 'method_j', methodJIntervals: [1, 2, 7, 30] }); }
    else { onSave({ type: 'sm2' }); }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Méthode de répétition</Text>
          {(['sm2', 'method_j', 'custom'] as const).map((t) => (
            <TouchableOpacity key={t} style={[styles.option, type === t && { backgroundColor: theme.colors.primary + '20' }]} onPress={() => setType(t)}>
              <Text style={[styles.optionTitle, { color: theme.colors.text }]}>
                {t === 'sm2' ? 'SM-2 (adaptatif)' : t === 'method_j' ? 'Méthode des J' : 'Personnalisé'}
              </Text>
            </TouchableOpacity>
          ))}
          {type === 'custom' && (
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Jours séparés par des virgules"
              placeholderTextColor={theme.colors.textSecondary}
              value={customInput}
              onChangeText={setCustomInput}
            />
          )}
          <View style={styles.modalButtons}>
            <TouchableOpacity onPress={onClose}><Text style={{ color: theme.colors.textSecondary }}>Annuler</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSave}>
              <Text style={[styles.saveBtnText, { color: theme.colors.buttonText }]}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    title: { fontSize: 22, fontFamily: typography.fontFamily.bold, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
    viewModeRow: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 12, borderRadius: 12, padding: 4 },
    viewModeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
    viewModeText: { fontSize: 13, fontFamily: typography.fontFamily.semiBold },
    navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, marginBottom: 8 },
    navBtn: { padding: 8 },
    navBtnText: { fontSize: 22, fontFamily: typography.fontFamily.bold },
    navTitle: { fontSize: 16, fontFamily: typography.fontFamily.semiBold, flex: 1, textAlign: 'center' },
    syncBanner: { marginHorizontal: 20, marginBottom: 8, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
    syncBannerText: { fontSize: 12, fontFamily: typography.fontFamily.medium },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 80 },
    loading: { textAlign: 'center', marginTop: 48 },
    methodChip: { position: 'absolute', bottom: 20, right: 20, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    methodChipText: { fontSize: 13, fontFamily: typography.fontFamily.semiBold },
    weekdayRow: { flexDirection: 'row', paddingHorizontal: 12 }, weekday: { flex: 1, textAlign: 'center', fontSize: 11, marginBottom: 4 },
    calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8 },
    dayCell: { width: `${100 / 7}%`, aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 8, margin: 2 },
    dayNum: { fontSize: 14 }, dot: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
    dayDots: { flexDirection: 'row', gap: 2, marginTop: 2 },
    legend: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, gap: 20 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendDot: { width: 10, height: 10, borderRadius: 5 }, legendText: { fontSize: 12 },
    monthContainer: { marginHorizontal: 12, marginBottom: 20 },
    weekContainer: { marginHorizontal: 12, marginBottom: 20 },
    weekHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    weekDayCol: { alignItems: 'center', paddingVertical: 12, borderRadius: 12, margin: 2 },
    weekDayName: { fontSize: 10 }, weekDayNum: { fontSize: 14, fontFamily: typography.fontFamily.bold },
    weekDot: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
    weekTimeGrid: { marginBottom: 12 },
    weekTimeHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
    weekTimeCorner: {},
    weekTimeDayHeader: { alignItems: 'center', paddingVertical: 6, borderRadius: 8, marginHorizontal: 1 },
    weekTimeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1 },
    weekTimeLabel: { width: 40, fontSize: 11, fontFamily: typography.fontFamily.semiBold },
    weekTimeCell: { minHeight: 28, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
    weekTaskDot: { width: 6, height: 6, borderRadius: 3 },
    weekTasksCard: { padding: 16, borderRadius: 16, marginTop: 8 },
    weekTasksTitle: { fontSize: 16, fontFamily: typography.fontFamily.bold, marginBottom: 12 },
    agendaCard: { marginHorizontal: 20, marginTop: 16, padding: 20, borderRadius: 16 },
    agendaDate: { fontSize: 16, fontFamily: typography.fontFamily.bold, marginBottom: 16 },
    timeGrid: { marginBottom: 16 },
    timeRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, minHeight: 44 },
    timeLabel: { width: 40, fontSize: 13, fontFamily: typography.fontFamily.semiBold },
    timeContent: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
    taskChip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, maxWidth: '100%' },
    taskChipBody: { flex: 1, minWidth: 0 },
    taskChipTitle: { fontSize: 14, fontFamily: typography.fontFamily.semiBold },
    taskChipMeta: { fontSize: 11, marginTop: 1 },
    taskChipDesc: { fontSize: 11, marginTop: 1 },
    taskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
    taskText: { flex: 1, fontSize: 15 }, taskDone: { textDecorationLine: 'line-through', opacity: 0.7 },
    taskSubText: { fontSize: 12, marginTop: 2 },
    taskCheck: { fontSize: 18, marginLeft: 8 },
    addTaskRow: { flexDirection: 'row', marginTop: 12, gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' },
    taskInput: { flex: 1, minWidth: 180, borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16 },
    addTaskBtn: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
    addTaskBtnText: { fontSize: 22, color: '#fff', fontFamily: typography.fontFamily.bold },
    cancelAddBtn: { marginTop: 8, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1 },
    cancelAddText: { fontSize: 14, fontFamily: typography.fontFamily.semiBold },
    addButtonsRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
    plusBtn: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center', borderWidth: 2, borderStyle: 'dashed' },
    plusBtnEvent: {},
    plusBtnText: { fontSize: 15, fontFamily: typography.fontFamily.semiBold },
    yearContainer: { padding: 20 },
    yearTitle: { fontSize: 24, fontFamily: typography.fontFamily.bold, textAlign: 'center', marginBottom: 20 },
    yearGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
    yearMonthCell: { justifyContent: 'center', alignItems: 'center', borderRadius: 14 },
    yearMonthText: { fontSize: 15, fontFamily: typography.fontFamily.semiBold },
    yearDot: { width: 8, height: 8, borderRadius: 4, position: 'absolute', bottom: 8 },
    yearHint: { fontSize: 13, textAlign: 'center', marginTop: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalBox: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
    modalTitle: { fontSize: 18, fontFamily: typography.fontFamily.bold, marginBottom: 20 },
    option: { padding: 16, borderRadius: 12, marginBottom: 12 },
    optionTitle: { fontSize: 16, fontFamily: typography.fontFamily.semiBold },
    input: { borderWidth: 1, borderRadius: 12, padding: 14, marginTop: 12, marginBottom: 20 },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
    saveBtn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
    saveBtnText: { fontSize: 16, fontFamily: typography.fontFamily.semiBold },
  });
}
