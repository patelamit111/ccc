import { useState, useEffect } from 'react';

export const useCardImage = (card) => {
  const [imageData, setImageData] = useState({
    imageUrl: card?.cardImageUrl || null,
    loading: false,
    error: null,
    gradient: null
  });

  useEffect(() => {
    if (!card) return;

    // If we already have a working image URL, use it
    if (card.cardImageUrl) {
      const img = new Image();
      img.onload = () => {
        setImageData({
          imageUrl: card.cardImageUrl,
          loading: false,
          error: null,
          gradient: null
        });
      };
      img.onerror = () => {
        // Image failed to load, fetch from API
        fetchCardImage();
      };
      img.src = card.cardImageUrl;
    } else {
      // No image URL, fetch from API
      fetchCardImage();
    }

    async function fetchCardImage() {
      setImageData(prev => ({ ...prev, loading: true, error: null }));

      try {
        const response = await fetch(`/api/card-image/${card.id}`);
        const data = await response.json();

        if (response.ok) {
          setImageData({
            imageUrl: data.imageUrl,
            loading: false,
            error: null,
            gradient: data.gradient
          });
        } else {
          throw new Error(data.error || 'Failed to load card image');
        }
      } catch (error) {
        console.error('Error fetching card image:', error);
        setImageData({
          imageUrl: null,
          loading: false,
          error: error.message,
          gradient: getDefaultGradient(card.issuer)
        });
      }
    }
  }, [card]);

  return imageData;
};

function getDefaultGradient(issuer) {
  const gradients = {
    'Chase': 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
    'American Express': 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    'Capital One': 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
    'Citi': 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)',
    'Discover': 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
    'Wells Fargo': 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)',
    'Bank of America': 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
  };
  return gradients[issuer] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
}