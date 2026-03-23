import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Share, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';

interface Meditation {
  id: string;
  title: string;
  scripture: string;
  lesson: string;
  application?: string;
  prayer?: string;
  period: 'morning' | 'evening';
  visibility: 'private' | 'shared';
  created_at: string;
  user_id: string;
  profiles?: {
    name: string;
    avatar_url?: string;
  };
}

interface MeditationDetailModalProps {
  visible: boolean;
  onClose: () => void;
  meditation: Meditation;
  currentUserId: string;
  onDelete?: () => void;
  onEdit?: () => void;
}

// Helper function to strip HTML tags
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

export default function MeditationDetailModal({
  visible,
  onClose,
  meditation,
  currentUserId,
  onDelete,
  onEdit,
}: MeditationDetailModalProps) {
  const isOwner = meditation.user_id === currentUserId;
  const authorName = meditation.profiles?.name || 'Unknown';

  const handleShare = async () => {
    try {
      const shareText = `${meditation.title}\n\n📖 ${meditation.scripture}\n\n💡 Revelation\n${stripHtml(meditation.lesson)}${
        meditation.application ? `\n\n🎯 Application\n${stripHtml(meditation.application)}` : ''
      }${meditation.prayer ? `\n\n🙏 Prayer\n${stripHtml(meditation.prayer)}` : ''}`;

      await Share.share({
        message: shareText,
        title: meditation.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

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
          <Text style={styles.headerTitle}>Meditation</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.badges}>
            <View style={styles.periodBadge}>
              <Text style={styles.periodText}>
                {meditation.period === 'morning' ? '🌅 Morning' : '🌙 Evening'}
              </Text>
            </View>
            {meditation.visibility === 'shared' && (
              <View style={styles.sharedBadge}>
                <Text style={styles.sharedText}>Shared</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{meditation.title}</Text>
          <Text style={styles.scripture}>📖 {meditation.scripture}</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💡 Revelation</Text>
            <Text style={styles.sectionText}>{stripHtml(meditation.lesson)}</Text>
          </View>

          {meditation.application && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎯 Application</Text>
              <Text style={styles.sectionText}>{stripHtml(meditation.application)}</Text>
            </View>
          )}

          {meditation.prayer && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🙏 Prayer</Text>
              <Text style={styles.sectionText}>{stripHtml(meditation.prayer)}</Text>
            </View>
          )}

          <View style={styles.footer}>
            <Text style={styles.author}>{authorName}</Text>
            <Text style={styles.timestamp}>
              {formatDistanceToNow(new Date(meditation.created_at), { addSuffix: true })}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={20} color="#7c3aed" />
              <Text style={styles.shareText}>Share</Text>
            </TouchableOpacity>

            {isOwner && onEdit && (
              <TouchableOpacity style={styles.editButton} onPress={onEdit}>
                <Ionicons name="create-outline" size={20} color="#3b82f6" />
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
            )}

            {isOwner && onDelete && (
              <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            )}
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
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  periodBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  periodText: {
    fontSize: 12,
    fontWeight: '500',
  },
  sharedBadge: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sharedText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#7c3aed',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  scripture: {
    fontSize: 15,
    fontWeight: '600',
    color: '#7c3aed',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 6,
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  author: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  timestamp: {
    fontSize: 14,
    color: '#9ca3af',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    marginBottom: 32,
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ede9fe',
    backgroundColor: '#f5f3ff',
  },
  shareText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7c3aed',
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#eff6ff',
  },
  editText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fee2e2',
    backgroundColor: '#fef2f2',
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ef4444',
  },
});
