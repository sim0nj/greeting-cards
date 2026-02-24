import { User, AuthState, LoginCredentials, RegisterCredentials, SubscriptionTier } from '../userTypes';

const STORAGE_KEY = 'greeting_cards_user';
const USERS_KEY = 'greeting_cards_users';

const getStoredUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const getStoredUser = (): User | null => {
  const user = localStorage.getItem(STORAGE_KEY);
  return user ? JSON.parse(user) : null;
};

const saveUser = (user: User) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
};

const clearUser = () => {
  localStorage.removeItem(STORAGE_KEY);
};

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const authService = {
  login: async (credentials: LoginCredentials): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const users = getStoredUsers();
    const user = users.find(u => u.email === credentials.email);
    
    if (!user) {
      throw new Error('User not found');
    }
    
    const updatedUser = {
      ...user,
      lastLoginAt: Date.now()
    };
    
    saveUser(updatedUser);
    return updatedUser;
  },

  register: async (credentials: RegisterCredentials): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const users = getStoredUsers();
    
    if (users.find(u => u.email === credentials.email)) {
      throw new Error('Email already exists');
    }
    
    const newUser: User = {
      id: generateId(),
      email: credentials.email,
      name: credentials.name,
      subscriptionTier: SubscriptionTier.FREE,
      createdAt: Date.now(),
      lastLoginAt: Date.now(),
      preferences: {
        language: 'en',
        defaultStyle: 'Watercolor',
        defaultTone: 'Heartwarming',
        emailNotifications: true,
        marketingEmails: false
      },
      usage: {
        cardsGenerated: 0,
        cardsThisMonth: 0,
        lastResetDate: Date.now()
      }
    };
    
    users.push(newUser);
    saveUsers(users);
    saveUser(newUser);
    
    return newUser;
  },

  logout: async (): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    clearUser();
  },

  getCurrentUser: (): User | null => {
    return getStoredUser();
  },

  updateUser: async (updates: Partial<User>): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const currentUser = getStoredUser();
    if (!currentUser) {
      throw new Error('No user logged in');
    }
    
    const updatedUser = {
      ...currentUser,
      ...updates
    };
    
    saveUser(updatedUser);
    
    const users = getStoredUsers();
    const userIndex = users.findIndex(u => u.id === updatedUser.id);
    if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      saveUsers(users);
    }
    
    return updatedUser;
  },

  incrementCardCount: async (): Promise<User> => {
    const currentUser = getStoredUser();
    if (!currentUser) {
      throw new Error('No user logged in');
    }
    
    const now = Date.now();
    const lastReset = currentUser.usage.lastResetDate;
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
    
    const updatedUsage = lastReset < monthAgo
      ? {
          cardsGenerated: currentUser.usage.cardsGenerated + 1,
          cardsThisMonth: 1,
          lastResetDate: now
        }
      : {
          ...currentUser.usage,
          cardsGenerated: currentUser.usage.cardsGenerated + 1,
          cardsThisMonth: currentUser.usage.cardsThisMonth + 1
        };
    
    return authService.updateUser({
      usage: updatedUsage
    });
  },

  canGenerateCard: (): boolean => {
    const user = getStoredUser();
    if (!user) return true;
    
    const limits: Record<SubscriptionTier, number> = {
      [SubscriptionTier.FREE]: 5,
      [SubscriptionTier.BASIC]: 50,
      [SubscriptionTier.PREMIUM]: -1,
      [SubscriptionTier.ENTERPRISE]: -1
    };
    
    const limit = limits[user.subscriptionTier];
    return limit === -1 || user.usage.cardsThisMonth < limit;
  },

  getRemainingCards: (): number => {
    const user = getStoredUser();
    if (!user) return 5;
    
    const limits: Record<SubscriptionTier, number> = {
      [SubscriptionTier.FREE]: 5,
      [SubscriptionTier.BASIC]: 50,
      [SubscriptionTier.PREMIUM]: -1,
      [SubscriptionTier.ENTERPRISE]: -1
    };
    
    const limit = limits[user.subscriptionTier];
    if (limit === -1) return -1;
    
    return Math.max(0, limit - user.usage.cardsThisMonth);
  }
};
