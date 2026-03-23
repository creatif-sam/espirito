import React, { useState, useEffect } from 'react';
import {
  View,  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';

const CATEGORY_EMOJIS = ['🎯', '📚', '💪', '🙏', '💼', '❤️', '🧠', '🏡', '💰', '⏰'];
const CATEGORY_COLORS = [
  '#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c',
  '#0891b2', '#4f46e5', '#15803d', '#b45309', '#7c3aed'
];

interface NewGoalFormProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userId: string;
  initialData?: any;
  initialVisionId?: string;
}

export default function NewGoalForm({
  visible,
  onClose,
  onSuccess,
  userId,
  initialData,
  initialVisionId,
}: NewGoalFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [visionId, setVisionId] = useState(initialVisionId || '');
  const [deliverable, setDeliverable] = useState('');
  const [goalType, setGoalType] = useState<'single' | 'combined'>('single');
  const [visibility, setVisibility] = useState<'private' | 'shared'>('private');
  const [categories, setCategories] = useState<any[]>([]);
  const [visions, setVisions] = useState<any[]>([]);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryEmoji, setNewCategoryEmoji] = useState('🎯');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      loadData();
      if (initialData) {
        setTitle(initialData.title || '');
        setDescription(initialData.description || '');
        setDueDate(initialData.due_date || '');
        setCategoryId(initialData.category_id || '');
        setVisionId(initialData.vision_id || initialVisionId || '');
        setDeliverable(initialData.deliverable || '');
        setGoalType(initialData.goal_type || 'single');
        setVisibility(initialData.visibility || 'private');
      }
    }
  }, [visible, initialData]);

  const loadData = async () => {
    try {
      const [categoriesRes, visionsRes] = await Promise.all([
        supabase.from('goal_categories').select('*').eq('user_id', userId),
        supabase.from('visions').select('*').eq('owner_id', userId).eq('is_archived', false),
      ]);

      setCategories(categoriesRes.data || []);
      setVisions(visionsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      const colorIndex = categories.length % CATEGORY_COLORS.length;
      const { data, error } = await supabase
        .from('goal_categories')
        .insert({
          user_id: userId,
          name: newCategoryName.trim(),
          emoji: newCategoryEmoji,
          color: CATEGORY_COLORS[colorIndex],
        })
        .select()
        .single();

      if (error) throw error;

      setCategories([...categories, data]);
      setCategoryId(data.id);
      setNewCategoryName('');
      setShowNewCategory(false);
    } catch (error) {
      console.error('Error creating category:', error);
      Alert.alert('Error', 'Failed to create category');
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !dueDate || !categoryId) {
      Alert.alert('Required Fields', 'Please fill in title, due date, and category');
      return;
    }

    setSubmitting(true);
    try {
      // Get partner_id if shared
      let partnerId = null;
      if (visibility === 'shared') {
        const { data: profile } = await supabase
          .from('profiles')
          .select('partner_id')
          .eq('id', userId)
          .single();
        partnerId = profile?.partner_id;
      }

      const goalData = {
        title: title.trim(),
        description: description.trim() || null,
        due_date: dueDate,
        category_id: categoryId,
        vision_id: visionId || null,
        deliverable: deliverable.trim() || null,
        goal_type: goalType,
        visibility,
        owner_id: userId,
        partner_id: partnerId,
        status: initialData?.status || 'to_do',
        progress: initialData?.progress || 0,
      };

      if (initialData) {
        const { error } = await supabase
          .from('goals')
          .update(goalData)
          .eq('id', initialData.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('goals').insert(goalData);

        if (error) throw error;
      }

      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving goal:', error);
      Alert.alert('Error', 'Failed to save goal');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setCategoryId('');
    setVisionId('');
    setDeliverable('');
    setGoalType('single');
    setVisibility('private');
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{initialData ? 'Edit Goal' : 'New Goal'}</Text>
          <TouchableOpacity onPress={handleSubmit} disabled={submitting}>
            <Text style={[styles.saveText, submitting && { opacity: 0.5 }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.field}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Goal title"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your goal..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Due Date *</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={dueDate}
              onChangeText={setDueDate}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    { backgroundColor: cat.color + '20' },
                    categoryId === cat.id && { borderWidth: 2, borderColor: cat.color },
                  ]}
                  onPress={() => setCategoryId(cat.id)}
                >
                  <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                  <Text style={[styles.categoryText, { color: cat.color }]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.addCategoryButton}
                onPress={() => setShowNewCategory(!showNewCategory)}
              >
                <Ionicons name="add-circle-outline" size={20} color="#7c3aed" />
                <Text style={styles.addCategoryText}>New</Text>
              </TouchableOpacity>
</ScrollView>

            {showNewCategory && (
              <View style={styles.newCategoryForm}>
                <TextInput
                  style={styles.input}
                  placeholder="Category name"
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiPicker}>
                  {CATEGORY_EMOJIS.map((emoji) => (
                    <TouchableOpacity
                      key={emoji}
                      style={[
                        styles.emojiButton,
                        newCategoryEmoji === emoji && styles.emojiButtonActive,
                      ]}
                      onPress={() => setNewCategoryEmoji(emoji)}
                    >
                      <Text style={styles.emoji}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity style={styles.createCategoryButton} onPress={handleCreateCategory}>
                  <Text style={styles.createCategoryText}>Create Category</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Linked Vision</Text>
            <View style={styles.pickerContainer}>
              {visions.map((vision) => (
                <TouchableOpacity
                  key={vision.id}
                  style={[
                    styles.visionChip,
                    visionId === vision.id && styles.visionChipActive,
                  ]}
                  onPress={() => setVisionId(vision.id)}
                >
                  <Text style={styles.visionEmoji}>{vision.icon_emoji || '🎯'}</Text>
                  <Text style={styles.visionText}>{vision.title}</Text>
                </TouchableOpacity>
              ))}
              {visionId && (
                <TouchableOpacity
                  style={styles.clearVisionButton}
                  onPress={() => setVisionId('')}
                >
                  <Text style={styles.clearVisionText}>None</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Deliverable/Indicator</Text>
            <TextInput
              style={styles.input}
              placeholder="How will you know it's done?"
              value={deliverable}
              onChangeText={setDeliverable}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Type</Text>
            <View style={styles.typeButtons}>
              <TouchableOpacity
                style={[styles.typeButton, goalType === 'single' && styles.typeButtonActive]}
                onPress={() => setGoalType('single')}
              >
                <Text style={[styles.typeText, goalType === 'single' && styles.typeTextActive]}>
                  Personal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, goalType === 'combined' && styles.typeButtonActive]}
                onPress={() => setGoalType('combined')}
              >
                <Text style={[styles.typeText, goalType === 'combined' && styles.typeTextActive]}>
                  Shared
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Visibility</Text>
            <View style={styles.typeButtons}>
              <TouchableOpacity
                style={[styles.typeButton, visibility === 'private' && styles.typeButtonActive]}
                onPress={() => setVisibility('private')}
              >
                <Text style={[styles.typeText, visibility === 'private' && styles.typeTextActive]}>
                  Private
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, visibility === 'shared' && styles.typeButtonActive]}
                onPress={() => setVisibility('shared')}
              >
                <Text style={[styles.typeText, visibility === 'shared' && styles.typeTextActive]}>
                  Shared
                </Text>
              </TouchableOpacity>
            </View>
          </View>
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
  textArea: {
    minHeight: 80,
  },
  categoryScroll: {
    marginTop: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  addCategoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderStyle: 'dashed',
  },
  addCategoryText: {
    fontSize: 14,
    color: '#7c3aed',
    fontWeight: '500',
  },
  newCategoryForm: {
    marginTop: 12,
    gap: 8,
  },
  emojiPicker: {
    flexDirection: 'row',
  },
  emojiButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  emojiButtonActive: {
    backgroundColor: '#ede9fe',
    borderColor: '#7c3aed',
  },
  emoji: {
    fontSize: 24,
  },
  createCategoryButton: {
    backgroundColor: '#7c3aed',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  createCategoryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  visionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
  },
  visionChipActive: {
    backgroundColor: '#ede9fe',
    borderWidth: 2,
    borderColor: '#7c3aed',
  },
  visionEmoji: {
    fontSize: 16,
  },
  visionText: {
    fontSize: 14,
    color: '#374151',
  },
  clearVisionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',    borderStyle: 'dashed',
  },
  clearVisionText: {
    fontSize: 14,
    color: '#6 b7280',
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  typeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  typeTextActive: {
    color: '#fff',
  },
});
