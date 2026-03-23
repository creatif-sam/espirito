import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import NewGoalForm from '@/components/goals/NewGoalForm';
import VisionBoard from '@/components/goals/VisionBoard';
import VisionCreator from '@/components/goals/VisionCreator';
import VisionDetailModal from '@/components/goals/VisionDetailModal';
import { formatDistanceToNow } from 'date-fns';

const STATUS_COLORS = {
  to_do: '#6b7280',
  doing: '#f59e0b',
  blocked: '#ef4444',
  done: '#22c55e',
};

type FilterStatus = 'all' | 'to_do' | 'doing' | 'blocked' | 'done';
type TabType = 'overview' | 'goals' | 'visions';

export default function GoalsScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('goals');
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [goals, setGoals] = useState<any[]>([]);
  const [visions, setVisions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showVisionCreator, setShowVisionCreator] = useState(false);
  const [showVisionDetail, setShowVisionDetail] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [editingVision, setEditingVision] = useState<any>(null);
  const [selectedVision, setSelectedVision] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadGoals(), loadVisions(), loadCategories()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadGoals = async () => {
    try {
      const { data, error } = await supabase
        .from('goals')
        .select('*, goal_categories(*), visions(*)')
        .or(`owner_id.eq.${user?.id},partner_id.eq.${user?.id}`)
        .order('due_date', { ascending: true });

      if (error) throw error;
      setGoals(data || []);
    } catch (error) {
      console.error('Error loading goals:', error);
    }
  };

  const loadVisions = async () => {
    try {
      const { data, error } = await supabase
        .from('visions')
        .select('*')
        .eq('owner_id', user?.id)
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate goal count and progress for each vision
      const visionsWithStats = await Promise.all(
        (data || []).map(async (vision) => {
          const visionGoals = goals.filter((g) => g.vision_id === vision.id);
          const completedGoals = visionGoals.filter((g) => g.status === 'done');
          const progress = visionGoals.length > 0
            ? (completedGoals.length / visionGoals.length) * 100
            : 0;

          return {
            ...vision,
            goal_count: visionGoals.length,
            progress,
          };
        })
      );

      setVisions(visionsWithStats);
    } catch (error) {
      console.error('Error loading visions:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('goal_categories')
        .select('*')
        .eq('user_id', user?.id);

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleStatusChange = async (goalId: string, newStatus: string) => {
    try {
      const progress = newStatus === 'done' ? 100 : newStatus === 'doing' ? 50 : 0;

      const { error } = await supabase
        .from('goals')
        .update({ status: newStatus, progress })
        .eq('id', goalId);

      if (error) throw error;

      loadGoals();

      if (newStatus === 'done') {
        // Show celebration feedback
        Alert.alert('🎉 Congratulations!', 'Goal completed!');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    Alert.alert('Delete Goal', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase
              .from('goals')
              .delete()
              .eq('id', goalId);

            if (error) throw error;
            loadGoals();
          } catch (error) {
            console.error('Error deleting goal:', error);
            Alert.alert('Error', 'Failed to delete goal');
          }
        },
      },
    ]);
  };

  const handleDeleteVision = async (visionId: string) => {
    try {
      const { error } = await supabase
        .from('visions')
        .delete()
        .eq('id', visionId);

      if (error) throw error;
      loadData();
      Alert.alert('Success', 'Vision deleted');
    } catch (error) {
      console.error('Error deleting vision:', error);
      Alert.alert('Error', 'Failed to delete vision');
    }
  };

  const filteredGoals = filter === 'all' ? goals : goals.filter((g) => g.status === filter);

  // Group goals by vision
  const groupedGoals: any = {};
  filteredGoals.forEach((goal) => {
    const key = goal.vision_id || 'no-vision';
    if (!groupedGoals[key]) {
      groupedGoals[key] = {
        vision: goal.visions,
        goals: [],
      };
    }
    groupedGoals[key].goals.push(goal);
  });

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'goals' && styles.activeTab]}
          onPress={() => setActiveTab('goals')}
        >
          <Text style={[styles.tabText, activeTab === 'goals' && styles.activeTabText]}>
            Goals
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'visions' && styles.activeTab]}
          onPress={() => setActiveTab('visions')}
        >
          <Text style={[styles.tabText, activeTab === 'visions' && styles.activeTabText]}>
            Visions
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
      >
        {activeTab === 'overview' && (
          <View style={styles.overviewContainer}>
            <Text style={styles.sectionTitle}>Vision Board</Text>
            <VisionBoard 
              visions={visions}
              totalGoals={goals.length}
              completedGoals={goals.filter((g) => g.status === 'done').length}
              thisMonthGoals={goals.filter((g) => {
                if (!g.due_date) return false;
                const dueDate = new Date(g.due_date);
                const now = new Date();
                return dueDate.getMonth() === now.getMonth() && 
                       dueDate.getFullYear() === now.getFullYear();
              }).length}
            />
          </View>
        )}

        {activeTab === 'goals' && (
          <>
            {/* Filter Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              {(['all', 'to_do', 'doing', 'blocked', 'done'] as FilterStatus[]).map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.filterChip,
                    filter === status && styles.filterChipActive,
                  ]}
                  onPress={() => setFilter(status)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filter === status && styles.filterChipTextActive,
                    ]}
                  >
                    {status.replace('_', ' ').toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Grouped Goals */}
            {Object.entries(groupedGoals).map(([key, group]: [string, any]) => (
              <View key={key} style={styles.goalGroup}>
                {group.vision && (
                  <View style={styles.visionHeader}>
                    <Text style={styles.visionEmoji}>{group.vision.icon_emoji || '🎯'}</Text>
                    <Text style={styles.visionTitle}>{group.vision.title}</Text>
                    <View style={styles.visionProgress}>
                      <Text style={styles.visionProgressText}>
                        {group.goals.filter((g: any) => g.status === 'done').length}/{group.goals.length}
                      </Text>
                    </View>
                  </View>
                )}

                {group.goals.map((goal: any) => (
                  <View key={goal.id} style={styles.goalCard}>
                    {goal.goal_categories && (
                      <View
                        style={[
                          styles.categoryBadge,
                          { backgroundColor: goal.goal_categories.color + '20' },
                        ]}
                      >
                        <Text style={styles.categoryEmoji}>{goal.goal_categories.emoji}</Text>
                        <Text
                          style={[
                            styles.categoryName,
                            { color: goal.goal_categories.color },
                          ]}
                        >
                          {goal.goal_categories.name}
                        </Text>
                      </View>
                    )}

                    <Text
                      style={[
                        styles.goalTitle,
                        goal.status === 'done' && styles.goalTitleDone,
                      ]}
                    >
                      {goal.title}
                    </Text>

                    {goal.description && (
                      <Text style={styles.goalDescription}>{goal.description}</Text>
                    )}

                    <View style={styles.goalMeta}>
                      <View style={styles.dueDateContainer}>
                        <Ionicons name="calendar-outline" size={14} color="#6b7280" />
                        <Text style={styles.dueDateText}>
                          {formatDistanceToNow(new Date(goal.due_date), { addSuffix: true })}
                        </Text>
                      </View>

                      <View style={styles.goalActions}>
                        <View style={styles.statusPicker}>
                          {(['to_do', 'doing', 'blocked', 'done'] as const).map((status) => (
                            <TouchableOpacity
                              key={status}
                              style={[
                                styles.statusButton,
                                goal.status === status && {
                                  backgroundColor: STATUS_COLORS[status],
                                },
                              ]}
                              onPress={() => handleStatusChange(goal.id, status)}
                            >
                              <Text
                                style={[
                                  styles.statusButtonText,
                                  goal.status === status && styles.statusButtonTextActive,
                                ]}
                              >
                                {status.replace('_', ' ')}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>

                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => {
                            setEditingGoal(goal);
                            setShowForm(true);
                          }}
                        >
                          <Ionicons name="create-outline" size={20} color="#7c3aed" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => handleDeleteGoal(goal.id)}
                        >
                          <Ionicons name="trash-outline" size={20} color="#dc2626" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ))}

            {filteredGoals.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <Ionicons name="flag-outline" size={48} color="#d1d5db" />
                <Text style={styles.emptyText}>No goals yet</Text>
                <Text style={styles.emptySubtext}>Create your first goal!</Text>
              </View>
            )}
          </>
        )}

        {activeTab === 'visions' && (
          <>
            {visions.map((vision) => (
              <TouchableOpacity
                key={vision.id}
                style={styles.visionCard}
                onPress={() => {
                  setSelectedVision(vision);
                  setShowVisionDetail(true);
                }}
              >
                <View style={styles.visionCardHeader}>
                  <Text style={styles.visionCardEmoji}>{vision.icon_emoji || '🎯'}</Text>
                  <View style={styles.visionCardInfo}>
                    <Text style={styles.visionCardTitle}>{vision.title}</Text>
                    {vision.description && (
                      <Text style={styles.visionCardDescription} numberOfLines={2}>
                        {vision.description}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.visionCardStats}>
                  <View style={styles.visionStat}>
                    <Ionicons name="flag" size={14} color="#6b7280" />
                    <Text style={styles.visionCardStat}>
                      {vision.goal_count || 0} goals
                    </Text>
                  </View>
                  {vision.target_date && (() => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const target = new Date(vision.target_date);
                    target.setHours(0, 0, 0, 0);
                    const daysLeft = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    const isOverdue = daysLeft < 0;
                    
                    return (
                      <View style={[
                        styles.countdownBadge,
                        { backgroundColor: isOverdue ? '#fee2e2' : '#dcfce7' }
                      ]}>
                        <Ionicons 
                          name={isOverdue ? "alert-circle" : "time"} 
                          size={14} 
                          color={isOverdue ? '#dc2626' : '#16a34a'} 
                        />
                        <Text style={[
                          styles.countdownText,
                          { color: isOverdue ? '#dc2626' : '#16a34a' }
                        ]}>
                          {isOverdue ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                        </Text>
                      </View>
                    );
                  })()}
                </View>
              </TouchableOpacity>
            ))}

            {visions.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <Ionicons name="telescope-outline" size={48} color="#d1d5db" />
                <Text style={styles.emptyText}>No visions yet</Text>
                <Text style={styles.emptySubtext}>Cast your first vision!</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {activeTab === 'goals' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            setEditingGoal(null);
            setShowForm(true);
          }}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      {activeTab === 'visions' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            setEditingVision(null);
            setShowVisionCreator(true);
          }}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <NewGoalForm
        visible={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingGoal(null);
        }}
        onSuccess={loadGoals}
        userId={user.id}
        initialData={editingGoal}
      />

      <VisionCreator
        visible={showVisionCreator}
        onClose={() => {
          setShowVisionCreator(false);
          setEditingVision(null);
        }}
        onSuccess={() => {
          loadData();
        }}
        initialData={editingVision}
      />

      <VisionDetailModal
        visible={showVisionDetail}
        onClose={() => {
          setShowVisionDetail(false);
          setSelectedVision(null);
        }}
        vision={selectedVision}
        onEdit={() => {
          setShowVisionDetail(false);
          setEditingVision(selectedVision);
          setShowVisionCreator(true);
        }}
        onDelete={() => {
          setShowVisionDetail(false);
          handleDeleteVision(selectedVision?.id);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#7c3aed',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  activeTabText: {
    color: '#7c3aed',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  overviewContainer: {
    gap: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#7c3aed',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  filterScroll: {
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#fff',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  goalGroup: {
    marginBottom: 24,
  },
  visionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  visionEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  visionTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  visionProgress: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  visionProgressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7c3aed',
  },
  goalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 14,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  goalTitleDone: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  goalDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  goalMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dueDateText: {
    fontSize: 12,
    color: '#6b7280',
  },
  goalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPicker: {
    flexDirection: 'row',
    gap: 4,
  },
  statusButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statusButtonText: {
    fontSize: 10,
    color: '#6b7280',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  statusButtonTextActive: {
    color: '#fff',
  },
  actionButton: {
    padding: 4,
  },
  visionCard: {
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
  visionCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  visionCardEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  visionCardInfo: {
    flex: 1,
  },
  visionCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  visionCardDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  visionCardStats: {
    flexDirection: 'row',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  visionStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  visionCardStat: {
    fontSize: 13,
    color: '#9ca3af',
  },
  countdownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countdownText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9ca3af',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#d1d5db',
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});
