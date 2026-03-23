import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import FeedSwitch from '@/components/feed/FeedSwitch';
import PostCard from '@/components/posts/PostCard';
import MeditationCard from '@/components/meditations/MeditationCard';
import MeditationButton from '@/components/posts/MeditationButton';
import MeditationComposer from '@/components/meditations/MeditationComposer';
import MeditationStreak from '@/components/meditations/MeditationStreak';

export default function PostsScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'posts' | 'meditations'>('posts');
  const [posts, setPosts] = useState<any[]>([]);
  const [meditations, setMeditations] = useState<any[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [postVisibility, setPostVisibility] = useState<'private' | 'shared'>('private');
  const [showComposer, setShowComposer] = useState(false);
  const [showMeditationComposer, setShowMeditationComposer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadPosts(), loadMeditations()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles:author_id(name, avatar_url)')
        .or(`visibility.eq.shared,partner_id.eq.${user?.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error loading posts:', error);
    }
  };

  const loadMeditations = async () => {
    try {
      const { data, error } = await supabase
        .from('meditations')
        .select('*')
        .eq('author_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMeditations(data || []);
    } catch (error) {
      console.error('Error loading meditations:', error);
    }
  };

  const createPost = async () => {
    if (!newPostContent.trim() || submitting) return;

    setSubmitting(true);
    try {
      // Get partner_id if visibility is shared
      let partnerId = null;
      if (postVisibility === 'shared') {
        const { data: profile } = await supabase
          .from('profiles')
          .select('partner_id')
          .eq('id', user?.id)
          .single();
        partnerId = profile?.partner_id;
      }

      const { error } = await supabase.from('posts').insert({
        content: newPostContent.trim(),
        author_id: user?.id,
        user_id: user?.id,
        partner_id: partnerId,
        visibility: postVisibility,
      });

      if (error) throw error;

      setNewPostContent('');
      setPostVisibility('private');
      setShowComposer(false);
      loadPosts();
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMeditation = async (meditationId: string) => {
    Alert.alert('Delete Meditation', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase
              .from('meditations')
              .delete()
              .eq('id', meditationId);

            if (error) throw error;
            loadMeditations();
          } catch (error) {
            console.error('Error deleting meditation:', error);
            Alert.alert('Error', 'Failed to delete meditation');
          }
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
      >
        <FeedSwitch activeTab={activeTab} onSwitch={setActiveTab} />

        {activeTab === 'posts' && (
          <>
            {showComposer && (
              <View style={styles.composer}>
                <TextInput
                  style={styles.composerInput}
                  placeholder="What's on your mind?"
                  value={newPostContent}
                  onChangeText={setNewPostContent}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <View style={styles.composerActions}>
                  <View style={styles.visibilitySelector}>
                    <TouchableOpacity
                      style={[
                        styles.visibilityButton,
                        postVisibility === 'private' && styles.visibilityButtonActive,
                      ]}
                      onPress={() => setPostVisibility('private')}
                    >
                      <Ionicons
                        name="lock-closed"
                        size={16}
                        color={postVisibility === 'private' ? '#fff' : '#6b7280'}
                      />
                      <Text
                        style={[
                          styles.visibilityText,
                          postVisibility === 'private' && styles.visibilityTextActive,
                        ]}
                      >
                        Private
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.visibilityButton,
                        postVisibility === 'shared' && styles.visibilityButtonActive,
                      ]}
                      onPress={() => setPostVisibility('shared')}
                    >
                      <Ionicons
                        name="people"
                        size={16}
                        color={postVisibility === 'shared' ? '#fff' : '#6b7280'}
                      />
                      <Text
                        style={[
                          styles.visibilityText,
                          postVisibility === 'shared' && styles.visibilityTextActive,
                        ]}
                      >
                        Shared
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.composerButtons}>
                    <TouchableOpacity onPress={() => setShowComposer(false)}>
                      <Text style={styles.cancelButton}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.postButton,
                        (!newPostContent.trim() || submitting) && { opacity: 0.5 },
                      ]}
                      onPress={createPost}
                      disabled={!newPostContent.trim() || submitting}
                    >
                      {submitting ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={styles.postButtonText}>Post</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {posts.map((post: any) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={user.id}
                onUpdate={loadPosts}
              />
            ))}

            {posts.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubbles-outline" size={48} color="#d1d5db" />
                <Text style={styles.emptyText}>No posts yet</Text>
                <Text style={styles.emptySubtext}>Be the first to share something!</Text>
              </View>
            )}
          </>
        )}

        {activeTab === 'meditations' && (
          <>
            <View style={styles.meditationHeader}>
              <MeditationButton onPress={() => setShowMeditationComposer(true)} />
            </View>

            {meditations.length > 0 && <MeditationStreak meditations={meditations} />}

            {meditations.map((meditation: any) => (
              <MeditationCard
                key={meditation.id}
                meditation={meditation}
                currentUserId={user.id}
                onDelete={() => handleDeleteMeditation(meditation.id)}
              />
            ))}

            {meditations.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <Ionicons name="book-outline" size={48} color="#d1d5db" />
                <Text style={styles.emptyText}>No meditations yet</Text>
                <Text style={styles.emptySubtext}>Start your spiritual journey today!</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {activeTab === 'posts' && (
        <TouchableOpacity style={styles.fab} onPress={() => setShowComposer(true)}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <MeditationComposer
        visible={showMeditationComposer}
        onClose={() => setShowMeditationComposer(false)}
        onSuccess={loadMeditations}
        userId={user.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  composer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  composerInput: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  composerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  visibilitySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  visibilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  visibilityButtonActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  visibilityText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
  },
  visibilityTextActive: {
    color: '#fff',
  },
  composerButtons: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  cancelButton: {
    fontSize: 15,
    color: '#6b7280',
  },
  postButton: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  postButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  meditationHeader: {
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9ca3af',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#d1d5db',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});
