export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role?: string;
  isFirebase?: boolean;
}

export type CorrectionType = 'grammar' | 'spelling' | 'punctuation' | 'formatting' | 'tone';

export interface Correction {
  original: string;
  corrected: string;
  type: CorrectionType | string;
  explanation: string;
}

export interface ToneAnalysis {
  professional: number;
  friendly: number;
  clarity: number;
  persuasiveness: number;
}

export interface ProofreadResult {
  correctedText: string;
  corrections: Correction[];
  toneAnalysis: ToneAnalysis;
  overallSuggestions: string;
}

export type TaskStatus = 'Draft' | 'In Review' | 'Ready to Send' | 'Spelling Fixed';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface EmailTask {
  id: string;
  userId?: string;
  title: string;
  recipient: string;
  originalText: string;
  status: TaskStatus;
  priority: TaskPriority;
  lastModified: string;
  targetTone: string;
  correctedText?: string;
  correctionsCount?: number;
}

export interface UserPreference {
  userId: string;
  defaultTone?: string;
  themePreference?: string;
  ttsVoice?: string;
}

