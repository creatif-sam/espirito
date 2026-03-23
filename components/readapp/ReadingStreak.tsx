import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

interface ReadingDay {
  date: string;
  pages_read: number;
}

interface Props {
  readingDays: ReadingDay[];
  onUpdate: () => void;
}

function formatDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

export default function ReadingStreak({ readingDays, onUpdate }: Props) {
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [pagesRead, setPagesRead] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const groupedByDay = useMemo(() => {
    const map: Record<string, ReadingDay> = {};
    readingDays.forEach((rd) => {
      map[rd.date] = rd;
    });
    return map;
  }, [readingDays]);

  // Calculate current streak
  const currentStreak = useMemo(() => {
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const cursor = new Date(today);
    
    // Start from today or yesterday
    if (!groupedByDay[formatDay(today)]) {
      cursor.setDate(cursor.getDate() - 1);
      if (!groupedByDay[formatDay(cursor)]) {
        return 0;
      }
    }
    
    while (groupedByDay[formatDay(cursor)]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    
    return streak;
  }, [readingDays, groupedByDay]);

  // Generate calendar days for current month
  const monthDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days: (Date | null)[] = [];
    
    // Add empty cells for days before month starts
    const startOffset = firstDay.getDay();
    for (let i = 0; i < startOffset; i++) {
      days.push(null);
    }
    
    // Add all days in month
    for (let date = 1; date <= lastDay.getDate(); date++) {
      days.push(new Date(year, month, date));
    }
    
    return days;
  }, [currentMonth]);

  const goToPrevMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleLogPages = async () => {
    if (!pagesRead.trim() || submitting) return;

    const pages = parseInt(pagesRead);
    if (isNaN(pages) || pages <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid number of pages');
      return;
    }

    setSubmitting(true);
    try {
      const today = formatDay(new Date());
      
      const { error } = await supabase.from('reading_days').insert({
        user_id: user?.id,
        date: today,
        pages_read: pages,
      });

      if (error) throw error;

      setPagesRead('');
      onUpdate();
      Alert.alert('Success', 'Pages logged successfully!');
    } catch (error: any) {
      console.error('Error logging pages:', error);
      Alert.alert('Error', error.message || 'Failed to log pages');
    } finally {
      setSubmitting(false);
    }
  };

  const todayKey = formatDay(new Date());

  return (
    <View style={styles.container}>
      {/* Streak Header */}
      <View style={styles.streakHeader}>
        <Text style={styles.streakValue}>{currentStreak} DAY STREAK</Text>
      </View>

      {/* Month Navigation */}
      <View style={styles.monthHeader}>
        <TouchableOpacity onPress={goToPrevMonth} style={styles.navButton}>
          <Ionicons name="chevron-back" size={24} color="#6b7280" />
        </TouchableOpacity>
        
        <Text style={styles.monthText}>
          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        
        <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
          <Ionicons name="chevron-forward" size={24} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Calendar */}
      <View style={styles.calendar}>
        {/* Day labels */}
        <View style={styles.weekRow}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
            <Text key={i} style={styles.weekLabel}>{day}</Text>
          ))}
        </View>

        {/* Calendar grid */}
        <View style={styles.calendarGrid}>
          {monthDays.map((day, index) => {
            if (!day) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const dayKey = formatDay(day);
            const hasReading = !!groupedByDay[dayKey];
            const isToday = todayKey === dayKey;

            return (
              <View key={index} style={styles.dayCell}>
                <View style={[
                  styles.dayCircle,
                  isToday && styles.dayCircleToday,
                ]}>
                  <Text style={[
                    styles.dayNumber,
                    isToday && styles.dayNumberToday,
                  ]}>
                    {day.getDate()}
                  </Text>
                </View>
                {hasReading && (
                  <Ionicons 
                    name="checkmark-circle" 
                    size={16} 
                    color="#10b981"
                    style={styles.checkmark}
                  />
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Log Input */}
      <View style={styles.logSection}>
        <Text style={styles.logLabel}>Pages read today</Text>
        <View style={styles.logRow}>
          <TextInput
            style={styles.input}
            placeholder="0"
            keyboardType="number-pad"
            value={pagesRead}
            onChangeText={setPagesRead}
          />
          <TouchableOpacity
            style={[styles.logButton, submitting && { opacity: 0.5 }]}
            onPress={handleLogPages}
            disabled={submitting}
          >
            <Text style={styles.logButtonText}>
              {submitting ? 'Logging...' : 'Log'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  streakHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  streakValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f97316',
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  calendar: {
    marginBottom: 20,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  weekLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    width: 40,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleToday: {
    backgroundColor: '#fef3c7',
  },
  dayNumber: {
    fontSize: 14,
    color: '#374151',
  },
  dayNumberToday: {
    fontWeight: '700',
    color: '#f97316',
  },
  checkmark: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  logSection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  logLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    marginBottom: 8,
  },
  logRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
  },
  logButton: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 8,
    justifyContent: 'center',
  },
  logButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
