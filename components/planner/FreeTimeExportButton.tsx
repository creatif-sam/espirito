import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Share,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PlannerTask } from './DailyPlanner';
import * as Clipboard from 'expo-clipboard';

const HOURS_START = 5;
const HOURS_END = 23;

interface FreeBlock {
  start: number;
  end: number;
}

interface Props {
  tasks: PlannerTask[];
  date: Date;
}

function parseMinutes(time: string) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + (m || 0);
}

function formatMinutes(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export default function FreeTimeExportButton({ tasks, date }: Props) {
  const [freeBlocks, setFreeBlocks] = useState<FreeBlock[] | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  function calculateFreeTime() {
    const busy = tasks
      .map((t) => ({
        start: parseMinutes(t.start),
        end: parseMinutes(t.end),
      }))
      .sort((a, b) => a.start - b.start);

    let cursor = HOURS_START * 60;
    const end = HOURS_END * 60;
    const free: FreeBlock[] = [];

    for (const b of busy) {
      if (b.start > cursor) {
        free.push({ start: cursor, end: b.start });
      }
      cursor = Math.max(cursor, b.end);
    }

    if (cursor < end) {
      free.push({ start: cursor, end });
    }

    setFreeBlocks(free);
    setModalVisible(true);
  }

  const message =
    freeBlocks &&
    `💜 My Free Time Today (${date.toDateString()})\n\n` +
      `⏰ Here are the times I am available:\n\n` +
      freeBlocks
        .map((f) => `• ${formatMinutes(f.start)} – ${formatMinutes(f.end)}`)
        .join('\n') +
      `\n\n👉 Please pick a time that works best for you.`;

  const handleShare = async () => {
    if (!message) return;
    try {
      await Share.share({
        message: message,
      });
      setModalVisible(false);
      setFreeBlocks(null);
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleCopy = async () => {
    if (!message) return;
    try {
      await Clipboard.setStringAsync(message);
      Alert.alert('Copied!', 'Free time copied to clipboard');
      setModalVisible(false);
      setFreeBlocks(null);
    } catch (error) {
      console.error('Error copying:', error);
    }
  };

  return (
    <>
      <TouchableOpacity style={styles.button} onPress={calculateFreeTime}>
        <Ionicons name="share-social" size={16} color="#fff" />
        <Text style={styles.buttonText}>💜 Share Free Time</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setModalVisible(false);
          setFreeBlocks(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Your Free Time</Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setFreeBlocks(null);
                }}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.messageContainer}>
              <Text style={styles.messageText}>{message}</Text>
            </ScrollView>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionButton} onPress={handleCopy}>
                <Ionicons name="copy-outline" size={20} color="#7c3aed" />
                <Text style={styles.actionButtonText}>Copy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.shareButton]}
                onPress={handleShare}
              >
                <Ionicons name="share-outline" size={20} color="#fff" />
                <Text style={[styles.actionButtonText, styles.shareButtonText]}>
                  Share
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#7c3aed',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 32,
    paddingHorizontal: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  closeButton: {
    padding: 4,
  },
  messageContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    maxHeight: 300,
  },
  messageText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7c3aed',
  },
  shareButton: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  shareButtonText: {
    color: '#fff',
  },
});
