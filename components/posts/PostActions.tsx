import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PostActionsProps {
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  onLikePress: () => void;
  onCommentPress: () => void;
}

export default function PostActions({
  likeCount,
  commentCount,
  isLiked,
  onLikePress,
  onCommentPress,
}: PostActionsProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onLikePress}>
        <Ionicons
          name={isLiked ? 'heart' : 'heart-outline'}
          size={20}
          color={isLiked ? '#dc2626' : '#6b7280'}
        />
        <Text style={[styles.count, isLiked && { color: '#dc2626' }]}>{likeCount}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={onCommentPress}>
        <Ionicons name="chatbubble-outline" size={20} color="#6b7280" />
        <Text style={styles.count}>{commentCount}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    gap: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  count: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
});
