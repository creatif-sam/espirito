import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import ReadAppTabs from '@/components/readapp/ReadAppTabs';

export default function ReadAppScreen() {
  return (
    <View style={styles.container}>
      {/* Page Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          Library<Text style={styles.dot}>.</Text>
        </Text>
        <Text style={styles.subtitle}>READ • QUIZ • CREATE</Text>
      </View>

      {/* Tabs */}
      <ReadAppTabs />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
    color: '#1f2937',
  },
  dot: {
    color: '#7c3aed',
  },
  subtitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#9ca3af',
    letterSpacing: 2,
    marginTop: 4,
  },
});
