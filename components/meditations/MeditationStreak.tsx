import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MeditationCalendarModal from './MeditationCalendarModal';
import { useAuth } from '@/context/AuthContext';

interface Meditation {
  id: string;
  title: string;
  author_id: string;
  created_at: string;
  period: 'morning' | 'evening';
}

interface Props {
  meditations: Meditation[];
}

function formatDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function getStreakDays(meditations: Meditation[]) {
  if (!meditations.length) return [];

  const timestamps = meditations.map((m) => new Date(m.created_at).getTime());
  const first = new Date(Math.min(...timestamps));
  first.setDate(first.getDate() - 1);
  first.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days: Date[] = [];
  const cursor = new Date(first);

  while (cursor <= today) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

export default function MeditationStreak({ meditations }: Props) {
  const { user } = useAuth();
  const [showCalendar, setShowCalendar] = useState(false);

  const days = useMemo(() => getStreakDays(meditations), [meditations]);

  const groupedByDay = useMemo(() => {
    const map: Record<string, Meditation[]> = {};
    meditations.forEach((m) => {
      const key = formatDay(new Date(m.created_at));
      map[key] = map[key] ? [...map[key], m] : [m];
    });
    return map;
  }, [meditations]);

  const currentStreak = useMemo(() => {
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayKey = formatDay(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = formatDay(yesterday);
    
    let startIndex = days.length - 1;
    if (!groupedByDay[todayKey]) {
      if (groupedByDay[yesterdayKey]) {
        startIndex = days.length - 2;
      } else {
        return 0;
      }
    }
    
    // Count consecutive days backwards
    for (let i = startIndex; i >= 0; i--) {
      const dayKey = formatDay(days[i]);
      if (groupedByDay[dayKey]) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }, [days, groupedByDay]);

  const visibleDays = useMemo(() => days.slice(-5), [days]);

  // Get account created date for calendar modal
  const accountCreatedAt = user?.created_at || new Date().toISOString();

  return (
    <>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.streakText}>
            🔥 Current Streak: {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </Text>
          <TouchableOpacity 
            style={styles.viewButton}
            onPress={() => setShowCalendar(true)}
          >
            <Text style={styles.viewButtonText}>View</Text>
          </TouchableOpacity>
        </View>

        {/* 5-Day Calendar */}
        <View style={styles.calendar}>
          {visibleDays.map((day, index) => {
            const dayKey = formatDay(day);
            const entries = groupedByDay[dayKey];
            const hasMorning = entries?.some((m) => m.period === 'morning');
            const hasEvening = entries?.some((m) => m.period === 'evening');
            const isToday = formatDay(new Date()) === dayKey;

            return (
              <View key={index} style={styles.dayColumn}>
                <View
                  style={[
                    styles.dayCircle,
                    entries && styles.dayCircleFilled,
                    isToday && styles.dayCircleToday,
                  ]}
                >
                  {entries ? (
                    <Text style={styles.flameIcon}>🔥</Text>
                  ) : (
                    <Text style={styles.noMeditationIcon}>😭</Text>
                  )}
                </View>
                <Text style={styles.dayLabel}>
                  {day.toLocaleDateString('en-US', { weekday: 'short' })}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <Text style={styles.legendIcon}>😭</Text>
            <Text style={styles.legendText}>No meditation</Text>
          </View>
          <View style={styles.legendItem}>
            <Text style={styles.legendIcon}>🔥</Text>
            <Text style={styles.legendText}>Completed</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.morningBox} />
            <Text style={styles.legendText}>Morning</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.eveningBox} />
            <Text style={styles.legendText}>Evening</Text>
          </View>
        </View>
      </View>

      <MeditationCalendarModal
        open={showCalendar}
        onClose={() => setShowCalendar(false)}
        groupedByDay={groupedByDay}
        accountCreatedAt={accountCreatedAt}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  viewButton: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  calendar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dayColumn: {
    alignItems: 'center',
    flex: 1,
  },
  dayCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  dayCircleFilled: {
    backgroundColor: '#7c3aed',
  },
  dayCircleToday: {
    borderWidth: 2,
    borderColor: '#7c3aed',
  },
  flameIcon: {
    fontSize: 24,
  },
  noMeditationIcon: {
    fontSize: 20,
  },
  dayLabel: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendIcon: {
    fontSize: 14,
  },
  legendText: {
    fontSize: 11,
    color: '#6b7280',
  },
  morningBox: {
    width: 14,
    height: 14,
    backgroundColor: '#8b5cf6',
    borderRadius: 2,
  },
  eveningBox: {
    width: 14,
    height: 14,
    backgroundColor: '#6366f1',
    borderRadius: 2,
  },
});
