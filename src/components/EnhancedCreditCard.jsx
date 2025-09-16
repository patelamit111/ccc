import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wifi, CreditCard as CardIcon, ExternalLink, Award, DollarSign, Calendar, Zap } from 'lucide-react';

const EnhancedCreditCard = ({ card, onClick, isSelected, showApplyButton = false, className = '' }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getCardGradient = (issuer) => {
    const gradients = {
      'Chase': 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%)',
      'American Express': 'linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)',
      'Capital One': 'linear-gradient(135deg, #dc2626 0%, #ef4444 50%, #f87171 100%)',
      'Citi': 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 50%, #38bdf8 100%)',
      'Discover': 'linear-gradient(135deg, #ea580c 0%, #f97316 50%, #fb923c 100%)',
      'Wells Fargo': 'linear-gradient(135deg, #b91c1c 0%, #dc2626 50%, #ef4444 100%)',
      'Bank of America': 'linear-gradient(135deg, #7c2d12 0%, #dc2626 50%, #ef4444 100%)',
    };
    return gradients[issuer] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  };

  const getNetworkLogo = (network) => {
    const logos = {
      'Visa': (
        <div className="text-blue-600 font-bold text-lg italic">VISA</div>
      ),
      'Mastercard': (
        <div className="flex">
          <div className="w-4 h-4 bg-red-500 rounded-full"></div>
          <div className="w-4 h-4 bg-yellow-500 rounded-full -ml-2"></div>
        </div>
      ),
      'American Express': (
        <div className="text-blue-600 font-bold text-sm">AMEX</div>
      ),
      'Discover': (
        <div className="text-orange-600 font-bold text-sm">DISCOVER</div>
      ),
    };
    return logos[network] || <CardIcon className="w-8 h-8 text-white" />;
  };

  const formatCardNumber = (last4 = '1234') => {
    return `•••• •••• •••• ${last4}`;
  };

  const getSignupBonusValue = () => {
    if (!card.signupBonus) return null;

    // Extract point values for display
    if (card.signupBonus.includes('125,000')) return '$1,875+';
    if (card.signupBonus.includes('175,000')) return '$2,100+';
    if (card.signupBonus.includes('75,000')) return '$750+';
    if (card.signupBonus.includes('60,000')) return '$900+';
    if (card.signupBonus.includes('$200')) return '$200';

    return 'Great Value';
  };

  const getTotalBenefitsValue = () => {
    if (!card.cardBenefits) return null;

    const totalValue = card.cardBenefits.reduce((sum, benefit) => {
      return sum + (benefit.valueAmount || 0);
    }, 0);

    return totalValue > 0 ? `$${totalValue.toLocaleString()}` : null;
  };

  const handleApplyClick = (e) => {
    e.stopPropagation();
    if (card.applicationUrl) {
      // Track affiliate click
      if (typeof gtag !== 'undefined') {
        gtag('event', 'affiliate_click', {
          card_name: card.name,
          issuer: card.issuer,
          annual_fee: card.annualFee
        });
      }
      window.open(card.applicationUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.div
      className={`relative group ${className}`}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick && onClick(card)}
      transition={{ duration: 0.2 }}
    >
      {/* Main Card */}
      <div className="relative w-full aspect-[1.586/1] max-w-sm mx-auto">
        {/* Card Image or Gradient Background */}
        {card.cardImageUrl && !imageError ? (
          <div className="relative w-full h-full">
            <img
              src={card.cardImageUrl}
              alt={card.name}
              className={`w-full h-full object-cover rounded-2xl shadow-2xl transition-all duration-300
                          ${isSelected ? 'ring-4 ring-blue-500 ring-offset-2' : ''}
                          group-hover:shadow-3xl`}
              onError={(e) => {
                setImageError(true);
              }}
            />
            {/* Gradient overlay for better text readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent rounded-2xl" />
          </div>
        ) : (
          <div
            className={`w-full h-full rounded-2xl shadow-2xl relative overflow-hidden transition-all duration-300
                        ${isSelected ? 'ring-4 ring-blue-500 ring-offset-2' : ''}
                        group-hover:shadow-3xl`}
            style={{ background: getCardGradient(card.issuer) }}
          >
            {/* Animated background pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-4 left-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
              <div className="absolute bottom-4 right-4 w-24 h-24 bg-white/10 rounded-full blur-lg"></div>
            </div>
          </div>
        )}

        {/* Card Content Overlay */}
        <div className="absolute inset-0 p-6 text-white flex flex-col justify-between">
          {/* Top Row */}
          <div className="flex justify-between items-start">
            {/* Chip and Contactless */}
            <div className="flex items-center gap-2">
              <div className="w-12 h-10 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-lg border border-yellow-200 shadow-lg" />
              <Wifi className="w-6 h-6 opacity-80" />
            </div>
            {/* Network Logo */}
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              {getNetworkLogo(card.cardNetwork)}
            </div>
          </div>

          {/* Middle - Card Number */}
          <div className="text-xl font-mono tracking-widest text-white/95">
            {formatCardNumber(card.last4)}
          </div>

          {/* Bottom Row */}
          <div className="flex justify-between items-end">
            <div>
              <div className="text-xs opacity-70 uppercase tracking-wider mb-1">Card Holder</div>
              <div className="font-semibold text-lg">{card.userName || 'YOUR NAME'}</div>
            </div>
            <div className="text-right">
              <div className="text-xs opacity-70 uppercase tracking-wider mb-1">Expires</div>
              <div className="font-semibold">{card.expiryDate || 'MM/YY'}</div>
            </div>
          </div>
        </div>

        {/* Card Name and Issuer */}
        <div className="absolute top-6 left-6">
          <div className="bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <div className="text-white font-bold text-sm">{card.name}</div>
          </div>
        </div>

        {/* Annual Fee Badge */}
        {card.annualFee !== undefined && (
          <div className="absolute top-6 right-6">
            <div className="bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <div className="text-white font-semibold text-sm flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                {card.annualFee === 0 ? 'No Fee' : `$${card.annualFee}/yr`}
              </div>
            </div>
          </div>
        )}

        {/* Selected Indicator */}
        {isSelected && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg z-10"
          >
            <span className="text-white text-sm font-bold">✓</span>
          </motion.div>
        )}

        {/* Hover Effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>

      {/* Card Details Below */}
      <div className="mt-4 space-y-3">
        {/* Signup Bonus */}
        {card.signupBonus && (
          <div className="flex items-center gap-2 text-sm">
            <Award className="w-4 h-4 text-green-600" />
            <span className="text-gray-700">
              <span className="font-semibold text-green-600">{getSignupBonusValue()}</span>
              <span className="text-gray-500 ml-1">signup bonus</span>
            </span>
          </div>
        )}

        {/* Total Benefits Value */}
        {getTotalBenefitsValue() && (
          <div className="flex items-center gap-2 text-sm">
            <Zap className="w-4 h-4 text-blue-600" />
            <span className="text-gray-700">
              <span className="font-semibold text-blue-600">{getTotalBenefitsValue()}</span>
              <span className="text-gray-500 ml-1">in annual benefits</span>
            </span>
          </div>
        )}

        {/* Apply Button */}
        {showApplyButton && card.applicationUrl && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleApplyClick}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-6
                       rounded-xl shadow-lg hover:shadow-xl transition-all duration-200
                       flex items-center justify-center gap-2 group"
          >
            <span>Apply Now</span>
            <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        )}

        {/* Disclosure */}
        {showApplyButton && (
          <div className="text-xs text-gray-500 text-center px-2">
            We may receive compensation when you click on links to products from our partners.
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default EnhancedCreditCard;