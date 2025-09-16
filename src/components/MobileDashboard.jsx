import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, Plus, Calendar, DollarSign, TrendingUp, Clock, AlertCircle,
  CreditCard as CreditCardIcon, Check, X, ChevronRight, Menu,
  Sparkles, Shield, Plane, Gift, Settings, Filter
} from 'lucide-react';
import CreditCard from './CreditCard';
import BenefitTracker from './BenefitTracker';
import CardDetails from './CardDetails';
import useStore from '../stores/useStore';

const MobileDashboard = () => {
  const {
    userCards,
    selectedCard,
    setSelectedCard,
    upcomingExpirations,
    calculateExpirations,
    fetchUserCards,
    toggleAddCardModal
  } = useStore();

  const [activeTab, setActiveTab] = useState('cards');
  const [showMenu, setShowMenu] = useState(false);
  const [showCardDetails, setShowCardDetails] = useState(false);

  useEffect(() => {
    fetchUserCards(2); // Using demo user ID
    calculateExpirations();
  }, []);

  const stats = {
    totalCards: userCards.length,
    totalAnnualFees: userCards.reduce((sum, card) => sum + (card.card?.annualFee || 0), 0),
    activeCredits: userCards.reduce((sum, card) => {
      const benefits = card.card?.cardBenefits || [];
      return sum + benefits.filter(b => b.valueAmount).reduce((acc, b) => acc + (b.valueAmount || 0), 0);
    }, 0),
    upcomingAlerts: upcomingExpirations.length,
  };

  // Group benefits by category
  const groupBenefitsByCategory = (benefits) => {
    const grouped = {};
    benefits?.forEach(benefit => {
      const categoryName = benefit.subcategory?.category?.name || 'Other';
      if (!grouped[categoryName]) {
        grouped[categoryName] = {
          name: categoryName,
          emoji: benefit.subcategory?.category?.emoji || '📌',
          color: benefit.subcategory?.category?.colorHex || '#6B7280',
          benefits: []
        };
      }
      grouped[categoryName].benefits.push(benefit);
    });
    return Object.values(grouped);
  };

  const getCategoryIcon = (categoryName) => {
    const icons = {
      'Rewards & Earnings': <Sparkles className="w-5 h-5" />,
      'Credits & Rebates': <Gift className="w-5 h-5" />,
      'Travel Perks': <Plane className="w-5 h-5" />,
      'Protections & Insurance': <Shield className="w-5 h-5" />,
    };
    return icons[categoryName] || <CreditCardIcon className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="lg:hidden p-2 text-slate-600 hover:text-slate-900"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Card Checklist</h1>
                <p className="text-xs sm:text-sm text-slate-600 hidden sm:block">Track benefits & maximize rewards</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="relative p-2 text-slate-600 hover:text-slate-900">
                <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
                {stats.upcomingAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center">
                    {stats.upcomingAlerts}
                  </span>
                )}
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleAddCardModal}
                className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Add Card</span>
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Cards - Horizontal scroll on mobile */}
      <div className="px-4 py-4 overflow-x-auto">
        <div className="flex gap-3 min-w-max sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:min-w-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-4 shadow-sm min-w-[140px] sm:min-w-0"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-600">Cards</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.totalCards}</p>
              </div>
              <div className="p-2 sm:p-3 bg-primary-100 rounded-lg">
                <CreditCardIcon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-4 shadow-sm min-w-[140px] sm:min-w-0"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-600">Annual Fees</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">${stats.totalAnnualFees}</p>
              </div>
              <div className="p-2 sm:p-3 bg-amber-100 rounded-lg">
                <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-4 shadow-sm min-w-[140px] sm:min-w-0"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-600">Credits</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">${stats.activeCredits}</p>
              </div>
              <div className="p-2 sm:p-3 bg-green-100 rounded-lg">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-4 shadow-sm min-w-[140px] sm:min-w-0"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-600">Alerts</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.upcomingAlerts}</p>
              </div>
              <div className="p-2 sm:p-3 bg-red-100 rounded-lg">
                <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mobile-optimized Tabs */}
      <div className="px-4 pb-2">
        <div className="flex bg-slate-100 p-1 rounded-lg">
          {[
            { id: 'cards', label: 'Cards', icon: <CreditCardIcon className="w-4 h-4" /> },
            { id: 'benefits', label: 'Benefits', icon: <Gift className="w-4 h-4" /> },
            { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-2 sm:px-4 rounded-md transition-all flex items-center justify-center gap-1 sm:gap-2 ${
                activeTab === tab.id
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span className="text-xs sm:text-sm">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 pb-6">
        <AnimatePresence mode="wait">
          {activeTab === 'cards' && (
            <motion.div
              key="cards"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              {/* Cards List - Mobile optimized */}
              <div className="space-y-4">
                {userCards.length > 0 ? (
                  userCards.map((userCard) => (
                    <motion.div
                      key={userCard.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedCard(userCard.card);
                        setShowCardDetails(true);
                      }}
                      className="bg-white rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-md" />
                          <div>
                            <h3 className="font-semibold text-slate-900">{userCard.card.name}</h3>
                            <p className="text-xs text-slate-600">{userCard.card.issuer}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                      </div>

                      {/* Quick stats */}
                      <div className="mt-3 flex gap-4 text-xs">
                        <span className="text-slate-600">
                          Fee: <span className="font-semibold text-slate-900">${userCard.card.annualFee}</span>
                        </span>
                        <span className="text-slate-600">
                          Benefits: <span className="font-semibold text-slate-900">{userCard.card.cardBenefits?.length || 0}</span>
                        </span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="bg-white rounded-xl p-8 text-center">
                    <CreditCardIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 mb-4">No cards added yet</p>
                    <button
                      onClick={toggleAddCardModal}
                      className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
                    >
                      Add Your First Card
                    </button>
                  </div>
                )}
              </div>

              {/* Upcoming Deadlines */}
              {upcomingExpirations.length > 0 && (
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Upcoming Deadlines
                  </h2>
                  <div className="space-y-2">
                    {upcomingExpirations.slice(0, 3).map((exp, idx) => (
                      <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{exp.title}</p>
                          <p className="text-xs text-slate-600">{exp.card}</p>
                        </div>
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                          {exp.daysLeft} days
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'benefits' && selectedCard && (
            <motion.div
              key="benefits"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              {/* Card selector */}
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <label className="text-sm text-slate-600">Selected Card</label>
                <select
                  className="w-full mt-1 p-2 border rounded-lg"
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
              {groupBenefitsByCategory(selectedCard?.cardBenefits).map((category) => (
                <div key={category.name} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div
                    className="p-4 flex items-center gap-3"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <span className="text-2xl">{category.emoji}</span>
                    <h3 className="font-semibold text-slate-900">{category.name}</h3>
                    <span className="ml-auto bg-white px-2 py-1 rounded-full text-xs font-medium">
                      {category.benefits.length}
                    </span>
                  </div>
                  <div className="divide-y">
                    {category.benefits.map((benefit) => (
                      <BenefitTracker key={benefit.id} benefit={benefit} />
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'calendar' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Annual Fee Calendar
                </h2>
                <div className="space-y-3">
                  {userCards.map(uc => (
                    <div key={uc.id} className="border rounded-lg p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-slate-900">{uc.card.name}</h4>
                          <p className="text-sm text-slate-600">Annual Fee: ${uc.card.annualFee}</p>
                        </div>
                        <button className="text-primary-600 text-sm hover:underline">
                          Set Date
                        </button>
                      </div>
                      {uc.annualFeeDate && (
                        <p className="mt-2 text-xs text-slate-500">
                          Next fee: {new Date(uc.annualFeeDate).toLocaleDateString()}
                        </p>
                      )}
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
          <CardDetails
            card={selectedCard}
            onClose={() => setShowCardDetails(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileDashboard;