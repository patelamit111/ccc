import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, CreditCard as CardIcon, TrendingUp, DollarSign,
  Calendar, Check, ChevronRight, Sparkles, Gift, Shield,
  Plane, X, ArrowRight, Clock, AlertCircle
} from 'lucide-react';
import useStore from '../stores/useStore';

const ModernDashboard = () => {
  const {
    userCards,
    selectedCard,
    setSelectedCard,
    fetchUserCards,
    toggleAddCardModal
  } = useStore();

  const [activeView, setActiveView] = useState('overview');
  const [showCardDetails, setShowCardDetails] = useState(false);

  useEffect(() => {
    fetchUserCards(2);
  }, []);

  // Calculate totals
  const totalAnnualFees = userCards.reduce((sum, uc) => sum + (uc.card?.annualFee || 0), 0);
  const totalCredits = userCards.reduce((sum, uc) => {
    const credits = uc.card?.cardBenefits?.filter(b => b.frequency === 'annual' && b.valueAmount)
      .reduce((acc, b) => acc + b.valueAmount, 0) || 0;
    return sum + credits;
  }, 0);
  const netValue = totalCredits - totalAnnualFees;

  // Group benefits by category
  const groupBenefits = (benefits) => {
    const grouped = {};
    benefits?.forEach(benefit => {
      const category = benefit.subcategory?.category?.name || 'Other';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(benefit);
    });
    return grouped;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="border-b border-slate-100 bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <CardIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-slate-900">Card Checklist</h1>
                <p className="text-xs text-slate-500 hidden sm:block">Maximize your credit card rewards</p>
              </div>
            </div>

            <button
              onClick={toggleAddCardModal}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium text-sm hover:shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Card</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Value Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">
                Annual
              </span>
            </div>
            <p className="text-sm text-slate-500 mb-1">Total Credits</p>
            <p className="text-3xl font-bold text-slate-900">${totalCredits}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                Annual
              </span>
            </div>
            <p className="text-sm text-slate-500 mb-1">Total Fees</p>
            <p className="text-3xl font-bold text-slate-900">${totalAnnualFees}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-lg text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">
                Net Value
              </span>
            </div>
            <p className="text-sm text-blue-100 mb-1">Annual Profit</p>
            <p className="text-3xl font-bold">${netValue}</p>
          </motion.div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 p-1 bg-slate-100 rounded-xl mb-8">
          {['overview', 'benefits', 'tracking'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveView(tab)}
              className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm capitalize transition-all ${
                activeView === tab
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content Views */}
        <AnimatePresence mode="wait">
          {activeView === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userCards.length > 0 ? (
                  userCards.map((userCard) => (
                    <motion.div
                      key={userCard.id}
                      whileHover={{ y: -4 }}
                      onClick={() => {
                        setSelectedCard(userCard.card);
                        setShowCardDetails(true);
                      }}
                      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 cursor-pointer hover:shadow-lg transition-all"
                    >
                      {/* Card Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-slate-900">{userCard.card.name}</h3>
                          <p className="text-sm text-slate-500">{userCard.card.issuer}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                      </div>

                      {/* Card Image Preview */}
                      {userCard.card.cardImageUrl && (
                        <div className="mb-4">
                          <img
                            src={userCard.card.cardImageUrl}
                            alt={userCard.card.name}
                            className="w-full h-32 object-cover rounded-xl"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        </div>
                      )}

                      {/* Quick Stats */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-500">Annual Fee</span>
                          <span className="font-semibold text-slate-900">${userCard.card.annualFee}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-500">Benefits</span>
                          <span className="font-semibold text-slate-900">
                            {userCard.card.cardBenefits?.length || 0}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-500">Credits</span>
                          <span className="font-semibold text-green-600">
                            ${userCard.card.cardBenefits?.filter(b => b.frequency === 'annual' && b.valueAmount)
                              .reduce((sum, b) => sum + b.valueAmount, 0) || 0}
                          </span>
                        </div>
                      </div>

                      {/* View Details Button */}
                      <button className="w-full mt-4 py-2 bg-slate-50 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-100 transition-colors">
                        View Details
                      </button>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full">
                    <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
                      <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <CardIcon className="w-10 h-10 text-slate-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">No cards added yet</h3>
                      <p className="text-slate-500 mb-6">Start tracking your credit card benefits</p>
                      <button
                        onClick={toggleAddCardModal}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                      >
                        Add Your First Card
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeView === 'benefits' && selectedCard && (
            <motion.div
              key="benefits"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Card Selector */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <label className="text-sm font-medium text-slate-700 mb-2 block">Selected Card</label>
                <select
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedCard?.id || ''}
                  onChange={(e) => {
                    const card = userCards.find(uc => uc.card.id === parseInt(e.target.value))?.card;
                    setSelectedCard(card);
                  }}
                >
                  {userCards.map(uc => (
                    <option key={uc.card.id} value={uc.card.id}>
                      {uc.card.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Benefits by Category */}
              {Object.entries(groupBenefits(selectedCard?.cardBenefits || [])).map(([category, benefits]) => (
                <div key={category} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900">{category}</h3>
                    <p className="text-sm text-slate-500">{benefits.length} benefits</p>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {benefits.map((benefit) => (
                      <div key={benefit.id} className="p-6 hover:bg-slate-50 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Check className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-slate-900 mb-1">
                              {benefit.subcategory?.name}
                            </h4>
                            <p className="text-sm text-slate-600 mb-2">
                              {benefit.benefitDetails}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {benefit.valueAmount && (
                                <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                                  ${benefit.valueAmount}
                                </span>
                              )}
                              {benefit.frequency && (
                                <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                                  {benefit.frequency.replace('_', ' ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeView === 'tracking' && (
            <motion.div
              key="tracking"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">Benefit Tracking</h3>
                <p className="text-slate-500 mb-6">Keep track of your annual fees and benefit usage</p>

                <div className="space-y-4 text-left max-w-md mx-auto">
                  {userCards.map(uc => (
                    <div key={uc.id} className="p-4 bg-slate-50 rounded-xl">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-slate-900">{uc.card.name}</h4>
                          <p className="text-sm text-slate-500">Annual Fee: ${uc.card.annualFee}</p>
                        </div>
                        <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                          Set Date
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Card Details Modal */}
      <AnimatePresence>
        {showCardDetails && selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowCardDetails(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">{selectedCard.name}</h2>
                  <p className="text-sm text-slate-500">{selectedCard.issuer}</p>
                </div>
                <button
                  onClick={() => setShowCardDetails(false)}
                  className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Card Image */}
                {selectedCard.cardImageUrl && (
                  <img
                    src={selectedCard.cardImageUrl}
                    alt={selectedCard.name}
                    className="w-full max-w-md mx-auto rounded-xl shadow-lg"
                  />
                )}

                {/* Value Breakdown */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Annual Value Breakdown</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total Credits</span>
                      <span className="font-semibold text-green-600">
                        +${selectedCard.cardBenefits?.filter(b => b.frequency === 'annual' && b.valueAmount)
                          .reduce((sum, b) => sum + b.valueAmount, 0) || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Annual Fee</span>
                      <span className="font-semibold text-red-600">-${selectedCard.annualFee}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between">
                      <span className="font-semibold text-slate-900">Net Value</span>
                      <span className="font-bold text-lg text-blue-600">
                        ${(selectedCard.cardBenefits?.filter(b => b.frequency === 'annual' && b.valueAmount)
                          .reduce((sum, b) => sum + b.valueAmount, 0) || 0) - selectedCard.annualFee}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Signup Bonus */}
                {selectedCard.signupBonus && (
                  <div className="bg-amber-50 rounded-xl p-6">
                    <h3 className="font-semibold text-amber-900 mb-2">Welcome Bonus</h3>
                    <p className="text-amber-800">{selectedCard.signupBonus}</p>
                    <div className="mt-3 flex gap-4 text-sm text-amber-700">
                      <span>Minimum Spend: ${selectedCard.bonusMinSpend}</span>
                      <span>Time: {selectedCard.bonusTimeframe} days</span>
                    </div>
                  </div>
                )}

                {/* All Benefits */}
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">All Benefits</h3>
                  <div className="space-y-3">
                    {selectedCard.cardBenefits?.map((benefit) => (
                      <div key={benefit.id} className="p-4 bg-slate-50 rounded-lg">
                        <h4 className="font-medium text-slate-900">{benefit.subcategory?.name}</h4>
                        <p className="text-sm text-slate-600 mt-1">{benefit.benefitDetails}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ModernDashboard;