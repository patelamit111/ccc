import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Plus, Calendar, DollarSign, TrendingUp, Clock, AlertCircle, CreditCard as CreditCardIcon } from 'lucide-react';
import CreditCard from './CreditCard';
import BenefitCard from './BenefitCard';
import ExpirationAlert from './ExpirationAlert';
import useStore from '../stores/useStore';

const Dashboard = () => {
  const {
    userCards,
    selectedCard,
    setSelectedCard,
    upcomingExpirations,
    calculateExpirations,
    fetchUserCards,
    toggleAddCardModal
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    // Mock user ID for now - in production, get from auth
    fetchUserCards(2); // Using demo user ID
    calculateExpirations();
  }, []);

  const stats = {
    totalCards: userCards.length,
    totalAnnualFees: userCards.reduce((sum, card) => sum + (card.card?.annualFee || 0), 0),
    activeCredits: userCards.reduce((sum, card) => {
      // Calculate active credits from benefits
      return sum + (card.userBenefits?.filter(b => b.isActivated).length || 0);
    }, 0),
    upcomingAlerts: upcomingExpirations.length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Credit Cards</h1>
              <p className="text-sm text-slate-600">Track your benefits and maximize your rewards</p>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-slate-600 hover:text-slate-900 transition-colors">
                <Bell className="w-6 h-6" />
                {stats.upcomingAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {stats.upcomingAlerts}
                  </span>
                )}
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleAddCardModal}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Card
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Cards</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalCards}</p>
              </div>
              <div className="p-3 bg-primary-100 rounded-lg">
                <CreditCardIcon className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Annual Fees</p>
                <p className="text-2xl font-bold text-slate-900">${stats.totalAnnualFees}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Active Benefits</p>
                <p className="text-2xl font-bold text-slate-900">{stats.activeCredits}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Alerts</p>
                <p className="text-2xl font-bold text-slate-900">{stats.upcomingAlerts}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
          {['overview', 'benefits', 'calendar'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 px-4 rounded-md transition-all ${
                activeTab === tab
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Cards Carousel */}
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Your Cards</h2>
                <div className="flex gap-6 overflow-x-auto pb-4">
                  {userCards.length > 0 ? (
                    userCards.map((userCard) => (
                      <CreditCard
                        key={userCard.id}
                        card={userCard.card}
                        onClick={setSelectedCard}
                        isSelected={selectedCard?.id === userCard.card.id}
                      />
                    ))
                  ) : (
                    <div className="w-80 h-48 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center">
                      <button
                        onClick={toggleAddCardModal}
                        className="text-slate-600 hover:text-primary-600 transition-colors"
                      >
                        <Plus className="w-12 h-12" />
                        <p className="mt-2">Add Your First Card</p>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Upcoming Expirations */}
              {upcomingExpirations.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Upcoming Deadlines
                  </h2>
                  <div className="space-y-3">
                    {upcomingExpirations.slice(0, 5).map((expiration, index) => (
                      <ExpirationAlert key={index} expiration={expiration} />
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Card Benefits */}
              {selectedCard && (
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">
                    {selectedCard.name} Benefits
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedCard.cardBenefits?.map((benefit) => (
                      <BenefitCard key={benefit.id} benefit={benefit} />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'benefits' && (
            <motion.div
              key="benefits"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">All Benefits</h2>
                <p className="text-slate-600">Benefits tracking coming soon...</p>
              </div>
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
                  Calendar View
                </h2>
                <p className="text-slate-600">Calendar view coming soon...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Dashboard;