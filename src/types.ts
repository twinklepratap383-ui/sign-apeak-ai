/**
 * SignSpeak AI - Production-Ready TypeScript Definitions
 */

export interface TranslationSession {
  id: string;
  timestamp: string;
  rawText: string;
  correctedText: string;
  confidence: number;
}

export interface Lesson {
  id: string;
  category: 'alphabet' | 'number' | 'word' | 'phrase';
  title: string;
  description: string;
  targetSign: string; // The character, number, or text to spell/sign
  xpReward: number;
  unlocked: boolean;
}

export interface UserProgress {
  xp: number;
  level: number;
  streak: number;
  unlockedBadges: string[];
  completedLessons: string[];
}

export interface DynamicGesture {
  id: string;
  label: string;
  landmarksCount: number;
  durationMs: number;
  description: string;
}

export interface EmergencyPhrase {
  id: string;
  label: string;
  speechText: string;
  icon: string;
  color: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpRequired: number;
}

export interface VoiceOption {
  name: string;
  lang: string;
}
