import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Goal, Post, Profile } from '@/lib/types';
import HomeHeader from '@/components/HomeHeader';
import DailyActionWord from '@/components/DailyActionWord';
import DashboardStats, { computeDashboardStats } from '@/components/DashboardStats';
import ProgressOverview from '@/components/ProgressOverview';
import DailyVerse from '@/components/meditations/DailyVerse';

export default function HomeScreen() {
  const { user } = useAuth();
  const [userName, setUserName] = useState<string | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [todayPlanner, setTodayPlanner] = useState<{
    morning?: string;
    reflection?: string;
    mood?: string;
    tasks?: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadHomeData();
  }, [user]);

  async function loadHomeData() {
    if (!user) return;
    const todayStr = new Date().toISOString().split('T')[0];

    const [profileRes, plannerRes, goalsRes] = await Promise.all([
      supabase.from('profiles').select('full_name').eq('id', user.id).single(),
      supabase
        .from('planner_days')
        .select('morning, reflection, tasks, mood')
        .eq('user_id', user.id)
        .eq('day', todayStr)
        .maybeSingle(),
      supabase
        .from('goals')
        .select('*')
        .or(`owner_id.eq.${user.id},partner_id.eq.${user.id}`),
    ]);

    setUserName(profileRes.data?.full_name ?? null);
    setTodayPlanner(plannerRes.data);
    setGoals(goalsRes.data ?? []);
    setLoading(false);
  }

  const stats = computeDashboardStats(goals);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <HomeHeader userName={userName} />

      {/* Daily Verse */}
      <DailyVerse />

      {/* Daily Action Word */}
      <DailyActionWord />

      {/* Stats */}
      <DashboardStats stats={stats} />

      {/* Progress */}
      <ProgressOverview
        completedToday={
          goals.filter(
            (g) =>
              g.status === 'done' &&
              g.due_date &&
              new Date(g.due_date).toDateString() === new Date().toDateString()
          ).length
        }
        todayTasks={stats.todayDue}
        completedGoals={goals.filter((g) => g.status === 'done').length}
        totalGoals={goals.length}
      />

      {/* Today's Focus */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Ionicons name="calendar" size={16} color="#7c3aed" />
          <Text style={styles.cardTitle}>Today's Focus</Text>
          {todayPlanner?.mood && (
            <Text style={styles.mood}>{todayPlanner.mood}</Text>
          )}
        </View>

        {todayPlanner ? (
          <>
            {todayPlanner.morning && (
              <View style={styles.intentionBlock}>
                <Text style={styles.intentionLabel}>✨ Intention</Text>
                <Text style={styles.intentionText}>"{todayPlanner.morning}"</Text>
              </View>
            )}
            {Array.isArray(todayPlanner.tasks) && todayPlanner.tasks.length > 0 ? (
              <View style={styles.tasksBlock}>
                <Text style={styles.tasksLabel}>
                  {todayPlanner.tasks.length} Actions Planned
                </Text>
                <Text style={styles.nextTask}>
                  Next:{' '}
                  {todayPlanner.tasks.find((t: any) => !t.completed)?.text ||
                    'Done for today! 🎉'}
                </Text>
              </View>
            ) : (
              <Text style={styles.emptyText}>No actions in timeline yet.</Text>
            )}
          </>
        ) : (
          <Link href="/(protected)/planner" asChild>
            <TouchableOpacity style={styles.emptyPlan}>
              <Text style={styles.emptyPlanText}>
                ⚠️ No plan for today. Tap to fix this.
              </Text>
            </TouchableOpacity>
          </Link>
        )}
      </View>

      {/* Shared Goals Preview */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Ionicons name="flag" size={16} color="#7c3aed" />
          <Text style={styles.cardTitle}>Shared Goals</Text>
        </View>
        {goals.slice(0, 3).map((goal) => (
          <View key={goal.id} style={styles.goalRow}>
            <View style={styles.goalInfo}>
              <Text style={styles.goalTitle} numberOfLines={1}>
                {goal.title}
              </Text>
              <View
                style={[
                  styles.badge,
                  goal.status === 'done' && styles.badgeDone,
                ]}
              >
                <Text style={styles.badgeText}>{goal.status}</Text>
              </View>
            </View>
            <View style={styles.progressBg}>
              <View
                style={[styles.progressFill, { width: `${goal.progress}%` }]}
              />
            </View>
          </View>
        ))}
        {goals.length === 0 && (
          <Text style={styles.emptyText}>No goals yet — get started!</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    padding: 16,
    paddingBottom: 140, // Extra padding for lifted navbar
    gap: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  mood: {
    fontSize: 20,
  },
  intentionBlock: {
    gap: 4,
  },
  intentionLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#9ca3af',
  },
  intentionText: {
    fontSize: 14,
    fontWeight: '600',
    fontStyle: 'italic',
    color: '#374151',
    borderLeftWidth: 3,
    borderLeftColor: '#c4b5fd',
    paddingLeft: 12,
  },
  tasksBlock: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 8,
    gap: 4,
  },
  tasksLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
  },
  nextTask: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#9ca3af',
  },
  emptyPlan: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#e5e7eb',
    padding: 16,
    alignItems: 'center',
  },
  emptyPlanText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9ca3af',
  },
  goalRow: {
    gap: 6,
  },
  goalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    marginRight: 8,
  },
  badge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeDone: {
    backgroundColor: '#dcfce7',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    textTransform: 'capitalize',
  },
  progressBg: {
    height: 4,
    backgroundColor: '#f3f4f6',
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    backgroundColor: '#7c3aed',
    borderRadius: 2,
  },
});
