import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import ReadingStreak from './ReadingStreak';

type ReadingStatus = 'to_read' | 'reading' | 'done' | 'applied';
type ReadingCategory =
  | 'faith'
  | 'self_development'
  | 'skill'
  | 'philosophy'
  | 'psychology'
  | 'leadership'
  | 'productivity'
  | 'miscellaneous';

interface Reading {
  id: string;
  title: string;
  author?: string;
  status: ReadingStatus;
  category: ReadingCategory;
  total_pages: number;
  pages_remaining: number;
  notes?: string;
}

export default function ReadingList() {
  const { user } = useAuth();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [readingDays, setReadingDays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadReadings = useCallback(async () => {
    if (!user) return;

    const [readingsRes, readingDaysRes] = await Promise.all([
      supabase
        .from('readings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('reading_days')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true }),
    ]);

    if (readingsRes.error) {
      console.error(readingsRes.error);
      setLoading(false);
      return;
    }

    setReadings(readingsRes.data ?? []);
    setReadingDays(readingDaysRes.data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadReadings();
    setRefreshing(false);
  }, [loadReadings]);

  const updateStatus = async (id: string, newStatus: ReadingStatus) => {
    const { error } = await supabase
      .from('readings')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      Alert.alert('Error', 'Failed to update reading status');
      return;
    }

    setReadings((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
  };

  const statusStats = {
    toRead: readings.filter((r) => r.status === 'to_read').length,
    reading: readings.filter((r) => r.status === 'reading').length,
    done: readings.filter((r) => r.status === 'done').length,
    applied: readings.filter((r) => r.status === 'applied').length,
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Opening Library...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Status Stats */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.statsContainer}
      >
        <StatCard
          icon="book-outline"
          label="To Read"
          value={statusStats.toRead}
          color="#3b82f6"
        />
        <StatCard
          icon="bookmark"
          label="Reading"
          value={statusStats.reading}
          color="#f97316"
        />
        <StatCard
          icon="checkmark-circle"
          label="Done"
          value={statusStats.done}
          color="#22c55e"
        />
        <StatCard
          icon="bulb"
          label="Applied"
          value={statusStats.applied}
          color="#eab308"
        />
      </ScrollView>

      {/* Reading Streak */}
      {readingDays.length > 0 && (
        <ReadingStreak readingDays={readingDays} onUpdate={loadReadings} />
      )}

      {/* Reading List */}
      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#7c3aed"
          />
        }
      >
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Your Books</Text>
          <Text style={styles.listCount}>{readings.length} TOTAL</Text>
        </View>

        {readings.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>Your shelf is empty.</Text>
          </View>
        ) : (
          readings.map((reading) => (
            <ReadingCard
              key={reading.id}
              reading={reading}
              onStatusChange={updateStatus}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ReadingCard({
  reading,
  onStatusChange,
}: {
  reading: Reading;
  onStatusChange: (id: string, status: ReadingStatus) => void;
}) {
  const getStatusColor = (status: ReadingStatus) => {
    switch (status) {
      case 'to_read':
        return '#3b82f6';
      case 'reading':
        return '#f97316';
      case 'done':
        return '#22c55e';
      case 'applied':
        return '#eab308';
    }
  };

  const getStatusLabel = (status: ReadingStatus) => {
    switch (status) {
      case 'to_read':
        return 'To Read';
      case 'reading':
        return 'Reading';
      case 'done':
        return 'Done';
      case 'applied':
        return 'Applied';
    }
  };

  const getNextStatus = (status: ReadingStatus): ReadingStatus | null => {
    switch (status) {
      case 'to_read':
        return 'reading';
      case 'reading':
        return 'done';
      case 'done':
        return 'applied';
      default:
        return null;
    }
  };

  const nextStatus = getNextStatus(reading.status);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="book" size={20} color="#7c3aed" />
        <View style={styles.cardHeaderText}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {reading.title}
          </Text>
          {reading.author && (
            <Text style={styles.cardAuthor}>{reading.author}</Text>
          )}
        </View>
      </View>

      <View style={styles.cardMeta}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(reading.status) + '20' },
          ]}
        >
          <Text
            style={[styles.statusText, { color: getStatusColor(reading.status) }]}
          >
            {getStatusLabel(reading.status)}
          </Text>
        </View>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{reading.category}</Text>
        </View>
      </View>

      {reading.notes && (
        <Text style={styles.notes} numberOfLines={3}>
          {reading.notes}
        </Text>
      )}

      {nextStatus && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onStatusChange(reading.id, nextStatus)}
        >
          <Ionicons name="arrow-forward" size={14} color="#7c3aed" />
          <Text style={styles.actionText}>
            Mark as {getStatusLabel(nextStatus)}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#7c3aed',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  statsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    minWidth: 100,
    alignItems: 'center',
    borderLeftWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginVertical: 4,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  list: {
    flex: 1,
    paddingHorizontal: 16,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    textTransform: 'uppercase',
  },
  listCount: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#9ca3af',
    letterSpacing: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    backgroundColor: '#f9fafb',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  cardAuthor: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  cardMeta: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  categoryBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  notes: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#ede9fe',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7c3aed',
  },
});
