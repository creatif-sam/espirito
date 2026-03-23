import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { PlannerTask } from './DailyPlanner';

interface TaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (task: PlannerTask) => void;
  onDelete?: () => void;
  task?: PlannerTask | null;
  selectedHour?: number | null;
}

export default function TaskModal({
  visible,
  onClose,
  onSave,
  onDelete,
  task,
  selectedHour,
}: TaskModalProps) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [visionId, setVisionId] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'shared'>('private');
  const [visions, setVisions] = useState<any[]>([]);

  useEffect(() => {
    if (visible) {
      loadVisions();
      if (task) {
        setText(task.text || '');
        
        // Parse task times
        if (task.start) {
          const [hours, minutes] = task.start.split(':').map(Number);
          const newStart = new Date();
          newStart.setHours(hours, minutes, 0, 0);
          setStartTime(newStart);
        }
        if (task.end) {
          const [hours, minutes] = task.end.split(':').map(Number);
          const newEnd = new Date();
          newEnd.setHours(hours, minutes, 0, 0);
          setEndTime(newEnd);
        }
        
        setVisionId(task.vision_id || '');
        setVisibility(task.visibility || 'private');
      } else if (selectedHour !== null && selectedHour !== undefined) {
        const newStart = new Date();
        newStart.setHours(selectedHour, 0, 0, 0);
        setStartTime(newStart);
        
        // Set end time to +1 hour
        const newEnd = new Date(newStart);
        newEnd.setHours(newStart.getHours() + 1);
        setEndTime(newEnd);
      }
    }
  }, [visible, task, selectedHour]);

  const loadVisions = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('visions')
        .select('*')
        .eq('owner_id', user.id)
        .eq('is_archived', false)
        .order('title', { ascending: true });

      setVisions(data || []);
    } catch (error) {
      console.error('Error loading visions:', error);
    }
  };

  const handleStartTimeChange = (event: any, selectedDate?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartTime(selectedDate);
      // Automatically set end time to +1 hour
      const newEnd = new Date(selectedDate);
      newEnd.setHours(selectedDate.getHours() + 1);
      setEndTime(newEnd);
    }
  };

  const handleEndTimeChange = (event: any, selectedDate?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEndTime(selectedDate);
    }
  };

  const formatTime = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const handleSave = () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Task text is required');
      return;
    }

    const savedTask: PlannerTask = {
      id: task?.id || `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: text.trim(),
      start: formatTime(startTime),
      end: formatTime(endTime),
      vision_id: visionId || undefined,
      visibility,
      completed: task?.completed || false,
      owner_id: user?.id,
    };

    onSave(savedTask);
    resetForm();
  };

  const resetForm = () => {
    setText('');
    const newStart = new Date();
    newStart.setHours(9, 0, 0, 0);
    setStartTime(newStart);
    const newEnd = new Date();
    newEnd.setHours(10, 0, 0, 0);
    setEndTime(newEnd);
    setVisionId('');
    setVisibility('private');
  };

  const calculateDuration = () => {
    const minutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{task ? 'Edit Task' : 'New Task'}</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.field}>
            <Text style={styles.label}>Task</Text>
            <TextInput
              style={[styles.input, styles.titleInput]}
              placeholder="What needs to be done?"
              value={text}
              onChangeText={setText}
              multiline
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Time</Text>
            <View style={styles.timeRow}>
              <View style={styles.timeInput}>
                <Text style={styles.timeLabel}>Start</Text>
                <TouchableOpacity
                  style={styles.timeButton}
                  onPress={() => setShowStartPicker(true)}
                >
                  <Ionicons name="time-outline" size={18} color="#7c3aed" />
                  <Text style={styles.timeText}>{formatTime(startTime)}</Text>
                </TouchableOpacity>
              </View>
              <Ionicons name="arrow-forward" size={20} color="#9ca3af" />
              <View style={styles.timeInput}>
                <Text style={styles.timeLabel}>End</Text>
                <TouchableOpacity
                  style={styles.timeButton}
                  onPress={() => setShowEndPicker(true)}
                >
                  <Ionicons name="time-outline" size={18} color="#7c3aed" />
                  <Text style={styles.timeText}>{formatTime(endTime)}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.durationBadge}>
                <Text style={styles.durationText}>{calculateDuration()}</Text>
              </View>
            </View>
          </View>

          {/* iOS: Show inline pickers */}
          {Platform.OS === 'ios' && showStartPicker && (
            <DateTimePicker
              value={startTime}
              mode="time"
              display="spinner"
              onChange={handleStartTimeChange}
            />
          )}

          {Platform.OS === 'ios' && showEndPicker && (
            <DateTimePicker
              value={endTime}
              mode="time"
              display="spinner"
              onChange={handleEndTimeChange}
            />
          )}

          {/* Android: Show modal pickers */}
          {Platform.OS === 'android' && showStartPicker && (
            <DateTimePicker
              value={startTime}
              mode="time"
              display="default"
              onChange={handleStartTimeChange}
            />
          )}

          {Platform.OS === 'android' && showEndPicker && (
            <DateTimePicker
              value={endTime}
              mode="time"
              display="default"
              onChange={handleEndTimeChange}
            />
          )}

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={visionId}
              onValueChange={(value) => setVisionId(value)}
              style={styles.picker}
            >
              <Picker.Item label="None" value="" />
              {visions.map((vision) => (
                <Picker.Item
                  key={vision.id}
                  label={`${vision.icon_emoji || '🎯'} ${vision.title}`}
                  value={vision.id}
                />
              ))}
            </Picker>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Visibility</Text>
            <View style={styles.visibilityButtons}>
              <TouchableOpacity
                style={[
                  styles.visibilityButton,
                  visibility === 'private' && styles.visibilityButtonActive,
                ]}
                onPress={() => setVisibility('private')}
              >
                <Ionicons
                  name="lock-closed"
                  size={16}
                  color={visibility === 'private' ? '#fff' : '#6b7280'}
                />
                <Text
                  style={[
                    styles.visibilityText,
                    visibility === 'private' && styles.visibilityTextActive,
                  ]}
                >
                  Private
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.visibilityButton,
                  visibility === 'shared' && styles.visibilityButtonActive,
                ]}
                onPress={() => setVisibility('shared')}
              >
                <Ionicons
                  name="people"
                  size={16}
                  color={visibility === 'shared' ? '#fff' : '#6b7280'}
                />
                <Text
                  style={[
                    styles.visibilityText,
                    visibility === 'shared' && styles.visibilityTextActive,
                  ]}
                >
                  Shared
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Delete button for existing tasks */}
          {task && onDelete && (
            <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
              <Text style={styles.deleteText}>Delete Task</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7c3aed',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  titleInput: {
    fontSize: 18,
    fontWeight: '500',
    minHeight: 60,
    textAlignVertical: 'top',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
  },
  timeText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  durationBadge: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7c3aed',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
  },
  visionScroll: {
    flexDirection: 'row',
  },
  visionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  visionChipActive: {
    backgroundColor: '#ede9fe',
    borderWidth: 2,
    borderColor: '#7c3aed',
  },
  visionEmoji: {
    fontSize: 14,
  },
  visionText: {
    fontSize: 14,
    color: '#374151',
  },
  visibilityButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  visibilityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
  },
  visibilityButtonActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  visibilityText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  visibilityTextActive: {
    color: '#fff',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    marginTop: 20,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
});
