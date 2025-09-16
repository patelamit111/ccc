import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Award,
  Zap,
  Info,
  Check,
  X
} from 'lucide-react';

const ROICalculator = ({ card, onClose, className = '' }) => {
  const [annualSpending, setAnnualSpending] = useState({
    dining: 3000,
    travel: 4000,
    groceries: 4800,
    gas: 1800,
    other: 6000
  });

  const [benefitUsage, setBenefitUsage] = useState({
    travelCredit: 0.8, // 80% usage
    loungeValue: 0.6,  // 60% usage
    hotelCredit: 0.7,  // 70% usage
    streamingCredit: 0.9, // 90% usage
    otherBenefits: 0.5 // 50% average usage
  });

  const [timeframe, setTimeframe] = useState(3); // 3 years

  // Calculate points/cashback earned
  const calculateEarnings = useMemo(() => {
    if (!card) return 0;

    let totalEarnings = 0;
    const totalSpending = Object.values(annualSpending).reduce((sum, val) => sum + val, 0);

    // Base earning rate (simplified - assume 1x on everything, 2-4x on categories)
    if (card.name?.includes('Sapphire')) {
      totalEarnings += (annualSpending.dining + annualSpending.travel) * 3; // 3x on dining/travel
      totalEarnings += (totalSpending - annualSpending.dining - annualSpending.travel) * 1; // 1x on other
    } else if (card.name?.includes('Platinum')) {
      totalEarnings += annualSpending.travel * 5; // 5x on flights
      totalEarnings += (totalSpending - annualSpending.travel) * 1; // 1x on other
    } else if (card.name?.includes('Gold')) {
      totalEarnings += annualSpending.dining * 4; // 4x on dining
      totalEarnings += annualSpending.groceries * 4; // 4x on groceries (up to $25k)
      totalEarnings += annualSpending.travel * 3; // 3x on flights
      totalEarnings += (totalSpending - annualSpending.dining - annualSpending.groceries - annualSpending.travel) * 1;
    } else if (card.name?.includes('Double Cash')) {
      totalEarnings += totalSpending * 2; // 2% on everything
    } else if (card.name?.includes('Venture X')) {
      totalEarnings += totalSpending * 2; // 2x miles on everything
    } else {
      totalEarnings += totalSpending * 1.5; // Default 1.5x average
    }

    // Convert points to cash value (rough estimate: 1 point = $0.015)
    return totalEarnings * 0.015;
  }, [card, annualSpending]);

  // Calculate signup bonus value
  const signupBonusValue = useMemo(() => {
    if (!card?.signupBonus) return 0;

    const match = card.signupBonus.match(/(\d+,?\d*)/);
    if (match) {
      const points = parseInt(match[1].replace(',', ''));
      return Math.round(points * 0.015); // Convert to cash equivalent
    }

    const cashMatch = card.signupBonus.match(/\$(\d+)/);
    if (cashMatch) {
      return parseInt(cashMatch[1]);
    }

    return 0;
  }, [card]);

  // Calculate benefit values
  const benefitValues = useMemo(() => {
    if (!card?.cardBenefits) return 0;

    return card.cardBenefits.reduce((total, benefit) => {
      if (!benefit.valueAmount) return total;

      let usage = benefitUsage.otherBenefits; // Default usage rate

      // Adjust usage based on benefit type
      if (benefit.benefitDetails?.toLowerCase().includes('travel credit')) {
        usage = benefitUsage.travelCredit;
      } else if (benefit.benefitDetails?.toLowerCase().includes('lounge')) {
        usage = benefitUsage.loungeValue;
      } else if (benefit.benefitDetails?.toLowerCase().includes('hotel')) {
        usage = benefitUsage.hotelCredit;
      } else if (benefit.benefitDetails?.toLowerCase().includes('streaming') ||
                 benefit.benefitDetails?.toLowerCase().includes('uber') ||
                 benefit.benefitDetails?.toLowerCase().includes('grubhub')) {
        usage = benefitUsage.streamingCredit;
      }

      return total + (benefit.valueAmount * usage);
    }, 0);
  }, [card, benefitUsage]);

  // Calculate total ROI
  const roiCalculation = useMemo(() => {
    if (!card) return { netValue: 0, roi: 0, paybackPeriod: 0 };

    const annualFee = card.annualFee || 0;
    const totalAnnualValue = calculateEarnings + benefitValues;
    const totalCost = annualFee * timeframe;
    const totalBenefit = (totalAnnualValue * timeframe) + signupBonusValue;
    const netValue = totalBenefit - totalCost;
    const roi = totalCost > 0 ? ((totalBenefit / totalCost) - 1) * 100 : totalBenefit * 100;
    const paybackPeriod = annualFee > 0 ? (annualFee + signupBonusValue) / totalAnnualValue : 0;

    return {
      netValue: Math.round(netValue),
      roi: Math.round(roi * 10) / 10,
      paybackPeriod: Math.round(paybackPeriod * 10) / 10,
      annualValue: Math.round(totalAnnualValue),
      totalCost: Math.round(totalCost),
      totalBenefit: Math.round(totalBenefit)
    };
  }, [card, calculateEarnings, benefitValues, signupBonusValue, timeframe]);

  const handleSpendingChange = (category, value) => {
    setAnnualSpending(prev => ({
      ...prev,
      [category]: parseInt(value) || 0
    }));
  };

  const handleUsageChange = (benefit, value) => {
    setBenefitUsage(prev => ({
      ...prev,
      [benefit]: parseFloat(value) || 0
    }));
  };

  const getROIColor = (roi) => {
    if (roi >= 50) return 'text-green-600';
    if (roi >= 20) return 'text-blue-600';
    if (roi >= 0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getROIIcon = (roi) => {
    if (roi >= 0) return <TrendingUp className="w-5 h-5" />;
    return <TrendingDown className="w-5 h-5" />;
  };

  if (!card) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-100 p-6 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calculator className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">ROI Calculator</h2>
                  <p className="text-gray-600">{card.name}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-8">
            {/* ROI Summary */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {getROIIcon(roiCalculation.roi)}
                    <span className="text-sm font-medium text-gray-600">ROI ({timeframe} years)</span>
                  </div>
                  <div className={`text-3xl font-bold ${getROIColor(roiCalculation.roi)}`}>
                    {roiCalculation.roi > 0 ? '+' : ''}{roiCalculation.roi}%
                  </div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-gray-600">Net Value</span>
                  </div>
                  <div className={`text-3xl font-bold ${roiCalculation.netValue >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {roiCalculation.netValue >= 0 ? '+' : ''}${roiCalculation.netValue.toLocaleString()}
                  </div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-600">Payback Period</span>
                  </div>
                  <div className="text-3xl font-bold text-blue-600">
                    {roiCalculation.paybackPeriod > 0 ? `${roiCalculation.paybackPeriod} yrs` : 'Immediate'}
                  </div>
                </div>
              </div>

              {roiCalculation.roi >= 20 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center gap-2 bg-green-100 text-green-800 p-3 rounded-lg"
                >
                  <Check className="w-5 h-5" />
                  <span className="font-medium">Excellent ROI! This card provides great value for your spending.</span>
                </motion.div>
              )}
            </div>

            {/* Timeframe Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Analysis Timeframe</label>
              <div className="flex gap-2">
                {[1, 3, 5].map(years => (
                  <button
                    key={years}
                    onClick={() => setTimeframe(years)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      timeframe === years
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {years} Year{years > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* Annual Spending */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Annual Spending</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(annualSpending).map(([category, amount]) => (
                  <div key={category}>
                    <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                      {category} Spending
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => handleSpendingChange(category, e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="0"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Benefit Usage */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Expected Benefit Usage</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(benefitUsage).map(([benefit, usage]) => (
                  <div key={benefit}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {benefit.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} Usage
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={usage}
                        onChange={(e) => handleUsageChange(benefit, e.target.value)}
                        className="flex-1"
                      />
                      <span className="text-sm font-medium text-gray-600 w-12">
                        {Math.round(usage * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Breakdown ({timeframe} years)</h3>
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Benefits</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Signup Bonus:</span>
                        <span className="font-medium">+${signupBonusValue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Annual Rewards:</span>
                        <span className="font-medium">+${Math.round(calculateEarnings * timeframe).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Annual Benefits:</span>
                        <span className="font-medium">+${Math.round(benefitValues * timeframe).toLocaleString()}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-semibold">
                        <span>Total Benefits:</span>
                        <span className="text-green-600">+${roiCalculation.totalBenefit.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Costs</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Annual Fee ({timeframe}x):</span>
                        <span className="font-medium">-${roiCalculation.totalCost.toLocaleString()}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-semibold">
                        <span>Total Cost:</span>
                        <span className="text-red-600">-${roiCalculation.totalCost.toLocaleString()}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-bold text-lg">
                        <span>Net Value:</span>
                        <span className={roiCalculation.netValue >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {roiCalculation.netValue >= 0 ? '+' : ''}${roiCalculation.netValue.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Apply Button */}
            {card.applicationUrl && (
              <div className="text-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    // Track ROI calculator apply click
                    if (typeof gtag !== 'undefined') {
                      gtag('event', 'roi_calculator_apply', {
                        card_name: card.name,
                        roi_percentage: roiCalculation.roi,
                        net_value: roiCalculation.netValue
                      });
                    }
                    window.open(card.applicationUrl, '_blank');
                  }}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-8
                           rounded-xl shadow-lg hover:shadow-xl transition-all duration-200
                           flex items-center justify-center gap-2 mx-auto"
                >
                  <span>Apply for {card.name}</span>
                  <Award className="w-5 h-5" />
                </motion.button>
                <p className="text-xs text-gray-500 mt-2">
                  We may receive compensation when you click on links to products from our partners.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ROICalculator;