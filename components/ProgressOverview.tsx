import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  completedToday: number;
  todayTasks: number;
  completedGoals: number;
  totalGoals: number;
};

export default function ProgressOverview({
  completedToday,
  todayTasks,
  completedGoals,
  totalGoals,
}: Props) {
  const todayPct = todayTasks > 0 ? (completedToday / todayTasks) * 100 : 0;
  const overallPct = totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Progress Overview</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Today</Text>
        <Text style={styles.fraction}>
          {completedToday}/{todayTasks}
        </Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${todayPct}%` }]} />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>All Goals</Text>
        <Text style={styles.fraction}>
          {completedGoals}/{totalGoals}
        </Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${overallPct}%`, backgroundColor: '#059669' }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
  },
  fraction: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '600',
  },
  barBg: {
    height: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 3,
    marginBottom: 8,
  },
  barFill: {
    height: 6,
    backgroundColor: '#7c3aed',
    borderRadius: 3,
  },
});
