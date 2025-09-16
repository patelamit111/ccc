import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, CreditCard as CardIcon, TrendingUp, DollarSign,
  Calendar, Check, ChevronRight, Sparkles, Gift, Shield,
  Plane, X, Clock, AlertCircle, Edit2, Save, CheckCircle,
  CreditCard, Wallet, Bell, Filter, Search
} from 'lucide-react';
import useStore from '../stores/useStore';
import BenefitTrackingCard from './BenefitTrackingCard';
import AnnualFeeManager from './AnnualFeeManager';
import AddCardModal from './AddCardModal';

const EnhancedDashboard = () => {
  const {
    userCards,
    selectedCard,
    setSelectedCard,
    fetchUserCards,
    toggleAddCardModal,
    updateUserCard
  } = useStore();

  const [activeView, setActiveView] = useState('overview');
  const [showAnnualFeeModal, setShowAnnualFeeModal] = useState(false);
  const [selectedUserCard, setSelectedUserCard] = useState(null);
  const [benefitFilter, setBenefitFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingNotes, setEditingNotes] = useState({});
  const [cardNotes, setCardNotes] = useState({});

  useEffect(() => {
    fetchUserCards(2);
  }, []);

  // Calculate metrics
  const metrics = {
    totalCards: userCards.length,
    totalAnnualFees: userCards.reduce((sum, uc) => sum + (uc.card?.annualFee || 0), 0),
    totalCredits: userCards.reduce((sum, uc) => {
      const credits = uc.card?.cardBenefits?.filter(b => b.frequency === 'annual' && b.valueAmount)
        .reduce((acc, b) => acc + b.valueAmount, 0) || 0;
      return sum + credits;
    }, 0),
    unusedBenefits: userCards.reduce((sum, uc) => {
      const unused = uc.userBenefits?.filter(b => !b.isActivated).length || 0;
      const totalBenefits = uc.card?.cardBenefits?.length || 0;
      return sum + (totalBenefits - unused);
    }, 0)
  };

  metrics.netValue = metrics.totalCredits - metrics.totalAnnualFees;

  // Get upcoming annual fees
  const getUpcomingFees = () => {
    const upcoming = [];
    const today = new Date();

    userCards.forEach(uc => {
      if (uc.annualFeeDate) {
        const feeDate = new Date(uc.annualFeeDate);
        const daysUntil = Math.ceil((feeDate - today) / (1000 * 60 * 60 * 24));

        if (daysUntil <= 60 && daysUntil > 0) {
          upcoming.push({
            card: uc.card.name,
            date: feeDate,
            daysUntil,
            amount: uc.card.annualFee
          });
        }
      }
    });

    return upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
  };

  // Categorize benefits
  const categorizeBenefits = () => {
    const categories = {
      'Rewards & Earnings': { icon: <Sparkles />, color: 'from-purple-500 to-purple-600', benefits: [] },
      'Credits & Rebates': { icon: <Gift />, color: 'from-green-500 to-green-600', benefits: [] },
      'Travel Perks': { icon: <Plane />, color: 'from-blue-500 to-blue-600', benefits: [] },
      'Protections & Insurance': { icon: <Shield />, color: 'from-amber-500 to-amber-600', benefits: [] },
      'Other': { icon: <CreditCard />, color: 'from-slate-500 to-slate-600', benefits: [] }
    };

    userCards.forEach(uc => {
      uc.card?.cardBenefits?.forEach(benefit => {
        const categoryName = benefit.subcategory?.category?.name || 'Other';
        const category = categories[categoryName] || categories['Other'];

        category.benefits.push({
          ...benefit,
          cardName: uc.card.name,
          userCardId: uc.id,
          isTracked: uc.userBenefits?.some(ub => ub.subcategoryId === benefit.subcategory?.id)
        });
      });
    });

    return Object.entries(categories).filter(([_, cat]) => cat.benefits.length > 0);
  };

  const upcomingFees = getUpcomingFees();

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fcfbfa' }}>
      {/* Header */}
      <header className="glass-card border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rainbow-gradient rounded-xl flex items-center justify-center rainbow-shadow">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  CreditCardChecklist
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">Maximize every perk</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {upcomingFees.length > 0 && (
                <button className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors">
                  <Bell className="w-5 h-5 text-slate-600" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                </button>
              )}
              <button
                onClick={toggleAddCardModal}
                className="button-rainbow px-4 py-2 text-white rounded-xl font-medium text-sm hover:scale-105 transition-all duration-200 relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Card</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Alerts for upcoming fees */}
        {upcomingFees.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="glass-card rounded-2xl p-4 rainbow-shadow">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-900 mb-2">Upcoming Annual Fees</h3>
                  <div className="space-y-2">
                    {upcomingFees.slice(0, 3).map((fee, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <span className="text-amber-800">{fee.card}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-amber-900">${fee.amount}</span>
                          <span className="text-amber-600">in {fee.daysUntil} days</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-4 sm:p-6 rainbow-shadow hover:rainbow-shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs font-medium text-blue-600">Active</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{metrics.totalCards}</p>
            <p className="text-xs text-slate-500">Total Cards</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card rounded-2xl p-4 sm:p-6 rainbow-shadow hover:rainbow-shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-xs font-medium text-green-600">Annual</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">${metrics.totalCredits}</p>
            <p className="text-xs text-slate-500">Total Credits</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card rounded-2xl p-4 sm:p-6 rainbow-shadow hover:rainbow-shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-xs font-medium text-amber-600">Annual</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">${metrics.totalAnnualFees}</p>
            <p className="text-xs text-slate-500">Total Fees</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rainbow-gradient rounded-2xl p-4 sm:p-6 rainbow-shadow-xl text-white"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium bg-white/20 px-2 py-0.5 rounded-full">Net</span>
            </div>
            <p className="text-2xl font-bold">${metrics.netValue}</p>
            <p className="text-xs text-indigo-100">Annual Value</p>
          </motion.div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 p-1 glass-card rounded-xl mb-6">
          {[
            { id: 'overview', label: 'My Cards', icon: <Wallet className="w-4 h-4" /> },
            { id: 'benefits', label: 'Benefits', icon: <Gift className="w-4 h-4" /> },
            { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`flex-1 min-w-[100px] py-2.5 px-4 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                activeView === tab.id
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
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
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {userCards.map((userCard) => (
                <motion.div
                  key={userCard.id}
                  whileHover={{ y: -4 }}
                  className="glass-card rounded-2xl overflow-hidden rainbow-shadow hover:rainbow-shadow-xl transition-all"
                >
                  {/* Card Image */}
                  {userCard.card.cardImageUrl && (
                    <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-200 relative">
                      <img
                        src={userCard.card.cardImageUrl}
                        alt={userCard.card.name}
                        className="w-full h-full object-cover"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-semibold text-lg text-slate-900">{userCard.card.name}</h3>
                      <button
                        onClick={() => {
                          if (editingNotes[userCard.id]) {
                            // Save the note
                            if (updateUserCard) {
                              updateUserCard(userCard.id, { notes: cardNotes[userCard.id] || '' });
                            }
                          } else {
                            // Start editing
                            setCardNotes(prev => ({ ...prev, [userCard.id]: userCard.notes || '' }));
                          }
                          setEditingNotes(prev => ({ ...prev, [userCard.id]: !prev[userCard.id] }));
                        }}
                        className="p-1.5 hover:bg-white/50 rounded-lg transition-colors"
                      >
                        {editingNotes[userCard.id] ? (
                          <Save className="w-4 h-4 text-green-600" />
                        ) : (
                          <Edit2 className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                    </div>
                    <p className="text-sm text-slate-500 mb-2">{userCard.card.issuer}</p>

                    {/* Notes/Nickname Field */}
                    {editingNotes[userCard.id] ? (
                      <input
                        type="text"
                        value={cardNotes[userCard.id] || ''}
                        onChange={(e) => setCardNotes(prev => ({ ...prev, [userCard.id]: e.target.value }))}
                        placeholder="Add a note (e.g., 'Amit's' or '••••1234')"
                        className="w-full px-3 py-1.5 mb-3 text-sm bg-white/50 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 backdrop-blur-sm"
                        autoFocus
                      />
                    ) : (
                      userCard.notes && (
                        <p className="text-sm font-medium text-purple-600 mb-3">{userCard.notes}</p>
                      )
                    )}

                    {/* Annual Fee Status */}
                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Annual Fee</span>
                        <span className="font-semibold text-slate-900">${userCard.card.annualFee}</span>
                      </div>

                      {userCard.card.annualFee > 0 && (
                        userCard.annualFeeDate ? (
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-600">Next Fee</span>
                            <span className="text-sm font-medium text-amber-600">
                              {new Date(userCard.annualFeeDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedUserCard(userCard);
                              setShowAnnualFeeModal(true);
                            }}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                          >
                            + Set annual fee date
                          </button>
                        )
                      )}
                    </div>

                    {/* Benefits Summary */}
                    <div className="pt-4 border-t border-slate-100">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-600">Benefits</span>
                        <span className="text-sm font-semibold text-slate-900">
                          {userCard.card.cardBenefits?.length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Annual Value</span>
                        <span className="text-sm font-semibold text-green-600">
                          ${userCard.card.cardBenefits?.filter(b => b.frequency === 'annual' && b.valueAmount)
                            .reduce((sum, b) => sum + b.valueAmount, 0) || 0}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedCard(userCard.card);
                        setActiveView('benefits');
                      }}
                      className="w-full mt-4 py-2 bg-white/50 hover:bg-white/70 text-slate-700 rounded-lg font-medium text-sm transition-all backdrop-blur-sm border border-white/30"
                    >
                      Manage Benefits
                    </button>
                  </div>
                </motion.div>
              ))}

              {userCards.length === 0 && (
                <div className="col-span-full">
                  <div className="glass-card rounded-2xl p-12 text-center rainbow-shadow">
                    <Wallet className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No cards yet</h3>
                    <p className="text-slate-500 mb-6">Add your first card to start tracking benefits</p>
                    <button
                      onClick={toggleAddCardModal}
                      className="button-rainbow px-6 py-3 text-white rounded-xl font-medium hover:scale-105 transition-all relative overflow-hidden"
                    >
                      <span className="relative z-10">Add Your First Card</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeView === 'benefits' && (
            <motion.div
              key="benefits"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Filter Bar */}
              <div className="glass-card rounded-2xl p-4 rainbow-shadow">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search benefits..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white/50 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 backdrop-blur-sm"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {['all', 'unused', 'expiring'].map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setBenefitFilter(filter)}
                        className={`px-4 py-2 rounded-lg font-medium text-sm capitalize transition-all ${
                          benefitFilter === filter
                            ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg'
                            : 'bg-white/50 text-slate-600 hover:bg-white/70 backdrop-blur-sm'
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Benefits by Category */}
              {categorizeBenefits().map(([categoryName, category]) => (
                <motion.div
                  key={categoryName}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-2xl overflow-hidden rainbow-shadow hover:rainbow-shadow-xl transition-all duration-300"
                >
                  <div className={`px-6 py-4 bg-gradient-to-r ${category.color} text-white`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                          {React.cloneElement(category.icon, { className: 'w-5 h-5 text-white' })}
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{categoryName}</h3>
                          <p className="text-sm text-white/80">{category.benefits.length} benefits across your cards</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {category.benefits.map((benefit, idx) => (
                      <BenefitTrackingCard
                        key={`${benefit.id}-${idx}`}
                        benefit={benefit}
                        userCardId={benefit.userCardId}
                      />
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {activeView === 'calendar' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <AnnualFeeManager userCards={userCards} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Annual Fee Modal */}
      <AnimatePresence>
        {showAnnualFeeModal && selectedUserCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowAnnualFeeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card rounded-2xl p-6 max-w-md w-full rainbow-shadow-xl"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Set Annual Fee Date</h3>
              <p className="text-sm text-slate-600 mb-4">
                When is the annual fee for {selectedUserCard.card.name} due?
              </p>

              <input
                type="date"
                className="w-full px-4 py-2 bg-white/50 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 backdrop-blur-sm mb-4"
                onChange={(e) => {
                  if (updateUserCard) {
                    updateUserCard(selectedUserCard.id, {
                      annualFeeDate: e.target.value
                    });
                  }
                }}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setShowAnnualFeeModal(false)}
                  className="flex-1 px-4 py-2 bg-white/50 border border-white/30 text-slate-700 rounded-lg hover:bg-white/70 backdrop-blur-sm transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowAnnualFeeModal(false);
                    fetchUserCards(2);
                  }}
                  className="button-rainbow flex-1 px-4 py-2 text-white rounded-lg hover:scale-105 transition-all relative overflow-hidden"
                >
                  <span className="relative z-10">Save</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Card Modal */}
      <AddCardModal />
    </div>
  );
};

export default EnhancedDashboard;