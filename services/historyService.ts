import { GeneratedCard } from '../types';

const HISTORY_KEY = 'greeting_cards_history';
const FAVORITES_KEY = 'greeting_cards_favorites';

const getHistory = (): GeneratedCard[] => {
  const history = localStorage.getItem(HISTORY_KEY);
  return history ? JSON.parse(history) : [];
};

const saveHistory = (history: GeneratedCard[]) => {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
};

const getFavorites = (): GeneratedCard[] => {
  const favorites = localStorage.getItem(FAVORITES_KEY);
  return favorites ? JSON.parse(favorites) : [];
};

const saveFavorites = (favorites: GeneratedCard[]) => {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
};

export const historyService = {
  addToHistory: (card: GeneratedCard): GeneratedCard[] => {
    const history = getHistory();
    const newHistory = [card, ...history].slice(0, 100);
    saveHistory(newHistory);
    return newHistory;
  },

  getHistory: (): GeneratedCard[] => {
    return getHistory();
  },

  clearHistory: (): void => {
    localStorage.removeItem(HISTORY_KEY);
  },

  removeFromHistory: (cardId: string): GeneratedCard[] => {
    const history = getHistory();
    const newHistory = history.filter(card => card.id !== cardId);
    saveHistory(newHistory);
    return newHistory;
  },

  addToFavorites: (card: GeneratedCard): GeneratedCard[] => {
    const favorites = getFavorites();
    if (!favorites.find(c => c.id === card.id)) {
      const newFavorites = [card, ...favorites];
      saveFavorites(newFavorites);
      return newFavorites;
    }
    return favorites;
  },

  removeFromFavorites: (cardId: string): GeneratedCard[] => {
    const favorites = getFavorites();
    const newFavorites = favorites.filter(card => card.id !== cardId);
    saveFavorites(newFavorites);
    return newFavorites;
  },

  getFavorites: (): GeneratedCard[] => {
    return getFavorites();
  },

  isFavorite: (cardId: string): boolean => {
    const favorites = getFavorites();
    return favorites.some(card => card.id === cardId);
  },

  toggleFavorite: (card: GeneratedCard): GeneratedCard[] => {
    if (historyService.isFavorite(card.id)) {
      return historyService.removeFromFavorites(card.id);
    } else {
      return historyService.addToFavorites(card);
    }
  },

  clearFavorites: (): void => {
    localStorage.removeItem(FAVORITES_KEY);
  }
};
