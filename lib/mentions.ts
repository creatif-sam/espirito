import { supabase } from './supabase';

/**
 * Detects @mentions in text content.
 * Returns array of mentioned user names.
 */
export function detectMentions(content: string): string[] {
  const mentionRegex = /@(\w+)/g;
  const mentions: string[] = [];
  let match;
  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[1]);
  }
  return mentions;
}

/**
 * Returns formatted content with mentions highlighted.
 * For React Native, returns an array of segments with mention flags.
 */
export function parseMentions(content: string): { text: string; isMention: boolean }[] {
  const parts: { text: string; isMention: boolean }[] = [];
  const regex = /@(\w+)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: content.slice(lastIndex, match.index), isMention: false });
    }
    parts.push({ text: match[0], isMention: true });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < content.length) {
    parts.push({ text: content.slice(lastIndex), isMention: false });
  }
  return parts;
}

/**
 * Gets partner ID from user's profile for mention notifications.
 */
export async function getPartnerId(userId: string): Promise<string | null> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('partner_id')
    .eq('id', userId)
    .single();
  return profile?.partner_id || null;
}
