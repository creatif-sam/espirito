import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface VisionDetailModalProps {
  visible: boolean;
  onClose: () => void;
  vision: any;
  onEdit: () => void;
  onDelete: () => void;
}

export default function VisionDetailModal({
  visible,
  onClose,
  vision,
  onEdit,
  onDelete,
}: VisionDetailModalProps) {
  if (!vision) return null;

  const calculateDaysLeft = () => {
    if (!vision.target_date) return null;
    const today = new Date();
    const target = new Date(vision.target_date);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysLeft = calculateDaysLeft();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Vision Details</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Icon and Title */}
          <View style={styles.heroSection}>
            <Text style={styles.emoji}>{vision.icon_emoji || '🎯'}</Text>
            <Text style={styles.title}>{vision.title}</Text>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { borderLeftColor: vision.color || '#7c3aed' }]}>
              <Ionicons name="flag" size={20} color={vision.color || '#7c3aed'} />
              <Text style={styles.statValue}>{vision.goal_count || 0}</Text>
              <Text style={styles.statLabel}>Goals</Text>
            </View>

            {daysLeft !== null && (
              <View style={[styles.statCard, { borderLeftColor: daysLeft < 0 ? '#ef4444' : '#10b981' }]}>
                <Ionicons 
                  name={daysLeft < 0 ? 'alert-circle' : 'time'} 
                  size={20} 
                  color={daysLeft < 0 ? '#ef4444' : '#10b981'} 
                />
                <Text style={[styles.statValue, daysLeft < 0 && { color: '#ef4444' }]}>
                  {Math.abs(daysLeft)}
                </Text>
                <Text style={styles.statLabel}>{daysLeft < 0 ? 'Days Overdue' : 'Days Left'}</Text>
              </View>
            )}
          </View>

          {/* Description */}
          {vision.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📝 Description</Text>
              <Text style={styles.descriptionText}>{vision.description}</Text>
            </View>
          )}

          {/* Target Date */}
          {vision.target_date && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎯 Target Date</Text>
              <Text style={styles.infoText}>
                {new Date(vision.target_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: vision.color || '#7c3aed' }]}
              onPress={() => {
                onClose();
                onEdit();
              }}
            >
              <Ionicons name="create-outline" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Edit Vision</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => {
                Alert.alert(
                  'Delete Vision',
                  'Are you sure? This will not delete associated goals.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: () => {
                        onClose();
                        onDelete();
                      },
                    },
                  ]
                );
              }}
            >
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
              <Text style={[styles.actionButtonText, { color: '#ef4444' }]}>Delete Vision</Text>
            </TouchableOpacity>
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
  content: {
    flex: 1,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
  },
  infoText: {
    fontSize: 15,
    color: '#374151',
  },
  actions: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
