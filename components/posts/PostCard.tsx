import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { supabase } from '@/lib/supabase';
import type { Post } from '@/lib/types';
import PostHeader from './PostHeader';
import FormattedContent from './FormattedContent';
import PostActions from './PostActions';
import CommentSection from './CommentSection';

interface PostCardProps {
  post: Post & {
    profiles?: { name: string; avatar_url?: string };
    meditations?: any;
  };
  currentUserId: string;
  onUpdate: () => void;
}

export default function PostCard({ post, currentUserId, onUpdate }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    loadReactionsAndComments();
  }, [post.id]);

  const loadReactionsAndComments = async () => {
    try {
      // Load reactions
      const { data: reactions, error: reactionsError } = await supabase
        .from('post_reactions')
        .select('*')
        .eq('post_id', post.id);

      if (reactionsError) throw reactionsError;

      setLikeCount(reactions?.length || 0);
      setIsLiked(reactions?.some((r: any) => r.user_id === currentUserId) || false);

      // Load comment count
      const { count, error: commentsError } = await supabase
        .from('post_comments')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', post.id);

      if (commentsError) throw commentsError;

      setCommentCount(count || 0);
    } catch (error) {
      console.error('Error loading reactions/comments:', error);
    }
  };

  const handleLike = async () => {
    if (loading) return;
    setLoading(true);

    try {
      if (isLiked) {
        // Unlike
        const { error } = await supabase
          .from('post_reactions')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', currentUserId);

        if (error) throw error;

        setIsLiked(false);
        setLikeCount((prev) => prev - 1);
      } else {
        // Like
        const { error } = await supabase.from('post_reactions').insert({
          post_id: post.id,
          user_id: currentUserId,
        });

        if (error) throw error;

        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      Alert.alert('Error', 'Failed to update like');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase.from('posts').delete().eq('id', post.id);

      if (error) throw error;

      onUpdate();
    } catch (error) {
      console.error('Error deleting post:', error);
      Alert.alert('Error', 'Failed to delete post');
    }
  };

  const handleEdit = () => {
    // TODO: Implement edit modal
    Alert.alert('Edit', 'Edit functionality coming soon');
  };

  return (
    <View style={styles.card}>
      <PostHeader
        post={post}
        currentUserId={currentUserId}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <FormattedContent content={post.content} style={styles.content} />

      <PostActions
        likeCount={likeCount}
        commentCount={commentCount}
        isLiked={isLiked}
        onLikePress={handleLike}
        onCommentPress={() => setShowComments(!showComments)}
      />

      {showComments && (
        <CommentSection postId={post.id} currentUserId={currentUserId} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  content: {
    marginBottom: 12,
  },
});
