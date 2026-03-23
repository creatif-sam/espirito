import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function MoneyBudget() {
  return (
    <View style={styles.container}>
      <View style={styles.comingSoon}>
        <Ionicons name="cash-outline" size={64} color="#cbd5e1" />
        <Text style={styles.comingSoonText}>Budget planner coming soon!</Text>
        <Text style={styles.comingSoonSubtext}>
          Set and track your spending limits
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 16,
  },
  comingSoonSubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 8,
    textAlign: 'center',
  },
});
