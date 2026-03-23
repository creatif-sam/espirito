import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Modal, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  open: boolean;
  onClose: () => void;
  groupedByDay: Record<string, any[]>;
  accountCreatedAt: string;
}

function formatDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

const WEEK_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function MeditationCalendarModal({
  open,
  onClose,
  groupedByDay,
  accountCreatedAt,
}: Props) {
  const createdDate = new Date(accountCreatedAt);
  createdDate.setHours(0, 0, 0, 0);
  const currentYear = new Date().getFullYear();
  const createdMonth = startOfMonth(createdDate);
  const currentMonth = startOfMonth(new Date());
  const [activeMonth, setActiveMonth] = useState(currentMonth);

  const canGoPrev = activeMonth > createdMonth;
  const canGoNext = activeMonth < currentMonth;

  const monthDays = useMemo(() => {
    const year = activeMonth.getFullYear();
    const month = activeMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: Date[] = [];
    for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
      const copy = new Date(d);
      copy.setHours(0, 0, 0, 0);
      days.push(copy);
    }
    return days;
  }, [activeMonth]);

  const monthStreakCount = useMemo(() => {
    return monthDays.filter((d) => d >= createdDate && groupedByDay[formatDay(d)]).length;
  }, [monthDays, groupedByDay, createdDate]);

  const yearlyMeditationCount = useMemo(() => {
    return Object.keys(groupedByDay).filter((key) => {
      const date = new Date(key);
      date.setHours(0, 0, 0, 0);
      return date.getFullYear() === currentYear && date >= createdDate;
    }).length;
  }, [groupedByDay, createdDate, currentYear]);

  const startOffset = monthDays[0].getDay();

  return (
    <Modal
      visible={open}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          {/* Pull Handle */}
          <View style={styles.handle} />

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                disabled={!canGoPrev}
                onPress={() => canGoPrev && setActiveMonth(addMonths(activeMonth, -1))}
                style={[styles.navButton, !canGoPrev && styles.navButtonDisabled]}
              >
                <Text style={[styles.navText, !canGoPrev && styles.navTextDisabled]}>Prev</Text>
              </TouchableOpacity>

              <View style={styles.headerCenter}>
                <Text style={styles.monthTitle}>
                  {activeMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </Text>
                <Text style={styles.monthSubtitle}>
                  {monthStreakCount} days meditated
                </Text>
              </View>

              <TouchableOpacity
                disabled={!canGoNext}
                onPress={() => canGoNext && setActiveMonth(addMonths(activeMonth, 1))}
                style={[styles.navButton, !canGoNext && styles.navButtonDisabled]}
              >
                <Text style={[styles.navText, !canGoNext && styles.navTextDisabled]}>Next</Text>
              </TouchableOpacity>
            </View>

            {/* Year Summary */}
            <View style={styles.yearSummary}>
              <Text style={styles.yearSummaryText}>
                ✨ <Text style={styles.yearSummaryBold}>{yearlyMeditationCount}</Text> sessions in {currentYear}
              </Text>
            </View>

            {/* Weekday Labels */}
            <View style={styles.weekDays}>
              {WEEK_DAYS.map((day) => (
                <View key={day} style={styles.weekDayCell}>
                  <Text style={styles.weekDayText}>{day}</Text>
                </View>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.calendar}>
              {/* Empty cells before first day */}
              {Array.from({ length: startOffset }).map((_, i) => (
                <View key={`empty-${i}`} style={styles.dayCell} />
              ))}

              {/* Date cells */}
              {monthDays.map((day) => {
                const key = formatDay(day);
                const entries = groupedByDay[key];
                const hasMorning = entries?.some((m: any) => m.period === 'morning');
                const hasEvening = entries?.some((m: any) => m.period === 'evening');
                const isToday = formatDay(new Date()) === key;

                return (
                  <View key={key} style={styles.dayCell}>
                    <View
                      style={[
                        styles.dayCircle,
                        entries && styles.dayCircleFilled,
                        isToday && styles.dayCircleToday,
                      ]}
                    >
                      {entries ? (
                        <View style={styles.flameContainer}>
                          {hasMorning && hasEvening ? (
                            <Text style={styles.flameIcon}>🔥</Text>
                          ) : hasMorning ? (
                            <View style={styles.periodIndicator}>
                              <View style={styles.morningBar} />
                            </View>
                          ) : (
                            <View style={styles.periodIndicator}>
                              <View style={styles.eveningBar} />
                            </View>
                          )}
                        </View>
                      ) : (
                        <Text style={styles.dayNumber}>{day.getDate()}</Text>
                      )}
                    </View>
                    <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>
                      {day.getDate()}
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
                <View style={styles.legendColorBox}>
                  <View style={styles.morningBox} />
                </View>
                <Text style={styles.legendText}>Morning</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={styles.legendColorBox}>
                  <View style={styles.eveningBox} />
                </View>
                <Text style={styles.legendText}>Evening</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingHorizontal: 24,
    paddingBottom: 80,
    maxHeight: '85%',
  },
  handle: {
    width: 48,
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    alignSelf: 'center',
    marginVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  navButtonDisabled: {
    opacity: 0.2,
  },
  navText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7c3aed',
  },
  navTextDisabled: {
    color: '#9ca3af',
  },
  headerCenter: {
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  monthSubtitle: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  yearSummary: {
    backgroundColor: '#f9fafb',
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 24,
    alignItems: 'center',
  },
  yearSummaryText: {
    fontSize: 11,
    color: '#6b7280',
  },
  yearSummaryBold: {
    fontWeight: '700',
    color: '#111827',
  },
  weekDays: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  calendar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  dayCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  dayCircleFilled: {
    backgroundColor: '#7c3aed',
  },
  dayCircleToday: {
    borderWidth: 2,
    borderColor: '#7c3aed',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  dayLabel: {
    fontSize: 10,
    color: '#9ca3af',
  },
  dayLabelToday: {
    fontWeight: '700',
    color: '#7c3aed',
  },
  flameContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flameIcon: {
    fontSize: 24,
  },
  periodIndicator: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  morningBar: {
    width: 20,
    height: 4,
    backgroundColor: '#8b5cf6',
    borderRadius: 2,
  },
  eveningBar: {
    width: 20,
    height: 4,
    backgroundColor: '#6366f1',
    borderRadius: 2,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendIcon: {
    fontSize: 16,
  },
  legendColorBox: {
    width: 16,
    height: 16,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  morningBox: {
    width: 12,
    height: 12,
    backgroundColor: '#8b5cf6',
    borderRadius: 2,
  },
  eveningBox: {
    width: 12,
    height: 12,
    backgroundColor: '#6366f1',
    borderRadius: 2,
  },
  legendText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },
});
