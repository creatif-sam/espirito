import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import MoodPicker from './MoodPicker';
import TaskModal from './TaskModal';
import FreeTimeExportButton from './FreeTimeExportButton';

export interface PlannerTask {
  id: string;
  text: string;
  start: string;
  end: string;
  completed?: boolean;
  vision_id?: string;
  visibility?: 'private' | 'shared';
  owner_id?: string;
  source_day?: string;
  recurring?: {
    interval: number;
    unit: 'day' | 'week' | 'month';
    daysOfWeek: number[];
    until?: string;
  };
}

export default function DailyPlanner() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);
  const [morning, setMorning] = useState('');
  const [reflection, setReflection] = useState('');
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(true);
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<PlannerTask | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const dateKey = selectedDate.toISOString().split('T')[0];

  useEffect(() => {
    loadDay();
  }, [dateKey, user]);

  function shouldShowTask(task: PlannerTask, date: Date) {
    if (!task.recurring) return false;
    const dayOfWeek = date.getDay();
    const untilDate = task.recurring.until ? new Date(task.recurring.until) : null;
    if (untilDate && date > untilDate) return false;
    if (task.recurring.unit === 'day') return true;
    if (task.recurring.unit === 'week') return task.recurring.daysOfWeek.includes(dayOfWeek);
    if (task.recurring.unit === 'month') {
      const sourceDate = new Date(task.source_day || dateKey);
      return date.getDate() === sourceDate.getDate();
    }
    return false;
  }

  const loadDay = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Load today's data
      const { data: todayData } = await supabase
        .from('planner_days')
        .select('tasks, morning, reflection, mood, completed_task_ids')
        .eq('day', dateKey)
        .eq('user_id', user.id)
        .maybeSingle();

      // Load all days to find recurring tasks
      const { data: allDays } = await supabase
        .from('planner_days')
        .select('tasks, user_id, day')
        .eq('user_id', user.id)
        .not('tasks', 'is', null);

      const allUniqueTasks = new Map<string, PlannerTask>();

      // Add today's tasks
      if (Array.isArray(todayData?.tasks)) {
        todayData.tasks.forEach((t: PlannerTask) => {
          if (!t.owner_id) t.owner_id = user.id;
          if (t.visibility === undefined) t.visibility = 'private';
          allUniqueTasks.set(t.id, t);
        });
      }

      // Add recurring tasks from all days
      allDays?.forEach((dayRecord) => {
        if (Array.isArray(dayRecord.tasks)) {
          dayRecord.tasks.forEach((t: PlannerTask) => {
            if (t.recurring && !allUniqueTasks.has(t.id)) {
              // Check if task should show on this date
              if (shouldShowTask(t, selectedDate)) {
                if (!t.owner_id) t.owner_id = dayRecord.user_id;
                if (!t.source_day) t.source_day = dayRecord.day;
                if (t.visibility === undefined) t.visibility = 'private';
                allUniqueTasks.set(t.id, t);
              }
            }
          });
        }
      });

      setTasks(Array.from(allUniqueTasks.values()));
      setCompletedTaskIds(todayData?.completed_task_ids || []);
      setMorning(todayData?.morning ?? '');
      setReflection(todayData?.reflection ?? '');
      setMood(todayData?.mood ?? '');
    } catch (error) {
      console.error('Error loading day:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveDay = async (
    updatedTasks = tasks,
    updatedMorning = morning,
    updatedReflection = reflection,
    updatedMood = mood,
    updatedCompletedIds = completedTaskIds
  ) => {
    if (!user) return;
    try {
      await supabase.from('planner_days').upsert(
        {
          day: dateKey,
          user_id: user.id,
          tasks: updatedTasks,
          completed_task_ids: updatedCompletedIds,
          morning: updatedMorning,
          reflection: updatedReflection,
          mood: updatedMood,
          visibility: 'private',
        },
        { onConflict: 'user_id,day' }
      );
    } catch (error) {
      console.error('Error saving day:', error);
    }
  };

  const toggleComplete = (taskId: string) => {
    const updatedIds = completedTaskIds.includes(taskId)
      ? completedTaskIds.filter((id) => id !== taskId)
      : [...completedTaskIds, taskId];
    setCompletedTaskIds(updatedIds);
    saveDay(tasks, morning, reflection, mood, updatedIds);
  };

  const handleAddTask = (hour?: number) => {
    setSelectedHour(hour ?? 9);
    setEditingTask(null);
    setTaskModalVisible(true);
  };

  const handleEditTask = (task: PlannerTask) => {
    setEditingTask(task);
    setTaskModalVisible(true);
  };

  const handleSaveTask = async (task: PlannerTask) => {
    const updatedTasks = editingTask
      ? tasks.map((t) => (t.id === task.id ? task : t))
      : [...tasks, task];
    setTasks(updatedTasks);
    await saveDay(updatedTasks, morning, reflection, mood, completedTaskIds);
    setTaskModalVisible(false);
    setEditingTask(null);
  };

  const handleDeleteTask = async (taskId: string) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updatedTasks = tasks.filter((t) => t.id !== taskId);
          setTasks(updatedTasks);
          await saveDay(updatedTasks, morning, reflection, mood, completedTaskIds);
        },
      },
    ]);
  };

  const goToPrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const goToNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  const sortedTasks = [...tasks].sort((a, b) => {
    const aMin = parseInt(a.start.split(':')[0]) * 60 + parseInt(a.start.split(':')[1] || '0');
    const bMin = parseInt(b.start.split(':')[0]) * 60 + parseInt(b.start.split(':')[1] || '0');
    return aMin - bMin;
  });

  const completedCount = tasks.filter((t) => completedTaskIds.includes(t.id)).length;
  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Date Header */}
        <View style={styles.dateHeader}>
          <View>
            <Text style={styles.monthText}>
              {selectedDate.toLocaleString('default', { month: 'short' }).toUpperCase()}
            </Text>
            <View style={styles.dateRow}>
              <Text style={styles.dayNumber}>{selectedDate.getDate()}</Text>
              <Text style={styles.dayName}>
                {selectedDate.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.dateNav}>
            <TouchableOpacity onPress={goToPrevDay} style={styles.navButton}>
              <Ionicons name="chevron-back" size={24} color="#64748b" />
            </TouchableOpacity>
            <TouchableOpacity onPress={goToNextDay} style={styles.navButton}>
              <Ionicons name="chevron-forward" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Mood Picker */}
        <View style={styles.moodSection}>
          <MoodPicker
            selectedMood={mood}
            onSelect={(newMood) => {
              setMood(newMood);
              saveDay(tasks, morning, reflection, newMood, completedTaskIds);
            }}
          />
        </View>

        {/* Summary Stats */}
        <View style={styles.summaryCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="checkmark-circle" size={18} color="#3b82f6" />
              <View style={styles.statText}>
                <Text style={styles.statValue}>{completionRate}%</Text>
                <Text style={styles.statLabel}>Done</Text>
              </View>
            </View>
            <View style={[styles.statItem, styles.statBorder]}>
              <Ionicons name="list" size={18} color="#64748b" />
              <View style={styles.statText}>
                <Text style={styles.statValue}>{tasks.length}</Text>
                <Text style={styles.statLabel}>Events</Text>
              </View>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="time" size={18} color="#64748b" />
              <View style={styles.statText}>
                <Text style={styles.statValue}>
                  {tasks.length > 0 ? `${tasks.length}` : '0'}
                </Text>
                <Text style={styles.statLabel}>Tasks</Text>
              </View>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${completionRate}%` }]} />
          </View>
        </View>

        {/* Free Time Share Button */}
        <View style={styles.section}>
          <FreeTimeExportButton tasks={tasks} date={selectedDate} />
        </View>

        {/* Morning Intention */}
        <View style={styles.section}>
          <Text style={styles.sectionLabelSmall}>MORNING INTENTION</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Focus of the day..."
            value={morning}
            onChangeText={(text) => {
              setMorning(text);
              saveDay(tasks, text, reflection, mood, completedTaskIds);
            }}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabelSmall}>TODAY'S SCHEDULE</Text>
            <TouchableOpacity onPress={() => handleAddTask()} style={styles.addTaskButton}>
              <Ionicons name="add-circle" size={24} color="#7c3aed" />
            </TouchableOpacity>
          </View>
          {sortedTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#cbd5e1" />
              <Text style={styles.emptyText}>No tasks yet</Text>
              <TouchableOpacity onPress={() => handleAddTask()} style={styles.addFirstTaskButton}>
                <Text style={styles.addFirstTaskText}>Add your first task</Text>
              </TouchableOpacity>
            </View>
          ) : (
            sortedTasks.map((task) => {
              const isDone = completedTaskIds.includes(task.id);
              return (
                <TouchableOpacity
                  key={task.id}
                  style={styles.taskItem}
                  onPress={() => handleEditTask(task)}
                  activeOpacity={0.7}
                >
                  <View style={styles.taskContent}>
                    <Text style={styles.taskTime}>{task.start}</Text>
                    <View style={[styles.taskIndicator, isDone && styles.taskIndicatorDone]} />
                    <View style={styles.taskDetails}>
                      <Text style={[styles.taskText, isDone && styles.taskTextDone]}>
                        {task.text}
                        {task.recurring && ' ↻'}
                      </Text>
                      <Text style={styles.taskTimeRange}>
                        {task.start} — {task.end}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleComplete(task.id);
                    }}
                    style={[styles.taskCheckbox, isDone && styles.taskCheckboxDone]}
                  >
                    {isDone && <Ionicons name="checkmark" size={16} color="#fff" />}
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Evening Reflection */}
        <View style={styles.section}>
          <Text style={styles.sectionLabelSmall}>EVENING REFLECTION</Text>
          <TextInput
            style={styles.textArea}
            placeholder="How did today go?"
            value={reflection}
            onChangeText={(text) => {
              setReflection(text);
              saveDay(tasks, morning, text, mood, completedTaskIds);
            }}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Bottom padding for navbar */}
        <View style={{ height: 140 }} />
      </ScrollView>

      {/* Task Modal */}
      <TaskModal
        visible={taskModalVisible}
        task={editingTask}
        selectedHour={selectedHour}
        onSave={handleSaveTask}
        onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : undefined}
        onClose={() => {
          setTaskModalVisible(false);
          setEditingTask(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  monthText: {
    fontSize: 14,
    fontWeight: '300',
    color: '#94a3b8',
    letterSpacing: 3,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 4,
  },
  dayNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#0f172a',
    letterSpacing: -2,
  },
  dayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
  },
  dateNav: {
    flexDirection: 'row',
    gap: 4,
  },
  navButton: {
    padding: 8,
  },
  moodSection: {
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  statBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e2e8f0',
  },
  statText: {
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionLabelSmall: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#94a3b8',
    letterSpacing: 2,
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    fontSize: 15,
    color: '#0f172a',
    minHeight: 90,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  addTaskButton: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 12,
    marginBottom: 16,
  },
  addFirstTaskButton: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addFirstTaskText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  taskItem: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  taskContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  taskTime: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    width: 50,
  },
  taskIndicator: {
    width: 6,
    height: 40,
    borderRadius: 3,
    backgroundColor: '#7c3aed',
  },
  taskIndicatorDone: {
    backgroundColor: '#cbd5e1',
  },
  taskDetails: {
    flex: 1,
  },
  taskText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 4,
  },
  taskTextDone: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  taskTimeRange: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '500',
  },
  taskCheckbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCheckboxDone: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
});
