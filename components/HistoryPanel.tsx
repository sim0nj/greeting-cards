import React from 'react';
import { Clock, Heart, Trash2, Download } from 'lucide-react';
import { GeneratedCard } from '../types';
import { historyService } from '../services/historyService';

interface HistoryPanelProps {
  cards: GeneratedCard[];
  favorites: GeneratedCard[];
  onCardSelect: (card: GeneratedCard) => void;
  onRefresh: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  cards,
  favorites,
  onCardSelect,
  onRefresh
}) => {
  const [activeTab, setActiveTab] = React.useState<'history' | 'favorites'>('history');

  const handleToggleFavorite = (card: GeneratedCard) => {
    historyService.toggleFavorite(card);
    onRefresh();
  };

  const handleRemove = (cardId: string) => {
    if (activeTab === 'history') {
      historyService.removeFromHistory(cardId);
    } else {
      historyService.removeFromFavorites(cardId);
    }
    onRefresh();
  };

  const displayCards = activeTab === 'history' ? cards : favorites;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
            activeTab === 'history'
              ? 'bg-brand-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Clock size={16} />
          History ({cards.length})
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
            activeTab === 'favorites'
              ? 'bg-brand-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Heart size={16} />
          Favorites ({favorites.length})
        </button>
      </div>

      {displayCards.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p className="text-sm">
            {activeTab === 'history'
              ? 'No cards generated yet'
              : 'No favorite cards yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
          {displayCards.map((card) => (
            <div
              key={card.id}
              className="relative group cursor-pointer rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
            >
              <img
                src={card.imageUrl}
                alt="Card"
                className="w-full h-32 object-cover"
                onClick={() => onCardSelect(card)}
              />
              
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleFavorite(card);
                  }}
                  className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
                >
                  <Heart
                    size={16}
                    className={favorites.some(f => f.id === card.id) ? 'text-red-500 fill-current' : 'text-gray-600'}
                  />
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(card.id);
                  }}
                  className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
                >
                  <Trash2 size={16} className="text-gray-600" />
                </button>
                
                <a
                  href={card.imageUrl}
                  download={`card-${card.id}.png`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
                >
                  <Download size={16} className="text-gray-600" />
                </a>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                <p className="text-white text-xs truncate">{card.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
