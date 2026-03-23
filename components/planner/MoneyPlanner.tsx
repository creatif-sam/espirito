import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,} from 'react-native';
import MoneyLog from './money/MoneyLog';
import MoneyCharts from './money/MoneyCharts';
import MoneyBudget from './money/MoneyBudget';

type Tab = 'log' | 'charts' | 'budget';

export default function MoneyPlanner() {
  const [tab, setTab] = useState<Tab>('log');

  return (
    <View style={styles.container}>
      {/* Sub Tabs */}
      <View style={styles.subTabs}>
        <TouchableOpacity
          style={[styles.subTab, tab === 'log' && styles.subTabActive]}
          onPress={() => setTab('log')}
        >
          <Text style={[styles.subTabText, tab === 'log' && styles.subTabTextActive]}>
            Log
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.subTab, tab === 'charts' && styles.subTabActive]}
          onPress={() => setTab('charts')}
        >
          <Text style={[styles.subTabText, tab === 'charts' && styles.subTabTextActive]}>
            Charts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.subTab, tab === 'budget' && styles.subTabActive]}
          onPress={() => setTab('budget')}
        >
          <Text style={[styles.subTabText, tab === 'budget' && styles.subTabTextActive]}>
            Budget
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {tab === 'log' && <MoneyLog />}
      {tab === 'charts' && <MoneyCharts />}
      {tab === 'budget' && <MoneyBudget />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  subTabs: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    margin: 12,
    padding: 4,
    borderRadius: 12,
    gap: 4,
  },
  subTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  subTabActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  subTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
  },
  subTabTextActive: {
    color: '#0f172a',
  },
});
