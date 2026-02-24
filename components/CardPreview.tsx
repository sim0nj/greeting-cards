import React from 'react';
import { GeneratedCard } from '../types';
import { Download, Share2, RefreshCw } from 'lucide-react';
import { SocialShare } from './SocialShare';

interface CardPreviewProps {
  card: GeneratedCard | null;
  loadingState: { isGeneratingImage: boolean; isGeneratingText: boolean };
  onReset: () => void;
}

export const CardPreview: React.FC<CardPreviewProps> = ({ card, loadingState, onReset }) => {
  const isLoading = loadingState.isGeneratingImage || loadingState.isGeneratingText;

  if (!card && !isLoading) {
    return (
      <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-dashed border-gray-300 p-8 text-center text-gray-400">
        <div className="bg-gray-50 p-4 rounded-full mb-4">
          <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-lg font-medium">Your masterpiece awaits</p>
        <p className="text-sm mt-2">Fill out the form to generate a custom greeting card.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="relative w-24 h-24 mb-6">
            <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-brand-500 rounded-full border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl">✨</span>
            </div>
        </div>
        <h3 className="text-xl font-serif font-bold text-gray-800 mb-2">Creating Magic</h3>
        <div className="space-y-2 text-sm text-gray-500">
            <p className={`transition-colors duration-300 ${loadingState.isGeneratingImage ? 'text-brand-600 font-semibold' : 'text-gray-400'}`}>
                {loadingState.isGeneratingImage ? '🎨 Painting your unique artwork...' : '✓ Artwork ready'}
            </p>
            <p className={`transition-colors duration-300 ${loadingState.isGeneratingText ? 'text-brand-600 font-semibold' : 'text-gray-400'}`}>
                {loadingState.isGeneratingText ? '✍️ Composing a heartwarming message...' : (card ? '✓ Message written' : 'Waiting for artwork...')}
            </p>
        </div>
      </div>
    );
  }

  if (!card) return null;

  return (
    <div className="flex flex-col items-center animate-fade-in space-y-6">
        <div className="relative group perspective-1000 w-full max-w-sm mx-auto">
            <div className="relative bg-white rounded-xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:shadow-brand-100 hover:-translate-y-1">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-100">
                    <img 
                        src={card.imageUrl} 
                        alt="Generated Card Art" 
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80"></div>
                    
                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 text-center">
                         <p className="font-serif text-white text-lg md:text-xl leading-relaxed drop-shadow-lg italic">
                            "{card.message}"
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex gap-4">
             <button 
                onClick={onReset}
                className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
                <RefreshCw size={18} className="mr-2" />
                New Card
            </button>
            <a 
                href={card.imageUrl} 
                download={`card-${Date.now()}.png`}
                className="flex items-center px-4 py-2 bg-brand-600 text-white rounded-lg shadow-md hover:bg-brand-700 transition-colors"
            >
                <Download size={18} className="mr-2" />
                Download Art
            </a>
        </div>

        <SocialShare card={card} />
    </div>
  );
};
