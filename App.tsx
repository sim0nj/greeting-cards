import React, { useState, useEffect } from 'react';
import { Sparkles, Heart, Palette, MessageCircle, Wand2, Upload, Type, Maximize, Globe, PenTool, User, LogOut, Clock } from 'lucide-react';
import { CardPreview } from './components/CardPreview';
import { Button } from './components/Button';
import { AuthModal } from './components/AuthModal';
import { HistoryPanel } from './components/HistoryPanel';
import { generateCardImage, generateCardMessage } from './services/aiService';
import { authService } from './services/authService';
import { historyService } from './services/historyService';
import { CardFormData, GeneratedCard, LoadingState, Occasion, ArtStyle, CardSize, ColorScheme, FontFamily, Language } from './types';
import { User as UserType } from './userTypes';

const App: React.FC = () => {
  const [formData, setFormData] = useState<CardFormData>({
    recipient: '',
    occasion: Occasion.BIRTHDAY,
    style: ArtStyle.WATERCOLOR,
    tone: 'Heartwarming',
    additionalDetails: '',
    customOccasion: '',
    customImage: '',
    colorScheme: ColorScheme.PASTEL,
    fontFamily: FontFamily.SANS_SERIF,
    cardSize: CardSize.PORTRAIT,
    signature: '',
    watermark: false,
    language: Language.EN
  });

  const [generatedCard, setGeneratedCard] = useState<GeneratedCard | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isGeneratingImage: false,
    isGeneratingText: false
  });
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced'>('basic');
  
  const [user, setUser] = useState<UserType | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyCards, setHistoryCards] = useState<GeneratedCard[]>([]);
  const [favoriteCards, setFavoriteCards] = useState<GeneratedCard[]>([]);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    refreshHistory();
  }, []);

  const refreshHistory = () => {
    setHistoryCards(historyService.getHistory());
    setFavoriteCards(historyService.getFavorites());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          customImage: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setGeneratedCard(null);
    
    if (user && !authService.canGenerateCard()) {
      setError('You have reached your monthly card generation limit. Please upgrade your plan.');
      return;
    }
    
    try {
      setLoadingState({ isGeneratingImage: true, isGeneratingText: false });
      const imageUrl = await generateCardImage(formData);
      
      setLoadingState({ isGeneratingImage: false, isGeneratingText: true });
      const message = await generateCardMessage(formData);

      const card: GeneratedCard = {
        id: Date.now().toString(),
        imageUrl,
        message,
        timestamp: Date.now(),
        cardSize: formData.cardSize
      };

      setGeneratedCard(card);
      
      historyService.addToHistory(card);
      refreshHistory();
      
      if (user) {
        await authService.incrementCardCount();
        setUser(authService.getCurrentUser());
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate card. Please check your API key and try again.";
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoadingState({ isGeneratingImage: false, isGeneratingText: false });
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
  };

  const handleCardSelect = (card: GeneratedCard) => {
    setGeneratedCard(card);
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-indigo-50 font-sans text-gray-800">
      <header className="bg-white/80 backdrop-blur-md border-b border-brand-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-1.5 rounded-lg">
              <Sparkles className="text-white h-5 w-5" />
            </div>
            <h1 className="text-xl font-serif font-bold text-gray-900 tracking-tight">GreetingCards</h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <span
              onClick={() => setShowHistory(!showHistory)}
              className="cursor-pointer hover:text-brand-600 transition-colors flex items-center gap-1"
            >
              <Clock size={16} />
              History
            </span>
            <span className="cursor-pointer hover:text-brand-600 transition-colors">Templates</span>
            <span className="cursor-pointer hover:text-brand-600 transition-colors">About</span>
            
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-brand-600">
                  <User size={16} />
                  <span>{user.name}</span>
                  {user.subscriptionTier !== 'Free' && (
                    <span className="px-2 py-0.5 bg-brand-100 text-brand-700 rounded-full text-xs">
                      {user.subscriptionTier}
                    </span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-1 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
              >
                <User size={16} />
                Sign In
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {showHistory && (
          <div className="mb-8">
            <HistoryPanel
              cards={historyCards}
              favorites={favoriteCards}
              onCardSelect={handleCardSelect}
              onRefresh={refreshHistory}
            />
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100">
              <div className="mb-6">
                <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Create your card</h2>
                <p className="text-gray-500 text-sm">Tell the AI what you need, and watch the magic happen.</p>
                {user && (
                  <p className="text-xs text-gray-400 mt-1">
                    Cards remaining this month: {authService.getRemainingCards() === -1 ? 'Unlimited' : authService.getRemainingCards()}
                  </p>
                )}
              </div>

              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setActiveTab('basic')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'basic'
                      ? 'bg-brand-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Basic
                </button>
                <button
                  onClick={() => setActiveTab('advanced')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'advanced'
                      ? 'bg-brand-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Advanced
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {activeTab === 'basic' ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Sparkles size={14} className="text-brand-500" /> Occasion
                      </label>
                      <select
                        name="occasion"
                        value={formData.occasion}
                        onChange={handleInputChange}
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2.5 text-gray-700"
                      >
                        {Object.values(Occasion).map((occ) => (
                          <option key={occ} value={occ}>{occ}</option>
                        ))}
                      </select>
                    </div>

                    {formData.occasion === Occasion.CUSTOM && (
                      <div className="animate-fade-in-down">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Custom Occasion</label>
                        <input
                          type="text"
                          name="customOccasion"
                          placeholder="e.g., Promotion, Retirement, New Home"
                          value={formData.customOccasion}
                          onChange={handleInputChange}
                          required
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Heart size={14} className="text-brand-500" /> Recipient
                      </label>
                      <input
                        type="text"
                        name="recipient"
                        placeholder="e.g., Mom, Best Friend, Sarah"
                        value={formData.recipient}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                          <Palette size={14} className="text-brand-500" /> Art Style
                        </label>
                        <select
                          name="style"
                          value={formData.style}
                          onChange={handleInputChange}
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                        >
                          {Object.values(ArtStyle).map((style) => (
                            <option key={style} value={style}>{style}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                          <MessageCircle size={14} className="text-brand-500" /> Tone
                        </label>
                        <input
                          type="text"
                          name="tone"
                          placeholder="Funny, Sincere..."
                          value={formData.tone}
                          onChange={handleInputChange}
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Additional Details (Optional)
                      </label>
                      <textarea
                        name="additionalDetails"
                        rows={3}
                        placeholder="e.g., Loves cats, favorite color is blue, mention the inside joke about the pizza..."
                        value={formData.additionalDetails}
                        onChange={handleInputChange}
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm resize-none"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Upload size={14} className="text-brand-500" /> Custom Background Image
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                      />
                      {formData.customImage && (
                        <div className="mt-2">
                          <img src={formData.customImage} alt="Preview" className="h-20 w-auto rounded-lg" />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                          <Palette size={14} className="text-brand-500" /> Color Scheme
                        </label>
                        <select
                          name="colorScheme"
                          value={formData.colorScheme}
                          onChange={handleInputChange}
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                        >
                          {Object.values(ColorScheme).map((scheme) => (
                            <option key={scheme} value={scheme}>{scheme}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                          <Type size={14} className="text-brand-500" /> Font Family
                        </label>
                        <select
                          name="fontFamily"
                          value={formData.fontFamily}
                          onChange={handleInputChange}
                          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                        >
                          {Object.values(FontFamily).map((font) => (
                            <option key={font} value={font}>{font}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Maximize size={14} className="text-brand-500" /> Card Size
                      </label>
                      <select
                        name="cardSize"
                        value={formData.cardSize}
                        onChange={handleInputChange}
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                      >
                        {Object.values(CardSize).map((size) => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Globe size={14} className="text-brand-500" /> Language
                      </label>
                      <select
                        name="language"
                        value={formData.language}
                        onChange={handleInputChange}
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                      >
                        {Object.values(Language).map((lang) => (
                          <option key={lang} value={lang}>{lang}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <PenTool size={14} className="text-brand-500" /> Signature
                      </label>
                      <input
                        type="text"
                        name="signature"
                        placeholder="Your name or signature"
                        value={formData.signature}
                        onChange={handleInputChange}
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 py-2 text-sm"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="watermark"
                        id="watermark"
                        checked={formData.watermark}
                        onChange={handleInputChange}
                        className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                      />
                      <label htmlFor="watermark" className="text-sm text-gray-700">
                        Add watermark to card
                      </label>
                    </div>
                  </>
                )}

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                    {error}
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full py-3 text-lg" 
                  isLoading={loadingState.isGeneratingImage || loadingState.isGeneratingText}
                  icon={<Wand2 size={20} />}
                >
                  Generate Card
                </Button>
              </form>
            </div>
            
            <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
              <h4 className="text-indigo-900 font-semibold text-sm mb-1">💡 Pro Tip</h4>
              <p className="text-indigo-700 text-xs">
                Be specific in "Additional Details" to make the AI generate a truly unique image. Try mentioning specific objects, colors, or scenery!
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <div className="flex-grow">
               <CardPreview 
                 card={generatedCard} 
                 loadingState={loadingState}
                 onReset={() => setGeneratedCard(null)}
               />
            </div>
          </div>

        </div>
      </main>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setUser(authService.getCurrentUser());
        }}
      />
    </div>
  );
};

export default App;
