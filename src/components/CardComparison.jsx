import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  DollarSign,
  Award,
  Zap,
  Check,
  Minus,
  ExternalLink,
  TrendingUp,
  Shield,
  Plane,
  CreditCard
} from 'lucide-react';

const CardComparison = ({ cards = [], onClose, onApply }) => {
  const [selectedCards, setSelectedCards] = useState(cards.slice(0, 3));

  // Get all unique benefit categories from all cards
  const getAllBenefitCategories = () => {
    const categories = {};
    selectedCards.forEach(card => {
      if (card.cardBenefits) {
        card.cardBenefits.forEach(benefit => {
          const categoryName = benefit.subcategory?.category?.name || 'Other';
          if (!categories[categoryName]) {
            categories[categoryName] = new Set();
          }
          categories[categoryName].add(benefit.subcategory?.name);
        });
      }
    });

    // Convert sets to arrays and sort
    Object.keys(categories).forEach(cat => {
      categories[cat] = Array.from(categories[cat]).sort();
    });

    return categories;
  };

  const benefitCategories = getAllBenefitCategories();

  const getCardBenefit = (card, subcategoryName) => {
    if (!card.cardBenefits) return null;
    return card.cardBenefits.find(
      benefit => benefit.subcategory?.name === subcategoryName
    );
  };

  const formatValue = (value) => {
    if (!value) return null;
    if (typeof value === 'number') {
      return value >= 1000 ? `$${(value/1000).toFixed(1)}k` : `$${value}`;
    }
    return value;
  };

  const getSignupBonusValue = (card) => {
    if (!card.signupBonus) return 0;

    // Extract numeric values from signup bonus text
    const match = card.signupBonus.match(/(\d+,?\d*)/);
    if (match) {
      const points = parseInt(match[1].replace(',', ''));
      // Rough conversion: 1 point = ~1.5 cents
      return Math.round(points * 0.015);
    }

    // Look for cash back amounts
    const cashMatch = card.signupBonus.match(/\$(\d+)/);
    if (cashMatch) {
      return parseInt(cashMatch[1]);
    }

    return 0;
  };

  const getTotalBenefitsValue = (card) => {
    if (!card.cardBenefits) return 0;
    return card.cardBenefits.reduce((sum, benefit) => {
      return sum + (benefit.valueAmount || 0);
    }, 0);
  };

  const getNetROI = (card) => {
    const signupValue = getSignupBonusValue(card);
    const benefitsValue = getTotalBenefitsValue(card);
    const annualFee = card.annualFee || 0;

    return signupValue + benefitsValue - annualFee;
  };

  const getCategoryIcon = (categoryName) => {
    const icons = {
      'Travel Perks': <Plane className="w-4 h-4" />,
      'Credits & Rebates': <DollarSign className="w-4 h-4" />,
      'Rewards & Earnings': <TrendingUp className="w-4 h-4" />,
      'Protections & Insurance': <Shield className="w-4 h-4" />,
      'Lifestyle & Partner Perks': <Zap className="w-4 h-4" />,
      'Access & Community': <Award className="w-4 h-4" />,
      'Account Features': <CreditCard className="w-4 h-4" />
    };
    return icons[categoryName] || <Check className="w-4 h-4" />;
  };

  const getBestValue = () => {
    if (selectedCards.length === 0) return null;
    return selectedCards.reduce((best, card) =>
      getNetROI(card) > getNetROI(best) ? card : best
    );
  };

  const bestValueCard = getBestValue();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl my-8 relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-100 p-6 z-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Credit Card Comparison</h2>
                <p className="text-gray-600">Compare benefits, fees, and value across cards</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6">
            {selectedCards.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No cards selected for comparison</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  {/* Card Headers */}
                  <thead>
                    <tr>
                      <th className="text-left pb-6 pr-4 w-64">
                        <div className="text-lg font-semibold text-gray-900">Features</div>
                      </th>
                      {selectedCards.map((card, index) => (
                        <th key={card.id} className="pb-6 px-4 text-center min-w-64">
                          <div className="relative">
                            {/* Card Preview */}
                            <div className="relative w-48 aspect-[1.586/1] mx-auto mb-4">
                              {card.cardImageUrl ? (
                                <img
                                  src={card.cardImageUrl}
                                  alt={card.name}
                                  className="w-full h-full object-cover rounded-lg shadow-lg"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'block';
                                  }}
                                />
                              ) : null}
                              <div
                                className={`w-full h-full rounded-lg shadow-lg ${card.cardImageUrl ? 'hidden' : ''}`}
                                style={{
                                  background: `linear-gradient(135deg, ${
                                    card.issuer === 'Chase' ? '#1e3a8a, #3b82f6' :
                                    card.issuer === 'American Express' ? '#059669, #10b981' :
                                    card.issuer === 'Capital One' ? '#dc2626, #ef4444' :
                                    '#667eea, #764ba2'
                                  })`
                                }}
                              />
                            </div>

                            {/* Best Value Badge */}
                            {bestValueCard && bestValueCard.id === card.id && (
                              <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                Best Value
                              </div>
                            )}

                            <div className="text-center">
                              <h3 className="font-bold text-lg text-gray-900 mb-1">{card.name}</h3>
                              <p className="text-gray-600 text-sm mb-2">{card.issuer}</p>

                              {/* Apply Button */}
                              {card.applicationUrl && (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => onApply && onApply(card)}
                                  className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg
                                           hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                                >
                                  Apply Now
                                  <ExternalLink className="w-4 h-4" />
                                </motion.button>
                              )}
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {/* Basic Info */}
                    <tr className="border-t border-gray-100">
                      <td className="py-4 pr-4 font-semibold text-gray-900">Annual Fee</td>
                      {selectedCards.map(card => (
                        <td key={card.id} className="py-4 px-4 text-center">
                          <span className={`font-semibold ${card.annualFee === 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {card.annualFee === 0 ? 'No Fee' : `$${card.annualFee}`}
                          </span>
                        </td>
                      ))}
                    </tr>

                    <tr className="border-t border-gray-100">
                      <td className="py-4 pr-4 font-semibold text-gray-900">Signup Bonus Value</td>
                      {selectedCards.map(card => (
                        <td key={card.id} className="py-4 px-4 text-center">
                          <span className="font-semibold text-green-600">
                            ${getSignupBonusValue(card).toLocaleString()}
                          </span>
                          <div className="text-xs text-gray-500 mt-1">
                            {card.bonusMinSpend ? `Spend $${card.bonusMinSpend.toLocaleString()}` : ''}
                          </div>
                        </td>
                      ))}
                    </tr>

                    <tr className="border-t border-gray-100">
                      <td className="py-4 pr-4 font-semibold text-gray-900">Total Benefits Value</td>
                      {selectedCards.map(card => (
                        <td key={card.id} className="py-4 px-4 text-center">
                          <span className="font-semibold text-blue-600">
                            ${getTotalBenefitsValue(card).toLocaleString()}
                          </span>
                          <div className="text-xs text-gray-500 mt-1">per year</div>
                        </td>
                      ))}
                    </tr>

                    <tr className="border-t border-gray-100 bg-gray-50">
                      <td className="py-4 pr-4 font-bold text-gray-900">Net ROI (First Year)</td>
                      {selectedCards.map(card => {
                        const roi = getNetROI(card);
                        return (
                          <td key={card.id} className="py-4 px-4 text-center">
                            <span className={`font-bold text-lg ${roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {roi >= 0 ? '+' : ''}${roi.toLocaleString()}
                            </span>
                          </td>
                        );
                      })}
                    </tr>

                    {/* Benefits by Category */}
                    {Object.entries(benefitCategories).map(([categoryName, subcategories]) => (
                      <React.Fragment key={categoryName}>
                        <tr className="border-t-2 border-gray-200">
                          <td colSpan={selectedCards.length + 1} className="py-4 pr-4">
                            <div className="flex items-center gap-2">
                              {getCategoryIcon(categoryName)}
                              <span className="font-bold text-gray-900 text-lg">{categoryName}</span>
                            </div>
                          </td>
                        </tr>

                        {subcategories.map(subcategoryName => (
                          <tr key={subcategoryName} className="border-t border-gray-100">
                            <td className="py-3 pr-4 text-gray-700">{subcategoryName}</td>
                            {selectedCards.map(card => {
                              const benefit = getCardBenefit(card, subcategoryName);
                              return (
                                <td key={card.id} className="py-3 px-4 text-center">
                                  {benefit ? (
                                    <div>
                                      <Check className="w-4 h-4 text-green-600 mx-auto mb-1" />
                                      {benefit.valueAmount && (
                                        <div className="text-xs font-semibold text-green-600">
                                          {formatValue(benefit.valueAmount)}
                                        </div>
                                      )}
                                      <div className="text-xs text-gray-500 max-w-32 mx-auto line-clamp-2">
                                        {benefit.benefitDetails}
                                      </div>
                                    </div>
                                  ) : (
                                    <Minus className="w-4 h-4 text-gray-400 mx-auto" />
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer Disclosure */}
            <div className="mt-8 pt-6 border-t border-gray-200 text-center">
              <p className="text-xs text-gray-500">
                We may receive compensation when you click on links to products from our partners.
                This comparison is based on publicly available information and our analysis.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CardComparison;