
export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  spiritualLevel: number;
  joinedAt: number;
}

export interface JournalEntry {
  id: string;
  userId: string;
  content: string;
  aiReflection: string;
  timestamp: number;
  mood?: string;
}

export interface PathwayModule {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  order: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}
