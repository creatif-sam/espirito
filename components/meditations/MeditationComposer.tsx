import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';

interface MeditationComposerProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userId: string;
}

export default function MeditationComposer({
  visible,
  onClose,
  onSuccess,
  userId,
}: MeditationComposerProps) {
  const [title, setTitle] = useState('');
  const [scripture, setScripture] = useState('');
  const [lesson, setLesson] = useState('');
  const [application, setApplication] = useState('');
  const [prayer, setPrayer] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'shared'>('private');
  const [submitting, setSubmitting] = useState(false);

  const period = new Date().getHours() < 12 ? 'morning' : 'evening';

  const handleSubmit = async () => {
    if (!title.trim() || !scripture.trim() || !lesson.trim()) {
      Alert.alert('Required Fields', 'Please fill in Title, Scripture, and Revelation');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('meditations').insert({
        user_id: userId,
        title: title.trim(),
        scripture: scripture.trim(),
        lesson: lesson.trim(),
        application: application.trim() || null,
        prayer: prayer.trim() || null,
        visibility,
        period,
      });

      if (error) throw error;

      // Reset form
      setTitle('');
      setScripture('');
      setLesson('');
      setApplication('');
      setPrayer('');
      setVisibility('private');

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating meditation:', error);
      Alert.alert('Error', 'Failed to create meditation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Meditation</Text>
          <TouchableOpacity onPress={handleSubmit} disabled={submitting}>
            <Text style={[styles.saveText, submitting && { opacity: 0.5 }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.field}>
            <Text style={styles.label}>Title / Focus *</Text>
            <TextInput
              style={styles.input}
              placeholder="What is the focus of this meditation?"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Scripture Reference *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Matthew 6:33"
              value={scripture}
              onChangeText={setScripture}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Revelation / Lesson *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="What is the Holy Spirit revealing to you?"
              value={lesson}
              onChangeText={setLesson}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Application</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="How will you apply this?"
              value={application}
              onChangeText={setApplication }
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Prayer</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Your prayer..."
              value={prayer}
              onChangeText={setPrayer}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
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

          <View style={styles.field}>
            <Text style={styles.label}>Period</Text>
            <View style={styles.periodBadge}>
              <Text style={styles.periodText}>{period === 'morning' ? '🌅 Morning' : '🌙 Evening'}</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  textArea: {
    minHeight: 100,
  },
  visibilityButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  visibilityButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    alignItems: 'center',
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
  periodBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  periodText: {
    fontSize: 14,
    color: '#374151',
  },
});
