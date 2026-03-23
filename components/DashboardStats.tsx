import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Goal } from '@/lib/types';

export function computeDashboardStats(goals: Goal[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());

  const month = today.getMonth();
  const year = today.getFullYear();

  let todayDue = 0;
  let weekActive = 0;
  let monthActive = 0;
  let yearActive = 0;

  for (const g of goals) {
    if (!g.due_date) continue;

    const d = new Date(g.due_date);
    d.setHours(0, 0, 0, 0);

    if (d.getTime() === today.getTime()) todayDue++;
    if (d >= weekStart) weekActive++;
    if (d.getMonth() === month) monthActive++;
    if (d.getFullYear() === year) yearActive++;
  }

  return { todayDue, weekActive, monthActive, yearActive };
}

type Stats = {
  todayDue: number;
  weekActive: number;
  monthActive: number;
  yearActive: number;
};

export default function DashboardStats({ stats }: { stats: Stats }) {
  return (
    <View style={styles.grid}>
      <StatCard
        icon="time-outline"
        iconColor="#dc2626"
        iconBg="#fef2f2"
        label="Due Today"
        value={stats.todayDue}
      />
      <StatCard
        icon="calendar-outline"
        iconColor="#7c3aed"
        iconBg="#f5f3ff"
        label="This Week"
        value={stats.weekActive}
      />
      <StatCard
        icon="flag-outline"
        iconColor="#059669"
        iconBg="#ecfdf5"
        label="This Month"
        value={stats.monthActive}
      />
      <StatCard
        icon="trophy-outline"
        iconColor="#2563eb"
        iconBg="#eff6ff"
        label="This Year"
        value={stats.yearActive}
      />
    </View>
  );
}

function StatCard({
  icon,
  iconColor,
  iconBg,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  label: string;
  value: number;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={16} color={iconColor} />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    padding: 8,
    borderRadius: 12,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#9ca3af',
  },
  value: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
  },
});
