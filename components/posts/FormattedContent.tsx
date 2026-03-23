import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { parseMentions } from '@/lib/mentions';

interface FormattedContentProps {
  content: string;
  style?: any;
}

export default function FormattedContent({ content, style }: FormattedContentProps) {
  const segments = parseMentions(content);

  return (
    <Text style={[styles.text, style]}>
      {segments.map((segment, index) => (
        <Text
          key={index}
          style={segment.isMention ? styles.mention : undefined}
        >
          {segment.text}
        </Text>
      ))}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: '#1f2937',
  },
  mention: {
    color: '#7c3aed',
    fontWeight: '600',
  },
});
