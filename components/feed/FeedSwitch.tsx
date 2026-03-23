import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface FeedSwitchProps {
  activeTab: 'posts' | 'meditations';
  onSwitch: (tab: 'posts' | 'meditations') => void;
}

export default function FeedSwitch({ activeTab, onSwitch }: FeedSwitchProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'posts' && styles.activeTab]}
        onPress={() => onSwitch('posts')}
      >
        <Text style={[styles.tabText, activeTab === 'posts' && styles.activeTabText]}>
          Posts
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'meditations' && styles.activeTab]}
        onPress={() => onSwitch('meditations')}
      >
        <Text style={[styles.tabText, activeTab === 'meditations' && styles.activeTabText]}>
          Meditations
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#7c3aed',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  activeTabText: {
    color: '#fff',
  },
});
