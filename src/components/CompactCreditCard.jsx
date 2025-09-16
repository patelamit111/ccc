import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Star, Zap, GitCompare, Loader2 } from 'lucide-react';

const issuerGradients = {
  'Chase': 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #60a5fa 100%)',
  'American Express': 'linear-gradient(135deg, #047857 0%, #10b981 45%, #34d399 100%)',
  'Capital One': 'linear-gradient(135deg, #dc2626 0%, #ef4444 45%, #f87171 100%)',
  'Citi': 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 50%, #38bdf8 100%)',
  'Discover': 'linear-gradient(135deg, #ea580c 0%, #f97316 45%, #fb923c 100%)',
  'Wells Fargo': 'linear-gradient(135deg, #b91c1c 0%, #dc2626 45%, #ef4444 100%)',
  'Bank of America': 'linear-gradient(135deg, #7c2d12 0%, #9a3412 45%, #dc2626 100%)',
};

const CompactCreditCard = ({
  card,
  onOpen,
  onToggleCompare,
  isCompared,
  showApplyButton = false,
  onApply,
  onRemove,
  removeLoading = false,
}) => {
  if (!card) return null;

  const [imageSrc, setImageSrc] = useState(card.cardImageUrl || null);
  const [imageError, setImageError] = useState(false);
  const [gradientOverride, setGradientOverride] = useState(null);

  useEffect(() => {
    let ignore = false;

    setImageSrc(card.cardImageUrl || null);
    setImageError(false);
    setGradientOverride(null);

    async function hydrateCardArt() {
      try {
        const response = await fetch(`/api/card-image/${card.id}`);
        if (!response.ok) return;
        const data = await response.json();
        if (ignore) return;
        if (data.imageUrl) {
          setImageSrc(data.imageUrl);
          setImageError(false);
        } else if (data.gradient) {
          setGradientOverride(data.gradient);
        }
      } catch (err) {
        // Silent fail; fallback gradient will render.
      }
    }

    hydrateCardArt();

    return () => {
      ignore = true;
    };
  }, [card.id, card.cardImageUrl]);

  const gradient = gradientOverride
    || issuerGradients[card.issuer]
    || 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 45%, #ec4899 100%)';
  const annualFeeLabel = card.annualFee === 0 ? 'No Annual Fee' : `$${card.annualFee}/yr`;
  const topBenefits = (card.cardBenefits || []).slice(0, 3);

  const handleOpen = () => {
    if (onOpen) {
      onOpen(card);
    }
  };

  const handleToggleCompare = (event) => {
    event.stopPropagation();
    if (onToggleCompare) {
      onToggleCompare(card);
    }
  };

  const handleRemove = (event) => {
    event.stopPropagation();
    if (onRemove) {
      onRemove(card);
    }
  };

  return (
    <motion.div
      whileHover={{ translateY: -4, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className="bg-white/80 backdrop-blur border border-gray-200/70 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
      onClick={handleOpen}
    >
      <div className="relative h-28">
        <div className="absolute inset-0" style={{ background: gradient }} />
        {imageSrc && !imageError ? (
          <img
            src={imageSrc}
            alt={card.name}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => {
              setImageError(true);
              setImageSrc(null);
            }}
          />
        ) : null}
        <div className="absolute inset-0 bg-black/25" />
        <div className="relative flex h-full flex-col justify-between p-4 text-white">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider">
            <span className="font-medium text-white/90">{card.issuer}</span>
            {onToggleCompare && (
              <button
                type="button"
                onClick={handleToggleCompare}
                className={`px-2 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                  isCompared
                    ? 'bg-white/90 text-gray-900'
                    : 'bg-white/20 hover:bg-white/30 text-white'
                }`}
              >
                <GitCompare className="w-3 h-3" />
                {isCompared ? 'In Compare' : 'Compare'}
              </button>
            )}
          </div>
          <div>
            <div className="text-sm font-semibold text-white/90">{card.name}</div>
            <div className="text-xs text-white/70 mt-1">{annualFeeLabel}</div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {card.signupBonus && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Star className="w-4 h-4 text-amber-500" />
            <span className="truncate">{card.signupBonus}</span>
          </div>
        )}

        {card.cardBenefits && card.cardBenefits.length > 0 && (
          <div className="space-y-2">
            {topBenefits.map((benefit) => (
              <div key={benefit.id} className="flex items-start gap-2 text-sm text-gray-600">
                <div className="w-2 h-2 mt-1 rounded-full bg-blue-400" />
                <div className="leading-snug">
                  {benefit.benefitDetails || benefit.subcategory?.name}
                  {benefit.valueAmount ? (
                    <span className="ml-1 text-gray-400">• ${benefit.valueAmount}</span>
                  ) : null}
                </div>
              </div>
            ))}
            {card.cardBenefits.length > topBenefits.length && (
              <div className="text-xs text-gray-400">+{card.cardBenefits.length - topBenefits.length} more perks</div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
          {showApplyButton && card.applicationUrl && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                if (onApply) {
                  onApply(card);
                } else {
                  window.open(card.applicationUrl, '_blank', 'noopener,noreferrer');
                }
              }}
              className="px-3 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-sm hover:shadow-md transition"
            >
              Apply
            </button>
          )}

          {onRemove && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={removeLoading}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {removeLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Removing
                </span>
              ) : (
                'Remove'
              )}
            </button>
          )}

          <div className="ml-auto flex items-center gap-1 text-xs font-medium text-gray-500">
            <Zap className="w-3 h-3 text-blue-500" />
            {card.cardBenefits ? `${card.cardBenefits.length} perks` : 'Perks'}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CompactCreditCard;
