import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import type { Post } from '@/lib/types';

interface PostHeaderProps {
  post: Post & { profiles?: { name: string; avatar_url?: string } };
  currentUserId: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function PostHeader({ post, currentUserId, onEdit, onDelete }: PostHeaderProps) {
  const [menuVisible, setMenuVisible] = useState(false);
  const isOwner = post.author_id === currentUserId;
  const authorName = post.profiles?.name || 'Unknown';
  const avatarUrl = post.profiles?.avatar_url;

  const handleDelete = () => {
    setMenuVisible(false);
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: onDelete,
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarText}>{authorName[0]?.toUpperCase()}</Text>
          </View>
        )}
        <View>
          <Text style={styles.name}>{authorName}</Text>
          <View style={styles.meta}>
            <Text style={styles.timestamp}>
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </Text>
            {post.visibility === 'shared' && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Shared</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {isOwner && (
        <View>
          <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)} style={styles.menuButton}>
            <Ionicons name="ellipsis-vertical" size={20} color="#6b7280" />
          </TouchableOpacity>
          {menuVisible && (
            <View style={styles.menu}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setMenuVisible(false);
                  onEdit?.();
                }}
              >
                <Ionicons name="create-outline" size={18} color="#7c3aed" />
                <Text style={styles.menuText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={18} color="#dc2626" />
                <Text style={[styles.menuText, { color: '#dc2626' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timestamp: {
    fontSize: 13,
    color: '#6b7280',
  },
  badge: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    color: '#7c3aed',
    fontWeight: '500',
  },
  menuButton: {
    padding: 4,
  },
  menu: {
    position: 'absolute',
    right: 0,
    top: 32,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    minWidth: 120,
    zIndex: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  menuText: {
    fontSize: 14,
    color: '#374151',
  },
});
