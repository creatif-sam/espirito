import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface Vision {
  id: string;
  title: string;
  icon_emoji?: string;
  color?: string;
  goal_count?: number;
  progress?: number;
}

interface VisionBoardProps {
  visions: Vision[];
  onVisionPress?: (vision: Vision) => void;
  totalGoals?: number;
  completedGoals?: number;
  thisMonthGoals?: number;
}

export default function VisionBoard({ 
  visions, 
  onVisionPress,
  totalGoals = 0,
  completedGoals = 0,
  thisMonthGoals = 0
}: VisionBoardProps) {
  const activeVisions = visions.length;

  return (
    <View style={styles.container}>
      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: '#ede9fe' }]}>
            <Ionicons name="radio-button-on" size={24} color="#7c3aed" />
            <Text style={styles.statValue}>{activeVisions}</Text>
            <Text style={styles.statLabel}>Active Visions</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#dbeafe' }]}>
            <Ionicons name="flag" size={24} color="#3b82f6" />
            <Text style={styles.statValue}>{totalGoals}</Text>
            <Text style={styles.statLabel}>Total Goals</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: '#d1fae5' }]}>
            <Ionicons name="checkmark-circle" size={24} color="#10b981" />
            <Text style={styles.statValue}>{completedGoals}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#fef3c7' }]}>
            <Ionicons name="calendar" size={24} color="#f59e0b" />
            <Text style={styles.statValue}>{thisMonthGoals}</Text>
            <Text style={styles.statLabel}>This Month Goals</Text>
          </View>
        </View>
      </View>

      {/* Vision Circles */}
      {visions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No visions yet. Create your first vision!</Text>
        </View>
      ) : (
      <View style={styles.grid}>
        {visions.map((vision, index) => {
          const size = Math.min(100 + (vision.goal_count || 0) * 10, 160);
          const progress = vision.progress|| 0;

          // Health status
          let auraColor = '#ef4444'; // red - no goals
          if (vision.goal_count && vision.goal_count > 0) {
            if (progress === 0) {
              auraColor = '#eab308'; // yellow - has goals but no progress
            } else {
              auraColor = '#22c55e'; // green - has progress
            }
          }

          return (
            <TouchableOpacity
              key={vision.id}
              style={[
                styles.blob,
                {
                  width: size,
                  height: size,
                  backgroundColor: vision.color || '#7c3aed',
                  shadowColor: auraColor,
                  left: (index % 3) * (width / 3) + 20,
                  top: Math.floor(index / 3) * 180 + 20,
                },
              ]}
              onPress={() => onVisionPress?.(vision)}
            >
              <Text style={styles.emoji}>{vision.icon_emoji || '🎯'}</Text>
              <Text style={styles.title} numberOfLines={2}>
                {vision.title}
              </Text>
              {progress > 0 && (
                <View style={styles.progressBadge}>
                  <Text style={styles.progressText}>{Math.round(progress)}%</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsContainer: {
    padding: 16,
    gap: 12,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textAlign: 'center',
  },
  grid: {
    position: 'relative',
    height: 400,
  },
  blob: {
    position: 'absolute',
    borderRadius: 100,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.9,
    shadowOffset: { width: 0, height: 0 },    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  emoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  progressBadge: {
    marginTop: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  progressText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
});
