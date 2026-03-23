import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/lib/types';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'privacy'>('profile');

  const [goalCount, setGoalCount] = useState(0);
  const [completedGoals, setCompletedGoals] = useState(0);
  const [postCount, setPostCount] = useState(0);
  const [availablePartners, setAvailablePartners] = useState<Profile[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState('');

  useEffect(() => {
    if (user) loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const [profileRes, goalsRes, postsRes, partnersRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase
        .from('goals')
        .select('id, status')
        .eq('owner_id', user.id),
      supabase
        .from('posts')
        .select('id', { count: 'exact', head: true })
        .eq('author_id', user.id),
      supabase
        .from('profiles')
        .select('*')
        .neq('id', user.id)
        .order('name'),
    ]);

    if (profileRes.data) {
      setProfile(profileRes.data);
      setName(profileRes.data.name ?? '');
      setSelectedPartnerId(profileRes.data.partner_id ?? '');
    }
    
    const goals = goalsRes.data ?? [];
    setGoalCount(goals.length);
    setCompletedGoals(goals.filter(g => g.status === 'done').length);
    setPostCount(postsRes.count ?? 0);
    setAvailablePartners(partnersRes.data ?? []);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ name: name.trim() })
      .eq('id', user.id);
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setProfile((prev) => (prev ? { ...prev, name: name.trim() } : prev));
      setEditing(false);
    }
    setSaving(false);
  };

  const updatePartner = async (partnerId: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ partner_id: partnerId || null })
      .eq('id', user.id);
    
    if (!error) {
      setProfile((prev) => (prev ? { ...prev, partner_id: partnerId || undefined } : prev));
      setSelectedPartnerId(partnerId);
    }
  };

  const handleLogout = () => {
    Alert.alert(t.logoutConfirm, t.areYouSure, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.logout,
        style: 'destructive',
        onPress: signOut,
      },
    ]);
  };

  const completionRate = goalCount === 0 ? '0%' : `${Math.round((completedGoals / goalCount) * 100)}%`;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Hero Background */}
      <View style={styles.hero} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Logout Button (Fixed Top Right) */}
        <TouchableOpacity style={styles.logoutBtnTop} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#111827" />
        </TouchableOpacity>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            {/* Avatar with Camera Button */}
            <View style={styles.avatarContainer}>
              {profile?.avatar_url ? (
                <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>{(name || 'U')[0].toUpperCase()}</Text>
                </View>
              )}
              <TouchableOpacity style={styles.cameraBtn}>
                <Ionicons name="camera" size={16} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Name and Stats */}
            <View style={styles.profileInfo}>
              {editing ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={styles.editInput}
                    value={name}
                    onChangeText={setName}
                    placeholder={t.name}
                    placeholderTextColor="#9ca3af"
                  />
                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={handleSave}
                    disabled={saving}
                  >
                    {saving ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Ionicons name="save" size={16} color="#fff" />
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setEditing(false)}>
                    <Text style={styles.cancelText}>{t.cancel}</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.nameRow}>
                  <Text style={styles.userName}>{name || 'Unnamed User'}</Text>
                  <TouchableOpacity onPress={() => setEditing(true)}>
                    <Text style={styles.editLink}>{t.editProfile}</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Stats */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{goalCount}</Text>
                  <Text style={styles.statLabel}>{t.goals_}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{completionRate}</Text>
                  <Text style={styles.statLabel}>{t.completed}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{postCount}</Text>
                  <Text style={styles.statLabel}>{t.posts_}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Partner Selection Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="people" size={16} color="#7c3aed" />
            <Text style={styles.cardTitle}>{t.partner}</Text>
          </View>

          <View style={styles.partnerSelector}>
            <Text style={styles.partnerLabel}>{t.selectPartner}:</Text>
            <View style={styles.partnerOptions}>
              <TouchableOpacity
                style={[styles.partnerOption, !selectedPartnerId && styles.partnerOptionActive]}
                onPress={() => updatePartner('')}
              >
                <Text style={[styles.partnerOptionText, !selectedPartnerId && styles.partnerOptionTextActive]}>
                  {t.noPartner}
                </Text>
              </TouchableOpacity>
              {availablePartners.map((partner) => (
                <TouchableOpacity
                  key={partner.id}
                  style={[styles.partnerOption, selectedPartnerId === partner.id && styles.partnerOptionActive]}
                  onPress={() => updatePartner(partner.id)}
                >
                  <Text style={[styles.partnerOptionText, selectedPartnerId === partner.id && styles.partnerOptionTextActive]}>
                    {partner.name || 'Unnamed User'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Language Switcher Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="language" size={16} color="#7c3aed" />
            <Text style={styles.cardTitle}>{t.name === 'Name' ? 'Language' : 'Langue'}</Text>
          </View>

          <View style={styles.languageSelector}>
            <TouchableOpacity
              style={[styles.languageOption, language === 'en' && styles.languageOptionActive]}
              onPress={() => setLanguage('en')}
            >
              <Text style={styles.languageFlag}>🇬🇧</Text>
              <Text style={[styles.languageText, language === 'en' && styles.languageTextActive]}>
                English
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.languageOption, language === 'fr' && styles.languageOptionActive]}
              onPress={() => setLanguage('fr')}
            >
              <Text style={styles.languageFlag}>🇫🇷</Text>
              <Text style={[styles.languageText, language === 'fr' && styles.languageTextActive]}>
                Français
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Privacy Policy Section */}
        <TouchableOpacity
          style={styles.privacyLink}
          onPress={() => setActiveTab(activeTab === 'profile' ? 'privacy' : 'profile')}
        >
          <Ionicons name="shield-checkmark" size={16} color="#7c3aed" />
          <Text style={styles.privacyLinkText}>
            {activeTab === 'profile' ? t.viewPrivacyPolicy : t.backToProfile}
          </Text>
        </TouchableOpacity>

        {activeTab === 'privacy' && (
          <View style={styles.privacyContent}>
            <Text style={styles.privacyTitle}>{t.privacyPolicy}</Text>
            <Text style={styles.privacyDate}>{t.lastUpdated}: March 23, 2026</Text>

            <Text style={styles.privacyHeading}>1. Information We Collect</Text>
            <Text style={styles.privacyText}>
              We collect information you provide directly to us when you create an account, use our services, or communicate with us. This includes:
            </Text>
            <Text style={styles.privacyBullet}>• Name and email address</Text>
            <Text style={styles.privacyBullet}>• Profile information (avatar, bio)</Text>
            <Text style={styles.privacyBullet}>• Goals, tasks, and planning data</Text>
            <Text style={styles.privacyBullet}>• Reading logs and quiz responses</Text>
            <Text style={styles.privacyBullet}>• Posts and meditations you create</Text>

            <Text style={styles.privacyHeading}>2. How We Use Your Information</Text>
            <Text style={styles.privacyText}>
              We use the information we collect to:
            </Text>
            <Text style={styles.privacyBullet}>• Provide, maintain, and improve our services</Text>
            <Text style={styles.privacyBullet}>• Personalize your experience</Text>
            <Text style={styles.privacyBullet}>• Send you updates and notifications</Text>
            <Text style={styles.privacyBullet}>• Analyze usage patterns to improve features</Text>
            <Text style={styles.privacyBullet}>• Protect against fraud and abuse</Text>

            <Text style={styles.privacyHeading}>3. Data Sharing</Text>
            <Text style={styles.privacyText}>
              We do not sell your personal information. We may share your information only in the following circumstances:
            </Text>
            <Text style={styles.privacyBullet}>• With your explicit consent</Text>
            <Text style={styles.privacyBullet}>• With your linked partner (for shared goals and tasks)</Text>
            <Text style={styles.privacyBullet}>• When required by law or to protect our rights</Text>
            <Text style={styles.privacyBullet}>• With service providers who assist us (e.g., Supabase for hosting)</Text>

            <Text style={styles.privacyHeading}>4. Data Security</Text>
            <Text style={styles.privacyText}>
              We implement appropriate security measures to protect your information, including encryption in transit and at rest. However, no method of transmission over the internet is 100% secure.
            </Text>

            <Text style={styles.privacyHeading}>5. Your Rights</Text>
            <Text style={styles.privacyText}>You have the right to:</Text>
            <Text style={styles.privacyBullet}>• Access your personal data</Text>
            <Text style={styles.privacyBullet}>• Correct inaccurate data</Text>
            <Text style={styles.privacyBullet}>• Delete your account and data</Text>
            <Text style={styles.privacyBullet}>• Export your data</Text>
            <Text style={styles.privacyBullet}>• Opt out of communications</Text>

            <Text style={styles.privacyHeading}>6. Cookies and Tracking</Text>
            <Text style={styles.privacyText}>
              We use local storage and similar technologies to enhance your experience and remember your preferences.
            </Text>

            <Text style={styles.privacyHeading}>7. Children's Privacy</Text>
            <Text style={styles.privacyText}>
              Our services are not intended for children under 13. We do not knowingly collect information from children under 13.
            </Text>

            <Text style={styles.privacyHeading}>8. Changes to This Policy</Text>
            <Text style={styles.privacyText}>
              We may update this privacy policy from time to time. We will notify you of any changes by updating the "Last Updated" date.
            </Text>

            <Text style={styles.privacyHeading}>9. Contact Us</Text>
            <Text style={styles.privacyText}>
              If you have questions about this privacy policy, please contact us at privacy@samur.app
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  hero: {
    height: 224,
    backgroundColor: '#7c3aed',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  content: {
    padding: 16,
    paddingTop: 144,
    paddingBottom: 140,
    gap: 16,
  },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  logoutBtnTop: {
    position: 'absolute',
    top: 16,
    right:  16,
    backgroundColor: '#fff',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 100,
  },

  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  profileRow: {
    flexDirection: 'row',
    gap: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 5,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarPlaceholder: {
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#7c3aed',
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6b21a8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  profileInfo: {
    flex: 1,
    gap: 12,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  editLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7c3aed',
  },
  editRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  editInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
  },
  saveBtn: {
    backgroundColor: '#7c3aed',
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 32,
    paddingTop: 12,
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  partnerSelector: {
    gap: 12,
  },
  partnerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  partnerOptions: {
    gap: 8,
  },
  partnerOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  partnerOptionActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  partnerOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  partnerOptionTextActive: {
    color: '#fff',
  },

  languageSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  languageOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  languageOptionActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  languageFlag: {
    fontSize: 24,
  },
  languageText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  languageTextActive: {
    color: '#fff',
  },

  privacyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  privacyLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7c3aed',
  },
  privacyContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    gap: 16,
  },
  privacyTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  privacyDate: {
    fontSize: 12,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  privacyHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginTop: 8,
  },
  privacyText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  privacyBullet: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    paddingLeft: 8,
  },
});
