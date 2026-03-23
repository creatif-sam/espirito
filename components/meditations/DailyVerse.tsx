import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

export default function DailyVerseCard() {
  const [verse, setVerse] = useState({ text: '...', ref: '...' });
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVerse() {
      try {
        const res = await fetch(
          'https://beta.ourmanna.com/api/v1/get/?format=json&order=daily'
        );
        const data = await res.json();
        if (data?.verse?.details) {
          setVerse({
            text: data.verse.details.text,
            ref: data.verse.details.reference,
          });
        }
      } catch (e) {
        setVerse({
          text: 'Commit your work to the Lord, and your plans will be established.',
          ref: 'Proverbs 16:3',
        });
      } finally {
        setLoading(false);
      }
    }
    fetchVerse();
  }, []);

  const copyToClipboard = async () => {
    if (loading) return;
    await Clipboard.setStringAsync(`${verse.text} - ${verse.ref}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconContainer}>
            <Ionicons name="sparkles" size={16} color="#ede9fe" />
          </View>
          <View>
            <Text style={styles.label}>DAILY BREAD</Text>
            {copied && <Text style={styles.copiedText}>Copied!</Text>}
          </View>
        </View>

        <TouchableOpacity
          onPress={copyToClipboard}
          style={styles.copyButton}
          activeOpacity={0.7}
        >
          <Ionicons
            name={copied ? 'checkmark' : 'copy-outline'}
            size={16}
            color={copied ? '#86efac' : 'rgba(255,255,255,0.8)'}
          />
        </TouchableOpacity>
      </View>

      <View style={[styles.content, loading && styles.contentLoading]}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Text style={styles.verseText}>"{verse.text.trim()}"</Text>

            <View style={styles.reference}>
              <View style={styles.divider} />
              <Text style={styles.referenceText}>{verse.ref}</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#7c3aed',
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'rgba(237,233,254,0.8)',
    letterSpacing: 2,
  },
  copiedText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#86efac',
  },
  copyButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  content: {
    opacity: 1,
  },
  contentLoading: {
    opacity: 0.5,
  },
  verseText: {
    fontSize: 18,
    fontWeight: '500',
    fontStyle: 'italic',
    lineHeight: 28,
    color: '#fff',
  },
  reference: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
  },
  divider: {
    width: 32,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 1,
  },
  referenceText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ede9fe',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});
