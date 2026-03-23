import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ReadingList from './ReadingList';

type TabValue = 'read' | 'quiz' | 'creative';

export default function ReadAppTabs() {
  const [activeTab, setActiveTab] = useState<TabValue>('read');

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsList}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'read' && styles.tabActive]}
          onPress={() => setActiveTab('read')}
        >
          <Ionicons
            name="book"
            size={16}
            color={activeTab === 'read' ? '#7c3aed' : '#9ca3af'}
          />
          <Text
            style={[styles.tabLabel, activeTab === 'read' && styles.tabLabelActive]}
          >
            READ
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'quiz' && styles.tabActive]}
          onPress={() => setActiveTab('quiz')}
        >
          <Ionicons
            name="checkmark-done"
            size={16}
            color={activeTab === 'quiz' ? '#7c3aed' : '#9ca3af'}
          />
          <Text
            style={[styles.tabLabel, activeTab === 'quiz' && styles.tabLabelActive]}
          >
            QUIZ
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'creative' && styles.tabActive]}
          onPress={() => setActiveTab('creative')}
        >
          <Ionicons
            name="sparkles"
            size={16}
            color={activeTab === 'creative' ? '#7c3aed' : '#9ca3af'}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'creative' && styles.tabLabelActive,
            ]}
          >
            CREATE
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content}>
        {activeTab === 'read' && <ReadingList />}
        {activeTab === 'quiz' && (
          <View style={styles.comingSoon}>
            <Ionicons name="construct" size={48} color="#9ca3af" />
            <Text style={styles.comingSoonText}>Quiz feature coming soon!</Text>
          </View>
        )}
        {activeTab === 'creative' && (
          <View style={styles.comingSoon}>
            <Ionicons name="construct" size={48} color="#9ca3af" />
            <Text style={styles.comingSoonText}>Creative feature coming soon!</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsList: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 16,
    padding: 6,
    gap: 6,
    marginHorizontal: 16,
    marginTop: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: '#ede9fe',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 3,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#9ca3af',
  },
  tabLabelActive: {
    color: '#7c3aed',
  },
  content: {
    flex: 1,
    marginTop: 16,
  },
  comingSoon: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  comingSoonText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#9ca3af',
  },
});
