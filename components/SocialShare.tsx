import React from 'react';
import { Share2, Download, Copy, Check } from 'lucide-react';
import { GeneratedCard, SocialShareOptions } from '../types';

interface SocialShareProps {
  card: GeneratedCard;
}

export const SocialShare: React.FC<SocialShareProps> = ({ card }) => {
  const [copied, setCopied] = React.useState(false);

  const handleShare = async (platform: SocialShareOptions['platform']) => {
    const shareUrl = window.location.href;
    const shareText = `Check out this greeting card I created! ${card.message}`;
    
    const shareUrls: Record<SocialShareOptions['platform'], string> = {
      wechat: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`,
      weibo: `https://service.weibo.com/share/share.php?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareText)}&pic=${encodeURIComponent(card.imageUrl)}`,
      instagram: '#',
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`
    };

    if (platform === 'wechat') {
      window.open(shareUrls[platform], '_blank', 'width=600,height=600');
    } else if (platform === 'instagram') {
      handleDownload();
      alert('Image downloaded! Please upload it manually to Instagram.');
    } else {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(card.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `greeting-card-${card.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download image. Please try right-clicking the image and selecting "Save as..."');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Share2 size={20} className="text-brand-600" />
        Share Your Card
      </h3>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button
          onClick={() => handleShare('wechat')}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
        >
          <span>微信</span>
        </button>
        
        <button
          onClick={() => handleShare('weibo')}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
        >
          <span>微博</span>
        </button>
        
        <button
          onClick={() => handleShare('twitter')}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-400 text-white rounded-lg hover:bg-blue-500 transition-colors text-sm font-medium"
        >
          <span>Twitter</span>
        </button>
        
        <button
          onClick={() => handleShare('facebook')}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <span>Facebook</span>
        </button>
        
        <button
          onClick={() => handleShare('instagram')}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors text-sm font-medium col-span-2"
        >
          <span>Instagram (Download)</span>
        </button>
      </div>

      <div className="space-y-3">
        <button
          onClick={handleDownload}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
        >
          <Download size={16} />
          Download Image
        </button>
        
        <button
          onClick={handleCopyLink}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
        >
          {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
          {copied ? 'Link Copied!' : 'Copy Link'}
        </button>
      </div>
    </div>
  );
};
