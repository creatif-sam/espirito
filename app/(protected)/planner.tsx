import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DailyPlanner from '@/components/planner/DailyPlanner';
import MoneyPlanner from '@/components/planner/MoneyPlanner';

type PlanningMode = 'time' | 'money';

export default function PlannerScreen() {
  const [mode, setMode] = useState<PlanningMode>('time');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daily Planning</Text>
      </View>

      {/* Mode Tabs */}
      <View style={styles.modeTab}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'time' && styles.modeButtonActive]}
          onPress={() => setMode('time')}
        >
          <Ionicons
            name="time"
            size={16}
            color={mode === 'time' ? '#fff' : '#6b7280'}
          />
          <Text
            style={[
              styles.modeButtonText,
              mode === 'time' && styles.modeButtonTextActive,
            ]}
          >
            Time
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'money' && styles.modeButtonActive]}
          onPress={() => setMode('money')}
        >
          <Ionicons
            name="wallet"
            size={16}
            color={mode === 'money' ? '#fff' : '#6b7280'}
          />
          <Text
            style={[
              styles.modeButtonText,
              mode === 'money' && styles.modeButtonTextActive,
            ]}
          >
            Money
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {mode === 'time' && <DailyPlanner />}
        {mode === 'money' && <MoneyPlanner />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
  modeTab: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    margin: 12,
    padding: 4,
    borderRadius: 12,
    gap: 8,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  modeButtonActive: {
    backgroundColor: '#7c3aed',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
});
