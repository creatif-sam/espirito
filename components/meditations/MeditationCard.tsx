import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import MeditationDetailModal from './MeditationDetailModal';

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

interface MeditationCardProps {
  meditation: Meditation;
  currentUserId: string;
  onDelete?: () => void;
  onEdit?: () => void;
}

// Helper function to strip HTML tags and truncate text
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

function truncateText(text: string, maxLength: number = 100): string {
  const stripped = stripHtml(text);
  if (stripped.length <= maxLength) return stripped;
  return stripped.substring(0, maxLength) + '...';
}

export default function MeditationCard({ meditation, currentUserId, onDelete, onEdit }: MeditationCardProps) {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <>
      <TouchableOpacity 
        style={styles.card}
        onPress={() => setShowDetail(true)}
        activeOpacity={0.7}
      >
        <View style={styles.header}>
          <View style={styles.leftBadges}>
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
          <Text style={styles.visibility}>
            {meditation.visibility}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {meditation.title}
        </Text>
        <Text style={styles.scripture} numberOfLines={1}>
          {meditation.scripture}
        </Text>

        <Text style={styles.preview} numberOfLines={2}>
          {truncateText(meditation.lesson, 80)}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.timestamp}>
            {formatDistanceToNow(new Date(meditation.created_at), { addSuffix: true })}
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
        </View>
      </TouchableOpacity>

      <MeditationDetailModal
        visible={showDetail}
        onClose={() => setShowDetail(false)}
        meditation={meditation}
        currentUserId={currentUserId}
        onDelete={onDelete}
        onEdit={onEdit}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  leftBadges: {
    flexDirection: 'row',
    gap: 8,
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
  visibility: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  scripture: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6b7280',
    marginBottom: 12,
  },
  preview: {
    fontSize: 14,
    lineHeight: 20,
    color: '#374151',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  timestamp: {
    fontSize: 12,
    color: '#9ca3af',
  },
});
