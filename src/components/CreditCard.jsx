import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wifi, CreditCard as CardIcon } from 'lucide-react';

const CreditCard = ({ card, onClick, isSelected }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const getCardGradient = (issuer) => {
    const gradients = {
      'Chase': 'card-gradient-chase',
      'American Express': 'card-gradient-amex',
      'Capital One': 'card-gradient-capital-one',
      'Citi': 'card-gradient-citi',
    };
    return gradients[issuer] || 'card-gradient';
  };

  const getNetworkLogo = (network) => {
    const logos = {
      'Visa': '💳',
      'Mastercard': '🔴🟡',
      'Amex': '💙',
      'Discover': '🟠',
    };
    return logos[network] || '💳';
  };

  const formatCardNumber = (last4 = '1234') => {
    return `•••• •••• •••• ${last4}`;
  };

  return (
    <motion.div
      className="relative w-80 h-48 cursor-pointer"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(card)}
    >
      {/* Card Image if available */}
      {card.cardImageUrl ? (
        <img
          src={card.cardImageUrl}
          alt={card.name}
          className={`absolute inset-0 w-full h-full object-cover rounded-xl shadow-xl
                      ${isSelected ? 'ring-4 ring-primary-400' : ''}`}
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'block';
          }}
        />
      ) : null}

      {/* Fallback gradient card */}
      <div
        className={`absolute inset-0 rounded-xl ${getCardGradient(card.issuer)}
                    shadow-xl ${isSelected ? 'ring-4 ring-primary-400' : ''}
                    ${card.cardImageUrl ? 'hidden' : ''}`}
        style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        {/* Front of card */}
        <div className="relative h-full p-6 text-white">
          {/* Card chip and contactless */}
          <div className="flex justify-between items-start mb-8">
            <div className="w-12 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-md" />
            <Wifi className="w-8 h-8 opacity-80" />
          </div>

          {/* Card number */}
          <div className="text-lg font-mono tracking-wider mb-6">
            {formatCardNumber(card.last4)}
          </div>

          {/* Card details */}
          <div className="flex justify-between items-end">
            <div>
              <div className="text-xs opacity-70 uppercase">Card Holder</div>
              <div className="font-medium">{card.userName || 'YOUR NAME'}</div>
            </div>
            <div>
              <div className="text-xs opacity-70 uppercase">Expires</div>
              <div className="font-medium">{card.expiryDate || 'MM/YY'}</div>
            </div>
            <div className="text-2xl">
              {getNetworkLogo(card.cardNetwork)}
            </div>
          </div>
        </div>

        {/* Card name overlay */}
        <div className="absolute top-4 left-6">
          <div className="text-white/90 font-semibold text-sm">
            {card.name}
          </div>
        </div>

        {/* Annual fee badge */}
        {card.annualFee > 0 && (
          <div className="absolute top-4 right-6">
            <div className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs text-white font-medium">
              ${card.annualFee}/year
            </div>
          </div>
        )}

        {/* Selected indicator */}
        {isSelected && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
          >
            <span className="text-white text-sm">✓</span>
          </motion.div>
        )}
      </div>

      {/* Selected indicator for image cards */}
      {card.cardImageUrl && isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center z-10"
        >
          <span className="text-white text-sm">✓</span>
        </motion.div>
      )}

      {/* Hover effect gradient */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent
                      opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </motion.div>
  );
};

export default CreditCard;