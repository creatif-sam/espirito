import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/lib/supabase';
import FormattedContent from './FormattedContent';

interface Comment {
  id: string;
  content: string;
  author_id: string;
  post_id: string;
  parent_comment_id: string | null;
  created_at: string;
  profiles?: {
    name: string;
    avatar_url?: string;
  };
  replies?: Comment[];
}

interface CommentItemProps {
  comment: Comment;
  currentUserId: string;
  onReplyAdded: () => void;
  depth?: number;
}

export default function CommentItem({
  comment,
  currentUserId,
  onReplyAdded,
  depth = 0,
}: CommentItemProps) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [submitting, setSubmitting] = useState(false);
  const [replies, setReplies] = useState<Comment[]>(comment.replies || []);

  const isOwner = comment.author_id === currentUserId;
  const authorName = comment.profiles?.name || 'Unknown';
  const avatarUrl = comment.profiles?.avatar_url;

  const handleReply = async () => {
    if (!replyText.trim() || submitting) return;

    setSubmitting(true);
    try {
      const { data: newComment, error } = await supabase
        .from('post_comments')
        .insert({
          content: replyText.trim(),
          author_id: currentUserId,
          post_id: comment.post_id,
          parent_comment_id: comment.id,
        })
        .select('*, profiles:author_id(name, avatar_url)')
        .single();

      if (error) throw error;

      setReplies([...replies, newComment]);
      setReplyText('');
      setShowReplyInput(false);
      onReplyAdded();
    } catch (error) {
      console.error('Error adding reply:', error);
      Alert.alert('Error', 'Failed to add reply');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editText.trim() || submitting) return;

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('post_comments')
        .update({ content: editText.trim() })
        .eq('id', comment.id);

      if (error) throw error;

      setEditing(false);
      onReplyAdded(); // Refresh
    } catch (error) {
      console.error('Error editing comment:', error);
      Alert.alert('Error', 'Failed to edit comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Comment', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase
              .from('post_comments')
              .delete()
              .eq('id', comment.id);

            if (error) throw error;
            onReplyAdded(); // Refresh
          } catch (error) {
            console.error('Error deleting comment:', error);
            Alert.alert('Error', 'Failed to delete comment');
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, depth > 0 && styles.reply]}>
      <View style={styles.main}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarText}>{authorName[0]?.toUpperCase()}</Text>
          </View>
        )}

        <View style={styles.content}>
          <Text style={styles.name}>{authorName}</Text>
          <Text style={styles.timestamp}>
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </Text>

          {editing ? (
            <View style={styles.editContainer}>
              <TextInput
                style={styles.editInput}
                value={editText}
                onChangeText={setEditText}
                multiline
                autoFocus
              />
              <View style={styles.editActions}>
                <TouchableOpacity onPress={() => setEditing(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleEdit} disabled={submitting}>
                  <Text style={[styles.saveText, submitting && { opacity: 0.5 }]}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <FormattedContent content={comment.content} style={styles.text} />
          )}

          <View style={styles.actions}>
            <TouchableOpacity onPress={() => setShowReplyInput(!showReplyInput)}>
              <Text style={styles.actionText}>Reply</Text>
            </TouchableOpacity>
            {isOwner && !editing && (
              <>
                <TouchableOpacity onPress={() => setEditing(true)}>
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDelete}>
                  <Text style={[styles.actionText, { color: '#dc2626' }]}>Delete</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>

      {showReplyInput && (
        <View style={styles.replyInputContainer}>
          <TextInput
            style={styles.replyInput}
            placeholder="Write a reply..."
            value={replyText}
            onChangeText={setReplyText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, !replyText.trim() && { opacity: 0.5 }]}
            onPress={handleReply}
            disabled={!replyText.trim() || submitting}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {replies.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          currentUserId={currentUserId}
          onReplyAdded={onReplyAdded}
          depth={depth + 1}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  reply: {
    marginLeft: 44,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#e5e7eb',
  },
  main: {
    flexDirection: 'row',
    gap: 12,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarFallback: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  timestamp: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    color: '#374151',
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionText: {
    fontSize: 13,
    color: '#7c3aed',
    fontWeight: '500',
  },
  editContainer: {
    marginTop: 4,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  cancelText: {
    fontSize: 14,
    color: '#6b7280',
  },
  saveText: {
    fontSize: 14,
    color: '#7c3aed',
    fontWeight: '600',
  },
  replyInputContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginLeft: 44,
  },
  replyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    minHeight: 40,
  },
  sendButton: {
    backgroundColor: '#7c3aed',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
