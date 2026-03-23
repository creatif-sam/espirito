import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const MOODS = [
  { id: 'great', emoji: '😊', label: 'Great', color: '#22c55e', verse: 'This is the day the Lord has made' },
  { id: 'inspired', emoji: '🤩', label: 'Inspired', color: '#8b5cf6', verse: 'I can do all things through Christ' },
  { id: 'okay', emoji: '😐', label: 'Okay', color: '#6b7280', verse: 'My grace is sufficient for you' },
  { id: 'productive', emoji: '😔', label: 'Tired', color: '#f59e0b', verse: 'Come to me, all who are weary' },
  { id: 'tired', emoji: '😴', label: 'Sleepy', color: '#64748b', verse: 'He gives strength to the weary' },
  { id: 'stressed', emoji: '😡', label: 'Stressed', color: '#ef4444', verse: 'Cast all your anxiety on Him' },
];

interface MoodPickerProps {
  selectedMood?: string;
  onSelect: (mood: string) => void;
}

export default function MoodPicker({ selectedMood, onSelect }: MoodPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>How are you feeling today?</Text>
      <View style={styles.moodGrid}>
        {MOODS.map((mood) => (
          <TouchableOpacity
            key={mood.id}
            style={[
              styles.moodButton,
              { backgroundColor: mood.color + '20' },
              selectedMood === mood.id && { borderWidth: 3, borderColor: mood.color },
            ]}
            onPress={() => onSelect(mood.id)}
          >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            <Text style={[styles.moodLabel, { color: mood.color }]}>{mood.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {selectedMood && (
        <View style={styles.verseContainer}>
          <Text style={styles.verse}>
            "{MOODS.find((m) => m.id === selectedMood)?.verse}"
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moodButton: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  verseContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  verse: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#6b7280',
    textAlign: 'center',
  },
});
