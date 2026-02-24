export enum SubscriptionTier {
  FREE = 'Free',
  BASIC = 'Basic',
  PREMIUM = 'Premium',
  ENTERPRISE = 'Enterprise'
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  subscriptionTier: SubscriptionTier;
  createdAt: number;
  lastLoginAt: number;
  preferences: UserPreferences;
  usage: UsageStats;
}

export interface UserPreferences {
  language: string;
  defaultStyle: string;
  defaultTone: string;
  emailNotifications: boolean;
  marketingEmails: boolean;
}

export interface UsageStats {
  cardsGenerated: number;
  cardsThisMonth: number;
  lastResetDate: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
}
